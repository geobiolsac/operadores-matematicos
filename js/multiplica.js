/* Multiplicación de siempre y en casillas (campo 'mc'): las que se llevan van arriba, en chico, y una fila por cada cifra de abajo. */
(function(){
'use strict';
var U=window.U, T=window.TEMAS, C=window.CASILLAS, M={};

/* c: casillas en el orden en que se escriben {k,v,fila,l,...}. l es el lugar: 0 unidades, 1 decenas...
   k: 'p' cifra del producto, 'h' la que queda adelante, 'l' lo que se lleva, 'z' el 0 de las decenas, 's' cifra de la suma.
   Una cifra 0 en el número de abajo no abre fila; si queda una sola fila, esa ya es el resultado. */
M.plan=function(a,b){
  var A=String(a).split('').map(Number), B=String(b).split('').map(Number), n=A.length, c=[], par=[];
  B.slice().reverse().forEach(function(y,j){if(y) par.push({y:y,j:j});});
  var m=par.length, W=String(a*b).length, f0=m+3; /* filas 1..m: lo que se lleva; m+1 y m+2: los factores */
  par.forEach(function(q,r){
    var ll=0, i, x, s, u;
    for(i=0;i<q.j;i++) c.push({k:'z',v:0,fila:f0+r,l:i,r:r});
    for(i=0;i<n;i++){
      x=A[n-1-i]; s=x*q.y+ll; u=i===n-1;
      c.push({k:'p',v:s%10,fila:f0+r,l:i+q.j,r:r,i:i,s:s});
      if(s>9) c.push(u?{k:'h',v:Math.floor(s/10),fila:f0+r,l:i+q.j+1,r:r,i:i}:{k:'l',v:Math.floor(s/10),fila:m-r,l:i+1,r:r,i:i});
      ll=Math.floor(s/10);
    }
  });
  if(m>1) String(a*b).split('').reverse().forEach(function(d,l){c.push({k:'s',v:+d,fila:f0+m,l:l});});
  return {A:A,B:B,par:par,m:m,W:W,f0:f0,c:c};
};
M.campo=function(a,b){return C.campo('mc',M.plan(a,b).c,{a:a,b:b,r:a*b});};
/* lo que el niño escribió en la casilla que cumple fn; null si está vacía o no existe */
function escrito(f,p,fn){
  var L=C.letras(f), r=null;
  p.c.forEach(function(x,i){if(fn(x)&&L[i]!=='_') r=+L[i];});
  return r;
}
/* cifras de la columna l que se suman, y lo que se lleva hasta ahí */
M.columna=function(f,p,l){
  var ll=0, t=[], falta=false;
  for(var k=0;k<=l;k++){
    t=[]; if(k) ll=Math.floor(ll/10);
    p.c.forEach(function(x,i){if('pzh'.indexOf(x.k)>=0&&x.l===k){var d=C.letras(f)[i]; if(d==='_') falta=true; else t.push(+d);}});
    if(k<l) ll+=t.reduce(function(s,d){return s+d;},0);
  }
  return falta?null:{t:t,ll:ll};
};
M.guia=function(f,p,i,ayuda){
  if(i<0) return ayuda?'¡Llenaste todo! Toca Comprobar.':'¡Llenaste todo!';
  var x=p.c[i], y, ll, z;
  if(!ayuda) return {p:'Cifra del producto',h:'Cifra del producto',l:'Lo que llevas',z:'Cero de la derecha',s:'Cifra de la suma'}[x.k];
  if(x.k==='z') return 'Multiplicas por las decenas: empieza con un 0.';
  if(x.k==='l') return '¿Cuánto llevas? Ponlo arriba, en la casilla chica.';
  if(x.k==='h') return 'Pon adelante la cifra que falta.';
  if(x.k==='s'){
    z=M.columna(f,p,x.l); if(!z) return 'Suma esta columna.';
    if(!z.t.length) return 'Baja lo que llevas.';
    if(z.t.length+(z.ll?1:0)===1) return 'Baja la cifra: no hay nada que sumar.';
    return 'Suma la columna: '+z.t.join(' + ')+(z.ll?', más '+z.ll+' que llevas':'')+'.';
  }
  y=p.par[x.r].y;
  ll=x.i?escrito(f,p,function(q){return q.k==='l'&&q.r===x.r&&q.i===x.i-1;}):null;
  return '¿Cuánto es '+y+' × '+p.A[p.A.length-1-x.i]+(ll?', más '+ll+' que llevas':'')+'? '+(x.s>9?'Pon la última cifra.':'Pon el resultado.');
};
M.modelo=function(f){
  var p=M.plan(f.a,f.b), n=p.A.length, k=p.B.length, W=p.W, col=function(l){return W+1-l;}, tot='1 / '+(W+2);
  return {
    cols:'repeat('+(W+1)+',minmax(0,var(--z)))',
    lineas:[{cls:'mcl',fila:p.m+2,col:tot}].concat(p.m>1?[{cls:'mcl',fila:p.f0+p.m-1,col:tot}]:[]),
    fijas:p.A.map(function(v,i){return {v:v,fila:p.m+1,col:col(n-1-i)};}).concat(p.B.map(function(v,i){return {v:v,fila:p.m+2,col:col(k-1-i)};}),
      [{v:'×',fila:p.m+2,col:1}],p.m>1?[{v:'+',fila:p.f0+p.m-1,col:1}]:[]),
    c:p.c.map(function(x){return {v:x.v,cls:x.k==='l'?'ll':x.k==='s'||p.m===1?'q':'',fila:x.fila,col:col(x.l),
      nom:{p:'Producto',h:'Producto',l:'Lo que se lleva',z:'Cero de la derecha',s:'Suma'}[x.k]+(p.m>1&&x.k!=='s'?', fila '+(x.r+1):'')+', lugar '+(x.l+1)};}),
    guia:function(i,ayuda){return M.guia(f,p,i,ayuda);},
    /* se marcan las dos cifras que se multiplican */
    usa:function(i){var x=p.c[i]; return x.k==='s'?[]:x.k==='z'?[n+k-1-p.par[x.r].j]:[n-1-x.i,n+k-1-p.par[x.r].j];}
  };
};
C.tipo('mc',M.modelo);

/* ===================== tema: las dos formas, después de las tablas ===================== */
function niveles(d1){return [
  {k:'d1',type:'sel',l:'Número de arriba',ch:[[2,'2 dígitos'],[3,'3 dígitos'],[4,'4 dígitos']],def:d1},
  {k:'d2',type:'sel',l:'Número de abajo',ch:[[1,'1 dígito'],[2,'2 dígitos']],def:1}
];}
function despues(id,t){T.add(t); T.list.splice(T.list.indexOf(T.byId[id])+1,0,T.list.pop());}
/* sus aciertos se suman a los de Multiplicaciones, igual que los de «Una operación» */
despues('tablas',{id:'multi',fn:'✏️ Escribir',g:'3A',extra:true,cap:'Cap. 3',e:'🧮',n:'Multiplicación',s:null,title:'Multiplicación',
  medal:{e:'🦾',n:'Fuerza de cálculo'},
  hint:'Resuelve en tu cuaderno y escribe el resultado.',
  opts:niveles(2),
  label:function(o){return 'Multiplicación '+o.d1+'×'+o.d2+' díg.';},
  gen:function(o){return T.bloques(U.genN(45,function(){return T.opItem('x',o.d1,o.d2,{});}),45);}});
despues('multi',{id:'multicas',de:'multi',fn:'🧩 Casillas',g:'3A',extra:true,cap:'Cap. 3',e:'🏰',n:'Multiplicación en casillas',s:'mulc',title:'Multiplicación en casillas',count:10,
  bar:'Arrastra cada cifra a su casilla:',
  medal:{e:'🏰',n:'Torre de productos'},
  hint:'Empieza por las unidades. Lo que llevas va arriba, en la casilla chica.',
  opts:niveles(3),
  label:function(o){return 'Multiplicación en casillas '+o.d1+'×'+o.d2+' díg.';},
  gen:function(o){
    return T.bloques(U.genN(10,function(){
      var a=U.rnd(U.lo(o.d1),U.hi(o.d1)), b=o.d2===1?U.rnd(2,9):U.rnd(11,99);
      return U.item('mulc',[a+' × '+b,{f:0}],[M.campo(a,b)],{card:true,cw:560,sol:a+' × '+b+' = '+U.fmtN(a*b),ex:[{op:'x',a:a,b:b}]});
    }),10);
  }});
window.MULTIPLICA=M;
})();
