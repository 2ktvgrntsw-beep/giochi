// Pianificazione: simulazione pura (nessuna grafica). Riusa volo e danni di core.js.
// Mappa: x = est, -z = nord. Il giocatore piazza batterie; ogni ondata arriva da direzioni diverse.
const CENTRO=[0,-170];
// Quartieri reali, ma disposti liberamente: la mappa è una ricostruzione, non una carta di Londra.
const POSTI=[['Southwark',0,0],['Lambeth',-215,-75],['Bermondsey',95,35],['Elephant and Castle',-110,45],['Deptford',225,-60],['Bankside',30,-120],['Westminster',-240,-265],['Cheapside',0,-330],['Aldgate',160,-320],['Moorgate',75,-420],['Holborn',-125,-345],['Rotherhithe',130,-125]].map(([n,x,z])=>({n,x,z}));
const OBIETTIVI=[['Tower Bridge',-105,-205],['St Paul',70,-330],['Docks',205,-180],['Stazione',-90,-45]];
const QUOTA=24; // metri: altezza delle piattaforme sopra i tetti
// costo in punti, uomini iniziali e massimi, raggio, attesa tra i colpi con organico iniziale, errore di mira in radianti
const TIPI={
 pes:{n:'Cannone pesante',b:'Pesante',costo:4,uom:6,max:10,raggio:320,ric:1,err:.026,d:'Ferma i bombardieri in quota. Non spara sotto i 110 m. Mettilo sulla rotta, a monte dell’obiettivo.'},
 leg:{n:'Mitragliera',b:'Leggera',costo:2,uom:4,max:7,raggio:270,ric:.13,err:.016,d:'Ferma caccia e picchiatori quando scendono. Contro i bombardieri in quota arriva poco. Mettila vicino a ciò che vuoi proteggere, cannoni compresi.'},
 cen:{n:'Centrale di tiro',b:'Centrale',costo:3,uom:3,max:4,raggio:190,d:'Non spara: dimezza l’errore di mira delle batterie nel cerchio. Rende di più con due o più cannoni vicini, e di notte.'}};
const PUNTI=16,RINFORZI=2,ORDINI=6,DIR=[['nord-est',45],['est',90],['sud-est',135],['sud',180],['sud-ovest',225],['nord-ovest',315]];
const GRAVITA=[.75,1,1.15]; // danni subiti a Recluta, Veterano, Asso
// giudizio sulla rotta, dalle salve prima dello sgancio (soglie misurate con 1000 ondate simulate)
const GIUDIZI=[[1,'scoperta','sganciano quasi tutti','#ff6a4d'],[4,'debole','ne sgancia circa metà','#ffb43c'],[7,'buona','ne sgancia circa uno su cinque','#b9d45a'],[1e9,'ottima','sgancia di rado','#6fdc7c']];
const giudizio=s=>GIUDIZI.find(g=>s<g[0]);
const PRIOR_D={auto:'Qualunque aereo',bom:'Salva gli obiettivi',cac:'Salva le batterie',rip:'Subisce un quarto'};
const PRIOR={auto:'Il più vicino',bom:'Bombardieri',cac:'Caccia',rip:'Al riparo'};
const GRUPPI={he111:'bombardieri He 111',ju88:'bombardieri Ju 88',bf109:'caccia Bf 109'};
// 7 settembre 1940, primo giorno del Blitz. missione: quale cielo di BATTLES[0] usare. notte: mira peggiore senza centrale di tiro.
// gruppi: [tipo, ruolo, quanti, intervallo, inizio, certo]; "certo" = la ricognizione conosce direzione e obiettivo
const ONDATE=[
 {n:'Il pomeriggio del 7 settembre',ora:'ore 17',missione:2,g:[['he111',L,5,2.4,0,1],['bf109',M,2,2.5,6,0]]},
 {n:'I dock bruciano',ora:'ore 18',missione:0,g:[['ju88',L,5,2.2,0,1],['ju88',D,3,2.6,5,0],['bf109',M,3,2.5,8,0]]},
 {n:'La notte',ora:'ore 20:30',missione:1,notte:1,g:[['he111',L,6,2,0,1],['he111',L,4,2.4,3,0],['ju88',D,4,2.4,9,0]]}];
// raggio a terra della copertura di una batteria contro aerei alla quota h
const raggioA=(t,h)=>t==='cen'?TIPI.cen.raggio:t==='pes'&&h<110?0:Math.sqrt(Math.max(0,TIPI[t].raggio**2-(h-QUOTA)**2));
const cadenza=(b,u=b.uom)=>(u/TIPI[b.t].uom)**1.6;
const dist2=(a,x,z)=>Math.hypot(a.x-x,a.z-z);
class Piano extends Game{
 constructor(diff=1,rnd=Math.random){super(0,0,OBIETTIVI.map(o=>[o[1],0,o[2]]),[0,0,0,0,0],diff,rnd);
  this.fondo=1e9;this.ob=OBIETTIVI.map(([n,x,z])=>({n,x,z,hp:100}));this.bat=[];this.punti=PUNTI;this.ordini=0;this.persi=0;this.gap=Infinity;this.fase='piano';
  const pesca=a=>a[Math.floor(rnd()*a.length)];let prec=-1;
  this.m={e:1,w:ONDATE.map(w=>{const usate=[];return w.g.map(([k,a,n,dt,t,certo])=>{let d;do d=Math.floor(rnd()*DIR.length);while(usate.includes(d)||!usate.length&&d===prec);if(!usate.length)prec=d;usate.push(d);
   let altra;do altra=Math.floor(rnd()*DIR.length);while(altra===d);const coppia=rnd()<.5?[d,altra]:[altra,d];return{k,a,n,dt,t,certo,dir:d,coppia,ob:Math.floor(rnd()*OBIETTIVI.length)}})})}}
 // bersaglio vero: se quello previsto è già distrutto gli aerei puntano l'obiettivo più integro
 mira(ob){return this.ob[ob].hp>0?ob:this.ob.reduce((m,o,i)=>o.hp>this.ob[m].hp?i:m,0)}
 // ciò che il giocatore sa dell'ondata i
 ricognizione(i){return this.m.w[i].map(g=>g.certo?{dir:[g.dir],k:g.k,n:g.n,ob:this.mira(g.ob)}:{dir:g.coppia,k:null,a:g.a})}
 // rotta rettilinea a 280 m: punti coperti e salve pesanti ricevute prima dello sgancio
 rotta(dir,ob,k='he111'){const a=DIR[dir][1]*Math.PI/180,o=this.ob[ob]||{x:CENTRO[0],z:CENTRO[1]},ex=CENTRO[0]+Math.sin(a)*820,ez=CENTRO[1]-Math.cos(a)*820,L_=Math.hypot(o.x-ex,o.z-ez),v=T[k].v*this.df.v,sg=v*Math.sqrt(560/GB)+24,R=raggioA('pes',280),pt=[];let salve=0;
  for(let s=L_-10;s>=0;s-=10){const x=o.x+(ex-o.x)*s/L_,z=o.z+(ez-o.z)*s/L_;let n=0;for(const b of this.bat)if(b.t==='pes'&&b.hp>0&&b.uom>0&&b.pr!=='rip'&&dist2(b,x,z)<R){n++;if(s>sg)salve+=10/v*cadenza(b)/TIPI.pes.ric}pt.push({x,z,s,n})}return{pt,salve,sg}}
 posto(i){return this.bat.find(b=>b.i===i)}
 piazza(i,t){const T_=TIPI[t];if(this.posto(i)||this.punti<T_.costo||this.fase==='attacco')return null;this.punti-=T_.costo;
  const b={i,t,x:POSTI[i].x,z:POSTI[i].z,uom:T_.uom,hp:100,rel:0,pr:'auto',fer:0,arr:0,colpi:0,yaw:0,el:.4,nuova:1};this.bat.push(b);return b}
 togli(b){if(!b.nuova||this.fase==='attacco')return false;this.punti+=TIPI[b.t].costo;this.bat=this.bat.filter(q=>q!==b);return true}
 // ordini tra le ondate
 puo(c){return this.fase==='pausa'&&this.ordini>=c}
 sposta(a,b){if(!this.puo(1)||a===b)return 0;const n=Math.min(2,a.uom-1,TIPI[b.t].max-b.uom);if(n<1)return 0;a.uom-=n;b.uom+=n;this.ordini--;return n}
 ripara(b){if(!this.puo(1)||b.hp>=100)return false;b.hp=Math.min(100,b.hp+50);this.ordini--;return true}
 trasferisci(b,i){if(!this.puo(2)||this.posto(i))return false;Object.assign(b,{i,x:POSTI[i].x,z:POSTI[i].z});this.ordini-=2;return true}
 attacca(){if(this.fase==='attacco'||this.over)return;this.fase='attacco';this.bat.forEach(b=>{b.nuova=0;b.rel=0});this.gap=.01}
 startWave(){this.wave++;this.wt=0;for(const g of this.m.w[this.wave])g.ob=this.mira(g.ob);this.q=this.m.w[this.wave].flatMap(g=>Array.from({length:g.n},(_,i)=>({k:g,a:g.a,t:g.t+i*g.dt}))).sort((x,y)=>x.t-y.t);this.tot+=this.q.length;this.emit('wave')}
 spawn(g,a){super.spawn(g.k,a);const p=this.pl[this.pl.length-1],R=this.rnd;p.gr=g;const az=(DIR[g.dir][1]+(R()-.5)*16)*Math.PI/180;
  const o=this.ob[this.mira(g.ob)];
  let tx=o.x+(R()-.5)*36,tz=o.z+(R()-.5)*36;if(a===M||a===D&&R()<.5){const v=this.bat.filter(b=>b.hp>0);if(v.length){const b=v[Math.floor(R()*v.length)];tx=b.x;tz=b.z}}
  p.pos[0]=CENTRO[0]+Math.sin(az)*820;p.pos[2]=CENTRO[1]-Math.cos(az)*820;p.tg=[tx,0,tz];p.h=Math.atan2(tx-p.pos[0],-(tz-p.pos[2]));axes(p);p.vel=p.F.map(x=>x*p.v)}
 fly(p,dt){super.fly(p,dt);if(p.dead||p.doom)return;const d=Math.hypot(p.pos[0]-CENTRO[0],p.pos[2]-CENTRO[1]);
  if((p.away||p.st)&&d>560&&p.age>4){p.dead=1;if(p.away){this.fled++;this.score+=Math.round(p.t.pt*.6);p.gr.fug=(p.gr.fug||0)+1;this.emit('fled',{p})}}}
 drop(p,k){super.drop(p,k);if(!p.sg){p.sg=1;p.gr.sg=(p.gr.sg||0)+1}}
 credit(p){if(!p.paid)p.gr.giu=(p.gr.giu||0)+1;super.credit(p)}
 hurt(d,x,z){if(this.over)return;d*=GRAVITA[DIFF.indexOf(this.df)];this.emit('hit',{d,x,z});
  for(const b of this.bat){if(b.hp<=0)continue;const q=dist2(b,x,z);if(q>52)continue;const f=d*(1-q/75)*(b.pr==='rip'?.25:1);b.hp=Math.max(0,b.hp-f*9);b.fer+=f*.3;
   while(b.fer>=1){b.fer--;if(b.uom>0){b.uom--;this.persi++;this.emit('uomo',{b})}}if(b.hp<=0)this.emit('muta',{b})}
  const o=this.ob.reduce((a,c)=>dist2(c,x,z)<dist2(a,x,z)?c:a);if(o.hp>0&&dist2(o,x,z)<85){o.hp=Math.max(0,o.hp-d*2.7);if(o.hp<=0)this.emit('perso',{o})}
  this.hp=this.ob.reduce((s,q)=>s+q.hp,0)/this.ob.length;if(this.ob.filter(q=>q.hp<=0).length>=2)this.end(-1)}
 centrale(b){return this.bat.some(c=>c.t==='cen'&&c.hp>0&&c.uom>0&&c.pr!=='rip'&&dist2(c,b.x,b.z)<=TIPI.cen.raggio*(c.uom<2?.6:1))}
 anticipo(p,e){let q=p.pos,t=0;for(let i=0;i<4;i++){t=Math.hypot(q[0]-e[0],q[1]-e[1],q[2]-e[2])/BV;q=p.pos.map((x,j)=>x+p.vel[j]*t)}return[q,t]}
 bersaglio(b){const T_=TIPI[b.t];let m=null,md=1e9;for(const p of this.pl){if(p.doom||p.away||p.dead||b.t==='pes'&&p.pos[1]<110)continue;let d=Math.hypot(p.pos[0]-b.x,p.pos[1]-QUOTA,p.pos[2]-b.z);if(d>T_.raggio)continue;
   const caccia=p.a===M;if(b.pr==='bom'&&caccia||b.pr==='cac'&&!caccia)d+=1000;if(!caccia&&p.st&&!p.load)d+=500;if(d<md){md=d;m=p}}return m}
 spara(b,dt){const T_=TIPI[b.t];b.rel=Math.max(0,b.rel-dt);if(b.t==='cen'||b.hp<=0||b.uom<1||b.pr==='rip')return;const p=this.bersaglio(b);b.mira=p;if(!p)return;
  const e=[b.x,QUOTA,b.z],[q,t]=this.anticipo(p,e),d=[q[0]-e[0],q[1]-e[1],q[2]-e[2]],R=Math.hypot(...d);b.yaw=Math.atan2(d[0],-d[2]);b.el=Math.asin(clamp(d[1]/R,-1,1));if(b.rel>0)return;
  // meno uomini: attesa più lunga. Postazione danneggiata: mira peggiore.
  b.rel=T_.ric/cadenza(b)*(b.t==='pes'?.85+this.rnd()*.3:1);b.colpi++;const s=T_.err*(this.centrale(b)?.5:ONDATE[this.wave].notte?1.35:1)*(2.5-1.5*b.hp/100),G=()=>(this.rnd()+this.rnd()+this.rnd()-1.5)*1.6*s;
  for(let k=0;k<(b.t==='pes'?2:1);k++){const y=b.yaw+G(),a=b.el+G(),v=[Math.sin(y)*Math.cos(a)*BV,Math.sin(a)*BV,-Math.cos(y)*Math.cos(a)*BV];
   if(b.t==='pes')this.sh.push({pos:e.slice(),v,t:t*(1+(this.rnd()-.5)*.08)});else this.bu.push({pos:e.slice(),v,t:R/BV+.12,s:0})}
  this.emit('sparo',{b})}
 step(dt){super.step(dt);if(this.over){this.fase='fine';return}
  if(this.fase==='attacco'){for(const b of this.bat)this.spara(b,dt);if(this.gap>1&&this.gap<10){this.gap=Infinity;this.fase='pausa';this.ordini=ORDINI;this.punti+=RINFORZI;this.bu=[];this.sh=[];this.emit('pausa')}}}
 // salvataggio della partita, solo in pianificazione o tra due ondate (nessun aereo in volo)
 stato(){const o={df:DIFF.indexOf(this.df),bat:this.bat.map(({mira,...b})=>b)};for(const k of['m','ob','punti','ordini','persi','wave','score','down','fled','tot','hp','fase','id'])o[k]=this[k];return JSON.parse(JSON.stringify(o))}
 static riprendi(o){const g=new Piano(o.df),df=g.df;if(!['piano','pausa'].includes(o.fase)||o.ob.length!==OBIETTIVI.length||!o.bat.every(b=>TIPI[b.t]&&POSTI[b.i]))throw Error('salvataggio non valido');return Object.assign(g,o,{df,gap:Infinity})}
 stars(){const w=this.over>0;return[w,w&&this.hp>=50,w&&this.hp>=75,w&&(this.down+this.fled)/Math.max(1,this.tot)>=.7,w&&this.persi<=6]}
}
