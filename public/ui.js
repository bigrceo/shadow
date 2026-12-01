export const usd=n=>{const a=Math.abs(n),s=n<0?'-':'';return s+'$'+(a>=1e9?(a/1e9).toFixed(2)+'B':a>=1e6?(a/1e6).toFixed(2)+'M':a>=1e3?(a/1e3).toFixed(1)+'K':a.toFixed(0))};
export const px=n=>n==null?'—':n>=1000?n.toLocaleString('en-US',{maximumFractionDigits:0}):n>=1?n.toFixed(2):n.toPrecision(3);
export const short=a=>a.slice(0,6)+'…'+a.slice(-4);
export const ago=t=>{const s=(Date.now()-t)/1e3;return s<3600?Math.round(s/60)+'m ago':s<86400?Math.round(s/3600)+'h ago':Math.round(s/86400)+'d ago'};
export const hd=a=>`https://hypurrscan.io/address/${a}`;
export const tx=h=>`https://hypurrscan.io/tx/${h}`;
// Worker first, browser fallback straight to the Hyperliquid API.
export async function api(path,fn){try{const r=await fetch(path);if(!r.ok)throw 0;const j=await r.json();if(j.error)throw 0;return j.data}catch{const m=await import('/hl.js');return m[fn]()}}
