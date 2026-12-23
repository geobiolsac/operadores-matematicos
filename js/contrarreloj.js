/* Contrarreloj de tablas: 60 segundos contra su propio récord. */
(function(){
'use strict';
var A=null, DUR=60, estado=null;
function el(tag,cls,txt){var e=document.createElement(tag); if(cls)e.className=cls; if(txt!=null)e.textContent=txt; return e;}
function clave(t){return t.slice().sort(function(a,b){return a-b;}).join(',');}
function parar(){if(estado){clearInterval(estado.id); clearTimeout(estado.to); document.removeEventListener('keydown',estado.key); estado=null;}}
function menu(body){
  parar(); body.textContent='';
  var db=A.db(), sel=(db.rec.sel||[6,7,8,9]).slice(), r=el('div','orow'), rec=el('div','crrec');
  body.appendChild(el('p',null,'¿Cuántas multiplicaciones resuelves en 60 segundos? Compites contra tu propio récord.'));
  r.appendChild(el('b',null,'Tablas:'));
  function pinta(){var x=db.rec[clave(sel)]; rec.textContent=x?'🏆 Récord con estas tablas: '+x.best+' aciertos ('+x.d.split('-').reverse().join('/')+')':'🏆 Aún no hay récord con estas tablas';}
  [2,3,4,5,6,7,8,9].forEach(function(n){var l=el('label','pill'), c=el('input'); c.type='checkbox'; c.checked=sel.indexOf(n)>=0;
    c.onchange=function(){if(c.checked) sel.push(n); else if(sel.length===1){c.checked=true; return;} else sel.splice(sel.indexOf(n),1); pinta();};
    l.appendChild(c); l.appendChild(document.createTextNode('×'+n)); r.appendChild(l);});
  body.appendChild(r); body.appendChild(rec); pinta();
  var b=el('button','btn good crgo','▶ ¡Empezar!'); b.onclick=function(){db.rec.sel=sel; A.save(); jugar(body,sel);}; body.appendChild(b);
}
function jugar(body,sel){
  body.textContent=''; var fin=Date.now()+DUR*1000, ok=0, mal=0, a,b,ant='',v='',blo=false, prev=(A.db().rec[clave(sel)]||{}).best||0;
  var top=el('div','crtop'), tm=el('span','crt'), sc=el('span'), bar=el('div','meter'), bi=el('i'), q=el('div','crq'), kp=el('div','crkp');
  top.appendChild(tm); top.appendChild(sc); bar.appendChild(bi); body.appendChild(top); body.appendChild(bar); body.appendChild(q); body.appendChild(kp);
  function preg(){do{a=A.U.pick(sel); b=A.U.rnd(2,10); if(A.U.rnd(0,1)){var z=a;a=b;b=z;}}while(a+'x'+b===ant); ant=a+'x'+b; v=''; ver();}
  function ver(c){q.className='crq '+(c||''); q.textContent=a+' × '+b+' = '+(c==='mal'?a*b:(v||'?')); sc.textContent='✔ '+ok+(prev?'   🏆 '+prev:'');}
  function tecla(k){
    if(blo||!estado) return;
    if(k==='b'){v=v.slice(0,-1); ver(); return;}
    v+=k; ver(); if(v.length<String(a*b).length) return;
    if(+v===a*b){ok++; A.blip(true); preg(); q.classList.add('bien');}
    else{mal++; A.blip(false); blo=true; ver('mal'); estado.to=setTimeout(function(){blo=false; preg();},1100);}
  }
  '1234567890b'.split('').forEach(function(k){var t=el('button',k==='b'?'bor':null,k==='b'?'⌫':k); t.type='button'; t.setAttribute('aria-label',k==='b'?'Borrar':k); t.onclick=function(){A.activo(); tecla(k);}; kp.appendChild(t);});
  parar();
  estado={key:function(e){if(/^\d$/.test(e.key)) tecla(e.key); else if(e.key==='Backspace') tecla('b');}};
  document.addEventListener('keydown',estado.key);
  function tic(){var s=Math.max(0,(fin-Date.now())/1000); tm.textContent='⏱️ '+Math.ceil(s); bi.style.width=s/DUR*100+'%'; if(s<=0) acabar();}
  function acabar(){
    parar(); var db=A.db(), k=clave(sel), nuevo=ok>prev;
    if(nuevo){db.rec[k]={best:ok,d:A.today()}; if(ok>=10) db.stars+=3;}
    db.c.contra=(db.c.contra||0)+1; db.c.contra20=(db.c.contra20||0)+(ok>=20?1:0); db.c.contra30=(db.c.contra30||0)+(ok>=30?1:0);
    A.medallas(); A.save(); A.chips();
    body.textContent=''; body.appendChild(el('div','nota-big',ok+' aciertos')); body.appendChild(el('p',null,mal?mal+(mal===1?' error':' errores'):'¡Sin errores!'));
    body.appendChild(el('p','tablet',nuevo?(prev?'🏆 ¡Nuevo récord! Antes: '+prev+'.':'🏆 ¡Tu primer récord!')+(ok>=10?' ⭐ +3':' Con 10 o más ganas ⭐.'):'Tu récord sigue en '+prev+'. ¡Te faltó '+(prev-ok+1)+' para superarlo!'));
    if(nuevo) A.fiesta(); var o=el('button','btn good crgo','🔄 Otra vez'); o.onclick=function(){jugar(body,sel);}; body.appendChild(o);
    var m=el('button','btn crgo','Cambiar tablas'); m.onclick=function(){menu(body);}; body.appendChild(m);
  }
  preg(); tic(); estado.id=setInterval(tic,200);
}
window.CONTRA={init:function(a){A=a;}, menu:menu, parar:parar};
})();
