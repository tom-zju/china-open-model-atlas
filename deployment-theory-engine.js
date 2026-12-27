(function(global){
 'use strict';
 // This is an analytic planning model, never a benchmark or a runtime validator.
 const defaults={bits:8,computeEff:35,memoryEff:60,overlap:50,intraGBps:450,interGBps:50,pdGBps:100,repackGBps:100,serializeMs:1,pExpertEff:100,dExpertEff:80,attentionEff:70,intraUs:5,interUs:20,peakFactor:50,bf16Factor:50,util:70,weightOverhead:5,cacheOverhead:25,imbalance:15,maxCards:256,chunk:2048,layerUs:150,activationFactor:6,commBuffers:2,nodeCards:8,maxExpertReplicas:4,m4Hidden:8192,m4Layers:80,m4Experts:512,m4TopK:8,m4Cache:16384,m4StateMB:256};
 const pow=[1,2,4,8,16,32,64,128],ceil=Math.ceil,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function assumptions(h,s={}){return {...defaults,...(h.id==='950dt'?{intraGBps:200,interGBps:40,pdGBps:80}:{}),...s};}
 function architecture(raw,a){return raw.assumed?{...raw,hidden:a.m4Hidden,layers:a.m4Layers,heads:64,experts:a.m4Experts,topK:a.m4TopK,expertHidden:a.m4Hidden,fullLayers:8,linearLayers:0,headDim:128,valueDim:128,indexHeads:32,indexDim:128,topTokens:2048,cacheShard:1}:raw;}
 function decompose(m,c){
  if(c.parameters){const p=c.parameters,parts=Object.fromEntries(p.parts.map(x=>[x.key,x.total]));return {q:c.topK/c.experts,R:parts.routed||0,F:p.totalB-(parts.routed||0),extraB:(m.logicalB||m.totalB)-m.totalB,auxGB:p.residualEncodedGB,parts,inputB:p.inputB,headB:p.headB,kind:'tensor',totalB:p.totalB,source:p.source};}
  // Inferred aggregate proxy, not tensor-counted attention/MoE decomposition.
  const q=c.topK/c.experts,R=(m.totalB-m.activeB)/(1-q),F=m.totalB-R;
  return {q,R,F,extraB:(m.logicalB||m.totalB)-m.totalB,auxGB:((m.logicalB||m.totalB)-m.totalB)*2,parts:{attention:F*.65,dense:F*.35},inputB:0,headB:0,kind:'assumed',totalB:m.totalB};
 }
 function validate(m,h,raw,s,a){
  const errors=[];const pos=['computeEff','memoryEff','intraGBps','interGBps','pdGBps','repackGBps','pExpertEff','dExpertEff','attentionEff','peakFactor','bf16Factor','util','maxCards','chunk'];
  for(const k of pos)if(!Number.isFinite(a[k])||a[k]<=0)errors.push(k+' 必须大于 0。');
  for(const k of ['computeEff','memoryEff','peakFactor','bf16Factor','util','pExpertEff','dExpertEff','attentionEff'])if(a[k]>100)errors.push(k+' 不得超过 100%。');
  for(const k of ['overlap','weightOverhead','cacheOverhead','imbalance','intraUs','interUs','layerUs','serializeMs','activationFactor','commBuffers'])if(!Number.isFinite(a[k])||a[k]<0)errors.push(k+' 必须非负。');
  if(a.overlap>100||a.maxCards>4096||!Number.isInteger(a.maxCards)||!Number.isInteger(a.chunk)||![4,8].includes(a.bits))errors.push('位宽、通信重叠、分块或卡数上限无效。');
  if(![1,2,4,8,16].includes(a.nodeCards)||![1,2,4,8].includes(a.maxExpertReplicas))errors.push('每节点卡数与专家复制组上限须使用支持的整数档位。');
  for(const k of ['input','output','concurrency'])if(!Number.isSafeInteger(s[k])||s[k]<1)errors.push('长度与活跃生成序列数须为正整数。');
  if(s.concurrency>100000||s.input+s.output>m.context)errors.push('负载超过规划范围或模型上下文。');
  for(const k of ['rate','memoryGB','budgetPercent','workspaceGB','ttftMax','tpotMax'])if(!Number.isFinite(Number(s[k]))||Number(s[k])<0||String(s[k])==='')errors.push(k+' 必须明确填写为非负数。');
  if(s.rate<=0||s.memoryGB<=0||s.budgetPercent<=0||s.budgetPercent>100||s.ttftMax<=0||s.tpotMax<=0)errors.push('速率、容量和服务时间约束必须大于 0。');
  const c=architecture(raw,a);
  if(![c.hidden,c.layers,c.experts,c.topK].every(v=>Number.isSafeInteger(v)&&v>0)||c.topK>=c.experts)errors.push('架构形状无效。');
  if(raw.assumed&&(!Number.isFinite(a.m4Cache)||a.m4Cache<0||!Number.isFinite(a.m4StateMB)||a.m4StateMB<0))errors.push('M4 缓存假设无效。');
  const d=decompose(m,c);if(!Number.isFinite(d.F)||d.F<0)errors.push('路由比例与公开总参数 / 激活参数不相容，请调小假设 top-k / 专家数。');
  if(s.memoryGB*s.budgetPercent/100<=s.workspaceGB)errors.push('容量预算不足以预留工作区。');
  if(s.batchMax!==undefined&&(!Number.isInteger(s.batchMax)||s.batchMax<1||s.batchMax>128))errors.push('单实例最大批量须为 1–128。');
  if(s.batchWaitMs!==undefined&&(!Number.isFinite(s.batchWaitMs)||s.batchWaitMs<0))errors.push('组批等待预算须非负。');
  return errors;
 }
 function cache(c,context,a){
  let full=0,index=0,fixed=0,swa=0,readFull=0;
  if(c.kind==='assumed'){full=a.m4Cache;fixed=a.m4StateMB*1e6;readFull=full*Math.min(context,c.topTokens);}
  else if(c.kind==='compressed'){
   full=890; // Published global cache ONLY. Index/SWA are conservative BF16 proxies.
   index=c.indexSources*c.indexDim*2;fixed=0;swa=c.layers*c.headDim*2*Math.min(context,c.window);
   readFull=full*Math.min(context,c.topTokens);
  }else{
   full=c.fullLayers*(c.kind==='mla-linear'?c.kvDim*2:c.kvHeads*(c.headDim+c.valueDim)*2);
   index=c.indexHeads?c.fullLayers*c.indexDim*2/c.indexCompress:0;
   if(c.linearLayers){
    const convHeads=2*(c.linearKeyHeads||c.linearHeads)+c.linearHeads;
    fixed=c.linearLayers*(c.linearHeads*c.linearDim*c.linearDim*4+convHeads*c.linearDim*c.conv*2);
   }
   if(c.swaLayers)swa=c.swaLayers*c.kvHeads*(c.headDim+c.valueDim)*2*Math.min(context,c.window);
   readFull=full*Math.min(context,c.topTokens||context);
  }
  const f=1+a.cacheOverhead/100;
  return {full,index,fixed,swa,sequenceBytes:(full*context+index*context+fixed+swa)*f,readBytes:(readFull+index*context+fixed*2+swa)*f,scope:c.assumed?'M4 缓存系数 / 固定状态均为规划假设':'公开形状 + BF16 KV / FP32 递归状态预算代理；不代表运行时精确格式'};
 }
 function attentionFlops(c,t,context,phase){
  const pairs=phase==='P'?Math.min(context,c.topTokens||context)/2:Math.min(context,c.topTokens||context);
  let f=2*c.heads*(c.headDim+(c.valueDim||c.headDim))*pairs*(c.fullLayers||0)*t;
  if(c.kind==='compressed')f=4*c.heads*c.headDim*Math.min(context,c.topTokens)*c.layers*t;
  if(c.swaLayers)f+=2*c.heads*(c.headDim+c.valueDim)*Math.min(context,c.window)*c.swaLayers*t;
  if(c.linearLayers)f+=6*c.linearLayers*c.linearHeads*c.linearDim*c.linearDim*t;
  const indexLayers=c.kind==='compressed'?c.indexSources:(c.indexHeads?c.fullLayers:0);
  f+=2*(c.indexHeads||0)*(c.indexDim||0)*indexLayers*context*(phase==='P'?.5:1)*t/(c.indexCompress||1);
  return f;
 }
 function shapes(c,phase,a){
  const out=[];
  // Attention and expert axes use the same G ranks; PP is orthogonal.
  for(const G of pow)for(const PP of [1,2,4,8]){
   if(G*PP>a.maxCards)continue;
   for(const TP of [1,2,4,8,16,32])for(const CP of phase==='P'?[1,2,4,8]:[1]){
    if(G%(TP*CP)||c.heads%TP)continue;const DP=G/(TP*CP);
    if(DP>32)continue;
    for(const EP of pow){if(EP>G||G%EP||c.experts%EP||G/EP>a.maxExpertReplicas)continue;
     out.push({G,TP,DP,CP,EP,EDP:G/EP,PP,cards:G*PP,nodes:ceil(G*PP/a.nodeCards)});
    }
   }
  }
  return out;
 }

 function roofline(blocks){return blocks.reduce((sum,b)=>sum+Math.max(b.computeMs,b.memoryMs),0);}
 function selectedMean(length,k){const n=Math.min(length,k);return (n*(n+1)/2+Math.max(0,length-k)*k)/length;}
 function phaseWork(c,t,context,phase){
  if(phase!=='P'||!c.ced)return {layerFactor:1,encoderTokens:phase==='P'?t:0,replayTokens:0,globalProjectionTokens:0,scope:'全部主干层；递归与全局注意力分别计算'};
  const enc=c.ced.encoderLayers,dec=c.layers-enc,replay=Math.min(context,c.window),fraction=replay/context;
  return {layerFactor:(enc+dec*fraction)/c.layers,encoderTokens:t,replayTokens:t*fraction,globalProjectionTokens:t,
   encoderLayers:enc,decoderLayers:dec,scope:'按实际层数与 bounded replay 长度分阶段；层内矩阵用已核验聚合形状按层分配，仍是预算代理'};
 }
 function attentionParts(c,t,context,phase,workContext=context){
  const n=phase==='P'?selectedMean(context,c.topTokens||context):Math.min(context,c.topTokens||context);
  let score=2*c.heads*(c.headDim+(c.valueDim||c.headDim))*n*(c.fullLayers||0)*t;
  if(c.kind==='compressed'){
   const work=phaseWork(c,t,workContext,phase),encGlobal=c.ced?c.ced.encoderGlobalLayers:c.layers,decGlobal=c.ced?c.layers-c.ced.encoderLayers:0;
   score=4*c.heads*c.headDim*n*(encGlobal*t+decGlobal*(phase==='P'?work.replayTokens:t));
   score+=4*c.heads*c.headDim*Math.min(context,c.window)*(c.ced?c.ced.encoderLayers*t+decGlobal*(phase==='P'?work.replayTokens:t):c.layers*t);
  }
  if(c.swaLayers)score+=2*c.heads*(c.headDim+c.valueDim)*Math.min(context,c.window)*c.swaLayers*t;
  const layers=c.kind==='compressed'?c.indexSources:(c.indexHeads?c.fullLayers:0);
  let index=2*(c.indexHeads||0)*(c.indexDim||0)*layers*context*(phase==='P'?.5:1)*t/(c.indexCompress||1);
  if(c.ced){
   const w=phaseWork(c,t,workContext,phase),enc=2*c.indexHeads*c.indexDim*c.ced.encoderIndexLayers*(phase==='P'?context/4:context/2)*t;
   const decTokens=phase==='P'?w.replayTokens:t,scan=phase==='P'?context/2:context;
   index=enc+2*c.indexHeads*c.indexDim*(scan+ c.ced.decoderReindexLayers*Math.min(context,c.ced.candidatePositions))*decTokens;
  }
  return {score,index,recurrent:c.linearLayers?6*c.linearLayers*c.linearHeads*c.linearDim*c.linearDim*t:0};
 }
 function evaluate(m,h,c,s,a,shape,B,phase,options={}){
  const z=shape,dec=decompose(m,c),ctx=phase==='P'?s.input:s.input+s.output,cc=cache(c,ctx,a),bytes=a.bits/8,scale=1+a.weightOverhead/100,skew=1+a.imbalance/100;
  const layerShare=ceil(c.layers/z.PP)/c.layers,expertShare=ceil(c.experts/z.EP)/c.experts,localB=ceil(B/z.DP),activeDP=Math.min(B,z.DP);
  const fullShard=Math.min(z.TP,c.cacheShard||1)*z.CP,stateShard=Math.min(z.TP,c.linearHeads||c.heads)*z.CP;
  const seqRank=((cc.full+cc.index)*ctx+cc.swa)*localB/fullShard+cc.fixed*localB/stateShard;
  const cacheGB=seqRank*(1+a.cacheOverhead/100)*layerShare/1e9;
  const weightGB=(dec.R*expertShare*bytes*layerShare+dec.F*2*layerShare/z.TP)*scale+dec.auxGB/z.TP;
  const workTokens=options.workTokens||s.input,chunkTokens=phase==='P'?Math.min(workTokens,a.chunk):1;
  const chunks=phase==='P'?ceil(workTokens/a.chunk):1;
  const activationGB=(c.hidden*(c.residualStreams||1)*a.activationFactor*2*localB*chunkTokens/(z.TP*z.CP)+(c.moeDim||512)*c.topK*2*2*B*chunkTokens/z.G)/1e9;
  const bufferGB=a.commBuffers*B*chunkTokens*c.topK*c.expertHidden*2/z.G/1e9;
  const rankGB=weightGB+cacheGB+activationGB+bufferGB+s.workspaceGB,availableGB=s.memoryGB*s.budgetPercent/100;
  if(rankGB>availableGB)return options.inspect?{rejected:true,reason:'memory',rankGB,availableGB,...z,B,phase}:null;
  const tokens=phase==='P'?B*workTokens:B,phaseDetail=phaseWork(c,tokens,workTokens,phase),pf=phaseDetail.layerFactor;
  const tensorPeak=h.id==='b300'?(a.bits===4?13.5:4.5):((a.bits===4?2:1)*a.peakFactor/100),bfPeak=h.id==='b300'?2.25:1*a.peakFactor/100*a.bf16Factor/100;
  const microbatches=z.PP>1?Math.min(localB,8):1,copies=microbatches*chunks;
  const expertReplicas=z.EDP||1,activeExpertReplicas=Math.min(expertReplicas,B),expertCards=z.cards*activeExpertReplicas/expertReplicas;
  const union=1-Math.pow(1-dec.q,tokens/(copies*activeExpertReplicas));
  const expertReadGB=dec.R*bytes*expertShare*union*pf*layerShare*scale*skew*copies;
  const attnB=dec.parts.attention||0,linearB=Math.max(0,dec.F-attnB-dec.inputB);
  const globalProjectionB=c.ced?c.ced.globalProjectionB:0;
  const sharedReadGB=(Math.max(0,linearB-dec.headB)*pf+dec.headB)*2/z.TP*layerShare*scale*copies;
  const attentionReadGB=(Math.max(0,attnB-globalProjectionB)*pf+globalProjectionB)*2/z.TP*layerShare*scale*copies;
  const expertFlops=2*dec.R*dec.q*pf*1e9*tokens,linearFlops=2*(Math.max(0,linearB-dec.headB)*pf+dec.headB)*1e9*tokens,attentionProjection=2*(Math.max(0,attnB-globalProjectionB)*pf+globalProjectionB)*1e9*tokens;
  const effectiveCards=z.cards*activeDP/z.DP,eff=a.computeEff/100,expertEff=eff*(phase==='P'?a.pExpertEff:a.dExpertEff)/100,attnEff=eff*a.attentionEff/100;
  const activationIOGB=4*c.hidden*2*tokens*c.layers/z.cards/1e9,lookupGB=(dec.inputB||dec.auxGB)?tokens*c.hidden*2*(dec.auxGB?2:1)/z.G/1e9:0;
  const bw=h.bandwidthTBs*1000*a.memoryEff/100;
  function at(position){
   const kv=cache(c,position,a),f=attentionParts(c,tokens,position,phase,workTokens);
   const kvReadGB=((kv.full*(phase==='P'?position:Math.min(position,c.topTokens||position))+kv.swa)*localB/fullShard*layerShare*(1+a.cacheOverhead/100)/1e9);
   const indexGB=kv.index*position*localB/fullShard*layerShare*(1+a.cacheOverhead/100)/1e9;
   const recurrentGB=kv.fixed*localB/stateShard*layerShare*(phase==='P'?1:2)*(1+a.cacheOverhead/100)/1e9;
   const specs=[['expert','路由专家 GEMM',expertFlops*skew,expertReadGB,tensorPeak,expertEff,expertCards],['linear','Dense / Shared / Router / 输出头',linearFlops,sharedReadGB+activationIOGB*.4,bfPeak,eff,effectiveCards],['attention','注意力投影与 QK / AV',attentionProjection+f.score,attentionReadGB+Math.max(0,kvReadGB)+activationIOGB*.6,bfPeak,attnEff,effectiveCards],['index','稀疏索引扫描',f.index,indexGB,bfPeak,attnEff,effectiveCards],['recurrent','KDA / GDN 递归与状态',f.recurrent,recurrentGB,bfPeak,attnEff,effectiveCards],['lookup','Embedding / 附加表查找',0,lookupGB,bfPeak,eff,effectiveCards]];
   return specs.map(([id,label,flops,gb,peak,eta,cards])=>{const computeMs=flops/(peak*1e15*cards*eta)*1000,memoryMs=gb/bw*1000;return {id,label,flops,gb,computeMs,memoryMs,timeMs:Math.max(computeMs,memoryMs),bound:computeMs>=memoryMs?'compute':'memory'};});
  }
  const blocks=at(ctx),samples=phase==='P'?[]:Array.from({length:8},(_,j)=>at(s.input+s.output*(j+.5)/8)),averageBlocks=phase==='P'?blocks:blocks.map((b,i)=>{let sum={flops:0,gb:0,computeMs:0,memoryMs:0,timeMs:0};for(const sample of samples){const x=sample[i];for(const k of Object.keys(sum))sum[k]+=x[k]/8;}return {...b,...sum};});
  const localTokens=ceil(B/z.DP)*(phase==='P'?workTokens:1)/z.CP;
  const tpGB=2*2*(z.TP-1)/z.TP*localTokens*c.hidden*2*c.layers/z.PP/1e9;
  const epGB=2*tokens*c.topK*c.expertHidden*2*(1-1/z.EP)/Math.max(1,expertCards/z.PP)*c.layers/z.PP/1e9*pf;
  const cross=Math.max(0,1-a.nodeCards/z.EP),cpGB=z.CP>1?(cc.full*s.input*B/z.G+cc.fixed*B/z.TP)*(z.CP-1)/z.CP/1e9:0;
  const ppGB=z.PP>1?tokens*c.hidden*2*(z.PP-1)/z.G/1e9:0;
  const tpCross=Math.max(0,1-a.nodeCards/z.TP),tpComm=tpGB*((1-tpCross)/a.intraGBps+tpCross/a.interGBps)*1000+2*c.layers/z.PP*Math.log2(z.TP)*(tpCross?a.interUs:a.intraUs)*copies/1000;
  const epComm=epGB*((1-cross)/a.intraGBps+cross/a.interGBps)*1000+2*c.layers/z.PP*Math.log2(z.EP)*(cross?a.interUs:a.intraUs)*copies/1000;
  const cpComm=cpGB/(z.TP*z.CP<=a.nodeCards?a.intraGBps:a.interGBps)*1000+(z.CP>1?c.layers*Math.log2(z.CP)*a.interUs/1000:0);
  const ppComm=ppGB/(z.nodes>1?a.interGBps:a.intraGBps)*1000+(z.PP-1)*(z.nodes>1?a.interUs:a.intraUs)*copies/1000;
  const redistributeGB=expertReplicas>1&&expertReplicas!==z.DP?2*tokens*c.hidden*2/z.G*c.layers/z.PP/1e9*pf:0;
  const redistributeMs=redistributeGB/(z.G<=a.nodeCards?a.intraGBps:a.interGBps)*1000;
  const communicationMs=tpComm+epComm+cpComm+ppComm+redistributeMs,bubble=1+(z.PP-1)/microbatches,operatorMs=roofline(blocks),avgOperatorMs=averageBlocks.reduce((t,b)=>t+b.timeMs,0),fixedMs=a.layerUs*c.layers*chunks*pf/1000;
  const exposedCommMs=Math.max(0,communicationMs-Math.min(communicationMs*a.overlap/100,operatorMs));
  const avgExposedCommMs=Math.max(0,communicationMs-Math.min(communicationMs*a.overlap/100,avgOperatorMs));
  const serviceMs=(operatorMs+exposedCommMs)*bubble+fixedMs,avgServiceMs=(avgOperatorMs+avgExposedCommMs)*bubble+fixedMs,mu=phase==='P'?B*1000/serviceMs:B*1000/(s.output*avgServiceMs);
  const firstOperatorMs=phase==='D'?roofline(at(s.input)):operatorMs,firstExposedCommMs=Math.max(0,communicationMs-Math.min(communicationMs*a.overlap/100,firstOperatorMs)),firstServiceMs=(firstOperatorMs+firstExposedCommMs)*bubble+fixedMs;
  return {...z,phase,phaseDetail,B,localB,activeDP,microbatches,chunks,rankGB,weightGB,cacheGB,activationGB,bufferGB,runtimeGB:s.workspaceGB,availableGB,blocks,averageBlocks,operatorMs,avgOperatorMs,firstServiceMs,computeMs:blocks.reduce((t,b)=>t+b.computeMs,0),memoryMs:blocks.reduce((t,b)=>t+b.memoryMs,0),communicationMs,communicationParts:{tp:tpComm,ep:epComm,cp:cpComm,pp:ppComm,redistribute:redistributeMs},exposedCommMs,avgExposedCommMs,fixedMs,bubble,serviceMs,avgServiceMs,decodeTotalMs:phase==='D'?s.output*avgServiceMs:0,mu,expertUnion:union,expertFlops,sharedFlops:linearFlops+attentionProjection,expertReadGB,sharedReadGB,attentionReadGB,stateIOGB:blocks.filter(b=>['attention','index','recurrent'].includes(b.id)).reduce((t,b)=>t+b.gb,0)-attentionReadGB,activationIOGB,lookupGB,tpGB,epGB,cpGB,ppGB,cache:cc,proxy:dec,peaks:{expertPF:tensorPeak,bf16PF:bfPeak},key:[z.G,z.TP,z.DP,z.CP,z.EP,z.EDP||1,z.PP,B].join('/')};
 }

 function documented(c,h,z,phase){if((z.EDP||1)!==1)return [];return (c.references||[]).filter(r=>r.hw===h.id&&r.scope==='exact'&&r.cards===z.cards&&r.pp===z.PP&&(r.attnDP||1)===z.DP&&r.tp/(r.attnDP||1)===z.TP&&(r.ep||r.tp)===z.EP&&(!r.cp||r.cp===1)&&z.CP===1&&(r.role===phase||r.role==='unified'));}
 function stagePool(m,h,c,s,a,phase){
  const out=[],rejected=[];
  for(const z of shapes(c,phase,a)){
   if(s.candidatePolicy==='documented'&&!documented(c,h,z,phase==='P'?'prefill':'decode').length)continue;
   for(const B of phase==='P'?[1,2,4,8,16]:[1,2,4,8,16,32,64,128]){
    if((phase==='D'&&B<z.DP)||B>(s.batchMax||32))continue;
    const r=evaluate(m,h,c,s,a,z,B,phase,{inspect:true});if(r?.rejected)rejected.push(r);else if(r)out.push(r);
   }
  }
  out.rejected=rejected;return out;
 }
 function loadClosure(m,h,c,s,a,d,n,unifiedShare=0){
  let batch=d.B,used=d;for(let i=0;i<12;i++){
   const next=Math.max(1,Math.min(d.B,ceil(s.rate/n*s.output*used.avgServiceMs/1000/(1-unifiedShare))));
   if(next===batch)break;batch=next;used=evaluate(m,h,c,s,a,d,batch,'D')||used;
  }
  return {batch,stage:used,meanActive:s.rate*s.output*used.avgServiceMs/1000/(1-unifiedShare)};
 }
 function compatibility(c,h,w){
  const p=documented(c,h,w.p,w.mode==='pd'?'prefill':'unified'),d=documented(c,h,w.d,w.mode==='pd'?'decode':'unified');
  const items=[{label:'具体权重与硬件',status:(c.references||[]).some(r=>r.hw===h.id&&r.scope==='exact')?'有公开参考':'缺少对应公开配置'},{label:'P 分组拓扑',status:p.length?'找到同形公开拓扑':'数学候选 / 后端待核验'},{label:'D 分组拓扑',status:d.length?'找到同形公开拓扑':'数学候选 / 后端待核验'},{label:'目标混合精度',status:'量化质量 / kernel 支持待核验'},{label:'PD 状态与重排',status:w.mode==='pd'?'缓存格式、切分和重排待核验':'合设，无跨实例状态传输'}];
  return {status:p.length&&d.length?'有公开拓扑参考':'理论分组待核验',items,references:[...new Map([...p,...d].map(r=>[r.id,r])).values()],executable:false};
 }
 function ordered(plans,s){return plans.sort((x,y)=>s.goal==='latency'?x.tpotMs-y.tpotMs||x.ttftMs-y.ttftMs||x.cards-y.cards:s.goal==='throughput'?y.reqPerCard-x.reqPerCard||x.cards-y.cards:x.cards-y.cards||x.tpotMs-y.tpotMs||x.ttftMs-y.ttftMs);}

 function solve(m,h,raw,initial,custom={},options={}){
  if(m.structureLimited)return {ok:true,pending:true,winner:null,alternatives:[],assumptions:assumptions(h,custom),architecture:raw,errors:['GLM-5.4权重与Loop配置已公开。当前计算引擎尚未覆盖两遍循环、第二遍局部KV及索引复用，不沿用GLM-5.3 Flash的部署结果。']};
  const s={batchMax:32,batchWaitMs:20,concurrencyMode:'minimum',candidatePolicy:'analytic',...initial},a=assumptions(h,custom),errors=validate(m,h,raw,s,a);
  if(errors.length)return {ok:false,errors,assumptions:a};
  if(m.pending&&!s.allowHypothesis)return {ok:true,pending:true,winner:null,alternatives:[],assumptions:a,architecture:raw,errors:['M4 权重与完整配置未公开。可启用假设实验，但不会生成工程部署结论。']};
  const c=architecture(raw,a),pPool=stagePool(m,h,c,s,a,'P'),dPool=stagePool(m,h,c,s,a,'D'),u=a.util/100;
  const ps=pPool.filter(p=>p.serviceMs<=s.ttftMax),ds=dPool.filter(d=>d.serviceMs<=s.tpotMax),plans=[];
  const rejected={memoryP:pPool.rejected.length,memoryD:dPool.rejected.length,stageLatency:pPool.length-ps.length+dPool.length-ds.length,batchWait:0,network:0,cardBudget:0,concurrency:0,latency:0};
  const transferGB=cache(c,s.input,a).sequenceBytes/1e9,closureCache=new Map();
  let fastestMeanActive=Infinity,peakCandidates=0;
  // Complete combination of the explicitly enumerated stage pools: no cost-first truncation.
  for(const p of ps)for(const d of ds){
   const np=ceil(s.rate/(u*p.mu)),nd=Math.max(ceil(s.rate/(u*d.mu)),s.concurrencyMode==='minimum'?ceil(s.concurrency/d.B):1),cards=np*p.cards+nd*d.cards,nodes=ceil(cards/a.nodeCards);
   if(cards>a.maxCards){rejected.cardBudget++;continue;}
   const batchWaitMs=(p.B-1)*np/(2*s.rate)*1000;if(batchWaitMs>s.batchWaitMs){rejected.batchWait++;continue;}
   const closureKey=d.key+':'+nd;if(!closureCache.has(closureKey))closureCache.set(closureKey,loadClosure(m,h,c,s,a,d,nd));const closure=closureCache.get(closureKey),meanActive=closure.meanActive;fastestMeanActive=Math.min(fastestMeanActive,meanActive);peakCandidates++;
   if(s.concurrencyMode==='limit'&&(nd*d.B>s.concurrency||meanActive>s.concurrency)){rejected.concurrency++;continue;}
   const linkGBps=nodes===1?a.intraGBps:a.pdGBps,repartition=p.TP!==d.TP||p.DP!==d.DP||p.PP!==d.PP||p.CP!==d.CP||p.EP!==d.EP||p.EDP!==d.EDP;
   const transferMs=transferGB/linkGBps*1000+a.serializeMs+(repartition?transferGB/a.repackGBps*1000:0),ttftMs=p.serviceMs+batchWaitMs+transferMs+closure.stage.firstServiceMs;
   if(s.rate*transferGB>linkGBps*u){rejected.network++;continue;}
   if(ttftMs>s.ttftMax){rejected.latency++;continue;}
   const reqCapacity=Math.min(np*p.mu,nd*d.mu)*u;
   plans.push({mode:'pd',p,d,np,nd,cards,nodes,installedCards:nodes*a.nodeCards,nodeCards:a.nodeCards,ttftMs,tpotMs:d.serviceMs,avgTpotMs:closure.stage.avgServiceMs,meanDecodeMs:s.output*closure.stage.avgServiceMs,meanActive,dSlots:nd*d.B,expectedBatch:closure.batch,batchWaitMs,reqCapacity,reqPerCard:reqCapacity/cards,transferGB,transferMs,repartition,networkGBps:s.rate*transferGB,networkBudgetGBps:linkGBps*u,pCards:np*p.cards,dCards:nd*d.cards,key:'pd:'+p.key+':'+d.key+':'+np+':'+nd});
  }
  for(const d of ds){
   const p=evaluate(m,h,c,s,a,d,1,'P');if(!p)continue;
   const rankGB=d.weightGB+d.cacheGB+p.cacheGB+Math.max(d.activationGB,p.activationGB)+Math.max(d.bufferGB,p.bufferGB)+s.workspaceGB;if(rankGB>d.availableGB)continue;
   const pWork=p.serviceMs,decodeWork=s.output*d.avgServiceMs/d.B,mu=1000/(pWork+decodeWork),nr=Math.max(ceil(s.rate/(u*mu)),s.concurrencyMode==='minimum'?ceil(s.concurrency/d.B):1),cards=nr*d.cards;
   if(cards>a.maxCards){rejected.cardBudget++;continue;}
   const pShare=s.rate/nr*pWork/1000,dShare=s.rate/nr*decodeWork/1000;if(pShare>=1||dShare>=1)continue;
   const closure=loadClosure(m,h,c,s,a,d,nr,pShare),meanActive=closure.meanActive;fastestMeanActive=Math.min(fastestMeanActive,meanActive);
   if(s.concurrencyMode==='limit'&&(nr*d.B>s.concurrency||meanActive>s.concurrency)){rejected.concurrency++;continue;}
   const tail=evaluate(m,h,c,s,a,d,1,'P',{workTokens:Math.min(s.input,a.chunk)});if(!tail)continue;
   const ttftMs=pWork/(1-dShare)+closure.stage.firstServiceMs/(1-pShare),tpotMs=d.serviceMs+tail.serviceMs,avgTpotMs=closure.stage.avgServiceMs/(1-pShare);
   if(ttftMs>s.ttftMax||tpotMs>s.tpotMax){rejected.latency++;continue;}
   const nodes=ceil(cards/a.nodeCards);plans.push({mode:'unified',p,d,nr,cards,nodes,installedCards:nodes*a.nodeCards,nodeCards:a.nodeCards,rankGB,ttftMs,tpotMs,avgTpotMs,meanDecodeMs:s.output*avgTpotMs,meanActive,dSlots:nr*d.B,expectedBatch:closure.batch,reqCapacity:nr*mu*u,reqPerCard:nr*mu*u/cards,transferGB:0,transferMs:0,batchWaitMs:0,interferenceMs:tail.serviceMs,pShare,key:'unified:'+d.key+':'+nr});
  }
  const ranked=ordered(plans,s),winner=ranked[0]||null,lowest=ordered([...plans],{...s,goal:'cards'})[0]||null,fastest=ordered([...plans],{...s,goal:'latency'})[0]||null;
  if(winner)winner.compatibility=compatibility(c,h,winner);
  const sameCost=winner?ranked.filter(x=>x.key!==winner.key&&x.cards===winner.cards&&x.tpotMs<=winner.tpotMs*1.05&&x.ttftMs<=Math.max(winner.ttftMs*1.1, winner.ttftMs+1)).slice(0,3):[];
  const frontier=[];let minLatency=Infinity;for(const x of [...plans].sort((x,y)=>x.cards-y.cards||x.tpotMs-y.tpotMs)){if(x.tpotMs<minLatency-1e-6){minLatency=x.tpotMs;frontier.push(x);} }
  const alternatives=[],seen=new Set();for(const x of ranked){const k=x.mode+':'+x.cards+':'+x.d.key+':'+x.p.key;if(!seen.has(k)){seen.add(k);alternatives.push(x);}if(alternatives.length===6)break;}
  const load={mode:s.concurrencyMode,requested:s.concurrency,meanActive:winner?.meanActive??(Number.isFinite(fastestMeanActive)?fastestMeanActive:null),plannedSlots:winner?.dSlots||null,expectedBatch:winner?.expectedBatch||null,law:'N_decode = λ × E[T_decode]，只含生成阶段；不是队列/P99预测'};
  const result={ok:true,winner,sameCost,lowest,fastest,frontier,alternatives,bestPD:ranked.find(x=>x.mode==='pd')||null,bestUnified:ranked.find(x=>x.mode==='unified')||null,assumptions:a,architecture:c,load,counts:{p:pPool.length,d:dPool.length,pSLO:ps.length,dSLO:ds.length,plans:plans.length,pairs:ps.length*ds.length,prunedP:false,prunedD:false,rejected},transferGB,scope:'枚举 G≤128、TP≤32、P侧CP≤8、PP≤8，EP须整除G及专家数，专家复制组不超过填写上限；批量取2的幂档位。不证明范围外或实际运行最优。',errors:winner?[]:[s.concurrencyMode==='limit'&&rejected.concurrency?'全局生成并发上限与目标请求率/生成时长不相容。可降低请求率、提高并发上限或降低生成时间。':'当前容量、组批、服务时间、拓扑政策或卡数预算内没有理论可行方案。']};
  if(options.full)result.stageCandidates={p:pPool,d:dPool};return result;
 }
 function sensitivity(m,h,c,s,a){
  return [['保守',.75],['基准',1],['乐观',1.25]].map(([label,k])=>{const out=solve(m,h,c,s,{...a,computeEff:clamp(a.computeEff*k,1,100),memoryEff:clamp(a.memoryEff*k,1,100),intraGBps:a.intraGBps*k,interGBps:a.interGBps*k});const w=out.winner;return {label,scale:k,winner:w?{mode:w.mode,cards:w.cards,nodes:w.nodes,ttftMs:w.ttftMs,tpotMs:w.tpotMs,np:w.np,nd:w.nd,p:w.p.key,d:w.d.key}:null};});
 }
 function margins(w,s,a){
  const memory=w.mode==='unified'?w.p.availableGB-w.rankGB:Math.min(w.p.availableGB-w.p.rankGB,w.d.availableGB-w.d.rankGB);
  const link=w.nodes===1?a.intraGBps:a.pdGBps;
  const baseTime=w.ttftMs-(w.mode==='pd'?w.transferGB/link*1000:0);
  const timeBudget=s.ttftMax-baseTime;
  return {memoryGB:memory,capacityReqs:w.reqCapacity-s.rate,ttftMs:s.ttftMax-w.ttftMs,tpotMs:s.tpotMax-w.tpotMs,linkGBps:link,
   pdMeanMinGBps:w.mode==='pd'?s.rate*w.transferGB/(a.util/100):0,pdLatencyMinGBps:w.mode==='pd'&&timeBudget>0?w.transferGB/timeBudget*1000:0,
   transferScope:'传输完整状态预算；均值带宽与单请求时间预算分别检查，不预测共享链路队列'};
 }
 function devicePlacement(w){
  const n=w.nodeCards||8,nodes=Array.from({length:w.nodes},(_,id)=>({id,capacity:n,devices:[]}));
  const units=[];for(const role of w.mode==='pd'?['P','D']:['合设']){const z=role==='P'?w.p:w.d,count=w.mode==='pd'?(role==='P'?w.np:w.nd):w.nr;
   for(let id=0;id<count;id++)for(let pp=0;pp<z.PP;pp++)units.push({role,id,pp,z});}
  units.sort((a,b)=>b.z.G-a.z.G);
  for(const u of units){let rank=0;while(rank<u.z.G){const count=Math.min(n,u.z.G-rank);let node=nodes.find(x=>n-x.devices.length>=count);if(!node)throw Error('设备分配超出节点预算');
    for(let j=0;j<count;j++,rank++){const z=u.z;node.devices.push({ordinal:node.devices.length,role:u.role,instance:u.id,rank:u.pp*z.G+rank,pipeline:u.pp,attentionTP:rank%z.TP,contextCP:Math.floor(rank/z.TP)%z.CP,attentionDP:Math.floor(rank/(z.TP*z.CP)),expertRank:rank%z.EP,expertReplica:Math.floor(rank/z.EP)});}}
  }return nodes;
 }
 function stability(m,h,c,s,a){
  const base=solve(m,h,c,s,a),key=w=>w?[w.mode,w.cards,w.p.key,w.d.key,w.np||w.nr,w.nd||w.nr].join(':'):'none';
  const scenarios=[['计算效率 −25%',{computeEff:a.computeEff*.75}],['HBM效率 −25%',{memoryEff:a.memoryEff*.75}],['跨机带宽 −25%',{interGBps:a.interGBps*.75,pdGBps:a.pdGBps*.75}],['专家不均 +15百分点',{imbalance:a.imbalance+15}],['请求率 +25%',{}, {rate:s.rate*1.25}],['输入长度 ×2',{}, {input:Math.min(m.context-s.output,s.input*2)}],['输出长度 ×2',{}, {output:Math.min(m.context-s.input,s.output*2)}]];
  return {baseline:key(base.winner),scope:'单因素情景，不是统计置信区间；每个情景重新枚举，不混用负载或精度。',rows:scenarios.map(([label,delta,load])=>{const r=solve(m,h,c,{...s,...load},{...a,...delta}),w=r.winner;return {label,same:key(w)===key(base.winner),winner:w?{mode:w.mode,cards:w.cards,nodes:w.nodes,tpotMs:w.tpotMs,ttftMs:w.ttftMs,p:w.p.key,d:w.d.key,np:w.np||w.nr,nd:w.nd||w.nr}:null};})};
 }
 function deviceGroups(w){
  const groups=new Map();for(const n of devicePlacement(w))for(const d of n.devices){
   const axes=[['TP',`${d.pipeline}/${d.attentionDP}/${d.contextCP}`],['CP',`${d.pipeline}/${d.attentionDP}/${d.attentionTP}`],['Attention DP',`${d.pipeline}/${d.contextCP}/${d.attentionTP}`],['EP',`${d.pipeline}/${d.expertReplica}`],['专家复制',`${d.pipeline}/${d.expertRank}`],['PP',`${d.rank%(d.role==='P'?w.p.G:w.d.G)}`]];
   for(const [axis,coords] of axes){const key=`${d.role}/${d.instance}/${axis}/${coords}`;if(!groups.has(key))groups.set(key,{role:d.role,instance:d.instance,axis,coords,ranks:[],nodes:[]});const g=groups.get(key);g.ranks.push(d.rank);if(!g.nodes.includes(n.id))g.nodes.push(n.id);}
  }return [...groups.values()];
 }
 const api={modelVersion:3,phaseWork,margins,devicePlacement,deviceGroups,stability,roofline,attentionParts,selectedMean,compatibility,defaults,assumptions,architecture,decompose,cache,validate,shapes,evaluate,solve,sensitivity};
 global.DEPLOYMENT_THEORY_ENGINE=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
