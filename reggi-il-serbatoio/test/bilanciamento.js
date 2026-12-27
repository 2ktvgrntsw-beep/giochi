const s=require('fs').readFileSync(__dirname+'/../index.html','utf8');const core=s.split('/*CORE*/')[1].split('/*END*/')[0];
(0,eval)("{"+core+';globalThis.A={makeSim,step,cost,LEVELS,DT}}');const{makeSim,step,cost,LEVELS}=A;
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
