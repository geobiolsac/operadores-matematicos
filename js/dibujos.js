/* Dibujos SVG de los ejercicios. Todo con colores fijos: la hoja siempre es blanca. */
(function(){
'use strict';
var U=window.U, D={};
var INK='#222', AZ='#1f4e9c', CEL='#4a90d9', SUAVE='#c8c8c8';

function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function P(x){return Math.round(x*10)/10;}
function svg(w,h,body){
  return '<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" xmlns="http://www.w3.org/2000/svg" '+
    'font-family="Andika,Segoe UI,system-ui,sans-serif" role="img">'+body+'</svg>';
}
function line(x1,y1,x2,y2,c,w,extra){return '<line x1="'+P(x1)+'" y1="'+P(y1)+'" x2="'+P(x2)+'" y2="'+P(y2)+'" stroke="'+c+'" stroke-width="'+w+'"'+(extra||'')+'/>';}
function text(x,y,s,o){
  o=o||{};
  return '<text x="'+P(x)+'" y="'+P(y)+'" font-size="'+(o.fs||12)+'" text-anchor="'+(o.a||'middle')+'"'+
    (o.b?' font-weight="700"':'')+' fill="'+(o.c||INK)+'">'+esc(s)+'</text>';
}

/* ---------- reloj de agujas ---------- */
D.reloj=function(h,m){
  var c=60, b='<circle cx="60" cy="60" r="55" fill="#fff" stroke="#333" stroke-width="3"/>', i, a;
  for(i=0;i<60;i++){
    a=i*6*Math.PI/180; var l=i%5?3:7;
    b+=line(c+53*Math.sin(a),c-53*Math.cos(a),c+(53-l)*Math.sin(a),c-(53-l)*Math.cos(a),'#333',i%5?1:2);
  }
  for(i=1;i<=12;i++){a=i*30*Math.PI/180; b+=text(c+40*Math.sin(a),c-40*Math.cos(a)+4.5,i,{fs:13,b:1});}
  var ah=((h%12)+m/60)*30*Math.PI/180, am=m*6*Math.PI/180;
  b+=line(c,c,c+27*Math.sin(ah),c-27*Math.cos(ah),'#c0392b',5,' stroke-linecap="round"');
  b+=line(c,c,c+45*Math.sin(am),c-45*Math.cos(am),AZ,3,' stroke-linecap="round"');
  b+='<circle cx="60" cy="60" r="4" fill="#222"/>';
  return svg(120,120,b);
};

/* ---------- fracción pintada ---------- */
D.fraccion=function(n,d,forma){
  var b='', i, F=CEL, E='#fff';
  if(forma==='circ'){
    var r=44;
    for(i=0;i<d;i++){
      var a0=i*2*Math.PI/d-Math.PI/2, a1=(i+1)*2*Math.PI/d-Math.PI/2;
      b+='<path d="M50 50 L'+P(50+r*Math.cos(a0))+' '+P(50+r*Math.sin(a0))+' A'+r+' '+r+' 0 0 1 '+
        P(50+r*Math.cos(a1))+' '+P(50+r*Math.sin(a1))+' Z" fill="'+(i<n?F:E)+'" stroke="#333" stroke-width="2"/>';
    }
    return svg(100,100,b);
  }
  if(forma==='rejilla'){
    var cols=d/2, cw=Math.min(28,150/cols), pint=U.shuffle(Array.apply(null,{length:d}).map(function(_,k){return k;})).slice(0,n);
    for(i=0;i<d;i++){
      var x=2+(i%cols)*cw, y=2+Math.floor(i/cols)*28;
      b+='<rect x="'+P(x)+'" y="'+y+'" width="'+P(cw)+'" height="28" fill="'+(pint.indexOf(i)>=0?F:E)+'" stroke="#333" stroke-width="2"/>';
    }
    return svg(Math.ceil(cols*cw+4),60,b);
  }
  var W=160, w=W/d;
  for(i=0;i<d;i++) b+='<rect x="'+P(2+i*w)+'" y="2" width="'+P(w)+'" height="34" fill="'+(i<n?F:E)+'" stroke="#333" stroke-width="2"/>';
  return svg(164,38,b);
};

/* ---------- ángulo entre dos rayos (grados) ---------- */
D.angulo=function(alfa,rot){
  var cx=70, cy=62, L=52, a0=rot*Math.PI/180, a1=(rot+alfa)*Math.PI/180, r=17;
  var b=line(cx,cy,cx+L*Math.cos(a0),cy-L*Math.sin(a0),AZ,3.5,' stroke-linecap="round"')+
        line(cx,cy,cx+L*Math.cos(a1),cy-L*Math.sin(a1),AZ,3.5,' stroke-linecap="round"');
  b+='<path d="M'+P(cx+r*Math.cos(a0))+' '+P(cy-r*Math.sin(a0))+' A'+r+' '+r+' 0 0 0 '+
     P(cx+r*Math.cos(a1))+' '+P(cy-r*Math.sin(a1))+'" fill="none" stroke="#c0392b" stroke-width="2"/>';
  b+='<circle cx="'+cx+'" cy="'+cy+'" r="3.5" fill="#222"/>';
  return svg(140,124,b);
};

/* ---------- dos líneas: 'par' paralelas, 'perp' perpendiculares, 'nin' ninguna ---------- */
D.lineas=function(tipo){
  var cx=75, cy=70, th=U.rnd(0,179)*Math.PI/180, L=46;
  function seg(x,y,a,l){return line(x-l*Math.cos(a),y+l*Math.sin(a),x+l*Math.cos(a),y-l*Math.sin(a),AZ,3.5,' stroke-linecap="round"');}
  var b;
  if(tipo==='par'){
    var off=U.rnd(16,24), nx=-Math.sin(th), ny=Math.cos(th);
    b=seg(cx+off*nx,cy-off*ny,th,L)+seg(cx-off*nx+U.rnd(-8,8)*Math.cos(th),cy+off*ny,th,L*U.pick([1,.8,.65]));
  }else{
    var t2=th+(tipo==='perp'?Math.PI/2:U.pick([1,-1])*U.rnd(28,58)*Math.PI/180);
    var s=U.pick([-20,0,20]), px=cx+s*Math.cos(th), py=cy-s*Math.sin(th), sh=U.pick([0,15,-15]);
    b=seg(cx,cy,th,L)+seg(px+sh*Math.cos(t2),py-sh*Math.sin(t2),t2,28);
  }
  return svg(150,140,b);
};

/* ---------- polígono (lista de puntos en caja 0..120 x 0..95) ---------- */
D.poligono=function(pts){
  var d=pts.map(function(p,i){return (i?'L':'M')+P(p[0]+4)+' '+P(p[1]+4);}).join(' ')+' Z';
  return svg(128,100,'<path d="'+d+'" fill="#fdf2c4" stroke="#333" stroke-width="3" stroke-linejoin="round"/>');
};
D.regular=function(n,rot){
  var pts=[];
  for(var i=0;i<n;i++){var a=rot+i*2*Math.PI/n; pts.push([60+44*Math.cos(a),48+44*Math.sin(a)]);}
  return D.poligono(pts);
};

/* ---------- figura en cuadrícula: W x H cuadritos, cut = esquina sup. der. que se quita ---------- */
D.cuadricula=function(W,H,cut){
  var c=18, o=4, b='', x, y;
  for(y=0;y<H;y++) for(x=0;x<W;x++){
    var dentro=!(cut&&x>=W-cut.a&&y<cut.b);
    if(dentro) b+='<rect x="'+(o+x*c)+'" y="'+(o+y*c)+'" width="'+c+'" height="'+c+'" fill="#bfe0ff"/>';
  }
  for(x=0;x<=W;x++) b+=line(o+x*c,o,o+x*c,o+H*c,SUAVE,1);
  for(y=0;y<=H;y++) b+=line(o,o+y*c,o+W*c,o+y*c,SUAVE,1);
  var pts=cut?[[0,0],[W-cut.a,0],[W-cut.a,cut.b],[W,cut.b],[W,H],[0,H]]:[[0,0],[W,0],[W,H],[0,H]];
  b+='<path d="'+pts.map(function(p,i){return (i?'L':'M')+(o+p[0]*c)+' '+(o+p[1]*c);}).join(' ')+' Z" fill="none" stroke="'+AZ+'" stroke-width="3"/>';
  return svg(W*c+2*o,H*c+2*o,b);
};

/* ---------- rectángulo con medidas escritas ---------- */
D.rectMed=function(l,a,un){
  var k=Math.min(130/l,70/a), w=l*k, h=a*k, b='';
  b+='<rect x="10" y="8" width="'+P(w)+'" height="'+P(h)+'" fill="#fdf2c4" stroke="#333" stroke-width="3"/>';
  b+=text(10+w/2,8+h+16,l+' '+un,{fs:13,b:1});
  b+=text(10+w+6,8+h/2+4,a+' '+un,{fs:13,b:1,a:'start'});
  return svg(Math.ceil(w+60),Math.ceil(h+30),b);
};

/* ---------- gráfico de barras ---------- */
D.barras=function(titulo,cats,vals,paso){
  var W=380, H=236, L=36, T=28, B=40, hp=H-T-B, top=Math.max.apply(null,vals);
  var ymax=Math.ceil((top+paso*0.5)/paso)*paso, nl=ymax/paso, b='';
  var cada=nl>10?2:1;
  b+=text(W/2,17,titulo,{fs:14,b:1});
  for(var i=0;i<=nl;i++){
    var y=T+hp-i*hp/nl;
    b+=line(L,y,W-8,y,i?'#e2e2e2':'#333',i?1:2);
    if(i%cada===0) b+=text(L-5,y+4,i*paso,{fs:11,a:'end'});
  }
  b+=line(L,T,L,T+hp,'#333',2);
  var n=cats.length, sw=(W-8-L)/n, bw=Math.min(46,sw*0.6), cols=['#4a90d9','#e8833a','#4caf50','#9c5cc4','#e04f5f','#d4a017'];
  cats.forEach(function(c,k){
    var x=L+k*sw+(sw-bw)/2, h=vals[k]*hp/ymax;
    b+='<rect x="'+P(x)+'" y="'+P(T+hp-h)+'" width="'+P(bw)+'" height="'+P(h)+'" fill="'+cols[k%cols.length]+'" stroke="#333" stroke-width="1"/>';
    b+=text(x+bw/2,T+hp+16,c,{fs:12,b:1});
  });
  return svg(W,H,b);
};

/* ---------- monedas y billetes peruanos (valores en céntimos) ---------- */
D.dinero=function(lista){
  var x=6, y=6, rowH=0, b='', W=250;
  lista.forEach(function(v){
    var billete=v>=1000, w=billete?66:38, h=billete?34:38;
    if(x+w>W-4){x=6; y+=rowH+6; rowH=0;}
    if(billete){
      var col={1000:'#c8e6c9',2000:'#ffe0b2',5000:'#f8bbd0',10000:'#bbdefb'}[v]||'#c8e6c9';
      b+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" fill="'+col+'" stroke="#2e7d32" stroke-width="2"/>';
      b+=text(x+w/2,y+22,'S/ '+v/100,{fs:13,b:1});
    }else{
      var cx=x+19, cy=y+19;
      b+='<circle cx="'+cx+'" cy="'+cy+'" r="18" fill="'+(v<100?'#e3b448':'#cfcfcf')+'" stroke="#7a6a3a" stroke-width="2"/>';
      if(v>=200) b+='<circle cx="'+cx+'" cy="'+cy+'" r="12" fill="#e3b448" stroke="#7a6a3a" stroke-width="1"/>';
      b+=text(cx,cy+4,v<100?v+'c':'S/'+v/100,{fs:v<100?11:10,b:1});
    }
    x+=w+6; rowH=Math.max(rowH,h);
  });
  return svg(W,y+rowH+6,b);
};

/* una sola moneda o billete (para arrastrar) */
D.pieza=function(v){
  if(v>=1000){
    var col={1000:'#c8e6c9',2000:'#ffe0b2',5000:'#f8bbd0',10000:'#bbdefb'}[v];
    return svg(66,34,'<rect x="1" y="1" width="64" height="32" rx="4" fill="'+col+'" stroke="#2e7d32" stroke-width="2"/>'+text(33,22,'S/ '+v/100,{fs:13,b:1}));
  }
  return svg(38,38,'<circle cx="19" cy="19" r="18" fill="'+(v<100?'#e3b448':'#cfcfcf')+'" stroke="#7a6a3a" stroke-width="2"/>'+
    (v>=200?'<circle cx="19" cy="19" r="12" fill="#e3b448" stroke="#7a6a3a" stroke-width="1"/>':'')+
    text(19,23,v<100?v+'c':'S/'+v/100,{fs:v<100?11:10,b:1}));
};

/* ---------- modelo de barras de Singapur ----------
   rows: [{n:'Ana', segs:[{v:245,l:'245'},{v:378,l:'?',d:true}]}]
   llaves: [{r:0, a:0, b:623, l:'?', pos:'t'|'b'}]   (a y b en unidades del problema)
   der: [{r:0, l:'Total: ?'}] texto a la derecha de una fila */
D.modelo=function(spec){
  var X0=62, BW=210, s=BW/spec.max, RH=58, b='', cols=['#ffd27f','#9fd3ff','#b5e7a0','#f7b6c8'];
  spec.rows.forEach(function(r,ri){
    var y=ri*RH+18, x=X0;
    b+=text(X0-6,y+17,r.n,{fs:12,b:1,a:'end'});
    r.segs.forEach(function(sg,si){
      var w=sg.v*s;
      if(sg.d) b+='<rect x="'+P(x)+'" y="'+y+'" width="'+P(w)+'" height="24" fill="#fff" stroke="#333" stroke-width="1.5" stroke-dasharray="4 3"/>';
      else b+='<rect x="'+P(x)+'" y="'+y+'" width="'+P(w)+'" height="24" fill="'+(sg.c||cols[si%cols.length])+'" stroke="#333" stroke-width="1.5"/>';
      if(sg.l!=null&&sg.l!==''){
        var cabe=w>=String(sg.l).length*7+6;
        b+=text(x+w/2,cabe?y+16:y-4,sg.l,{fs:12,b:1});
      }
      x+=w;
    });
  });
  (spec.llaves||[]).forEach(function(k){
    var y=k.r*RH+18, x1=X0+k.a*s, x2=X0+k.b*s, yy=k.pos==='t'?y-6:y+30, dy=k.pos==='t'?5:-5;
    b+='<path d="M'+P(x1)+' '+P(yy+dy)+' L'+P(x1)+' '+P(yy)+' L'+P(x2)+' '+P(yy)+' L'+P(x2)+' '+P(yy+dy)+'" fill="none" stroke="#c0392b" stroke-width="2"/>';
    b+=text((x1+x2)/2,k.pos==='t'?yy-4:yy+14,k.l,{fs:13,b:1,c:'#c0392b'});
  });
  (spec.der||[]).forEach(function(t){
    b+=text(X0+BW+6,t.r*RH+18+17,t.l,{fs:12,b:1,a:'start',c:'#c0392b'});
  });
  return svg(X0+BW+(spec.der&&spec.der.length?70:12),spec.rows.length*RH+12,b);
};

window.D=D;
})();
