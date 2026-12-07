(function(global){
 'use strict';
 const finite=(x)=>typeof x==='number'&&Number.isFinite(x);
 const positive=x=>finite(x)&&x>0;
 const int=x=>Number.isSafeInteger(x)&&x>0;
 function capacity(model,hardware,settings){
  const errors=[];const memory=Number(settings.memoryGB),fraction=Number(settings.budgetPercent)/100,workspace=Number(settings.workspaceGB);
  if(!positive(memory))errors.push('单卡容量必须大于 0。');
  if(!positive(fraction)||fraction>1)errors.push('容量预算比例必须在 0–100% 内。');
  if(settings.workspaceGB===''||!finite(workspace)||workspace<0)errors.push('每卡工作区必须明确填写为非负数。');
  if(!int(settings.input)||!int(settings.output)||!int(settings.concurrency))errors.push('输入、输出长度与并发必须为正整数。');
  if(settings.input+settings.output>model.context)errors.push('输入加输出超过该权重版本的公开上下文。');
  const native=settings.precision==='native';let weightGB;
  if(native){if(!positive(model.payloadBytes))errors.push('权重尚未发布，不能计算原生权重载荷。');else weightGB=model.payloadBytes/1e9;}
  else {const bits=Number(settings.precision);if(![4,8,16].includes(bits))errors.push('不支持的位宽。');else weightGB=(model.logicalB||model.totalB)*bits/8;}
  let cacheGB=null,cacheScope='未计算缓存与状态，仅给出权重容量下界。';
  if(settings.cacheGB!==''&&settings.cacheGB!==null&&settings.cacheGB!==undefined){const v=Number(settings.cacheGB);if(!finite(v)||v<0)errors.push('自填总缓存必须为非负数。');else {cacheGB=v;cacheScope='用户填写的全实例缓存 / 状态预算，未经本页实测。';}}
  else if(model.cache){cacheGB=model.cache.bytesPerToken*(settings.input+settings.output)*settings.concurrency/1e9;cacheScope=model.cache.scope;}
  const perCardGB=memory*fraction-workspace;if(!positive(perCardGB))errors.push('预算容量必须大于每卡工作区预留。');
  if(errors.length)return {ok:false,errors};
  const neededGB=weightGB+(cacheGB||0),cards=Math.ceil(neededGB/perCardGB),nodes=Math.ceil(cards/hardware.nodeCards);
  if(!Number.isSafeInteger(cards)||cards>1000000)return {ok:false,errors:['容量结果超出合理计算范围。']};
  return {ok:true,weightGB,cacheGB,cacheScope,perCardGB,neededGB,cards,nodes,native,cacheComplete:false,formula:`ceil((${weightGB} + ${cacheGB||0}) / (${memory} × ${fraction} − ${workspace}))`,scope:'容量必要条件 / 理想均匀分片；不是可运行保证或最优卡数。'};
 }
 function pdPlan(s){
  const rate=Number(s.rate),pRate=Number(s.pRate),dRate=Number(s.dRate),u=Number(s.targetUtil)/100;
  const pCards=Number(s.pCards),dCards=Number(s.dCards),pNodes=Number(s.pNodes),dNodes=Number(s.dNodes);
  const p=positive(pRate),d=positive(dRate);
  if(!p||!d)return {ok:false,pending:true,errors:['需要相同负载、权重版本与精度下的 P、D 单实例实测服务率（req/s）。']};
  const errors=[];if(s.rate===''||!finite(rate)||rate<0)errors.push('请求速率必须明确填写，不能为负数。');
  if(!positive(u)||u>1)errors.push('目标利用率必须大于 0 且不超过 100%。');
  if(![pCards,dCards,pNodes,dNodes].every(int))errors.push('每实例卡数和节点数必须为正整数。');
  if(int(s.nodeCards)&&(pCards>pNodes*s.nodeCards||dCards>dNodes*s.nodeCards))errors.push('每实例卡数超过填写节点按参考拓扑可容纳的设备数。');
  if(!String(s.measurementSource||'').trim())errors.push('需要填写测量出处；用户输入仍标为未核验。');
  if(s.stagesValidated!==true)errors.push('请确认两阶段数据的模型、硬件、精度、负载与延迟口径一致。');
  const transfer=s.transferGBps===''?null:Number(s.transferGBps),bytes=s.transferMB===''?null:Number(s.transferMB);
  if(transfer!==null&&!positive(transfer))errors.push('有效传输带宽必须大于 0。');
  if(bytes!==null&&(!finite(bytes)||bytes<0))errors.push('每请求传输量必须为非负数。');
  if(errors.length)return {ok:false,errors};
  // Sustainable request rates are measured per independent instance. They are not
  // estimated from peak FLOPS or aggregate colocated output-token throughput.
  const np=Math.ceil(rate/(u*pRate)),nd=Math.ceil(rate/(u*dRate)),pTotal=np*pCards,dTotal=nd*dCards;
  if(!Number.isSafeInteger(np)||!Number.isSafeInteger(nd)||np>1000000||nd>1000000)return {ok:false,errors:['实例数超出合理计算范围。']};
  const networkDemandGBps=bytes===null?null:rate*bytes/1000,networkOK=transfer===null||networkDemandGBps===null?null:networkDemandGBps<=u*transfer;
  const transferFloorMs=transfer===null||bytes===null?null:bytes/transfer;
  return {ok:true,np,nd,pTotal,dTotal,total:pTotal+dTotal,nodes:np*pNodes+nd*dNodes,pCapacity:np*u*pRate,dCapacity:nd*u*dRate,pUtil:np?rate/(np*pRate):0,dUtil:nd?rate/(nd*dRate):0,networkDemandGBps,networkOK,transferFloorMs,source:'user-unverified',formulaP:`ceil(${rate} / (${u} × ${pRate}))`,formulaD:`ceil(${rate} / (${u} × ${dRate}))`,scope:'固定服务率、独立实例、线性扩容与独立节点假设下的最少实例数。不是实测最优；未预测排队延迟。'};
 }
 function eligibleBenchmarks(records,query){
  return records.filter(r=>r.modelId===query.modelId&&r.hw===query.hw&&r.precision===query.precision&&r.input===query.input&&r.output===query.output&&r.concurrency===query.concurrency&&r.percentile===query.percentile&&r.simulated===false&&r.sourceVerified===true&&r.quantQualityPassed===true&&positive(r.outputTPS)&&positive(r.cards)&&positive(r.ttftMs)&&positive(r.tpotMs));
 }
 function rank(records,query){const pool=eligibleBenchmarks(records,query).filter(r=>r.ttftMs<=query.ttftMax&&r.tpotMs<=query.tpotMax);if(!pool.length)return {winner:null,count:0};const sorted=[...pool].sort((a,b)=>query.goal==='cards'?a.cards-b.cards||b.outputTPS-a.outputTPS:query.goal==='latency'?a.tpotMs-b.tpotMs||a.ttftMs-b.ttftMs:b.outputTPS-a.outputTPS);return {winner:sorted[0],count:pool.length,scope:'仅在同口径、通过质量与延迟约束的实测候选中排名。'};}
 const api={capacity,pdPlan,eligibleBenchmarks,rank};global.DEPLOYMENT_ENGINE=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
