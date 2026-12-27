const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=__dirname,read=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'data.js'),'utf8'),context);
vm.runInNewContext(fs.readFileSync(path.join(root,'parameter-display.js'),'utf8'),context);
const A=context.window.ATLAS,audit=read('evidence/parameter-review-2026-12-07.json'),find=id=>A.models.find(m=>m.id===id);
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,`${x} != ${y}`);
assert.equal(audit.models.length,A.models.length);
assert.equal(new Set(audit.models.map(m=>m.id)).size,36);
assert.equal(A.parameterReview.updated,audit.reviewedOn);
for(const m of A.models){
  const record=audit.models.find(r=>r.id===m.id);assert(record,m.id);
  assert(Number.isFinite(m.total)&&m.total>0,m.id);assert(Number.isFinite(m.active)&&m.active>0&&m.active<=m.total,m.id);
  if(!m.moe)assert.equal(m.total,m.active,m.id+' Dense full-model convention');
  if(m.activePrefill)assert(m.activePrefill>0&&m.activePrefill<=m.total,m.id);
  if(m.experts)assert(m.topK>0&&m.topK<=m.experts,m.id);
  assert.equal(record.applied.totalB,m.total);assert.equal(record.applied.activeB,m.active);
  assert.equal(record.applied.memoryB,m.memory??null);assert.equal(record.applied.auxB,m.aux??null);
  assert.equal(record.displayBasis,m.parameterBasis);assert.equal(m.parameterReviewedOn,record.reviewedOn);
  assert(m.parameterNote&&m.parameterScaleSource.startsWith('https://')&&m.parameterReviewSource.endsWith('#'+m.id),m.id);
  assert.equal(record.cardSnapshot.status,200,m.id+' model card');
  assert(/^[a-f0-9]{64}$/.test(record.cardSnapshot.sha256));
  if(record.configSnapshot){
    const buffer=fs.readFileSync(path.join(root,record.configSnapshot.savedPath));
    assert.equal(crypto.createHash('sha256').update(buffer).digest('hex'),record.configSnapshot.sha256,m.id+' saved fresh config');
    assert(record.configSnapshot.matchesSavedConfig,m.id);
    const full=JSON.parse(buffer),c=full.text_config||full;
    const fields={layers:c.num_hidden_layers??c.num_layers,hidden:c.hidden_size,experts:c.n_routed_experts??c.num_experts??c.num_local_experts,topK:c.num_experts_per_tok??c.num_experts_per_token,shared:c.n_shared_experts??c.num_shared_experts??(c.shared_expert_intermediate_size>0?1:undefined)};
    for(const [key,value] of Object.entries(fields))if(value!==undefined&&value!==null){assert.equal(m[key],value,m.id+' '+key);assert.equal(record.structureChecks[key].value,value);}
  }
  const routed=m.breakdown?.parts.find(p=>p.key==='routed');
  if(routed&&routed.total>0)near(routed.active,routed.total*m.topK/m.experts);
  const html=context.window.PARAMETER_DISPLAY.scope(m);
  assert(html.includes(m.parameterBasisLabel));assert(html.includes(m.parameterReviewSource));
  if(!m.moe)assert(html.includes('100%')&&html.includes('完整矩阵'));
}
// Independent integer count from the official Linear, Embedding and RMSNorm definitions.
function countGlm(c){
  const h=c.hidden_size,I=c.ffn_hidden_size,V=c.padded_vocab_size,Q=c.num_attention_heads*c.kv_channels,KV=c.multi_query_group_num*c.kv_channels;
  assert.equal(c.add_bias_linear,false);assert.equal(c.add_qkv_bias,true);assert.equal(c.rmsnorm,true);assert.equal(c.tie_word_embeddings,false);assert.equal(c.post_layer_norm,true);
  const tensors=[[V,h],[V,h],[h]];
  for(let layer=0;layer<c.num_layers;layer++)tensors.push([Q+2*KV,h],[Q+2*KV],[h,Q],[2*I,h],[h,I],[h],[h]);
  return tensors.reduce((sum,shape)=>sum+shape.reduce((a,b)=>a*b,1),0);
}
for(const [id,hf] of [['chatglm2','zai-org__chatglm2-6b'],['glm4','zai-org__glm-4-9b']]){
  const count=countGlm(read('evidence/configs/'+hf+'__config.json'));
  assert.equal(count,audit.independent[id].totalParameters);near(count/1e9,find(id).total);near(count/1e9,find(id).breakdown.total);
}
const g=audit.independent.glm4;
assert.equal(g.api.safetensors.total,g.storedElements);
assert.equal(g.storedElements-g.excludedBuffer.elements,g.totalParameters);
assert.equal(g.weightIndex.totalSizeBytes,g.storedElements*2);
assert.equal(g.excludedBuffer.learnable,false);
assert.equal(find('glm4').hf,'zai-org/glm-4-9b');assert.equal(find('glm4').context,8192);assert.equal(find('glm4').configContext,8192);
for(const [id,expected] of [['qwen25',72.7],['qwen3-8b',8.2],['ds-llm',67.4]]){assert.equal(find(id).total,expected);assert.equal(find(id).parameterBasis,'official');}
assert.equal(audit.independent.qwen7.api.safetensors.total,audit.independent.qwen7.totalParameters);
near(find('qwen7').total*1e9,audit.independent.qwen7.totalParameters);
const mi=audit.independent.mimo7;
assert.equal(mi.totalParameters+mi.mtpParameters,mi.publishedElements);assert.equal(mi.api.safetensors.total,mi.publishedElements);
near(find('mimo7').total*1e9,mi.totalParameters);near(find('mimo7').aux*1e9,mi.mtpParameters);
for(const id of ['qwen-next','qwen35','qwen38next','qwen4'])assert.equal(find(id).shared,1);
assert.equal(find('qwen38next').aux,4);assert.equal(find('ds-v41').activePrefill,8);assert.equal(find('ds-v41').active,16);assert.equal(find('ds-v41').memory,196);
assert.equal(find('ds-v32').parameterBasis,'family-reference');assert.equal(context.window.PARAMETER_DISPLAY.marker(find('ds-v32')),'*');
assert.equal(find('minimaxm4').releaseStatus,'weights-pending');assert(!find('minimaxm4').breakdown);
const loop=read('evidence/glm54-parameter-review.json');near(loop.calculatedMain.total,find('glm54').breakdown.total);assert.equal(loop.headerCaptures.length,6);assert(loop.headerCaptures.every(h=>h.status===200));assert.equal(find('glm54').loop.executionLayers,106);assert(find('glm54').parameterNote.includes('唯一权重'));assert.equal(find('glm54').breakdown.activationComplete,false);
console.log('PASS parameters: all 36 source/config records, Dense and MoE conventions, independent GLM counts, metadata cross-checks and auxiliary boundaries.');
