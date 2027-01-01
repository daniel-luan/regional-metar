async function run(input) {
 const deadline=Date.now()+3800;
 const cfg=input.trmnl?.plugin_settings?.custom_fields_values||{};
 const home=String(cfg.home||'KSQL').trim().toUpperCase();
 const radius=[15,25,50,75,100,150].includes(+cfg.radius)?+cfg.radius:50;
 const fail=message=>({region:{home:/^[A-Z0-9]{1,4}$/.test(home)?home:'',message}});
 if(!/^[A-Z0-9]{4}$/.test(home))return fail('Enter a four-character station ID');
 // TRMNL can pass one data array or indexed polling responses.
 const unpack=v=>Array.isArray(v)?v:Array.isArray(v?.data)?v.data:v?.icaoId?[v]:[];
 const data=input.data??input;
 const metadata=unpack(data.IDX_0??input.IDX_0??data);
 const polled=unpack(data.IDX_1??input.IDX_1).filter(a=>a?.icaoId===home&&Number.isFinite(a.obsTime));
 const origin=metadata.find(a=>a?.icaoId===home);
 if(!origin||!Number.isFinite(origin.lat)||!Number.isFinite(origin.lon))return fail('Station not found');
 if(Array.isArray(origin.siteType)&&!origin.siteType.includes('METAR'))return fail('Station not found');
 const {lat,lon}=origin;
 const dy=radius/59,dx=dy/Math.cos((Math.abs(lat)+dy)*Math.PI/180);
 if(Math.abs(lat)+dy>84||Math.abs(lon)+dx>180)return fail('Outside supported map bounds');
 const box=[lat-dy,lon-dx,lat+dy,lon+dx].map(n=>n.toFixed(4)).join(',');
 async function query(kind,params,budget){
  const ms=Math.min(budget,deadline-Date.now());
  if(ms<=0)return null;
  const controller=typeof AbortController==='function'?new AbortController():null;
  let timer;
  try{
   const timeout=new Promise(resolve=>{timer=setTimeout(()=>{controller?.abort();resolve(null)},ms)});
   const request=fetch('https://aviationweather.gov/api/data/'+kind+'?format=json&'+params,{signal:controller?.signal,headers:{'User-Agent':'Regional-METAR/1.0 (TRMNL)'}})
    .then(res=>res.status===204?[]:res.ok?res.json():null);
   const result=await Promise.race([request,timeout]);
   return Array.isArray(result)?result:null
  }catch{return null}
  finally{clearTimeout(timer)}
 }
 const stations=await query('stationinfo','bbox='+box,2600);
 const ids=s=>String(s||'').toUpperCase().split(/[^A-Z0-9]+/).filter(v=>v.length===4);
 const pins=ids(cfg.include),skip=ids(cfg.exclude);
 const index=new Map();
 for(const a of stations||[])if(a?.siteType?.includes('METAR'))index.set(a.icaoId,a);
 
 index.set(home,origin);
 const rad=Math.PI/180,cos=Math.cos(lat*rad);
 const dist=a=>2*3440.065*Math.asin(Math.sqrt(Math.sin((a.lat-lat)*rad/2)**2+cos*Math.cos(a.lat*rad)*Math.sin((a.lon-lon)*rad/2)**2));
 const codes=[home,...[...index.keys()].filter(id=>id!==home&&/^[A-Z0-9]{4}$/.test(id)&&!skip.includes(id)&&dist(index.get(id))<=radius).sort((a,b)=>Number(pins.includes(b))-Number(pins.includes(a))||dist(index.get(a))-dist(index.get(b))).slice(0,79)];
 const requested=polled.length?codes.slice(1):codes;
 const regional=requested.length?await query('metar','hours=3&ids='+requested.join(','),3800):[];
 const limited=!stations?.length||!regional;
 if(!regional&&!polled.length)return fail('Weather feed unavailable');
 const obs=polled.concat(regional||[]);
 if(limited)codes.length=1;
 const candidates=[];
 for(const id of codes){
  const a=index.get(id);
  if(!id||!/^[A-Z0-9]{4}$/.test(id)||!Number.isFinite(a.lat)||!Number.isFinite(a.lon)||id!==home&&skip.includes(id))continue;
  const d=dist(a);
  if(d>radius)continue;
  const m=obs.filter(v=>v.icaoId===id).sort((a,b)=>b.obsTime-a.obsTime)[0]||{};
  const rank=id===home?-2:pins.includes(id)?-1:m.obsTime?0:1;
  candidates.push({id,d,rank,lat:a.lat,lon:a.lon,m})
 }
 candidates.sort((a,b)=>a.rank-b.rank||a.d-b.d||a.id.localeCompare(b.id));
 const rows=[];
 for(const a of candidates){
  const m=a.m,row={icaoId:a.id,lat:a.lat,lon:a.lon,obsTime:m.obsTime,fltCat:m.fltCat};
  if(a.id===home)for(const key of ['rawOb','clouds','cover','vertVis','wdir','wspd','wgst','temp','dewp','altim','visib','wxString'])row[key]=m[key];
  rows.push(row);
  if(rows.length===80)break
 }
 return {region:{home,lat,lon,radius,limited,name:origin.site||home,rows,pins,units:cfg.units,stale:[60,90,120].includes(+cfg.stale)?+cfg.stale:90}}
}

