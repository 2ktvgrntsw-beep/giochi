// Un colpo: persone. Legge modelli/persone.bin (corpo, abiti e ossa ricavati dai dati CC0 di MakeHuman, vedi modelli/LICENZE.txt),
// mette in posa, veste e tinge. Non conosce missioni né simulazione.
const Persone=(()=>{
const V=THREE.Vector3,Q=THREE.Quaternion,DIR='modelli/',trame={},lin=q=>new THREE.Color(q).convertSRGBToLinear();
let H=null,buf=null,off=0,attesa=null;
const arr=(T,o,n)=>new T(buf,off+o,n);
const immagine=(f,colore)=>trame[f]||(trame[f]=new Promise((ok,no)=>new THREE.TextureLoader().load(DIR+f,t=>{if(colore)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;trame[f]=t;ok(t)},undefined,()=>{delete trame[f];no(new Error(f))})));
// abito -> trame; la mappa dei colori è in grigio, il colore lo dà la missione
const NORM={camicia:1,camicia2:1,campo:1,giubba:1,tuta:1,veste:1,scarpe:1,fedora:1};
function prepara(abiti){attesa=attesa||fetch(DIR+'persone.bin').then(r=>{if(!r.ok)throw new Error('persone');return r.arrayBuffer()}).then(b=>{buf=b;const n=new DataView(b).getUint32(0,true);H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));off=4+n}).catch(e=>{attesa=null;throw e});
 const L=[attesa,immagine('occhi.webp',1)];for(let i=0;i<5;i++)L.push(immagine(`pelle${i}.webp`,1));for(const a of new Set(['scarpe','fedora','capelli1','capelli2','capelli3',...abiti])){L.push(immagine(a+'.webp',1));if(NORM[a])L.push(immagine(a+'_n.webp'))}return Promise.all(L)}
// ---- ossa: ogni osso ha una rotazione assoluta; se manca, eredita quella del padre
const arco=(a,b)=>new Q().setFromUnitVectors(new V(...a).normalize(),new V(...b).normalize()),eul=(x,y,z)=>new Q().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
function scheletro(p){const O=H.ossa,G=[],P=[],J=O.map(n=>H.giunti[n]),d=(a,b)=>[b[0]-a[0],b[1]-a[1],b[2]-a[2]],i=n=>O.indexOf(n);
 const as={};as.root=eul(0,0,p.anca||0);as.spine04=eul(0,0,-(p.anca||0)*.4);as.spine02=eul(p.schiena||0,p.torsione||0,-(p.anca||0));as.neck01=eul((p.capo||[0,0,0])[0]*.4,(p.capo||[0,0,0])[1]*.45,(p.capo||[0,0,0])[2]*.5);as.head=eul(...(p.capo||[0,0,0]));
 for(const[s,k,m]of[['L',1,p.sin],['R',-1,p.des]]){
  // braccio: dalla spalla al gomito al polso, nelle coordinate date
  if(m){as['clavicle.'+s]=eul(0,0,k*(m.spalla||-.05));as['upperarm01.'+s]=arco(d(J[i('upperarm01.'+s)],J[i('lowerarm01.'+s)]),d([k*.194,1.43,-.01],m.gomito));as['lowerarm01.'+s]=arco(d(J[i('lowerarm01.'+s)],J[i('wrist.'+s)]),d(m.gomito,m.polso)).multiply(new Q());
   if(m.giro){const a=new V(...d(m.gomito,m.polso)).normalize();as['lowerarm01.'+s].premultiply(new Q().setFromAxisAngle(a,k*m.giro))}
   if(m.mano)as['wrist.'+s]=as['lowerarm01.'+s].clone().premultiply(eul(...m.mano))}
  const g=k>0?p.gambaS:p.gambaD,x=g||{};as['upperleg01.'+s]=eul(x.av||0,0,-k*(.052-(x.ap||0)));as['lowerleg01.'+s]=eul((x.av||0)+(x.gin||0),0,-k*(.045-(x.ap||0)));as['foot.'+s]=eul(x.punta||0,k*(x.fuori||0),0)}
 O.forEach((n,j)=>{const g=H.gen[j];G[j]=as[n]||(g<0?new Q():G[g]);P[j]=g<0?new V(...J[j]).add(new V(p.sposta||0,p.giu||0,0)):new V(...d(J[g],J[j])).applyQuaternion(G[g]).add(P[g])});
 return O.map((n,j)=>{const m=new THREE.Matrix4().makeRotationFromQuaternion(G[j]),r=new V(...J[j]).applyQuaternion(G[j]);m.setPosition(P[j].x-r.x,P[j].y-r.y,P[j].z-r.z);return m})}
// ---- pelle: vertici in posa. gonfia = spostamento lungo la normale (abiti ricavati dalla sagoma)
function posa(nome,ossa,o={},gia){const z=H.pezzi[nome],n=z.n,p0=arr(Int16Array,z.p,n*3),m0=arr(Int8Array,z.m,n*3),u0=arr(Uint16Array,z.u,n*2),b=arr(Uint8Array,z.b,n*4),w=arr(Uint8Array,z.w,n*4);const p=gia?gia.position.array:new Float32Array(n*3),r=gia?gia.rip.array:new Float32Array(n*3),N=gia?gia.normal.array:new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=p0[i]/8000;
 if(o.volto){const[a,c,k]=z.volti[o.volto-1],w1=arr(Uint16Array,a,k),d=arr(Int16Array,c,k*3);for(let i=0;i<k;i++)for(let j=0;j<3;j++)p[w1[i]*3+j]+=d[i*3+j]/8000}
 const E=ossa.map(m=>m.elements),gr=o.larga||1;for(let i=0;i<n;i++){let x=p[i*3],y=p[i*3+1],q=p[i*3+2],a=m0[i*3]/127,c=m0[i*3+1]/127,e=m0[i*3+2]/127;const g=typeof o.gonfia==='function'?o.gonfia(x,y,q):o.gonfia||0;x+=a*g;y+=c*g;q+=e*g;r[i*3]=x;r[i*3+1]=y;r[i*3+2]=q;let X=0,Y=0,Z=0,A=0,B=0,C=0;for(let j=0;j<4;j++){const k=w[i*4+j]/255;if(!k)continue;const t=E[b[i*4+j]];X+=k*(t[0]*x+t[4]*y+t[8]*q+t[12]);Y+=k*(t[1]*x+t[5]*y+t[9]*q+t[13]);Z+=k*(t[2]*x+t[6]*y+t[10]*q+t[14]);A+=k*(t[0]*a+t[4]*c+t[8]*e);B+=k*(t[1]*a+t[5]*c+t[9]*e);C+=k*(t[2]*a+t[6]*c+t[10]*e)}const l=1/(Math.hypot(A,B,C)||1);const f=y<1.44?gr:1+(gr-1)*Math.max(0,1-(y-1.44)/.08);p[i*3]=X*f;p[i*3+1]=Y;p[i*3+2]=Z*f;N[i*3]=A*l;N[i*3+1]=B*l;N[i*3+2]=C*l}
 if(gia){gia.position.needsUpdate=gia.normal.needsUpdate=true;return}const u=new Float32Array(n*2);for(let i=0;i<n*2;i++)u[i]=u0[i]/65535;const A={position:new THREE.BufferAttribute(p,3),normal:new THREE.BufferAttribute(N,3),uv:new THREE.BufferAttribute(u,2),rip:new THREE.BufferAttribute(r,3)};
 return{A,r,nome,o,tri:k=>{const t=z.t[k];return t?new Uint16Array(arr(Uint16Array,t[0],t[1])):null}}}
// tiene i triangoli che toccano la zona; il bordo netto lo fa lo shader (taglio)
const taglia=(ix,r,f)=>{const o=[];for(let i=0;i<ix.length;i+=3){let k=0;for(let j=0;j<3;j++){const v=ix[i+j]*3;if(f(r[v],r[v+1],r[v+2]))k++}if(k>0)o.push(ix[i],ix[i+1],ix[i+2])}return new Uint16Array(o)};
const maglia=(z,ix,m)=>{const g=new THREE.BufferGeometry();for(const k in z.A)g.setAttribute(k,z.A[k]);g.setIndex(new THREE.BufferAttribute(ix,1));const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o};
// ---- materiali: particolari disegnati nello shader sulle coordinate del corpo a riposo (metri)
const DEC={
 // cinturoni incrociati, bottoni e colletto (fanteria napoleonica)
 fanteria:`if(vRip.y<1.47&&vRip.y>1.0&&abs(vRip.x)<.185){float a=abs(vRip.x-(vRip.y-1.2)*.62),b=abs(vRip.x+(vRip.y-1.2)*.62);float s=min(a,vRip.z>0.?b:a);if(s<.03){c=vec3(.78,.76,.68)*(s>.025?.55:1.);ru=.75;}
  if(vRip.z>.02&&s>=.03){float v=fract(vRip.y*22.)-.5;float d=length(vec2(abs(abs(vRip.x)-.055)*22.,v));if(d<.24){c=vec3(.75,.5,.16);ru=.3;me=.9;}}}
  if(vRip.y>1.475&&abs(vRip.x)<.12)c=mix(c,uC2,.9);if(abs(vRip.x)>.42&&abs(vRip.x)<.475)c=uC2;`,
 ufficiale:`if(vRip.z>.02&&vRip.y>1.0&&vRip.y<1.46){float v=fract(vRip.y*18.)-.5;float d=length(vec2(abs(abs(vRip.x)-.06)*18.,v));if(d<.26){c=vec3(.8,.55,.18);ru=.25;me=.95;}else if(abs(v)<.09&&abs(vRip.x)<.12){c=vec3(.7,.47,.14);ru=.35;me=.8;}}
  if(vRip.y>1.475&&abs(vRip.x)<.12)c=vec3(.62,.42,.13);if(abs(vRip.x)>.41&&abs(vRip.x)<.475)c=mod(abs(vRip.x),.02)<.012?vec3(.7,.48,.15):c;if(vRip.y>1.4&&abs(vRip.x)>.13&&abs(vRip.x)<.21){c=vec3(.75,.52,.18);ru=.3;me=.8;}
  if(vRip.y>1.03&&vRip.y<1.1){c=vec3(.55,.06,.05)*(.8+.2*sin(vRip.y*600.));}`,
 // divisa da campo: cinturone, giberne, spallacci
 campo:`if(vRip.y>1.045&&vRip.y<1.09){c=vec3(.11,.07,.04);ru=.5;if(abs(vRip.x)<.026&&vRip.z>0.){c=vec3(.42,.42,.4);ru=.35;me=.9;}}
  if(vRip.y>1.09&&vRip.y<1.47&&abs(abs(vRip.x)-.085-(vRip.z<0.?.0:.0))<.017){c=vec3(.13,.085,.05);ru=.55;}`,
 cintura:`if(vRip.y>1.045&&vRip.y<1.085){c=vec3(.09,.05,.03);ru=.45;if(abs(vRip.x)<.026&&vRip.z>0.){c=vec3(.6,.45,.2);ru=.3;me=.9;}}`,
 // bande rifrangenti da cantiere
 cantiere:`float h=vRip.y;float f=min(min(abs(h-1.14),abs(h-1.3)),min(abs(h-.36),abs(h-.48)));if(abs(vRip.x)<.21&&h>1.35&&h<1.47)f=min(f,abs(abs(vRip.x)-.1));if(f<.04){c=vec3(.55,.75,.05);ru=.7;if(f<.024){c=vec3(.72);ru=.28;me=.35;}}`,
 // cotta di maglia
 maglia:`{vec2 q=vec2(atan(vRip.x,vRip.z+.4)*42.,vRip.y*95.);if(abs(vRip.x)>.2)q=vec2(vRip.z*95.,(vRip.x-vRip.y)*68.);vec2 k=fract(vec2(q.x+.5*mod(floor(q.y),2.),q.y))-.5;float d=abs(length(k)-.33);float v=smoothstep(.2,.03,d);c=mix(vec3(.03),vec3(.42,.43,.45),v);ru=mix(.9,.34,v);me=.85*v;}`,
 // sorcotto: cintura, bordo e croce sul petto per gli armati
 sorcotto:`if(vRip.y>1.01&&vRip.y<1.055){c=vec3(.1,.055,.03);ru=.55;if(abs(vRip.x)<.024&&vRip.z>0.){c=vec3(.6,.42,.14);ru=.3;me=.9;}}`,
 // androide: giunti e pannelli
 androide:`{float y=vRip.y,x=abs(vRip.x);float s=1.;for(int i=0;i<7;i++){float h=i==0?.1:i==1?.49:i==2?.55:i==3?.9:i==4?1.06:i==5?1.2:1.49;s=min(s,abs(y-h)+(x>.21&&y>.8?1.:0.));}if(x>.2&&y>.6){float a=(x-.2)+(1.43-y);for(int i=0;i<4;i++){float h=i==0?.05:i==1?.36:i==2?.43:.72;s=min(s,abs(a-h)*.75);}}
  if(y<1.49&&y>.9)s=min(s,x+(vRip.z>0.?0.:0.));if(y>1.2&&y<1.4)s=min(s,abs(x-.105-(1.4-y)*.1));if(y>1.49)s=min(s,min(abs(y-1.585)+(vRip.z<.02?1.:0.),abs(x-.074)));
  bool gi=(y>.49&&y<.55)||(y>1.06&&y<1.2&&x<.2)||(y>1.47&&y<1.53);if(gi){c=vec3(.03,.033,.04)*(.7+.6*step(.5,fract(y*70.)));ru=.45;me=.6;}else{ru=.24;me=.55;}if(s<.0035){c*=.05;ru=.9;}
  if(y>1.62&&y<1.715&&vRip.z>.045&&x<.075){c=vec3(.008);ru=.06;me=.2;}
  if(vRip.z>.03&&y>1.285&&y<1.3&&x<.05){em=uC2*2.2;}if(y>.9&&y<1.49&&abs(x-.17)<.003&&vRip.z>0.)em=uC2*.7;}`,
 // tuta spaziale: cuciture ad anelli e fasce al braccio
 tuta:`{float y=vRip.y,x=abs(vRip.x);float g=(x>.2&&y>.6)?(x-.2)+(1.43-y):y*1.35;float p=fract(g*13.);float k=smoothstep(.0,.16,p)*smoothstep(1.,.84,p);bool gi=(y>.44&&y<.62)||(x>.3&&x<.44&&y>.8)||(y>1.0&&y<1.12&&x<.2);if(gi)c*=mix(.45,1.,k);
  if(y>1.03&&y<1.06&&x<.22){c=vec3(.25,.26,.28);ru=.35;me=.7;}if(y<.1||(x>.46&&y>.7)){c=vec3(.2,.21,.23);ru=.7;}
  if(x>.24&&x<.3&&y>1.0)c=uC2;}`};
function materiale(q,o={}){const m=new THREE.MeshStandardMaterial({color:lin(q),roughness:o.ru??.86,metalness:o.me||0,map:o.map||null,normalMap:o.nor||null,side:o.side||0,alphaTest:o.alfa||0});m.normalScale.setScalar(o.ns||1);const dec=o.dec&&DEC[o.dec],pel=o.pelle,c2=lin(o.c2||'#888888');
 m.onBeforeCompile=s=>{s.uniforms.uC2={value:c2};s.vertexShader='attribute vec3 rip;varying vec3 vRip;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRip=rip;');
  s.fragmentShader='varying vec3 vRip;uniform vec3 uC2;\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
  vec3 em=vec3(0.);${o.taglio?`if(!(${o.taglio}))discard;`:''}${dec?`{vec3 c=diffuseColor.rgb;float ru=roughnessFactor,me=metalnessFactor;${dec}
  diffuseColor.rgb=c;roughnessFactor=ru;metalnessFactor=me;}`:''}
  ${pel?`{ // barba corta e radice dei capelli
   float b=smoothstep(1.615,1.585,vRip.y)*smoothstep(1.49,1.53,vRip.y)*smoothstep(-.005,.04,vRip.z)*${(o.barba||0).toFixed(2)};float bo=smoothstep(.034,.02,length(vec2(vRip.x*1.0,(vRip.y-1.597)*2.2)));float ba=smoothstep(.009,.004,abs(vRip.y-1.611))*smoothstep(.036,.026,abs(vRip.x))*step(.09,vRip.z)*${(o.baffi||0).toFixed(2)};
   float gr=fract(sin(dot(floor(vRip.xy*900.),vec2(12.99,78.23)))*43758.5);b=max(b*(1.-bo),ba);diffuseColor.rgb=mix(diffuseColor.rgb,uC2*(.6+.8*gr),b*.88);roughnessFactor=mix(roughnessFactor,.95,b);}`:''}`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=em;')
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {float fr=pow(1.-saturate(dot(geometry.normal,geometry.viewDir)),3.);${pel?'reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.05,.012,.006)*(1.+2.*fr);':o.liscio?'':'reflectedLight.indirectDiffuse+=diffuseColor.rgb*fr*.16;'}}`)};
 m.customProgramCacheKey=()=>[o.dec||'',pel?1:0,o.barba||0,o.baffi||0,o.liscio?1:0,o.taglio||''].join();return m}
const abito=(n,q,o={})=>materiale(q,{map:trame[n+'.webp'],nor:trame[n+'_n.webp'],...o});
// ---- falda: la parte bassa di cappotti e marsine, con pieghe
function falda(q,o={}){const n=64,m=14,P=[],N=[],U=[],R=[],I=[],y0=o.da||1.06,y1=o.a||.52,ap=o.aperta||0;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=ap+(2*Math.PI-2*ap)*i/n,t=j/m,k=.166+(o.svasa||.062)*Math.sqrt(t)*(.55+.45*t)+.02*Math.max(0,Math.cos(a))*Math.min(1,t*3)+.012*t*Math.sin(a*9+1.3)+.006*t*Math.sin(a*17),x=Math.sin(a)*k*(1.12+.1*t),z=Math.cos(a)*k*(.86+.12*t)-.012,y=y0+(y1-y0)*t;P.push(x,y,z);R.push(x,y,z);U.push(a*.8,y*1.6);N.push(0,0,0)}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('rip',new THREE.Float32BufferAttribute(R,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const o2=new THREE.Mesh(g,materiale('#'+new THREE.Color(q).multiplyScalar(.93).getHexString(),{ru:.9,side:2}));o2.castShadow=o2.receiveShadow=true;return o2}
// o: {abito, tinte:{c,b,s,k,m}, dec, decB, pelle, volto, capelli, tintaC, barba, baffi, posa, larga, stivali, scarpe, sotto, guanti, falda}
function crea(o){const g=new THREE.Group(),ossa=scheletro(o.posa||{}),opt={larga:o.larga},T=o.tinte||{},pezzi=new Set(),add=(z,ix,m)=>{if(ix&&ix.length){pezzi.add(z);const w=maglia(z,ix,m);w.userData.pelle=1;g.add(w)}};
 const corpo=posa('corpo',ossa,{...opt,volto:o.volto||0});
 if(o.androide)add(corpo,corpo.tri('tutto'),materiale(T.c,{dec:'androide',c2:o.androide,liscio:1,ru:.3,me:.5}));
 else if(!o.tuta){let ix=corpo.tri(o.abito);if(o.sotto)ix=taglia(ix,corpo.r,(x,y)=>y>1.44||Math.abs(x)>.47);add(corpo,ix,materiale(o.scuro||'#e4d3c8',{map:trame[`pelle${o.pelle||0}.webp`],pelle:1,barba:o.barba,baffi:o.baffi,c2:o.tintaC,ru:.52}))}
 if(o.tuta){const z=posa('sagoma',ossa,{gonfia:(x,y)=>y>1.44&&Math.abs(x)<.12?.004:Math.abs(x)>.47?.018:y<.1?.03:.042});add(z,taglia(z.tri('c'),z.r,(x,y)=>y<1.56),materiale(T.c,{dec:'tuta',c2:o.tuta,ru:.72,taglio:'vRip.y<1.56'}))}
 else if(o.abito&&!o.androide){const z=posa(o.abito,ossa,opt);for(const k of['c','b','s','k','m'])add(z,z.tri(k),abito(o.abito,T[k]||T.c,{dec:k==='c'?o.dec:k==='b'?o.decB:0,c2:o.c2,ns:1.2,...(k==='m'?{ru:.35,me:.8}:{})}));
  if(o.sotto){const s=posa('sagoma',ossa,{...opt,gonfia:.011});add(s,taglia(s.tri('c'),s.r,(x,y)=>y<1.0&&y>.05&&Math.abs(x)<.3||Math.abs(x)>.2&&Math.abs(x)<.49&&y>.6),materiale(T.b||'#4a3d30',{dec:o.sotto===2?'maglia':0,ru:.92,taglio:'(vRip.y<1.02&&vRip.y>.05&&abs(vRip.x)<.3)||(abs(vRip.x)>.2&&abs(vRip.x)<.485)'}))}
  if(o.stivali){const s=posa('sagoma',ossa,{...opt,gonfia:(x,y)=>.02+Math.max(0,y-.3)*.05});add(s,taglia(s.tri('c'),s.r,(x,y)=>y<(o.alti||.46)&&y>.055),materiale(o.stivali,{ru:.42,taglio:`vRip.y<${(o.alti||.46).toFixed(3)}&&vRip.y>.05`}))}
  const s=posa('scarpe',ossa,opt);add(s,s.tri('c'),abito('scarpe',o.stivali||o.scarpe||'#3a2a20',{ru:.5}));if(!o.stivali&&!o.sotto)add(s,s.tri('s'),abito('scarpe','#2a2a2e',{}));
  if(o.guanti){const s=posa('sagoma',ossa,{gonfia:.006});add(s,taglia(s.tri('c'),s.r,x=>Math.abs(x)>.46),materiale(o.guanti,{ru:.8,taglio:'abs(vRip.x)>.465'}))}
  if(o.falda)g.add(falda(T.c,{dec:0,map:trame[o.abito+'.webp'],...o.falda}))}
 // testa: capelli, occhi e tutto ciò che la segue
 const capo=new THREE.Group();capo.matrixAutoUpdate=false;capo.matrix.copy(ossa[H.ossa.indexOf('head')]);g.add(capo);
 if(!o.androide&&!o.tuta){const e=posa('occhi',ossa),me=new THREE.MeshStandardMaterial({map:trame['occhi.webp'],roughness:.12});add(e,e.tri('c'),me);if(o.capelli){const n='capelli'+o.capelli,z=posa(n,ossa);add(z,z.tri('c'),materiale(o.tintaC||'#3a261a',{map:trame[n+'.webp'],alfa:.42,side:2,ru:.62}))}}
 const c2=new THREE.Vector3();const ferma=o.posa||{};return{g,capo,piega:k=>{const f=(a,b)=>(a||0)+(b-(a||0))*k,ge=(q,v)=>({...q,av:f(q&&q.av,v),gin:f(q&&q.gin,-v*1.55),punta:f(q&&q.punta,.3)}),br=(m,s)=>m&&{...m,gomito:[f(m.gomito[0],s*.33),f(m.gomito[1],1.2),f(m.gomito[2],-.06)],polso:[f(m.polso[0],s*.36),f(m.polso[1],.97),f(m.polso[2],.12)]};const giu=-.215*k,O=scheletro({...ferma,giu,schiena:f(ferma.schiena,.28),capo:[f((ferma.capo||[0])[0],.5),f((ferma.capo||[0,0])[1],.35),f((ferma.capo||[0,0,0])[2],.25)],gambaS:ge(ferma.gambaS,-.98),gambaD:ge(ferma.gambaD,-.72),sin:br(ferma.sin,1),des:br(ferma.des,-1)});for(const z of pezzi)posa(z.nome,O,z.o,z.A);capo.matrix.copy(O[H.ossa.indexOf('head')]);for(const c of g.children)if(!c.userData.pelle&&c!==capo){if(c.userData.y0===undefined)c.userData.y0=c.position.y;c.position.y=c.userData.y0+giu}},mano:s=>c2.set(...H.mano['finger3-1.'+s]).applyMatrix4(ossa[H.ossa.indexOf('wrist.'+s)]).clone()}}
function cappello(q){const z=posa('fedora',H.ossa.map(()=>new THREE.Matrix4()));return maglia(z,z.tri('c'),abito('fedora',q,{ru:.92}))}
return{prepara,crea,cappello,pronte:()=>!!H,texture:t=>Object.values(trame).includes(t)}})();
