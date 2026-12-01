import {whales,liquidations,caseFile} from './hl.js';
const H={'content-type':'application/json','access-control-allow-origin':'*'};
const routes={'/api/whales':[whales,20],'/api/liquidations':[liquidations,120],'/api/case':[caseFile,600]};
export default {
  async fetch(req,env,ctx){
    const url=new URL(req.url),r=routes[url.pathname];
    if(!r)return env.ASSETS.fetch(req);
    const cache=caches.default,key=new Request(url.origin+url.pathname),stale=new Request(url.origin+url.pathname+'?last');
    let res=await cache.match(key);if(res)return res;
    try{const data=await r[0]();res=new Response(JSON.stringify({at:Date.now(),data}),{headers:{...H,'cache-control':`public, max-age=${r[1]}`}});
      ctx.waitUntil(Promise.all([cache.put(key,res.clone()),cache.put(stale,new Response(JSON.stringify({at:Date.now(),data,stale:true}),{headers:{...H,'cache-control':'public, max-age=86400'}}))]));return res;}
    catch(e){const last=await cache.match(stale);if(last)return new Response(last.body,{headers:{...H,'cache-control':'no-store'}});
      return new Response(JSON.stringify({error:String(e.message||e)}),{status:502,headers:H});}
  }
};
