/* Single brand config. Change name, ticker, colour, links and CA here only. */
window.BRAND={
  name:'SHADOW',
  ticker:'SHADOW',
  tagline:'Trade Hyperliquid perps from accounts nobody can link to you.',
  accent:'#7A2BFF',
  x:'https://x.com/shadowhl_xyz',
  github:'https://github.com/bigrceo/shadow',
  ca:'', /* set by scripts/set-ca.sh */
  chain:'elysium'
};
window.BRAND.logo='<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="currentColor"/><path d="M19.5 39.4 41.4 17.5 64 40.1V64H44.1Z" fill="#3A0FA8"/><circle cx="30" cy="28" r="15.5" fill="#08060F"/></svg>';
(()=>{const b=window.BRAND,d=document;
const XI='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.9 1.2h3.7l-8 9.2L24 22.8h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L0 1.2h7.6l5.2 6.9zm-1.3 19.5h2L6.5 3.2H4.3z"/></svg>';
const GI='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"/></svg>';
const social=()=>(b.x?`<a href="${b.x}" target="_blank" rel="noopener" aria-label="${b.name} on X">${XI}</a>`:'')+(b.github?`<a href="${b.github}" target="_blank" rel="noopener" aria-label="${b.name} on GitHub">${GI}</a>`:'');
d.documentElement.style.setProperty('--signal',b.accent);
const apply=()=>{d.title=d.title.replace(/BRAND/g,b.name);
for(const el of d.querySelectorAll('[data-brand]'))el.textContent=b[el.dataset.brand]||el.textContent;
for(const el of d.querySelectorAll('.brand'))if(!el.querySelector('.logo'))el.insertAdjacentHTML('afterbegin',b.logo);
for(const el of d.querySelectorAll('[data-social]'))el.innerHTML=social();
for(const el of d.querySelectorAll('footer[data-site]'))el.innerHTML=`<div class="sf-brand"><a href="/" class="brand sf-name">${b.logo}<b>${b.name}</b></a><p>${b.tagline}</p></div><nav class="sf-links" aria-label="Footer"><a href="/#feed">Live whale feed</a><a href="/#case">The hunt, on-chain</a><a href="/desk">Trading desk</a><a href="${b.github}/tree/main/contracts">ShadowPool contract</a></nav><div class="sf-social">${social()}</div><p class="sf-small">Data: Hyperliquid public API (HyperCore) · Elysium RPC (chain 99901). Nothing simulated. Not financial advice.${b.ca?` · CA <span class="sf-ca">${b.ca}</span>`:''}</p>`;
const ca=d.getElementById('caValue');if(ca&&b.ca){ca.textContent=b.ca;ca.closest('[data-ca]').hidden=false}};
d.readyState==='loading'?d.addEventListener('DOMContentLoaded',apply):apply();})();
