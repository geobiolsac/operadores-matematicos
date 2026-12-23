/* Avance por semana y tema: gráfico, tabla e informe imprimible. */
(function(){
'use strict';
var I={}, A=null;
function el(tag,cls,txt){var e=document.createElement(tag); if(cls)e.className=cls; if(txt!=null)e.textContent=txt; return e;}
function pct(a,b){return b?Math.round(a*100/b):0;}
function lunes(s){var p=s.split('-'), d=new Date(+p[0],p[1]-1,+p[2]); d.setDate(d.getDate()-(d.getDay()+6)%7); return d;}
function ymd(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function dm(s){var p=s.split('-'); return p[2]+'/'+p[1];}
function hm(s){var m=Math.round(s/60); return m<60?m+' min':Math.floor(m/60)+' h '+m%60+' min';}
/* aciertos por habilidad de una hoja; las hojas antiguas no traen "sk" */
function hab(h){
  if(h.sk) return h.sk;
  var k=h.k==='tema'?(A.T.byId[h.tema]||{}).s:(h.op&&h.op!=='mix'?h.op:null), o={}; if(k) o[k]=[h.tot||45,h.ok]; return o;
}
I.semanas=function(db,n){
  var d=lunes(A.today()), W=[], ix={}, i;
  for(i=n-1;i>=0;i--){var x=new Date(d); x.setDate(x.getDate()-7*i); W.push({d:ymd(x),n:0,ok:0,hojas:0,uso:0,secs:0,sk:{}});}
  W.forEach(function(w,k){ix[w.d]=k;});
  db.hist.forEach(function(h){
    var w=W[ix[ymd(lunes(h.d))]]; if(!w) return;
    w.hojas++; w.n+=h.tot||45; w.ok+=h.ok; w.secs+=h.secs||0;
    var s=hab(h); Object.keys(s).forEach(function(k){var z=w.sk[k]||(w.sk[k]=[0,0]); z[0]+=s[k][0]; z[1]+=s[k][1];});
  });
  Object.keys(db.uso||{}).forEach(function(k){var w=W[ix[ymd(lunes(k))]]; if(w) w.uso+=db.uso[k];});
  return W;
};
function svgSem(W,f,sel){
  var w=560,h=200,L=40,T=20,B=28,P=h-T-B,sw=(w-L-6)/W.length,bw=Math.min(24,sw*.6),b='',ult=-1;
  [0,50,100].forEach(function(v){var y=T+P-P*v/100; b+='<line x1="'+L+'" y1="'+y+'" x2="'+w+'" y2="'+y+'" stroke="currentColor" stroke-opacity="'+(v?.14:.45)+'"/><text x="'+(L-6)+'" y="'+(y+4)+'" text-anchor="end" font-size="12" fill="currentColor" opacity=".75">'+v+'%</text>';});
  var V=W.map(function(x){return f?(x.sk[f]||[0,0]):[x.n,x.ok];}); V.forEach(function(v,i){if(v[0]) ult=i;});
  V.forEach(function(v,i){
    var x=L+i*sw+(sw-bw)/2, p=pct(v[1],v[0]), H=Math.max(2,P*p/100), y=T+P-H, r=Math.min(4,H);
    if(v[0]) b+='<path d="M'+x+' '+(T+P)+'V'+(y+r)+'q0 -'+r+' '+r+' -'+r+'h'+(bw-2*r)+'q'+r+' 0 '+r+' '+r+'V'+(T+P)+'z" fill="#2a7de1"/>';
    if(i===ult) b+='<text x="'+(x+bw/2)+'" y="'+(y-5)+'" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">'+p+'%</text>';
    b+='<text x="'+(x+bw/2)+'" y="'+(h-9)+'" text-anchor="middle" font-size="12" fill="currentColor" opacity=".75">'+dm(W[i].d)+'</text>';
    if(sel) b+='<rect class="hit" data-i="'+i+'" x="'+(L+i*sw)+'" y="0" width="'+sw+'" height="'+h+'" fill="transparent"/>';
  });
  return '<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Porcentaje de aciertos por semana">'+b+'</svg>';
}
function usadas(W){return Object.keys(A.SKN).filter(function(k){return W.some(function(w){return w.sk[k];});});}
function tablaSem(W){
  var t=el('table','sem'), r=el('tr'), c; r.appendChild(el('th',null,'Semana del')); W.forEach(function(w){r.appendChild(el('th',null,dm(w.d)));}); t.appendChild(r);
  function fila(n,f){r=el('tr'); r.appendChild(el('td',null,n)); W.forEach(function(w){r.appendChild(el('td',null,f(w)));}); t.appendChild(r);}
  fila('⏱️ Estudio',function(w){return w.uso?Math.round(w.uso/60)+"'":'–';});
  fila('📄 Hojas',function(w){return w.hojas||'–';});
  usadas(W).forEach(function(k){fila(A.SKN[k],function(w){var z=w.sk[k]; return z?pct(z[1],z[0])+'%':'–';});});
  c=el('div','scx'); c.appendChild(t); return c;
}
I.panel=function(body){
  var W=I.semanas(A.db(),8), bar=el('div','orow'), s=el('select'), g=el('div','grafsem'), tip=el('div','small tip'), op=el('option',null,'Todos los temas'); op.value=''; s.appendChild(op);
  usadas(W).forEach(function(k){var o=el('option',null,A.SKN[k]); o.value=k; s.appendChild(o);});
  bar.appendChild(el('b',null,'Tema:')); bar.appendChild(s);
  function pinta(){
    g.innerHTML=svgSem(W,s.value,true); tip.textContent='Toca una semana para ver el detalle.';
    Array.prototype.forEach.call(g.querySelectorAll('.hit'),function(r){
      function ver(){var w=W[+r.dataset.i], v=s.value?(w.sk[s.value]||[0,0]):[w.n,w.ok]; tip.textContent='Semana del '+dm(w.d)+': '+(v[0]?pct(v[1],v[0])+'% ('+v[1]+' de '+v[0]+' a la primera)':'sin ejercicios')+' · '+w.hojas+' hojas · estudio '+hm(w.uso);}
      r.addEventListener('pointerenter',ver); r.addEventListener('click',ver);
    });
  }
  s.addEventListener('change',pinta); pinta();
  body.appendChild(bar); body.appendChild(el('div','small','% de aciertos a la primera, por semana')); body.appendChild(g); body.appendChild(tip); body.appendChild(tablaSem(W));
  var pr=el('div','orow'), sp=el('select'); [[4,'4 semanas'],[8,'8 semanas'],[12,'12 semanas']].forEach(function(x){var o=el('option',null,x[1]); o.value=x[0]; sp.appendChild(o);});
  var b=el('button','btn pri','🖨️ Imprimir informe'); b.onclick=function(){I.imprimir(+sp.value);}; pr.style.marginTop='8px'; pr.appendChild(b); pr.appendChild(sp); body.appendChild(pr);
};
I.informe=function(n){
  var db=A.db(), W=I.semanas(db,n), R=document.getElementById('report'), t={h:0,n:0,ok:0,u:0}, sk={}; R.textContent='';
  W.forEach(function(w){t.h+=w.hojas; t.n+=w.n; t.ok+=w.ok; t.u+=w.uso; Object.keys(w.sk).forEach(function(k){var z=sk[k]||(sk[k]=[0,0]); z[0]+=w.sk[k][0]; z[1]+=w.sk[k][1];});});
  R.appendChild(el('h1',null,'Informe de matemática'+(db.name?' · '+db.name:'')));
  R.appendChild(el('p',null,'Del '+dm(W[0].d)+' al '+dm(A.today())+'/'+A.today().slice(0,4)+' ('+n+' semanas)'));
  var k=el('div','kpis'); [[t.h,'hojas'],[t.n?pct(t.ok,t.n)+'%':'–','aciertos a la primera'],[hm(t.u),'tiempo de estudio'],[db.streak.best,'mejor racha (días)'],[Object.keys(db.medals).length,'medallas']].forEach(function(x){var d=el('div','kpi'); d.appendChild(el('b',null,x[0])); d.appendChild(el('span','small',x[1])); k.appendChild(d);}); R.appendChild(k);
  var ks=Object.keys(A.SKN).filter(function(x){return sk[x];}), nom=function(f){return ks.filter(function(x){return sk[x][0]>=10&&f(pct(sk[x][1],sk[x][0]));}).map(function(x){return A.SKN[x]+' ('+pct(sk[x][1],sk[x][0])+'%)';}).join(', ');};
  R.appendChild(el('p',null,'✅ Domina (90% o más): '+(nom(function(p){return p>=90;})||'todavía ninguno')));
  R.appendChild(el('p',null,'🎯 Por reforzar (menos de 70%): '+(nom(function(p){return p<70;})||'ninguno')));
  R.appendChild(el('h2',null,'Aciertos a la primera por semana')); var g=el('div','grafsem'); g.innerHTML=svgSem(W,'',false); R.appendChild(g);
  R.appendChild(el('h2',null,'Por tema')); R.appendChild(tablaSem(W));
  R.appendChild(el('h2',null,'Últimas hojas'));
  var tb=el('table'), r=el('tr'); ['Día','Hoja','Modo','Nota','Tiempo'].forEach(function(x){r.appendChild(el('th',null,x));}); tb.appendChild(r);
  db.hist.filter(function(h){return h.d>=W[0].d;}).slice(-20).reverse().forEach(function(h){r=el('tr'); [dm(h.d),A.histLabel(h),h.mode==='exam'?'Examen':'Práctica',h.ok+'/'+(h.tot||45),A.fmt(h.secs)].forEach(function(x){r.appendChild(el('td',null,x));}); tb.appendChild(r);}); R.appendChild(tb);
};
I.imprimir=function(n){
  I.informe(n); document.body.classList.add('reportprint');
  window.addEventListener('afterprint',function f(){document.body.classList.remove('reportprint'); window.removeEventListener('afterprint',f);});
  window.print();
};
I.init=function(a){A=a;}; I.hm=hm;
window.INFORME=I;
})();
