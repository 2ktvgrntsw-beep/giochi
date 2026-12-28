// Simulazione: unità = metri (sagome ingrandite), secondi. Assi: x destra, y su, -z avanti.
// Coordinate locali aereo: [destra, alto, avanti].
const clamp=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI};
const EYE=[0,16,0],BV=520,GB=48,SALVA=7; // SALVA: metri tra ciascuno scoppio e il punto mirato
// z: ingrandimento, v: velocità, tough: robustezza, eng: posizioni motori, crew: chi può riprendere i comandi
const T={
 he111:{n:'He 111',span:22.6,len:16.4,z:1.5,v:52,tough:1.5,eng:[[-3.3,-.2,2.6],[3.3,-.2,2.6]],pilot:[0,.5,5.6],tail:[0,.6,-7],crew:.5,pt:100},
 ju88:{n:'Ju 88',span:20,len:14.4,z:1.5,v:60,tough:1.35,eng:[[-2.9,-.2,2.8],[2.9,-.2,2.8]],pilot:[0,.7,3.9],tail:[0,.5,-6.4],crew:.4,pt:120},
 ju87:{n:'Ju 87',span:13.8,len:11,z:1.8,v:58,tough:1,eng:[[0,0,4]],pilot:[0,.8,.9],tail:[0,.4,-5],crew:0,pt:120},
 d3a:{n:'D3A',span:14.4,len:10.2,z:1.8,v:62,tough:.85,eng:[[0,0,3.8]],pilot:[0,.8,.8],tail:[0,.4,-4.6],crew:0,pt:120},
 b5n:{n:'B5N',span:15.5,len:10.3,z:1.8,v:58,tough:.8,eng:[[0,0,3.8]],pilot:[0,.8,1],tail:[0,.4,-4.6],crew:0,pt:120},
 a6m:{n:'A6M Zero',span:12,len:9,z:2,v:92,tough:.6,eng:[[0,0,3.3]],pilot:[0,.7,.3],tail:[0,.3,-4],crew:0,pt:150},
 bf109:{n:'Bf 109',span:9.9,len:8.9,z:2.1,v:95,tough:.75,eng:[[0,0,3]],pilot:[0,.7,0],tail:[0,.3,-4],crew:0,pt:150},
 v1:{n:'V-1',span:5.4,len:8.3,z:2.5,v:100,tough:.7,eng:[[0,1,-3]],pilot:[0,0,-1.6],tail:[0,.1,-3.6],crew:0,pt:140}};
const PARTS={pilot:'pilota',engL:'motore sinistro',engR:'motore destro',eng:'motore',fuel:'serbatoio',wl:'ala sinistra',wr:'ala destra',tail:'impennaggi'};
// ondata: [tipo, ruolo, quanti, intervallo, inizio]
const L='liv',D='pic',SI='sil',M='mit',V='v1',C='tra';
const BATTLES=[
 {k:'londra',n:'Londra',m:[
  {e:1.06,n:'I dock in fiamme',t:'7 settembre 1940, pomeriggio',sky:'tramonto',d:'Primo giorno del Blitz: i bombardieri puntano ai dock dell’East End.',w:[[['he111',L,3,5,0]],[['he111',L,4,4,0]],[['he111',L,5,3.6,0],['bf109',M,1,1,6]]]},
  {e:0.9,n:'Notte sul Tamigi',t:'7 settembre 1940, notte',sky:'notte',d:'Gli incendi guidano la seconda ondata. Spari alla luce dei proiettori.',w:[[['he111',L,4,4.4,0]],[['he111',L,5,3.8,0]],[['he111',L,5,3.4,0],['ju88',L,2,6,4]]]},
  {e:0.52,n:'Il giorno decisivo',t:'15 settembre 1940',sky:'giorno',d:'Il grande attacco diurno, oggi ricordato come Battle of Britain Day.',w:[[['he111',L,4,3.6,0],['bf109',M,2,6,4]],[['ju88',L,5,3.4,0],['bf109',M,2,5,3]],[['he111',L,6,3,0],['bf109',M,4,4,3]]]},
  {e:0.57,n:'Il secondo grande incendio',t:'29 dicembre 1940, notte',sky:'notte',d:'Raid incendiario sulla City, attorno a St Paul.',w:[[['he111',L,6,3,0]],[['ju88',L,4,3.4,0],['he111',L,4,3.4,1.7]],[['he111',L,8,2.5,0],['ju88',L,3,5,3]]]}]},
 {k:'pearl',n:'Pearl Harbor',m:[
  {e:0.93,n:'Ore 7:55',t:'7 dicembre 1941, prima ondata',sky:'mattino',d:'Gli aerosiluranti arrivano bassi sull’acqua. Colpiscili prima dello sgancio.',w:[[['b5n',SI,3,5,0]],[['b5n',SI,4,4,0]],[['b5n',SI,5,3.8,0],['a6m',M,1,1,5]]]},
  {e:0.62,n:'Bombe sulle corazzate',t:'7 dicembre 1941, poco dopo le 8',sky:'mattino',d:'I B5N tornano in quota con bombe perforanti.',w:[[['b5n',L,5,3.4,0]],[['b5n',L,4,3.6,0],['b5n',SI,3,5,2]],[['b5n',L,6,3,0],['a6m',M,3,4.5,3]]]},
  {e:0.64,n:'La seconda ondata',t:'7 dicembre 1941, verso le 8:50',sky:'giorno',d:'Tocca ai bombardieri in picchiata D3A.',w:[[['d3a',D,4,3.8,0]],[['d3a',D,5,3.4,0],['a6m',M,2,5,3]],[['d3a',D,7,2.9,0],['a6m',M,3,4.5,2]]]},
  {e:0.45,n:'La corsa della Nevada',t:'7 dicembre 1941, verso le 9',sky:'giorno',d:'La USS Nevada è l’unica corazzata a mettersi in moto, e attira i D3A.',w:[[['d3a',D,6,3,0]],[['d3a',D,6,2.8,0],['a6m',M,4,4,1]],[['d3a',D,9,2.3,0],['a6m',M,4,4,3]]]}]},
 {k:'malta',n:'Malta',m:[
  {e:0.92,n:'La Illustrious in porto',t:'16 gennaio 1941',sky:'giorno',d:'Gli Stuka cercano la portaerei danneggiata, ormeggiata nel Porto Grande.',w:[[['ju87',D,4,4,0]],[['ju87',D,5,3.5,0]],[['ju87',D,5,3.4,0],['ju88',L,3,5,2]]]},
  {e:0.55,n:'Aeroporto di Luqa',t:'15 febbraio 1942',sky:'mattino',d:'Forte attacco di Ju 88 scortati da Bf 109.',w:[[['ju88',L,5,3.4,0]],[['ju88',L,5,3.2,0],['bf109',M,3,4,2]],[['ju88',L,7,2.8,0],['bf109',M,3,4.5,3]]]},
  {e:0.55,n:'Il mese peggiore',t:'aprile 1942',sky:'tramonto',d:'Incursioni ogni giorno. L’isola riceve la George Cross.',w:[[['ju87',D,5,3,0],['ju88',L,2,5,3]],[['ju88',L,5,3,0],['ju87',D,4,3.4,1.5]],[['ju87',D,8,2.5,0],['ju88',L,4,4,2]]]},
  {e:0.4,n:'La Welshman deve scaricare',t:'10 maggio 1942',sky:'giorno',d:'Proteggi la nave che porta munizioni all’isola.',w:[[['ju87',D,7,2.6,0]],[['ju88',L,6,2.8,0],['bf109',M,4,3.6,2]],[['ju87',D,9,2.2,0],['ju88',L,5,3.2,2],['bf109',M,3,5,4]]]}]},
 {k:'stalin',n:'Stalingrado',m:[
  {e:0.69,n:'La città brucia',t:'23 agosto 1942',sky:'fumo',d:'Il grande bombardamento. Tra le batterie c’è il 1077º reggimento, quasi tutto di giovani volontarie.',w:[[['he111',L,5,3.4,0]],[['he111',L,4,3.4,0],['ju87',D,3,4,2]],[['he111',L,6,3,0],['ju88',L,3,4,2]]]},
  {e:0.53,n:'I traghetti del Volga',t:'settembre 1942',sky:'giorno',d:'Gli Stuka vogliono tagliare i rifornimenti che attraversano il fiume.',w:[[['ju87',D,5,3,0]],[['ju87',D,6,2.8,0],['bf109',M,3,4,2]],[['ju87',D,9,2.3,0],['bf109',M,3,4.5,3]]]},
  {e:0.4,n:'Fabbrica di trattori',t:'14 ottobre 1942',sky:'fumo',d:'L’assalto più duro ai quartieri industriali.',w:[[['ju87',D,6,2.6,0],['he111',L,3,4,1]],[['ju88',L,5,2.8,0],['ju87',D,5,2.8,1]],[['ju87',D,9,2.1,0],['he111',L,5,3.2,1],['bf109',M,3,4.5,3]]]},
  {n:'Il ponte aereo',t:'dicembre 1942',sky:'neve',stop:6,d:'Ora sono loro accerchiati: gli He 111 portano rifornimenti. Non farne passare più di 6.',w:[[['he111',C,5,3.2,0]],[['he111',C,6,2.7,0],['bf109',M,2,5,2]],[['he111',C,9,2.2,0],['bf109',M,3,5,2]]]}]},
 {k:'anversa',n:'Anversa',m:[
  {e:2.71,n:'I primi V-1',t:'ottobre 1944',sky:'nuvole',prox:1,d:'Operazione Antwerp X: bombe volanti contro il porto. I tuoi colpi hanno la spoletta di prossimità.',w:[[['v1',V,4,3.6,0]],[['v1',V,6,3,0]],[['v1',V,8,2.6,0]]]},
  {e:1.53,n:'L’offensiva delle Ardenne',t:'dicembre 1944',sky:'neve',prox:1,d:'Anversa è l’obiettivo dell’offensiva tedesca: i lanci si intensificano.',w:[[['v1',V,7,2.6,0]],[['v1',V,9,2.2,0]],[['v1',V,12,1.9,0]]]},
  {e:0.37,n:'Capodanno a Deurne',t:'1 gennaio 1945',sky:'mattino',prox:1,d:'Operazione Bodenplatte: i Bf 109 attaccano a volo radente l’aeroporto.',w:[[['bf109',M,6,2.4,0]],[['bf109',M,8,2,0]],[['bf109',M,11,1.7,0]]]},
  {e:1.28,n:'Gli ultimi lanci',t:'marzo 1945',sky:'notte',prox:1,d:'L’ultima fase dell’assedio dal cielo, di notte.',w:[[['v1',V,10,2,0]],[['v1',V,12,1.8,0]],[['v1',V,16,1.55,0]]]}]}];
// Officina: 5 migliorie, 4 livelli
const COST=[80,160,280,420],f1=v=>v.toFixed(1).replace('.',',');
const pc=v=>v?'+'+Math.round(v*100)+'%':'base';
// v: valore al livello l. cosa: spiegazione. dati: righe "adesso → dopo". quando: a chi serve.
const UP=[{n:'Caricamento cannone',v:l=>1.9*.87**l,cosa:'Accorcia l’attesa tra una salva del cannone e la successiva.',
  dati:[['Attesa',v=>f1(v)+' s'],['Salve al minuto',v=>Math.round(60/v)]],quando:'Utile se sbagli spesso o se gli aerei arrivano in gruppo.'},
 {n:'Carica esplosiva',v:l=>34+4*l,cosa:'Allarga lo scoppio dei colpi di cannone: ferisce anche gli aerei che manchi di poco.',
  dati:[['Raggio dello scoppio',v=>v+' m'],['Danno dello scoppio',(v,l)=>pc(.08*l)]],quando:'È quella che perdona di più gli errori di mira.'},
 {n:'Velocità iniziale',v:l=>1+.12*l,cosa:'Proiettili più veloci, sia del cannone sia della mitragliera: devi mirare meno in anticipo.',
  dati:[['Velocità',v=>Math.round(BV*v)+' m/s'],['Anticipo su un Bf 109 a 500 m',v=>Math.round(T.bf109.v*500/BV/v)+' m']],quando:'Utile contro caccia, V-1 e bersagli lontani.'},
 {n:'Calibro mitragliera',v:l=>1+.22*l,cosa:'Ogni proiettile di mitragliera fa più danno a pilota, motori, serbatoi, ali e coda. Non cambia il cannone.',
  dati:[['Danno per colpo',v=>pc(v-1)]],quando:'Utile se colpisci spesso da vicino con la mitragliera.'},
 {n:'Raffreddamento',v:l=>.27*.84**l,cosa:'Puoi tenere premuta la mitragliera più a lungo prima che si surriscaldi. Se si blocca, il fermo resta di 2,4 s.',
  dati:[['Raffica continua',v=>f1(1/v)+' s'],['Colpi per raffica',v=>Math.round(1/v/.085)]],quando:'Serve solo se le canne ti si bloccano spesso: con raffiche brevi cambia poco.'}];
// Munizioni speciali del cannone: si comprano a casse, si consumano sparando. max: quante se ne portano in missione. si: dove servono
const LUCE=16,ILL=380,ABB=330; // illuminante: durata (s), raggio (m), errore aggiunto a chi sgancia abbagliato
const PX=2,PR=1.3; // prossimità: danno e raggio rispetto al colpo a tempo
const MUN={p:{n:'Prossimità',b:'Prossim.',cassa:6,max:12,costo:120,u:'salve',si:m=>!m.prox,no:'Ad Anversa è già in dotazione, gratis.',
  cosa:'La spoletta sente l’aereo e scoppia nel punto più vicino. Danno doppio e scoppio più largo del 30% rispetto al colpo a tempo.',quando:'In Europa le batterie a terra la ebbero solo dal 1944: nelle battaglie prima è fuori dal suo tempo. Tienila per caccia e picchiatori.'},
 i:{n:'Illuminante',b:'Illumin.',cassa:3,max:3,costo:90,u:'colpi',si:m=>['notte','tramonto','fumo'].includes(m.sky)&&m.w[0][0][1]!==V,no:'Serve solo di notte, al tramonto o nel fumo, contro aerei con equipaggio.',
  cosa:`Non ferisce: accende un bengala che scende lento per ${LUCE} secondi. Entro ${ILL} metri abbaglia chi punta le bombe e ti segna l’anticipo di ogni aereo, anche ad Asso.`,quando:'Sparalo quando un gruppo si avvicina, prima che sganci.'}};
// Difficoltà: danni subiti, robustezza e velocità degli aerei, crediti
const DIFF=[{n:'Recluta',e:.5,tough:.65,v:.85,cr:.8},{n:'Veterano',e:1,tough:1,v:1,cr:1},{n:'Asso',e:1.45,tough:1.2,v:1.12,cr:1.6}];
function axes(p){const ch=Math.cos(p.h),sh=Math.sin(p.h),cp=Math.cos(p.p),sp=Math.sin(p.p),cr=Math.cos(p.r),sr=Math.sin(p.r);
  const F=[sh*cp,sp,-ch*cp],R0=[ch,0,sh],U0=[-sp*sh,cp,sp*ch];
  p.F=F;p.R=[R0[0]*cr-U0[0]*sr,-U0[1]*sr,R0[2]*cr-U0[2]*sr];p.U=[U0[0]*cr+R0[0]*sr,U0[1]*cr,U0[2]*cr+R0[2]*sr]}
const toW=(p,a)=>{const z=p.t.z;return[0,1,2].map(i=>p.pos[i]+z*(p.R[i]*a[0]+p.U[i]*a[1]+p.F[i]*a[2]))};
const toL=(p,w)=>{const d=[w[0]-p.pos[0],w[1]-p.pos[1],w[2]-p.pos[2]],z=p.t.z,o=a=>(d[0]*a[0]+d[1]*a[1]+d[2]*a[2])/z;return[o(p.R),o(p.U),o(p.F)]};
class Game{
 constructor(b,m,targets,up=[0,0,0,0,0],diff=1,rnd=Math.random){this.df=DIFF[diff];this.b=BATTLES[b];this.m=this.b.m[m];this.tg=targets;this.up=up;this.u=UP.map((q,i)=>q.v(up[i]));this.rnd=rnd;this.bv=BV*this.u[2];
  Object.assign(this,{t:0,hp:100,score:0,wave:-1,wt:0,gap:3,q:[],pl:[],bo:[],bu:[],sh:[],ev:[],heat:0,jam:0,rel:0,cd:0,down:0,fled:0,tot:0,through:0,fired:0,hits:0,over:0,side:1,mul:1,id:0,aim:[0,.2],mun:{p:0,i:0},tipo:'t',lu:[]})}
 lit(p){return this.lu.some(l=>Math.hypot(l.pos[0]-p.pos[0],l.pos[1]-p.pos[1],l.pos[2]-p.pos[2])<ILL)}
 dir(){const[y,p]=this.aim;return[Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)]}
 emit(e,o){this.ev.push({e,...o})}
 startWave(){this.wave++;this.wt=0;this.q=this.m.w[this.wave].flatMap(([k,a,n,dt,s])=>Array.from({length:n},(_,i)=>({k,a,t:s+i*dt}))).sort((x,y)=>x.t-y.t);this.tot+=this.q.length;this.emit('wave')}
 spawn(k,a){const R=this.rnd,t={...T[k]},az=(R()-.5)*1.7,d=a===M||a===V?1250:1050,tg=this.tg[Math.floor(R()*this.tg.length)];
  t.v*=this.df.v;t.tough*=this.df.tough;const alt=a===L?235+R()*90:a===D?290+R()*60:a===SI?70+R()*20:a===M?170+R()*80:a===V?170+R()*90:190+R()*90;
  const pos=[Math.sin(az)*d,alt,-Math.cos(az)*d],wp=a===C?[(R()-.5)*500,alt,120+R()*200]:[tg[0]+(R()-.5)*20,0,tg[2]+(R()-.5)*20];
  const p={id:++this.id,k,t,a,pos,tg:wp,v:t.v,h:Math.atan2(wp[0]-pos[0],-(wp[2]-pos[2])),p:0,r:0,st:0,age:0,seed:R()*2-1,n:0,
   pilot:1,eng:t.eng.map(()=>1),fuel:1,wl:1,wr:1,tail:1,fire:0,leak:0,marks:[],doom:0,away:0,load:a===L?3:a===D||a===SI?1:0};
  axes(p);p.vel=p.F.map(x=>x*p.v);this.pl.push(p);this.emit('spawn',{p})}
 hurt(d,x,z){if(this.over||this.m.stop!==undefined)return;this.hp=Math.max(0,this.hp-d*(this.m.e||1)*this.df.e);this.emit('hit',{d,x,z});if(!this.hp)this.end(-1)}
 end(r){if(this.over)return;this.over=r;if(r>0)this.score+=Math.round((this.m.stop!==undefined?100:this.hp)*5*this.mul);this.emit('over')}
 stars(){const w=this.over>0,st=this.m.stop,k=(this.down+this.fled)/Math.max(1,this.tot),q=st!==undefined;return[w,w&&(q?this.through<=st*2/3:this.hp>=50),w&&(q?this.through<=st/3:this.hp>=75),w&&k>=.6,w&&k>=.85]}
 credit(p){if(p.paid)return;p.paid=1;this.down++;const s=Math.round(p.t.pt*this.mul);this.score+=s;this.emit('kill',{p})}
 say(p,part,s){this.emit('dmg',{p,part,s})}
 // danno a un componente: soglie = eventi leggibili
 part(p,k,i,d){d/=p.t.tough;const o=k==='eng'?p.eng[i]:p[k];if(o<=0)return;const n=Math.max(0,o-d);if(k==='eng')p.eng[i]=n;else p[k]=n;
  const R=this.rnd,nm=k==='eng'?(p.eng.length>1?(i?PARTS.engR:PARTS.engL):PARTS.eng):PARTS[k];
  if(k==='pilot'){if(p.a===V){if(n<=0&&!p.boom)this.blow(p);return}if(n<=0){this.say(p,nm,'fuori combattimento');p.re=R()<p.t.crew?2.2:0}else if(o>.65&&n<=.65)this.say(p,nm,'ferito')}
  if(k==='eng'){if(o>.6&&n<=.6)this.say(p,nm,'perde potenza');if(n<=0){this.say(p,nm,'fermo');if(R()<.45)this.ignite(p,i?1:-1)}}
  if(k==='fuel'){if(o>.7&&n<=.7){p.leak=1;this.say(p,nm,'forato')}if(n<.45&&R()<.5)this.ignite(p,p.seed>0?1:-1);if(n<=0)this.ignite(p,p.seed>0?1:-1)}
  if((k==='wl'||k==='wr')){if(o>.5&&n<=.5)this.say(p,nm,'danneggiata');if(n<=0){p.lost=k;this.say(p,nm,'staccata');this.emit('wing',{p,k})}}
  if(k==='tail'&&o>.5&&n<=.5)this.say(p,nm,'danneggiati');}
 ignite(p,s){if(!p.fire){p.fire=.01;p.fs=p.eng.length>1?s:0;this.say(p,'','in fiamme')}}
 blow(p){if(p.boom)return;p.boom=1;this.credit(p);p.dead=1;this.emit('blow',{p})}
 // colpo in coordinate locali: trova i componenti vicini
 strike(p,l,d,rad){const t=p.t,h=t.span/2,dd=(a,r)=>Math.max(0,1-Math.hypot(l[0]-a[0],(l[1]-a[1])*.8,l[2]-a[2])/(r+rad));
  const ax=Math.abs(l[0]);let k=dd(t.pilot,1.5);if(k)this.part(p,'pilot',0,d*k*1.8);
  t.eng.forEach((e,i)=>{k=dd(e,1.7);if(k)this.part(p,'eng',i,d*k*1.3)});
  k=Math.max(dd([-h*.22,0,.4],1.5),dd([h*.22,0,.4],1.5));if(k)this.part(p,'fuel',0,d*k*.9);
  if(ax>h*.16||rad>4){const w=dd([Math.sign(l[0]||p.seed)*clamp(ax,h*.2,h),0,.3],2);if(w)this.part(p,l[0]<0?'wl':'wr',0,d*w*.42)}
  k=dd(t.tail,2.2);if(k)this.part(p,'tail',0,d*k*1.1);
  if(p.marks.length<8)p.marks.push([l[0],l[1],l[2],.5+Math.min(1.6,rad*.12)+d*.5]);
  // bomba a bordo
  if(p.load&&d>.5&&Math.hypot(...l)<3&&this.rnd()<.05)this.blow(p)}
 fly(p,dt){const t=p.t,R=this.rnd;p.age+=dt;
  if(p.pilot<=0&&p.re>0){p.re-=dt;if(p.re<=0){p.pilot=.5;p.away=1;this.say(p,'','comandi ripresi da un altro membro')}}
  const dp=p.pilot<=0?0:p.pilot<=.65?.45:1,P=p.eng.reduce((a,b)=>a+(b<=0?0:.35+.65*b),0)/p.eng.length,C_=dp*(.2+.8*p.tail),Lf=Math.min(p.wl,p.wr);
  if(p.fire){p.fire+=dt;const w=p.fs<0?'wl':'wr';if(p[w]>0)this.part(p,w,0,dt*.1*t.tough);if(p.fuel<.45&&R()<dt*.22){this.blow(p);return}}
  const lost=p.wl<=0||p.wr<=0;
  if(!p.doom&&(lost||p.pilot<=0&&!(p.re>0)||P<.05||p.fire>5||p.tail<=0)){p.doom=1;this.credit(p);if(p.a!==V&&p.pilot>0&&p.pos[1]>70)this.emit('bail',{p});}
  const hurtSum=(1-p.pilot)*1.2+(1-P)+(1-Lf)+(1-p.tail)*.8+(p.leak?.3:0)+(p.fire?.8:0);
  if(!p.away&&!p.doom&&p.a!==V&&p.st===0&&hurtSum>.75+Math.abs(p.seed)*.6){p.away=1;p.load=0;this.say(p,'','si ritira')}
  // comandi voluti
  const dx=p.tg[0]-p.pos[0],dz=p.tg[2]-p.pos[2],dist=Math.hypot(dx,dz);let hd=Math.atan2(dx,-dz),pd=0;p.md=Math.min(p.md??1e9,dist);if(p.st===0&&dist>p.md+50&&(p.a===M||p.a===SI||p.a===D)){p.st=p.a===D?2:1;if(p.load){p.load=0}}
  if(p.away){hd=p.pos[0]>0?1.9:-1.9;if(p.pos[1]<120)pd=.12}
  else if(p.a===L){if(p.load&&dist<p.v*Math.sqrt(2*p.pos[1]/GB)+(p.load-2)*24){p.load--;this.drop(p,0)}if(!p.load||p.st)hd=p.h;if(!p.load)p.st=1}
  else if(p.a===C){if(dist<60)p.st=1;if(p.st)hd=p.h}
  else if(p.a===D){if(p.st===0&&dist<190)p.st=1;if(p.st===1){pd=-Math.atan2(p.pos[1],Math.max(1,dist));if(p.pos[1]<125){p.st=2;p.load=0;this.drop(p,1);p.ex=p.h}}if(p.st===2){p.ex??=p.h;hd=p.ex;pd=p.pos[1]<150?.3:0}}
  else if(p.a===SI){if(p.st===0){pd=clamp((26-p.pos[1])*.006,-.2,.1);if(dist<330){p.st=1;p.load=0;this.drop(p,2)}}else{hd=p.h;pd=p.pos[1]<90?.22:0}}
  else if(p.a===M){if(p.st===0){pd=dist<620?-Math.atan2(p.pos[1]-22,dist+60):0;if(dist<430&&dist>130&&C_>.3){p.g=(p.g||0)-dt;if(p.g<=0){p.g=.12;const e=(1-C_)*60+9;this.emit('mg',{p,to:[p.tg[0]+(R()-.5)*e*2,2,p.tg[2]+(R()-.5)*e*2]});this.hurt(.55*C_,p.tg[0],p.tg[2])}}if(dist<140)p.st=1}else{p.ex??=p.h+p.seed*.5;hd=p.ex;pd=p.pos[1]<180?.35:0}}
  else if(p.a===V){if(p.st===0&&dist<p.pos[1]*1.1)p.st=1;if(p.st)pd=-Math.atan2(p.pos[1],Math.max(1,dist))}
  // dinamica: assetto, asimmetrie, perdita di portanza e potenza
  const asym=p.eng.length>1?((p.eng[0]>0)-(p.eng[1]>0))*.35+(p.eng[0]-p.eng[1])*.2:0,bias=(p.wl-p.wr)*1.1+asym,wob=Math.sin(p.age*2.3+p.seed*9)*(1-C_)*.45;
  if(p.doom){const rr=lost?(p.wr<=0?4.5:-4.5):(bias*1.6+p.seed*.9);p.rr=(p.rr||0)+(rr-(p.rr||0))*dt*1.5;p.r+=p.rr*dt;p.p+=((lost?-1.25:P<.05&&dp>.4?-.28:-.95)-p.p)*dt*(lost?1.1:.45)}
  else{const cmd=clamp(wrap(hd-p.h)*2.2,-1,1)*C_,want=cmd+bias*(1.3-C_)+wob;p.r+=(want-p.r)*dt*(.5+1.6*C_);
   const sink=-(1-P)*.3-(1-Lf)*.22;p.p+=((pd*(.35+.65*C_)+sink*(pd>0?1:.8)+wob*.25)-p.p)*dt*(p.a===D&&p.st===1?1.9:.5+1.3*C_)}
  if(p.a===V&&!p.doom&&p.st)p.h+=wrap(hd-p.h)*dt*3;
  p.h+=clamp(Math.sin(p.r),-1,1)*dt*(p.doom?.5:.62)*(60/p.v+.3);
  const v0=t.v*(.55+.45*P)*(p.a===D&&p.st===1?1.6:1);p.v+=((v0-p.v)*.5-Math.sin(p.p)*22)*dt;p.v=clamp(p.v,25,t.v*2);
  axes(p);for(let i=0;i<3;i++){p.vel[i]=p.F[i]*p.v;p.pos[i]+=p.vel[i]*dt}if(p.doom){p.vel[1]-=8;p.pos[1]-=8*dt}
  if(p.pos[1]<4){p.dead=1;if(p.a===V&&!p.doom){this.hurt(9,p.pos[0],p.pos[2])}else this.credit(p);this.emit('crash',{p,big:p.a===V||p.load>0})}
  const far=Math.hypot(p.pos[0],p.pos[2]);
  if(p.age>4&&(p.pos[2]>(this.fondo||260)||far>1350||p.away&&far>900)){p.dead=1;if(p.doom)return;if(p.away){this.fled++;this.score+=Math.round(p.t.pt*.6*this.mul);this.emit('fled',{p})}
   else if(p.a===C){this.through++;this.emit('pass',{p});if(this.through>this.m.stop)this.end(-1)}}}
 drop(p,k){const e=(1-(p.pilot<=.65?.4:1)*p.tail)*90+(k===0?16:8)+(this.lit(p)?ABB:0),R=this.rnd;let v;
  if(k===2)v=[p.F[0]*36,0,p.F[2]*36];else if(k===1)v=p.vel.slice();else v=[p.vel[0],0,p.vel[2]];
  this.bo.push({k,pos:p.pos.slice(),v,er:[(R()-.5)*e*.12,(R()-.5)*e*.12],tg:p.tg});this.emit('drop',{p,k})}
 heavy(tgt){if(this.rel>0||this.over)return false;const d=this.dir();let r=650;if(tgt){const l=this.lead(tgt);r=Math.hypot(l[0]-EYE[0],l[1]-EYE[1],l[2]-EYE[2])}
  const k=this.mun[this.tipo]>0?this.tipo:'t';if(k!=='t'){if(!--this.mun[k])this.tipo='t';this.emit('usa',{k})}
  if(k==='i'){this.sh.push({pos:EYE.slice(),v:d.map(x=>x*this.bv),t:r/this.bv,k});this.rel=this.u[0];this.emit('heavy',{});return true}
  // salva di due colpi: scoppiano ai due lati del punto mirato, uno poco prima e uno poco dopo
  const[y,p]=this.aim;for(const j of[-1,1]){const w=y+j*Math.min(.03,SALVA/r/Math.cos(p));this.sh.push({pos:EYE.slice(),v:[Math.sin(w)*Math.cos(p),d[1],-Math.cos(w)*Math.cos(p)].map(x=>x*this.bv),t:(r+j*SALVA)/this.bv*(k==='p'?1.25:1),k})}
  this.rel=this.u[0];this.fired++;this.emit('heavy',{});return true}
 auto(dt){this.trig=1;if(this.jam>0||this.over)return;this.heat+=dt*this.u[4];if(this.heat>=1){this.heat=1;this.jam=2.4;this.emit('jam',{});return}
  this.cd-=dt;while(this.cd<=0){this.cd+=.085;this.side*=-1;const[y,p]=this.aim,R=this.rnd,s=.0045,a=y+(R()-.5)*s*2,b=p+(R()-.5)*s*2,d=[Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b)];
   this.bu.push({pos:EYE.slice(),v:d.map(x=>x*this.bv),t:2,s:this.side});this.emit('auto',{s:this.side})}}
 lead(p){let q=p.pos,t=0;for(let i=0;i<5;i++){t=Math.hypot(q[0]-EYE[0],q[1]-EYE[1],q[2]-EYE[2])/this.bv;q=p.pos.map((x,j)=>x+p.vel[j]*t)}return q}
 burst(s){let h=0;const px=s.k==='p',Rr=this.u[1]*(px?PR:1);this.emit('flak',{pos:s.pos.slice(),R:Rr});
  for(const p of this.pl){if(p.dead)continue;const l=toL(p,s.pos),d=Math.max(0,Math.hypot(...l)*p.t.z-p.t.span*.25*p.t.z);if(d<Rr){h=1;const q=1-d/Rr,n=5;
    for(let i=0;i<n;i++){const f=[(this.rnd()-.5)*p.t.span*.9,0,(this.rnd()-.5)*p.t.len*.9];const c=[0,1,2].map(j=>f[j]*.65+clamp(l[j],-p.t.span/2,p.t.span/2)*.35);this.strike(p,c,.62*q*(px?PX:1)*(1+.08*this.up[1]),1.2)}}}
  this.hits+=h}
 step(dt){this.t+=dt;
  if(!this.over){if(this.gap>0){this.gap-=dt;if(this.gap<=0)this.startWave()}else{this.wt+=dt;while(this.q.length&&this.q[0].t<=this.wt){const s=this.q.shift();this.spawn(s.k,s.a)}
   if(!this.q.length&&!this.pl.some(p=>!p.doom)&&!this.bo.length){if(this.wave===this.m.w.length-1)this.end(1);else{this.gap=3.5;this.emit('clear')}}}}
  this.rel=Math.max(0,this.rel-dt);if(this.jam>0){this.jam-=dt;this.heat=Math.max(0,this.jam/2.4)}else if(!this.trig){this.heat=Math.max(0,this.heat-dt*.42);this.cd=0}this.trig=0;
  for(const p of this.pl)if(!p.dead)this.fly(p,dt);
  for(const s of this.sh){for(let i=0;i<3;i++)s.pos[i]+=s.v[i]*dt;s.t-=dt;let f=s.t<=0;if(this.m.prox&&!f)for(const p of this.pl)if(Math.hypot(p.pos[0]-s.pos[0],p.pos[1]-s.pos[1],p.pos[2]-s.pos[2])<20)f=true;
   if(s.k==='p'&&!f){let d=1e9;for(const p of this.pl)if(!p.dead&&!p.doom)d=Math.min(d,Math.hypot(p.pos[0]-s.pos[0],p.pos[1]-s.pos[1],p.pos[2]-s.pos[2]));if(d<12||d<45&&d>s.d)f=true;s.d=d}
   if(f){s.dead=1;if(s.k==='i'){const l={pos:[s.pos[0],s.pos[1]+25,s.pos[2]],t:LUCE};this.lu.push(l);this.emit('luce',{pos:l.pos})}else this.burst(s)}}
  for(const l of this.lu){l.t-=dt;l.pos[1]-=5*dt}this.lu=this.lu.filter(l=>l.t>0);
  for(const b of this.bu){const a=b.pos.slice();for(let i=0;i<3;i++)b.pos[i]+=b.v[i]*dt;b.t-=dt;if(b.t<0){b.dead=1;continue}
   for(const p of this.pl){if(p.dead)continue;const sz=p.t.span*p.t.z*.6+12;if(Math.hypot(p.pos[0]-b.pos[0],p.pos[1]-b.pos[1],p.pos[2]-b.pos[2])>sz)continue;
    let best=9,bl=null;for(let k=0;k<=4;k++){const l=toL(p,a.map((x,i)=>x+(b.pos[i]-x)*k/4)),h=p.t.span/2;
     const body=Math.max(0,Math.abs(l[2])-p.t.len/2)+Math.max(0,Math.hypot(l[0],l[1])-1.1),wing=Math.max(0,Math.abs(l[0])-h)+Math.max(0,Math.abs(l[2]-.3)-1.5)+Math.max(0,Math.abs(l[1])-.6),d=Math.min(body,wing);if(d<best){best=d;bl=l}}
    if(best<.9){b.dead=1;this.strike(p,bl,.23*this.u[3],.9);this.emit('spark',{pos:toW(p,bl)});break}}}
  for(const b of this.bo){if(b.k===2){b.v[1]=b.pos[1]>.6?b.v[1]-20*dt:0;if(b.pos[1]<.6)b.pos[1]=.5;const d=(b.tg[0]-b.pos[0])*b.v[0]+(b.tg[2]-b.pos[2])*b.v[2];if(d<=0){b.dead=1;const m=Math.hypot(b.tg[0]-b.pos[0],b.tg[2]-b.pos[2]);this.hurt(m<45?9:3,b.pos[0],b.pos[2]);this.emit('bomb',{pos:b.pos.slice(),k:2})}}
   else{b.v[1]-=GB*dt;b.v[0]+=b.er[0]*dt;b.v[2]+=b.er[1]*dt}
   for(let i=0;i<3;i++)b.pos[i]+=b.v[i]*dt;
   if(b.k<2&&b.pos[1]<3){b.dead=1;const m=Math.hypot(b.tg[0]-b.pos[0],b.tg[2]-b.pos[2]);this.hurt((b.k?7:2.6)*(m<55?1:.35),b.pos[0],b.pos[2]);this.emit('bomb',{pos:b.pos.slice(),k:b.k})}}
  this.pl=this.pl.filter(p=>!p.dead);for(const k of['bo','sh','bu'])this[k]=this[k].filter(o=>!o.dead)}
}
