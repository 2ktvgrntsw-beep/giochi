// Prova la modalità pianificazione con schieramenti automatici.
const fs=require('fs');(0,eval)(['core.js','piano.js'].map(f=>fs.readFileSync(__dirname+'/../'+f,'utf8')).join('\n')+';globalThis.A={Piano,POSTI,OBIETTIVI,TIPI,DIR,CENTRO,clamp}');
const{Piano,POSTI,OBIETTIVI,TIPI,DIR,CENTRO}=A,K=+process.argv[2]||120,pick=a=>a[Math.floor(Math.random()*a.length)];
// Le bombe partono circa 180 m prima dell'obiettivo: il posto migliore sta a monte, sulla rotta.
const rotta=(s,dir,o)=>{const a=DIR[dir][1]*Math.PI/180;return Math.hypot(s.x-o[1]-Math.sin(a)*170,s.z-o[2]+Math.cos(a)*170)};
const MEDIO=['',0,-190];
const valore=(g,i,s)=>g.ricognizione(i).reduce((v,r)=>v+(r.k?rotta(s,r.dir[0],OBIETTIVI[r.ob]):.35*Math.min(...r.dir.map(d=>rotta(s,d,MEDIO)))),0);
const caso=(g,mix)=>{for(const t of mix){const l=POSTI.map((_,i)=>i).filter(i=>!g.posto(i));g.piazza(pick(l),t)}};
const mix=[['pes','pes','pes','leg'],['pes','pes','cen','leg'],['pes','leg','leg','leg','leg','leg'],['pes','pes','leg','leg','leg'],['pes','pes','pes'],['leg','leg','leg','leg','leg','leg','leg','leg']];
const S={
 vuoto:{p(){},o(){}},
 caso:{p(g){caso(g,pick(mix))},o(g){caso(g,pick([['pes'],['leg','leg'],['cen','leg']]))}},
 soloPesanti:{p(g){caso(g,mix[4])},o(){}},
 soloLeggere:{p(g){caso(g,mix[5])},o(){}},
 // stesso schieramento centrale in ogni partita
 fisso:{p(g){[[5,'pes'],[7,'pes'],[11,'pes'],[4,'leg']].forEach(q=>g.piazza(...q))},o(){}},
 fissoOrdini:{p(g){S.fisso.p(g)},o(g){ordini(g,0)}},
 // legge la ricognizione, concentra i cannoni sulla rotta, poi rinforza, trasferisce, ripara
 ragionato:{p(g){const l=ord(g,0);[[0,'pes'],[1,'pes'],[2,'pes'],[3,'leg']].forEach(([k,t])=>g.piazza(l[k],t))},o(g){ordini(g,1)}},
 senzaUomini:{p(g){S.ragionato.p(g)},o(g){ordini(g,1,'u')}},
 senzaRiparare:{p(g){S.ragionato.p(g)},o(g){ordini(g,1,'r')}},
 senzaOrdini:{p(g){S.ragionato.p(g)},o(g){ordini(g,1,'urt')}},
 senzaTrasferire:{p(g){S.ragionato.p(g)},o(g){ordini(g,1,'t')}},
 conCentrale:{p(g){S.ragionato.p(g)},o(g){ordini(g,1,'',1)}}};
const ord=(g,w)=>POSTI.map((s,i)=>[valore(g,w,s),i]).filter(q=>!g.posto(q[1])).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
function ordini(g,muovi,no='',cen=0){const w=g.wave+1,l=muovi?ord(g,w):POSTI.map((_,i)=>i).filter(i=>!g.posto(i));
 if(cen&&g.wave===1&&g.punti>=3){const v=g.bat.filter(b=>b.t==='pes').sort((a,b)=>valore(g,w,a)-valore(g,w,b))[0];if(v){const i=l.slice().sort((a,b)=>Math.hypot(POSTI[a].x-v.x,POSTI[a].z-v.z)-Math.hypot(POSTI[b].x-v.x,POSTI[b].z-v.z))[0];g.piazza(i,'cen')}}
 if(g.punti>=4)g.piazza(l[0],'pes');while(g.punti>=2&&l.length>1)if(!g.piazza(l.splice(1,1)[0],'leg'))break;
 if(muovi&&!no.includes('t'))for(let k=0;k<2;k++){const peg=g.bat.filter(b=>b.t==='pes'&&b.hp>30).sort((a,b)=>valore(g,w,b)-valore(g,w,a))[0],q=ord(g,w)[0];if(peg&&q!==undefined&&valore(g,w,peg)>valore(g,w,POSTI[q])+90)g.trasferisci(peg,q)}
 if(!no.includes('r'))for(const b of[...g.bat].sort((a,b)=>a.hp-b.hp))if(b.hp<60)g.ripara(b);
 // uomini: dai pezzi lontani dalla prossima rotta a quelli che la coprono
 if(!no.includes('u')&&muovi)for(let k=0;k<4&&g.ordini>0;k++){const v=g.bat.filter(b=>b.hp>0&&b.t!=='cen'),a=v.filter(b=>b.t==='pes'&&b.uom<9).sort((x,y)=>valore(g,w,x)+x.uom*25-valore(g,w,y)-y.uom*25)[0],d=v.filter(b=>b!==a&&b.uom>2).sort((x,y)=>(y.t==='leg')*60+valore(g,w,y)-(x.t==='leg')*60-valore(g,w,x))[0];if(!a||!d||!g.sposta(d,a))break}}
// limiti di vittorie a Veterano: chi non piazza nulla perde, il caso e lo schieramento fisso non bastano, chi ragiona vince
const LIMITI={vuoto:[0,0],caso:[0,45],soloPesanti:[0,45],soloLeggere:[0,20],fisso:[0,45],ragionato:[70,100]};
function gioca(s,df=1){const g=new Piano(df);s.p(g);g.attacca();let n=0;while(!g.over&&n++<60*400){g.step(1/60);g.ev.length=0;if(g.fase==='pausa'){s.o(g);g.attacca()}}return g}
const df=process.argv[3]?+process.argv[3]:1,solo=process.argv[4];
for(const[n,s]of Object.entries(S)){if(solo&&!solo.split(',').includes(n))continue;let v=0,h=0,a=0,u=0,t=0,st=0,b=0;for(let i=0;i<K;i++){const g=gioca(s,df);v+=g.over>0;h+=g.hp;a+=(g.down+g.fled)/Math.max(1,g.tot);u+=g.persi;t+=g.t;st+=g.stars().filter(Boolean).length;b+=g.bat.filter(q=>q.hp<=0).length}
 const q=Math.round(v/K*100),l=df===1&&K>=60&&LIMITI[n];if(l&&(q<l[0]||q>l[1])||n==='vuoto'&&v){process.exitCode=1;console.log('ERRORE: vittorie fuori dai limiti')}
 console.log(n.padEnd(13),`vittorie ${Math.round(v/K*100)}%`.padEnd(15),`integrità ${Math.round(h/K)}`,`neutralizzati ${Math.round(a/K*100)}%`,`uomini persi ${(u/K).toFixed(1)}`,`batterie perse ${(b/K).toFixed(1)}`,`stelle ${(st/K).toFixed(1)}`,`${Math.round(t/K)} s`)}
