// Un colpo: resa dell'immagine. La scena si disegna in luce lineare (HDR) e poi passa da qui:
// ombre di contatto, profondità di campo dell'ottica, bagliori, curva dei toni AgX, tinta dell'epoca, grana.
const Resa=(()=>{
let R,ok=false,leggera=false,W=0,H=0,A,B,O1,O2,Mo,vpP=null,vpT=0,G=[],sc,cam,qu,P={};
const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const passo=(fs,u)=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 v;\n'+fs,uniforms:Object.fromEntries(Object.entries(u).map(([k,x])=>[k,{value:x}])),depthTest:false,depthWrite:false,toneMapped:false});
const PROF='uniform sampler2D tP;uniform float n,f;float zl(vec2 u){vec2 q=vec2(textureSize(tP,0));float d=texelFetch(tP,ivec2(clamp(u*q+.25,vec2(0.),q-1.)),0).x;return n*f/(f-d*(f-n));}\n';
const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false,...o});
function init(r){R=r;const g=R.getContext();ok=R.capabilities.isWebGL2&&!!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float'));if(!ok){R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.62;return false}
 R.toneMapping=THREE.NoToneMapping;sc=new THREE.Scene();cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));qu=new THREE.Mesh(g)}qu.frustumCulled=false;sc.add(qu);
 P.ao=passo(PROF+`uniform vec2 px;uniform float tg,asp,sem;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){float z=zl(v);if(z>f*.9){gl_FragColor=vec4(1.);return;}float mpp=2.*z*tg*px.y; // metri per pixel alla distanza del punto
  vec2 dx=vec2(px.x,0.),dy=vec2(0.,px.y);float zr=zl(v+dx),zL=zl(v-dx),zu=zl(v+dy),zd=zl(v-dy);float gx=abs(zr-z)<abs(z-zL)?zr-z:z-zL,gy=abs(zu-z)<abs(z-zd)?zu-z:z-zd;
  float a=h(gl_FragCoord.xy)*6.283,s=0.;const int N=14;for(int i=0;i<N;i++){float t=(float(i)+h(gl_FragCoord.xy+7.))/float(N);float rm=mix(.05,.95,t*t);float rp=clamp(rm/mpp,1.5,70.);a+=2.399;vec2 o=vec2(cos(a),sin(a))*rp;float q=zl(v+o*px);float piano=z+gx*o.x+gy*o.y;float d=piano-q-.012*rm-mpp*.6;float R_=rp*mpp;s+=step(0.,d)*smoothstep(1.6,.4,d/R_)*min(1.,d/(R_*.35));}
  gl_FragColor=vec4(vec3(1.-s/float(N)),1.);}`,{tP:null,n:1,f:1,px:new THREE.Vector2,tg:1,asp:1,sem:0});
 P.sf=passo(PROF+`uniform sampler2D t;uniform vec2 px;void main(){float z=zl(v),s=0.,w=0.;for(int i=-2;i<3;i++)for(int j=-2;j<3;j++){vec2 u=v+vec2(i,j)*px;float k=exp(-abs(zl(u)-z)*2.5);s+=texture2D(t,u).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`,{tP:null,n:1,f:1,t:null,px:new THREE.Vector2});
 // sfocatura dell'ottica: nitido alla distanza di fuoco, morbido davanti e dietro
 P.df=passo(PROF+`uniform sampler2D t,tA;uniform vec2 px;uniform float fu,ap,ao;float cc(float z){float c=(z-fu)/z;return sign(c)*clamp((abs(c)-.035)*ap,0.,1.);}
 vec3 col(vec2 u){return texture2D(t,u).rgb*mix(1.,texture2D(tA,u).r,ao);}
 void main(){float z=zl(v),c=cc(z);vec3 s=col(v);float w=1.;const float RM=13.;
  if(ap>0.){float a=0.;float r=.5;for(int i=0;i<34;i++){a+=2.39996;r+=1./r;float d=r*RM/9.2;vec2 u=v+vec2(cos(a),sin(a))*d*px;float q=zl(u),k=cc(q);float e=abs(k)*RM;if(k>0.&&q>z)e=min(e,abs(c)*RM);float m=smoothstep(d-1.2,d+1.2,e);s+=col(u)*m;w+=m;}}
  gl_FragColor=vec4(s/w,1.);}`,{tP:null,n:1,f:1,t:null,tA:null,px:new THREE.Vector2,fu:1,ap:1,ao:1});
 // scia: ogni punto si sfuma lungo lo spostamento tra un fotogramma e il successivo; ciò che è più vicino di mz resta nitido
 P.mo=passo(PROF+`uniform sampler2D t;uniform mat4 rp;uniform vec2 tg;uniform float sc,mz;void main(){float z=zl(v);vec3 c=texture2D(t,v).rgb;if(z>mz){vec4 q=rp*vec4((v*2.-1.)*tg*z,-z,1.);vec2 m=((q.xy/q.w)*.5+.5-v)*sc*(mz>0.?1.:smoothstep(.1,.42,length((v-.5)*vec2(tg.x/tg.y,1.))));float l=length(m);m*=min(1.,.05/max(l,1e-5));if(q.w>0.&&l>.0012){float w=1.,j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;for(int i=0;i<10;i++){vec2 u=v+m*((float(i)+.5+j)/10.-.5);float k=step(mz,zl(u));c+=texture2D(t,u).rgb*k;w+=k;}c/=w;}}gl_FragColor=vec4(c,1.);}`,{tP:null,n:1,f:1,t:null,rp:new THREE.Matrix4,tg:new THREE.Vector2,sc:0,mz:0});
 P.gi=passo(`uniform sampler2D t;uniform vec2 px;uniform float so;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=(vec2(mod(float(i),2.),floor(float(i)/2.))*2.-1.)*px;vec3 c=min(texture2D(t,v+o).rgb,vec3(12.));if(so>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(so,so*2.2,l);}s+=c;}gl_FragColor=vec4(s*.25,1.);}`,{t:null,px:new THREE.Vector2,so:0});
 P.su=passo(`uniform sampler2D t,q;uniform vec2 px;void main(){vec3 s=texture2D(t,v).rgb*4.;for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 o=vec2(cos(a),sin(a))*px;s+=texture2D(t,v+o).rgb*2.+texture2D(t,v+vec2(o.x-o.y,o.x+o.y)).rgb;}gl_FragColor=vec4(s/16.+texture2D(q,v).rgb,1.);}`,{t:null,q:null,px:new THREE.Vector2});
 P.fi=passo(`uniform sampler2D t,bl;uniform vec2 px;uniform float es,tm,sat,glo;uniform vec3 om,lu;
 vec3 agx(vec3 c){const mat3 a=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);const mat3 b=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
  c=a*c;c=clamp(log2(max(c,1e-10)),-12.47393,4.026069);c=(c+12.47393)/16.5;vec3 x2=c*c,x4=x2*x2;c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;float l=dot(c,vec3(.2126,.7152,.0722));
  c=pow(max(c*mix(om,lu,smoothstep(.1,.8,l)),0.),vec3(1.22));l=dot(c,vec3(.2126,.7152,.0722));c=l+(c-l)*sat;return clamp(b*c,0.,1.);}
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 d=v-.5;float r2=dot(d,d);vec2 ca=d*r2*.012;vec3 s=vec3(0.);float w=0.;for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):i==1?vec2(.5,.2):i==2?vec2(-.5,-.2):i==3?vec2(-.2,.5):vec2(.2,-.5);vec2 u=v+o*px;vec3 c=vec3(texture2D(t,u+ca).r,texture2D(t,u).g,texture2D(t,u-ca).b);float k=1./(1.+max(c.r,max(c.g,c.b)));s+=c*k;w+=k;}
  s/=w;s+=texture2D(bl,v).rgb*glo;s*=es*(1.-r2*.75);vec3 c=agx(s);c+=(h(gl_FragCoord.xy+tm)-.5)*.022*(1.1-c);gl_FragColor=vec4(c,1.);}`,{t:null,bl:null,px:new THREE.Vector2,es:1,tm:0,sat:1.3,glo:.6,om:new THREE.Vector3(1,1,1),lu:new THREE.Vector3(1,1,1)});
 return true}
const via=()=>{for(const t of[A,B,Mo,O1,O2,...G,...G.map(q=>q.su)])if(t){if(t.depthTexture)t.depthTexture.dispose();t.dispose()}G=[];A=B=Mo=O1=O2=null;vpP=null};
function misura(w,h){R.setSize(w,h,false);if(!ok)return;const s=R.getSize(new THREE.Vector2()).multiplyScalar(R.getPixelRatio()),k=leggera?1:Math.min(1.5,Math.max(1,1700/Math.max(s.x,s.y)));W=Math.round(s.x*k);H=Math.round(s.y*k);via();A=rt(W,H,{depthBuffer:true});A.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);B=rt(W,H);Mo=leggera?null:rt(W,H);if(!leggera){O1=rt(W>>1,H>>1);O2=rt(W>>1,H>>1)}for(let i=2;i<7;i++)G.push(rt(Math.max(2,W>>i),Math.max(2,H>>i)))}
function fai(p,u,dest){for(const k in u)p.uniforms[k].value=u[k];qu.material=p;R.setRenderTarget(dest);R.render(sc,cam)}
const px=t=>new THREE.Vector2(1/t.width,1/t.height);
// o: {fuoco, sfoca, es, sat, om, lu, tempo, ao, glo, soglia}
function rendi(S,c,o){if(!ok){R.setRenderTarget(null);R.render(S,c);return}if(!A)return;R.setRenderTarget(A);R.render(S,c);const D={tP:A.depthTexture,n:c.near,f:c.far};
 if(O1){fai(P.ao,{...D,px:px(O1),tg:Math.tan(c.fov*Math.PI/360)},O1);fai(P.sf,{...D,t:O1.texture,px:px(O1)},O2)}
 fai(P.df,{...D,t:A.texture,tA:O2?O2.texture:null,ao:O2?o.ao:0,px:new THREE.Vector2(1/1200,W/H/1200),fu:o.fuoco,ap:leggera?0:o.sfoca},B);
 let BB=B;{const vp=new THREE.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),ad=performance.now(),dt=ad-vpT;if(Mo&&vpP&&o.scia&&!calmo&&dt<120&&!vp.equals(vpP)){const tg=Math.tan(c.fov*Math.PI/360);fai(P.mo,{...D,t:B.texture,rp:new THREE.Matrix4().multiplyMatrices(vpP,c.matrixWorld),tg:new THREE.Vector2(tg*c.aspect,tg),sc:o.scia*Math.min(1.5,16.7/Math.max(4,dt)),mz:o.vicino||0},Mo);BB=Mo}vpP=vp;vpT=ad}
 fai(P.gi,{t:BB.texture,px:px(B),so:o.soglia||1.6},G[0]);for(let i=1;i<G.length;i++)fai(P.gi,{t:G[i-1].texture,px:px(G[i-1]),so:0},G[i]);
 // risalita: ogni livello si somma al precedente, scambiando le tele
 let u=G[G.length-1];for(let i=G.length-2;i>=0;i--){const t=G[i].su||(G[i].su=rt(G[i].width,G[i].height));fai(P.su,{t:u.texture,q:G[i].texture,px:px(u)},t);u=t}
 fai(P.fi,{t:BB.texture,bl:u.texture,px:px(B),es:o.es,tm:(o.tempo||0)%7,sat:o.sat,glo:(o.glo||.5)/G.length,om:o.om,lu:o.lu},null)}
const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
return{init,taglia:()=>{vpP=null},misura,rendi,tela:rt,dim:u=>u.set(W||1,H||1),leggera:()=>{leggera=true},attiva:()=>ok}})();
