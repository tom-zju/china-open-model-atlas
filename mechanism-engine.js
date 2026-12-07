(function(global){
 'use strict';
 const defaults={context:8192,batch:4,heads:32,kvHeads:4,keyDim:128,valueDim:128,latent:512,rope:64,topK:1024,kvBytes:2,stateBytes:4,layers:32,linearLayers:24};
 function validate(s){const errors=[];for(const k of Object.keys(defaults))if(!Number.isSafeInteger(s[k])||s[k]<(k==='rope'||k==='linearLayers'?0:1))errors.push('维度、长度与数量须为整数，且在允许范围内。');
  if(s.context>1048576||s.batch>10000||s.heads>256||s.kvHeads>s.heads||s.heads%s.kvHeads||s.keyDim>4096||s.valueDim>4096||s.latent>65536||s.rope>4096||s.topK>1048576||s.layers>256||s.linearLayers>s.layers||![1,2,4].includes(s.kvBytes)||![2,4].includes(s.stateBytes))errors.push('超出教学范围；KV头须整除查询头数，线性层不得超过总层数。');
  const largest=Math.max(s.batch*s.layers*s.context*s.heads*(s.keyDim+s.valueDim)*s.kvBytes,s.batch*s.layers*s.heads*s.keyDim*s.valueDim*s.stateBytes,s.batch*s.heads*s.context*(s.context+1)/2);if(largest>Number.MAX_SAFE_INTEGER)errors.push('输入组合过大，超出可精确计数范围，请缩小维度或负载。');return [...new Set(errors)];}
 function connections(n,k){const q=Math.min(n,k);return q*(q+1)/2+(n-q)*q;}
 function calculate(input={}){const s={...defaults,...input},errors=validate(s);if(errors.length)return {ok:false,errors};
  const unit={mha:s.heads*(s.keyDim+s.valueDim)*s.kvBytes,mqa:(s.keyDim+s.valueDim)*s.kvBytes,gqa:s.kvHeads*(s.keyDim+s.valueDim)*s.kvBytes,mla:(s.latent+s.rope)*s.kvBytes,state:s.heads*s.keyDim*s.valueDim*s.stateBytes};
  function memory(n){return {context:n,mha:s.batch*s.layers*n*unit.mha,mqa:s.batch*s.layers*n*unit.mqa,gqa:s.batch*s.layers*n*unit.gqa,mla:s.batch*s.layers*n*unit.mla,state:s.batch*s.layers*unit.state,hybrid:s.batch*((s.layers-s.linearLayers)*n*unit.gqa+s.linearLayers*unit.state)};}
  return {ok:true,settings:s,unit,memory:memory(s.context),trend:[1024,8192,32768,131072].map(memory),connections:{prefillFull:s.batch*s.heads*connections(s.context,s.context),prefillSelected:s.batch*s.heads*connections(s.context,s.topK),decodeFull:s.batch*s.heads*s.context,decodeSelected:s.batch*s.heads*Math.min(s.context,s.topK)},formulas:{kv:'B × L × N × Hkv × (dk+dv) × KV_bytes',mla:'B × L × N × (latent+RoPE) × KV_bytes',state:'B × L × H × dk × dv × state_bytes',hybrid:'B × [L_global × N × Hkv × (dk+dv) × KV_bytes + L_linear × H × dk × dv × state_bytes]',prefillSelected:'B × H × [q(q+1)/2 + (N−q)q], q=min(N,K)'},scope:'统一手填结构的历史状态教学预算。未含权重、索引、卷积、压缩器、跨层共享、工作区、状态检查点或真实kernel性能；不是命名模型的显存/速度预测。'};
 }
 const api={defaults,validate,connections,calculate};global.MECHANISM_ENGINE=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
