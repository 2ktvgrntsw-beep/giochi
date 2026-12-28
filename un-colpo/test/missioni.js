// Per ogni missione: con l'arma consigliata senza migliorie deve esistere un colpo che la risolve, anche nel punto peggiore del cono
// di dispersione; chi mira al centro senza compensare vento e anticipo deve mancare nelle missioni che li prevedono. Poi l'economia.
const fs=require('fs');(0,eval)(fs.readFileSync(__dirname+'/../core.js','utf8')+';globalThis.A={ARMI,EPOCHE,LIVELLI,MONDI,Tiro,stat,arma,premio,prezzoM,centro}');
const{ARMI,LIVELLI,Tiro,stat,arma,premio,centro,EPOCHE,prezzoM}=A;let errori=0;
const verso=(g,c)=>{const dx=c[0]-g.eye[0],dy=c[1]-g.eye[1],dz=c[2]-g.eye[2];return[Math.atan2(dx,-dz),Math.atan2(dy,Math.hypot(dx,dz))]};
const spara=(l,w,t0,mira,alzo,disp,segui)=>{const g=new Tiro(l,w,()=>.5);g.t=t0;g.premi(mira,alzo,disp);let n=0;while(!g.fine&&n++<9000){if(segui)g.mira=segui(g);g.step(1/240)}return g};
// chi gioca bene: distanza giusta sull'alzo, poi corregge la mira finché il centro è preso
function risolvi(l,w,t0){const g=new Tiro(l,w);g.t=t0;const alzo=Math.min(w.max,Math.max(w.pas,Math.round(g.dist()/w.pas)*w.pas));if(w.guida||w.laser){const segui=q=>verso(q,centro(q.at[q.i],q.t+(w.laser?0:.02)));return{alzo,segui,mira:segui(g)}}
 let c=centro(g.at[g.i],t0),m=verso(g,c);for(let i=0;i<9;i++){const f=virtuale(l,w,t0,m,alzo);m=[m[0]-f[0],m[1]-f[1]]}return{alzo,mira:m}}
// errore angolare al bersaglio ignorando ostacoli e altri attori
function virtuale(l,w,t0,m,alzo){const g=new Tiro({...l,at:[{...l.at.find(a=>a.tg)}]},w);g.box=[];g.t=t0;const u=g.urto;g.premi(m,alzo,[0,0]);let n=0,z=0;g.urto=function(a,b){const c=centro(this.at[0],this.t);if(a[2]>=c[2]&&b[2]<c[2]){const s=(a[2]-c[2])/(a[2]-b[2]);z=[a[0]+(b[0]-a[0])*s-c[0],a[1]+(b[1]-a[1])*s-c[1]];this.fine={}}};while(!g.fine&&n++<9000)g.step(1/240);return z?[z[0]/l.d,z[1]/l.d]:[0,0]}
const solo=process.argv[2];
LIVELLI.forEach((L_,i)=>L_.at.forEach((q,z)=>{if(!q.tg||solo&&+solo!==i)return;
 // un bersaglio per volta: gli altri restano come ostacoli da non colpire
 const l={...L_,at:L_.at.map((a,j)=>j===z?a:{...a,tg:0})};const w=stat(arma(l.a)),T_=l.at.find(a=>a.tg);let buoni=0,perf=0,prove=0,ingenuo=0,cause={};
 for(let t0=1;t0<=25;t0+=1.5){prove++;const r=risolvi(l,w,t0);let ok=1,pf=0;for(let k=0;k<=8;k++){const g=spara(l,w,t0,r.mira,r.alzo,k?[k*Math.PI/4,1]:[0,0],r.segui);if(!g.fine.ok){ok=0;const c=g.fine.e;cause[c]=(cause[c]||0)+1}if(!k&&g.fine.ok&&g.fine.pr)pf=1}buoni+=ok;perf+=pf;
  const g0=new Tiro(l,w);g0.t=t0;const n=spara(l,w,t0,verso(g0,centro(g0.at[g0.i],t0)),r.alzo,[0,0]);ingenuo+=n.fine.ok?1:0}
 const g=new Tiro(l,w),d=Math.round(g.dist()),tb=g.tab(Math.min(w.max,d)),ok=buoni/prove>=.2&&perf>0&&d<=w.max;if(!ok)errori++;
 console.log(ok?'ok    ':'ERRORE',String(i+1).padStart(2),l.n.padEnd(20),l.a.padEnd(10),String(d).padStart(5)+' m','volo '+tb.t.toFixed(2)+' s','cono '+(w.disp*d/10).toFixed(0).padStart(2)+' cm','deriva '+(tb.der*(l.w||0)*d/1000).toFixed(2)+' m',`istanti buoni ${Math.round(buoni/prove*100)}%, senza compensare ${Math.round(ingenuo/prove*100)}%`,ok?'':JSON.stringify(cause))}));
// senza aiuti la distanza si stima su un uomo intero: chi legge bene le tacche deve arrivare sul bersaglio, a meno di un indizio scritto
LIVELLI.forEach((l,i)=>{const w=stat(arma(l.a));if(w.tele||l.hint||solo&&+solo!==i)return;const g=new Tiro(l,w);l.at.forEach((q,z)=>{if(!q.tg)return;const d=g.dist(z),R=q.k==='uomo'?(q.testa||q.y<0?.16:.25):q.r,e=l.at.filter(a=>a.k==='uomo'&&a.y>=0&&!a.testa).map(a=>Math.abs(g.volo(d,g.tab(Math.round(Math.hypot(a.x,l.h,l.d-a.z)/w.pas)*w.pas).ang).y)),m=Math.min(...e);if(!(m<R)){errori++;console.log('ERRORE stima: missione',i+1,l.n,'errore minimo',m.toFixed(2),'raggio',R)}})});
// economia: con una sola stella per missione si devono poter comprare le armi consigliate in tempo
let soldi=0;const ho=new Set(['arco']);LIVELLI.forEach((l,i)=>{if(!ho.has(l.a)){const c=ARMI[arma(l.a)].costo;if(soldi<c){errori++;console.log('ERRORE economia: missione',i+1,'servono',c,'ci sono',soldi)}soldi-=c;ho.add(l.a)}soldi+=premio(l.e)});
console.log('Avanzo alla fine con una stella per missione:',soldi);if(errori){console.log(errori+' errori');process.exitCode=1}
