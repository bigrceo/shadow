import {usd,px,short,ago,hd,tx,api} from '/ui.js';
const $=id=>document.getElementById(id);
async function feed(){
  const w=await api('/api/whales','whales');
  const mx=Math.max(...w.map(p=>p.ntl));
  $('whales').innerHTML=w.slice(0,12).map(p=>`<tr><td class="side" style="--c:var(--${p.side==='LONG'?'up':'down'})"><a class="addr" href="${hd(p.user)}" target="_blank" rel="noopener">${short(p.user)}</a></td><td><span class="tag ${p.side==='LONG'?'up':'down'}">${p.side}</span>${p.coin} ${p.lev?p.lev+'x':''}</td><td class="r sz" style="--c:var(--${p.side==='LONG'?'up':'down'})"><i style="width:${Math.max(6,p.ntl/mx*100)}%"></i>${usd(p.ntl)}</td><td class="r hide-s down">${px(p.liq)}</td><td class="r ${p.upnl>=0?'up':'down'}">${usd(p.upnl)}</td></tr>`).join('');
  const top=w[0];if(top){$('tw-addr').textContent=top.user;$('tw-pos').textContent=`${top.side} ${top.coin} · ${usd(top.ntl)} · ${top.lev||'?'}x`;$('tw-liq').textContent=top.liq?'$'+px(top.liq):'none (fully margined)';}
  $('marq').innerHTML=[...w,...w].map(p=>`<span><b>${short(p.user)}</b> ${p.side} ${p.coin} ${usd(p.ntl)} · liq <span class="down">${px(p.liq)}</span></span>`).join('');
  $('chipN').textContent=w.length;
  const tot=w.reduce((s,p)=>s+p.ntl,0);
  $('proof').innerHTML=`<b>${usd(tot)}</b> in whale perps readable right now by anyone, <b>${w.length}</b> positions over $1M. Pulled live from HyperCore.`;
}
async function liqs(){
  const l=await api('/api/liquidations','liquidations');
  const ml=Math.max(...l.map(e=>e.ntl));
  $('liqs').innerHTML=l.slice(0,12).map(e=>`<tr><td class="side" style="--c:var(--down)"><a class="addr" href="${hd(e.user)}" target="_blank" rel="noopener">${short(e.user)}</a></td><td>${e.coin}</td><td class="r sz" style="--c:var(--down)"><i style="width:${Math.max(6,e.ntl/ml*100)}%"></i><a href="${tx(e.hash)}" target="_blank" rel="noopener">${usd(e.ntl)}</a></td><td class="r down">${usd(e.pnl)}</td><td class="r hide-s">${ago(e.time)}</td></tr>`).join('');
}
async function hunt(){
  const c=await api('/api/case','caseFile');if(!c)return;
  const days=Math.round((c.t0-c.firstSeen)/864e5);
  $('c-days').textContent=days;$('c-liq').textContent=usd(c.liqNtl);$('c-pnl').textContent=usd(c.liqPnl);
  $('c-fills').textContent=c.fillsPublic.toLocaleString('en-US');$('c-adds').textContent=c.opens;
  const a=$('c-addr');a.textContent=short(c.user);a.href=hd(c.user);
  const steps=c.steps.slice().reverse();
  $('c-tl').innerHTML=steps.map(s=>`<li class="${s.kind==='Liquidated'?'liq':''}"><span class="d">${s.day.slice(5)}</span><span>${s.kind} ${c.coin} · ${s.fills} fills</span><a href="${tx(s.hash)}" target="_blank" rel="noopener">${usd(s.ntl)}</a></li>`).join('');
  // Counterfactual: each day's orders come from its own pool-funded account. Labels are positional, not real addresses.
  let n=0;$('c-sh').innerHTML=steps.map(s=>{const liq=s.kind==='Liquidated';if(!liq)n++;return `<li><span class="d">${s.day.slice(5)}</span><span>${liq?'Liq. level: unknown':s.kind.replace(/ (Long|Short)/,'')+' · fresh account #'+n}</span><span class="d">linked to you: no</span></li>`}).join('');
  $('c-src').innerHTML=`Source: Hyperliquid userFillsByTime for <a class="sig" href="${hd(c.user)}" target="_blank" rel="noopener">${c.user}</a>. First liquidation fill: <a class="sig" href="${tx(c.firstHash)}" target="_blank" rel="noopener">${short(c.firstHash)}</a>, mark ${px(c.markPx)}.`;
}
feed().catch(()=>{});liqs().catch(()=>{});hunt().catch(()=>{});setInterval(()=>feed().catch(()=>{}),20000);
