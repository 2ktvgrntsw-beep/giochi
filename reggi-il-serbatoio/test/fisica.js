// Verifica fisica: 1) sforzi confrontati con un solutore statico indipendente (Newton sulla configurazione deformata);
// 2) struttura e carico simmetrici devono dare sforzi simmetrici fino alla rottura, salvo instabilità vera
//    (rigidezza tangente non definita positiva: riquadri aperti, cavi allentati).
const s=require('fs').readFileSync(__dirname+'/../index.html','utf8');const core=s.split('/*CORE*/')[1].split('/*END*/')[0];
(0,eval)("{"+core+';globalThis.A={makeSim,step,cost,LEVELS,DT,MAT,G,ancora,carico,LAM}}');const{makeSim,step,LEVELS,MAT,G,ancora,carico,LAM}=A;
let sd=1;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
const mir=q=>[10-q[0],q[1],10-q[2],q[3],q[4]],key=q=>{const a=q[0]+','+q[1],b=q[2]+','+q[3];return a<b?a+'|'+b:b+'|'+a};
function rnd(l){const top=l.goal[0][1],bs=new Map();const nd=[l.goal[0]];for(let i=0;i<5;i++)nd.push([1+Math.floor(R()*5),1+Math.floor(R()*top)]);l.found.filter(x=>x<=5).forEach(x=>nd.push([x,0]));(l.ganci||[]).filter(g=>g[0]<=5).forEach(g=>nd.push(g));
 const all=[...nd,...nd.map(p=>[10-p[0],p[1]])];for(let i=0;i<60&&bs.size<24;i++){const a=all[Math.floor(R()*all.length)],b=all[Math.floor(R()*all.length)],L=Math.hypot(a[0]-b[0],a[1]-b[1]);if(L<.5||L>4||ancora(l,...a)&&ancora(l,...b))continue;const q=[...a,...b,['legno','acciaio','acciaio','cavo'][Math.floor(R()*4)]];if(a[1]===l.goal[0][1]&&b[1]===a[1]&&Math.abs(a[0]-b[0])===2&&a[0]+b[0]===10)continue;if(!bs.has(key(q))){bs.set(key(q),q);const m=mir(q);if(!bs.has(key(m)))bs.set(key(m),m)}}return[...bs.values()]}
// equilibrio statico indipendente: Newton con matrice tangente completa sulle posizioni deformate
function newton(sim,P,x0){const l=sim.lv,n=sim.n,N=n.length,dof=[];n.forEach((a,i)=>{if(!a.fix)dof.push([i,0],[i,1])});const ix=new Map(dof.map((d,k)=>[d[0]*2+d[1],k]));const X=x0||n.map(a=>[a.x,a.y]);
 for(let it=0;it<60;it++){const K=dof.map(()=>new Float64Array(dof.length+1));const add=(i,c,j,d,v)=>{const a=ix.get(i*2+c),b=ix.get(j*2+d);if(a!==undefined&&b!==undefined)K[a][b]+=v};const rhs=(i,c,v)=>{const a=ix.get(i*2+c);if(a!==undefined)K[a][dof.length]+=v};
  n.forEach((a,i)=>{rhs(i,1,-a.m*G-(a.goal?P*a.goal:0))});
  for(const e of sim.b){const dx=X[e.j][0]-X[e.i][0],dy=X[e.j][1]-X[e.i][1],L=Math.hypot(dx,dy),u=[dx/L,dy/L];let f=e.k*(L-e.L);if(e.mt==='cavo'&&f<0)continue;e.F=f;
   for(let c=0;c<2;c++){rhs(e.i,c,f*u[c]);rhs(e.j,c,-f*u[c]);for(let d=0;d<2;d++){const k=e.k*u[c]*u[d]+f/L*((c===d)-u[c]*u[d]);add(e.i,c,e.i,d,k);add(e.j,c,e.j,d,k);add(e.i,c,e.j,d,-k);add(e.j,c,e.i,d,-k)}}}
  const M=dof.length;let r=0;for(const w of K)r=Math.max(r,Math.abs(w[M]));if(r<1e-8)return X;
  for(let i=0;i<M;i++){let p=i;for(let j=i;j<M;j++)if(Math.abs(K[j][i])>Math.abs(K[p][i]))p=j;[K[i],K[p]]=[K[p],K[i]];if(Math.abs(K[i][i])<1e-9)return null;for(let j=i+1;j<M;j++){const f=K[j][i]/K[i][i];if(f)for(let k=i;k<=M;k++)K[j][k]-=f*K[i][k]}}
  const d=Array(M);for(let i=M-1;i>=0;i--){let v=K[i][M];for(let k=i+1;k<M;k++)v-=K[i][k]*d[k];d[i]=v/K[i][i]}dof.forEach(([i,c],k)=>X[i][c]+=Math.max(-.2,Math.min(.2,d[k])))}return null}
// rigidezza tangente minima sullo stato attuale: conta i pivot negativi (instabilita' vera se >0)
function neg(sim){const n=sim.n,ix=new Map();let c=0;n.forEach((a,i)=>{if(!a.fix){ix.set(i*2,c++);ix.set(i*2+1,c++)}});const M=Array.from({length:c},()=>new Float64Array(c));const add=(i,p,j,q,v)=>{const a=ix.get(i*2+p),b=ix.get(j*2+q);if(a!==undefined&&b!==undefined)M[a][b]+=v};
 for(const e of sim.b){const A=n[e.i],B=n[e.j],dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy),u=[dx/L,dy/L],f=e.k*(L-e.L);if(e.mt==='cavo'&&f<=0)continue;for(let p=0;p<2;p++)for(let q=0;q<2;q++){const k=e.k*u[p]*u[q]+f/L*((p===q)-u[p]*u[q]);add(e.i,p,e.i,q,k);add(e.j,p,e.j,q,k);add(e.i,p,e.j,q,-k);add(e.j,p,e.i,q,-k)}}
 let r=0;for(let i=0;i<c;i++){if(M[i][i]<0)r++;if(Math.abs(M[i][i])<1e-12)return r+1;for(let j=i+1;j<c;j++){const f=M[j][i]/M[i][i];if(f)for(let k=i;k<c;k++)M[j][k]-=f*M[i][k]}}return r}
let errori=0;
for(const li of process.argv[2]?process.argv[2].split(',').map(Number):[0,3,8]){const l={...LEVELS[li],osc:0},es=[];let valide=0,asim=0,labili=0;if(l.P>200)l.T*=3; // carico forte in poco tempo: con l'inerzia non sarebbe un confronto statico

 for(let t=0;t<1500;t++){const bars=rnd(l),s=makeSim(l,bars),kk=s.b.map(e=>e.src<0?null:key(bars[e.src])),mm=s.b.map((e,i)=>e.src<0?i:kk.indexOf(key(mir(bars[e.src]))));let fatto=0,inst=0,c=0;
  while(!s.over&&!s.first&&s.t<l.T*4){step(s);if(!inst&&++c%30===0&&s.p>.01&&neg(s))inst=1;
   if(!fatto&&s.p>=.4){fatto=1;const X=inst||s.b.some(e=>e.pl)?null:newton(s,l.P*s.p,s.n.map(a=>[a.x,a.y]));if(X)for(const e of s.b)if(e.mt!=='base'){const m=MAT[e.mt],F=e.F||0,cap=F>=0?m.T:Math.min(m.C,m.B/(e.L*e.L));es.push(Math.abs(e.s-F)/cap)}}}
  if(!fatto)continue;const d=Math.max(...s.b.map((e,i)=>Math.abs(e.mx-s.b[mm[i]].mx)))>.05;if(inst){labili++;continue}valide++;if(d)asim++}
 es.sort((a,b)=>a-b);const med=es[es.length>>1]*100,p99=es[Math.floor(es.length*.99)]*100,ok=valide>20&&med<.5&&p99<5&&!asim;if(!ok)errori++;
 console.log(`${ok?'ok    ':'ERRORE'} ${l.n}: ${valide} strutture simmetriche stabili, ${asim} con sforzi asimmetrici (escluse ${labili} instabili); ${es.length} sforzi confrontati con la statica: scarto mediano ${med.toFixed(3)}%, 99° percentile ${p99.toFixed(2)}% della portata`)}

// 3) flessione: momento massimo e reazioni delle aste di linea contro l'integrazione numerica del carico su trave appoggiata
{let max=0,maxR=0,n=0;for(const l of LEVELS.filter(l=>l.linea)){const L=LAM(l),[a,b,c,d]=l.linea,ux=(c-a)/L,uy=(d-b)/L;
 for(const passo of[1,2])for(let k=0;k<80;k++){const bs=[];for(let s=0;s<L;s+=passo)bs.push([a+ux*s,b+uy*s,a+ux*(s+passo),b+uy*(s+passo),'acciaio']);
  const s=makeSim({...l,A:0},bs);s.t=2;s.tt=l.T*(.02+k/80);const tt=s.tt+A.DT,o=carico(l,tt);s.b.forEach(e=>e.c=0);const m0=s.n.map(q=>[q.x,q.y]);step(s);
  // totale: le forze ai nodi devono fare la risultante del carico
  let F=0;s.n.forEach((q,i)=>{F+=o.q?q.fx:-(q.fy+q.m*G)});let R=o.pt.filter(p=>p[0]>=0&&p[0]<L).reduce((t,p)=>t+p[1],0);if(o.q)for(let i=0;i<4000;i++)R+=o.q((i+.5)*L/4000)*L/4000;maxR=Math.max(maxR,Math.abs(F-R)/(1+Math.abs(R)));
  for(const e of s.li){const s0=Math.min(...e.li),Q=[];for(const p of o.pt)if(p[0]>=s0&&p[0]<s0+e.L)Q.push([p[0]-s0,p[1]]);if(o.q)for(let i=0;i<400;i++){const x=(i+.5)*e.L/400;Q.push([x,o.q(s0+x)*e.L/400])}
   const RA=Q.reduce((t,q)=>t+q[1]*(1-q[0]/e.L),0);let M=0;for(let i=1;i<200;i++){const x=i*e.L/200;M=Math.max(M,RA*x-Q.reduce((t,q)=>t+(q[0]<x?q[1]*(x-q[0]):0),0))}n++;if(M>.5)max=Math.max(max,Math.abs(M-e.mf)/M)}}}
 const ok=max<.03&&maxR<.01;if(!ok)errori++;console.log(`${ok?'ok    ':'ERRORE'} flessione: ${n} aste, scarto massimo sul momento ${(max*100).toFixed(1)}%, sulla risultante ${(maxR*100).toFixed(2)}%`)}
// 4) snervamento: due tiranti d'acciaio cedono a 2T e danno poco preavviso; con altri due inclinati il carico si ridistribuisce e regge ben oltre
{const lv={k:'carico',goal:[[4,3],[6,3]],found:[],ganci:[[4,6],[6,6],[2,6],[8,6]],M:2,T:20,P:400},A2=[[4,3,4,6,'acciaio'],[6,3,6,6,'acciaio']],prova=b=>{const s=makeSim(lv,b);let y=0;while(!s.over&&s.t<60){step(s);const e=s.b.find(e=>e.sy);if(e&&!y)y=e.sy*400}return[y,s.p*400]};
 const[y1,c1]=prova([...A2,[4,3,6,6,'legno']]),[y2,c2]=prova([...A2,[4,3,2,6,'acciaio'],[6,3,8,6,'acciaio']]),ok=Math.abs(y1/(2*MAT.acciaio.T)-1)<.1&&c1/y1<1.08&&c2/y2>1.1;if(!ok)errori++;
 console.log(`${ok?'ok    ':'ERRORE'} snervamento: isostatica da ${y1.toFixed(0)} a ${c1.toFixed(0)} kN, iperstatica da ${y2.toFixed(0)} a ${c2.toFixed(0)} kN`)}
// Nota: con meno di poche strutture valide il livello è segnato ERRORE per campione insufficiente, anche se gli scarti sono piccoli
if(errori)process.exitCode=1
