// Pruebas sin navegador: node pruebas/probar.js  (generadores, soluciones paso a paso, taller, división y multiplicación en casillas, juegos y mezcla de Drive)
const fs=require('fs'), vm=require('vm'), path=require('path');
const ctx={Math,console,String,Number,Array,Object,JSON}; ctx.window=ctx; vm.createContext(ctx);
['util.js','dibujos.js','solucion.js','temas.js','taller.js','casillas.js','division.js','multiplica.js','juegos.js','drive.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f),'utf8'),ctx,{filename:f}));
/* valor de una ficha, calculado aparte del generador, para comparar las dos columnas o el orden */
const UNI={km:['m',1000],m:['m',1],cm:['m',.01],kg:['g',1000],g:['g',1],L:['ml',1000],ml:['ml',1],h:['min',60],min:['min',1]};
function valor(x){
  if(typeof x!=='string') return x[0]==='rel'?x[1]+':'+String(x[2]).padStart(2,'0'):x[1]/x[2];
  x=x.replace(/\u202F/g,'').replace(/ (?=\d{3}\b)/g,'');
  let m; if(/^\d+:\d\d$/.test(x)) return x;
  if(m=x.match(/^S\/ ([\d,]+)$/)) return +m[1].replace(',','.');
  if(m=x.match(/^(\d+) ([+−×÷]) (\d+)$/)) return {'+':+m[1]+ +m[3],'−':m[1]-m[3],'×':m[1]*m[3],'÷':m[1]/m[3]}[m[2]];
  if(/^\d+$/.test(x)) return +x;
  let t=0, u=''; x.replace(/(\d+) ([a-zA-Z]+)/g,(_,n,k)=>{t+=n*UNI[k][1]; u=UNI[k][0];}); return u?Math.round(t*100)/100+u:NaN;
}
const T=ctx.TEMAS, U=ctx.U, REP=+process.argv[2]||25;
let errs=0, total=0, nex=0;
function bad(t,msg,it){ if(errs<25) console.log('✘',t,msg,it?JSON.stringify(it.p).slice(0,300)+' '+JSON.stringify(it.f.map(f=>f.rs)):''); errs++; }
function variants(t){
  const out=[T.defaults(t)];
  (t.opts||[]).forEach(sp=>(sp.ch||[[true]]).forEach(c=>{const o=T.defaults(t); o[sp.k]=sp.type==='multi'?[c[0]]:sp.type==='sel'?c[0]:!o[sp.k]; out.push(o);}));
  return out;
}
/* solo la respuesta correcta pasa; con dos fichas cambiadas quedan marcadas esas dos */
function juega(t,f,it){
  const W=ctx.TALLER, g=JSON.parse(JSON.stringify(f)), a=f.ok.split(',');
  if(W.full(g,true)) bad(t.id,'vacía cuenta como llena',it);
  g.ans=['_'].concat(a.slice(1)).join(','); if(W.full(g,true)||W.right(g)) bad(t.id,'incompleta pasa',it);
  g.ans=f.ok; if(!W.right(g)||W.full(g,false)||!W.full(g,true)||ctx.JUEGOS.malas(g).length) bad(t.id,'no acepta la correcta',it);
  const b=a.slice(); b[0]=a[1]; b[1]=a[0]; g.ans=b.join(','); if(W.right(g)||ctx.JUEGOS.malas(g).join()!=='0,1') bad(t.id,'acepta cambiadas',it);
}
/* la serie se lee de la hoja y se vuelve a calcular */
function serie(t,o,it){
  const x=it.p.map(p=>p.h?p.h.replace(/<[^>]+>/g,'').replace(/[\u202F ]/g,''):'#'+p.f); let v=+x[0], n=0, k=0, ant=null, ops=[];
  x.slice(1).forEach(s=>{
    if(s[0]==='#'){if(it.f[+s.slice(1)].r!==v) bad(t.id,'resultado de la serie',it); k++; return;}
    const b=+s.slice(1), p=s[0]; v={'+':v+b,'−':v-b,'×':v*b,'÷':v/b}[p]; n++; ops.push(p);
    if(!Number.isInteger(v)||v<1||v>o.max||b<2) bad(t.id,'paso fuera de rango '+x,it);
    if(ant&&ant.b===b&&{'+':'−','−':'+','×':'÷','÷':'×'}[ant.p]===p) bad(t.id,'paso que se deshace '+x,it); ant={p,b};
  });
  if(n!==o.n||k!==(o.ver==='fin'?1:n)) bad(t.id,'pasos',it);
  if(o.ops.length>1&&new Set(ops).size<2) bad(t.id,'una sola operación',it);
}
const allT={}; T.list.forEach(t=>allT[t.id]=T.defaults(t));
T.list.forEach(t=>variants(t).forEach(o=>{ for(let rep=0;rep<REP;rep++){
  const res=t.gen(o,allT), n=res.items.length;
  if(n!==t.count||res.bl.reduce((s,b)=>s+b.n,0)!==n) bad(t.id,'cuenta '+n);
  res.items.forEach(it=>{
    total++;
    const nf=it.p.reduce((s,p)=>s+(p&&p.f!=null?1:0)+(p&&p.fr?p.fr.filter(x=>x&&x.f!=null).length:0),0);
    if(nf!==it.f.length) bad(t.id,'campos '+nf,it);
    it.f.forEach(f=>{
      if(f.t==='num'){
        const v=Number(String(f.rs).replace(',','.'));
        if(!isFinite(f.r)||Math.abs(v-f.r)>1e-9) bad(t.id,'rs≠r',it);
        if(f.r<0&&!f.neg) bad(t.id,'negativo',it);
        if(!Number.isInteger(f.r)&&!f.dec) bad(t.id,'decimal sin dec',it);
      }else if(f.t==='mb'){
        f.ok.forEach(a=>{const m=a.split(':')[0], v=a.split(':')[1].split('|'), r=it.f[1].r, n=v.map(x=>x==='?'?r:+x.replace(/\u202F/g,''));
          if(v.length!==3||new Set(v).size!==3||v.slice().sort().join()!==f.ch.slice().sort().join()) bad(t.id,'fichas mal',it);
          if(m==='pp'?n[0]+n[1]!==n[2]:m==='cmp'?n[0]-n[1]!==n[2]:n[0]*n[1]!==n[2]) bad(t.id,'modelo no cuadra '+a,it);});
      }else if(f.t==='mat'){
        if(ctx.TALLER.total(f.sa)!==f.r||Object.values(ctx.TALLER.cuenta(f.sa)).some(n=>n>19)) bad(t.id,'piezas mal',it);
      }else if(f.t==='dc'){
        if(f.rs!==ctx.DIVISION.plan(f.a,f.b).c.map(c=>c.v).join('')||it.p[0]!==f.a+' ÷ '+f.b||f.ans!=='') bad(t.id,'casillas mal',it);
      }else if(f.t==='mc'){
        if(f.rs!==ctx.MULTIPLICA.plan(f.a,f.b).c.map(c=>c.v).join('')||it.p[0]!==f.a+' × '+f.b||f.ans!=='') bad(t.id,'casillas mal',it);
      }else if(f.t==='em'){
        const L=f.l.map(valor), R=f.r.map(valor), ok=f.ok.split(',').map(Number);
        if(L.some(v=>typeof v==='number'&&!isFinite(v))||/NaN/.test(L.join())) bad(t.id,'ficha sin valor '+L,it);
        if(L.length!==(o.n||5)||new Set(ok).size!==L.length) bad(t.id,'parejas repetidas',it);
        /* cada ficha tiene una sola pareja posible, y es la de la respuesta */
        L.forEach((v,i)=>{const c=R.map((w,j)=>(typeof v==='number'?Math.abs(v-w)<1e-9:v===w)?j:-1).filter(j=>j>=0); if(c.length!==1||c[0]!==ok[i]) bad(t.id,'pareja ambigua '+JSON.stringify([f.l,f.r]),it);});
        juega(t,f,it);
      }else if(f.t==='or'){
        const V=f.ok.split(',').map(i=>valor(f.c[i]));
        if(V.length!==(o.n||4)||new Set(f.ok.split(',')).size!==V.length) bad(t.id,'faltan fichas',it);
        for(let i=1;i<V.length;i++) if(!((V[i]-V[i-1])*f.d>1e-9)) bad(t.id,'empate o mal orden '+JSON.stringify(f.c),it);
        if((f.d>0)!==/menor a mayor/.test(it.p[0])) bad(t.id,'sentido',it);
        juega(t,f,it);
      }else if(f.o.indexOf(f.r)<0) bad(t.id,'opción fuera',it);
    });
    const txt=it.p.map(p=>typeof p==='string'?p:'').join('')+(it.vis||'')+(it.sol||'');
    if(/NaN|undefined|Infinity/.test(txt)) bad(t.id,'NaN/undefined',it);
    if(it.s==='ser') serie(t,o,it);
    if(it.ex){
      nex++; if(/NaN|undefined|Infinity/.test(ctx.SOL.html(it.ex))) bad(t.id,'solución rota',it);
      const u=it.ex[it.ex.length-1];
      if(u.op){let v=u.op==='+'?u.a+u.b:u.op==='-'?u.a-u.b:u.op==='x'?u.a*u.b:u.dec?u.a/u.b:Math.floor(u.a/u.b); if(u.sc) v/=100;
        const f=it.f[it.f.length-1], rr=it.s==='resto'?it.f[0].r:(f.t==='mat'?f.r/100:f.r); if(Math.abs(v-rr)>1e-9) bad(t.id,'la solución da '+v,it);}
    }
    if(it.s==='resto'){const m=it.p[0].match(/(\d+) ÷ (\d+)/); if(Math.floor(m[1]/m[2])!==it.f[0].r||m[1]%m[2]!==it.f[1].r) bad(t.id,'resto mal',it);}
    if(it.s==='esc'||it.s==='tab'){let s=it.p.map(p=>typeof p==='string'?p:String(it.f[0].r)).join('').replace('−','-').replace('×','*').replace('÷','/').replace('=','=='); if(!eval(s)) bad(t.id,'cuenta falsa '+s,it);}
  });
}}));
console.log('ejercicios revisados:',total,'con solución:',nex,'errores:',errs);
let e2=0;
'+-x/'.split('').forEach(op=>{for(let a=1;a<=4;a++)for(let b=1;b<=4;b++)for(let k=0;k<20;k++)[{},{neg:true},{dec:1},{dec:2}].forEach(o=>{
  const it=T.opItem(op,a,b,o), m=it.p[0].match(/^(\d+) (.) (\d+) =$/), x=+m[1], y=+m[3], r={'+':x+y,'−':x-y,'×':x*y,'÷':x/y}[m[2]];
  if(Math.abs(r-it.f[0].r)>1e-9) e2++;});});
console.log('operaciones básicas con error:',e2);
/* juegos: todas las combinaciones de opciones, no solo de una en una */
let nj=0, e6=errs;
[2,3,4].forEach(n=>[100,1000].forEach(max=>['todo','fin'].forEach(ver=>{for(let m=1;m<16;m++) for(let k=0;k<4*REP;k++){const o={n,max,ver,ops:['+','-','x','/'].filter((_,i)=>m>>i&1)}; T.byId.series.gen(o).items.forEach(it=>{nj++; serie(T.byId.series,o,it);});}})));
[4,5,6].forEach(n=>{for(let k=0;k<20*REP;k++){
  ['op','frac','med','hora'].forEach(q=>{const p=ctx.JUEGOS.parejas[q](n,{ops:[['+'],['-'],['x'],['/'],['+','-','x','/']][k%5]}); nj++; if(p.length!==n) bad({id:'emparejar'},'no alcanza '+q+n);});
  ['num','frac','precio'].forEach(q=>[1000,10000,100000].forEach(max=>{const c=ctx.JUEGOS.grupos[q](n,{max}).c.map(z=>z.v).sort((a,b)=>a-b); nj++; if(c.length!==n||c.some((v,i)=>i&&v-c[i-1]<1e-9)) bad({id:'ordenar'},'grupo mal '+q+n+' '+c);}));
}});
console.log('juegos (series, parejas y grupos):',nj,'errores:',errs-e6);

/* resultado dibujado en la columna = resultado real */
let e3=0, n3=0; const lim=h=>h.replace(/<i class="cm">,<\/i>/g,',').replace(/<[^>]+>/g,'');
const fila=h=>{const m=h.match(/<tr class="res">([\s\S]*?)<\/tr>/g); return lim(m[m.length-1]).replace('−','-');};
for(let k=0;k<20000;k++){
  const a=U.rnd(1,U.hi(U.rnd(1,4))), b=U.rnd(1,U.hi(U.rnd(1,4))), chk=(op,x,y,sc,r)=>{n3++; const g=fila(ctx.SOL.paso({op,a:x,b:y,sc})); if(g!==r){if(e3++<8) console.log('✘ col',op,x,y,sc,g,r);}};
  const c2=n=>{const s=String(n).padStart(3,'0'); return s.slice(0,-2)+','+s.slice(-2);};
  chk('+',a,b,0,String(a+b)); chk('-',a,b,0,a===b?'0':String(a-b)); chk('x',a,b,0,String(a*b));
  chk('+',a,b,2,c2(a+b)); if(a>b) chk('-',a,b,2,c2(a-b)); chk('x',a,b%9+1,2,c2(a*(b%9+1)));
  const d=ctx.SOL._divi(a,b,0); n3++; if(d.q!==undefined&&(+d.q!==Math.floor(a/b)||d.r!==a%b)) e3++;
  if(d.q!==undefined&&fila(d.h)!==String(a%b)) {if(e3++<8) console.log('✘ resto',a,b,fila(d.h));}
}
for(let k=0;k<3000;k++){const it=T.opItem('/',U.rnd(1,4),U.rnd(1,3),{dec:2}), x=it.ex[0], d=ctx.SOL._divi(x.a,x.b,x.dec); n3++; if(d.q===undefined||Math.abs(+d.q.replace(',','.')-x.a/x.b)>1e-9||d.r) {if(e3++<8) console.log('✘ dec',x,d.q,d.r);}}
console.log('columnas revisadas:',n3,'errores:',e3);

/* división en casillas: cada fila del dibujo se vuelve a calcular aparte y se resuelve como lo haría el niño */
const K=ctx.CASILLAS, V=ctx.DIVISION, W=ctx.TALLER; let e5=0, n5=0, ceros=0, dosc=0;
function casillas(a,b){
  n5++; const p=V.plan(a,b), mal=m=>{if(e5++<8) console.log('✘ casillas',a+'÷'+b,m,JSON.stringify(p.c));};
  const q=Math.floor(a/b), r=a%b, A=String(a), Q=p.c.filter(c=>c.k==='q').map(c=>c.v).join('');
  if(/0/.test(Q)) ceros++; if(b>9) dosc++;
  if(Q!==String(q)||p.q!==q||p.r!==r) mal('cociente');
  if(p.c.some(c=>!(c.v>=0&&c.v<=9))) mal('más de una cifra en una casilla');
  /* ninguna casilla encima de otra ni fuera del dividendo */
  const pos=p.c.map(c=>(c.k==='q'?'q':'r')+c.fila+','+c.col); if(new Set(pos).size!==pos.length) mal('encimadas');
  if(p.c.some(c=>c.col<0||c.col>=(c.k==='q'?p.nq:A.length)||c.fila>p.filas)) mal('fuera de lugar');
  /* paso a paso: resto anterior con la cifra bajada = cociente × divisor + lo que sobra */
  const fil=(f,hasta)=>+p.c.filter(c=>c.k!=='q'&&c.fila===f&&c.col<=hasta).sort((x,y)=>x.col-y.col).map(c=>c.v).join('');
  let cur=+A.slice(0,p.toma), f=0;
  if(cur<b||(p.toma>1&&+A.slice(0,p.toma-1)>=b)) mal('toma mal las primeras cifras');
  for(let s=0;s<p.nq;s++){
    const i=p.toma-1+s, d=+Q[s]; if(d>0) f++;
    const sob=fil(f,i); if(d*b+sob!==cur||sob>=b) mal('paso '+(s+1));
    if(s<p.nq-1){const x=p.c.find(c=>c.k==='b'&&c.paso===s+1); if(!x||x.col!==i+1||x.fila!==f||x.v!==+A[i+1]) mal('cifra bajada '+(s+1)); cur=fil(f,i+1);}
  }
  if(f!==p.filas||fil(f,A.length-1)!==r) mal('resto final');
  /* llenar en orden con C.sigue; una cifra equivocada no pasa y es la única marcada */
  const c=V.campo(a,b), L=c.rs.split(''); let j=K.sigue(c,-1), v=0; const an=c.rs.replace(/./g,'_').split('');
  while(j>=0&&v++<50){if(p.c[j].k!=='b'&&/NaN|undefined|null/.test(V.guia(c,p,j,true))) mal('guía'); if(p.c[j].k==='q'&&V.actual(c,p,p.c[j].paso)===null) mal('falta el número a dividir'); an[j]=L[j]; c.ans=an.join(''); j=K.sigue(c,j);}
  if(v!==L.length||!W.right(c)||W.full(c,false)||!W.full(c,true)) mal('llenado');
  const z=U.rnd(0,L.length-1); an[z]=String((+L[z]+U.rnd(1,9))%10); c.ans=an.join('');
  if(W.right(c)||K.malas(c).join()!==String(z)) mal('acepta un error');
}
for(let b=1;b<=99;b++) for(let a=b;a<=9999;a+=(a<1000?1:7)) casillas(a,b);
[[2599,23],[1472,32],[6000,6],[6005,6],[9009,9],[100,10],[1001,10],[612,6],[4040,40],[9999,99],[5,5],[10,2]].forEach(x=>casillas(x[0],x[1]));
const pos=(a,b)=>V.plan(a,b).c.map(c=>c.k+c.v+'@'+c.fila+','+c.col).join(' ');
if(pos(2599,23)!=='q1@1,0 r2@1,1 b9@1,2 q1@1,1 r6@2,2 b9@2,3 q3@1,2 r0@3,3'){e5++; console.log('✘ 2599÷23',pos(2599,23));}
if(pos(615,6)!=='q1@1,0 r0@1,0 b1@1,1 q0@1,1 b5@1,2 q2@1,2 r3@2,2'){e5++; console.log('✘ 615÷6',pos(615,6));}
if(!(T.byId.casillas&&T.list.indexOf(T.byId.casillas)===T.list.indexOf(T.byId.resto)+1)){e5++; console.log('✘ lugar del tema');}
if(T.formas(T.byId.resto).map(t=>t.id).join()!=='resto,casillas'||T.formas(T.byId.casillas).length!==2||T.formas(T.byId.tablas).length!==1||T.list.some(t=>t.de&&(!T.byId[t.de]||!t.fn||!T.byId[t.de].fn))){e5++; console.log('✘ subpestañas');}
console.log('divisiones en casillas:',n5,'con ceros en el cociente:',ceros,'divisor de 2 cifras:',dosc,'errores:',e5);

/* multiplicación en casillas: cada casilla se compara con la cuenta hecha aparte, columna por columna */
const MU=ctx.MULTIPLICA; let e7=0, n7=0, cer=0, llev=0;
function multiplica(a,b){
  n7++; const p=MU.plan(a,b), mal=m=>{if(e7++<8) console.log('✘ multiplicar',a+'×'+b,m,JSON.stringify(p.c));};
  if(/0/.test(''+a+b)) cer++; if(p.c.some(c=>c.k==='l')) llev++;
  if(p.c.some(c=>!(c.v>=0&&c.v<=9)||(c.k==='l'&&c.v===0))) mal('cifra fuera de rango');
  const at=p.c.map(c=>c.fila+','+c.l); if(new Set(at).size!==at.length||p.c.some(c=>c.l<0||c.l>=p.W)) mal('encimadas o fuera');
  const A=String(a).split('').reverse(), filas=String(b).split('').reverse().map((y,j)=>[+y,j]).filter(z=>z[0]);
  const num=q=>{const d=q.slice().sort((x,y)=>y.l-x.l); if(d.some((c,i)=>c.l!==d.length-1-i)) mal('huecos en la fila'); return +d.map(c=>c.v).join('');};
  if(filas.length!==p.m) mal('filas');
  let suma=0; filas.forEach(([y,j],r)=>{
    const v=num(p.c.filter(c=>'phz'.includes(c.k)&&c.r===r)); if(v!==a*y*10**j) mal('fila '+(r+1)); suma+=v;
    let ll=0; A.forEach((x,i)=>{ll=Math.floor((x*y+ll)/10); const c=p.c.filter(c=>c.k==='l'&&c.r===r&&c.i===i); if(i<A.length-1?(ll?c.length!==1||c[0].v!==ll||c[0].l!==i+1:c.length):c.length) mal('lo que se lleva');});
  });
  if(suma!==a*b||(p.m>1?num(p.c.filter(c=>c.k==='s')):suma)!==a*b||p.c.some(c=>c.k==='s')!==(p.m>1)) mal('resultado');
  const c=MU.campo(a,b), L=c.rs.split(''), an=L.map(()=>'_'); let j=K.sigue(c,-1), v=0;
  while(j>=0&&v++<60){
    const g=MU.guia(c,p,j,true), q=p.c[j]; if(/NaN|undefined|null/.test(g)||!g) mal('guía '+g);
    if(q.k==='s'){const z=MU.columna(c,p,q.l); if(!z||(z.t.reduce((s,d)=>s+d,0)+z.ll)%10!==q.v) mal('guía de la suma');}
    if(q.k==='p'){const m=g.match(/es (\d) × (\d)(?:, más (\d) que llevas)?/); if(!m||m[1]*m[2]+ +(m[3]||0)!==q.s) mal('guía del producto '+g);}
    an[j]=L[j]; c.ans=an.join(''); j=K.sigue(c,j);
  }
  if(v!==L.length||!W.right(c)||W.full(c,false)||!W.full(c,true)) mal('llenado');
  const z=U.rnd(0,L.length-1); an[z]=String((+L[z]+U.rnd(1,9))%10); c.ans=an.join(''); if(W.right(c)||K.malas(c).join()!==String(z)) mal('acepta un error');
}
for(let b=2;b<=99;b++) for(let a=10;a<=9999;a+=(a<1000?(b<10?1:3):(b<10?7:61))) multiplica(a,b);
[[9999,99],[1000,10],[1005,40],[909,90],[100,2],[25,4],[50,20],[99,11],[3070,8]].forEach(x=>multiplica(x[0],x[1]));
if(MU.plan(347,26).c.map(c=>c.k+c.v+'@'+c.fila+','+c.l).join(' ')!=='p2@5,0 l4@2,1 p8@5,1 l2@2,2 p0@5,2 h2@5,3 z0@6,0 p4@6,1 l1@1,1 p9@6,2 p6@6,3 s2@7,0 s2@7,1 s0@7,2 s9@7,3'){e7++; console.log('✘ 347×26',MU.plan(347,26).c.map(c=>c.k+c.v+'@'+c.fila+','+c.l).join(' '));}
if(T.formas(T.byId.multicas).map(t=>t.id).join()!=='multi,multicas'||T.list.indexOf(T.byId.multi)!==T.list.indexOf(T.byId.tablas)+1){e7++; console.log('✘ lugar de multiplicar');}
console.log('multiplicaciones en casillas:',n7,'con ceros:',cer,'con llevadas:',llev,'errores:',e7);

/* mezcla de Drive: PC y tablet practican por separado y se juntan sin contar doble */
const M=ctx.DRIVE.mezcla, cp=x=>JSON.parse(JSON.stringify(x)); let e4=0; const ok=(c,m)=>{if(!c){e4++; console.log('✘ drive',m);}};
const base={stars:100,spent:10,tablet:{earned:60,used:0},ops:{'+':{n:45,ok:40}},sk:{tab:{n:5,ok:5}},c:{sheets:3,tabla:{7:1}},uso:{'2026-12-20':600},name:'X',avatar:'A',sel:{bg:'crema'},cfg:{pass:40},topt:{},streak:{last:'2026-12-20',count:2,best:4},medals:{first:5},owned:{bg:['crema']},temas:{tablas:{sheets:1,pass:1,best:40,tot:45}},hist:[{t:1,ok:40}],rec:{'7':{best:12,d:'2026-12-20'}}};
const pc=cp(base), tb=cp(base);
pc.stars+=10; pc.c.sheets++; pc.hist.push({t:2,ok:30}); pc.uso['2026-12-21']=100; pc.sel={bg:'cielo'}; pc.owned.bg.push('cielo'); pc.spent+=10; pc.temas.tablas.sheets++; pc.streak={last:'2026-12-21',count:3,best:4};
tb.stars+=5; tb.c.sheets++; tb.hist.push({t:3,ok:44}); tb.uso['2026-12-21']=50; tb.c.tabla[8]=1; tb.temas.hora={sheets:1,pass:0,best:20,tot:45}; tb.tablet.used=30; tb.rec['7']={best:15,d:'2026-12-21'}; tb.medals.x=9;
const d1=M(base,pc,base), d2=M(base,tb,d1), d3=M(d2,d2,d2);
ok(d2.stars===115,'estrellas'); ok(d2.spent===20,'gasto'); ok(d2.c.sheets===5,'hojas'); ok(d2.uso['2026-12-21']===150,'uso'); ok(d2.hist.length===3,'historial'); ok(d2.sel.bg==='cielo','fondo'); ok(d2.owned.bg.length===2,'compras');
ok(d2.temas.tablas.sheets===2&&d2.temas.hora.sheets===1,'temas'); ok(d2.tablet.used===30&&d2.tablet.earned===60,'tablet'); ok(d2.rec['7'].best===15,'récord'); ok(d2.streak.count===3&&d2.streak.best===4,'racha'); ok(d2.medals.first===5&&d2.medals.x===9,'medallas'); ok(d2.c.tabla[7]===1&&d2.c.tabla[8]===1,'tablas');
ok(JSON.stringify(d3)===JSON.stringify(d2),'sincronizar dos veces no cambia nada');
console.log('mezcla de Drive, errores:',e4);
process.exit(errs||e2||e3||e4||e5||e7?1:0);
