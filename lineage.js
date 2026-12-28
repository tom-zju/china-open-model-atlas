(() => {
  'use strict';
  const {models}=window.ATLAS,P=window.PARAMETER_DISPLAY;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const find=id=>models.find(m=>m.id===id);
  const term=id=>window.ARCHITECTURE_TERMS.definitions.find(t=>t.id===id);
  const categories=[
    {id:'attention',label:'注意力与门控',color:'#6177b5'},
    {id:'experts',label:'前馈与专家',color:'#3e7e69'},
    {id:'residual',label:'残差连接',color:'#ab7891'},
    {id:'execution',label:'计算路径',color:'#b18d5b'},
    {id:'memory',label:'条件记忆',color:'#748248'},
    {id:'system',label:'缓存与系统',color:'#638e94'},
    {id:'auxiliary',label:'模态与辅助',color:'#8c67b6'}
  ];
  function profile(m){
    const previous=find(m.parent),features=[];
    for(const dimension of window.ARCHITECTURE.dimensions){
      const c=window.ARCHITECTURE.cell(m,dimension.id);
      // Generic diagrams and unverified omissions are not model innovations.
      if(c.unknown||c.illustrative)continue;
      const old=previous?window.ARCHITECTURE.cell(previous,dimension.id):null;
      const oldKnown=old&&!old.unknown&&!old.illustrative;
      let status=!previous?'起点机制':!oldKnown?'本代披露':c.title!==old.title?'机制变化':'机制延续';
      let priority=status==='机制延续'?0:90;
      let copy=c.why;
      if(dimension.id==='experts'){
        copy=c.title==='Stable LatentMoE'?'在较窄的潜在空间执行路由专家，配合稳定性设计。':c.sub;
        if(oldKnown&&c.title===old.title&&m.experts&&previous.experts&&(m.experts!==previous.experts||m.topK!==previous.topK||m.shared!==previous.shared)){
          status='专家配置变化';priority=45;
        }
      }
      let category=dimension.id;
      if(dimension.id==='auxiliary'){
        category=m.memory?'memory':/KV|状态/.test(c.title)?'system':'auxiliary';
        if(category==='system'&&c.title!=='MFlashKV'){
          status='配套机制';priority=0;
        }
        if(category==='auxiliary')priority=status==='机制延续'?0:70;
        if(m.memory)copy=m.id==='ds-v41'?'按词元模式稀疏查询；196B 记忆在 552B 主干之外单列。':c.why;
        if(m.memory&&oldKnown&&c.title===old.title&&m.memory!==previous.memory){status='记忆规模变化';priority=40;}
      }
      if(dimension.id==='execution')copy=c.why;
      if(dimension.id==='residual')copy=term(c.title==='mHC'?'mhc':c.title==='AttnRes'?'attnres':'gated-residual')?.summary||copy;
      const ids=window.ARCHITECTURE_TERMS.forModule(m,dimension.id).filter(id=>id!=='kv-cache'||category==='system');
      const oldIds=oldKnown?window.ARCHITECTURE_TERMS.forModule(previous,dimension.id):[];
      const newIds=ids.filter(id=>!oldIds.includes(id));
      let links=ids;
      if(dimension.id==='experts')links=c.title==='Stable LatentMoE'?['stable-latent-moe']:c.title==='Dense FFN'?['dense-ffn']:['moe'];
      if(dimension.id==='attention'&&newIds.length&&oldKnown)links=newIds;
      const indexing=dimension.id==='attention'?(window.ARCHITECTURE_INDEXING?.forModel(m)||[]):[];
      if(indexing.length&&status==='机制延续'){status='索引配置披露';priority=85;}
      features.push({dimension:dimension.id,category,title:c.title,copy,status,priority,terms:links,indexing});
    }
    const primary=features.filter(f=>f.priority>0).sort((a,b)=>b.priority-a.priority).slice(0,3);
    // A continuation still gets a readable summary without inventing an upgrade.
    if(!primary.length)primary.push(...features.filter(f=>f.category==='attention'||f.category==='experts').slice(0,2));
    return {previous,primary:features.filter(f=>primary.includes(f)),rest:features.filter(f=>!primary.includes(f))};
  }
  function feature(m,f){
    const category=categories.find(c=>c.id===f.category);
    return `<div class="lineage-feature ${f.priority?'is-change':'is-continuation'}" data-lineage-category="${f.category}" data-lineage-status="${f.status}" style="--module-color:${category.color}"><div class="lineage-feature-meta"><span>${category.label}</span><span>${f.status}</span></div><strong>${esc(f.title)}</strong><p>${esc(f.copy)}</p>${f.terms.length?`<div class="lineage-term-links">${f.terms.filter(id=>!f.indexing.some(x=>x.id===id)).map(id=>`<button class="lineage-term-link" data-lineage-term="${id}" data-lineage-model="${m.id}" data-lineage-dimension="${f.dimension}" title="${esc(term(id)?.chinese||id)} · 查看原理" aria-label="${esc(m.name)}：查看 ${esc(term(id)?.label||id)} 原理">${esc(term(id)?.label||id)} ↗</button>`).join('')}</div>`:`<button class="lineage-term-link" data-lineage-architecture="${m.id}" data-lineage-dimension="${f.dimension}">查看架构说明 ↗</button>`}${f.indexing.length?`<div class="lineage-indexing"><h4>索引、选择与复用</h4>${f.indexing.map(x=>`<article data-lineage-indexing="${x.id}"><b>${esc(x.title)}</b><p>${esc(x.copy)}</p><div class="lineage-term-links"><button class="lineage-term-link" data-lineage-term="${x.id}" data-lineage-model="${m.id}" data-lineage-dimension="attention">${esc(term(x.id)?.label||x.title)} 图解 ↗</button><a class="source-link" href="${esc(x.source)}" target="_blank" rel="noopener noreferrer">官方依据 ↗</a></div></article>`).join('')}</div>`:''}</div>`;
  }
  function card(m,index,selectedId){
    const p=profile(m),changed=p.rest.filter(f=>f.priority>0).length,continued=p.rest.length-changed;
    const pending=m.releaseStatus==='weights-pending';
    return `<article class="lineage-node ${m.id===selectedId?'is-selected':''}" data-lineage-node="${m.id}"><div class="lineage-node-top"><span class="lineage-step">${String(index+1).padStart(2,'0')}</span><span>${esc(m.date)} · ${pending?'技术资料':esc(m.kind)}</span></div><button class="lineage-model-title" data-model="${m.id}">${esc(m.name)} ↗</button>${pending?'<span class="badge gold release-badge">权重待发布</span>':''}<p class="lineage-headline">${esc(m.headline)}</p><div class="lineage-scale"><span>${m.memory?'主干':'总参数'} <b>${m.total.toLocaleString('en-US',{maximumFractionDigits:1})}B${P.marker(m)}</b></span><span>激活 <b>${m.activePrefill?`${m.activePrefill} / ${m.active}`:m.active.toLocaleString('en-US',{maximumFractionDigits:1})}B${P.marker(m)}</b></span></div>${P.scope(m,true)}<div class="lineage-feature-list">${p.primary.map(f=>feature(m,f)).join('')}</div>${p.rest.length?`<details class="lineage-more"><summary>${changed?`其他变化 ${changed} 项${continued?' · ':''}`:''}${continued?`延续 / 配套 ${continued} 项`:''}</summary><div class="lineage-feature-list">${p.rest.map(f=>feature(m,f)).join('')}</div></details>`:''}<div class="lineage-node-footer"><p>${p.previous?`变化参照：${esc(p.previous.name)}`:'已收录路线的起点'}<small>参照用于理解机制，不代表直接权重继承。</small></p><div class="lineage-node-actions"><button class="lineage-term-link" data-lineage-architecture="${m.id}">完整架构 ↗</button><a class="source-link" href="${esc(m.reportSource||m.cardSource||m.source)}" target="_blank" rel="noopener noreferrer">${pending?'技术资料':'官方资料'} ↗</a></div></div></article>`;
  }
  function render(family,ms,selectedId){
    return `<section class="surface lineage-surface" aria-labelledby="lineage-path-title"><div class="row-between lineage-section-top"><div><h3 id="lineage-path-title">技术脉络 · 每一代改变了什么</h3><p class="lineage-section-description">突出本代关键变化；延续与配套机制可展开查看，点击术语了解原理。</p></div><button class="secondary-button small-button" data-lineage-architecture="${ms.find(m=>m.id===selectedId)?.id||ms.at(-1).id}">完整架构全景 ↗</button></div><div class="lineage-category-key" aria-label="技术模块分类">${categories.map(c=>`<span style="--module-color:${c.color}"><i></i>${c.label}</span>`).join('')}</div><div class="lineage-path-controls"><span>按时间排列 · 不表示权重继承</span><div><span class="lineage-scroll-hint">左右滑动阅读 ${ms.length} 个节点</span><button class="icon-button" data-lineage-scroll="-1" aria-label="查看较早模型">←</button><button class="icon-button" data-lineage-scroll="1" aria-label="查看后续模型">→</button></div></div><div class="lineage-journey" data-lineage-family="${family.id}" tabindex="0" role="region" aria-label="${family.name} 技术脉络，可左右滚动">${ms.map((m,i)=>card(m,i,selectedId)).join('')}</div><p class="lineage-reading-note">“本代披露”表示本节点已有公开依据，不能据此断言前代没有该机制。专家数量调整与机制变化分别标注；未专项核验的通用结构不作为创新展示。</p></section>`;
  }
  window.LINEAGE={categories,profile,render};
})();
