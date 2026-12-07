(() => {
  'use strict';
  const config = document.currentScript?.dataset;
  const validToken = /^(?:[a-f0-9]{32}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/i;
  if (!config?.hostname || location.hostname !== config.hostname || !validToken.test(config.token || '')) return;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  if (document.querySelector('[data-atlas-cloudflare-beacon]')) return;

  const beacon = document.createElement('script');
  beacon.type = 'module';
  beacon.defer = true;
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  // Count document visits; hash filters and calculator edits are not new visits.
  beacon.setAttribute('data-cf-beacon', JSON.stringify({token: config.token, spa: false}));
  beacon.setAttribute('data-atlas-cloudflare-beacon', '');
  document.body.appendChild(beacon);
})();
