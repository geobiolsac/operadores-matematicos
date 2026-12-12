/* Utilidades compartidas: azar, formatos y fábrica de ejercicios. */
(function(){
'use strict';
var U={};

U.rnd=function(a,b){return a+Math.floor(Math.random()*(b-a+1));};
U.pick=function(a){return a[Math.floor(Math.random()*a.length)];};
U.shuffle=function(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;};
U.gcd=function(x,y){return y?U.gcd(y,x%y):x;};
U.lo=function(d,min){return d===1?(min||1):Math.pow(10,d-1);};
U.hi=function(d){return Math.pow(10,d)-1;};
U.pad2=function(n){return (n<10?'0':'')+n;};

/* 4572 -> "4 572" (espacio fino que no se corta) */
U.fmtN=function(n){
  var s=String(Math.abs(n)), out='';
  while(s.length>3){out=' '+s.slice(-3)+out; s=s.slice(0,-3);}
  return (n<0?'−':'')+s+out;
};
U.dec=function(r,d){var q=Math.pow(10,d||2); return String(Math.round(r*q)/q).replace('.',',');};
/* céntimos -> "12,50" o "12" */
U.money=function(c){return c%100===0?String(c/100):(Math.floor(c/100)+','+U.pad2(c%100));};

/* ----- campos de respuesta ----- */
/* num: casilla numérica. o.dec permite coma, o.neg permite signo menos, o.rs fija el texto de la solución */
U.num=function(r,o){
  o=o||{};
  var rs=o.rs||(o.dec?U.dec(r,o.d||2):String(r));
  return {t:'num',r:r,rs:rs,dec:!!o.dec,neg:!!o.neg||r<0,ans:'',w:o.w||rs.length};
};
/* ch: botones de elección; r es el texto correcto */
U.ch=function(r,opts){return {t:'ch',r:r,rs:r,o:opts,ans:''};};

/* Un ejercicio: s = clave de estadística, p = partes (texto, {f:i}, {h:html,len}, {fr:[a,b]}), f = campos */
U.item=function(s,p,f,x){
  /* si las partes no mencionan ningún campo, la casilla va al final */
  var tiene=p.some(function(q){return q&&(q.f!=null||(q.fr&&q.fr.some(function(z){return z&&z.f!=null;})));});
  if(!tiene){p=p.slice(); for(var i=0;i<f.length;i++) p.push({f:i});}
  var it={s:s,p:p,f:f,vis:null,card:false,cw:0,st:'',tries:0,first:false,checked:''};
  if(x) for(var k in x) if(Object.prototype.hasOwnProperty.call(x,k)) it[k]=x[k];
  return it;
};
/* fracción escrita (no editable) */
U.fr=function(n,d){return {h:'<span class="fq"><b>'+n+'</b><b>'+d+'</b></span>',len:String(Math.max(n,d)).length+1};};
/* clave para no repetir ejercicios en la misma hoja */
U.key=function(it){
  return it.s+'|'+it.p.map(function(x){return typeof x==='string'?x:(x.f!=null?'#':(x.h||JSON.stringify(x)));}).join('')+'|'+
    it.f.map(function(f){return f.rs;}).join(',')+'|'+(it.vis?it.vis.length:0);
};
/* n ejercicios sin repetir (si no alcanzan las combinaciones, repite) */
U.genN=function(n,fn){
  var seen={}, out=[];
  for(var i=0;i<n;i++){
    var it=null, k='';
    for(var t=0;t<40;t++){ it=fn(i); k=U.key(it); if(!seen[k]) break; }
    seen[k]=1; out.push(it);
  }
  return out;
};

window.U=U;
})();
