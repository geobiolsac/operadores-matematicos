// Pruebas sin navegador: node pruebas/probar.js  (generadores, soluciones paso a paso, taller y mezcla de Drive)
const fs=require('fs'), vm=require('vm'), path=require('path');
const ctx={Math,console,String,Number,Array,Object,JSON}; ctx.window=ctx; vm.createContext(ctx);
['util.js','dibujos.js','solucion.js','temas.js','taller.js','drive.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f),'utf8'),ctx,{filename:f}));
const T=ctx.TEMAS, U=ctx.U, REP=+process.argv[2]||25;
let errs=0, total=0, nex=0;
function bad(t,msg,it){ if(errs<25) console.log('✘',t,msg,it?JSON.stringify(it.p).slice(0,300)+' '+JSON.stringify(it.f.map(f=>f.rs)):''); errs++; }
function variants(t){
  const out=[T.defaults(t)];
  (t.opts||[]).forEach(sp=>(sp.ch||[[true]]).forEach(c=>{const o=T.defaults(t); o[sp.k]=sp.type==='multi'?[c[0]]:sp.type==='sel'?c[0]:!o[sp.k]; out.push(o);}));
  return out;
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
      }else if(f.o.indexOf(f.r)<0) bad(t.id,'opción fuera',it);
    });
    const txt=it.p.map(p=>typeof p==='string'?p:'').join('')+(it.vis||'')+(it.sol||'');
    if(/NaN|undefined|Infinity/.test(txt)) bad(t.id,'NaN/undefined',it);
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
process.exit(errs||e2||e3||e4?1:0);
