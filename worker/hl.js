// Hyperliquid public API reads shared by the worker (and importable from the browser).
export const HL='https://api.hyperliquid.xyz/info';
export const info=b=>fetch(HL,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(r=>{if(!r.ok)throw new Error('HL '+r.status);return r.json()});
// High-volume Hyperliquid accounts (leaderboard, Dec 2026) — whose positions anyone can read.
export const WHALES=["0x85ecf584f25db6f146718b86d493e33c5af72052","0xf5d81a135f756ca16544e53c20fc20643ec3ad53","0x7839e2f2c375dd2935193f2736167514efff9916","0x87f9cd15f5050a9283b8896300f7c8cf69ece2cf","0x399965e15d4e61ec3529cc98b7f7ebb93b733336","0xc926ddba8b7617dbc65712f20cf8e1b58b8598d3","0x8c625ff57d8a4374784c7eff585dfdc42ccec974","0xff4cd3826ecee12acd4329aada4a2d3419fc463c","0xecb63caa47c7c4e77f60f1ce858cf28dc2b82b00","0xdf9ea6ec3b7109935ccb4fb267e15ac1fb077ab1","0x5c9b84105d63f0c8ed35fd62f66d9b8c6800ce01","0x04889bbfa46fcf754ba06b1ca6d3e83265dcd87d","0xfc667adba8d4837586078f4fdcdc29804337ca06","0xe357fa9fecb084f0303ff341b0bc55c89f2bb5ce"];
// Large accounts force-liquidated on HyperCore in the last 60 days (from their own fills).
export const HUNTED=["0x66466428990e0f42a4c54f64bee0db6bf2336de5","0xa2ce501d9c0c5e23d34272f84402cfb7835b3126","0x77ddcc4b6440b3a32b7802f053105c2fad3ae0e9","0x4a20b9496610941053858bd0b7e92493f44c3c26","0x15b325660a1c4a9582a7d834c31119c0cb9e3a42","0xf78c5d8d4b604a140d43a46209fade655536c581","0x92b75a5bfb7be7911747276ad335b8f5da3ce0f4","0xea0027b6ea9b6d7d401b5266979cc3b3ca87a918","0xeadc152ac1014ace57c6b353f89adf5faffe9d55","0x60b081bd8ee2b0e5a2b8f17503322cf7ee7a991e"];
export const CASE='0xf78c5d8d4b604a140d43a46209fade655536c581';

export async function whales(){
  const rows=await Promise.all(WHALES.map(u=>info({type:'clearinghouseState',user:u}).then(s=>({u,s})).catch(()=>null)));
  const pos=[];
  for(const r of rows){if(!r)continue;const av=+r.s.marginSummary.accountValue;
    for(const {position:p} of r.s.assetPositions){const ntl=Math.abs(+p.positionValue);if(ntl<1e6)continue;
      pos.push({user:r.u,coin:p.coin,side:+p.szi>0?'LONG':'SHORT',ntl,entry:+p.entryPx,liq:p.liquidationPx?+p.liquidationPx:null,lev:p.leverage?.value,upnl:+p.unrealizedPnl,av});}}
  return pos.sort((a,b)=>b.ntl-a.ntl).slice(0,24);
}

export async function liquidations(){
  const start=Date.now()-60*864e5;
  const rows=await Promise.all(HUNTED.map(u=>info({type:'userFillsByTime',user:u,startTime:start}).then(f=>({u,f})).catch(()=>null)));
  const ev=[];
  for(const r of rows){if(!r)continue;const by={};
    for(const x of r.f){if(!x.liquidation)continue;const k=x.coin+'|'+Math.floor(x.time/864e5);
      const e=by[k]||(by[k]={user:r.u,coin:x.coin,dir:x.dir,time:x.time,ntl:0,fills:0,hash:x.hash,markPx:+x.liquidation.markPx,pnl:0});
      e.ntl+=+x.sz*+x.px;e.fills++;e.pnl+=+x.closedPnl;e.time=Math.min(e.time,x.time);}
    ev.push(...Object.values(by));}
  return ev.filter(e=>e.ntl>25e4).sort((a,b)=>b.time-a.time).slice(0,30);
}

// The case file: everything a tracker could read about one hunted account, from its own fills.
export async function caseFile(u=CASE){
  let all=[],st=Date.now()-120*864e5;
  for(let i=0;i<5;i++){const f=await info({type:'userFillsByTime',user:u,startTime:st});if(!f.length)break;all.push(...f);st=f[f.length-1].time+1;if(f.length<2000)break;}
  const liqAll=all.filter(x=>x.liquidation);if(!liqAll.length)return null;
  const last=liqAll[liqAll.length-1],coin=last.coin;
  const big=liqAll.filter(x=>x.coin===coin&&last.time-x.time<36e5);
  const t0=Math.min(...big.map(x=>x.time));
  const mine=all.filter(x=>x.coin===coin&&x.time<=t0+36e5);
  const days={};
  for(const x of mine){const d=new Date(x.time).toISOString().slice(0,10),k=x.liquidation?'Liquidated':x.dir;
    const e=days[d+k]||(days[d+k]={day:d,kind:k,ntl:0,fills:0,hash:x.hash});e.ntl+=+x.sz*+x.px;e.fills++;}
  const steps=Object.values(days).filter(e=>e.ntl>1e5);
  const opens=steps.filter(e=>/Open/.test(e.kind));
  const firstSeen=mine.length?mine[0].time:t0;
  const lastBig=opens.reduce((m,e)=>e.ntl>m.ntl?e:m,{ntl:0,day:''});
  return {user:u,coin,t0,firstSeen,liqNtl:big.reduce((s,x)=>s+ +x.sz*+x.px,0),liqPnl:big.reduce((s,x)=>s+ +x.closedPnl,0),
    liqFills:big.length,markPx:+last.liquidation.markPx,firstHash:big[0].hash,fillsPublic:mine.length,opens:opens.length,
    biggestOpen:lastBig,steps};
}
