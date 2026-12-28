const s=require('fs').readFileSync(__dirname+'/../index.html','utf8');const core=s.split('/*CORE*/')[1].split('/*END*/')[0];
(0,eval)("{"+core+';globalThis.A={makeSim,step,cost,LEVELS,DT,ostacolo}}');const{makeSim,step,cost,LEVELS,ostacolo}=A;
const sym=b=>b.flatMap(q=>{const m=[10-q[0],q[1],10-q[2],q[3],q[4]];const same=(q[0]+q[2]===10&&q[1]===q[3])||(q[0]===5&&q[2]===5);return same?[q]:[q,m]});
const tower=(h,leg,dia,hor,wide,st)=>{const o=[];const xs=y=>wide?[wide(y),10-wide(y)]:[4,6];for(let y=0;y<h;y+=st){const a=xs(y),b=xs(y+st);o.push([a[0],y,b[0],y+st,leg],[a[1],y,b[1],y+st,leg],[a[0],y,b[1],y+st,dia],[a[1],y,b[0],y+st,dia]);if(y+st<h)o.push([b[0],y+st,b[1],y+st,hor])}return o};
const W=y=>y<4?3:4;
const T={0:{gambeLegno:sym([[2,0,4,3,'legno']]),gambeAcc:sym([[2,0,4,3,'acciaio']]),
 tri:sym([[2,0,4,3,'legno'],[2,0,3,2,'legno'],[1,0,3,2,'legno'],[3,2,4,3,'legno']]),
 arcoA:sym([[2,0,3,2,'acciaio'],[3,2,4,3,'acciaio'],[1,0,3,2,'legno'],[2,0,4,2,'legno'],[4,2,3,2,'legno'],[4,2,4,3,'legno'],[4,2,6,2,'legno'],[4,2,6,3,'cavo']]),
 arcoL:sym([[2,0,3,2,'legno'],[3,2,4,3,'legno'],[1,0,3,2,'legno'],[2,0,4,2,'legno'],[4,2,3,2,'legno'],[4,2,4,3,'legno'],[4,2,6,2,'legno'],[4,2,6,3,'cavo']]),
 dritteA:sym([[2,0,4,3,'acciaio'],[4,3,3,2,'legno'],[1,0,3,2,'legno'],[2,0,3,2,'legno']])}};
for(const h of[[1,8],[2,6]]){const[i,H]=h;T[i]={};
 for(const st of[1,2])for(const leg of['legno','acciaio'])for(const dia of['cavo','legno','acciaio'])for(const w of[null,W]){T[i][`${leg}/${dia}/st${st}/${w?'larga':'dritta'}`]=tower(H,leg,dia,'legno',w,st)}}
for(const i in T)for(const k in T[i]){const l=LEVELS[i],b=T[i][k].filter(q=>!(q[1]===0&&q[3]===0));const s=makeSim(l,b);while(!s.over&&s.t<60)step(s);
 console.log(l.n.padEnd(6),k.padEnd(30),String(cost(b)).padStart(5),'€',(s.p*100).toFixed(0).padStart(4)+'%',s.first?`${s.first.mt} L${s.first.L.toFixed(1)} ${s.first.comp?'comp':'traz'} ${(s.first.p*100).toFixed(0)}% ${s.first.hz.toFixed(1)}Hz`:'')}

/* Una struttura che dimostra ogni stella: economica (100% entro "save") e robusta (150% entro il budget). */
const PROVE={
 Peso:['3,2,2,0a 7,2,8,0a 3,2,4,3a 7,2,6,3a 3,2,1,0l 7,2,9,0l 4,3,5,1l 6,3,5,1l 3,2,5,1l 7,2,5,1l',
  '3,2,3,1l 7,2,7,1l 3,1,4,3a 7,1,6,3a 3,2,4,3a 7,2,6,3a 3,1,2,0a 7,1,8,0a 3,2,2,0a 7,2,8,0a 3,2,1,0a 7,2,9,0a'],
 Vento:['3,0,4,2l 7,0,6,2l 4,4,4,2a 6,4,6,2a 4,4,6,2l 6,4,4,2l 4,4,4,6l 6,4,6,6l 4,4,6,6l 6,4,4,6l 4,8,4,6l 6,8,6,6l 4,6,6,8l 6,6,4,8l 6,2,6,0a 4,2,4,0a 4,2,6,2l',
  '7,0,6,2a 3,0,4,2a 6,2,6,4a 4,2,4,4a 6,2,4,4c 4,2,6,4c 6,4,6,6l 4,4,4,6l 6,4,4,6a 4,4,6,6a 6,6,6,8l 4,6,4,8l 6,6,4,8c 4,6,6,8c 5,0,4,2a 5,0,6,2a'],
 Sisma:['6,2,7,0c 4,2,3,0c 4,2,4,4a 6,2,6,4a 4,6,4,4l 6,6,6,4l 5,0,6,2a 5,0,4,2a 4,4,6,6l 6,4,4,6l 6,2,4,2c 6,2,4,4c 4,2,6,4c 7,2,6,2l 3,2,4,2l',
  '6,2,7,0c 4,2,3,0c 4,2,4,4a 6,2,6,4a 4,6,4,4l 6,6,6,4l 5,0,6,2a 5,0,4,2a 4,4,6,6l 6,4,4,6l 6,2,4,2c 6,2,4,4c 4,2,6,4c 7,2,6,2l 3,2,4,2l'],
 Ponte:['2,2,1,0a 8,2,9,0a 2,2,4,2a 8,2,6,2a 3,0,2,2a 7,0,8,2a 3,0,4,2a 7,0,6,2a 3,0,5,0c 7,0,5,0c 5,0,4,2c 5,0,6,2c',
  '3,2,1,0a 7,2,9,0a 4,2,3,2l 6,2,7,2l 1,0,3,1a 9,0,7,1a 3,2,3,1a 7,2,7,1a 7,1,6,2a 3,1,4,2a 6,2,3,1l 4,2,7,1l 6,2,6,4l 4,2,4,4l 0,0,3,2l 10,0,7,2l'],
 Pompa:['4,0,5,2a 4,4,2,3a 6,4,5,2a 2,0,2,3l 4,0,2,3a 2,0,5,2a 5,2,4,4l 2,3,5,2c',
  '2,0,3,2a 4,0,5,2a 5,2,4,4l 5,2,6,4a 3,2,5,2a 4,0,3,2a 2,3,4,4l 2,3,2,0a 3,2,2,3l 3,2,4,4c 1,3,2,3l 3,0,5,2a 1,3,3,0l 4,0,2,3l 3,2,1,3c 2,3,4,3l'],
 Sbalzo:['3,0,5,1a 5,1,7,3a 5,3,5,1l 3,2,3,0a 0,0,3,2a 5,1,3,2l 0,0,2,3a 5,3,3,2c 5,1,7,2l 7,3,7,2l 5,1,8,2l 3,2,4,1l',
  '3,0,5,1a 5,1,7,3a 5,3,5,1a 3,2,3,0a 5,3,3,2c 5,1,3,2a 0,0,3,2a 5,3,3,0a 5,1,2,0a 3,2,3,5l'],
 Tempesta:['6,4,6,2a 4,4,4,2a 6,2,4,4c 4,2,6,4c 6,6,6,4l 4,6,4,4l 4,4,6,6l 6,4,4,6l 6,0,6,2a 4,0,4,2a 4,0,6,2l 6,0,4,2l 4,4,2,4a 6,4,8,4a',
  '4,0,4,2a 6,0,6,2a 6,4,6,6a 4,4,4,6a 4,0,6,2a 6,0,4,2a 6,6,4,4l 4,6,6,4l 6,4,4,4l 4,4,6,2c 6,4,4,2c 4,2,4,4a 6,2,6,4a 4,2,5,0c 6,2,5,0c'],
 Zoppo:['3,0,4,2a 6,0,6,2l 6,0,4,2a 4,2,6,2a 4,2,4,4l 6,4,6,2l 4,4,6,2l 6,4,4,4l 4,4,4,7a 6,4,6,7a 4,4,6,7l 2,0,4,2l 6,2,9,3c 6,2,9,1l',
  '4,2,3,0a 7,3,6,0a 3,5,4,2a 3,5,4,7a 6,4,6,7a 6,7,3,5l 4,2,6,4a 4,2,7,3c 5,4,3,5a 5,4,6,4c 4,2,6,0a 7,3,5,4l 6,4,7,3l 3,5,1,4a 2,5,4,2c'],
 Appeso:['7,4,9,7c 6,2,7,4c 1,5,3,3a 9,5,8,4c 4,2,3,3a 8,4,6,2c',
  '9,7,7,4a 7,4,6,2a 4,2,2,4a 8,4,6,2c 1,5,2,4a 3,4,1,7c 9,5,8,4c 3,4,4,2c'],
 Varco:['2,0,3,3a 8,0,7,3a 1,0,2,3c 9,0,8,3c 8,3,8,0c 2,3,2,0c 3,3,2,3c 7,3,8,3c 7,4,7,3l 3,4,3,3l 8,3,7,4l 2,3,3,4l 3,4,4,5l 7,4,6,5l 9,4,8,3c 1,4,2,3c 2,5,2,3c 8,5,8,3c 4,5,1,4l 6,5,9,4l 4,5,2,5c 6,5,8,5c 9,4,7,4c 1,4,3,4c 2,5,3,4l 8,5,7,4l 9,4,7,3c 1,4,3,3c 1,4,1,0l 9,4,9,0l 9,0,7,3c 1,0,3,3c 7,4,3,4c',
  '2,0,3,3a 8,0,7,3a 2,3,1,0c 8,3,9,0c 2,0,2,3l 8,0,8,3l 8,3,7,3c 2,3,3,3c 3,4,3,3l 7,4,7,3l 8,3,7,4l 2,3,3,4l 3,4,4,5a 7,4,6,5a 9,4,8,3l 1,4,2,3l 8,3,8,5c 2,3,2,5c 1,4,4,5c 9,4,6,5c 2,5,4,5c 8,5,6,5c 9,4,7,4c 1,4,3,4c 3,4,2,5l 7,4,8,5l 1,4,3,3c 9,4,7,3c 1,0,1,4c 9,0,9,4c 9,0,7,3l 1,0,3,3l 3,4,7,4c'],
 Mensola:['1,1,3,2a 4,4,3,2a 1,4,3,2c 1,7,4,6c 4,6,6,4c 3,5,1,4l 4,3,3,2l 3,5,4,6l 4,4,4,3l 1,7,3,5c 4,3,6,4l',
  '1,1,3,2a 4,4,3,2a 1,7,4,6l 4,6,6,4l 4,6,4,4l 1,7,2,4a 3,2,2,4c 3,2,3,3c 6,4,3,3a 1,4,2,4a 4,6,2,4a 2,2,3,3l 1,4,2,2c 3,2,2,2l'],
 Isola:['4,0,4,2l 6,2,6,0a 6,4,6,2l 4,6,5,4l 6,4,6,6l 5,4,6,2l 6,6,5,4l 4,0,6,2l 5,4,6,4l 4,2,5,4l 6,2,4,2l',
  '4,0,4,2l 6,0,6,2a 4,4,4,2l 6,4,6,2l 6,6,6,4l 4,0,6,2c 4,4,6,2a 4,4,6,6l 6,4,4,4c 4,6,6,4l 5,0,4,2l'],
 Altalena:['4,3,4,5l 6,5,6,3l 6,5,4,3l 6,3,4,5l 4,3,3,0a 7,0,6,3a 5,0,6,3l 3,3,4,3l 3,3,4,5l 3,3,4,0l',
  '7,0,7,3a 7,3,6,5a 4,5,5,4l 4,2,4,0a 5,4,4,2a 4,4,5,4l 4,4,4,2a 4,5,4,4a 5,4,6,5l 7,3,4,2c 6,0,7,3l 5,0,4,2l'],
 Pendolo:['1,7,3,4c 6,4,7,4a 3,4,4,4a 7,4,7,5c 9,7,7,5c 3,4,3,0c',
  '2,6,1,7a 9,7,6,5a 6,5,6,4c 2,6,4,4a 6,4,7,6c 6,5,7,6c 9,7,7,6c 2,6,4,7l'],
 Burrasca:['5,2,3,0a 7,4,5,2l 5,4,5,2l 3,0,2,2a 2,2,5,4c 0,0,2,2c 3,0,5,1a 2,2,5,1c 5,1,5,2l 7,4,5,1l 5,2,2,0c',
  '3,0,5,1a 7,4,5,1a 5,4,5,1a 2,3,3,0a 3,2,3,0a 3,2,5,1c 3,0,6,1l 5,1,6,1c 5,4,2,3c 2,3,0,0c 7,4,6,1l 0,0,3,2a'],
 Stazione:['3,2,2,0l 2,2,1,0l 2,2,2,0l 2,2,3,2c 3,4,3,2l 2,2,3,4l 3,4,4,6l 7,2,8,0l 8,0,8,2l 8,2,7,2l 8,2,7,4l 6,6,7,4l 7,4,3,4c 7,4,7,2l 4,6,7,4c',
  '2,0,3,2a 1,0,2,2l 2,2,3,2c 3,2,3,4l 2,2,3,4l 3,4,4,6a 7,2,8,0l 8,0,8,1l 8,1,7,2l 7,2,7,4l 6,6,7,4a 2,2,2,0a 8,2,7,4l 8,2,7,2c 8,1,8,2l 4,6,7,4l 3,4,7,4c']};
const leggi=t=>t.split(' ').map(q=>[...q.slice(0,-1).split(',').map(Number),{l:'legno',a:'acciaio',c:'cavo'}[q.slice(-1)]]);
const corsa=(l,b)=>{const s=makeSim(l,b);while(!s.over&&s.t<60)step(s);return s};
console.log('\nStelle raggiungibili');let errori=0;
for(const l of LEVELS)PROVE[l.n].forEach((t,i)=>{const b=leggi(t),s=corsa(l,b),c=cost(b),tetto=i?l.budget:l.save,min=i?1.5:1;
 const lunghe=b.some(q=>Math.hypot(q[2]-q[0],q[3]-q[1])>4.01),ok=s.p>=min&&c<=tetto&&!lunghe&&!b.some(q=>ostacolo(l,q));if(!ok)errori++;
 console.log(ok?'ok    ':'ERRORE',l.n.padEnd(9),i?'150%':'100%',(s.p*100).toFixed(0).padStart(4)+'%',String(c).padStart(5),'€ su',tetto)});
if(errori){console.log(errori+' stelle non dimostrate');process.exitCode=1}
