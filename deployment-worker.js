self.window=self;
importScripts('deployment-data.js','deployment-theory-data.js','deployment-theory-engine.js');
self.onmessage=e=>{const q=e.data;try{const m=DEPLOYMENT_DATA.models.find(x=>x.id===q.modelId),h=DEPLOYMENT_DATA.hardware.find(x=>x.id===q.hw),c={...DEPLOYMENT_THEORY_DATA.models[m.id],references:DEPLOYMENT_DATA.recipes.filter(r=>r.modelId===m.id)},E=DEPLOYMENT_THEORY_ENGINE;
 if(q.type==='stability'){postMessage({id:q.id,...E.stability(m,h,c,q.settings,q.assumptions)});}
 else if(q.type==='map'){const inputs=[1024,8192,32768],rates=[.1,.25,.5,1,2,4,8],cells=[];for(let i=0;i<inputs.length;i++)for(const rate of rates){const r=E.solve(m,h,c,{...q.settings,input:inputs[i],rate},q.assumptions),w=r.winner;cells.push({row:i,rate,winner:w?{cards:w.cards,mode:w.mode}:null});}postMessage({id:q.id,inputs,rates,cells});}
 else{const r=E.solve(m,h,c,q.settings,{...q.assumptions,maxCards:q.maxCards});postMessage({id:q.id,winner:r.winner?{cards:r.winner.cards}:null,rejected:r.counts?.rejected||{memoryP:0,memoryD:0,stageLatency:0,batchWait:0,cardBudget:0,concurrency:0,network:0}});}
 }catch(err){postMessage({id:q.id,error:err.message});}};
