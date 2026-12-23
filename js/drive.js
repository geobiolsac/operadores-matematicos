/* Sincronización con Google Drive (carpeta oculta appDataFolder) y mezcla de progreso entre dispositivos.
   Los contadores se suman por diferencias: resultado = Drive + (este dispositivo − lo último sincronizado). */
(function(){
'use strict';
var CLIENT_ID='1015586213379-vbrg3vr92e5vmum80e9vic84miskuel0.apps.googleusercontent.com';
var SCOPE='https://www.googleapis.com/auth/drive.appdata', FILE='operadores-matematicos-sync.json';
var K='opmat_drive', KT='opmat_drive_tok', S={}, A=null;
var NUM=['stars','spent','tablet','ops','sk','c','uso'], CFG=['name','avatar','sel','cfg','topt'], MAXH=1000;

/* ---------- mezcla (funciones puras) ---------- */
function cl(x){return x==null?x:JSON.parse(JSON.stringify(x));}
function estable(x){ if(Array.isArray(x)) return '['+x.map(estable).join(',')+']'; if(x&&typeof x==='object') return '{'+Object.keys(x).sort().map(function(k){return JSON.stringify(k)+':'+estable(x[k]);}).join(',')+'}'; return JSON.stringify(x)||'null'; }
function igual(a,b){return estable(a)===estable(b);}
function claves(){var o={}; Array.prototype.forEach.call(arguments,function(x){Object.keys(x||{}).forEach(function(k){o[k]=1;});}); return Object.keys(o);}
function suma3(b,l,r){
  var obj=[b,l,r].some(function(x){return x&&typeof x==='object';});
  if(!obj) return Math.max(0,(r||0)+(l||0)-(b||0));
  var o={}; claves(b,l,r).forEach(function(k){o[k]=suma3((b||{})[k],(l||{})[k],(r||{})[k]);}); return o;
}
function datos(db){ /* lo que viaja: sin la hoja a medias ni el PIN, que son de cada dispositivo */
  var o={v:1}; NUM.concat(CFG,['streak','medals','owned','temas','hist','rec']).forEach(function(k){o[k]=cl(db[k]);}); return o;
}
function mezcla(b,l,r){
  b=b||{}; var m={v:1};
  NUM.forEach(function(k){m[k]=suma3(b[k],l[k],r[k]);});
  CFG.forEach(function(k){
    if(k==='topt'){m[k]={}; claves(l[k],r[k]).forEach(function(t){var x=(l[k]||{})[t],y=(r[k]||{})[t]; m[k][t]=cl(y===undefined||(x!==undefined&&!igual(x,(b[k]||{})[t]))?x:y);});}
    else m[k]=cl(r[k]===undefined||r[k]===''||(l[k]!==''&&!igual(l[k],b[k])&&b[k]!==undefined)?l[k]:r[k]);
  });
  var ls=l.streak||{last:'',count:0,best:0}, rs=r.streak||{last:'',count:0,best:0}, g=ls.last>rs.last?ls:(rs.last>ls.last?rs:(ls.count>=rs.count?ls:rs));
  m.streak={last:g.last,count:g.count,best:Math.max(ls.best||0,rs.best||0)};
  m.medals={}; claves(l.medals,r.medals).forEach(function(k){m.medals[k]=Math.min((l.medals||{})[k]||Infinity,(r.medals||{})[k]||Infinity);});
  m.owned={}; claves(l.owned,r.owned).forEach(function(k){m.owned[k]=((r.owned||{})[k]||[]).slice(); ((l.owned||{})[k]||[]).forEach(function(x){if(m.owned[k].indexOf(x)<0) m.owned[k].push(x);});});
  m.temas={}; claves(l.temas,r.temas).forEach(function(k){
    var B=(b.temas||{})[k]||{},x=(l.temas||{})[k]||{},y=(r.temas||{})[k]||{};
    m.temas[k]={sheets:suma3(B.sheets,x.sheets,y.sheets),pass:suma3(B.pass,x.pass,y.pass),best:Math.max(x.best||0,y.best||0),tot:x.tot||y.tot};
  });
  var h={}; (r.hist||[]).concat(l.hist||[]).forEach(function(z){h[z.t]=z;});
  m.hist=Object.keys(h).map(function(k){return h[k];}).sort(function(x,y){return x.t-y.t;}).slice(-MAXH);
  m.rec={}; claves(l.rec,r.rec).forEach(function(k){var x=(l.rec||{})[k],y=(r.rec||{})[k]; m.rec[k]=cl(!y||(x&&x.best>y.best)?x:y);});
  return m;
}
function vacio(d){return !(d.hist||[]).length&&!d.stars;}
function parientes(a,b){var h={}; (a.hist||[]).forEach(function(z){h[z.t]=1;}); return (b.hist||[]).some(function(z){return h[z.t];});}

/* ---------- estado ---------- */
function leer(){try{S=JSON.parse(localStorage.getItem(K))||{};}catch(e){S={};}}
function grabar(){try{localStorage.setItem(K,JSON.stringify(S));}catch(e){}}
var tok=null, exp=0, tc=null, ocupado=false, timer=null, info='';
function valido(){return !!tok&&Date.now()<exp-60000;}
function estado(t){info=t; if(A) A.onDrive();}
function hora(t){var d=new Date(t); return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);}
function firma(){return estable(datos(A.db()));}
var sucio=false;
function reposo(){ if(!S.on) estado(''); else if(sucio) estado('Cambios sin subir'+(valido()?'':' · toca ☁️')); else estado(S.ult?'Drive: '+hora(S.ult):'Toca ☁️ para sincronizar'); }

function gis(){return new Promise(function(ok,no){
  if(window.google&&google.accounts&&google.accounts.oauth2) return ok();
  var s=document.createElement('script'); s.src='https://accounts.google.com/gsi/client'; s.async=true; s.onload=function(){ok();}; s.onerror=function(){no(new Error('offline'));}; document.head.appendChild(s);
});}
function token(inter){
  if(valido()) return Promise.resolve();
  if(!inter) return Promise.reject(new Error('sin_sesion'));
  return gis().then(function(){return new Promise(function(ok,no){
    if(!tc) tc=google.accounts.oauth2.initTokenClient({client_id:CLIENT_ID,scope:SCOPE,callback:function(){}});
    tc.callback=function(r){ if(r.error) return no(new Error(r.error)); tok=r.access_token; exp=Date.now()+(+r.expires_in||3600)*1000; try{sessionStorage.setItem(KT,JSON.stringify({t:tok,e:exp}));}catch(e){} S.on=1; grabar(); ok(); };
    tc.error_callback=function(e){no(new Error((e&&e.type)||'popup'));};
    tc.requestAccessToken({prompt:S.on?'':'consent'});
  });});
}
function api(path,o){
  o=o||{}; o.headers=Object.assign({Authorization:'Bearer '+tok},o.headers||{});
  return fetch('https://www.googleapis.com/'+path,o).catch(function(){throw new Error('offline');}).then(function(r){
    if(r.status===401){tok=null; try{sessionStorage.removeItem(KT);}catch(e){} throw new Error('sin_sesion');}
    if(!r.ok) throw new Error('HTTP '+r.status); return r.json();
  });
}
function nid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
async function sync(inter){
  if(ocupado) return; ocupado=true; clearTimeout(timer); estado('Sincronizando…');
  try{
    await token(inter);
    var L=await api('drive/v3/files?spaces=appDataFolder&orderBy=modifiedTime%20desc&fields=files(id)&q='+encodeURIComponent("name='"+FILE+"'")), id=L.files&&L.files[0]&&L.files[0].id;
    var R=id?await api('drive/v3/files/'+id+'?alt=media'):null;
    if(R&&(R.app!=='operadores-matematicos'||!R.d)) throw new Error('el archivo de Drive no tiene el formato esperado');
    /* si la subida anterior llegó pero no nos enteramos, esa es la base correcta (evita contar doble) */
    if(R&&S.pend&&(R.ids||[]).indexOf(S.pend.id)>=0){S.base=S.pend.base; S.gid=S.pend.gid;}
    var yo=datos(A.db()), base=R&&S.gid===R.gid?S.base:null, gid=R?R.gid:nid(), M;
    if(!R) M=yo;
    else if(base) M=mezcla(base,yo,R.d);
    else if(vacio(yo)) M=mezcla(null,Object.assign({},yo,{stars:0,spent:0}),R.d);
    else if(vacio(R.d)) M=yo;
    else{
      if(!inter) throw new Error('elegir');
      var q=await A.elegir(yo,R.d,parientes(yo,R.d));
      if(!q) throw new Error('cancelado');
      yo=datos(A.db());
      if(q==='drive') M=cl(R.d); else if(q==='local'){M=yo; gid=nid();} else M=mezcla(null,yo,R.d);
    }
    var sid=nid(), liv=cl(M); delete liv.hist;
    S.pend={id:sid,gid:gid,base:liv}; grabar();
    if(!R||gid!==R.gid||!igual(M,R.d)){
      var cuerpo=JSON.stringify({app:'operadores-matematicos',gid:gid,ids:((R&&R.ids)||[]).concat(sid).slice(-20),guardado:Date.now(),d:M});
      if(id) await api('upload/drive/v3/files/'+id+'?uploadType=media',{method:'PATCH',headers:{'Content-Type':'application/json'},body:cuerpo});
      else{var fd=new FormData(); fd.append('metadata',new Blob([JSON.stringify({name:FILE,parents:['appDataFolder']})],{type:'application/json'})); fd.append('file',new Blob([cuerpo],{type:'application/json'})); await api('upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',body:fd});}
    }
    S.base=liv; S.gid=gid; S.pend=null; S.ult=Date.now(); grabar();
    /* lo que cambió aquí mientras subía se suma encima */
    var ya=datos(A.db()), cambio=!igual(ya,yo), fin=cambio?mezcla(yo,ya,M):M;
    A.aplicar(fin); sucio=cambio; reposo(); if(cambio) prog();
    return true;
  }catch(e){
    var m=String(e&&e.message||e);
    if(m==='sin_sesion') estado('Toca ☁️ para conectar'); else if(m==='offline') estado('Sin internet: se guarda aquí');
    else if(m==='elegir') estado('Toca ☁️ para terminar de conectar'); else if(m==='cancelado'||/popup|access_denied/.test(m)) estado('Conexión cancelada');
    else estado('Error de Drive: '+m);
    return false;
  }finally{ocupado=false; if(A) A.onDrive();}
}
function prog(){clearTimeout(timer); if(valido()) timer=setTimeout(function(){sync(false);},4000);}
window.DRIVE={
  mezcla:mezcla, datos:datos,
  init:function(a){A=a; leer(); try{var t=JSON.parse(sessionStorage.getItem(KT)); if(t&&t.e>Date.now()+60000){tok=t.t; exp=t.e;}}catch(e){}
    if(S.on&&S.base){var y=datos(A.db()), z=cl(S.base); delete y.hist; delete y.uso; delete z.uso; sucio=!igual(y,z);} reposo();
    window.addEventListener('online',function(){if(S.on&&valido()) sync(false);}); if(S.on&&valido()) sync(false);},
  sync:function(){return sync(true);},
  touch:function(){if(!A||!S.on||ocupado) return; if(!sucio){sucio=true; reposo();} prog();},
  on:function(){return !!S.on;}, info:function(){return info;}, busy:function(){return ocupado;}, sucio:function(){return sucio;},
  olvidar:function(){clearTimeout(timer); S={}; tok=null; sucio=false; try{localStorage.removeItem(K); sessionStorage.removeItem(KT);}catch(e){} reposo();},
  /* tras restaurar un respaldo: la próxima vez pregunta qué copia vale */
  sinBase:function(){S.base=null; S.gid=null; S.pend=null; grabar(); if(S.on){sucio=true; reposo();}}
};
})();
