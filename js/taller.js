/* Taller 3° A: armar el modelo de barras y material concreto (bloques base 10 y dinero).
   Campos nuevos: 'mb' (modelo de barras armado) y 'mat' (piezas sobre el tablero). */
(function(){
'use strict';
var U=window.U, D=window.D, T=window.TEMAS, X=T.txt, W={};
var N=U.fmtN;
function F(i){return {f:i};}
function el(tag,cls,txt){var e=document.createElement(tag); if(cls)e.className=cls; if(txt!=null)e.textContent=txt; return e;}

/* ===================== respuestas ===================== */
W.cuenta=function(ans){var o={}; String(ans||'').split('|').forEach(function(s){var p=s.split(':'); if(p.length===2) o[p[0]]=+p[1];}); return o;};
W.serie=function(o){return Object.keys(o).filter(function(k){return o[k]>0;}).sort(function(a,b){return b-a;}).map(function(k){return k+':'+o[k];}).join('|');};
W.total=function(ans){var o=W.cuenta(ans), t=0; Object.keys(o).forEach(function(k){t+=k*o[k];}); return t;};
/* campos con interacción propia: t -> {build,right,full}. casillas.js agrega el suyo ('dc') */
W.t={
  mb:{build:buildMb,right:function(f){return f.ok.indexOf(f.ans)>=0;},full:function(f){return f.ans!==''&&f.ans.indexOf('_')<0;}},
  mat:{build:buildMat,right:function(f){return f.ans!==''&&W.total(f.ans)===f.r;},full:function(f,exam){return f.ans!==''&&(!!f.sent||exam);}}
};
W.es=function(f){return Object.prototype.hasOwnProperty.call(W.t,f.t);};
W.right=function(f){return W.t[f.t].right(f);};
W.full=function(f,exam){return W.t[f.t].full(f,exam);};
/* menor cantidad de piezas */
function minimo(v,pcs){var o={}; pcs.forEach(function(p){var n=Math.floor(v/p); if(n){o[p]=n; v-=n*p;}}); return W.serie(o);}
W.minimo=minimo;

/* ===================== arrastrar o tocar ===================== */
/* soltar(elemento,x,y) recibe dónde cayó; sobre(x,y) avisa mientras se arrastra (y sin datos al terminar) */
function arrastrable(e,soltar,puede,sobre){
  var x0,y0,g=null,id=null,arr=false;
  e.classList.add('drag');
  function fin(ev,ok){
    if(id===null) return; id=null;
    if(g){g.remove(); g=null; if(sobre) sobre(); if(ok){var t=document.elementFromPoint(ev.clientX,ev.clientY); soltar(t,ev.clientX,ev.clientY);}}
  }
  e.addEventListener('pointerdown',function(ev){if(!puede()||ev.button>0) return; id=ev.pointerId; x0=ev.clientX; y0=ev.clientY; arr=false; try{e.setPointerCapture(id);}catch(z){}});
  e.addEventListener('pointermove',function(ev){
    if(id!==ev.pointerId) return;
    if(!g&&Math.hypot(ev.clientX-x0,ev.clientY-y0)>8){arr=true; g=e.cloneNode(true); g.className+=' ghost'; document.body.appendChild(g);}
    if(g){g.style.left=ev.clientX+'px'; g.style.top=ev.clientY+'px'; if(sobre) sobre(ev.clientX,ev.clientY);}
  });
  e.addEventListener('pointerup',function(ev){fin(ev,true);});
  e.addEventListener('pointercancel',function(ev){fin(ev,false);});
  /* el click que llega después de arrastrar no cuenta como toque */
  e.addEventListener('click',function(ev){if(arr){arr=false; ev.stopImmediatePropagation(); ev.preventDefault();}},true);
}

W.arrastrable=arrastrable;

/* ===================== modelo de barras ===================== */
var MOD={
  pp:{n:'Partes y todo',s:['una parte','la otra parte','el todo']},
  cmp:{n:'Comparar dos barras',s:['el que tiene más','el que tiene menos','la diferencia']},
  gr:{n:'Grupos iguales',s:['cada grupo','cuántos grupos','el todo']}
};
function mini(k){
  var r=function(x,y,w,c,d){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="11" fill="'+c+'" stroke="#333"'+(d?' stroke-dasharray="3 2"':'')+'/>';};
  var ll='<path d="M4 25v4h72v-4" fill="none" stroke="#c0392b" stroke-width="1.6"/>', b;
  if(k==='pp') b=r(4,9,30,'#ffd27f')+r(34,9,42,'#9fd3ff')+ll;
  else if(k==='cmp') b=r(4,4,72,'#ffd27f')+r(4,20,42,'#9fd3ff')+r(46,20,30,'#fff',1);
  else b=r(4,9,18,'#b5e7a0')+r(22,9,18,'#b5e7a0')+r(40,9,18,'#b5e7a0')+r(58,9,18,'#b5e7a0')+ll;
  return '<svg viewBox="0 0 80 34" width="80" height="34" aria-hidden="true">'+b+'</svg>';
}
function buildMb(f,api){
  var box=el('div','wdg mb'), sel=null;
  function est(){var m=f.ans.split(':'); return f.ans?{m:m[0],v:m[1].split('|')}:{m:null,v:['_','_','_']};}
  function put(m,v){sel=null; api.set(m+':'+v.join('|')); pinta();}
  function poner(i,ch){var s=est(), j=s.v.indexOf(ch); if(j>=0) s.v[j]='_'; s.v[i]=ch; put(s.m,s.v);}
  function slot(i,s,cls){
    var v=s.v[i], b=el('button','slot '+(cls||'')+(v!=='_'?' lleno':''),v==='_'?MOD[s.m].s[i]:v);
    b.type='button'; b.dataset.slot=i; b.disabled=api.locked(); b.setAttribute('aria-label',MOD[s.m].s[i]+(v==='_'?', vacío':': '+v));
    b.addEventListener('click',function(){
      if(sel!=null) poner(i,sel);
      else if(v!=='_'){s.v[i]='_'; put(s.m,s.v);}
    });
    return b;
  }
  function pinta(){
    var s=est(), lock=api.locked(); box.textContent='';
    var ms=el('div','mods');
    f.mods.forEach(function(k){
      var b=el('button','mod'+(s.m===k?' on':'')); b.type='button'; b.disabled=lock; b.innerHTML=mini(k); b.appendChild(el('span',null,MOD[k].n));
      b.addEventListener('click',function(){if(s.m!==k) put(k,['_','_','_']);}); ms.appendChild(b);
    });
    box.appendChild(el('div','mbt','1. Elige el dibujo que cuenta el problema')); box.appendChild(ms);
    if(!s.m) return;
    box.appendChild(el('div','mbt','2. Lleva cada número a su lugar (el ? es lo que buscas)'));
    var chs=el('div','fichas');
    f.ch.forEach(function(c){
      var u=s.v.indexOf(c)>=0, b=el('button','ficha'+(u?' usada':'')+(sel===c?' sel':''),c); b.type='button'; b.disabled=lock||u;
      b.addEventListener('click',function(){sel=sel===c?null:c; pinta();});
      if(!u) arrastrable(b,function(t){var z=t&&t.closest&&t.closest('[data-slot]'); if(z&&box.contains(z)) poner(+z.dataset.slot,c);},function(){return !api.locked();});
      chs.appendChild(b);
    });
    box.appendChild(chs);
    var g=el('div','dib'), r1=el('div','barra'), r2;
    if(s.m==='pp'){
      r1.appendChild(slot(0,s,'c1 w45')); r1.appendChild(slot(1,s,'c2 w55')); g.appendChild(r1);
      g.appendChild(el('div','llave')); r2=el('div','cen'); r2.appendChild(slot(2,s,'tot')); g.appendChild(r2);
    }else if(s.m==='cmp'){
      r1.appendChild(slot(0,s,'c1 w100')); g.appendChild(r1);
      r2=el('div','barra'); r2.appendChild(slot(1,s,'c2 w55')); r2.appendChild(slot(2,s,'dif w45')); g.appendChild(r2);
    }else{
      r1.appendChild(slot(0,s,'c3 w40')); [1,2,3].forEach(function(k){r1.appendChild(el('span','rep',k===2?'…':''));}); g.appendChild(r1);
      g.appendChild(el('div','llave')); r2=el('div','cen'); r2.appendChild(slot(2,s,'tot')); g.appendChild(r2);
      r2=el('div','cen'); r2.appendChild(slot(1,s,'tot')); g.appendChild(r2);
    }
    box.appendChild(g);
  }
  box._paint=pinta; pinta();
  return box;
}

/* ===================== piezas ===================== */
var BL={
  1:'<svg viewBox="0 0 10 10" width="10" height="10"><path d="M.5.5h9v9h-9z" fill="#ffd27f" stroke="#7a5a10"/></svg>',
  10:'<svg viewBox="0 0 10 64" width="10" height="64"><path d="M.5.5h9v63h-9z" fill="#9fd3ff" stroke="#1f4e9c"/><path d="M.5 6.8h9M.5 13.1h9M.5 19.4h9M.5 25.7h9M.5 32h9M.5 38.3h9M.5 44.6h9M.5 50.9h9M.5 57.2h9" stroke="#1f4e9c" stroke-width=".7"/></svg>',
  100:'<svg viewBox="0 0 64 64" width="64" height="64"><path d="M.5.5h63v63H.5z" fill="#b5e7a0" stroke="#2c6b22"/><path d="M6.8.5v63M13.1.5v63M19.4.5v63M25.7.5v63M32 .5v63M38.3.5v63M44.6.5v63M50.9.5v63M57.2.5v63M.5 6.8h63M.5 13.1h63M.5 19.4h63M.5 25.7h63M.5 32h63M.5 38.3h63M.5 44.6h63M.5 50.9h63M.5 57.2h63" stroke="#2c6b22" stroke-width=".5"/></svg>',
  1000:'<svg viewBox="0 0 80 80" width="80" height="80"><path d="M.5 16.500h63v63H.5zM.5 16.500l16-16h63l-16 16zM63.500 16.500l16-16v63l-16 16z" fill="#f7b6c8" stroke="#8a2a47" stroke-linejoin="round"/><text x="32" y="53" font-size="17" font-weight="700" text-anchor="middle" fill="#5a1a30">1000</text></svg>'
};
var BN={1:'unidad',10:'decena',100:'centena',1000:'millar'}, BNS={1:'unidades',10:'decenas',100:'centenas',1000:'millares'}, BC={1:'U',10:'D',100:'C',1000:'UM'};
function monN(v){return v<100?v+' céntimos':'S/ '+v/100;}
function pieza(k,v){return k==='blo'?BL[v]:D.pieza(v);}
/* dibujo de bloques para leer (texto HTML) */
W.dibujo=function(o,pcs){
  return '<div class="lee">'+pcs.filter(function(v){return o[v];}).map(function(v){var s=''; for(var i=0;i<o[v];i++) s+=BL[v]; return '<div class="gru">'+s+'</div>';}).join('')+'</div>';
};
function buildMat(f,api){
  var box=el('div','wdg mat');
  function cambia(v,d){
    if(api.locked()) return;
    var o=W.cuenta(f.ans), n=(o[v]||0)+d; if(n<0||n>19) return;
    o[v]=n; f.sent=false; api.set(W.serie(o)); pinta();
  }
  function pinta(){
    var o=W.cuenta(f.ans), lock=api.locked(); box.textContent='';
    var tr=el('div','bandeja');
    f.pcs.forEach(function(v){
      var nom=f.k==='blo'?BN[v]:monN(v), b=el('button','pz'); b.type='button'; b.disabled=lock; b.innerHTML=pieza(f.k,v); b.setAttribute('aria-label','Poner '+nom);
      if(f.k==='blo') b.appendChild(el('span','pn',nom));
      b.addEventListener('click',function(){cambia(v,1);});
      arrastrable(b,function(t){if(t&&t.closest&&t.closest('.tablero')&&box.contains(t)) cambia(v,1);},function(){return !api.locked();});
      tr.appendChild(b);
    });
    box.appendChild(tr);
    var tb=el('div','tablero '+f.k), hay=false;
    if(f.k==='blo') f.pcs.forEach(function(v){
      var c=el('div','colu'); c.appendChild(el('b',null,BC[v])); var z=el('div','pzs'); llena(z,v); c.appendChild(z); tb.appendChild(c);
    }); else {f.pcs.forEach(function(v){llena(tb,v);}); if(!hay) tb.appendChild(el('span','vac','Toca o arrastra monedas y billetes aquí'));}
    function llena(z,v){for(var i=0;i<(o[v]||0);i++){hay=true; var b=el('button','pz en'); b.type='button'; b.disabled=lock; b.innerHTML=pieza(f.k,v); b.setAttribute('aria-label','Quitar '+(f.k==='blo'?BN[v]:monN(v))); b.addEventListener('click',function(){cambia(v,-1);}); z.appendChild(b);}}
    box.appendChild(tb);
    if(!lock){
      var r=el('div','matb');
      if(api.practice()){var ok=el('button','btn good','✔ Listo'); ok.type='button'; ok.disabled=!f.ans; ok.addEventListener('click',function(){f.sent=true; api.send();}); r.appendChild(ok);}
      var v=el('button','btn','↺ Vaciar'); v.type='button'; v.disabled=!f.ans; v.addEventListener('click',function(){f.sent=false; api.set(''); pinta();}); r.appendChild(v);
      r.appendChild(el('span','small','Toca una pieza del tablero para quitarla.'));
      box.appendChild(r);
    }
  }
  box._paint=pinta; pinta();
  return box;
}
W.build=function(f,api){return W.t[f.t].build(f,api);};

/* ===================== tema: arma el modelo ===================== */
function antes(id,t){ /* registra y lo coloca antes del repaso */
  T.add(t); var L=T.list; L.pop(); L.splice(L.map(function(x){return x.id;}).indexOf(id),0,t);
}
antes('repaso3A',{id:'armar',g:'3A',extra:true,cap:'Taller',e:'🧱',n:'Arma el modelo',s:'arm',title:'Arma el modelo de barras',count:10,
  bar:'Lee el problema, arma el modelo de barras y resuelve:',
  medal:{e:'🧱',n:'Arquitecto de barras'},
  hint:'¿Juntas o quitas? Partes y todo. ¿Comparas a dos? Dos barras. ¿Todos iguales? Grupos iguales.',
  opts:[
    {k:'nivel',type:'sel',l:'Números',ch:[[100,'Hasta 100'],[1000,'Hasta 1 000'],[10000,'Hasta 10 000']],def:100},
    T.multiOpt('tipos','Problemas',[['juntar','Juntar'],['quitar','Quitar'],['comparar','Comparar'],['mas','Más / menos que'],['grupos','Grupos iguales'],['repartir','Repartir']])
  ],
  label:function(o){return 'Arma el modelo hasta '+N(o.nivel);},
  gen:function(o){
    var L=o.nivel, lo=L/10, hv=Math.floor(L*0.48), kLo=L===100?10:(L===1000?21:101), kHi=L===100?20:(L===1000?120:999);
    function par(a,b,c,d){var x,y; do{x=U.rnd(a,b); y=U.rnd(c,d);}while(x===y); return [x,y];}
    function it(txt,r,unid,m,sl,ex){ /* sl: respuestas aceptadas, 'n' = lo que se busca */
      var ok=sl.map(function(s){return m+':'+s.map(function(v){return v==null?'?':N(v);}).join('|');});
      var ch=U.shuffle(sl[0].map(function(v){return v==null?'?':N(v);}));
      return U.item('arm',[txt,{f:0},'Respuesta: ',F(1),' '+unid],[{t:'mb',ok:ok,ch:ch,mods:U.shuffle(['pp','cmp','gr']),rs:ok[0],ans:''},U.num(r)],
        {card:true,cw:330,arr:1,ex:[ex],sol:r+' '+unid+' · dibujo: '+MOD[m].n+' ('+MOD[m].s.map(function(n,i){return n+' = '+ok[0].split(':')[1].split('|')[i];}).join(', ')+')'});
    }
    var q=function(ob){return ob[1]==='f'?'Cuántas':'Cuántos';};
    var gen=T.porTipo(o,{
      juntar:function(){var n=X.nm2(),ob=U.pick(X.OBJ),p=par(lo,hv,lo,hv);
        return it(n[0]+' tiene '+N(p[0])+' '+ob[0]+' y '+n[1]+' tiene '+N(p[1])+'. ¿'+q(ob)+' '+ob[0]+' tienen entre los dos?',p[0]+p[1],ob[0],'pp',[[p[0],p[1],null],[p[1],p[0],null]],{op:'+',a:p[0],b:p[1]});},
      quitar:function(){var n=X.nm2(),ob=U.pick(X.OBJ),t=U.rnd(lo*3,L-lo),x=U.rnd(lo,t-lo);
        return it(n[0]+' tenía '+N(t)+' '+ob[0]+' y regaló '+N(x)+'. ¿'+q(ob)+' le quedan?',t-x,ob[0],'pp',[[x,null,t],[null,x,t]],{op:'-',a:t,b:x});},
      comparar:function(){var n=X.nm2(),ob=U.pick(X.OBJ),x=U.rnd(lo*3,L-lo),y=U.rnd(lo,x-lo);
        return it(n[0]+' tiene '+N(x)+' '+ob[0]+' y '+n[1]+' tiene '+N(y)+'. ¿'+q(ob)+' '+ob[0]+' más tiene '+n[0]+'?',x-y,ob[0],'cmp',[[x,y,null]],{op:'-',a:x,b:y});},
      mas:function(){var n=X.nm2(),ob=U.pick(X.OBJ),p=par(lo,hv,lo,hv),y=p[0],d=p[1],x=y+d;
        if(U.rnd(0,1)) return it(n[1]+' tiene '+N(y)+' '+ob[0]+'. '+n[0]+' tiene '+N(d)+' más que '+n[1]+'. ¿'+q(ob)+' tiene '+n[0]+'?',x,ob[0],'cmp',[[null,y,d]],{op:'+',a:y,b:d});
        return it(n[0]+' tiene '+N(x)+' '+ob[0]+'. '+n[1]+' tiene '+N(d)+' menos que '+n[0]+'. ¿'+q(ob)+' tiene '+n[1]+'?',y,ob[0],'cmp',[[x,null,d]],{op:'-',a:x,b:d});},
      grupos:function(){var ob=U.pick(X.OBJ),ct=U.pick(X.CONT),k=U.rnd(kLo,kHi),m=U.rnd(2,9);
        return it('Cada '+ct[0]+' tiene '+N(k)+' '+ob[0]+'. ¿'+q(ob)+' '+ob[0]+' hay en '+m+' '+ct[1]+'?',k*m,ob[0],'gr',[[k,m,null]],{op:'x',a:k,b:m});},
      repartir:function(){var ob=U.pick(X.OBJ),k=U.rnd(kLo,kHi),m=U.rnd(2,9);
        return it('Se reparten '+N(k*m)+' '+ob[0]+' en partes iguales entre '+m+' niños. ¿'+q(ob)+' recibe cada uno?',k,ob[0],'gr',[[null,m,k*m]],{op:'/',a:k*m,b:m});}
    });
    return T.bloques(U.genN(10,gen),10);
  }});

/* ===================== tema: material concreto ===================== */
var MONS=[10000,5000,2000,1000,500,200,100,50,20,10];
antes('repaso3A',{id:'concreto',g:'3A',extra:true,cap:'Taller',e:'🧊',n:'Bloques y monedas',s:'con',title:'Material concreto: bloques y monedas',count:10,
  bar:'Toca o arrastra las piezas al tablero:',
  medal:{e:'🧊',n:'Manos a la obra'},
  hint:'10 unidades = 1 decena · 10 decenas = 1 centena · 10 centenas = 1 millar. Vale cualquier combinación que dé el total.',
  opts:[
    T.multiOpt('tipos','Ejercicios',[['formar','Formar con bloques'],['leer','¿Qué número es?'],['canje','Canjear'],['pagar','Pagar exacto'],['vuelto','Dar el vuelto']]),
    {k:'max',type:'sel',l:'Números',ch:[[2,'Hasta 99'],[3,'Hasta 999'],[4,'Hasta 9 999']],def:3},
    {k:'cent',type:'check',l:'Dinero con céntimos',def:true}
  ],
  label:function(){return 'Bloques y monedas';},
  gen:function(o){
    var pcs=[1000,100,10,1].slice(4-o.max);
    function mat(k,r,ps){return {t:'mat',k:k,r:r,pcs:ps,sa:minimo(r,ps),rs:k==='blo'?N(r):'S/ '+U.money(r),ans:'',sent:false};}
    function sinRep(){return U.rnd(Math.pow(10,o.max-1),U.hi(o.max));}
    function precio(a,b){return U.rnd(a,b)*100+(o.cent?U.rnd(0,9)*10:0);}
    function solM(r,ps){var c=W.cuenta(minimo(r,ps)); return 'S/ '+U.money(r)+' (por ejemplo: '+Object.keys(c).sort(function(a,b){return b-a;}).map(function(v){return c[v]+' de '+monN(+v);}).join(', ')+')';}
    var gen=T.porTipo(o,{
      formar:function(){var n=sinRep(), c=W.cuenta(minimo(n,pcs));
        return U.item('con',['Forma el número '+N(n)+':',F(0)],[mat('blo',n,pcs)],{card:true,cw:330,sol:pcs.filter(function(v){return c[v];}).map(function(v){return c[v]+' '+(c[v]===1?BN[v]:BNS[v]);}).join(', ')});},
      leer:function(){var n=sinRep(); return U.item('con',['¿Qué número es?',F(0)],[U.num(n)],{vis:W.dibujo(W.cuenta(minimo(n,pcs)),pcs),card:true,cw:330});},
      canje:function(){var i=o.max>2?U.rnd(0,1):0, v=[1,10][i], n=U.rnd(11,19), ob={}; ob[v]=n; var g=[['D','U'],['C','D']][i];
        return U.item('con',['Canjea 10 por 1: '+n+' '+g[1]+' = ',F(0),' '+g[0]+' ',F(1),' '+g[1]],[U.num(1,{w:2}),U.num(n-10,{w:2})],{vis:W.dibujo(ob,[v]),card:true,cw:330,sol:'1 '+g[0]+' '+(n-10)+' '+g[1]});},
      pagar:function(){var r=precio(2,60), ps=o.cent?MONS:MONS.slice(0,7);
        return U.item('con',['Paga exacto S/ '+U.money(r)+':',F(0)],[mat('mon',r,ps)],{card:true,cw:330,sol:solM(r,ps)});},
      vuelto:function(){var p=precio(2,45), pago=U.pick([1000,2000,5000].filter(function(v){return v>p;})), ps=o.cent?MONS.slice(2):MONS.slice(2,7);
        return U.item('con',['Un juguete cuesta S/ '+U.money(p)+' y te pagan con S/ '+U.money(pago)+'. Da el vuelto:',F(0)],[mat('mon',pago-p,ps)],{card:true,cw:330,ex:[T.din('-',pago,p)],sol:solM(pago-p,ps)});}
    });
    return T.bloques(U.genN(10,gen),10);
  }});
window.TALLER=W;
})();
