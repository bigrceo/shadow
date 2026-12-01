const POOLS={100:'0xF5590FA11d050f602bc99DBD2882AF6D5b180454',1000:'0x4b4290bCc07712Cc475F8E293E682f5025ef137a',10000:'0x9732a0accd029f3D0d847950FE279775332bB6dA'};
import {usd,px} from '/ui.js';
import {info} from '/hl.js';
import {short,hd} from '/ui.js';
const $=id=>document.getElementById(id);
for(const b of document.querySelectorAll('.sizes button'))b.onclick=()=>{for(const x of document.querySelectorAll('.sizes button'))x.setAttribute('aria-pressed',x===b);$('d-amt').textContent=(+b.dataset.s).toLocaleString('en-US')+' USDC';$('d-pool').textContent=POOLS[b.dataset.s].slice(0,6)+'…'+POOLS[b.dataset.s].slice(-4)};
async function markets(){const [m,c]=await info({type:'metaAndAssetCtxs'});
  const rows=m.universe.map((u,i)=>({n:u.name,...c[i]})).filter(r=>r.markPx).map(r=>({...r,oi:+r.openInterest*+r.markPx,ch:(+r.markPx/+r.prevDayPx-1)*100})).sort((a,b)=>b.oi-a.oi).slice(0,14);
  $('mk').innerHTML=rows.map(r=>`<tr><td>${r.n}-PERP</td><td class="r">${px(+r.markPx)}</td><td class="r ${r.ch>=0?'up':'down'}">${r.ch.toFixed(2)}%</td><td class="r hide-s">${(+r.funding*100).toFixed(4)}%</td><td class="r">${usd(r.oi)}</td></tr>`).join('')}
async function block(){const r=await fetch('https://rpc.elysium.kinetiq.xyz',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_blockNumber'})}).then(r=>r.json());$('d-blk').textContent=parseInt(r.result,16).toLocaleString('en-US')}
markets().catch(()=>{});block().catch(()=>{$('d-blk').textContent='—'});setInterval(()=>markets().catch(()=>{}),8000);

// Exposure check: everything a tracker can read about an address, from the public HyperCore API.
async function check(a){
  const r=$('chkr');r.hidden=false;r.innerHTML='<span class="skel"></span>';
  const [st,fills,mids]=await Promise.all([info({type:'clearinghouseState',user:a}),info({type:'userFills',user:a}),info({type:'allMids'})]);
  const pos=st.assetPositions.map(x=>x.position);const ntl=pos.reduce((s,p)=>s+Math.abs(+p.positionValue),0);
  let near=null;for(const p of pos){if(!p.liquidationPx)continue;const m=+mids[p.coin];if(!m)continue;const d=Math.abs(m-+p.liquidationPx)/m*100;if(near==null||d<near.d)near={d,coin:p.coin,liq:+p.liquidationPx};}
  const first=fills.length?new Date(fills[fills.length-1].time):null;
  const rows=pos.slice(0,8).map(p=>`<tr><td class="side" style="--c:var(--${+p.szi>0?'up':'down'})"><span class="tag ${+p.szi>0?'up':'down'}">${+p.szi>0?'LONG':'SHORT'}</span>${p.coin} ${p.leverage?.value||''}x</td><td class="r">${usd(Math.abs(+p.positionValue))}</td><td class="r down">${p.liquidationPx?px(+p.liquidationPx):'none'}</td></tr>`).join('');
  r.innerHTML=`<p class="verdict">${pos.length?`Anyone can see <b>${usd(ntl)}</b> of open perps on this wallet${near?`, and the price that liquidates it: <b>${near.coin} ${px(near.liq)}</b>, ${near.d.toFixed(1)}% away`:''}.`:'No open positions right now. Every past fill is still public.'}</p>
  <div class="stats"><div class="stat"><div class="big">${pos.length}</div><span>open positions visible</span></div><div class="stat"><div class="big">${fills.length>=2000?'2,000+':fills.length.toLocaleString('en-US')}</div><span>recent fills readable</span></div><div class="stat"><div class="big">${usd(+st.marginSummary.accountValue)}</div><span>account value, public</span></div></div>
  ${rows?`<div class="wrap"><table class="feed"><thead><tr><th>Position</th><th class="r">Size</th><th class="r">Liq. price</th></tr></thead><tbody>${rows}</tbody></table></div>`:''}
  <p class="src">Read live from the Hyperliquid public API for <a class="sig" href="${hd(a)}" target="_blank" rel="noopener">${short(a)}</a>. This is what whale trackers see.</p>`;
  try{history.replaceState(null,'','#'+a)}catch{}
}
$('chkf').onsubmit=e=>{e.preventDefault();const a=$('chka').value.trim();if(!/^0x[0-9a-fA-F]{40}$/.test(a)){$('chka').value='';$('chka').placeholder='Paste a full 0x… address';return}check(a).catch(()=>{$('chkr').innerHTML='<p class="src">Hyperliquid API did not answer. Try again.</p>'})};
const h0=location.hash.slice(1);if(/^0x[0-9a-fA-F]{40}$/.test(h0)){$('chka').value=h0;check(h0).catch(()=>{})}
