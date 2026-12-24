/* División casilla por casilla: el dividendo, la caja del divisor y el cociente en la posición del cuaderno.
   Campo nuevo 'dc': una cifra por casilla, con la casilla que toca iluminada y teclado propio (no abre el del sistema).
   Bajo el dividendo van solo los restos con la cifra bajada; los productos se ven en «¿Cómo se hace?». */
(function(){
'use strict';
var U=window.U, T=window.TEMAS, W=window.TALLER, C={};
function el(tag,cls,txt){var e=document.createElement(tag); if(cls)e.className=cls; if(txt!=null)e.textContent=txt; return e;}

/* ===================== casillas de una división ===================== */
/* c: casillas en el orden en que se escriben {k,v,fila,col,paso}. k: 'q' cociente, 'r' lo que sobra, 'b' cifra que baja.
   col cuenta desde la izquierda del dividendo ('r' y 'b') o del cociente ('q'); fila 1 es la que va bajo el dividendo.
   Con un 0 en el cociente no se abre otra fila: la cifra siguiente baja al lado, como en el cuaderno. */
C.plan=function(a,b){
  var A=String(a).split('').map(Number), n=A.length, i=0, cur=A[0], fila=0, paso=0, c=[];
  while(cur<b&&i<n-1) cur=cur*10+A[++i];
  var toma=i+1;
  for(;;){
    var q=Math.floor(cur/b), r=cur-q*b;
    c.push({k:'q',v:q,fila:1,col:paso,paso:paso});
    if(q>0||!paso){
      fila++;
      String(r).split('').forEach(function(d,j,s){c.push({k:'r',v:+d,fila:fila,col:i-s.length+1+j,paso:paso});});
    }
    if(i===n-1) return {A:A,B:String(b).split('').map(Number),toma:toma,c:c,filas:fila,nq:paso+1,q:Math.floor(a/b),r:r};
    i++; paso++;
    c.push({k:'b',v:A[i],fila:fila,col:i,paso:paso});
    cur=r*10+A[i];
  }
};
C.campo=function(a,b){
  var p=C.plan(a,b);
  return {t:'dc',a:a,b:b,r:p.q,rs:p.c.map(function(x){return x.v;}).join(''),ans:'',mal:[],sent:false};
};
function letras(f){return f.ans?f.ans.split(''):f.rs.replace(/./g,'_').split('');}
function completa(f){return f.ans!==''&&f.ans.indexOf('_')<0;}
/* casillas con una cifra equivocada (las vacías no cuentan) */
C.malas=function(f){var m=[]; letras(f).forEach(function(x,i){if(x!=='_'&&x!==f.rs.charAt(i)) m.push(i);}); return m;};
/* siguiente casilla por llenar o corregir después de i, dando la vuelta; -1 si no queda ninguna */
C.sigue=function(f,i){
  var L=letras(f), n=L.length;
  for(var s=1;s<=n;s++){var j=(i+s)%n; if(L[j]==='_'||f.mal.indexOf(j)>=0) return j;}
  return -1;
};
/* número que está dividiendo en ese paso, leído de lo que el niño escribió; null si falta alguna cifra */
C.actual=function(f,p,paso){
  if(!paso) return +p.A.slice(0,p.toma).join('');
  var L=letras(f), baja=null, s='';
  p.c.forEach(function(x){if(x.k==='b'&&x.paso===paso) baja=x;});
  p.c.forEach(function(x,i){if(x.k!=='q'&&x.fila===baja.fila&&x.col<=baja.col) s+=L[i];});
  return s.indexOf('_')<0?+s:null;
};
C.guia=function(f,p,i,ayuda){
  if(i<0) return ayuda?'¡Llenaste todo! Toca Comprobar.':'¡Llenaste todo!';
  var x=p.c[i], n, q;
  if(!ayuda) return {q:'Cifra del cociente',r:'Lo que sobra',b:'Cifra que baja'}[x.k];
  if(x.k==='b') return 'Baja la cifra que sigue.';
  n=C.actual(f,p,x.paso);
  if(x.k==='q') return n===null?'¿Cuántas veces entra el '+f.b+'?':'¿Cuántas veces entra el '+f.b+' en '+n+'?';
  q=letras(f)[p.c.map(function(y){return y.k==='q'&&y.paso===x.paso;}).indexOf(true)];
  return n===null||q==='_'?'¿Cuánto sobra?':'Multiplica '+q+' × '+f.b+' y réstalo de '+n+'. ¿Cuánto sobra?';
};

/* ===================== dibujo ===================== */
var act=null, turno=0; /* act: la división con el teclado a la vista */
function lista(){return Array.prototype.slice.call(document.querySelectorAll('.dc')).map(function(b){return b._dc;});}
function activa(d,ver){
  var antes=act; act=d;
  if(antes&&antes!==d) antes.pinta();
  if(d){d.pinta(); if(ver) try{d.box.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}}
}
/* pasa a la siguiente división sin terminar */
function siguiente(d){
  var L=lista(), k=L.indexOf(d);
  for(var s=1;s<L.length;s++){var x=L[(k+s)%L.length]; if(!x.lista()){activa(x,true); return;}}
}
/* al pintar una hoja nueva queda activa la primera sin terminar */
function arranca(){
  clearTimeout(turno);
  turno=setTimeout(function(){
    if(act&&act.box.isConnected) return;
    activa(lista().filter(function(x){return !x.lista();})[0]||null,false);
  },0);
}
function buildDc(f,api){
  var p=C.plan(f.a,f.b), box=el('div','wdg dc'), d={box:box}, sel=C.sigue(f,-1), cz=[], tops=[], kp={};
  if(!Array.isArray(f.mal)) f.mal=[];
  box._dc=d; box._paint=pinta;

  /* cuenta: a la izquierda el dividendo y los restos; a la derecha la caja con el divisor y el cociente */
  var n=p.A.length, m=Math.max(p.B.length,p.nq), g=el('div','dcg');
  g.style.gridTemplateColumns='repeat('+n+',minmax(0,var(--z))) 14px repeat('+m+',minmax(0,var(--z)))';
  function pone(e,fila,col){e.style.gridRow=fila; e.style.gridColumn=col; g.appendChild(e); return e;}
  pone(el('span','dcr'),'1 / 3',(n+1)+' / '+(n+m+2));
  pone(el('span','dcl'),1,(n+1)+' / '+(n+m+2));
  p.A.forEach(function(v,i){tops.push(pone(el('span','dcn',v),1,i+1));});
  p.B.forEach(function(v,i){pone(el('span','dcn',v),1,n+2+i);});
  p.c.forEach(function(x,i){
    var b=el('button','cz '+x.k); b.type='button';
    b.addEventListener('click',function(e){e.stopPropagation(); if(api.locked()){return;} sel=i; if(act===d) pinta(); else activa(d,false);});
    cz.push(pone(b,x.fila+1,x.k==='q'?n+2+x.col:x.col+1));
  });
  var izq=el('div','dci'), guia=el('div','dct'); guia.setAttribute('role','status');
  izq.appendChild(guia); izq.appendChild(g); box.appendChild(izq);

  /* teclado */
  var k=el('div','dck');
  [1,2,3,4,5,6,7,8,9].forEach(function(v){k.appendChild(tecla(String(v),String(v)));});
  k.appendChild(kp.b=tecla('⌫','b')); kp.b.setAttribute('aria-label','Borrar');
  k.appendChild(tecla('0','0'));
  k.appendChild(kp.v=tecla('➜','v')); kp.v.setAttribute('aria-label','Siguiente casilla');
  k.appendChild(kp.ok=tecla('','ok','btn good'));
  box.appendChild(k);
  function tecla(t,v,cls){var b=el('button',cls||'',t); b.type='button'; b.addEventListener('click',function(e){e.stopPropagation(); pulsa(v);}); return b;}

  function guarda(L){f.ans=L.some(function(x){return x!=='_';})?L.join(''):''; f.sent=false; api.set(f.ans);}
  function quitaMal(i){f.mal=f.mal.filter(function(x){return x!==i;});}
  function pulsa(v){
    if(v==='ok'){fin(); return;}
    if(api.locked()) return;
    var L=letras(f), N=L.length;
    if(v==='v'){sel=C.sigue(f,sel)>=0?C.sigue(f,sel):(sel+1)%N;}
    else if(v==='b'){
      if(sel<0) sel=N-1; else if(L[sel]==='_'&&sel>0) sel--;
      if(L[sel]!=='_'){L[sel]='_'; quitaMal(sel); guarda(L);}
    }else if(sel>=0){
      L[sel]=v; quitaMal(sel); guarda(L); sel=C.sigue(f,sel);
    }
    pinta();
  }
  function fin(){
    if(!api.practice()){siguiente(d); return;}
    if(api.locked()||!completa(f)||f.sent) return;
    f.sent=true; f.mal=C.malas(f); api.send();
    if(!api.locked()){sel=C.sigue(f,-1); pinta(); return;}
    if(!api.done()) setTimeout(function(){if(act===d&&!api.done()) siguiente(d);},900);
  }
  box.addEventListener('click',function(){if(act!==d&&!api.locked()) activa(d,false);});
  box.addEventListener('keydown',function(e){
    var t=/^\d$/.test(e.key)?e.key:e.key==='Backspace'?'b':null;
    if(t===null||e.ctrlKey||e.metaKey||e.altKey) return;
    e.preventDefault(); if(act!==d) activa(d,false); pulsa(t); if(sel>=0) cz[sel].focus();
  });

  d.lista=function(){return api.locked()||completa(f)&&!f.mal.length&&(f.sent||!api.practice());};
  d.pinta=pinta;
  function pinta(){
    var L=letras(f), on=act===d, lock=api.locked(), done=api.done(), pr=api.practice(), x=on&&!lock&&sel>=0?p.c[sel]:null;
    box.classList.toggle('act',on); box.classList.toggle('fijo',lock);
    cz.forEach(function(b,i){
      var v=L[i], bien=v===f.rs.charAt(i), y=p.c[i];
      b.textContent=''; if(done&&!bien){if(v!=='_') b.appendChild(el('s',null,v)); b.appendChild(document.createTextNode(f.rs.charAt(i)));} else if(v!=='_') b.textContent=v;
      b.disabled=lock;
      b.classList.toggle('aqui',!!x&&i===sel);
      b.classList.toggle('mal',done?!bien:f.mal.indexOf(i)>=0);
      b.setAttribute('aria-label',{q:'Cociente',r:'Lo que sobra',b:'Cifra que baja'}[y.k]+', paso '+(y.paso+1)+(v==='_'?', vacía':': '+v));
    });
    /* en práctica se marca de dónde sale el número: las primeras cifras que se toman o la que baja */
    tops.forEach(function(t,i){t.classList.toggle('usa',!!x&&pr&&(x.k==='b'?i===x.col:!x.paso&&i<p.toma));});
    guia.textContent=lock?'':!on?'Toca aquí para resolverla':f.mal.length?'Corrige las casillas rojas.':C.guia(f,p,sel,pr);
    Array.prototype.forEach.call(k.children,function(b){b.disabled=lock;});
    if(pr){kp.ok.textContent='✔ Comprobar'; kp.ok.disabled=lock||!completa(f)||f.sent||f.mal.length>0;}
    else{kp.ok.textContent='Siguiente división'; kp.ok.disabled=lock||!lista().some(function(z){return z!==d&&!z.lista();});}
  }
  pinta(); arranca();
  return box;
}
W.t.dc={build:buildDc,right:function(f){return f.ans===f.rs;},full:function(f,exam){return completa(f)&&(!!f.sent||exam);}};

/* ===================== tema: al lado de «División con resto» y con sus mismos niveles ===================== */
T.add({id:'casillas',g:'3A',extra:true,cap:'Cap. 4',e:'🪜',n:'División en casillas',s:'divc',title:'División casilla por casilla',count:10,
  bar:'Completa cada división, cifra por cifra:',
  medal:{e:'🪜',n:'Paso a paso'},
  hint:'Divide, multiplica, resta y baja la cifra que sigue. Si no sobra nada, escribe 0.',
  opts:T.byId.resto.opts.map(function(o){var c={},k; for(k in o) c[k]=o[k]; if(c.k==='dd') c.def=3; return c;}),
  label:function(o){return 'División en casillas '+o.dd+'÷'+o.dv+' díg.';},
  gen:function(o){
    return T.bloques(U.genN(10,function(){
      var d=T.divRnd(o), a=d.a, b=d.b, f=C.campo(a,b);
      return U.item('divc',[a+' ÷ '+b,{f:0}],[f],{card:true,cw:560,sol:'cociente '+f.r+', resto '+a%b,ex:[{op:'/',a:a,b:b}]});
    }),10);
  }});
T.list.splice(T.list.indexOf(T.byId.resto)+1,0,T.list.pop());
window.CASILLAS=C;
})();
