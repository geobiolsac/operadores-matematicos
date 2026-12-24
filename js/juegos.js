/* Juegos de 3° A: series de operaciones, emparejar y ordenar.
   Campos nuevos: 'em' (une cada ficha de la izquierda con su pareja) y 'or' (pone las fichas en orden).
   Las fichas se guardan como datos y se dibujan al pintar: 'texto', ['fr',n,d], ['dib',n,d,forma] o ['rel',h,m]. */
(function(){
'use strict';
var U=window.U, D=window.D, T=window.TEMAS, W=window.TALLER, S=window.SOL, J={};
var N=U.fmtN, SG={'+':'+','-':'−','x':'×','/':'÷'};
function F(i){return {f:i};}
function el(tag,cls,txt){var e=document.createElement(tag); if(cls)e.className=cls; if(txt!=null)e.textContent=txt; return e;}
function hace(op,a,b){return op==='+'?a+b:op==='-'?a-b:op==='x'?a*b:a/b;}

/* ===================== fichas ===================== */
J.html=function(x){
  if(typeof x==='string') return '<span>'+x+'</span>';
  if(x[0]==='fr') return U.fr(x[1],x[2]).h;
  return x[0]==='dib'?D.fraccion(x[1],x[2],x[3]):D.reloj(x[1],x[2]);
};
J.nom=function(x){
  if(typeof x==='string') return x;
  return x[0]==='fr'?x[1]+'/'+x[2]:x[0]==='dib'?'dibujo con '+x[1]+' de '+x[2]+' partes pintadas':'reloj';
};
/* respuesta: una posición por lugar, '2,0,_,1'; '' si no hay nada puesto */
function lee(f,n){return f.ans?f.ans.split(',').map(function(x){return x==='_'?-1:+x;}):Array.apply(null,{length:n}).map(function(){return -1;});}
function escribe(v){return v.some(function(x){return x>=0;})?v.map(function(x){return x<0?'_':x;}).join(','):'';}
function completa(f){return f.ans!==''&&f.ans.indexOf('_')<0;}
J.malas=function(f){var ok=f.ok.split(','), m=[]; (f.ans?f.ans.split(','):[]).forEach(function(x,i){if(x!=='_'&&x!==ok[i]) m.push(i);}); return m;};
function tipo(build){return {build:build,right:function(f){return f.ans===f.ok;},full:function(f,exam){return completa(f)&&(!!f.sent||exam);}};}
/* botones de abajo: comprobar (solo en práctica) y empezar de nuevo */
function pie(f,api,n,cambia,ayuda){
  var r=el('div','matb');
  if(api.practice()){
    var ok=el('button','btn good','✔ Comprobar'); ok.type='button'; ok.disabled=!completa(f)||!!f.sent;
    ok.addEventListener('click',function(){f.sent=true; f.mal=J.malas(f); api.send();}); r.appendChild(ok);
  }
  var v=el('button','btn','↺ Vaciar'); v.type='button'; v.disabled=!f.ans; v.addEventListener('click',function(){cambia(lee({ans:''},n));}); r.appendChild(v);
  r.appendChild(el('span','small',f.mal&&f.mal.length?'Corrige lo que está en rojo.':ayuda));
  return r;
}

/* ===================== emparejar ===================== */
var COL=['#2a7de1','#e08a00','#8e44ad','#00897b','#c2185b','#6d4c41'];
function buildEm(f,api){
  var n=f.l.length, box=el('div','wdg em'), sel=null; /* sel: ['l'|'r', posición] */
  function cambia(v){f.sent=false; api.set(escribe(v)); pinta();}
  function une(i,j){var v=lee(f,n), k=v.indexOf(j); if(k>=0){v[k]=-1; f.mal=f.mal.filter(function(x){return x!==k;});} v[i]=j; f.mal=f.mal.filter(function(x){return x!==i;}); sel=null; cambia(v);}
  function suelta(i){var v=lee(f,n); v[i]=-1; f.mal=f.mal.filter(function(x){return x!==i;}); sel=null; cambia(v);}
  function toca(lado,k){
    if(sel&&sel[0]!==lado){une(lado==='l'?k:sel[1],lado==='l'?sel[1]:k); return;}
    if(sel&&sel[1]===k){var i=lado==='l'?k:lee(f,n).indexOf(k); if(i>=0&&lee(f,n)[i]>=0) suelta(i); else{sel=null; pinta();} return;}
    sel=[lado,k]; pinta();
  }
  function pinta(){
    if(!Array.isArray(f.mal)) f.mal=[];
    var v=lee(f,n), ok=f.ok.split(',').map(Number), lock=api.locked(), done=api.done(), g=el('div','emg'), s='';
    if(lock) sel=null;
    function linea(i,j,c,w,x){s+='<line x1="0" y1="'+(i*10+5)+'" x2="100" y2="'+(j*10+5)+'" stroke="'+c+'" stroke-width="'+w+'"'+(x||'')+' vector-effect="non-scaling-stroke" stroke-linecap="round"/>';}
    v.forEach(function(j,i){
      var mal=done?j!==ok[i]:f.mal.indexOf(i)>=0;
      if(j>=0) linea(i,j,mal?'#d1322f':COL[i],4,mal?' stroke-dasharray="7 6"':'');
      if(done&&mal) linea(i,ok[i],'#168a41',4);
    });
    function ficha(lado,k){
      var i=lado==='l'?k:v.indexOf(k), j=lado==='l'?v[k]:k, puesta=i>=0&&j>=0, b=el('button','emf '+lado), mal=puesta&&(done?j!==ok[i]:f.mal.indexOf(i)>=0);
      b.type='button'; b.disabled=lock; b.dataset.l=lado; b.dataset.k=k; b.innerHTML=J.html(f[lado][k]);
      if(lado==='r') b.insertBefore(el('i',null,'ABCDEF'.charAt(k)),b.firstChild);
      if(sel&&sel[0]===lado&&sel[1]===k) b.classList.add('sel');
      if(puesta){b.classList.add('une'); b.style.setProperty('--p',mal?'#d1322f':COL[i]);}
      b.setAttribute('aria-label',(lado==='r'?'ABCDEF'.charAt(k)+': ':'')+J.nom(f[lado][k])+(puesta?', unida con '+J.nom(f[lado==='l'?'r':'l'][lado==='l'?j:i]):''));
      b.addEventListener('click',function(){toca(lado,k);});
      W.arrastrable(b,function(t){
        var z=t&&t.closest&&t.closest('.emf'); if(!z||!box.contains(z)||z.dataset.l===lado) return;
        une(lado==='l'?k:+z.dataset.k,lado==='l'?+z.dataset.k:k);
      },function(){return !api.locked();});
      b.style.gridRow=k+1; g.appendChild(b);
    }
    for(var k=0;k<n;k++){ficha('l',k); ficha('r',k);}
    var ln=el('div','eml'); ln.style.gridRow='1 / '+(n+1); ln.innerHTML='<svg viewBox="0 0 100 '+n*10+'" preserveAspectRatio="none" aria-hidden="true">'+s+'</svg>'; g.appendChild(ln);
    box.textContent=''; box.appendChild(g);
    if(!lock) box.appendChild(pie(f,api,n,function(v){f.mal=[]; sel=null; cambia(v);},sel?'Ahora toca su pareja.':'Arrastra una ficha hasta su pareja, o toca una y luego la otra.'));
  }
  box._paint=pinta; pinta();
  return box;
}
W.t.em=tipo(buildEm);
/* pares [izquierda, derecha] -> campo; la columna derecha va mezclada */
J.campoEm=function(ps){
  var n=ps.length, o=ps.map(function(_,i){return i;});
  do U.shuffle(o); while(o.every(function(x,i){return x===i;}));
  var ok=ps.map(function(_,i){return o.indexOf(i);}).join(',');
  return {t:'em',l:ps.map(function(p){return p[0];}),r:o.map(function(i){return ps[i][1];}),ok:ok,rs:ok,ans:'',mal:[],sent:false};
};

/* ===================== ordenar ===================== */
function buildOr(f,api){
  var n=f.c.length, box=el('div','wdg or');
  function cambia(v){f.sent=false; api.set(escribe(v)); pinta();}
  function limpia(q){f.mal=f.mal.filter(function(x){return q.indexOf(x)<0;});}
  /* pone la ficha k en el lugar i; si venía de otro lugar, las dos cambian de sitio */
  function pon(k,i){var v=lee(f,n), a=v.indexOf(k); if(a===i) return; if(a>=0) v[a]=v[i]; v[i]=k; limpia([a,i]); cambia(v);}
  function pinta(){
    if(!Array.isArray(f.mal)) f.mal=[];
    var v=lee(f,n), ok=f.ok.split(',').map(Number), lock=api.locked(), done=api.done(), chs=el('div','fichas'), ln=el('div','orl');
    function arrastra(b,k){W.arrastrable(b,function(t){
      var z=t&&t.closest&&t.closest('.ors'); if(z&&box.contains(z)) pon(k,+z.dataset.k);
      else if(v.indexOf(k)>=0&&t&&t.closest&&t.closest('.fichas')&&box.contains(t)) quita(v.indexOf(k));
    },function(){return !api.locked();});}
    function quita(i){var z=lee(f,n); z[i]=-1; limpia([i]); cambia(z);}
    f.c.forEach(function(x,k){
      var u=v.indexOf(k)>=0, b=el('button','ficha'+(u?' usada':'')); b.type='button'; b.innerHTML=J.html(x); b.disabled=lock||u; b.setAttribute('aria-label',J.nom(x));
      b.addEventListener('click',function(){var i=lee(f,n).indexOf(-1); if(i>=0) pon(k,i);});
      if(!u) arrastra(b,k); chs.appendChild(b);
    });
    v.forEach(function(k,i){
      if(i) ln.appendChild(el('b','ord',f.d>0?'<':'>'));
      var b=el('button','slot ors'+(k>=0?' lleno':'')), m=done?k!==ok[i]:f.mal.indexOf(i)>=0; b.type='button'; b.dataset.k=i;
      if(done&&m){if(k>=0){var s=el('s'); s.innerHTML=J.html(f.c[k]); b.appendChild(s);} var g=el('span'); g.innerHTML=J.html(f.c[ok[i]]); b.appendChild(g);}
      else if(k>=0) b.innerHTML=J.html(f.c[k]);
      b.classList.toggle('mal',m); b.disabled=lock;
      b.setAttribute('aria-label','Lugar '+(i+1)+(k>=0?': '+J.nom(f.c[k]):', vacío'));
      if(k>=0){b.addEventListener('click',function(){quita(i);}); arrastra(b,k);}
      ln.appendChild(b);
    });
    box.textContent=''; box.appendChild(chs);
    var e=el('div','ore'); e.appendChild(el('span',null,f.d>0?'el menor':'el mayor')); e.appendChild(el('span',null,f.d>0?'el mayor':'el menor'));
    box.appendChild(e); box.appendChild(ln);
    if(!lock) box.appendChild(pie(f,api,n,function(v){f.mal=[]; cambia(v);},'Arrastra o toca las fichas. Toca un lugar para sacar la suya.'));
  }
  box._paint=pinta; pinta();
  return box;
}
W.t.or=tipo(buildOr);
/* c: [{v:valor,x:ficha}]; d: 1 de menor a mayor, -1 de mayor a menor */
J.campoOr=function(c,d){
  var o=c.map(function(_,i){return i;}).sort(function(a,b){return d*(c[a].v-c[b].v);}).join(',');
  return {t:'or',c:c.map(function(z){return z.x;}),d:d,ok:o,rs:o,ans:'',mal:[],sent:false};
};

/* ===================== registro ===================== */
/* los tres van antes del repaso, junto al taller */
function pon(t){T.add(t); var L=T.list; L.pop(); L.splice(L.map(function(x){return x.id;}).indexOf('repaso3A'),0,t);}
/* n elementos con clave distinta: fn(i, intento) da {k:clave,...} o null */
function distintos(n,fn){
  var v={}, out=[];
  for(var t=0;out.length<n&&t<2000;t++){var x=fn(out,t); if(x&&!v['k'+x.k]){v['k'+x.k]=1; out.push(x);}}
  return out;
}

/* ===================== tema: series ===================== */
/* siguiente operación posible desde v, sin pasar de max ni deshacer la anterior */
function paso(v,ops,max,ant){
  var c=[];
  ops.forEach(function(op){
    var b, k, cand=[];
    if(op==='x'){for(b=2;b<=9;b++) if(v*b<=max&&(max>100||v<=10||b<=3)) cand.push(b);}
    else if(op==='/'){for(b=2;b<=9;b++) if(v%b===0&&v/b>1) cand.push(b);}
    else for(k=0;k<6;k++){b=U.rnd(2,max>100?Math.min(200,Math.max(9,v)):25); if(op==='+'?v+b<=max:v-b>1) cand.push(b);}
    cand=cand.filter(function(b){return !ant||ant.b!==b||{'+':'-','-':'+',x:'/','/':'x'}[ant.op]!==op;});
    if(cand.length) c.push({op:op,b:U.pick(cand)});
  });
  if(!c.length) return null;
  var otra=ant?c.filter(function(z){return z.op!==ant.op;}):c;
  return U.pick(otra.length?otra:c);
}
J.serie=function(ops,n,max){
  for(;;){
    var v=U.rnd(2,Math.random()<.6?12:max), ini=v, p=[], a=null;
    while(p.length<n&&(a=paso(v,ops,max,a))){p.push({op:a.op,a:v,b:a.b}); v=hace(a.op,v,a.b);}
    /* con varias operaciones marcadas, la serie usa por lo menos dos */
    if(p.length===n&&(ops.length<2||p.some(function(z){return z.op!==p[0].op;}))) return {ini:ini,p:p,r:v};
  }
};
pon({id:'series',g:'3A',extra:true,cap:'Juegos',e:'🔗',n:'Series',s:'ser',title:'Series de operaciones',count:15,
  bar:'Sigue la serie: cada resultado se usa en la operación que sigue.',
  medal:{e:'🔗',n:'Eslabón de acero'},
  hint:'Haz las operaciones en orden, de izquierda a derecha.',
  opts:[
    T.multiOpt('ops','Operaciones',[['+','+ Suma'],['-','− Resta'],['x','× Multiplicación'],['/','÷ División']]),
    {k:'n',type:'sel',l:'Pasos',ch:[[2,'2 pasos'],[3,'3 pasos'],[4,'4 pasos']],def:3},
    {k:'max',type:'sel',l:'Números',ch:[[100,'Hasta 100'],[1000,'Hasta 1 000']],def:100},
    {k:'ver',type:'sel',l:'Escribir',ch:[['todo','Cada resultado'],['fin','Solo el final (cálculo mental)']],def:'todo'}
  ],
  label:function(o){return 'Series de '+o.n+' pasos'+(o.ver==='fin'?' · solo el final':'');},
  gen:function(o){
    return T.bloques(U.genN(15,function(){
      var s=J.serie(o.ops,o.n,o.max), p=[{h:'<span class="sern">'+N(s.ini)+'</span>',len:3}], f=[];
      s.p.forEach(function(z,i){
        p.push({h:'<span class="serp">'+SG[z.op]+' '+z.b+'</span>',len:5});
        if(o.ver==='todo'||i===o.n-1){p.push(F(f.length)); f.push(U.num(hace(z.op,z.a,z.b)));}
      });
      return U.item('ser',p,f,{card:true,cw:o.n===4?520:o.n===3?400:300,ex:s.p,
        sol:s.p.map(function(z){return z.a+' '+SG[z.op]+' '+z.b+' = '+hace(z.op,z.a,z.b);}).join(', ')});
    }),15);
  }});

/* ===================== tema: emparejar ===================== */
var MED=[['m','cm',100,5],['km','m',1000,50],['kg','g',1000,50],['L','ml',1000,50],['h','min',60,5]];
/* cada tipo da n parejas {k:valor,l,r,txt} con valores distintos: así ninguna ficha tiene dos parejas posibles */
J.parejas={
  op:function(n,o){
    return distintos(n,function(ya,t){
      var op=U.pick(o.ops), a, b, r;
      if(op==='+'){a=U.rnd(11,79); b=U.rnd(3,99-a);} else if(op==='-'){a=U.rnd(20,99); b=U.rnd(3,a-3);}
      else{a=U.rnd(2,10); b=U.rnd(2,10); if(op==='/') a=a*b;}
      r=hace(op,a,b);
      if(ya.length&&t<300&&Math.abs(r-ya[0].k)>15) return null; /* resultados cercanos: hay que calcular, no adivinar */
      return {k:r,l:a+' '+SG[op]+' '+b,r:String(r),txt:op==='x'?S.tabla(a,b):a+' '+SG[op]+' '+b+' = <b>'+r+'</b>'};
    });
  },
  frac:function(n){
    var forma=U.pick(['circ','barra']);
    return distintos(n,function(){
      var d=U.rnd(2,8), m=U.rnd(1,d-1), g=U.gcd(m,d);
      return {k:m/g+'/'+d/g,l:['fr',m,d],r:['dib',m,d,forma],txt:d+' partes iguales y '+m+(m===1?' pintada':' pintadas')+' → <b>'+m+'/'+d+'</b>'};
    });
  },
  med:function(n){
    var u=U.pick(MED);
    return distintos(n,function(){
      var a=U.rnd(1,u[2]===60?3:5), b=Math.random()<.3?0:U.rnd(1,u[2]/u[3]-1)*u[3], r=a*u[2]+b, x=a+' '+u[0]+(b?' '+b+' '+u[1]:'');
      return {k:r,l:x,r:N(r)+' '+u[1],txt:x+' = '+(b?N(a*u[2])+' + '+b+' = ':'')+'<b>'+N(r)+' '+u[1]+'</b>'};
    });
  },
  hora:function(n){
    return distintos(n,function(){
      var h=U.rnd(1,12), m=U.rnd(0,11)*5, x=h+':'+U.pad2(m);
      return {k:x,l:['rel',h,m],r:x,txt:'La aguja corta '+(m?'pasó el '+h:'está en el '+h)+' y la larga está en el '+(m/5||12)+' → <b>'+x+'</b>'};
    });
  }
};
pon({id:'emparejar',g:'3A',extra:true,cap:'Juegos',e:'🧲',n:'Emparejar',s:'emp',title:'Une cada ficha con su pareja',count:10,
  bar:'Une cada ficha de la izquierda con la que vale lo mismo a la derecha:',
  medal:{e:'🧲',n:'Imán de parejas'},
  hint:'Empieza por las que ya sabes: así quedan menos por elegir.',
  opts:[
    T.multiOpt('tipos','Parejas',[['op','Operación y resultado'],['frac','Fracción y dibujo'],['med','Medidas iguales'],['hora','Reloj y hora']]),
    T.multiOpt('ops','Operaciones',[['+','+'],['-','−'],['x','×'],['/','÷']]),
    {k:'n',type:'sel',l:'Fichas',ch:[[4,'4 parejas'],[5,'5 parejas'],[6,'6 parejas']],def:5}
  ],
  label:function(o){return 'Emparejar '+o.n+' parejas';},
  gen:function(o){
    var fns={}; Object.keys(J.parejas).forEach(function(k){fns[k]=function(){
      var ps=J.parejas[k](o.n,o), f=J.campoEm(ps.map(function(p){return [p.l,p.r];})), ok=f.ok.split(',');
      return U.item('emp',[F(0)],[f],{card:true,cw:330,sol:ps.map(function(p,i){return (p.l[0]==='rel'?p.r:J.nom(p.l))+' con '+'ABCDEF'.charAt(ok[i]);}).join(', '),
        ex:[{txt:ps.map(function(p){return p.txt;}).join('<br>')}]});
    };});
    return T.bloques(U.genN(10,T.porTipo(o,fns)),10);
  }});

/* ===================== tema: ordenar ===================== */
var DEN=[[2,4,8],[3,6,12],[2,5,10],[2,3,6]], PARTES={6:'sextos',8:'octavos',10:'décimos',12:'doceavos'};
/* cada tipo da {c:[{v,x}],txt}; los valores nunca empatan */
J.grupos={
  num:function(n,o){
    var lo=o.max===1000?100:1000, base=U.rnd(lo,o.max-1);
    var c=distintos(n,function(ya){
      if(!ya.length) return {k:base};
      var s=String(U.pick(ya).k).split(''), i=U.rnd(0,s.length-1), j=U.rnd(0,s.length-1), z, q=Math.random();
      if(q<.5){z=s[i]; s[i]=s[j]; s[j]=z;} else if(q<.88) s[i]=String(U.rnd(0,9)); else s.splice(i,1);
      z=s[0]==='0'?0:+s.join('');
      return z>=lo/10&&z<o.max?{k:z}:null;
    });
    return {c:U.shuffle(c.map(function(z){return {v:z.k,x:N(z.k)};})),txt:'El número con más cifras es mayor. Si tienen las mismas, comparo cifra por cifra desde la izquierda.'};
  },
  frac:function(n){
    var q=U.rnd(0,2), d, m, D2, big, txt;
    var c=distintos(n,function(ya){
      var a, b;
      if(q===0){if(!ya.length) d=U.rnd(n+1,12); a=U.rnd(1,d-1); b=d;}
      else if(q===1){if(!ya.length) m=U.rnd(1,3); a=m; b=U.rnd(m+1,12);}
      else{if(!ya.length){D2=n>5?DEN[1]:n>4?U.pick([DEN[0],DEN[1],DEN[2]]):U.pick(DEN); big=D2[2];} b=U.pick(D2); a=U.rnd(1,b-1);}
      var g=U.gcd(a,b); return {k:a/g+'/'+b/g,a:a,b:b};
    });
    txt=q===0?'Todas tienen partes del mismo tamaño: es mayor la que toma más partes.':q===1?'Todas toman '+(m===1?'1 parte':m+' partes')+': mientras más partes tiene el entero, más chica es cada una.'
      :'Las paso todas a '+PARTES[big]+': '+c.filter(function(z){return z.b!==big;}).map(function(z){return z.a+'/'+z.b+' = '+z.a*big/z.b+'/'+big;}).join(', ')+'.';
    return {c:U.shuffle(c.map(function(z){return {v:z.a/z.b,x:['fr',z.a,z.b]};})),txt:txt};
  },
  precio:function(n){
    var c=distintos(n,function(ya){
      if(!ya.length) return {k:U.rnd(20,499)*10};
      var p=U.pick(ya).k, s=Math.floor(p/100), z=p%100, q=U.rnd(0,3);
      var r=q===0?s*100+U.rnd(0,9)*10:q===1?p+U.pick([-1,1])*U.rnd(1,3)*100:q===2?(s%10*10+Math.floor(s/10))*100+z:p+U.pick([-50,50,-1000,1000]);
      return r>=100&&r<10000?{k:r}:null;
    });
    return {c:U.shuffle(c.map(function(z){return {v:z.k,x:'S/ '+U.money(z.k)};})),txt:'Comparo primero los soles. Si son iguales, miro los céntimos.'};
  }
};
pon({id:'ordenar',g:'3A',extra:true,cap:'Juegos',e:'📶',n:'Ordenar',s:'ord',title:'Pon las fichas en orden',count:10,
  bar:'Lleva cada ficha a su lugar:',
  medal:{e:'🚂',n:'Todo en su sitio'},
  hint:'Fíjate en los signos entre los lugares: el lado abierto mira al mayor.',
  opts:[
    T.multiOpt('tipos','Ordenar',[['num','Números'],['frac','Fracciones'],['precio','Precios']]),
    {k:'max',type:'sel',l:'Números',ch:[[1000,'Hasta 999'],[10000,'Hasta 9 999'],[100000,'Hasta 99 999']],def:10000},
    {k:'n',type:'sel',l:'Fichas',ch:[[4,'4 fichas'],[5,'5 fichas'],[6,'6 fichas']],def:4},
    {k:'dir',type:'sel',l:'Orden',ch:[['mix','🌀 Mezcla'],['sube','De menor a mayor'],['baja','De mayor a menor']],def:'mix'}
  ],
  label:function(o){return 'Ordenar '+o.n+' fichas';},
  gen:function(o){
    var fns={}; Object.keys(J.grupos).forEach(function(k){fns[k]=function(){
      var g=J.grupos[k](o.n,o), d=o.dir==='sube'?1:o.dir==='baja'?-1:U.pick([1,-1]), f=J.campoOr(g.c,d);
      var s=f.ok.split(',').map(function(i){return J.nom(f.c[i]);}).join(d>0?' < ':' > ');
      return U.item('ord',[d>0?'De menor a mayor:':'De mayor a menor:',F(0)],[f],{card:true,cw:400,sol:s,ex:[{txt:g.txt}]});
    };});
    return T.bloques(U.genN(10,T.porTipo(o,fns)),10);
  }});
window.JUEGOS=J;
})();
