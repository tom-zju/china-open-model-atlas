(() => {
  'use strict';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const basis=m=>m.parameterBasisLabel||'官方披露';
  const marker=m=>m.parameterBasis==='family-reference'?'*':'';
  function scope(m,compact=false){
    const summary=basis(m)+(!m.moe?' · Dense 总量 = 激活量':marker(m)?' · 参考值未独立确认':'');
    return `<details class="parameter-scope ${compact?'is-compact':''}" data-parameter-basis="${esc(m.parameterBasis)}"><summary>${esc(summary)}</summary><p>${esc(m.parameterNote)}</p>${!m.moe?`<p>${esc(window.ATLAS.parameterReview.denseConvention)}</p>`:''}<div class="parameter-scope-links"><a href="${esc(m.parameterScaleSource)}" target="_blank" rel="noopener noreferrer">数字依据 ↗</a><a href="${esc(m.parameterReviewSource)}" target="_blank" rel="noopener noreferrer">核查记录 ↗</a></div></details>`;
  }
  window.PARAMETER_DISPLAY={basis,marker,scope};
})();
