/* División en casillas: el dividendo, la caja del divisor y el cociente en la posición del cuaderno (campo 'dc').
   Bajo el dividendo van solo los restos con la cifra bajada; los productos se ven en «¿Cómo se hace?». */
(function(){
'use strict';
var U=window.U, T=window.TEMAS, C=window.CASILLAS, V={};

/* c: casillas en el orden en que se escriben {k,v,fila,col,paso}. k: 'q' cociente, 'r' lo que sobra, 'b' cifra que baja.
   col cuenta desde la izquierda del dividendo ('r' y 'b') o del cociente ('q'); fila 1 es la que va bajo el dividendo.
   Con un 0 en el cociente no se abre otra fila: la cifra siguiente baja al lado, como en el cuaderno. */
V.plan=function(a,b){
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
V.campo=function(a,b){var p=V.plan(a,b); return C.campo('dc',p.c,{a:a,b:b,r:p.q});};
/* número que está dividiendo en ese paso, leído de lo que el niño escribió; null si falta alguna cifra */
V.actual=function(f,p,paso){
  if(!paso) return +p.A.slice(0,p.toma).join('');
  var L=C.letras(f), baja=null, s='';
  p.c.forEach(function(x){if(x.k==='b'&&x.paso===paso) baja=x;});
  p.c.forEach(function(x,i){if(x.k!=='q'&&x.fila===baja.fila&&x.col<=baja.col) s+=L[i];});
  return s.indexOf('_')<0?+s:null;
};
V.guia=function(f,p,i,ayuda){
  if(i<0) return ayuda?'¡Llenaste todo! Toca Comprobar.':'¡Llenaste todo!';
  var x=p.c[i], n, q;
  if(!ayuda) return {q:'Cifra del cociente',r:'Lo que sobra',b:'Cifra que baja'}[x.k];
  if(x.k==='b') return 'Baja la cifra que sigue: puedes arrastrarla.';
  n=V.actual(f,p,x.paso);
  if(x.k==='q') return n===null?'¿Cuántas veces entra el '+f.b+'?':'¿Cuántas veces entra el '+f.b+' en '+n+'?';
  q=C.letras(f)[p.c.map(function(y){return y.k==='q'&&y.paso===x.paso;}).indexOf(true)];
  return n===null||q==='_'?'¿Cuánto sobra?':'Multiplica '+q+' × '+f.b+' y réstalo de '+n+'. ¿Cuánto sobra?';
};
/* a la izquierda el dividendo y los restos; a la derecha la caja con el divisor y el cociente */
V.modelo=function(f){
  var p=V.plan(f.a,f.b), n=p.A.length, m=Math.max(p.B.length,p.nq), der=(n+1)+' / '+(n+m+2);
  return {
    cols:'repeat('+n+',minmax(0,var(--z))) 14px repeat('+m+',minmax(0,var(--z)))',
    lineas:[{cls:'dcr',fila:'1 / 3',col:der},{cls:'dcl',fila:1,col:der}],
    fijas:p.A.map(function(v,i){return {v:v,fila:1,col:i+1,baja:true};}).concat(p.B.map(function(v,i){return {v:v,fila:1,col:n+2+i};})),
    c:p.c.map(function(x){return {v:x.v,cls:x.k,fila:x.fila+1,col:x.k==='q'?n+2+x.col:x.col+1,nom:{q:'Cociente',r:'Lo que sobra',b:'Cifra que baja'}[x.k]+', paso '+(x.paso+1)};}),
    guia:function(i,ayuda){return V.guia(f,p,i,ayuda);},
    /* se marca de dónde sale el número: las primeras cifras que se toman o la que baja */
    usa:function(i){var x=p.c[i]; if(x.k==='b') return [x.col]; return x.paso?[]:p.A.map(function(v,j){return j;}).slice(0,p.toma);}
  };
};
C.tipo('dc',V.modelo);

/* segunda forma de «División con resto»: mismos niveles, notas aparte */
T.add({id:'casillas',de:'resto',fn:'🧩 Casillas',g:'3A',extra:true,cap:'Cap. 4',e:'🧩',n:'División en casillas',s:'divc',title:'División en casillas',count:10,
  bar:'Arrastra cada cifra a su casilla:',
  medal:{e:'🧩',n:'Paso a paso'},
  hint:'Divide, multiplica, resta y baja la cifra que sigue. Si no sobra nada, pon 0.',
  opts:T.byId.resto.opts.map(function(o){var c={},k; for(k in o) c[k]=o[k]; if(c.k==='dd') c.def=3; return c;}),
  label:function(o){return 'División en casillas '+o.dd+'÷'+o.dv+' díg.';},
  gen:function(o){
    return T.bloques(U.genN(10,function(){
      var d=T.divRnd(o), a=d.a, b=d.b, f=V.campo(a,b);
      return U.item('divc',[a+' ÷ '+b,{f:0}],[f],{card:true,cw:560,sol:'cociente '+f.r+', resto '+a%b,ex:[{op:'/',a:a,b:b}]});
    }),10);
  }});
T.list.splice(T.list.indexOf(T.byId.resto)+1,0,T.list.pop());
window.DIVISION=V;
})();
