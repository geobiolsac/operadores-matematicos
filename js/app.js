/* Operadores Matemáticos — motor de la hoja, premios y paneles. */
(function(){
'use strict';
var U=window.U, T=window.TEMAS, W=window.TALLER, SOL=window.SOL, DRIVE=window.DRIVE, INFORME=window.INFORME, CONTRA=window.CONTRA;
var $=function(id){return document.getElementById(id);};
function el(tag,cls,txt){var e=document.createElement(tag); if(cls)e.className=cls; if(txt!=null)e.textContent=txt; return e;}
var KEY='sumasRestasV1';
var OPS={'+':'+','-':'−','x':'×','/':'÷'};
var OPNAME={'+':'Sumas','-':'Restas','x':'Multiplicaciones','/':'Divisiones'};
var OPCODES=['+','-','x','/'];
var TABS=['op','mix','3A','3B'];

/* ===================== catálogo de premios ===================== */
var AC=null;
function ctx(){ if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==='suspended') AC.resume(); return AC; }
function note(f,t0,dur,type,vol){
  var c=ctx(),o=c.createOscillator(),g=c.createGain(),t=c.currentTime+t0;
  o.type=type||'sine'; o.frequency.setValueAtTime(f,t);
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol||.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t+dur+.05);
}
function seq(freqs,step,dur,type,vol){freqs.forEach(function(f,i){if(f) note(f,i*step,dur,type,vol);});}
function clap(){
  var c=ctx(), len=c.sampleRate*.12;
  for(var k=0;k<22;k++){
    var b=c.createBuffer(1,len,c.sampleRate), d=b.getChannelData(0);
    for(var i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);
    var s=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain();
    s.buffer=b; f.type='bandpass'; f.frequency.value=1600+Math.random()*1200; g.gain.value=.5;
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(c.currentTime+k*.09+Math.random()*.05);
  }
}
var SOUNDS={
  campanas:{n:'Campanitas',e:'🔔',cost:0,play:function(){seq([784,988,1175,1568],.13,.6,'sine',.25);}},
  fanfarria:{n:'Fanfarria',e:'🎺',cost:15,play:function(){seq([523,523,523,659,784,1047],.14,.35,'sawtooth',.12);}},
  arcade:{n:'Arcade',e:'👾',cost:20,play:function(){seq([392,523,659,784,1047,1319,1047,1319],.07,.18,'square',.12);}},
  magia:{n:'Magia',e:'🪄',cost:25,play:function(){seq([1047,1319,1568,2093,2637,3136],.09,.5,'triangle',.18);}},
  victoria:{n:'Victoria',e:'🏁',cost:30,play:function(){seq([392,494,587,784,0,587,784],.16,.4,'square',.1);}},
  aplausos:{n:'Aplausos',e:'👏',cost:35,play:function(){clap();}}
};
var BGS={
  crema:{n:'Crema',cost:0,bg:'#fbf6ea',card:'#fff',ink:'#222',line:'#cdbf9f'},
  cielo:{n:'Cielo',cost:10,bg:'#dff1ff',card:'#fff',ink:'#1b2a3a',line:'#9cc4e6'},
  menta:{n:'Menta',cost:10,bg:'#dff7e8',card:'#fff',ink:'#17301f',line:'#9bd2ae'},
  lavanda:{n:'Lavanda',cost:15,bg:'#ece6fb',card:'#fff',ink:'#2a2140',line:'#bba9e6'},
  atardecer:{n:'Atardecer',cost:25,bg:'linear-gradient(160deg,#ffd9b8,#ffb7c5)',card:'#fff',ink:'#33201f',line:'#e8a08f'},
  noche:{n:'Noche',cost:30,bg:'#14182b',card:'#1f2540',ink:'#f2f2fa',line:'#3a4170'},
  espacio:{n:'Espacio',cost:40,bg:'linear-gradient(160deg,#0b1026,#2a1a52)',card:'#1b1f3d',ink:'#f2f2fa',line:'#4a3f8a'}
};
var AVATARS=[['🦊',0],['🐼',5],['🦁',10],['🐯',10],['🦄',15],['🐲',20],['🚀',20],['🤖',25],['🦖',25],['🥷',30],['🧙',30],['🦸',40]];
var FXS={
  confeti:{n:'Confeti',cost:0,e:['🎊','🎉','✨']},
  estrellas:{n:'Estrellas',cost:10,e:['⭐','🌟','✨']},
  globos:{n:'Globos',cost:15,e:['🎈']},
  fuegos:{n:'Fuegos',cost:20,e:['🎆','🎇','✨']},
  dinos:{n:'Dinos',cost:25,e:['🦖','🦕','🥚']},
  cohetes:{n:'Cohetes',cost:30,e:['🚀','🌠','🛸']}
};
var NFONTS=[['Bangers',0],['Fredoka',5],['Lilita One',10],['Chewy',10],['Boogaloo',15],['Permanent Marker',15],['Titan One',15],['Baloo 2',15],['Sniglet',20],['Gochi Hand',20],['Luckiest Guy',20],['Bungee',25],['Caveat Brush',25],['Pacifico',30],['Shrikhand',30],['Press Start 2P',35],['Rubik Bubbles',40],['Rubik Wet Paint',50]];

var MEDALS=[
  {g:'Generales',id:'first',e:'🌟',n:'Primera hoja',d:'Terminó su primera hoja',t:function(s){return s.c.sheets>=1;}},
  {g:'Generales',id:'s5',e:'📖',n:'5 hojas',d:'Terminó 5 hojas',t:function(s){return s.c.sheets>=5;}},
  {g:'Generales',id:'s25',e:'📚',n:'25 hojas',d:'Terminó 25 hojas',t:function(s){return s.c.sheets>=25;}},
  {g:'Generales',id:'s100',e:'🏆',n:'100 hojas',d:'Terminó 100 hojas',t:function(s){return s.c.sheets>=100;}},
  {g:'Generales',id:'st3',e:'🔥',n:'Racha de 3 días',d:'Practicó 3 días seguidos',t:function(s){return s.streak.best>=3;}},
  {g:'Generales',id:'st7',e:'🌈',n:'Una semana',d:'Practicó 7 días seguidos',t:function(s){return s.streak.best>=7;}},
  {g:'Generales',id:'tab',e:'🎮',n:'Tiempo de tablet',d:'Ganó tiempo de tablet',t:function(s){return s.c.pass>=1;}},
  {g:'Generales',id:'tab10',e:'🕹️',n:'Gamer del cálculo',d:'Ganó tablet 10 veces',t:function(s){return s.c.pass>=10;}},
  {g:'Generales',id:'p45',e:'💯',n:'Hoja perfecta',d:'Todo bien en una hoja',t:function(s){return s.c.perfect>=1;}},
  {g:'Generales',id:'p3',e:'👑',n:'Tres perfectas',d:'3 hojas perfectas',t:function(s){return s.c.perfect>=3;}},
  {g:'Generales',id:'exam',e:'🎓',n:'Examen aprobado',d:'Aprobó en modo examen',t:function(s){return s.c.passExam>=1;}},
  {g:'Generales',id:'fast',e:'⚡',n:'Rayo',d:'Aprobó una hoja de 45 en menos de 5 minutos',t:function(s){return s.c.fast>=1;}},
  {g:'Generales',id:'e50',e:'💫',n:'50 estrellas',d:'Juntó 50 estrellas',t:function(s){return s.stars>=50;}},
  {g:'Generales',id:'e200',e:'🌠',n:'200 estrellas',d:'Juntó 200 estrellas',t:function(s){return s.stars>=200;}},
  {g:'Operaciones',id:'o+',e:'➕',n:'Rey de la suma',d:'Aprobó una hoja de sumas',t:function(s){return s.c.passOp['+']>=1;}},
  {g:'Operaciones',id:'o-',e:'➖',n:'Rey de la resta',d:'Aprobó una hoja de restas',t:function(s){return s.c.passOp['-']>=1;}},
  {g:'Operaciones',id:'ox',e:'✖️',n:'Rey de la multiplicación',d:'Aprobó una hoja de multiplicaciones',t:function(s){return s.c.passOp.x>=1;}},
  {g:'Operaciones',id:'o/',e:'➗',n:'Rey de la división',d:'Aprobó una hoja de divisiones',t:function(s){return s.c.passOp['/']>=1;}},
  {g:'Operaciones',id:'neg',e:'🧊',n:'Bajo cero',d:'Aprobó con números negativos',t:function(s){return s.c.passNeg>=1;}},
  {g:'Operaciones',id:'dec',e:'🎯',n:'Con coma',d:'Aprobó con decimales',t:function(s){return s.c.passDec>=1;}},
  {g:'Operaciones',id:'mix',e:'🌀',n:'Mago de la mezcla',d:'Aprobó una hoja combinada',t:function(s){return s.c.passOp.mix>=1;}},
  {g:'Operaciones',id:'d4',e:'🔢',n:'Cuatro dígitos',d:'Aprobó con números de 4 dígitos',t:function(s){return s.c.pass4>=1;}}
];
[6,7,8,9].forEach(function(n){
  MEDALS.push({g:'3° A',id:'tb'+n,e:'✖️',n:'Tabla del '+n,d:'Aprobó tablas practicando la del '+n+' (con 3 tablas o menos)',t:function(s){return (s.c.tabla[n]||0)>=1;}});
});
MEDALS.push({g:'3° A',id:'ct20',e:'⏱️',n:'Veloz',d:'20 aciertos en el contrarreloj de tablas',t:function(s){return s.c.contra20>=1;}});
MEDALS.push({g:'3° A',id:'ct30',e:'🚀',n:'Supersónico',d:'30 aciertos en el contrarreloj de tablas',t:function(s){return s.c.contra30>=1;}});
T.list.forEach(function(t){
  MEDALS.push({g:t.g==='3A'?'3° A':'3° B',id:'t_'+t.id,e:t.medal.e,n:t.medal.n,d:'Aprobó una hoja de «'+t.n+'»',t:function(s){return !!(s.temas[t.id]&&s.temas[t.id].pass>=1);}});
});
['3A','3B'].forEach(function(g){
  var ids=T.list.filter(function(t){return t.g===g&&!t.repaso&&!t.extra;}).map(function(t){return t.id;});
  MEDALS.push({g:g==='3A'?'3° A':'3° B',id:'f'+g,e:g==='3A'?'🥇':'🏅',n:'Libro '+g.replace('3','3° ')+' completo',d:'Aprobó todos los temas del libro '+g,
    t:function(s){return ids.every(function(id){return s.temas[id]&&s.temas[id].pass>=1;});}});
});

/* nombres de cada habilidad para el panel de padres */
var SKN={'+':'➕ Sumas','-':'➖ Restas','x':'✖️ Multiplicaciones','/':'➗ Divisiones'};
T.list.forEach(function(t){ if(t.s) SKN[t.s]=t.e+' '+t.n; });

/* ===================== datos guardados ===================== */
function newDB(){
  return {v:1,name:'',avatar:'🦊',stars:0,spent:0,streak:{last:'',count:0,best:0},medals:{},
    owned:{sound:['campanas'],bg:['crema'],avatar:['🦊'],fx:['confeti'],font:['Bangers']},sel:{sound:'campanas',bg:'crema',fx:'confeti',font:'Bangers'},
    cfg:{pass:40,tabletMin:30,sound:true},tablet:{earned:0,used:0},
    ops:{'+':{n:0,ok:0},'-':{n:0,ok:0},'x':{n:0,ok:0},'/':{n:0,ok:0}},
    sk:{},temas:{},topt:{},uso:{},rec:{},pin:'',
    c:{sheets:0,perfect:0,pass:0,pass4:0,passExam:0,fast:0,passOp:{'+':0,'-':0,x:0,'/':0,mix:0},passNeg:0,passDec:0,tabla:{},contra:0,contra20:0,contra30:0},
    hist:[],cur:null,
    last:{tab:'op',op:'+',dA:2,dB:2,mode:'practice',mix:null,opts:{neg:false,dec:0},tema:{'3A':'tablas','3B':'hora'}}};
}
var DB;
/* mezcla lo guardado sobre los valores por defecto; los objetos vacíos ({}) son mapas libres y se copian tal cual */
function merge(base,src){
  if(!src||typeof src!=='object') return base;
  Object.keys(base).forEach(function(k){
    if(!(k in src)) return;
    var b=base[k], s=src[k];
    if(Array.isArray(b)) base[k]=Array.isArray(s)?s:b;
    else if(b&&typeof b==='object'){
      if(!Object.keys(b).length) base[k]=(s&&typeof s==='object'&&!Array.isArray(s))?s:b;
      else base[k]=merge(b,s);
    }
    else if(typeof b===typeof s) base[k]=s;
    else if(b===null) base[k]=s;
  });
  return base;
}
function load(){
  var raw=null; try{raw=JSON.parse(localStorage.getItem(KEY));}catch(e){}
  DB=merge(newDB(),raw);
  if(raw&&raw.cur) DB.cur=raw.cur;
  migrar();
}
/* quien tenía marcados todos los tipos de problema recibe también los nuevos */
function migrar(){var p=DB.topt.problemas; if(p&&p.tipos&&p.tipos.join()==='suma,resta,comp,mas,mult,div,veces,dos') delete p.tipos;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB));}catch(e){}}
/* guarda y avisa a Drive que hay progreso nuevo */
function commit(){save(); DRIVE.touch();}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function today(){return ymd(new Date());}
function yesterday(){return ymd(new Date(Date.now()-864e5));}
function balance(){return DB.stars-DB.spent;}
function tabletLeft(){return Math.max(0,DB.tablet.earned-DB.tablet.used);}
/* umbrales escalados al tamaño de la hoja (40/45 -> 14/15) */
function scaled(v,tot){return Math.ceil(v*tot/45-1e-9);}
function passN(tot){return scaled(DB.cfg.pass,tot);}

/* ===================== opciones de cada tema ===================== */
function temaOpts(t,src){
  var o=T.defaults(t), s=src||DB.topt[t.id]||{};
  (t.opts||[]).forEach(function(sp){
    if(!(sp.k in s)) return;
    var v=s[sp.k], vals=(sp.ch||[]).map(function(c){return c[0];});
    if(sp.type==='sel'&&vals.indexOf(v)>=0) o[sp.k]=v;
    else if(sp.type==='multi'&&Array.isArray(v)){var f=v.filter(function(x){return vals.indexOf(x)>=0;}); if(f.length) o[sp.k]=f;}
    else if(sp.type==='check'&&typeof v==='boolean') o[sp.k]=v;
  });
  return o;
}
function allTopt(){var m={}; T.list.forEach(function(t){m[t.id]=temaOpts(t);}); return m;}

/* ===================== crear la hoja ===================== */
var cur=null, timerId=null, running=false;
function defMix(){return {'+':[2,2],'-':[2,2],x:[2,2],'/':[2,2]};}
function genOps(c){
  var list=c.op==='mix'?((c.opts.on&&c.opts.on.length)?c.opts.on:OPCODES):[c.op], seqOps=[];
  for(var i=0;i<45;i++) seqOps.push(list[i%list.length]);
  if(c.op==='mix') U.shuffle(seqOps);
  return U.genN(45,function(i){
    var op=seqOps[i];
    return c.op==='mix'?T.opItem(op,c.mix[op][0],c.mix[op][1],c.opts):T.opItem(op,c.dA,c.dB,c.opts);
  });
}
function newCur(c){
  var b={k:c.k,mode:c.mode,name:DB.name,date:today(),secs:0,done:false,result:null};
  if(c.k==='tema'){
    var t=T.byId[c.tema], o=temaOpts(t,c.topt), res=t.gen(o,allTopt());
    b.tema=t.id; b.topt=o; b.items=res.items; b.bl=res.bl; b.title=t.title; b.bar=t.bar; b.label=t.e+' '+t.label(o);
    return b;
  }
  var opts=c.opts||{neg:false,dec:0}, dA=c.dA, dB=c.dB, mix=null;
  if(c.k==='mix'){
    mix=c.mix||defMix(); var m=0;
    ((opts.on&&opts.on.length)?opts.on:OPCODES).forEach(function(k){m=Math.max(m,mix[k][0],mix[k][1]);});
    dA=dB=m;
  }
  b.op=c.k==='mix'?'mix':c.op; b.dA=dA; b.dB=dB; b.mix=mix; b.opts=opts;
  b.items=genOps({op:b.op,dA:dA,dB:dB,mix:mix,opts:opts});
  b.bl=[0,1,2,3,4].map(function(){return {t:null,vis:null,n:9};});
  b.title=b.op==='mix'?'Operaciones combinadas':OPNAME[b.op];
  b.bar='Completa la respuesta:';
  b.label=(b.op==='mix'?'🌀 Combinado':OPS[b.op]+' '+dA+'×'+dB+' díg.')+(opts.neg&&(b.op==='-'||b.op==='mix')?' · negativos':'')+(opts.dec&&(b.op==='/'||b.op==='mix')?' · decimales':'');
  return b;
}
function tot(){return cur.items.length;}

/* ===================== respuestas ===================== */
function rightF(f){
  if(W.es(f)) return W.right(f);
  if(f.t==='ch') return f.ans===f.r;
  var n=String(f.ans).replace(',','.');
  return /^-?\d+(\.\d+)?$/.test(n)&&Math.abs(Number(n)-f.r)<1e-9;
}
function fullF(f){if(W.es(f)) return W.full(f,cur.mode==='exam'); return f.ans!==''&&!(f.t==='num'&&/^-?$|,$/.test(f.ans));}
function filled(it){return it.f.every(fullF);}
function isRight(it){
  if(it.f.every(rightF)) return true;
  if(!it.fq) return false; /* fracciones: también vale una equivalente (1/2 = 2/4) */
  var n=+it.f[0].ans, d=+it.f[1].ans; return filled(it)&&d>0&&n*it.f[1].r===it.f[0].r*d;
}
function sig(it){return it.f.map(function(f){return f.ans;}).join('|');}
function solText(it){return it.sol||it.f.map(function(f){return f.rs;}).join(' · ');}
function started(){return cur&&!cur.done&&cur.items.some(function(i){return i.f.some(function(f){return f.ans!=='';});});}
function fmt(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function startTimer(){
  if(running||cur.done) return; running=true;
  clearInterval(timerId);
  timerId=setInterval(function(){ if(!running||cur.done) return; cur.secs++; $('timer').textContent='⏱️ '+fmt(cur.secs); if(cur.secs%10===0) save(); },1000);
}
function stopTimer(){running=false; clearInterval(timerId);}

/* ===================== pintar la hoja ===================== */
var inputs=[], cells=[];
function renderSheet(){
  var sh=$('sheet'); sh.textContent=''; inputs=[]; cells=[];
  $('title').textContent=cur.title; $('barTxt').textContent=cur.bar||'Completa la respuesta:';
  $('nm').value=cur.name||''; $('dt').value=cur.date; $('notaTot').textContent=tot();
  $('hint').textContent=hintText();
  var idx=0;
  cur.bl.forEach(function(b){
    var w=el('div','bwrap');
    if(b.t) w.appendChild(el('div','btit',b.t));
    if(b.vis){var v=el('div','bvis'); v.innerHTML=b.vis; w.appendChild(v);}
    var its=cur.items.slice(idx,idx+b.n), card=its.some(function(x){return x.card||x.vis;});
    var blk=el('div','blk'+(card?' cards':'')); blk.dataset.n=its.length;
    if(card) blk.style.setProperty('--cw',Math.max.apply(null,its.map(function(x){return x.cw||200;}))+'px');
    its.forEach(function(it,k){blk.appendChild(renderItem(it,idx+k,card));});
    w.appendChild(blk); sh.appendChild(w); idx+=b.n;
  });
  for(var i=0;i<tot();i++) paintMark(i);
  layout(false); updateProg(); updateKp();
  $('timer').textContent='⏱️ '+fmt(cur.secs);
  $('bFinish').textContent=cur.mode==='exam'?'📝 Entregar examen':'🏁 Terminar';
  $('bFinish').hidden=cur.done;
  $('notaTxt').textContent=cur.done?cur.result.ok:'____';
}
function renderItem(it,i,card){
  var cell=el('div','it'+(card?' cardit':'')); cell.dataset.i=i;
  if(it.vis){var v=el('div','vis'); v.innerHTML=it.vis; cell.appendChild(v);}
  var q=el('div','q');
  it.p.forEach(function(p){q.appendChild(renderPart(p,it,i));});
  q.appendChild(el('span','mk')); q.appendChild(el('span','fix'));
  if(SOL.de(it)){
    var sb=el('button','solb noprint',card?'🔍 ¿Cómo se hace?':'🔍'); sb.type='button'; sb.hidden=true; sb.setAttribute('aria-label','Ver cómo se resuelve');
    sb.addEventListener('mousedown',function(e){e.preventDefault();}); sb.addEventListener('click',function(){verSol(it);}); q.appendChild(sb);
  }
  cell.appendChild(q); cells.push(cell);
  return cell;
}
function verSol(it){
  openModal('🔍 Paso a paso',function(b){var d=el('div','sol'); d.innerHTML=SOL.html(SOL.de(it)); b.appendChild(d); b.appendChild(el('p','solr','Respuesta: '+solText(it)));});
}
function widget(it,i,fi){
  var f=it.f[fi], w=W.build(f,{
    practice:function(){return cur.mode==='practice';},
    locked:function(){return cur.done||it.st==='ok';},
    done:function(){return cur.done;},
    set:function(v){f.ans=v; startTimer(); if(cur.mode==='practice'&&it.st==='bad'){it.st=''; it.checked=''; paintMark(i);} updateProg(); if(f.t==='mb'&&cur.mode==='practice'&&filled(it)) setTimeout(function(){check(i,true);},0); save();},
    send:function(){if(filled(it)) check(i,true);}
  });
  w._fi=fi; return w;
}
function renderPart(p,it,i){
  if(typeof p==='string') return el('span','eq',p);
  if(p.f!=null) return field(it,i,p.f);
  if(p.h){var s=el('span'); s.innerHTML=p.h; return s.firstChild||s;}
  if(p.fr){
    var w=el('span','fq');
    p.fr.forEach(function(x){ w.appendChild(x&&x.f!=null?field(it,i,x.f):el('b',null,String(x))); });
    return w;
  }
  return el('span');
}
function field(it,i,fi){
  var f=it.f[fi];
  if(W.es(f)) return widget(it,i,fi);
  if(f.t==='ch'){
    var g=el('span','chs'+(f.o.join('').length>12?' wrap':''));
    f.o.forEach(function(opt){
      var b=el('button',null,opt); b.type='button'; b.dataset.v=opt;
      b.addEventListener('click',function(){choose(i,fi,opt);});
      g.appendChild(b);
    });
    return g;
  }
  var inp=document.createElement('input'), n=f.w||f.rs.length;
  inp.type='text'; inp.inputMode=f.dec?'decimal':'numeric'; inp.autocomplete='off';
  inp.setAttribute('enterkeyhint','next'); inp.maxLength=n;
  inp.style.setProperty('--n',n); inp.value=f.ans; inp.setAttribute('aria-label','Respuesta '+(i+1));
  inp._i=i; inp._f=fi; wire(inp); inputs.push(inp);
  return inp;
}
function hintText(){
  var s='';
  if(cur.k==='tema') s=T.byId[cur.tema].hint+' ';
  else{
    var o=cur.opts||{};
    if(o.neg&&(cur.op==='-'||cur.op==='mix')) s+='Hay respuestas negativas: usa el botón − . ';
    if(o.dec&&(cur.op==='/'||cur.op==='mix')) s+='Las divisiones pueden dar decimales (hasta '+o.dec+'): usa la coma , . ';
    if(((cur.op==='-'&&!o.neg)||(cur.op==='/'&&!o.dec))&&cur.dA<cur.dB) s+='En restas y divisiones el número de arriba siempre es el mayor, así que se usan los dígitos al revés. ';
  }
  return s+(cur.mode==='exam'?'Modo examen: la corrección sale al entregar.':'Modo práctica: sale ✔ o ✘ en cada ejercicio.');
}
function itemChars(it){
  var n=0;
  it.p.forEach(function(p){
    if(typeof p==='string') n+=p.length;
    else if(p.f!=null){var f=it.f[p.f]; n+=f.t==='ch'?f.o.join('').length+f.o.length*2.2:(f.w||f.rs.length)+2;}
    else if(p.h) n+=p.len||2;
    else if(p.fr) n+=4;
  });
  return n;
}
function layout(force){
  if(!cur) return;
  var sh=$('sheet'), W=sh.clientWidth; if(!W) return;
  sh.style.setProperty('--fsc',(W<520?16:18)+'px');
  var simple=sh.querySelectorAll('.blk:not(.cards)'); if(!simple.length) return;
  var chars=0;
  cur.items.forEach(function(it){ if(!(it.card||it.vis)) chars=Math.max(chars,itemChars(it)); });
  var cols=3, fs=14, cand=force?[3]:[3,2,1];
  for(var k=0;k<cand.length;k++){
    cols=cand[k]; var colW=(W-(cols-1)*20)/cols;
    fs=Math.floor(colW/(chars*0.62+1.4));
    if(fs>=17) break;
  }
  fs=Math.max(force?11:13,Math.min(24,fs));
  Array.prototype.forEach.call(simple,function(b){
    b.style.setProperty('--cols',cols); b.style.setProperty('--rows',Math.ceil((+b.dataset.n||9)/cols)); b.style.setProperty('--fs',fs+'px');
  });
  /* al corregir aparece la solución junto a la casilla: si no cabe, se achica la letra */
  var min=force?10:12, its=sh.querySelectorAll('.blk:not(.cards) .it');
  while(cur.done&&fs>min&&Array.prototype.some.call(its,function(c){return c.scrollWidth>c.clientWidth+1;})){
    fs--; Array.prototype.forEach.call(simple,function(b){b.style.setProperty('--fs',fs+'px');});
  }
}
function paintMark(i){
  var it=cur.items[i], c=cells[i], mk=c.querySelector('.mk'), fx=c.querySelector('.fix');
  c.classList.remove('ok','bad'); mk.textContent=''; fx.textContent='';
  if(it.st==='ok'){c.classList.add('ok'); mk.textContent='✔';}
  else if(it.st==='bad'){c.classList.add('bad'); mk.textContent='✘'; if(cur.done) fx.textContent='→ '+solText(it);}
  var lock=cur.done||it.st==='ok', sb=c.querySelector('.solb');
  if(sb) sb.hidden=!(cur.done?!it.first:(it.st==='bad'&&it.tries>=2));
  Array.prototype.forEach.call(c.querySelectorAll('.wdg'),function(w){
    var f=it.f[w._fi]; w.classList.toggle('wok',it.st!==''&&rightF(f)); w.classList.toggle('wbad',it.st==='bad'&&!rightF(f)); w._paint();
  });
  Array.prototype.forEach.call(c.querySelectorAll('input'),function(inp){
    inp.readOnly=lock; inp.classList.toggle('wf',it.st==='bad'&&!rightF(it.f[inp._f]));
  });
  Array.prototype.forEach.call(c.querySelectorAll('.chs'),function(g,gi){
    var chFields=it.f.filter(function(f){return f.t==='ch';}), f=chFields[gi];
    Array.prototype.forEach.call(g.children,function(b){b.classList.toggle('sel',!!f&&f.ans===b.dataset.v); b.disabled=lock;});
  });
}
function updateBadge(){
  var b=$('badge'); b.textContent='';
  var show=cur.done||cur.mode==='practice', n=tot();
  var score=cur.done?cur.result.ok:cur.items.filter(function(i){return i.first;}).length;
  var low=cur.done&&score<scaled(25,n);
  b.className=low?'low':'';
  $('notaTxt').parentNode.classList.toggle('low',low);
  var col=!cur.done?'#2a7de1':(score>=passN(n)?'#168a41':(score>=scaled(25,n)?'#e08a00':'#d1322f'));
  var s=el('span','num',show?String(score):'?');
  s.style.fontFamily='"'+DB.sel.font+'",Impact,sans-serif'; s.style.color=col;
  b.appendChild(s); b.appendChild(el('span','of','/ '+n));
  b.title=cur.done?'Nota final':(cur.mode==='practice'?'Aciertos a la primera':'Se muestra al entregar');
}
function updateProg(){
  updateBadge();
  var n=cur.items.filter(filled).length, ok=cur.items.filter(function(i){return i.st==='ok';}).length;
  $('prog').textContent=n+' de '+tot()+' respondidas'+(cur.mode==='practice'?' · ✔ '+ok:'');
}
function sanitize(v,f){
  v=v.replace(/\./g,',').replace(new RegExp('[^0-9'+(f.dec?',':'')+(f.neg?'\\-':'')+']','g'),'');
  return v.replace(/(?!^)-/g,'').replace(/,(?=.*,)/g,'');
}
function cellInputs(i){return inputs.filter(function(x){return x._i===i;});}
function wire(inp){
  var i=inp._i, it=cur.items[i], f=it.f[inp._f];
  inp.addEventListener('input',function(){
    var v=sanitize(inp.value,f); if(v!==inp.value) inp.value=v;
    f.ans=v; startTimer();
    if(cur.mode==='practice'&&it.st==='bad'){it.st=''; it.checked=''; paintMark(i);}
    updateProg();
    if(v.length>=(f.w||f.rs.length)){
      var empty=cellInputs(i).filter(function(x){return x!==inp&&!fullF(it.f[x._f]);})[0];
      if(empty) empty.focus();
      else if(cur.mode==='practice'&&filled(it)) check(i);
      else focusNext(inp);
    }
    save();
  });
  inp.addEventListener('keydown',function(e){
    if(e.key!=='Enter') return;
    e.preventDefault();
    if(cur.mode==='practice'&&filled(it)&&it.st!=='ok'){var b=it.checked; check(i); if(it.checked!==b) return;}
    focusNext(inp);
  });
  inp.addEventListener('blur',function(){
    setTimeout(function(){
      if(cur.mode!=='practice'||cur.done||!filled(it)) return;
      var a=document.activeElement; if(a&&cells[i]&&cells[i].contains(a)) return;
      check(i,true);
    },0);
  });
  inp.addEventListener('focus',function(){startTimer(); try{inp.select();}catch(e){}});
}
function focusNext(inp){
  var k=inputs.indexOf(inp);
  for(var s=1;s<=inputs.length;s++){var x=inputs[(k+s)%inputs.length]; if(!x.readOnly){x.focus(); return;}}
}
function focusNextItem(i){
  for(var s=0;s<inputs.length;s++){var x=inputs[s]; if(x._i>i&&!x.readOnly){x.focus(); return;}}
  for(s=0;s<inputs.length;s++){if(!inputs[s].readOnly){inputs[s].focus(); return;}}
}
function choose(i,fi,opt){
  var it=cur.items[i]; if(cur.done||it.st==='ok') return;
  it.f[fi].ans=opt; startTimer();
  if(cur.mode==='practice'&&it.st==='bad'){it.st='';}
  paintMark(i); updateProg();
  if(cur.mode==='practice'&&filled(it)) check(i,true);
  save();
}
function check(i,fromBlur){
  var it=cur.items[i]; if(cur.done||it.st==='ok'||!filled(it)) return;
  var s=sig(it); if(it.checked===s) return;
  it.checked=s; it.tries++;
  if(isRight(it)){
    it.st='ok'; if(it.tries===1) it.first=true;
    paintMark(i); blip(true); updateProg();
    if(!fromBlur) focusNextItem(i);
    if(cur.items.every(function(x){return x.st==='ok';})) finish(true);
  }else{
    it.st='bad'; paintMark(i); blip(false); updateProg();
    if(!fromBlur){var w=cellInputs(i).filter(function(x){return !rightF(it.f[x._f]);})[0]; if(w){w.readOnly=false; w.focus(); try{w.select();}catch(e){}}}
  }
  save();
}
function blip(good){
  if(!DB.cfg.sound) return;
  try{ if(good) seq([880,1175],.07,.12,'sine',.12); else seq([220,180],.1,.18,'triangle',.12); }catch(e){}
}

/* ===================== terminar y premios ===================== */
function starsFor(ok){
  var n=tot(), base=Math.floor(ok*45/n/5), bonus=0;
  if(ok>=passN(n)) bonus+=3;
  if(ok===n) bonus+=5;
  if(cur.mode==='exam'&&ok>=scaled(30,n)) bonus+=2;
  return {base:base,bonus:bonus,total:base+bonus};
}
function finish(auto){
  if(cur.done) return;
  var blank=cur.items.filter(function(i){return !filled(i);}).length;
  if(!auto&&blank>0&&!confirm('Quedan '+blank+' sin responder (cuentan como incorrectas). ¿Terminar de todos modos?')) return;
  stopTimer(); cur.done=true;
  cur.items.forEach(function(it){
    if(cur.mode==='exam'){var g=filled(it)&&isRight(it); it.first=g; it.st=g?'ok':'bad'; it.tries=Math.max(it.tries,1);}
    else if(it.st!=='ok'){it.st='bad'; it.first=false;}
  });
  var n=tot(), ok=cur.items.filter(function(i){return i.first;}).length, hs={};
  var st=starsFor(ok), pass=ok>=passN(n);
  cur.items.forEach(function(it){
    if(DB.ops[it.s]){DB.ops[it.s].n++; if(it.first) DB.ops[it.s].ok++;}
    var k=DB.sk[it.s]||(DB.sk[it.s]={n:0,ok:0}); k.n++; if(it.first) k.ok++;
    var z=hs[it.s]||(hs[it.s]=[0,0]); z[0]++; if(it.first) z[1]++;
  });
  DB.stars+=st.total;
  var td=today(), s=DB.streak;
  if(s.last!==td){s.count=(s.last===yesterday())?s.count+1:1; s.last=td; s.best=Math.max(s.best,s.count);}
  var c=DB.c; c.sheets++;
  if(ok===n) c.perfect++;
  var negOn=cur.k!=='tema'&&cur.opts&&cur.opts.neg&&(cur.op==='-'||cur.op==='mix');
  var decOn=cur.k!=='tema'&&cur.opts&&cur.opts.dec&&(cur.op==='/'||cur.op==='mix');
  if(cur.k==='tema'){
    var ts=DB.temas[cur.tema]||(DB.temas[cur.tema]={sheets:0,pass:0,best:0,tot:n});
    ts.sheets++; ts.best=Math.max(ts.best,ok); ts.tot=n; if(pass) ts.pass++;
  }
  if(pass){
    c.pass++;
    if(cur.k!=='tema'){
      c.passOp[cur.op]++;
      if(cur.dA===4||cur.dB===4) c.pass4++;
      if(negOn) c.passNeg++;
      if(decOn) c.passDec++;
    }
    if(cur.k==='tema'&&cur.tema==='tablas'&&cur.topt.tablas.length<=3) cur.topt.tablas.forEach(function(t){c.tabla[t]=(c.tabla[t]||0)+1;});
    if(cur.mode==='exam') c.passExam++;
    if(n===45&&cur.secs<=300) c.fast++;
    DB.tablet.earned+=DB.cfg.tabletMin;
  }
  DB.hist.push({d:td,t:Date.now(),k:cur.k,tema:cur.tema||null,label:cur.label,op:cur.op||null,dA:cur.dA||0,dB:cur.dB||0,mode:cur.mode,ok:ok,tot:n,secs:cur.secs,neg:!!negOn,dec:decOn?cur.opts.dec:0,sk:hs});
  if(DB.hist.length>1000) DB.hist=DB.hist.slice(-1000);
  cur.result={ok:ok,stars:st,pass:pass,min:pass?DB.cfg.tabletMin:0};
  var fresh=nuevasMedallas(); commit();
  for(var i=0;i<n;i++) paintMark(i);
  $('bFinish').hidden=true; updateKp(); $('notaTxt').textContent=ok; updateProg(); updateChips();
  if(cur.k==='tema') renderTopics();
  showResult(); celebrate(ok);
  avisaMedallas(fresh); layout(false);
}
function nuevasMedallas(){var f=[]; MEDALS.forEach(function(m){ if(!DB.medals[m.id]&&m.t(DB)){DB.medals[m.id]=Date.now(); f.push(m);} }); return f;}
function avisaMedallas(f){f.forEach(function(m,j){setTimeout(function(){toast('🏅 Nueva medalla: '+m.n); if(DB.cfg.sound) try{seq([784,988],.1,.3,'sine',.2);}catch(e){}},2200+j*2800);});
}
function showResult(){
  var r=cur.result, n=tot(), P=passN(n), M=scaled(30,n), box=$('res'); box.textContent=''; box.hidden=false;
  box.appendChild(el('h2',null,r.ok>=P?'¡Excelente trabajo! 🎉':(r.ok>=M?'¡Buen trabajo! 👏':'¡Sigue practicando! 💪')));
  box.appendChild(el('div','nota-big',r.ok+' / '+n));
  box.appendChild(el('div','small','Nota vigesimal: '+Math.round(r.ok*20/n)+' / 20 · Tiempo: '+fmt(cur.secs)));
  var sc=r.ok>=P?'':(r.ok>=M?' mid':' low');
  box.appendChild(el('div','stamp'+sc,r.ok>=P?'REVISADO ✔ Excelente':(r.ok>=M?'REVISADO · Buen trabajo':'REVISADO · Sigue así')));
  box.appendChild(el('div',null,'⭐ +'+r.stars.total+' estrellas ('+r.stars.base+' por aciertos'+(r.stars.bonus?' + '+r.stars.bonus+' de bonos':'')+')'));
  if(r.pass) box.appendChild(el('div','tablet','🎮 ¡Ganó '+r.min+' minutos de tablet!'));
  else box.appendChild(el('div','small','Con '+P+' o más de '+n+' gana tiempo de tablet.'));
  var b=el('button','btn pri','🔄 Nuevo lote'); b.style.marginTop='10px'; b.onclick=function(){newBatch(true);};
  box.appendChild(b);
  try{box.scrollIntoView({behavior:'smooth',block:'nearest'});}catch(e){}
}
function celebrate(ok){
  var M=scaled(30,tot());
  if(DB.cfg.sound){ try{ if(ok>=M) SOUNDS[DB.sel.sound].play(); else seq([659,880],.12,.3,'sine',.2);}catch(e){} }
  if(ok>=M) fx();
}
function fx(){
  var em=FXS[DB.sel.fx].e;
  for(var i=0;i<45;i++){
    var s=el('span','fall',em[i%em.length]);
    s.style.left=Math.random()*100+'vw'; s.style.fontSize=(18+Math.random()*22)+'px';
    s.style.animationDuration=(2.2+Math.random()*2.2)+'s'; s.style.animationDelay=(Math.random()*.9)+'s';
    document.body.appendChild(s); (function(x){setTimeout(function(){x.remove();},5600);})(s);
  }
}
var toastT;
function toast(msg){var t=$('toast'); t.textContent=msg; t.style.display='block'; clearTimeout(toastT); toastT=setTimeout(function(){t.style.display='none';},2600);}

/* ===================== cabecera y controles ===================== */
function applyTheme(){
  var t=BGS[DB.sel.bg]||BGS.crema, r=document.documentElement.style;
  r.setProperty('--bg',t.bg); r.setProperty('--card',t.card); r.setProperty('--ink',t.ink); r.setProperty('--line',t.line);
  if(cur) updateBadge();
}
function updateChips(){
  $('bAvatar').textContent=DB.avatar+' '+(DB.name||'Mi perfil');
  $('chStars').textContent='⭐ '+balance();
  $('chStreak').textContent='🔥 '+(DB.streak.last===today()||DB.streak.last===yesterday()?DB.streak.count:0);
  var tl=tabletLeft(); $('chTab').hidden=tl<=0; $('chTab').textContent='🎮 '+tl+' min';
  pintaUso();
}
function digOpts(s){for(var d=1;d<=4;d++){var o=el('option',null,d+(d===1?' dígito':' dígitos')); o.value=d; s.appendChild(o);}}
function fillControls(){
  digOpts($('dA')); digOpts($('dB'));
  var mr=$('mixRows'); mr.textContent='';
  OPCODES.forEach(function(c){
    var r=el('div','mixrow'); r.id='mrow_'+c;
    var on=document.createElement('input'); on.type='checkbox'; on.id='mOn_'+c; on.checked=true; on.title='Incluir en la hoja';
    on.addEventListener('change',function(){
      if(!OPCODES.some(function(x){return $('mOn_'+x).checked;})){on.checked=true; toast('Debe quedar al menos una operación'); return;}
      onControl();
    });
    r.appendChild(on); r.appendChild(el('span','nm',OPS[c]+' '+OPNAME[c]));
    ['A','B'].forEach(function(L){
      var l=el('label',null,L+' '), s=document.createElement('select'); s.id='m'+L+'_'+c;
      digOpts(s); s.value=2; s.addEventListener('change',onControl); l.appendChild(s); r.appendChild(l);
    });
    if(c==='-'){var ln=el('label'); ln.style.cssText='display:flex;gap:6px;align-items:center'; var cn=document.createElement('input'); cn.type='checkbox'; cn.id='mNeg'; cn.addEventListener('change',onControl); ln.appendChild(cn); ln.appendChild(document.createTextNode(' negativos')); r.appendChild(ln);}
    if(c==='/'){var ld=el('label'); ld.style.cssText='display:flex;gap:6px;align-items:center'; var cd=document.createElement('input'); cd.type='checkbox'; cd.id='mDec'; cd.addEventListener('change',onControl); ld.appendChild(cd); ld.appendChild(document.createTextNode(' decimales '));
      var sd=document.createElement('select'); sd.id='mDecN'; [1,2].forEach(function(n){var q=el('option',null,n+(n===1?' decimal':' decimales')); q.value=n; sd.appendChild(q);}); sd.addEventListener('change',onControl); ld.appendChild(sd); r.appendChild(ld);}
    mr.appendChild(r);
  });
  var o=$('op'); o.textContent='';
  [['+','＋ Suma'],['-','－ Resta'],['x','× Multiplicación'],['/','÷ División']].forEach(function(x){var e=el('option',null,x[1]); e.value=x[0]; o.appendChild(e);});
}

/* ----- pestañas 3° A y 3° B ----- */
var tab='op', selTema={'3A':'tablas','3B':'hora'};
function renderTopics(){
  var box=$('topics'); box.textContent='';
  if(tab!=='3A'&&tab!=='3B') return;
  $('bookNote').textContent=tab==='3A'?'Comprendo Matemática 3° A (método Singapur): capítulos 1 al 6.':'Comprendo Matemática 3° B (método Singapur): capítulos 7 al 12.';
  T.list.filter(function(t){return t.g===tab&&!t.de;}).forEach(function(t){
    var F=T.formas(t), b=el('button',F.some(function(x){return x.id===selTema[tab];})?'on':null);
    b.appendChild(el('span',null,t.e)); b.appendChild(el('span',null,t.n));
    F.forEach(function(x){if(DB.medals['t_'+x.id]) b.appendChild(el('span','md','🏅'));});
    b.title=t.cap+' · '+t.title;
    b.onclick=function(){if(!b.classList.contains('on')) eligeTema(t);};
    box.appendChild(b);
  });
  if(tab==='3A'){var cr=el('button','cr'); cr.appendChild(el('span',null,'⏱️')); cr.appendChild(el('span',null,'Contrarreloj')); cr.title='60 segundos de tablas contra tu récord';
    cr.onclick=function(){openModal('⏱️ Contrarreloj de tablas',CONTRA.menu);}; box.appendChild(cr);}
}
function eligeTema(t){
  if(t.id===selTema[tab]) return;
  var prev=selTema[tab]; selTema[tab]=t.id;
  renderTopics(); renderTopt(t,temaOpts(t));
  if(!newBatch(false)){selTema[tab]=prev; syncControls();}
}
function renderTopt(t,o){
  var box=$('topt'), F=T.formas(t); box.textContent='';
  if(F.length>1){ /* subpestaña: las formas de practicar el mismo tema */
    var fs=el('div','tabs formas');
    F.forEach(function(x){var b=el('button',x.id===t.id?'on':null,x.fn); b.type='button'; b.setAttribute('aria-pressed',x.id===t.id); b.onclick=function(){eligeTema(x);}; fs.appendChild(b);});
    box.appendChild(fs);
  }
  (t.opts||[]).forEach(function(sp){
    var r=el('div','orow'); r.appendChild(el('b',null,sp.l+':'));
    if(sp.type==='sel'){
      var s=document.createElement('select'); s.dataset.k=sp.k;
      sp.ch.forEach(function(c){var q=el('option',null,c[1]); q.value=String(c[0]); s.appendChild(q);});
      s.value=String(o[sp.k]); s.addEventListener('change',onControl); r.appendChild(s);
    }else if(sp.type==='multi'){
      sp.ch.forEach(function(c){
        var l=el('label','pill'), cb=document.createElement('input'); cb.type='checkbox'; cb.dataset.k=sp.k; cb.dataset.v=String(c[0]);
        cb.checked=o[sp.k].map(String).indexOf(String(c[0]))>=0;
        cb.addEventListener('change',function(){
          if(!box.querySelector('input[data-k="'+sp.k+'"]:checked')){cb.checked=true; toast('Debe quedar al menos una opción'); return;}
          onControl();
        });
        l.appendChild(cb); l.appendChild(document.createTextNode(c[1])); r.appendChild(l);
      });
    }else{
      var lc=el('label','chk'), ch=document.createElement('input'); ch.type='checkbox'; ch.dataset.k=sp.k; ch.checked=!!o[sp.k];
      ch.addEventListener('change',onControl); lc.appendChild(ch); lc.appendChild(document.createTextNode(sp.l)); r.textContent=''; r.appendChild(lc);
    }
    box.appendChild(r);
  });
}
function readTopt(t){
  var box=$('topt'), o={};
  (t.opts||[]).forEach(function(sp){
    var isNum=sp.ch&&typeof sp.ch[0][0]==='number';
    if(sp.type==='sel'){var s=box.querySelector('select[data-k="'+sp.k+'"]'); o[sp.k]=s?(isNum?+s.value:s.value):sp.def;}
    else if(sp.type==='multi'){o[sp.k]=Array.prototype.map.call(box.querySelectorAll('input[data-k="'+sp.k+'"]:checked'),function(x){return isNum?+x.dataset.v:x.dataset.v;});}
    else {var c=box.querySelector('input[data-k="'+sp.k+'"]'); o[sp.k]=c?c.checked:sp.def;}
  });
  return o;
}

function updMixRows(){OPCODES.forEach(function(c){$('mrow_'+c).style.opacity=$('mOn_'+c).checked?1:.4;});}
function updOpts(){ updMixRows(); $('negBox').hidden=$('op').value!=='-'; $('decBox').hidden=$('op').value!=='/'; }
function setTab(m){
  tab=m;
  TABS.forEach(function(x){$('tab_'+x).classList.toggle('on',x===m);});
  $('boxS').hidden=m!=='op'; $('boxM').hidden=m!=='mix'; $('boxT').hidden=!(m==='3A'||m==='3B');
}
function syncControls(){
  var tb=cur.k==='tema'?T.byId[cur.tema].g:cur.k;
  setTab(tb);
  if(cur.k==='mix'){OPCODES.forEach(function(c){$('mA_'+c).value=cur.mix[c][0]; $('mB_'+c).value=cur.mix[c][1];});}
  else if(cur.k==='op'){$('dA').value=cur.dA; $('dB').value=cur.dB; $('op').value=cur.op;}
  if(cur.k!=='tema'){
    var o=cur.opts||{neg:false,dec:0};
    $('neg').checked=!!o.neg; $('dec').checked=o.dec>0; if(o.dec) $('decN').value=o.dec;
    OPCODES.forEach(function(c){$('mOn_'+c).checked=!o.on||o.on.indexOf(c)>=0;});
    $('mNeg').checked=!!o.neg; $('mDec').checked=o.dec>0; if(o.dec) $('mDecN').value=o.dec;
  }else{
    selTema[tb]=cur.tema; renderTopics(); renderTopt(T.byId[cur.tema],cur.topt);
  }
  updOpts();
  document.querySelector('input[name=mode][value='+cur.mode+']').checked=true;
}
function readControls(){
  var mode=document.querySelector('input[name=mode]:checked').value;
  if(tab==='mix'){
    var mix={}; OPCODES.forEach(function(c){mix[c]=[+$('mA_'+c).value,+$('mB_'+c).value];});
    var on=OPCODES.filter(function(c){return $('mOn_'+c).checked;});
    return {k:'mix',op:'mix',mix:mix,mode:mode,opts:{on:on,neg:on.indexOf('-')>=0&&$('mNeg').checked,dec:on.indexOf('/')>=0&&$('mDec').checked?+$('mDecN').value:0}};
  }
  if(tab==='op'){
    var op=$('op').value;
    return {k:'op',op:op,dA:+$('dA').value,dB:+$('dB').value,mode:mode,opts:{neg:op==='-'&&$('neg').checked,dec:op==='/'&&$('dec').checked?+$('decN').value:0}};
  }
  var t=T.byId[selTema[tab]];
  return {k:'tema',tema:t.id,topt:readTopt(t),mode:mode};
}
function lastControls(){
  var L=DB.last, tb=TABS.indexOf(L.tab)>=0?L.tab:'op';
  if(tb==='op'&&L.op==='mix') tb='mix';
  if(tb==='3A'||tb==='3B'){
    var id=T.byId[L.tema[tb]]?L.tema[tb]:(tb==='3A'?'tablas':'hora');
    return {k:'tema',tema:id,topt:temaOpts(T.byId[id]),mode:L.mode};
  }
  if(tb==='mix') return {k:'mix',op:'mix',mix:L.mix||defMix(),mode:L.mode,opts:L.opts};
  return {k:'op',op:OPCODES.indexOf(L.op)>=0?L.op:'+',dA:L.dA,dB:L.dB,mode:L.mode,opts:L.opts};
}
function newBatch(skipConfirm){
  var c=readControls();
  if(!skipConfirm&&started()&&!confirm('Hay una hoja a medias. ¿Empezar un nuevo lote y perderla?')){syncControls(); return false;}
  stopTimer();
  var L=DB.last; L.tab=tab; L.mode=c.mode;
  if(c.k==='tema'){DB.topt[c.tema]=c.topt; L.tema[tab]=c.tema;}
  else{L.op=c.op; if(c.k==='op'){L.dA=c.dA; L.dB=c.dB;} else L.mix=c.mix; L.opts=c.opts;}
  cur=newCur(c); DB.cur=cur; save();
  $('res').hidden=true; renderSheet(); window.scrollTo({top:0,behavior:'smooth'});
  return true;
}
function onControl(){ updOpts(); newBatch(false); }
function switchTab(m){
  if(m===tab) return;
  var prev=tab; setTab(m);
  if(m==='3A'||m==='3B'){var t=T.byId[selTema[m]]; renderTopics(); renderTopt(t,temaOpts(t));}
  if(!newBatch(false)) setTab(prev);
}

/* ===================== ventanas ===================== */
function openModal(title,fn){
  CONTRA.parar();
  var s=$('msheet'); s.textContent='';
  var h=el('div','sh'); h.appendChild(el('h2',null,title));
  var x=el('button','btn','✕ Cerrar'); x.onclick=closeModal; h.appendChild(x); s.appendChild(h);
  var body=el('div'); s.appendChild(body); fn(body);
  $('modal').classList.add('on');
}
function closeModal(){CONTRA.parar(); $('modal').classList.remove('on'); var f=alCerrar; alCerrar=null; if(f) f();}
var alCerrar=null;

/* ----- PIN de padres (igual que en Karaoke de lectura) ----- */
var unlockUntil=0;
function gate(fn){
  if(!DB.pin||Date.now()<unlockUntil){fn(); return;}
  openModal('🔒 PIN de padres',function(body){
    body.appendChild(el('p',null,'Esta parte es para papá o mamá. Escribe el PIN.'));
    var r=el('div','cfg'), inp=pinField('PIN'), msg=el('p','small'), ok=el('button','btn good','Entrar'); msg.setAttribute('role','status');
    function probar(){ if(inp.value===DB.pin){unlockUntil=Date.now()+5*60*1000; fn();} else{msg.textContent='PIN incorrecto.'; inp.value=''; inp.focus();} }
    ok.onclick=probar; inp.onkeydown=function(e){if(e.key==='Enter') probar();};
    r.appendChild(inp); r.appendChild(ok); body.appendChild(r); body.appendChild(msg);
    setTimeout(function(){try{inp.focus();}catch(e){}},50);
  });
}
function pinField(l){var i=el('input','pin'); i.type='password'; i.inputMode='numeric'; i.maxLength=6; i.autocomplete='off'; i.placeholder=l; i.setAttribute('aria-label',l); return i;}
function renderPin(body){
  body.appendChild(el('h3',null,'🔒 PIN de padres'));
  body.appendChild(el('p','small',DB.pin?'Hay un PIN activo: protege este panel. Se pide de nuevo después de 5 minutos.':'Opcional: un PIN de 4 a 6 números para que tu hijo no cambie ajustes ni borre el progreso. No es una clave de seguridad, solo evita cambios por accidente.'));
  var r=el('div','cfg'), inp=pinField(DB.pin?'Nuevo PIN':'4 a 6 números'), sv=el('button','btn good',DB.pin?'Cambiar PIN':'Activar PIN'), msg=el('p','small'); msg.setAttribute('role','status');
  sv.onclick=function(){
    if(!/^\d{4,6}$/.test(inp.value)){msg.textContent='Usa de 4 a 6 números.'; return;}
    DB.pin=inp.value; unlockUntil=Date.now()+5*60*1000; save(); toast('PIN guardado ✔ Anótalo en un lugar seguro'); reopen(renderParents,'👨‍👩‍👦 Padres');
  };
  r.appendChild(inp); r.appendChild(sv);
  if(DB.pin){var q=el('button','btn','Quitar PIN'); q.onclick=function(){DB.pin=''; save(); reopen(renderParents,'👨‍👩‍👦 Padres');}; r.appendChild(q);}
  body.appendChild(r); body.appendChild(msg);
}

/* ----- tiempo de estudio: cuenta con la app a la vista y uso en los últimos 2 minutos ----- */
var ultAct=Date.now(), ultTic=Date.now(), usoPend=0;
function activo(){ultAct=Date.now();}
function usoHoy(){return DB.uso[today()]||0;}
function pintaUso(){$('chUso').textContent='📖 '+Math.floor(usoHoy()/60)+' min';}
function ticUso(){
  var n=Date.now(), d=Math.min(5,(n-ultTic)/1000); ultTic=n;
  if(document.hidden||n-ultAct>120000) return;
  usoPend+=d; if(usoPend<1) return;
  var k=today(), e=Math.floor(usoPend); usoPend-=e; DB.uso[k]=(DB.uso[k]||0)+e;
  if(DB.uso[k]%15<e) save(); pintaUso();
}

/* ----- Google Drive ----- */
function pintaDrive(){
  var b=$('bSync'); b.hidden=!DRIVE.on(); b.textContent=DRIVE.busy()?'⏳':(DRIVE.sucio()?'☁️ ●':'☁️ ✓'); b.title=DRIVE.info();
  var i=$('driveInfo'); if(i) i.textContent=DRIVE.info()||'Sin conectar';
}
function elegirCopia(yo,dr,rel){
  return new Promise(function(res){
    var listo=false; function fin(v){if(listo) return; listo=true; alCerrar=null; closeModal(); res(v);}
    openModal('☁️ ¿Qué progreso vale?',function(b){
      b.appendChild(el('p',null,'Hay progreso en Drive y también en este dispositivo.'));
      [['drive','Usar el de Drive',dr],['local','Usar el de este dispositivo',yo]].forEach(function(x){
        var c=el('div','cfg'), t=el('button','btn pri',x[1]); t.onclick=function(){if(confirm(x[1]+'. El otro progreso se reemplaza. ¿Continuar?')) fin(x[0]);};
        c.style.margin='8px 0'; c.appendChild(t); c.appendChild(el('span',null,(x[2].hist||[]).length+' hojas · ⭐ '+x[2].stars+' ganadas')); b.appendChild(c);
      });
      if(rel) b.appendChild(el('p','small','Las dos copias comparten hojas, así que no se pueden sumar sin contarlas doble. Elige la que tenga más.'));
      else{var s=el('button','btn','Sumar los dos'); s.onclick=function(){fin('sumar');}; b.appendChild(s); b.appendChild(el('p','small','Suma solo si practicó hojas distintas en cada dispositivo.'));}
    });
    alCerrar=function(){listo=true; res(null);};
  });
}
function aplicarDrive(d){
  var c=DB.cur, p=DB.pin, l=DB.last; DB=merge(newDB(),d); DB.cur=c; DB.pin=p; DB.last=l; migrar(); save();
  applyTheme(); updateChips(); if(cur.k==='tema') renderTopics();
}
function renderDrive(body){
  body.appendChild(el('h3',null,'☁️ Google Drive'));
  var r=el('div','cfg'), b=el('button','btn pri',DRIVE.on()?'☁️ Sincronizar ahora':'☁️ Conectar con Drive'), i=el('span','small',DRIVE.info()||'Sin conectar'); i.id='driveInfo';
  b.onclick=function(){DRIVE.sync().then(function(ok){if(ok){toast('Sincronizado con Drive ✔'); if($('driveInfo')) reopen(renderParents,'👨‍👩‍👦 Padres');}});};
  r.appendChild(b); r.appendChild(i);
  if(DRIVE.on()){var q=el('button','btn','Desconectar'); q.onclick=function(){DRIVE.olvidar(); reopen(renderParents,'👨‍👩‍👦 Padres');}; r.appendChild(q);}
  body.appendChild(r);
  body.appendChild(el('p','small','Guarda el progreso en una carpeta oculta de tu Drive y lo junta con el de tus otros dispositivos. Se sube al terminar cada hoja; Google pide reconectar cada hora con un toque en ☁️. El PIN no se sube.'));
}
function reopen(fn,title){var sc=$('msheet').scrollTop; openModal(title,fn); $('msheet').scrollTop=sc;}

function renderShop(body){
  body.appendChild(el('p',null,'Tienes ⭐ '+balance()+' estrellas para gastar.'));
  function section(title,kind,list){
    body.appendChild(el('h3',null,title));
    var g=el('div','grid');
    list.forEach(function(it){
      var owned=DB.owned[kind].indexOf(it.id)>=0, sel=(kind==='avatar'?DB.avatar===it.id:DB.sel[kind]===it.id);
      var c=el('div','card'+(sel?' sel':''));
      var pv=el('div','pv',it.pv||''); if(it.style) pv.style.cssText=it.style; c.appendChild(pv);
      c.appendChild(el('div',null,it.n));
      var b=el('button','btn');
      if(sel){b.textContent='✔ En uso'; b.disabled=true;}
      else if(owned){b.textContent='Usar'; b.onclick=function(){ if(kind==='avatar')DB.avatar=it.id; else DB.sel[kind]=it.id; commit(); applyTheme(); updateChips(); reopen(renderShop,'🛍️ Tienda');};}
      else{b.textContent='⭐ '+it.cost; b.classList.add('pri'); b.disabled=balance()<it.cost;
        b.onclick=function(){ if(balance()<it.cost) return; DB.spent+=it.cost; DB.owned[kind].push(it.id); if(kind==='avatar')DB.avatar=it.id; else DB.sel[kind]=it.id; commit(); applyTheme(); updateChips(); toast('¡Comprado: '+it.n+'!'); reopen(renderShop,'🛍️ Tienda');};}
      if(kind==='sound'||kind==='fx'){
        var p=el('button','btn','▶ Probar'); p.onclick=function(){ if(kind==='sound'){try{SOUNDS[it.id].play();}catch(e){}} else {var o=DB.sel.fx; DB.sel.fx=it.id; fx(); DB.sel.fx=o;} };
        c.appendChild(p);
      }
      c.appendChild(b); g.appendChild(c);
    });
    body.appendChild(g);
  }
  section('🔊 Sonidos de celebración','sound',Object.keys(SOUNDS).map(function(k){return {id:k,n:SOUNDS[k].n,cost:SOUNDS[k].cost,pv:SOUNDS[k].e};}));
  section('🎨 Colores de fondo','bg',Object.keys(BGS).map(function(k){return {id:k,n:BGS[k].n,cost:BGS[k].cost,pv:'',style:'background:'+BGS[k].bg+';border:2px solid '+BGS[k].line};}));
  section('🦊 Avatares','avatar',AVATARS.map(function(a){return {id:a[0],n:'Avatar',cost:a[1],pv:a[0]};}));
  section('🔤 Letras de la nota','font',NFONTS.map(function(f){return {id:f[0],n:f[0],cost:f[1],pv:'43',style:'font-family:"'+f[0]+'";font-size:2rem;color:#168a41'};}));
  section('🎆 Efectos de celebración','fx',Object.keys(FXS).map(function(k){return {id:k,n:FXS[k].n,cost:FXS[k].cost,pv:FXS[k].e[0]};}));
}
function renderMedals(body){
  var got=MEDALS.filter(function(m){return DB.medals[m.id];}).length, g='';
  body.appendChild(el('p',null,'⭐ '+DB.stars+' estrellas ganadas en total · 🔥 racha de '+DB.streak.count+' días · '+got+' de '+MEDALS.length+' medallas'));
  MEDALS.forEach(function(m){
    if(m.g!==g){g=m.g; body.appendChild(el('h3',null,g));}
    var r=el('div','med'+(DB.medals[m.id]?'':' lock'));
    r.appendChild(el('span','e',m.e));
    var d=el('div'); d.appendChild(el('b',null,m.n)); d.appendChild(el('div','small',m.d)); r.appendChild(d);
    body.appendChild(r);
  });
}
function pct(a,b){return b?Math.round(a*100/b):0;}
function skillRow(t,name,s){
  var r=el('tr');
  r.appendChild(el('td',null,name)); r.appendChild(el('td',null,s.n)); r.appendChild(el('td',null,s.ok)); r.appendChild(el('td',null,s.n?pct(s.ok,s.n)+'%':'–'));
  var td=el('td'), m=el('div','meter'), i=el('i'); i.style.width=pct(s.ok,s.n)+'%'; m.appendChild(i); td.appendChild(m); r.appendChild(td); t.appendChild(r);
}
function histLabel(h){
  if(h.label) return h.label;
  return (h.op==='mix'?'🌀 Combinado':OPS[h.op]+' '+h.dA+'×'+h.dB+' díg.')+(h.neg?' · negativos':'')+(h.dec?' · decimales':'');
}
function renderParents(body){
  var H=DB.hist, n=H.length, tq=0, ok=0, secs=0, best=0, v20=0;
  H.forEach(function(h){var t=h.tot||45; tq+=t; ok+=h.ok; secs+=h.secs; v20+=h.ok*20/t; best=Math.max(best,h.ok*20/t);});
  body.appendChild(el('h3',null,'📊 Estadísticas globales'));
  var k=el('div','kpis');
  [[n,'hojas'],[pct(ok,tq)+'%','aciertos'],[n?(v20/n).toFixed(1):'–','nota media /20'],[n?Math.round(best):'–','mejor nota /20'],[n?fmt(Math.round(secs/n)):'–','tiempo medio'],['🔥 '+DB.streak.best,'mejor racha'],[INFORME.hm(usoHoy()),'estudio hoy'],[INFORME.hm(Object.keys(DB.uso).reduce(function(a,k){return a+DB.uso[k];},0)),'estudio total'],[tabletLeft()+' min','tablet disponible']].forEach(function(x){
    var d=el('div','kpi'); d.appendChild(el('b',null,x[0])); d.appendChild(el('span','small',x[1])); k.appendChild(d);
  });
  body.appendChild(k);
  body.appendChild(el('h3',null,'🎯 Por tema (aciertos a la primera)'));
  var t=el('table'), hr=el('tr'); ['Tema','Ejercicios','Aciertos','%',''].forEach(function(x){hr.appendChild(el('th',null,x));}); t.appendChild(hr);
  OPCODES.forEach(function(o){skillRow(t,SKN[o],DB.ops[o]);});
  Object.keys(SKN).forEach(function(s){ if(OPCODES.indexOf(s)<0&&DB.sk[s]) skillRow(t,SKN[s],DB.sk[s]); });
  body.appendChild(t);
  var sinUsar=T.list.filter(function(x){return x.s&&!DB.sk[x.s];}).map(function(x){return x.n;});
  if(sinUsar.length) body.appendChild(el('p','small','Temas de 3° aún sin practicar: '+sinUsar.join(', ')+'.'));
  body.appendChild(el('h3',null,'📈 Avance por semana'));
  INFORME.panel(body);
  body.appendChild(el('h3',null,'🕘 Últimas hojas'));
  var t2=el('table'), h2=el('tr'); ['Día','Tipo','Modo','Nota','Tiempo'].forEach(function(x){h2.appendChild(el('th',null,x));}); t2.appendChild(h2);
  H.slice(-15).reverse().forEach(function(h){
    var r=el('tr'); r.appendChild(el('td',null,h.d.slice(5).split('-').reverse().join('/')));
    r.appendChild(el('td',null,histLabel(h)));
    r.appendChild(el('td',null,h.mode==='exam'?'Examen':'Práctica')); r.appendChild(el('td',null,h.ok+'/'+(h.tot||45))); r.appendChild(el('td',null,fmt(h.secs))); t2.appendChild(r);
  });
  if(!n){var e=el('tr'),c=el('td','small','Aún no hay hojas terminadas.'); c.colSpan=5; e.appendChild(c); t2.appendChild(e);}
  body.appendChild(t2);

  body.appendChild(el('h3',null,'🎮 Tablet'));
  var tr=el('div','cfg');
  tr.appendChild(el('span',null,'Disponible: '+tabletLeft()+' min'));
  var u=el('button','btn','Marcar como usada'); u.onclick=function(){var v=prompt('¿Cuántos minutos usó? (déjalo vacío para todos)',''); if(v===null)return; var m=v===''?tabletLeft():Math.max(0,parseInt(v,10)||0); DB.tablet.used+=Math.min(m,tabletLeft()); commit(); updateChips(); reopen(renderParents,'👨‍👩‍👦 Padres');};
  tr.appendChild(u); body.appendChild(tr);

  body.appendChild(el('h3',null,'⚙️ Ajustes'));
  var cf=el('div','cfg');
  function numField(label,key,min,max){
    var l=el('label',null,label+' '), i=el('input'); i.type='number'; i.min=min; i.max=max; i.value=DB.cfg[key];
    i.onchange=function(){var v=Math.max(min,Math.min(max,parseInt(i.value,10)||min)); DB.cfg[key]=v; i.value=v; commit();};
    l.appendChild(i); cf.appendChild(l);
  }
  numField('Nota mínima para tablet (de 45)','pass',1,45);
  numField('Minutos de tablet','tabletMin',1,240);
  var ln=el('label',null,'Nombre '), ni=el('input'); ni.type='text'; ni.value=DB.name; ni.onchange=function(){DB.name=ni.value.trim(); if(cur&&!cur.done){cur.name=DB.name; $('nm').value=DB.name;} commit(); updateChips();}; ln.appendChild(ni); cf.appendChild(ln);
  var ls=el('label',null,'Sonidos '), si=el('input'); si.type='checkbox'; si.checked=DB.cfg.sound; si.onchange=function(){DB.cfg.sound=si.checked; commit();}; ls.appendChild(si); cf.appendChild(ls);
  body.appendChild(cf);
  body.appendChild(el('p','small','En las hojas de 15 problemas la nota mínima se ajusta sola (40 de 45 → 14 de 15).'));

  renderPin(body);
  renderDrive(body);

  body.appendChild(el('h3',null,'💾 Respaldo'));
  var bk=el('div','cfg');
  var sh=el('button','btn pri','📧 Enviar por correo'); sh.onclick=sendBackup; bk.appendChild(sh);
  var ex=el('button','btn','💾 Guardar archivo'); ex.onclick=exportJSON; bk.appendChild(ex);
  var im=el('button','btn','📂 Restaurar respaldo'); im.onclick=function(){$('fileIn').click();}; bk.appendChild(im);
  body.appendChild(bk);
  body.appendChild(el('p','small','El progreso se guarda solo en este dispositivo y navegador. El respaldo es un archivo JSON con estrellas, compras, medallas, estadísticas e historial: úsalo para pasar a otra tablet o desde la versión de archivo a la versión web. «Enviar por correo» abre el menú para compartir: elige Gmail y envíatelo. Para restaurar sirve el .json o el .json.txt que llega por correo.'));
  var rs=el('button','btn','🗑️ Borrar todo el progreso'); rs.style.marginTop='10px';
  rs.onclick=function(){ if(confirm('Se borrará TODO el progreso de este dispositivo y se desconectará de Drive (la copia de Drive no se borra). ¿Seguro?')&&confirm('Última confirmación: no se puede deshacer (descarga un respaldo antes).')){ var p=DB.pin; DB=newDB(); DB.pin=p; DRIVE.olvidar(); save(); boot(); closeModal(); } };
  body.appendChild(rs);
}
/* Respaldo: el menú Compartir de Android abre Gmail con el archivo adjunto.
   Chrome solo deja compartir algunos tipos (.txt sí, .json no) y lo rechaza recién al compartir,
   así que el archivo va como .json.txt (adentro es el mismo JSON). */
function respaldo(){var o=JSON.parse(JSON.stringify(DB)); delete o.pin; return JSON.stringify(o,null,1);}
function backupName(){var d=new Date(); return 'operadores-matematicos-respaldo-'+today()+'-'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0');}
function downloadBackup(name,json){
  var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([json],{type:'application/json'})); a.download=name+'.json';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(a.href);},3000);
}
function shareBackup(name,json,title,text){
  if(!navigator.share||typeof File!=='function'){downloadBackup(name,json); return Promise.resolve('saved');}
  var data={files:[new File([json],name+'.json.txt',{type:'text/plain'})],title:title,text:text};
  if(navigator.canShare){var ok=false; try{ok=navigator.canShare(data);}catch(e){} if(!ok){downloadBackup(name,json); return Promise.resolve('saved');}}
  return navigator.share(data).then(function(){return 'shared';},function(e){
    return (e&&e.name==='AbortError')?'cancel':'error: '+((e&&(e.name+' '+(e.message||'')).trim())||'desconocido');
  });
}
function sendBackup(){
  var name=backupName(), d=today().split('-').reverse().join('/');
  shareBackup(name,respaldo(),'Respaldo Operadores Matemáticos '+d,
    'Respaldo de Operadores Matemáticos del '+d+'. Para restaurarlo: Padres → 💾 Respaldo → 📂 Restaurar respaldo.').then(function(r){
    if(r.indexOf('error')===0) alert('No se pudo compartir ('+r.slice(7)+'). Usa «Guardar archivo» y mándame una foto de este mensaje.');
    else toast(r==='shared'?'Elige Gmail y envíatelo ✔':r==='cancel'?'No se envió':'Este navegador no deja compartir archivos: se guardó en Descargas');
  });
}
function exportJSON(){
  downloadBackup(backupName(),respaldo());
  toast('Respaldo guardado en Descargas');
}
function importJSON(file){
  var rd=new FileReader();
  rd.onload=function(){
    var o; try{o=JSON.parse(String(rd.result||'').replace(/^\uFEFF/,'').trim());}catch(e){alert('El archivo no es un respaldo válido.'); return;}
    if(!o||o.v!==1||typeof o.stars!=='number'||!o.ops||!o.c){alert('Este archivo no parece un respaldo de Operadores Matemáticos.'); return;}
    if(!confirm('Se reemplazará el progreso actual por el del respaldo ('+(o.hist?o.hist.length:0)+' hojas, '+o.stars+' ⭐). ¿Continuar?')) return;
    var p=DB.pin; DB=merge(newDB(),o); DB.pin=p; if(o.cur) DB.cur=o.cur; migrar(); save(); DRIVE.sinBase(); boot(); closeModal(); toast('Respaldo restaurado ✔');
  };
  rd.readAsText(file);
}

/* ===================== impresión ===================== */
function doPrint(){
  document.body.classList.add('blankprint');
  layout(true);
  var back=function(){document.body.classList.remove('blankprint'); layout(false); window.removeEventListener('afterprint',back);};
  window.addEventListener('afterprint',back);
  window.print();
}

/* ===================== teclado − , ⌫ ===================== */
function kpNeeds(){
  var r={neg:false,dec:false}; if(!cur||cur.done) return r;
  cur.items.forEach(function(it){it.f.forEach(function(f){ if(f.t==='num'){ if(f.neg) r.neg=true; if(f.dec) r.dec=true; } });});
  return r;
}
function updateKp(){
  var k=kpNeeds();
  $('kp').hidden=!(k.neg||k.dec);
  $('kp').querySelector('[data-k="-"]').hidden=!k.neg;
  $('kp').querySelector('[data-k=","]').hidden=!k.dec;
  placeKp();
}
function placeKp(){var vv=window.visualViewport; if(vv) $('kp').style.bottom=Math.max(0,window.innerHeight-vv.height-vv.offsetTop)+'px';}

/* ===================== arranque ===================== */
var fileIn=document.createElement('input'); fileIn.type='file'; fileIn.accept='.json,.txt,application/json,text/plain'; fileIn.id='fileIn'; fileIn.hidden=true;
fileIn.onchange=function(){ if(fileIn.files[0]) importJSON(fileIn.files[0]); fileIn.value=''; };
document.body.appendChild(fileIn);

function validCur(c){
  return c&&Array.isArray(c.items)&&c.items.length&&c.items[0]&&Array.isArray(c.items[0].f)&&Array.isArray(c.bl)&&
    (c.k==='op'||c.k==='mix'||(c.k==='tema'&&T.byId[c.tema]));
}
function boot(){
  applyTheme(); updateChips();
  ['3A','3B'].forEach(function(g){ if(T.byId[DB.last.tema[g]]) selTema[g]=DB.last.tema[g]; });
  cur=validCur(DB.cur)?DB.cur:newCur(lastControls());
  DB.cur=cur; syncControls(); renderSheet();
  if(cur.done&&cur.result){showResult();} else {$('res').hidden=true;}
  running=false; clearInterval(timerId);
}
fillControls(); load();
var API={db:function(){return DB;},T:T,U:U,SKN:SKN,today:today,fmt:fmt,histLabel:histLabel,save:commit,chips:updateChips,blip:blip,activo:activo,
  medallas:function(){avisaMedallas(nuevasMedallas());},fiesta:function(){fx(); if(DB.cfg.sound) try{SOUNDS[DB.sel.sound].play();}catch(e){}},
  onDrive:pintaDrive,elegir:elegirCopia,aplicar:aplicarDrive};
INFORME.init(API); CONTRA.init(API); boot(); DRIVE.init(API);
['pointerdown','keydown','input','scroll'].forEach(function(e){document.addEventListener(e,activo,{passive:true,capture:true});});
setInterval(ticUso,1000);
['dA','dB','op','neg','dec','decN'].forEach(function(id){$(id).addEventListener('change',onControl);});
Array.prototype.forEach.call(document.querySelectorAll('input[name=mode]'),function(r){r.addEventListener('change',onControl);});
TABS.forEach(function(x){$('tab_'+x).onclick=function(){switchTab(x);};});
$('bNew').onclick=function(){ newBatch(false); };
$('bPrint').onclick=doPrint;
$('bFinish').onclick=function(){finish(false);};
$('bShop').onclick=$('bAvatar').onclick=function(){openModal('🛍️ Tienda',renderShop);};
$('bMed').onclick=function(){openModal('🏅 Medallas',renderMedals);};
$('bPar').onclick=function(){gate(function(){openModal('👨‍👩‍👦 Padres',renderParents);});};
$('bSync').onclick=function(){DRIVE.sync().then(function(ok){toast(ok?'Sincronizado con Drive ✔':DRIVE.info());});};
$('chStars').onclick=function(){openModal('🛍️ Tienda',renderShop);};
$('modal').addEventListener('click',function(e){if(e.target===$('modal')) closeModal();});
$('nm').addEventListener('input',function(){cur.name=$('nm').value; save();});
$('nm').addEventListener('change',function(){ if(!DB.name&&cur.name.trim()){DB.name=cur.name.trim(); save(); updateChips();} });
$('dt').addEventListener('input',function(){cur.date=$('dt').value; save();});
window.addEventListener('resize',function(){layout(false);});
window.addEventListener('beforeprint',function(){layout(true);});
window.addEventListener('afterprint',function(){layout(false);});
document.addEventListener('visibilitychange',function(){ if(document.hidden) save(); });
$('kp').addEventListener('mousedown',function(e){e.preventDefault();});
$('kp').addEventListener('click',function(e){
  var k=e.target.getAttribute&&e.target.getAttribute('data-k'); if(!k) return;
  var inp=document.activeElement; if(inputs.indexOf(inp)<0||inp.readOnly) return;
  var v=inp.value;
  if(v.length>0&&inp.selectionStart===0&&inp.selectionEnd===v.length) v=(k==='b'||k==='-')?'':v;
  if(k==='-') v=(v===''?'-':(v.charAt(0)==='-'?v.slice(1):'-'+v));
  else if(k===','){ if(v!==''&&v.indexOf(',')<0&&/\d$/.test(v)) v+=','; }
  else v=v.slice(0,-1);
  inp.value=v.slice(0,inp.maxLength); inp.dispatchEvent(new Event('input',{bubbles:true}));
  try{inp.setSelectionRange(inp.value.length,inp.value.length);}catch(x){}
});
if(window.visualViewport){window.visualViewport.addEventListener('resize',placeKp); window.visualViewport.addEventListener('scroll',placeKp);}

/* para pruebas automáticas */
window.__sr={T:T,U:U,cur:function(){return cur;},db:function(){return DB;},newCur:newCur,temaOpts:temaOpts,rightF:rightF,
  answerAll:function(right){cur.items.forEach(function(it){it.f.forEach(function(f){if(f.t==='mb'){f.ans=right?f.ok[0]:'pp:?|?|?'; return;} if(f.t==='mat'){f.ans=right?f.sa:'1:1'; f.sent=true; return;} if(f.t==='dc'){f.ans=right?f.rs:f.rs.replace(/./g,function(c){return (+c+1)%10;}); f.sent=true; return;}f.ans=right?(f.t==='ch'?f.r:f.rs):(f.t==='ch'?f.o.filter(function(x){return x!==f.r;})[0]:'9999');});});},
  finish:finish,render:renderSheet,isRight:isRight};
})();
