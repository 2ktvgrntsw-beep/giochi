// Le munizioni speciali devono valere quello che costano senza rendere banale la missione.
// Confronta gli stessi tiratori con e senza: node contraerea/test/munizioni.js [officina] [difficoltà] [tiri per missione] [p,i] [dettaglio]
(0,eval)(require('fs').readFileSync(__dirname+'/../core.js','utf8')+';globalThis.A={Game,BATTLES,EYE,wrap,clamp,MUN}');const{Game,BATTLES,EYE,wrap,clamp,MUN}=A;
const TG=[[-120,0,-230],[90,0,-260],[10,0,-330],[160,0,-180],[-60,0,-160]],[of,df,K]=[+(process.argv[2]||2),+(process.argv[3]||2),+(process.argv[4]||60)];
let sd=1;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,N=()=>Math.sqrt(-2*Math.log(R()))*Math.cos(6.283*R());
const who={medio:{err:.018,slew:.9,react:.6},bravo:{err:.009,slew:1.4,react:.4}};
function run(b,m,o,mun){const g=new Game(b,m,TG,Array(5).fill(of),df,R),dt=1/60;let ex=0,ey=0,et=0,tg=null,rt=0;g.mun={...mun};
 while(!g.over&&g.t<400){g.step(dt);g.ev.length=0;et-=dt;if(et<0){et=.4;ex=N()*o.err;ey=N()*o.err}
 if(!tg||tg.dead||tg.doom||tg.away||tg.pos[2]>60){tg=null;let bd=1e9;for(const p of g.pl)if(!p.doom&&!p.away&&p.pos[2]<0){const d=Math.hypot(...p.pos);if(d<bd){bd=d;tg=p}}rt=o.react}
 if(tg){rt-=dt;const l=g.lead(tg),d=[l[0]-EYE[0],l[1]-EYE[1],l[2]-EYE[2]],y=Math.atan2(d[0],-d[2])+ex,q=Math.atan2(d[1],Math.hypot(d[0],d[2]))+ey,s=o.slew*dt;if(rt<0){g.aim[0]+=clamp(wrap(y-g.aim[0]),-s,s);g.aim[1]+=clamp(q-g.aim[1],-s,s)}
  const D=Math.hypot(...d);if(Math.hypot(wrap(y-g.aim[0]),q-g.aim[1])<.03&&D<900){if(D<750&&g.rel<=0){g.tipo=g.mun.i&&!g.lu.length&&g.pl.filter(p=>p.load&&!p.doom).length>1?'i':g.mun.p?'p':'t';g.heavy(tg)}if(D<620&&g.heat<.9)g.auto(dt)}}}
 return g}
const conto=(b,m,o,mun)=>{let w=0,h=0,n=0,c=0,st=0;for(let k=0;k<K;k++){const g=run(b,m,o,mun);w+=g.over>0;h+=g.hp;n+=(g.down+g.fled)/g.tot;c+=g.score/10*g.df.cr;st+=g.stars().filter(Boolean).length}return{w:w/K*100,h:h/K,n:n/K*100,c:c/K,st:st/K}};
const f=x=>`vinte ${Math.round(x.w)}% integrità ${Math.round(x.h)} fermati ${Math.round(x.n)}% stelle ${x.st.toFixed(1)} crediti ${Math.round(x.c)}`;
for(const[nome,o]of Object.entries(who))for(const k of(process.argv[5]||'p,i').split(',')){let ds=0,dh=0,n=0,dc=0;BATTLES.forEach((b,i)=>b.m.forEach((m,j)=>{if(!MUN[k].si(m))return;const a=conto(i,j,o,{p:0,i:0}),z=conto(i,j,o,{p:0,i:0,[k]:MUN[k].max});n++;ds+=z.st-a.st;dh+=z.h-a.h;dc+=z.c-a.c;if(process.argv[6])console.log(`  ${nome} ${b.n} ${j+1} ${MUN[k].n}: ${f(a)} -> ${f(z)}`)}));
 console.log(`${nome}, officina ${of}, difficoltà ${df}, ${MUN[k].n}: media ${n} missioni: stelle ${ds/n>0?'+':''}${(ds/n).toFixed(2)}, integrità ${dh/n>0?'+':''}${(dh/n).toFixed(1)}, crediti ${Math.round(dc/n)} contro spesa ${MUN[k].max/MUN[k].cassa*MUN[k].costo}`)}
