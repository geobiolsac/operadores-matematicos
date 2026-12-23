/* Solución paso a paso, en columna: suma con llevadas, resta con prestadas, multiplicación y división larga.
   Entrada: lista de pasos {op:'+','-','x','/', a, b, sc, dec, txt}.
   sc=2: a (y b en + y −) vienen en céntimos. dec: decimales permitidos en la división. {txt} solo = explicación. */
(function(){
'use strict';
var U=window.U, S={};
var LUG=['unidades','decenas','centenas','unidades de mil','decenas de mil','centenas de mil','millones','decenas de millón','centenas de millón'];
var LUGS=['céntimos (unidades)','céntimos (decenas)','soles (unidades)','soles (decenas)','soles (centenas)','soles (unidades de mil)'];
function lug(i,sc){return (sc?LUGS:LUG)[i]||'siguiente columna';}
function dig(n,min){var s=String(n); while(s.length<(min||1)) s='0'+s; return s.split('').map(Number);}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
/* filas -> tabla. Cada celda: '' | valor | {v,c}. sc pone la coma tras las unidades */
function tabla(W,rows,sc){
  return '<table class="col"><tbody>'+rows.map(function(r){
    var cells=r.c.slice(); while(cells.length<W) cells.unshift('');
    return '<tr class="'+(r.k||'')+'"><td class="sg">'+(r.s||'')+'</td>'+cells.map(function(x,i){
      var o=(x&&typeof x==='object')?x:{v:x}, coma=sc&&!r.nc&&i===W-1-sc&&o.v!=='';
      return '<td class="'+(o.c||'')+'">'+o.v+(coma?'<i class="cm">,</i>':'')+'</td>';
    }).join('')+'</tr>';
  }).join('')+'</tbody></table>';
}
function lista(p){return '<ol class="pasos">'+p.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ol>';}
function val(n,sc){return sc?U.money(n):U.fmtN(n);}

function suma(a,b,sc){
  var A=dig(a,sc?sc+1:1), B=dig(b,sc?sc+1:1), W=Math.max(A.length,B.length)+1, R=[], C=[], p=[], ll=0, i;
  for(i=0;i<W;i++){R.push('');C.push('');}
  for(i=0;i<W-1;i++){
    var x=A[A.length-1-i], y=B[B.length-1-i], s=(x||0)+(y||0)+ll, t=[];
    if(x!=null) t.push(x); if(y!=null) t.push(y); if(ll) t.push(ll+' que llevaba');
    var q=s%10, n=Math.floor(s/10);
    R[W-1-i]=q;
    p.push('<b>'+cap(lug(i,sc))+':</b> '+t.join(' + ')+(t.length>1?' = '+s:'')+' → escribo <b>'+q+'</b>'+(n?' y llevo <b>'+n+'</b>':''));
    ll=n; if(n) C[W-2-i]=n;
  }
  if(ll){R[0]=ll; p.push('Bajo el <b>'+ll+'</b> que llevaba.');}
  return tabla(W,[{k:'lle',c:C,nc:1},{c:A},{s:'+',c:B,k:'ray'},{c:R,k:'res'}],sc)+lista(p);
}
function resta(a,b,sc){
  var neg=a<b, h=''; if(neg){h='<p>'+val(a,sc)+' es menor que '+val(b,sc)+', así que la respuesta es negativa: resto '+val(b,sc)+' − '+val(a,sc)+' y le pongo el signo −.</p>'; var z=a;a=b;b=z;}
  var A=dig(a,sc?sc+1:1), W=A.length, B=dig(b,sc?sc+1:1), t=A.slice(), us=[], R=[], p=[], i;
  for(i=W-1;i>=0;i--){
    var y=B[B.length-(W-i)], pre='', L=lug(W-1-i,sc);
    if(y==null) y=0;
    if(t[i]<y){
      var j=i-1; while(t[j]===0) j--;
      var antes=t[i]; t[j]--; for(var k=j+1;k<i;k++) t[k]=9; t[i]+=10;
      pre='a '+antes+' no le puedo quitar '+y+'. Pido prestado 1 a las '+lug(W-1-j,sc)+' (queda '+t[j]+')'+(i-j>1?'; los ceros del medio se vuelven 9':'')+': ';
    }
    us[i]=t[i]; R[i]=t[i]-y;
    p.push('<b>'+cap(L)+':</b> '+pre+(B[B.length-(W-i)]==null?'bajo el <b>'+t[i]+'</b>':t[i]+' − '+y+' = <b>'+R[i]+'</b>'));
  }
  var pr=us.map(function(v,k){return v!==A[k]?v:'';}), hay=pr.some(function(v){return v!=='';});
  for(i=0;i<W-1-(sc||0)&&R[i]===0;i++) R[i]='';
  var rows=[{c:A.map(function(v,k){return us[k]!==v?{v:v,c:'tach'}:v;})},{s:'−',c:B,k:'ray'},{c:R,k:'res',s:neg?'−':''}];
  if(hay) rows.unshift({k:'lle',c:pr,nc:1});
  return h+tabla(W,rows,sc)+lista(p);
}
function mult(a,b,sc){
  if(!sc&&String(b).length>String(a).length){var z=a;a=b;b=z;}
  var A=dig(a,sc?sc+1:1), B=dig(b), W=String(a*b).length, p=[], rows=[], ll1=[], m=B.length, i, j;
  W=Math.max(W,A.length+(m>1?1:0),B.length,sc?sc+1:1);
  for(i=0;i<W;i++) ll1.push('');
  for(j=0;j<m;j++){
    var y=B[m-1-j], ll=0, t=[], par=dig(a*y);
    if(y===0){ if(m>1) p.push('× 0: toda la fila es 0, la salto y corro un lugar.'); continue; }
    for(i=0;i<A.length;i++){
      var x=A[A.length-1-i], s=x*y+ll, ult=i===A.length-1;
      var txt=y+' × '+x+' = '+(x*y)+(ll?', + '+ll+' que llevaba = '+s:'');
      if(ult) t.push(txt+' → escribo <b>'+s+'</b>');
      else {t.push(txt+' → escribo <b>'+(s%10)+'</b>'+(s>9?', llevo <b>'+Math.floor(s/10)+'</b>':'')); if(m===1&&s>9) ll1[W-2-i]=Math.floor(s/10);}
      ll=Math.floor(s/10);
    }
    if(m>1) p.push('<b>Por '+y+' ('+lug(j)+')</b>'+(j?', corro '+j+(j>1?' lugares':' lugar'):'')+':<br>'+t.join('<br>')); else p=p.concat(t);
    if(m>1){for(i=0;i<j;i++) par.push({v:0,c:'gris'}); rows.push({c:par,nc:1});}
  }
  var R=dig(a*b,sc?sc+1:1), all=[{c:A},{s:'×',c:B,k:'ray',nc:1}];
  if(m===1&&ll1.some(function(v){return v!=='';})) all.unshift({k:'lle',c:ll1,nc:1});
  if(rows.length>1){rows[rows.length-1].k='ray'; rows[rows.length-1].s='+'; all=all.concat(rows); p.push('Sumo las filas: <b>'+val(a*b,sc)+'</b>');}
  all.push({c:R,k:'res'});
  if(sc) p.push('El precio tiene 2 decimales: cuento 2 lugares y pongo la coma → <b>'+U.money(a*b)+'</b>');
  return tabla(W,all,sc)+lista(p);
}
function divi(a,b,dec){
  var A=dig(a), n=A.length, W=n+(dec||0), q='', cur=0, i=0, p=[], filas=[], coma=false;
  function fila(v,fin,k,sg){var s=String(v).split(''), c=[], x; for(x=0;x<W;x++) c.push(''); for(x=0;x<s.length;x++) c[fin-s.length+1+x]=s[x]; if(sg) c[fin-s.length]={v:'−',c:'sgm'}; return {c:c,k:k||''};}
  while(i<n-1&&+String(a).slice(0,i+1)<b) i++;
  cur=+String(a).slice(0,i+1);
  W=Math.max(W,1); var top=A.slice(); while(top.length<W) top.push('');
  filas.push({c:top});
  if(cur<b&&!dec) return {h:'<p>'+a+' es menor que '+b+': no alcanza ni para 1. Cociente <b>0</b> y resto <b>'+a+'</b>.</p>'};
  var primera=true;
  for(;;){
    var d=Math.floor(cur/b), r=cur-d*b;
    q+=d;
    p.push((primera?'Tomo <b>'+cur+'</b>. ':'')+'¿Cuántas veces entra '+b+' en '+cur+'? <b>'+d+'</b> '+(d===1?'vez':'veces')+' ('+d+' × '+b+' = '+d*b+'). '+cur+' − '+d*b+' = <b>'+r+'</b>');
    if(d>0||primera) filas.push(fila(d*b,i,'ray',true));
    primera=false;
    var mas=i<n-1, conDec=!mas&&dec&&r>0&&i<n-1+dec;
    if(!mas&&!conDec){ if(d===0&&filas.length>2) filas.pop(); filas.push(fila(r,i,'res')); cur=r; break; }
    i++;
    if(mas){cur=r*10+A[i]; p.push('Bajo el '+A[i]+': queda <b>'+cur+'</b>');}
    else{
      if(!coma){coma=true; q+=','; p.push('Sobran '+r+': pongo la <b>coma</b> en el cociente y agrego un 0 → <b>'+r*10+'</b>');}
      else p.push('Agrego otro 0 → <b>'+r*10+'</b>');
      cur=r*10;
    }
    if(d>0||filas.length>1){ if(d===0&&filas.length>1) filas.pop(); filas.push(fila(cur,i)); }
  }
  p.push('Cociente <b>'+q+'</b>'+(cur?' y resto <b>'+cur+'</b>. Compruebo: '+q+' × '+b+' + '+cur+' = '+a:'. Compruebo: '+q+' × '+b+' = '+a));
  return {h:'<div class="divl">'+tabla(W,filas,0)+'<div class="casa"><div class="dvs">'+b+'</div><div class="coc">'+q+'</div></div></div>'+lista(p),q:q,r:cur};
}
S._divi=divi;
S.paso=function(e){
  var h=e.txt?'<p>'+e.txt+'</p>':'';
  if(!e.op) return h;
  var sg={'+':'+','-':'−','x':'×','/':'÷'}[e.op], sc=e.sc||0;
  h+='<div class="solt">'+val(e.a,sc)+' '+sg+' '+((e.op==='+'||e.op==='-')?val(e.b,sc):U.fmtN(e.b))+'</div>';
  if(e.op==='+') return h+suma(e.a,e.b,sc);
  if(e.op==='-') return h+resta(e.a,e.b,sc);
  if(e.op==='x') return h+mult(e.a,e.b,sc);
  return h+divi(e.a,e.b,e.dec||0).h;
};
/* truco de las tablas: partir en 5 y lo que falta */
S.tabla=function(a,b){
  var p=a*b;
  if(b>5&&b!==10) return a+' × '+b+' = '+a+' × 5 + '+a+' × '+(b-5)+' = '+a*5+' + '+a*(b-5)+' = <b>'+p+'</b>';
  if(b===10) return 'Por 10: agrego un 0 → '+a+' × 10 = <b>'+p+'</b>';
  var s=[]; for(var i=1;i<=b;i++) s.push(a*i);
  return 'Cuento de '+a+' en '+a+': '+s.join(', ')+' → '+a+' × '+b+' = <b>'+p+'</b>';
};
S.html=function(ex){return ex.map(S.paso).join('<hr>');};
/* pasos de un ejercicio; las hojas guardadas antes de esta versión no traen "ex" */
S.de=function(it){
  if(it.ex) return it.ex;
  if('+-x/'.indexOf(it.s)<0||typeof it.p[0]!=='string') return null;
  var m=it.p[0].match(/^(\d+) . (\d+) =$/);
  return m?[{op:it.s,a:+m[1],b:+m[2],dec:it.s==='/'&&it.f[0].dec?2:0}]:null;
};
window.SOL=S;
})();
