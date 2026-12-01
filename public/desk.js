const POOLS={100:'0xF5590FA11d050f602bc99DBD2882AF6D5b180454',1000:'0x4b4290bCc07712Cc475F8E293E682f5025ef137a',10000:'0x9732a0accd029f3D0d847950FE279775332bB6dA'};
import {usd,px} from '/ui.js';
import {info} from '/hl.js';
const $=id=>document.getElementById(id);
for(const b of document.querySelectorAll('.sizes button'))b.onclick=()=>{for(const x of document.querySelectorAll('.sizes button'))x.setAttribute('aria-pressed',x===b);$('d-amt').textContent=(+b.dataset.s).toLocaleString('en-US')+' USDC';$('d-pool').textContent=POOLS[b.dataset.s].slice(0,6)+'…'+POOLS[b.dataset.s].slice(-4)};
async function markets(){const [m,c]=await info({type:'metaAndAssetCtxs'});
  const rows=m.universe.map((u,i)=>({n:u.name,...c[i]})).filter(r=>r.markPx).map(r=>({...r,oi:+r.openInterest*+r.markPx,ch:(+r.markPx/+r.prevDayPx-1)*100})).sort((a,b)=>b.oi-a.oi).slice(0,14);
  $('mk').innerHTML=rows.map(r=>`<tr><td>${r.n}-PERP</td><td class="r">${px(+r.markPx)}</td><td class="r ${r.ch>=0?'up':'down'}">${r.ch.toFixed(2)}%</td><td class="r hide-s">${(+r.funding*100).toFixed(4)}%</td><td class="r">${usd(r.oi)}</td></tr>`).join('')}
async function block(){const r=await fetch('https://rpc.elysium.kinetiq.xyz',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_blockNumber'})}).then(r=>r.json());$('d-blk').textContent=parseInt(r.result,16).toLocaleString('en-US')}
markets().catch(()=>{});block().catch(()=>{$('d-blk').textContent='—'});setInterval(()=>markets().catch(()=>{}),8000);
