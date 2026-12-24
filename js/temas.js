/* Temas de 3er grado (Comprendo Matemática, método Singapur, Khalamos) y operaciones básicas.
   Cada tema: id, g (grupo), cap, e, n (nombre corto), title, bar, hint, opts (controles), count, gen(o) */
(function(){
'use strict';
var U=window.U, D=window.D, T={list:[],byId:{}};
var OPS={'+':'+','-':'−','x':'×','/':'÷'};
function F(i){return {f:i};}
var N=U.fmtN;

/* ===================== operaciones básicas (A op B) ===================== */
function decDiv(big,sm,d){
  var p=Math.pow(10,d), cand=[], v, x;
  for(v=U.lo(sm,2);v<=U.hi(sm);v++){x=v; while(x%2===0)x/=2; while(x%5===0)x/=5; if(x===1&&v>1) cand.push(v);}
  for(var t=0;t<60&&cand.length;t++){
    var b=cand[U.rnd(0,cand.length-1)], g=b/U.gcd(b,p);
    var k0=Math.ceil(Math.max(U.lo(big),b+1)/g), k1=Math.floor(U.hi(big)/g);
    if(k0>k1) continue;
    var a=g*U.rnd(k0,k1); if(a%b===0) continue;
    return {a:a,b:b,r:a/b};
  }
  return null;
}
T.opItem=function(op,dA,dB,opts){
  var a,b,r,big=Math.max(dA,dB),sm=Math.min(dA,dB),lo=U.lo,hi=U.hi,rnd=U.rnd;
  if(op==='+'){a=rnd(lo(dA),hi(dA)); b=rnd(lo(dB),hi(dB)); r=a+b;}
  else if(op==='-'){
    if(opts&&opts.neg){do{a=rnd(lo(dA),hi(dA)); b=rnd(lo(dB),hi(dB));}while(a===b);}
    else do{a=rnd(lo(big),hi(big)); b=rnd(lo(sm),hi(sm));}while(a<=b);
    r=a-b;
  }else if(op==='x'){a=rnd(lo(dA,2),hi(dA)); b=rnd(lo(dB,2),hi(dB)); r=a*b;}
  else{
    var dd=(opts&&opts.dec)?decDiv(big,sm,opts.dec):null;
    if(dd){a=dd.a;b=dd.b;r=dd.r;}
    else{
      var q,tries=0,qlo,qhi;
      do{
        b=rnd(lo(sm,2),hi(sm));
        qlo=Math.max(2,Math.ceil(Math.pow(10,big-1)/b)); if(big===1) qlo=2;
        qhi=Math.floor(hi(big)/b); tries++;
      }while(qlo>qhi&&tries<80);
      if(qlo>qhi){qlo=1;qhi=Math.max(1,qhi);}
      q=rnd(qlo,qhi); a=b*q; r=q;
    }
  }
  var f=U.num(r,{dec:op==='/'&&!!(opts&&opts.dec),neg:op==='-'&&!!(opts&&opts.neg)});
  return U.item(op,[a+' '+OPS[op]+' '+b+' ='],[f],{ex:[{op:op,a:a,b:b,dec:f.dec?(opts&&opts.dec)||0:0}]});
};

/* registro */
function add(t){
  t.count=t.count||45;
  t.bar=t.bar||'Completa la respuesta:';
  T.list.push(t); T.byId[t.id]=t;
}
/* formas de un mismo tema (subpestañas): el tema base y los que dicen de:'id del base'. Cada una guarda sus niveles y sus notas */
T.formas=function(t){var b=t.de||t.id; return T.list.filter(function(x){return x.id===b||x.de===b;});};
/* lista de ejercicios -> 5 bloques iguales */
function bloques(items,count,titulo){
  var n=count/5, bl=[];
  for(var i=0;i<5;i++) bl.push({t:titulo||null,vis:null,n:n});
  return {items:items,bl:bl};
}
/* mezcla de varios "tipos" de un tema según las casillas marcadas */
function porTipo(o,fns){
  var tipos=(o.tipos&&o.tipos.length)?o.tipos:Object.keys(fns);
  return function(i){return fns[tipos[i%tipos.length]]();};
}
function multiOpt(k,l,ch,def){return {k:k,type:'multi',l:l,ch:ch,def:def||ch.map(function(c){return c[0];})};}

/* operación con dinero (céntimos) para la explicación; sin céntimos se explica en soles enteros */
T.din=function(op,a,b){
  if(a%100===0&&(op==='x'||op==='/'||b%100===0)) return {op:op,a:a/100,b:(op==='x'||op==='/')?b:b/100};
  return {op:op,a:a,b:b,sc:2};
};

/* ===================== 3° A ===================== */

/* Cap. 3 — Tablas */
add({id:'tablas',g:'3A',cap:'Cap. 3',e:'✖️',n:'Tablas',s:'tab',title:'Tablas de multiplicar',
  medal:{e:'🧮',n:'Maestro de las tablas'},
  hint:'Elige las tablas que quieres practicar. El libro de 3° trabaja las del 6, 7, 8 y 9.',
  opts:[
    {k:'tablas',type:'multi',l:'Tablas',ch:[2,3,4,5,6,7,8,9,10].map(function(n){return [n,'×'+n];}),def:[6,7,8,9]},
    {k:'tipo',type:'sel',l:'Tipo',ch:[['mul','× Multiplicar'],['div','÷ Dividir'],['esc','☐ Número escondido'],['mix','🌀 Mezcla']],def:'mul'},
    {k:'hasta',type:'sel',l:'Hasta',ch:[[10,'× 10'],[12,'× 12']],def:10}
  ],
  label:function(o){return 'Tablas '+o.tablas.join(', ');},
  gen:function(o){
    var items=U.genN(45,function(){
      var a=U.pick(o.tablas), b=U.rnd(1,o.hasta), p=a*b, ex={ex:[{txt:window.SOL?window.SOL.tabla(a,b):''}]}, tipo=o.tipo==='mix'?U.pick(['mul','mul','div','esc']):o.tipo;
      if(tipo==='div'){ex.ex.unshift({txt:'Busco qué número por '+a+' da '+p+'.'}); return U.item('tab',[p+' ÷ '+a+' ='],[U.num(b)],ex);}
      if(tipo==='esc') return U.rnd(0,1)?U.item('tab',[a+' × ',F(0),' = '+p],[U.num(b)],ex):U.item('tab',[F(0),' × '+a+' = '+p],[U.num(b)],ex);
      return U.rnd(0,1)?U.item('tab',[a+' × '+b+' ='],[U.num(p)],ex):U.item('tab',[b+' × '+a+' ='],[U.num(p)],ex);
    });
    return bloques(items,45);
  }});

/* Cap. 4 — División con resto */
/* dividendo y divisor al azar según el nivel (dd y dv: cuántos dígitos) */
T.divRnd=function(o){
  var a,b,r;
  for(var t=0;t<50;t++){
    b=o.dv===1?U.rnd(2,9):U.rnd(11,49);
    a=U.rnd(Math.max(U.lo(o.dd),b+1),U.hi(o.dd)); r=a%b;
    if(o.exactas?(r>0||Math.random()<0.15):r>0) break;
  }
  return {a:a,b:b};
};
add({id:'resto',g:'3A',cap:'Cap. 4',e:'➗',n:'División con resto',fn:'✏️ Escribir',s:'resto',title:'División con resto',
  medal:{e:'🍰',n:'Reparto justo'},
  hint:'Escribe el cociente y lo que sobra (el resto). El resto siempre es menor que el divisor.',
  opts:[
    {k:'dd',type:'sel',l:'Dividendo',ch:[[2,'2 dígitos'],[3,'3 dígitos'],[4,'4 dígitos']],def:2},
    {k:'dv',type:'sel',l:'Divisor',ch:[[1,'1 dígito'],[2,'2 dígitos']],def:1},
    {k:'exactas',type:'check',l:'Incluir divisiones exactas (resto 0)',def:true}
  ],
  label:function(o){return 'División con resto '+o.dd+'÷'+o.dv+' díg.';},
  gen:function(o){
    var items=U.genN(45,function(){
      var d=T.divRnd(o), a=d.a, b=d.b, r=a%b, q=Math.floor(a/b);
      return U.item('resto',[a+' ÷ '+b+' = ',F(0),' resto ',F(1)],[U.num(q),U.num(r)],{sol:q+' resto '+r,ex:[{op:'/',a:a,b:b}]});
    });
    return bloques(items,45);
  }});

/* Cap. 2 y 4 — Número escondido */
add({id:'escondido',g:'3A',cap:'Cap. 2 y 4',e:'❓',n:'Número escondido',s:'esc',title:'Encuentra el número escondido',
  medal:{e:'🕵️',n:'Detective de números'},
  hint:'Piensa en la operación inversa: si 25 + ☐ = 60, entonces ☐ = 60 − 25.',
  opts:[
    multiOpt('ops','Operaciones',[['+','+ Suma'],['-','− Resta'],['x','× Multiplicación'],['/','÷ División']],['+','-']),
    {k:'dig',type:'sel',l:'Tamaño (+ y −)',ch:[[2,'2 dígitos'],[3,'3 dígitos'],[4,'4 dígitos']],def:3}
  ],
  label:function(o){return 'Número escondido ('+o.ops.map(function(x){return OPS[x];}).join(' ')+')';},
  gen:function(o){
    var items=U.genN(45,function(i){
      var op=o.ops[i%o.ops.length], d=o.dig, izq=U.rnd(0,1), a, b, c;
      function E(p1,r,txt,op,x,y){return U.item('esc',p1,[U.num(r)],{ex:[{txt:txt,op:op,a:x,b:y}]});}
      var T1='Hago la operación contraria: ';
      if(op==='+'){a=U.rnd(U.lo(d),U.hi(d)); b=U.rnd(U.lo(d-1||1),U.hi(d)); c=a+b;
        return izq?E([F(0),' + '+b+' = '+c],a,T1+'al total le quito la parte que conozco.','-',c,b):E([a+' + ',F(0),' = '+c],b,T1+'al total le quito la parte que conozco.','-',c,a);}
      if(op==='-'){a=U.rnd(U.lo(d),U.hi(d)); b=U.rnd(1,a-1); c=a-b;
        return izq?E([F(0),' − '+b+' = '+c],a,T1+'junto lo que quité con lo que quedó.','+',c,b):E([a+' − ',F(0),' = '+c],b,'Lo que quité es lo que había menos lo que quedó.','-',a,c);}
      if(op==='x'){a=d>=3?U.rnd(11,99):U.rnd(2,10); b=U.rnd(2,9); c=a*b;
        return izq?E([F(0),' × '+b+' = '+c],a,T1+'divido el resultado entre el número que conozco.','/',c,b):E([a+' × ',F(0),' = '+c],b,T1+'divido el resultado entre el número que conozco.','/',c,a);}
      b=U.rnd(2,9); var q=d>=3?U.rnd(11,99):U.rnd(2,10); a=b*q;
      return izq?E([F(0),' ÷ '+b+' = '+q],a,T1+'multiplico el cociente por el divisor.','x',q,b):E([a+' ÷ ',F(0),' = '+q],b,'El divisor es el dividendo entre el cociente.','/',a,q);
    });
    return bloques(items,45);
  }});

/* Cap. 1 — Números hasta el 10 000 */
var LUGAR=['U','D','C','UM','DM'];
function numero(max){
  var n=U.rnd(1000,U.hi(max)), s=String(n).split('');
  if(Math.random()<0.35){var k=U.rnd(1,s.length-1); s[k]='0';}
  return +s.join('');
}
function terminos(n){
  var s=String(n), t=[];
  for(var i=0;i<s.length;i++){var d=+s[i], pl=Math.pow(10,s.length-1-i); if(d) t.push(d*pl);}
  return t;
}
add({id:'posicional',g:'3A',cap:'Cap. 1',e:'🔢',n:'Valor posicional',s:'pos',title:'Números hasta el 10 000',
  medal:{e:'🏛️',n:'Arquitecto de números'},
  hint:'UM = unidades de mil, C = centenas, D = decenas, U = unidades.',
  opts:[
    {k:'max',type:'sel',l:'Números',ch:[[4,'Hasta 9 999'],[5,'Hasta 99 999']],def:4},
    multiOpt('tipos','Ejercicios',[['desc','Descomponer'],['comp','Componer'],['valor','Valor del dígito'],['comparar','Comparar'],['masmenos','Más / menos'],['unidades','UM C D U']])
  ],
  label:function(){return 'Valor posicional';},
  gen:function(o){
    var gen=porTipo(o,{
      desc:function(){
        var n=numero(o.max), t=terminos(n); if(t.length<2) return this.desc();
        var k=U.rnd(0,t.length-1), p=[N(n)+' = '];
        t.forEach(function(v,i){ if(i) p.push(' + '); p.push(i===k?F(0):N(v)); });
        return U.item('pos',p,[U.num(t[k])]);
      },
      comp:function(){
        var n=numero(o.max), t=terminos(n); if(Math.random()<0.3) U.shuffle(t);
        return U.item('pos',[t.map(N).join(' + ')+' ='],[U.num(n)]);
      },
      valor:function(){
        for(var z=0;z<30;z++){
          var n=numero(o.max), s=String(n), i=U.rnd(0,s.length-1), d=s[i];
          if(d!=='0'&&s.split(d).length===2) return U.item('pos',['En '+N(n)+', el '+d+' vale'],[U.num(+d*Math.pow(10,s.length-1-i))]);
        }
        return U.item('pos',['En 3 572, el 5 vale'],[U.num(500)]);
      },
      comparar:function(){
        var n=numero(o.max), m;
        if(Math.random()<0.12) m=n;
        else{var s=String(n).split(''), i=U.rnd(0,s.length-1), d; do{d=U.rnd(i?0:1,9);}while(String(d)===s[i]); s[i]=String(d); m=+s.join('');}
        var r=n<m?'<':(n>m?'>':'=');
        return U.item('pos',[N(n)+' ',F(0),' '+N(m)],[U.ch(r,['<','>','='])]);
      },
      masmenos:function(){
        var k=U.pick([10,100,1000]), n=numero(o.max), mas=Math.random()<0.5||n<k+1000;
        return U.item('pos',[N(k)+(mas?' más':' menos')+' que '+N(n)+' es'],[U.num(mas?n+k:n-k)]);
      },
      unidades:function(){
        var n=numero(Math.min(o.max,4)), s=String(n), p=[];
        for(var i=0;i<s.length;i++){ if(i) p.push(' + '); p.push(s[i]+' '+LUGAR[s.length-1-i]); }
        return U.item('pos',[p.join('')+' ='],[U.num(n)]);
      }
    });
    return bloques(U.genN(45,gen),45);
  }});

/* Cap. 5 — Dinero */
var MONEDAS=[10,20,50,100,200,500,1000,2000,5000,10000];
add({id:'dinero',g:'3A',cap:'Cap. 5',e:'💰',n:'Dinero',s:'din',title:'Dinero: soles y céntimos',
  medal:{e:'🏦',n:'Banquero'},
  hint:'S/ 1 = 100 céntimos. Usa la coma para los céntimos: S/ 12,50.',
  opts:[
    multiOpt('tipos','Ejercicios',[['sumar','Sumar precios'],['vuelto','El vuelto'],['contar','Contar monedas'],['convertir','Soles ↔ céntimos'],['multiplicar','Varias unidades']]),
    {k:'cent',type:'check',l:'Con céntimos',def:true}
  ],
  label:function(){return 'Dinero';},
  gen:function(o){
    function precio(max){return U.rnd(1,max||40)*100+(o.cent?U.rnd(0,9)*10:0);}
    function M(c){return U.num(c/100,{dec:o.cent,rs:U.money(c)});}
    var cosas=['un cuaderno','una mochila','un libro','una pelota','un juguete','un helado','una caja de colores','un cuento'];
    var gen=porTipo(o,{
      sumar:function(){var a=precio(),b=precio(); return U.item('din',['S/ '+U.money(a)+' + S/ '+U.money(b)+' = S/'],[M(a+b)],{ex:[T.din('+',a,b)]});},
      vuelto:function(){
        var p=precio(45), pago=U.pick([1000,2000,5000,10000].filter(function(v){return v>p;}));
        return U.item('din',['Pagas con S/ '+U.money(pago)+' '+U.pick(cosas)+' de S/ '+U.money(p)+'. Vuelto: S/'],[M(pago-p)],{card:true,cw:260,ex:[T.din('-',pago,p)]});
      },
      contar:function(){
        var n=U.rnd(3,7), lista=[], pool=o.cent?MONEDAS:MONEDAS.slice(3);
        for(var i=0;i<n;i++) lista.push(U.pick(pool));
        lista.sort(function(a,b){return b-a;});
        var tot=lista.reduce(function(s,v){return s+v;},0);
        return U.item('din',['¿Cuánto dinero hay? S/'],[M(tot)],{vis:D.dinero(lista),card:true,cw:260});
      },
      convertir:function(){
        if(!o.cent||Math.random()<0.5){var s=U.rnd(1,20); return U.item('din',['S/ '+s+' = ',F(0),' céntimos'],[U.num(s*100)]);}
        var c=U.rnd(105,995);c-=c%5;
        return Math.random()<0.5?U.item('din',['S/ '+U.money(c)+' = ',F(0),' céntimos'],[U.num(c)]):U.item('din',[c+' céntimos = S/'],[M(c)]);
      },
      multiplicar:function(){var p=precio(15), k=U.rnd(2,6); return U.item('din',[k+' × S/ '+U.money(p)+' = S/'],[M(p*k)],{ex:[T.din('x',p,k)]});}
    });
    return bloques(U.genN(45,gen),45);
  }});

/* Cap. 6 — Longitud, masa y volumen */
var FAM={long:[['km','m',1000],['m','cm',100]],masa:[['kg','g',1000]],vol:[['L','ml',1000]]};
add({id:'medidas',g:'3A',cap:'Cap. 6',e:'📏',n:'Medidas',s:'med',title:'Longitud, masa y volumen',
  medal:{e:'⚖️',n:'Medidor experto'},
  hint:'1 km = 1 000 m · 1 m = 100 cm · 1 kg = 1 000 g · 1 L = 1 000 ml.',
  opts:[
    multiOpt('fam','Magnitudes',[['long','Longitud'],['masa','Masa'],['vol','Volumen']]),
    {k:'comp',type:'check',l:'Incluir comparar (< > =)',def:true}
  ],
  label:function(o){return 'Medidas ('+o.fam.join(', ')+')';},
  gen:function(o){
    var gen=function(i){
      var u=U.pick(FAM[o.fam[i%o.fam.length]]), G=u[0], P=u[1], k=u[2];
      var tipo=U.pick(o.comp?['a','b','c','c','d']:['a','b','c','c']);
      var paso=k===100?5:50, chico=function(){return U.rnd(1,k/paso-1)*paso;};
      if(tipo==='a'){var a=U.rnd(1,9); return U.item('med',[a+' '+G+' = ',F(0),' '+P],[U.num(a*k)]);}
      if(tipo==='b'){var a2=U.rnd(1,9), b=chico(); return U.item('med',[a2+' '+G+' '+b+' '+P+' = ',F(0),' '+P],[U.num(a2*k+b)]);}
      if(tipo==='c'){var g=U.rnd(1,9), p=chico(), t=g*k+p;
        return U.item('med',[N(t)+' '+P+' = ',F(0),' '+G+' ',F(1),' '+P],[U.num(g),U.num(p)],{sol:g+' '+G+' '+p+' '+P});}
      var x=U.rnd(1,5), y=Math.random()<0.15?x*k:x*k+U.pick([-1,1])*U.rnd(1,4)*paso*2;
      var r=x*k<y?'<':(x*k>y?'>':'=');
      return U.item('med',[x+' '+G+' ',F(0),' '+N(y)+' '+P],[U.ch(r,['<','>','='])]);
    };
    return bloques(U.genN(45,gen),45);
  }});

/* Cap. 2 a 5 — Problemas con modelo de barras */
var NOMBRES=['Ana','Luis','Rosa','Diego','Sofía','Mateo','Valeria','Thiago','Camila','Joaquín','Lucía','Bruno'];
var OBJ=[['figuritas','f'],['canicas','f'],['chapitas','f'],['manzanas','f'],['libros','m'],['lápices','m'],['stickers','m'],['cuentos','m']];
function nm2(){var a=U.pick(NOMBRES),b; do{b=U.pick(NOMBRES);}while(b===a); return [a,b];}
var CONT=[['caja','cajas'],['bolsa','bolsas'],['paquete','paquetes'],['fila','filas']];
add({id:'problemas',g:'3A',cap:'Cap. 2–5',e:'📊',n:'Problemas con barras',s:'prob',title:'Problemas: modelo de barras',count:15,
  bar:'Lee, mira el modelo de barras y responde:',
  medal:{e:'🧠',n:'Pensador Singapur'},
  hint:'Dibuja (o mira) las barras: las partes juntas forman el todo. El ? es lo que buscas.',
  opts:[
    {k:'nivel',type:'sel',l:'Números',ch:[[100,'Hasta 100'],[1000,'Hasta 1 000'],[10000,'Hasta 10 000']],def:1000},
    multiOpt('tipos','Problemas',[['suma','Juntar'],['resta','Quitar'],['comp','Comparar'],['mas','Más / menos que'],['mult','Grupos iguales'],['div','Repartir'],['veces','Veces'],['dos','Dos pasos'],['din','Dinero'],['med','Medidas'],['tie','Tiempo']]),
    {k:'barras',type:'check',l:'Mostrar el modelo de barras',def:true}
  ],
  label:function(o){return 'Problemas hasta '+N(o.nivel);},
  gen:function(o){
    var L=o.nivel, lo=L/10, hv=Math.floor(L*0.48);
    var kLo=L===100?2:(L===1000?11:101), kHi=L===100?10:(L===1000?99:999);
    function prob(texto,r,unid,spec,ex){
      return prob2(texto,[' ',F(0),' '+unid],[U.num(r)],spec,ex);
    }
    function prob2(texto,p,f,spec,ex,sol){
      return U.item('prob',[texto].concat(p),f,{vis:o.barras&&spec?D.modelo(spec):null,card:true,cw:310,ex:ex,sol:sol||''});
    }
    function plata(texto,r,spec,ex){return prob2(texto,[' S/ ',F(0)],[U.num(r/100,{dec:true,rs:U.money(r)})],spec,ex);}
    var gen=porTipo(o,{
      suma:function(){var n=nm2(),ob=U.pick(OBJ),x=U.rnd(lo,hv),y=U.rnd(lo,hv),c=ob[1]==='f'?'Cuántas':'Cuántos';
        return prob(n[0]+' tiene '+N(x)+' '+ob[0]+' y '+n[1]+' tiene '+N(y)+'. ¿'+c+' '+ob[0]+' tienen entre los dos?',x+y,ob[0],
          {max:x+y,rows:[{n:'',segs:[{v:x,l:N(x)},{v:y,l:N(y)}]}],llaves:[{r:0,a:0,b:x+y,l:'?',pos:'b'}]},[{op:'+',a:x,b:y}]);},
      resta:function(){var n=nm2(),ob=U.pick(OBJ),t=U.rnd(lo*2,L-lo),x=U.rnd(lo/2,t-lo/2)|0,c=ob[1]==='f'?'Cuántas':'Cuántos';
        return prob(n[0]+' tenía '+N(t)+' '+ob[0]+' y regaló '+N(x)+'. ¿'+c+' le quedan?',t-x,ob[0],
          {max:t,rows:[{n:'',segs:[{v:x,l:N(x)},{v:t-x,l:'?'}]}],llaves:[{r:0,a:0,b:t,l:N(t),pos:'b'}]},[{op:'-',a:t,b:x}]);},
      comp:function(){var n=nm2(),ob=U.pick(OBJ),x=U.rnd(lo*2,L-lo),y=U.rnd(lo,x-lo/2)|0,c=ob[1]==='f'?'Cuántas':'Cuántos';
        return prob(n[0]+' tiene '+N(x)+' '+ob[0]+' y '+n[1]+' tiene '+N(y)+'. ¿'+c+' '+ob[0]+' más tiene '+n[0]+'?',x-y,ob[0],
          {max:x,rows:[{n:n[0],segs:[{v:x,l:N(x)}]},{n:n[1],segs:[{v:y,l:N(y)},{v:x-y,l:'?',d:true}]}]},[{op:'-',a:x,b:y}]);},
      mas:function(){var n=nm2(),ob=U.pick(OBJ),y=U.rnd(lo,hv),d=U.rnd(lo/2,hv/2)|0,c=ob[1]==='f'?'Cuántas':'Cuántos';
        if(Math.random()<0.5)
          return prob(n[1]+' tiene '+N(y)+' '+ob[0]+'. '+n[0]+' tiene '+N(d)+' más que '+n[1]+'. ¿'+c+' tiene '+n[0]+'?',y+d,ob[0],
            {max:y+d,rows:[{n:n[1],segs:[{v:y,l:N(y)}]},{n:n[0],segs:[{v:y,l:N(y)},{v:d,l:N(d)}]}],llaves:[{r:1,a:0,b:y+d,l:'?',pos:'b'}]},[{op:'+',a:y,b:d}]);
        var x=y+d;
        return prob(n[0]+' tiene '+N(x)+' '+ob[0]+'. '+n[1]+' tiene '+N(d)+' menos que '+n[0]+'. ¿'+c+' tiene '+n[1]+'?',y,ob[0],
          {max:x,rows:[{n:n[0],segs:[{v:x,l:N(x)}]},{n:n[1],segs:[{v:y,l:'?'},{v:d,l:N(d),d:true}]}]},[{op:'-',a:x,b:d}]);},
      mult:function(){var ob=U.pick(OBJ),ct=U.pick(CONT),k=U.rnd(kLo,kHi),m=U.rnd(2,9),c=ob[1]==='f'?'Cuántas':'Cuántos',segs=[];
        for(var i=0;i<m;i++) segs.push({v:k,l:i===0||m<=5?N(k):''});
        return prob('Cada '+ct[0]+' tiene '+N(k)+' '+ob[0]+'. ¿'+c+' '+ob[0]+' hay en '+m+' '+ct[1]+'?',k*m,ob[0],
          {max:k*m,rows:[{n:'',segs:segs}],llaves:[{r:0,a:0,b:k*m,l:'?',pos:'b'}]},[{op:'x',a:k,b:m}]);},
      div:function(){var ob=U.pick(OBJ),q=U.rnd(kLo,kHi),m=U.rnd(2,9),t=q*m,c=ob[1]==='f'?'Cuántas':'Cuántos',segs=[];
        for(var i=0;i<m;i++) segs.push({v:q,l:i===0?'?':''});
        return prob('Se reparten '+N(t)+' '+ob[0]+' en partes iguales entre '+m+' niños. ¿'+c+' recibe cada uno?',q,ob[0],
          {max:t,rows:[{n:'',segs:segs}],llaves:[{r:0,a:0,b:t,l:N(t),pos:'t'}]},[{op:'/',a:t,b:m}]);},
      veces:function(){var n=nm2(),ob=U.pick(OBJ),y=U.rnd(kLo,Math.min(kHi,Math.floor(L/5))),m=U.rnd(2,5),c=ob[1]==='f'?'Cuántas':'Cuántos',segs=[];
        for(var i=0;i<m;i++) segs.push({v:y,l:i===0?N(y):''});
        return prob(n[1]+' tiene '+N(y)+' '+ob[0]+'. '+n[0]+' tiene '+m+' veces esa cantidad. ¿'+c+' tiene '+n[0]+'?',y*m,ob[0],
          {max:y*m,rows:[{n:n[1],segs:[{v:y,l:N(y)}]},{n:n[0],segs:segs}],llaves:[{r:1,a:0,b:y*m,l:'?',pos:'b'}]},[{op:'x',a:y,b:m}]);},
      dos:function(){
        var n=nm2(),ob=U.pick(OBJ),c=ob[1]==='f'?'Cuántas':'Cuántos',v=U.rnd(0,3),i,x,d,k,m,e,segs=[];
        if(v===0){x=U.rnd(lo,Math.floor(L*0.3)); d=U.rnd(lo/2,Math.floor(L*0.2))|0;
          return prob(n[0]+' tiene '+N(x)+' '+ob[0]+'. '+n[1]+' tiene '+N(d)+' más que '+n[0]+'. ¿'+c+' '+ob[0]+' tienen entre los dos?',2*x+d,ob[0],
            {max:x+d,rows:[{n:n[0],segs:[{v:x,l:N(x)}]},{n:n[1],segs:[{v:x,l:N(x)},{v:d,l:N(d)}]}],der:[{r:0,l:'Total: ?'}]},
            [{txt:'<b>Paso 1:</b> lo que tiene '+n[1]+'.',op:'+',a:x,b:d},{txt:'<b>Paso 2:</b> junto a los dos.',op:'+',a:x+d,b:x}]);}
        if(v===1){k=U.rnd(kLo,kHi); m=U.rnd(2,8); e=U.rnd(Math.max(1,Math.floor(k/5)),k); var ct=U.pick(CONT);
          for(i=0;i<m;i++) segs.push({v:k,l:i===0||m<=4?N(k):''}); segs.push({v:e,l:N(e),c:'#f7b6c8'});
          return prob('Hay '+m+' '+ct[1]+' con '+N(k)+' '+ob[0]+(ct[0]==='paquete'?' cada uno y ':' cada una y ')+N(e)+' '+ob[0]+' '+(ob[1]==='f'?'sueltas':'sueltos')+'. ¿'+c+' '+ob[0]+' hay en total?',k*m+e,ob[0],
            {max:k*m+e,rows:[{n:'',segs:segs}],llaves:[{r:0,a:0,b:k*m+e,l:'?',pos:'b'}]},
            [{txt:'<b>Paso 1:</b> lo que hay en '+m+' '+ct[1]+'.',op:'x',a:k,b:m},{txt:'<b>Paso 2:</b> agrego lo que está suelto.',op:'+',a:k*m,b:e}]);}
        if(v===2){var a=U.rnd(lo,Math.floor(L*0.4)),b=U.rnd(lo,Math.floor(L*0.3)),q=U.rnd(lo,Math.floor(L*0.25)); x=a+b+q;
          return prob(n[0]+' tenía '+N(x)+' '+ob[0]+'. Regaló '+N(a)+' a '+n[1]+' y '+N(b)+' a su hermano. ¿'+c+' le quedan?',q,ob[0],
            {max:x,rows:[{n:'',segs:[{v:a,l:N(a)},{v:b,l:N(b)},{v:q,l:'?'}]}],llaves:[{r:0,a:0,b:x,l:N(x),pos:'b'}]},
            [{txt:'<b>Paso 1:</b> todo lo que regaló.',op:'+',a:a,b:b},{txt:'<b>Paso 2:</b> se lo quito al total.',op:'-',a:x,b:a+b}]);}
        m=U.rnd(2,6); k=U.rnd(kLo,Math.min(kHi,Math.floor(L/m))); if(k<2) k=2; var t=k*m; x=U.rnd(1,t-1);
        for(i=0;i<m;i++) segs.push({v:k,l:i===0?'?':''});
        return prob(n[0]+' junta '+N(x)+' '+ob[0]+' con '+N(t-x)+' de '+n[1]+' y '+(ob[1]==='f'?'las':'los')+' reparten en partes iguales en '+m+' bolsas. ¿'+c+' van en cada bolsa?',k,ob[0],
          {max:t,rows:[{n:'Junta',segs:[{v:x,l:N(x)},{v:t-x,l:N(t-x)}]},{n:'Reparte',segs:segs}]},
          [{txt:'<b>Paso 1:</b> junto todo.',op:'+',a:x,b:t-x},{txt:'<b>Paso 2:</b> reparto.',op:'/',a:t,b:m}]);},
      din:function(){
        var n=U.pick(NOMBRES),v=U.rnd(0,3),S=function(c){return 'S/ '+U.money(c);},p=function(a,b){return U.rnd(a*2,b*2)*50;},a,b,t,k,i,segs=[];
        if(v===0){a=p(3,20); b=p(2,15); t=[2000,5000,10000].filter(function(z){return z>a+b+50;})[0];
          return plata(n+' compra un cuento de '+S(a)+' y un lapicero de '+S(b)+'. Paga con '+S(t)+'. ¿Cuánto recibe de vuelto?',t-a-b,
            {max:t,rows:[{n:'',segs:[{v:a,l:U.money(a)},{v:b,l:U.money(b)},{v:t-a-b,l:'?'}]}],llaves:[{r:0,a:0,b:t,l:S(t),pos:'b'}]},
            [{txt:'<b>Paso 1:</b> lo que gasta.',op:'+'},{txt:'<b>Paso 2:</b> el vuelto.',op:'-'}].map(function(e,z){return Object.assign(z?T.din('-',t,a+b):T.din('+',a,b),{txt:e.txt});}));}
        if(v===1){a=p(3,18); k=U.rnd(2,6); for(i=0;i<k;i++) segs.push({v:a,l:i===0||k<=4?U.money(a):''});
          return plata('Una entrada al zoológico cuesta '+S(a)+'. ¿Cuánto cuestan '+k+' entradas?',a*k,{max:a*k,rows:[{n:'',segs:segs}],llaves:[{r:0,a:0,b:a*k,l:'?',pos:'b'}]},[T.din('x',a,k)]);}
        if(v===2){a=U.rnd(3,15); k=U.rnd(3,9);
          return prob(n+' ahorra S/ '+a+' cada semana. ¿En cuántas semanas junta S/ '+a*k+'?',k,'semanas',null,[{op:'/',a:a*k,b:a}]);}
        a=p(20,60); b=p(3,15);
        return plata('Una pelota cuesta '+S(a)+'. '+n+' tiene '+S(a-b)+'. ¿Cuánto le falta para comprarla?',b,
          {max:a,rows:[{n:'Cuesta',segs:[{v:a,l:U.money(a)}]},{n:'Tiene',segs:[{v:a-b,l:U.money(a-b)},{v:b,l:'?',d:true}]}]},[T.din('-',a,a-b)]);},
      med:function(){
        var v=U.rnd(0,3),a,b,k,i,segs=[];
        if(v===0){a=U.rnd(2,6); b=U.rnd(1,(a-1)*20-1)*5+100; if(b%100===0) b+=5;
          return prob('De una soga de '+a+' m cortan un pedazo de '+Math.floor(b/100)+' m '+b%100+' cm. ¿Cuántos centímetros quedan?',a*100-b,'cm',
            {max:a*100,rows:[{n:'',segs:[{v:b,l:b+' cm'},{v:a*100-b,l:'?'}]}],llaves:[{r:0,a:0,b:a*100,l:a+' m = '+a*100+' cm',pos:'b'}]},
            [{txt:'<b>Paso 1:</b> paso todo a centímetros: '+a+' m = '+a*100+' cm y '+Math.floor(b/100)+' m '+b%100+' cm = '+b+' cm.'},{txt:'<b>Paso 2:</b> resto.',op:'-',a:a*100,b:b}]);}
        if(v===1){a=U.pick([250,350,500,600,750]); k=U.rnd(2,8); for(i=0;i<k;i++) segs.push({v:a,l:i===0?a:''});
          return prob('Una botella tiene '+a+' ml de jugo. ¿Cuántos mililitros hay en '+k+' botellas?',a*k,'ml',{max:a*k,rows:[{n:'',segs:segs}],llaves:[{r:0,a:0,b:a*k,l:'?',pos:'b'}]},[{op:'x',a:a,b:k}]);}
        if(v===2){a=U.rnd(21,69)*50; b=U.rnd(21,59)*50; if(a%1000===0) a+=50; if(b%1000===0) b+=50;
          return prob('Una sandía pesa '+Math.floor(a/1000)+' kg '+a%1000+' g y un melón pesa '+Math.floor(b/1000)+' kg '+b%1000+' g. ¿Cuántos gramos pesan juntos?',a+b,'g',
            {max:a+b,rows:[{n:'',segs:[{v:a,l:N(a)},{v:b,l:N(b)}]}],llaves:[{r:0,a:0,b:a+b,l:'?',pos:'b'}]},
            [{txt:'<b>Paso 1:</b> 1 kg = 1 000 g, así que son '+N(a)+' g y '+N(b)+' g.'},{txt:'<b>Paso 2:</b> sumo.',op:'+',a:a,b:b}]);}
        k=U.rnd(2,9); a=U.rnd(4,25)*5;
        return prob('Una cinta de '+N(a*k)+' cm se corta en '+k+' pedazos iguales. ¿Cuántos centímetros mide cada pedazo?',a,'cm',null,[{op:'/',a:a*k,b:k}]);},
      tie:function(){
        var v=U.rnd(0,2),n=U.pick(NOMBRES),h=U.rnd(1,9),m=U.rnd(0,11)*5,k=U.rnd(5,32)*5,t=h*60+m+k,HM=function(z){return Math.floor(z/60)+':'+U.pad2(z%60);},
          dur=function(z){var a=Math.floor(z/60),b=z%60; return (a?a+' h':'')+(a&&b?' ':'')+(b?b+' min':'');},
          fh=function(z){return [U.num(Math.floor(z/60)),U.num(z%60,{rs:U.pad2(z%60)})];},hp=[' ',F(0),' : ',F(1)],
          sig=(h+1)*60, tr;
        if(t<=sig) tr='De '+HM(h*60+m)+' avanzo '+dur(k)+' → <b>'+HM(t)+'</b>.';
        else tr='De '+HM(h*60+m)+' a '+HM(sig)+' hay '+dur(sig-h*60-m)+'. De '+HM(sig)+' a '+HM(t)+' hay '+dur(t-sig)+'. En total: <b>'+dur(k)+'</b>.';
        if(v===0) return prob2('Una película empieza a las '+HM(h*60+m)+' y dura '+dur(k)+'. ¿A qué hora termina?',hp,fh(t),null,[{txt:tr}],HM(t));
        if(v===1) return prob2(n+' termina su tarea a las '+HM(t)+'. Le tomó '+dur(k)+'. ¿A qué hora empezó?',hp,fh(h*60+m),null,[{txt:'Voy hacia atrás. '+tr}],HM(h*60+m));
        return prob2('Un bus sale a las '+HM(h*60+m)+' y llega a las '+HM(t)+'. ¿Cuánto dura el viaje?',[' ',F(0),' h ',F(1),' min'],[U.num(Math.floor(k/60)),U.num(k%60)],null,[{txt:tr}],Math.floor(k/60)+' h '+k%60+' min');}
    });
    return bloques(U.genN(15,gen),15);
  }});

/* ===================== 3° B ===================== */

/* Cap. 7 — La hora */
add({id:'hora',g:'3B',cap:'Cap. 7',e:'🕒',n:'La hora',s:'hora',title:'La hora',
  bar:'Mira el reloj y responde:',
  medal:{e:'⏰',n:'Relojero'},
  hint:'La aguja corta (roja) marca la hora; la larga (azul), los minutos. 1 h = 60 min.',
  opts:[
    multiOpt('tipos','Ejercicios',[['leer','Leer el reloj'],['despues','¿Qué hora será?'],['paso','Tiempo transcurrido'],['conv','Horas ↔ minutos']]),
    {k:'prec',type:'sel',l:'Minutos',ch:[[5,'De 5 en 5'],[1,'De 1 en 1']],def:5}
  ],
  label:function(){return 'La hora';},
  gen:function(o){
    function mm(){return o.prec===5?U.rnd(0,11)*5:U.rnd(0,59);}
    function HM(h,m){return [U.num(h),U.num(m,{rs:U.pad2(m)})];}
    var gen=porTipo(o,{
      leer:function(){var h=U.rnd(1,12),m=mm();
        return U.item('hora',['Son las ',F(0),' : ',F(1)],HM(h,m),{vis:D.reloj(h,m),card:true,cw:170,sol:h+':'+U.pad2(m)});},
      despues:function(){var h=U.rnd(1,12),m=U.rnd(0,11)*5,k=U.rnd(2,18)*5,t=m+k,h2=((h-1+Math.floor(t/60))%12)+1,m2=t%60;
        return U.item('hora',['¿Qué hora será dentro de '+k+' minutos? ',F(0),' : ',F(1)],HM(h2,m2),{vis:D.reloj(h,m),card:true,cw:200,sol:h2+':'+U.pad2(m2)});},
      paso:function(){var h=U.rnd(7,10),m=U.rnd(0,11)*5,k=U.rnd(4,30)*5,t=h*60+m+k,dur=k;
        return U.item('hora',['Sale a las '+h+':'+U.pad2(m)+' y llega a las '+Math.floor(t/60)+':'+U.pad2(t%60)+'. ¿Cuánto tardó? ',F(0),' h ',F(1),' min'],
          [U.num(Math.floor(dur/60)),U.num(dur%60)],{card:true,cw:240,sol:Math.floor(dur/60)+' h '+dur%60+' min'});},
      conv:function(){var h=U.rnd(1,4),m=U.rnd(1,11)*5;
        if(Math.random()<0.5) return U.item('hora',[h+' h '+m+' min = ',F(0),' min'],[U.num(h*60+m)]);
        return U.item('hora',[(h*60+m)+' min = ',F(0),' h ',F(1),' min'],[U.num(h),U.num(m)],{sol:h+' h '+m+' min'});}
    });
    return bloques(U.genN(45,gen),45);
  }});

/* Cap. 8 — Fracciones */
function frField(n,d){return [U.num(n),U.num(d)];}
add({id:'fracciones',g:'3B',cap:'Cap. 8',e:'🍕',n:'Fracciones',s:'frac',title:'Fracciones',
  bar:'Observa y completa:',
  medal:{e:'🍕',n:'Rey de las fracciones'},
  hint:'Arriba va cuántas partes tomas; abajo, en cuántas partes iguales está dividido el entero.',
  opts:[
    multiOpt('tipos','Ejercicios',[['pintada','¿Qué parte está pintada?'],['equiv','Equivalentes'],['comparar','Comparar'],['simple','Forma más simple'],['sumar','Sumar y restar']]),
    {k:'maxd',type:'sel',l:'Denominador',ch:[[6,'Hasta 6'],[10,'Hasta 10'],[12,'Hasta 12']],def:12}
  ],
  label:function(){return 'Fracciones';},
  gen:function(o){
    var M=o.maxd;
    var gen=porTipo(o,{
      pintada:function(){var d=U.rnd(2,M),n=U.rnd(1,d-1),formas=['circ','barra'];
        if(d%2===0&&d>=4) formas.push('rejilla');
        return U.item('frac',['Parte pintada: ',{fr:[F(0),F(1)]}],frField(n,d),{vis:D.fraccion(n,d,U.pick(formas)),card:true,cw:190,fq:true,sol:n+'/'+d});},
      equiv:function(){var b=U.rnd(2,Math.min(6,M)),a=U.rnd(1,b-1),g=U.gcd(a,b);a/=g;b/=g;var k=U.rnd(2,Math.max(2,Math.floor(M/b)));
        if(Math.random()<0.5) return U.item('frac',[U.fr(a,b),' = ',{fr:[F(0),b*k]}],[U.num(a*k)],{sol:(a*k)+'/'+(b*k)});
        return U.item('frac',[U.fr(a,b),' = ',{fr:[a*k,F(0)]}],[U.num(b*k)],{sol:(a*k)+'/'+(b*k)});},
      comparar:function(){var t=U.rnd(0,2),n1,d1,n2,d2;
        if(t===0){d1=d2=U.rnd(3,M);n1=U.rnd(1,d1-1);do{n2=U.rnd(1,d1-1);}while(n2===n1&&d1>2);}
        else if(t===1){n1=n2=U.rnd(1,3);d1=U.rnd(n1+1,M);do{d2=U.rnd(n1+1,M);}while(d2===d1);}
        else{d1=U.rnd(2,Math.floor(M/2));n1=U.rnd(1,d1-1);var k=U.rnd(2,Math.floor(M/d1));n2=n1*k;d2=d1*k;}
        var v=n1*d2-n2*d1, r=v<0?'<':(v>0?'>':'=');
        return U.item('frac',[U.fr(n1,d1),' ',F(0),' ',U.fr(n2,d2)],[U.ch(r,['<','>','='])]);},
      simple:function(){var b=U.rnd(2,6),a=U.rnd(1,b-1),g=U.gcd(a,b);a/=g;b/=g;var k=U.rnd(2,Math.max(2,Math.floor(M/b)));
        return U.item('frac',['Más simple: ',U.fr(a*k,b*k),' = ',{fr:[F(0),F(1)]}],frField(a,b),{sol:a+'/'+b});},
      sumar:function(){var d=U.rnd(3,M),a,b;
        if(Math.random()<0.5){a=U.rnd(1,d-2);b=U.rnd(1,d-1-a);return U.item('frac',[U.fr(a,d),' + ',U.fr(b,d),' = ',{fr:[F(0),F(1)]}],frField(a+b,d),{fq:true,sol:(a+b)+'/'+d});}
        a=U.rnd(2,d-1);b=U.rnd(1,a-1);return U.item('frac',[U.fr(a,d),' − ',U.fr(b,d),' = ',{fr:[F(0),F(1)]}],frField(a-b,d),{fq:true,sol:(a-b)+'/'+d});}
    });
    return bloques(U.genN(45,gen),45);
  }});

/* Cap. 9 — Ángulos */
var FIG=[
  {n:'rectángulo',p:[[0,10],[115,10],[115,80],[0,80]],r:4},
  {n:'cuadrado',p:[[20,5],[100,5],[100,85],[20,85]],r:4},
  {n:'triángulo rectángulo',p:[[10,85],[10,8],[110,85]],r:1},
  {n:'trapecio rectángulo',p:[[5,10],[70,10],[115,85],[5,85]],r:2},
  {n:'romboide',p:[[35,12],[118,12],[85,85],[2,85]],r:0},
  {n:'triángulo',p:[[60,5],[118,88],[2,88]],r:0},
  {n:'casita',p:[[10,90],[10,40],[60,4],[110,40],[110,90]],r:2}
];
add({id:'angulos',g:'3B',cap:'Cap. 9',e:'📐',n:'Ángulos',s:'ang',title:'Ángulos',
  bar:'Observa y responde:',
  medal:{e:'📐',n:'Cazador de ángulos'},
  hint:'Un ángulo recto es como la esquina de una hoja. Compáralo con la esquina de tu cuaderno.',
  opts:[multiOpt('tipos','Ejercicios',[['tipo','Recto, menor o mayor'],['rectos','Contar ángulos rectos'],['contar','Contar ángulos']])],
  label:function(){return 'Ángulos';},
  gen:function(o){
    var gen=porTipo(o,{
      tipo:function(){var t=U.rnd(0,2),a=t===0?90:(t===1?U.rnd(25,75):U.rnd(105,160)),r=['Recto','Menor que recto','Mayor que recto'][t];
        return U.item('ang',[F(0)],[U.ch(r,['Recto','Menor que recto','Mayor que recto'])],{vis:D.angulo(a,U.rnd(0,359)),card:true,cw:180});},
      rectos:function(){var f=U.pick(FIG);
        return U.item('ang',['Ángulos rectos:'],[U.num(f.r)],{vis:D.poligono(f.p),card:true,cw:170});},
      contar:function(){var n=U.rnd(3,8);
        return U.item('ang',['¿Cuántos ángulos tiene?'],[U.num(n)],{vis:D.regular(n,U.rnd(0,90)*Math.PI/180),card:true,cw:170});}
    });
    return bloques(U.genN(45,gen),45);
  }});

/* Cap. 10 — Perpendiculares y paralelas */
var FIGPAR=[
  {p:[[0,10],[115,10],[115,80],[0,80]],r:2},
  {p:[[20,5],[100,5],[100,85],[20,85]],r:2},
  {p:[[5,10],[70,10],[115,85],[5,85]],r:1},
  {p:[[35,12],[118,12],[85,85],[2,85]],r:2},
  {p:[[60,5],[118,88],[2,88]],r:0},
  {p:[[30,8],[90,8],[118,85],[2,85]],r:1}
];
add({id:'lineas',g:'3B',cap:'Cap. 10',e:'📏',n:'Paralelas y perpendiculares',s:'lin',title:'Líneas perpendiculares y paralelas',
  bar:'Observa y responde:',
  medal:{e:'🛤️',n:'Ingeniero de vías'},
  hint:'Paralelas: nunca se juntan (como los rieles del tren). Perpendiculares: se cruzan formando un ángulo recto.',
  opts:[multiOpt('tipos','Ejercicios',[['lineas','¿Paralelas o perpendiculares?'],['pares','Lados paralelos de una figura']])],
  label:function(){return 'Paralelas y perpendiculares';},
  gen:function(o){
    var gen=porTipo(o,{
      lineas:function(){var t=U.pick(['par','perp','nin']),r={par:'Paralelas',perp:'Perpendiculares',nin:'Ninguna'}[t];
        return U.item('lin',[F(0)],[U.ch(r,['Paralelas','Perpendiculares','Ninguna'])],{vis:D.lineas(t),card:true,cw:180});},
      pares:function(){var f=U.pick(FIGPAR);
        return U.item('lin',['Pares de lados paralelos:'],[U.num(f.r)],{vis:D.poligono(f.p),card:true,cw:180});}
    });
    return bloques(U.genN(45,gen),45);
  }});

/* Cap. 11 — Perímetro y área */
add({id:'perimetro',g:'3B',cap:'Cap. 11',e:'⬛',n:'Perímetro y área',s:'per',title:'Perímetro y área',
  bar:'Cada cuadradito mide 1 cm de lado (1 cm²). Completa:',
  medal:{e:'🏗️',n:'Constructor'},
  hint:'Perímetro: suma de todos los lados. Área: cuántos cuadraditos caben dentro.',
  opts:[
    multiOpt('tipos','Ejercicios',[['area','Área en cuadrícula'],['per','Perímetro en cuadrícula'],['rect','Rectángulos con medidas'],['inv','Encontrar un lado']]),
    {k:'L',type:'check',l:'Incluir figuras en L',def:true}
  ],
  label:function(){return 'Perímetro y área';},
  gen:function(o){
    function fig(){var W=U.rnd(2,7),H=U.rnd(2,5),cut=null;
      if(o.L&&W>=3&&H>=3&&Math.random()<0.45) cut={a:U.rnd(1,W-2),b:U.rnd(1,H-2)};
      return {W:W,H:H,cut:cut,area:W*H-(cut?cut.a*cut.b:0),per:2*(W+H)};}
    var gen=porTipo(o,{
      area:function(){var f=fig(); return U.item('per',['Área = ',F(0),' cm²'],[U.num(f.area)],{vis:D.cuadricula(f.W,f.H,f.cut),card:true,cw:180});},
      per:function(){var f=fig(); return U.item('per',['Perímetro = ',F(0),' cm'],[U.num(f.per)],{vis:D.cuadricula(f.W,f.H,f.cut),card:true,cw:180});},
      rect:function(){var l=U.rnd(3,12),a=Math.random()<0.25?l:U.rnd(2,9),area=Math.random()<0.5;
        return U.item('per',[area?'Área = ':'Perímetro = ',F(0),area?' cm²':' cm'],[U.num(area?l*a:2*(l+a))],{vis:D.rectMed(l,a,'cm'),card:true,cw:190});},
      inv:function(){var l=U.rnd(3,12),a=U.rnd(2,9);
        if(Math.random()<0.5) return U.item('per',['Un rectángulo tiene '+l*a+' cm² de área y '+l+' cm de largo. Ancho = ',F(0),' cm'],[U.num(a)],{card:true,cw:240});
        return U.item('per',['Un rectángulo tiene '+2*(l+a)+' cm de perímetro y '+l+' cm de largo. Ancho = ',F(0),' cm'],[U.num(a)],{card:true,cw:240});}
    });
    return bloques(U.genN(45,gen),45);
  }});

/* Cap. 12 — Gráfico de barras: 5 gráficos, 9 preguntas cada uno */
var GRAF=[
  {t:'Fruta favorita de 3° A',c:['Mango','Plátano','Fresa','Uva','Papaya','Piña'],
   q:{val:'¿Cuántos niños eligieron {a}?',mas:'¿Cuántos niños más eligieron {a} que {b}?',jun:'¿Cuántos niños eligieron {a} o {b}?',tot:'¿Cuántos niños votaron en total?',max:'¿Qué fruta eligieron más niños?',min:'¿Qué fruta eligieron menos niños?'}},
  {t:'Deporte favorito',c:['Fútbol','Vóley','Natación','Básquet','Ciclismo'],
   q:{val:'¿Cuántos niños prefieren {a}?',mas:'¿Cuántos niños más prefieren {a} que {b}?',jun:'¿Cuántos niños prefieren {a} o {b}?',tot:'¿Cuántos niños respondieron en total?',max:'¿Qué deporte es el más elegido?',min:'¿Qué deporte es el menos elegido?'}},
  {t:'Libros leídos este mes',c:['Ana','Luis','Rosa','Diego','Sofía','Mateo'],
   q:{val:'¿Cuántos libros leyó {a}?',mas:'¿Cuántos libros más leyó {a} que {b}?',jun:'¿Cuántos libros leyeron {a} y {b} juntos?',tot:'¿Cuántos libros leyeron en total?',max:'¿Quién leyó más libros?',min:'¿Quién leyó menos libros?'}},
  {t:'Animales vistos en el zoológico',c:['Monos','Loros','Llamas','Osos','Pumas'],
   q:{val:'¿Cuántos {a} vieron?',mas:'¿Cuántos {a} más que {b} vieron?',jun:'¿Cuántos {a} y {b} vieron en total?',tot:'¿Cuántos animales vieron en total?',max:'¿Qué animal vieron más?',min:'¿Qué animal vieron menos?'}},
  {t:'Helados vendidos por sabor',c:['Lúcuma','Chocolate','Fresa','Vainilla','Coco'],
   q:{val:'¿Cuántos helados de {a} se vendieron?',mas:'¿Cuántos helados más de {a} que de {b} se vendieron?',jun:'¿Cuántos helados de {a} y de {b} se vendieron?',tot:'¿Cuántos helados se vendieron en total?',max:'¿Qué sabor se vendió más?',min:'¿Qué sabor se vendió menos?'}},
  {t:'Color favorito',c:['Rojo','Azul','Verde','Amarillo','Morado'],
   q:{val:'¿Cuántos niños eligieron el {a}?',mas:'¿Cuántos niños más eligieron el {a} que el {b}?',jun:'¿Cuántos niños eligieron el {a} o el {b}?',tot:'¿Cuántos niños votaron en total?',max:'¿Qué color eligieron más niños?',min:'¿Qué color eligieron menos niños?'}}
];
function grafBloque(paso){
  var G=U.pick(GRAF), n=U.rnd(4,5), cats=U.shuffle(G.c.slice()).slice(0,n);
  var vals=U.shuffle(Array.apply(null,{length:9}).map(function(_,i){return (i+1)*paso;})).slice(0,n);
  var lc=function(s){return G.t.indexOf('Animales')===0||G.t.indexOf('Color')===0?s.toLowerCase():s;};
  function Q(tpl,a,b){return tpl.replace('{a}',lc(a)).replace('{b}',b!=null?lc(b):'');}
  var cand=[], i, j;
  var imax=vals.indexOf(Math.max.apply(null,vals)), imin=vals.indexOf(Math.min.apply(null,vals));
  cand.push({p:[G.q.max+' '],f:[U.ch(cats[imax],cats)]});
  cand.push({p:[G.q.min+' '],f:[U.ch(cats[imin],cats)]});
  cand.push({p:[G.q.tot+' '],f:[U.num(vals.reduce(function(s,v){return s+v;},0))]});
  var vq=[], mq=[], jq=[];
  for(i=0;i<n;i++) vq.push({p:[Q(G.q.val,cats[i])+' '],f:[U.num(vals[i])]});
  for(i=0;i<n;i++) for(j=0;j<n;j++){
    if(vals[i]>vals[j]) mq.push({p:[Q(G.q.mas,cats[i],cats[j])+' '],f:[U.num(vals[i]-vals[j])]});
    if(i<j) jq.push({p:[Q(G.q.jun,cats[i],cats[j])+' '],f:[U.num(vals[i]+vals[j])]});
  }
  U.shuffle(vq); U.shuffle(mq); U.shuffle(jq);
  var sel=cand.concat(vq.slice(0,3),mq.slice(0,2),jq.slice(0,1));
  var items=U.shuffle(sel).map(function(x){x.p.push(F(0)); return U.item('graf',x.p,x.f,{card:true,cw:250});});
  return {vis:D.barras(G.t,cats,vals,paso),items:items,t:G.t};
}
T.grafBloque=grafBloque;
add({id:'graficos',g:'3B',cap:'Cap. 12',e:'📊',n:'Gráfico de barras',s:'graf',title:'Gráfico de barras',
  bar:'Lee cada gráfico y responde sus preguntas:',
  medal:{e:'📈',n:'Lector de gráficos'},
  hint:'Mira hasta dónde llega cada barra y léelo en la escala de la izquierda.',
  opts:[{k:'paso',type:'sel',l:'Escala',ch:[[0,'Mezcla'],[1,'De 1 en 1'],[2,'De 2 en 2'],[5,'De 5 en 5'],[10,'De 10 en 10']],def:0}],
  label:function(){return 'Gráfico de barras';},
  gen:function(o){
    var items=[], bl=[], usados={};
    for(var b=0;b<5;b++){
      var g, t=0;
      do{ g=grafBloque(o.paso||U.pick([1,2,5,10])); t++; }while(usados[g.t]&&t<10);
      usados[g.t]=1; items=items.concat(g.items); bl.push({t:null,vis:g.vis,n:9});
    }
    return {items:items,bl:bl};
  }});

/* ===================== repasos ===================== */
function sumres(){return T.opItem(U.pick(['+','-']),4,U.pick([3,4]));}
function multdiv(){return Math.random()<0.5?T.opItem('x',U.pick([2,3]),1):T.opItem('/',U.pick([2,3]),1);}
var EXTRA={
  sumres:{n:'Suma y resta hasta 10 000',gen:function(){return {items:U.genN(9,sumres)};}},
  multdiv:{n:'Multiplicación y división',gen:function(){return {items:U.genN(9,multdiv)};}}
};
function defaults(t){var o={}; (t.opts||[]).forEach(function(s){o[s.k]=s.def;}); return o;}
T.defaults=defaults;
function repaso(id,g,cap,pool){
  add({id:id,g:g,cap:cap,e:'🔁',n:'Repaso '+g,s:null,title:'Repaso '+g,repaso:true,
    medal:{e:g==='3A'?'🎒':'🎓',n:'Repaso '+g+' superado'},
    hint:'Cinco temas distintos del libro, 9 ejercicios de cada uno.',
    opts:[multiOpt('temas','Temas',pool.map(function(id){return [id,(T.byId[id]||EXTRA[id]).n];}))],
    label:function(){return 'Repaso '+g;},
    gen:function(o, topt){
      var lista=U.shuffle(o.temas.slice()), items=[], bl=[];
      while(lista.length<5) lista=lista.concat(U.shuffle(o.temas.slice()));
      lista.slice(0,5).forEach(function(tid){
        if(tid==='graficos'){var gb=grafBloque(U.pick([1,2,5,10])); items=items.concat(gb.items); bl.push({t:'Gráfico de barras',vis:gb.vis,n:9}); return;}
        var t=T.byId[tid]||EXTRA[tid], oo=T.byId[tid]?(topt&&topt[tid])||defaults(t):{};
        var res=t.gen(oo), its=U.shuffle(res.items.slice()).slice(0,9);
        items=items.concat(its); bl.push({t:t.title||t.n,vis:null,n:9});
      });
      return {items:items,bl:bl};
    }});
}
repaso('repaso3A','3A','Repaso',['posicional','sumres','tablas','multdiv','resto','escondido','dinero','medidas']);
repaso('repaso3B','3B','Repaso',['hora','fracciones','angulos','lineas','perimetro','graficos']);

T.EXTRA=EXTRA;
T.add=add; T.bloques=bloques; T.porTipo=porTipo; T.multiOpt=multiOpt; T.txt={NOMBRES:NOMBRES,OBJ:OBJ,CONT:CONT,nm2:nm2};
window.TEMAS=T;
})();
