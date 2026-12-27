(0,eval)(require('fs').readFileSync(__dirname+'/../core.js','utf8')+';globalThis.A={Game,BATTLES,EYE,wrap,clamp}');const{Game,BATTLES,EYE,wrap,clamp}=A;
const TG=[[-120,0,-230],[90,0,-260],[10,0,-330],[160,0,-180],[-60,0,-160]],N=()=>Math.sqrt(-2*Math.log(Math.random()))*Math.cos(6.283*Math.random());
function run(b,m,o,up){const g=new Game(b,m,TG,up);let ex=0,ey=0,et=0,tg=null,dt=1/60,rt=0;const why={};
 while(!g.over&&g.t<400){g.step(dt);for(const e of g.ev)if(e.e==='kill'){const p=e.p,k=p.boom?'esplosione':p.lost?'ala':p.pilot<=0?'pilota':p.fire>5?'fuoco':p.tail<=0?'coda':'motori';why[k]=(why[k]||0)+1}g.ev.length=0;et-=dt;if(et<0){et=.4;ex=N()*o.err;ey=N()*o.err}
 if(!tg||tg.dead||tg.doom||tg.away||tg.pos[2]>60){tg=null;let bd=1e9;for(const p of g.pl)if(!p.doom&&!p.away&&p.pos[2]<0){const d=Math.hypot(...p.pos)+Math.abs(wrap(Math.atan2(p.pos[0],-p.pos[2])-g.aim[0]))*300;if(d<bd){bd=d;tg=p}}rt=o.react}
 if(tg){rt-=dt;const l=g.lead(tg),d=[l[0]-EYE[0],l[1]-EYE[1],l[2]-EYE[2]],y=Math.atan2(d[0],-d[2])+ex,q=Math.atan2(d[1],Math.hypot(d[0],d[2]))+ey;const s=o.slew*dt;if(rt<0){g.aim[0]+=clamp(wrap(y-g.aim[0]),-s,s);g.aim[1]+=clamp(q-g.aim[1],-s,s)}
  const off=Math.hypot(wrap(y-g.aim[0]),q-g.aim[1]),R=Math.hypot(...d);if(off<.03&&R<900){if(R<750&&g.rel<=0)g.heavy(tg);if(R<620&&g.heat<.9)g.auto(dt)}}}
 return[g,why]}
const who={fermo:{err:0,slew:0,react:1},principiante:{err:.03,slew:.55,react:.9},medio:{err:.018,slew:.9,react:.6},bravo:{err:.009,slew:1.4,react:.4}};
const lv=(process.argv[2]||'0').split(',').map(Number);
for(const l of lv)for(const[n,o]of Object.entries(who)){if(n==='fermo'&&l)continue;console.log(`== ${n} officina ${l}`);BATTLES.forEach((b,i)=>console.log(b.n.padEnd(13),b.m.map((m,j)=>{let w=0,h=0,d=0,f=0,t=0,s=0,K=16,W={};for(let k=0;k<K;k++){const[g,y]=run(i,j,o,Array(5).fill(l));w+=g.over>0;h+=g.hp;d+=g.down/g.tot;f+=g.fled/g.tot;t+=g.t;s+=g.score;for(const q in y)W[q]=(W[q]||0)+y[q]}
 return`${Math.round(w/K*100)}% hp${Math.round(h/K)} abb${Math.round(d/K*100)} fug${Math.round(f/K*100)} ${Math.round(t/K)}s cr${Math.round(s/K/10)}`+(n==='medio'&&j===0?JSON.stringify(W):'')}).join(' | ')))}
