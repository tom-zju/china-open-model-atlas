const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),E=require('./deployment-theory-engine.js');
const ctx={window:{}};for(const file of ['deployment-data.js','deployment-theory-data.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,file),'utf8'),ctx);
const D=ctx.window.DEPLOYMENT_DATA,A=ctx.window.DEPLOYMENT_THEORY_DATA,arch=m=>({...A.models[m.id],references:D.recipes.filter(r=>r.modelId===m.id)}),near=(a,b)=>assert(Math.abs(a-b)<1e-8*Math.max(1,Math.abs(a),Math.abs(b)));
const settings=h=>({input:8192,output:1024,rate:1,concurrency:16,concurrencyMode:'minimum',batchMax:32,batchWaitMs:20,memoryGB:h.memoryGB,budgetPercent:80,workspaceGB:8,ttftMax:3000,tpotMax:50,goal:'cards'});
// Serial compute-bound and memory-bound operators cannot hide each other.
assert.equal(E.roofline([{computeMs:10,memoryMs:1},{computeMs:1,memoryMs:10}]),20);
near(E.selectedMean(4,2),1.75);
for(const m of D.models)for(const h of D.hardware){const s=settings(h),r=E.solve(m,h,arch(m),s,{}, {full:true});assert(r.ok);
 if(m.structureLimited){assert(r.pending);assert.equal(r.winner,null);continue;}
 if(m.pending){assert(r.pending);assert.equal(r.winner,null);assert(E.solve(m,h,arch(m),{...s,allowHypothesis:true}).architecture.assumed);continue;}
 assert(r.winner,m.id+'/'+h.id);assert.equal(r.counts.prunedP,false);assert.equal(r.counts.prunedD,false);assert.equal(r.counts.pairs,r.counts.pSLO*r.counts.dSLO);assert.equal(r.architecture.parameters.source,'tensor-'+m.id);
 for(const z of [...r.stageCandidates.p,...r.stageCandidates.d]){assert(z.rankGB<=z.availableGB);near(z.rankGB,z.weightGB+z.cacheGB+z.activationGB+z.bufferGB+z.runtimeGB);near(z.operatorMs,E.roofline(z.blocks));assert(z.operatorMs+1e-8>=Math.max(z.computeMs,z.memoryMs));assert(z.avgServiceMs<=z.serviceMs+1e-8);assert(z.firstServiceMs<=z.avgServiceMs+1e-8);near(z.avgExposedCommMs,Math.max(0,z.communicationMs-Math.min(z.communicationMs*r.assumptions.overlap/100,z.avgOperatorMs)));assert.equal(z.G,z.TP*z.DP*z.CP);assert.equal(z.EP*z.EDP,z.G);assert.equal(r.architecture.experts%z.EP,0);assert.equal(z.cards,z.G*z.PP);assert(z.activeDP<=z.DP);}
 for(const w of r.alternatives){assert(w.cards<=256);assert(w.reqCapacity>=s.rate);near(w.meanActive,s.rate*w.meanDecodeMs/1000);assert(w.dSlots>=s.concurrency);assert(w.meanActive<=w.dSlots);assert(w.expectedBatch<=w.d.B);assert(w.tpotMs<=s.tpotMax);assert(w.ttftMs<=s.ttftMax);if(w.mode==='pd'){assert.equal(w.cards,w.np*w.p.cards+w.nd*w.d.cards);assert(w.batchWaitMs<=s.batchWaitMs);assert(w.networkGBps<=w.networkBudgetGBps);}else assert.equal(w.cards,w.nr*w.d.cards);}
 assert.equal(r.winner.compatibility.executable,false);assert.equal(E.solve(m,h,arch(m),{...s,rate:1e8}).winner,null);assert.equal(E.solve(m,h,arch(m),s,{dExpertEff:101}).ok,false);assert.equal(E.solve(m,h,arch(m),{...s,batchMax:0}).ok,false);
 const placement=E.devicePlacement(r.winner),devices=placement.flatMap(n=>n.devices);assert.equal(devices.length,r.winner.cards);assert.equal(new Set(devices.map(d=>d.role+':'+d.instance+':'+d.rank)).size,devices.length);assert(placement.every(n=>n.devices.length<=n.capacity));assert.equal(r.winner.installedCards,r.winner.nodes*r.winner.nodeCards);
 const margin=E.margins(r.winner,s,r.assumptions);assert(margin.memoryGB>=0);assert(margin.capacityReqs>=0);assert(margin.ttftMs>=0);assert(margin.tpotMs>=0);
 const dec=E.decompose(m,arch(m));near(dec.R+dec.F,A.models[m.id].parameters.totalB);assert.equal(dec.kind,'tensor');assert(dec.auxGB>=0);
}
const kimi=D.models.find(x=>x.id==='k31'),h=D.hardware[0],s=settings(h),r=E.solve(kimi,h,arch(kimi),s);
assert.equal(E.solve(kimi,h,arch(kimi),{...s,concurrencyMode:'limit'}).winner,null,'16 hard slots cannot sustain this modeled load');
assert(E.solve(kimi,h,arch(kimi),{...s,concurrencyMode:'limit',rate:.1}).winner,'Lower arrival rate should permit the hard limit');
assert.equal(E.solve(kimi,h,arch(kimi),{...s,candidatePolicy:'documented'}).counts.prunedP,false);
const z=r.winner.d,full=E.evaluate(kimi,h,arch(kimi),s,r.assumptions,z,z.B,'D'),long=E.evaluate(kimi,h,arch(kimi),{...s,output:2048},r.assumptions,z,z.B,'D');assert(full&&long);assert(long.decodeTotalMs>full.decodeTotalMs);assert(long.cacheGB>=full.cacheGB);
const low=E.solve(kimi,h,arch(kimi),s,{pdGBps:.001});assert.equal(low.bestPD,null,'PD shared fabric must be separate from per-rank EP link');
assert.equal(A.sources.length,11);for(const x of A.sources)assert(/^[0-9a-f]{64}$/.test(x.sha256));
const deep=D.models[0],ced=arch(deep),a=E.assumptions(h);
near(E.phaseWork(ced,8192,8192,'P').layerFactor,(20+20*128/8192)/40);
near(E.phaseWork(ced,64,64,'P').layerFactor,1);
assert.equal(E.phaseWork(ced,64,64,'D').layerFactor,1);
near(E.phaseWork(ced,8192,8192,'P').replayTokens,128);
const shapes=E.shapes(ced,'D',a);assert(shapes.some(z=>z.EDP===2));assert(shapes.some(z=>z.TP===16));assert(shapes.some(z=>z.PP===8));assert(E.shapes(ced,'P',a).some(z=>z.CP===8));
const fullShape=shapes.find(z=>z.G===8&&z.TP===8&&z.PP===1&&z.EDP===1),replicaShape=shapes.find(z=>z.G===8&&z.TP===8&&z.PP===1&&z.EDP===2);
const fullStage=E.evaluate(deep,h,ced,s,a,fullShape,32,'D'),repStage=E.evaluate(deep,h,ced,s,a,replicaShape,32,'D');assert(fullStage&&repStage);assert(repStage.weightGB>fullStage.weightGB);assert(repStage.expertReadGB>fullStage.expertReadGB);assert(repStage.communicationParts.redistribute>0);
const quad=E.solve(deep,h,ced,s,{nodeCards:4});assert(quad.winner);assert.equal(quad.winner.nodeCards,4);assert(E.devicePlacement(quad.winner).every(n=>n.capacity===4));
const stage1=E.evaluate(deep,h,ced,s,a,fullShape,1,'P');assert(stage1.phaseDetail.replayTokens===128);assert(stage1.phaseDetail.layerFactor>.5);
const pd=E.solve(deep,h,ced,s).bestPD;if(pd){const v=E.margins(pd,s,a);assert(v.pdMeanMinGBps<=v.linkGBps);assert(v.pdLatencyMinGBps<=v.linkGBps);assert(pd.ttftMs>=pd.p.serviceMs+pd.batchWaitMs+pd.transferMs);}
assert.equal(E.solve(deep,h,ced,s,{nodeCards:3}).ok,false);
console.log("PASS theory V6: phase/replay workload, legal expert replicas, all stage budgets, topology placement, first-token and PD constraints, five-model closure and source boundaries.");
