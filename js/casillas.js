/* Cuentas en casillas: motor común para escribir una operación cifra por cifra, en la posición del cuaderno.
   Cada cifra se arrastra a su casilla desde las fichas (o se toca la ficha y va a la casilla iluminada). No abre el teclado del sistema.
   Para una operación nueva: C.tipo('xx',modelo) la registra y C.campo('xx',casillas,datos) crea el campo de cada ejercicio (ver division.js).
   modelo(f) devuelve:
     cols    columnas de la cuadrícula (CSS; var(--z) es el ancho de una casilla)
     fijas   [{v,fila,col,baja}] cifras ya escritas; baja:true si se pueden arrastrar a una casilla
     lineas  [{cls,fila,col}] rayas de la cuenta (clase CSS)
     c       [{v,fila,col,cls,nom}] casillas por llenar, en el orden en que se escriben; nom es su nombre para el lector de pantalla
     guia(i,ayuda)  texto para la casilla i (-1: todo lleno); ayuda es falso en examen
     usa(i)  posiciones de "fijas" que se marcan al llenar la casilla i */
(function(){
'use strict';
var W=window.TALLER, C={};
function el(tag,cls,txt){var e=document.createElement(tag); if(cls)e.className=cls; if(txt!=null)e.textContent=txt; return e;}

/* toque con el dedo: cuenta al levantarlo. Después de arrastrar muy rápido, Chrome descarta el click del toque siguiente */
function toque(b,fn){
  var x=null, y=0, ya=0, lim=b.classList.contains('drag')?8:15; /* con más movimiento ya es un arrastre */
  b.addEventListener('pointerdown',function(e){x=e.clientX; y=e.clientY;});
  b.addEventListener('pointermove',function(e){if(x!==null&&Math.hypot(e.clientX-x,e.clientY-y)>lim) x=null;});
  b.addEventListener('pointercancel',function(){x=null;});
  b.addEventListener('pointerup',function(e){
    var bien=e.pointerType==='touch'&&!b.disabled&&x!==null;
    x=null; if(bien){ya=Date.now(); fn();}
  });
  /* el click queda para el ratón, el teclado y el lector de pantalla */
  b.addEventListener('click',function(e){e.stopPropagation(); if(e.pointerType!=='touch'&&Date.now()-ya>700) fn();});
}

C.toque=toque;

/* ===================== campo y respuestas ===================== */
C.campo=function(t,c,x){
  var f={t:t,rs:c.map(function(y){return y.v;}).join(''),ans:'',mal:[],sent:false}, k;
  for(k in x) f[k]=x[k];
  return f;
};
C.letras=function(f){return f.ans?f.ans.split(''):f.rs.replace(/./g,'_').split('');};
C.completa=function(f){return f.ans!==''&&f.ans.indexOf('_')<0;};
/* casillas con una cifra equivocada (las vacías no cuentan) */
C.malas=function(f){var m=[]; C.letras(f).forEach(function(x,i){if(x!=='_'&&x!==f.rs.charAt(i)) m.push(i);}); return m;};
/* siguiente casilla por llenar o corregir después de i, dando la vuelta; -1 si no queda ninguna */
C.sigue=function(f,i){
  var L=C.letras(f), n=L.length;
  for(var s=1;s<=n;s++){var j=(i+s)%n; if(L[j]==='_'||f.mal.indexOf(j)>=0) return j;}
  return -1;
};
C.tipo=function(t,modelo){
  W.t[t]={build:function(f,api){return construye(f,api,modelo(f));},right:function(f){return f.ans===f.rs;},full:function(f,exam){return C.completa(f)&&(!!f.sent||exam);}};
};

/* ===================== cuál tiene las fichas a la vista ===================== */
var act=null, turno=0;
function lista(){return Array.prototype.slice.call(document.querySelectorAll('.dc')).map(function(b){return b._dc;});}
function activa(d,ver){
  var antes=act; act=d;
  if(antes&&antes!==d) antes.pinta();
  if(d){d.pinta(); if(ver) try{d.box.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}}
}
/* pasa al siguiente ejercicio sin terminar */
function siguiente(d){
  var L=lista(), k=L.indexOf(d);
  for(var s=1;s<L.length;s++){var x=L[(k+s)%L.length]; if(!x.lista()){activa(x,true); return;}}
}
/* al pintar una hoja nueva queda activo el primero sin terminar */
function arranca(){
  clearTimeout(turno);
  turno=setTimeout(function(){
    if(act&&act.box.isConnected) return;
    activa(lista().filter(function(x){return !x.lista();})[0]||null,false);
  },0);
}

/* ===================== dibujo ===================== */
function construye(f,api,m){
  var box=el('div','wdg dc'), d={box:box}, cz=[], tops=[], kp={}, sel, cae=-1;
  if(!Array.isArray(f.mal)) f.mal=[];
  sel=C.sigue(f,-1); box._dc=d; box._paint=pinta;

  var g=el('div','dcg'); g.style.gridTemplateColumns=m.cols;
  function pone(e,x){e.style.gridRow=x.fila; e.style.gridColumn=x.col; g.appendChild(e); return e;}
  function libre(){return act===d&&!api.locked();}
  m.lineas.forEach(function(x){pone(el('span',x.cls),x);});
  m.fijas.forEach(function(x){
    var e=pone(el('span','dcn',x.v),x); tops.push(e);
    if(x.baja) W.arrastrable(e,function(t,a,b){suelta(String(x.v),a,b);},libre,sobre);
  });
  m.c.forEach(function(x,i){
    var b=el('button','cz '+(x.cls||'')); b.type='button';
    toque(b,function(){if(api.locked()) return; sel=i; if(act===d) pinta(); else activa(d,false);});
    cz.push(pone(b,x));
  });
  var izq=el('div','dci'), guia=el('div','dct'); guia.setAttribute('role','status');
  izq.appendChild(guia); izq.appendChild(g); box.appendChild(izq);

  /* fichas: se arrastran a cualquier casilla o se tocan para llenar la iluminada */
  var k=el('div','dck');
  k.appendChild(el('div','dckt','Arrastra la ficha a su casilla, o tócala.'));
  [1,2,3,4,5,6,7,8,9].forEach(ficha);
  k.appendChild(kp.b=tecla('⌫','b')); kp.b.setAttribute('aria-label','Borrar');
  ficha(0);
  k.appendChild(kp.v=tecla('➜','v')); kp.v.setAttribute('aria-label','Siguiente casilla');
  k.appendChild(kp.ok=tecla('','ok','btn good'));
  box.appendChild(k);
  function tecla(t,v,cls){var b=el('button',cls||'',t); b.type='button'; toque(b,function(){pulsa(v);}); return b;}
  function ficha(v){
    var b=el('button','dcf',v); b.type='button';
    W.arrastrable(b,function(t,x,y){suelta(String(v),x,y);},libre,sobre);
    toque(b,function(){pulsa(String(v));});
    k.appendChild(b);
  }

  /* la casilla más cercana al dedo; se perdona hasta media casilla de distancia */
  function cerca(x,y){
    var mejor=-1, dist=26;
    cz.forEach(function(b,i){
      var r=b.getBoundingClientRect(), h=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));
      if(h<dist){dist=h; mejor=i;}
    });
    return mejor;
  }
  function sobre(x,y){
    var i=x==null?-1:cerca(x,y); if(i===cae) return;
    if(cae>=0) cz[cae].classList.remove('cae'); cae=i; if(i>=0) cz[i].classList.add('cae');
  }
  function suelta(v,x,y){var i=cerca(x,y); if(i>=0&&!api.locked()){sel=i; pulsa(v);}}

  function guarda(L){f.ans=L.some(function(x){return x!=='_';})?L.join(''):''; f.sent=false; api.set(f.ans);}
  function quitaMal(i){f.mal=f.mal.filter(function(x){return x!==i;});}
  function pulsa(v){
    if(v==='ok'){fin(); return;}
    if(api.locked()) return;
    var L=C.letras(f), N=L.length;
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
    if(api.locked()||!C.completa(f)||f.sent) return;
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

  d.lista=function(){return api.locked()||C.completa(f)&&!f.mal.length&&(f.sent||!api.practice());};
  d.pinta=pinta;
  function pinta(){
    var L=C.letras(f), on=act===d, lock=api.locked(), done=api.done(), pr=api.practice(), hay=on&&!lock&&sel>=0, usa=hay&&pr?m.usa(sel):[];
    box.classList.toggle('act',on); box.classList.toggle('fijo',lock);
    cz.forEach(function(b,i){
      var v=L[i], s=f.rs.charAt(i), bien=v===s;
      b.textContent=''; if(done&&!bien){if(v!=='_') b.appendChild(el('s',null,v)); b.appendChild(document.createTextNode(s));} else if(v!=='_') b.textContent=v;
      b.disabled=lock;
      b.classList.toggle('aqui',hay&&i===sel);
      b.classList.toggle('mal',done?!bien:f.mal.indexOf(i)>=0);
      b.setAttribute('aria-label',m.c[i].nom+(v==='_'?', vacía':': '+v));
    });
    tops.forEach(function(t,i){t.classList.toggle('usa',usa.indexOf(i)>=0);});
    guia.textContent=lock?'':!on?'Toca aquí para resolverla':f.mal.length?'Corrige las casillas rojas.':m.guia(sel,pr);
    Array.prototype.forEach.call(k.querySelectorAll('button'),function(b){b.disabled=lock;});
    if(pr){kp.ok.textContent='✔ Comprobar'; kp.ok.disabled=lock||!C.completa(f)||f.sent||f.mal.length>0;}
    else{kp.ok.textContent='Siguiente ejercicio'; kp.ok.disabled=lock||!lista().some(function(z){return z!==d&&!z.lista();});}
  }
  pinta(); arranca();
  return box;
}
window.CASILLAS=C;
})();
