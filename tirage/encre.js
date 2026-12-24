/* Le dessin : matériaux à l'encre, ciel, traits de contour, planches découpées. */
import * as THREE from 'three';
THREE.ColorManagement.enabled=false;
export const V3=THREE.Vector3,C=h=>new THREE.Color(h),PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)};
let sd=7;export const seed=n=>{sd=n},rnd=(a=0,b=1)=>{sd=(sd*16807)%2147483647;return a+(b-a)*(sd/2147483647)};
export const G={sky:{value:C(0x5f8f9b)},sun:{value:new V3(.5,.75,.4).normalize()},t:{value:0},near:{value:22},far:{value:95},dark:{value:0}};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
export const tex=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
export const img=u=>{const t=new THREE.TextureLoader().load(u);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;return t};
/* un trait de plume : épais au milieu, fin aux bouts */
function trait(g,x0,y0,x1,y1,w){const n=8,dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,b=rnd(-L*.05,L*.05);g.beginPath();for(let i=0;i<=n;i++){const k=i/n,e=Math.sin(k*PI)*w/2+.3,m=Math.sin(k*PI)*b;g.lineTo(x0+dx*k+nx*(m+e),y0+dy*k+ny*(m+e))}for(let i=n;i>=0;i--){const k=i/n,e=Math.sin(k*PI)*w/2+.3,m=Math.sin(k*PI)*b;g.lineTo(x0+dx*k+nx*(m-e),y0+dy*k+ny*(m-e))}g.fill()}
const T={};
/* textures blanches + encre : la couleur vient du matériau */
export function encre(k){if(T[k])return T[k];const S=512,[c,g]=cv(S,S);g.fillStyle='#fff';g.fillRect(0,0,S,S);g.fillStyle='#17120e';seed(k.length*977+k.charCodeAt(0));
 const wrap=(f)=>{for(const ox of[-S,0,S])for(const oy of[-S,0,S]){g.save();g.translate(ox,oy);f();g.restore()}};
 const tr=(x0,y0,x1,y1,w)=>{const s=sd;wrap(()=>{sd=s;trait(g,x0,y0,x1,y1,w)})};
 if(k==='brique'){for(let r=0;r<8;r++){tr(-6,r*64,S+6,r*64,6);for(let i=0;i<4;i++){const x=i*128+(r%2)*64;tr(x,r*64,x,r*64+64,5);for(let j=0;j<rnd(1,5);j++){const a=x+rnd(16,96),b=r*64+rnd(12,40);tr(a,b,a+rnd(10,26),b+rnd(-2,2),2.6)}if(rnd()<.35)for(let j=0;j<7;j++)tr(x+10+j*7,r*64+54,x+16+j*7,r*64+36,2.4)}}}
 if(k==='dalle'){for(let r=0;r<4;r++){tr(-6,r*128,S+6,r*128,5);for(let i=0;i<3;i++){const x=i*171+(r%2)*85;tr(x,r*128,x,r*128+128,5);for(let j=0;j<4;j++){const a=x+rnd(20,140),b=r*128+rnd(16,110);tr(a,b,a+rnd(-22,22),b+rnd(4,14),2.4)}}}}
 if(k==='neige'){for(let i=0;i<26;i++){const x=rnd(0,S),y=rnd(0,S),n=rnd(2,6);for(let j=0;j<n;j++)tr(x+j*9,y+j*2,x+j*9+rnd(-8,2),y+rnd(10,26),2.6)}}
 if(k==='roche'){for(let i=0;i<60;i++){const x=rnd(0,S),y=rnd(0,S),n=rnd(4,10);for(let j=0;j<n;j++)tr(x+j*8,y+j*3,x+j*8-rnd(10,26),y+j*3+rnd(26,60),4)}}
 if(k==='herbe'){for(let i=0;i<240;i++){const x=rnd(0,S),y=rnd(0,S);tr(x,y,x+rnd(-8,8),y-rnd(10,24),3)}}
 if(k==='marbre'){for(let i=0;i<9;i++){let x=rnd(0,S),y=rnd(0,S);for(let j=0;j<4;j++){const a=x+rnd(-36,36),b=y+rnd(20,60);tr(x,y,a,b,2);x=a;y=b}}}
 if(k==='bois'){for(let i=0;i<34;i++){const y=i*15+rnd(-4,4),x=rnd(-60,200);tr(x,y,x+rnd(120,360),y+rnd(-3,3),3)}}
 if(k==='eau'){for(let i=0;i<54;i++){const x=rnd(0,S),y=rnd(0,S);tr(x,y,x+rnd(30,110),y+rnd(-2,2),4)}}
 return T[k]=tex(c,true)}
const VS=`#include <common>
#include <logdepthbuf_pars_vertex>
uniform float t,sway,grow;attribute float aR;varying vec2 vUv;varying vec3 vN,wp,vC;varying float vD;
void main(){vUv=uv;vC=vec3(1.);
#ifdef USE_COLOR
 vC=color;
#endif
 vec3 p=position;vec3 n=normal;float r=0.;
#ifdef USE_INSTANCING
 r=aR;float g=clamp(grow*1.8-r*.8,0.,1.);g=g*g*(3.-2.*g);g+=sin(g*3.14159)*.18;p*=g;
 mat4 im=instanceMatrix;
#else
 mat4 im=mat4(1.);
#endif
 vec4 w=modelMatrix*im*vec4(p,1.);w.x+=sin(t*1.3+w.z*.6+r*9.)*sway*uv.y*uv.y;w.z+=cos(t*1.1+w.x*.5+r*5.)*sway*.4*uv.y*uv.y;
 vN=normalize(mat3(modelMatrix)*mat3(im)*n);wp=w.xyz;vec4 v=viewMatrix*w;vD=-v.z;gl_Position=projectionMatrix*v;}`;
const FS=`uniform vec3 col,sky,sun,ink;uniform sampler2D map;uniform float near,far,hatch,cut,flat_,t,flow,dark,glow;varying vec2 vUv;varying vec3 vN,wp,vC;varying float vD;
void main(){vec3 c=col*vC;vec2 u=vUv;u.x+=flow*t;
#ifdef MAP
 vec4 m=texture2D(map,u);if(m.a<cut)discard;c*=m.rgb;
#endif
 vec3 n=normalize(vN);float l=dot(n,sun);
 if(flat_<.5){float a=abs(n.y)>.72?wp.x*.8+wp.z:wp.y+(wp.x-wp.z)*.62;a+=sin(wp.x*1.7+wp.y*2.3)*.03;float f=a*hatch,d=abs(fract(f)-.5),w=clamp(.17-l*.5,0.,.27);float aa=fwidth(f);
  float k=1.-smoothstep(w-aa,w+aa,d);k*=1.-smoothstep(.35,.7,aa);c=mix(c,ink,k*step(.02,w));c*=l<.02?.86:1.;}
 c=mix(c,c*vec3(.34,.42,.5),dark*(1.-glow));
 float f=smoothstep(near,far,vD);c=mix(c,sky*mix(1.,.5,dark),f*(1.-glow*.6));gl_FragColor=vec4(c,1.);}`;
export function mat(o={}){const u={col:{value:C(o.c??0xffffff)},ink:{value:C(0x17120e)},map:{value:o.map||null},hatch:{value:o.h||5},cut:{value:o.cut||0},flat_:{value:o.flat?1:0},sway:{value:o.sway||0},grow:{value:o.grow??1},flow:{value:o.flow||0},glow:{value:o.glow||0},sky:G.sky,sun:G.sun,t:G.t,near:G.near,far:G.far,dark:G.dark};
 return new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,defines:o.map?{MAP:1}:{},vertexColors:!!o.vc,side:o.two?THREE.DoubleSide:THREE.FrontSide})}
export const mesh=(g,m,x=0,y=0,z=0,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p&&p.add(o);return o};
export function inst(g,m,L,p){g=g.clone();const I=new THREE.InstancedMesh(g,m,L.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),r=new Float32Array(L.length);L.forEach((o,i)=>{e.set(o.rx||0,o.ry||0,o.rz||0);q.setFromEuler(e);const s=o.s||1;M.compose(new V3(o.x,o.y,o.z),q,new V3(s*(o.sx||1),s*(o.sy||1),s*(o.sx||1)));I.setMatrixAt(i,M);r[i]=o.r??Math.abs(Math.sin(i*12.99)*43758.5)%1});g.setAttribute('aR',new THREE.InstancedBufferAttribute(r,1));I.frustumCulled=false;p&&p.add(I);return I}

/* ---------- planches dessinées ---------- */
const INK='#17120e',F={};
function plan(w,h,f){const[c,g]=cv(w,h);g.lineJoin=g.lineCap='round';g.strokeStyle=g.fillStyle=INK;f(g,w,h);return tex(c)}
const pet=(g,n,r0,r1,w,col,cx,cy,o=0)=>{for(let i=0;i<n;i++){const a=i/n*PI*2+o;g.save();g.translate(cx,cy);g.rotate(a);g.beginPath();g.moveTo(r0,-w*.3);g.quadraticCurveTo((r0+r1)/2,-w,r1,0);g.quadraticCurveTo((r0+r1)/2,w,r0,w*.3);g.closePath();g.fillStyle=col;g.fill();g.stroke();g.beginPath();g.moveTo(r0+4,0);g.lineTo(r1-14,0);g.lineWidth=2;g.stroke();g.lineWidth=5;g.restore()}};
const feuille=(g,x,y,a,L,col)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*.5,-L*.42,L,0);g.quadraticCurveTo(L*.5,L*.34,0,0);g.fillStyle=col;g.fill();g.stroke();g.beginPath();g.moveTo(4,0);g.lineTo(L*.8,0);g.lineWidth=2.5;for(let i=1;i<5;i++){g.moveTo(L*i*.18,0);g.lineTo(L*(i*.18+.1),L*.12)}g.stroke();g.restore();g.lineWidth=5};
const rose=(g,x,y,r,col)=>{g.beginPath();for(let i=0;i<=40;i++){const a=i/40*PI*2;g.lineTo(x+Math.cos(a)*r*(1+.09*Math.cos(a*5)),y+Math.sin(a)*r*(1+.09*Math.cos(a*5)))}g.fillStyle=col;g.fill();g.stroke();g.lineWidth=3;for(let k=0;k<3;k++){g.beginPath();for(let i=0;i<=20;i++){const q=i/20;g.lineTo(x+Math.cos(q*4+k*2.1)*r*(.22+k*.2+q*.12),y+Math.sin(q*4+k*2.1)*r*(.22+k*.2+q*.12))}g.stroke()}g.lineWidth=5};
export function fleur(k){if(F[k])return F[k];seed(91);const[n,v]=k.split('_'),mal=v==='1',vert=mal?'#5b6148':'#5f9b46',vert2=mal?'#474a38':'#3f7a35';
 let t;
 if(n==='tournesol')t=plan(256,640,(g)=>{g.lineWidth=5;const hx=mal?150:128,hy=mal?210:120;g.beginPath();g.moveTo(120,640);g.bezierCurveTo(132,430,112,300,hx-(mal?6:0),hy);g.lineWidth=17;g.stroke();g.strokeStyle=vert;g.lineWidth=9;g.stroke();g.strokeStyle=INK;g.lineWidth=5;feuille(g,122,470,-.5,104,vert);feuille(g,122,520,PI+.5,104,vert2);feuille(g,120,370,PI+.7,82,vert);pet(g,18,34,104,17,mal?'#b98a2c':'#f4c92c',hx,hy);pet(g,18,34,86,15,mal?'#a87522':'#eaa722',hx,hy,.17);g.beginPath();g.arc(hx,hy,43,0,7);g.fillStyle='#8a4a1f';g.fill();g.stroke();g.fillStyle=INK;for(let i=0;i<90;i++){const a=i*2.4,r=Math.sqrt(i/90)*37;g.beginPath();g.arc(hx+Math.cos(a)*r,hy+Math.sin(a)*r,2.4,0,7);g.fill()}});
 if(n==='rosier')t=plan(512,512,g=>{g.lineWidth=5;for(let i=0;i<64;i++){const y=505-Math.pow(rnd(),.8)*380,x=256+rnd(-1,1)*(215-(505-y)*.22);feuille(g,x,y,rnd(-PI,0),rnd(46,78),rnd()<.5?vert:vert2)}for(let i=0;i<12;i++)rose(g,rnd(70,442),rnd(130,440),rnd(26,42),mal?'#3b2326':rnd()<.8?'#d23322':'#e8604a')});
 if(n==='lys')t=plan(256,420,g=>{g.lineWidth=11;g.beginPath();g.moveTo(128,420);g.quadraticCurveTo(110,270,128,120);g.stroke();g.lineWidth=5;feuille(g,124,330,-.7,96,vert);feuille(g,122,300,PI+.7,92,vert2);feuille(g,124,390,-.4,80,vert2);const b=mal?'#a59a88':'#fffdf4';for(const a of[-2.6,-2.1,-1.57,-1.05,-.55]){g.save();g.translate(128,140);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(56,-26,112,-6);g.quadraticCurveTo(60,24,0,0);g.fillStyle=b;g.fill();g.stroke();g.restore()}g.strokeStyle='#d99a1e';for(const a of[-1.9,-1.57,-1.2]){g.beginPath();g.moveTo(128,130);g.lineTo(128+Math.cos(a)*62,130+Math.sin(a)*62);g.stroke()}});
 if(n==='palme')t=plan(320,640,g=>{g.lineWidth=5;g.fillStyle='#caa04a';g.beginPath();g.moveTo(144,640);g.lineTo(150,190);g.lineTo(170,190);g.lineTo(178,640);g.fill();g.stroke();for(let i=0;i<16;i++){g.beginPath();g.moveTo(146,620-i*27);g.lineTo(174,606-i*27);g.stroke()}for(const a of[-2.9,-2.5,-2.05,-1.57,-1.1,-.65,-.25])for(let j=0;j<7;j++){const r=20+j*19,x=160+Math.cos(a)*r,y=190+Math.sin(a)*r+j*j*1.3*(Math.abs(Math.cos(a)));feuille(g,x,y,a+.75,44-j*2,vert);feuille(g,x,y,a-.75,44-j*2,vert2)}});
 if(n==='touffe')t=plan(256,160,g=>{g.lineWidth=3.5;for(let i=0;i<7;i++){const x=30+i*32;g.beginPath();g.moveTo(x-13,160);g.quadraticCurveTo(x,90,x+rnd(-24,24),rnd(14,64));g.quadraticCurveTo(x+10,100,x+14,160);g.fillStyle=mal?'#8d9aa0':'#dfe6e6';g.fill();g.stroke()}});
 return F[k]=t}
export function voileTex(rev){return F['v'+rev]||(F['v'+rev]=(()=>{const[c,g]=cv(512,1024);g.fillStyle=rev?'#2a2030':'#23301f';g.fillRect(0,0,512,1024);seed(5);g.strokeStyle=INK;g.fillStyle=rev?'#6c7f96':'#8fc6da';for(let i=0;i<900;i++){g.beginPath();g.arc(rnd(0,512),rnd(0,1024),rnd(1.4,3.6),0,7);g.fill()}g.lineWidth=5;for(let r=0;r<5;r++)for(let i=0;i<3;i++){const x=(i*200+(r%2)*100)+56,y=r*205+110;for(const a of[-2.7,-2.2,-1.57,-.95,-.45])feuille(g,x,y-6,a,84,rev?'#4b6350':'#5f9b46');g.beginPath();g.arc(x,y+18,46,0,7);g.fillStyle='#f4cf3a';g.fill();g.stroke();g.beginPath();g.arc(x+(r%2?7:-7),y+18,31,0,7);g.fillStyle='#b3261d';g.fill();g.stroke();g.fillStyle='#e9604a';for(let k=0;k<11;k++){g.beginPath();g.arc(x+rnd(-20,20),y+18+rnd(-20,20),4,0,7);g.fill();g.lineWidth=1.5;g.stroke();g.lineWidth=5}}return tex(c)})())}
/* signes gravés */
export const SIGNES=['lune','croix','grenade','etoile','cle'];
export function dessin(g,k,x,y,r,col=INK){g.save();g.translate(x,y);g.scale(r,r);g.lineWidth=.17;g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle=col;g.beginPath();
 if(k==='lune'){g.arc(0,0,.9,.6,PI*2-.6);g.quadraticCurveTo(-.55,0,.74,.5);g.fill()}
 if(k==='croix'){g.rect(-.2,-.9,.4,1.8);g.rect(-.75,-.45,1.5,.4);g.fill()}
 if(k==='grenade'){g.arc(0,.15,.72,0,7);g.stroke();g.beginPath();g.moveTo(-.25,-.55);g.lineTo(-.35,-.95);g.lineTo(0,-.72);g.lineTo(.35,-.95);g.lineTo(.25,-.55);g.fill();for(const[a,b]of[[0,0],[-.3,.2],[.3,.2],[0,.45],[-.2,-.2],[.2,-.2]]){g.beginPath();g.arc(a,b,.11,0,7);g.fill()}}
 if(k==='etoile'){for(let s=0;s<2;s++){g.beginPath();for(let i=0;i<4;i++){const a=i*PI*2/3-PI/2+s*PI;g.lineTo(Math.cos(a)*.9,Math.sin(a)*.9)}g.stroke()}}
 if(k==='cle'){g.arc(0,-.5,.36,0,7);g.stroke();g.beginPath();g.moveTo(0,-.12);g.lineTo(0,.9);g.moveTo(0,.85);g.lineTo(.42,.85);g.moveTo(0,.5);g.lineTo(.34,.5);g.stroke()}
 if('feu air eau terre'.includes(k)&&k){const u=k==='feu'||k==='air'?1:-1;for(let i=0;i<4;i++){const a=i*PI*2/3-PI/2*u;g.lineTo(Math.cos(a)*.92,Math.sin(a)*.92)}g.stroke();if(k==='air'||k==='terre'){g.beginPath();g.moveTo(-.62,-.1*u);g.lineTo(.62,-.1*u);g.stroke()}}
 g.restore()}
const ST={};export function stele(k,col){const id=k+col;return ST[id]||(ST[id]=(()=>{const[c,g]=cv(256,512);g.fillStyle=col;g.fillRect(0,0,256,512);seed(k.length*31+9);g.fillStyle=INK;for(let i=0;i<30;i++){const x=rnd(8,240),y=rnd(8,500);trait(g,x,y,x+rnd(-12,12),y+rnd(12,34),2.6)}g.strokeStyle=INK;g.lineWidth=8;g.strokeRect(5,5,246,502);if(k){g.beginPath();g.arc(128,190,92,0,7);g.fillStyle='#f3ecd8';g.fill();g.stroke();dessin(g,k,128,190,62)}return tex(c)})())}

/* ---------- le ciel ---------- */
export function ciel(){const u={A:{value:C(0)},B:{value:C(0)},a2:{value:C(0)},b2:{value:C(0)},mA:{value:0},mB:{value:0},rA:{value:0},rB:{value:0},dA:{value:new V3(0,.3,-1).normalize()},dB:{value:new V3(0,.3,-1).normalize()},k:{value:0},t:G.t,dark:G.dark};
 const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 d;uniform vec3 A,B,a2,b2,dA,dB;uniform float mA,mB,rA,rB,k,t,dark;const vec3 I=vec3(.09,.07,.055);
 float h(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n1(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f);}
 float aa(float x,float w){return 1.-smoothstep(w-fwidth(x),w+fwidth(x),x);}
 vec3 E(vec3 v,vec3 c,vec3 c2,float m,float r,vec3 D){vec3 R=normalize(cross(vec3(0,1,0),D)),U=cross(D,R);float z=dot(v,D);vec2 p=vec2(dot(v,R),dot(v,U))/max(z,.02);if(z<=.02)p=vec2(99.);float rr=length(p),an=atan(p.y,p.x);vec3 o=c;
  float az=atan(v.x,-v.z),el=v.y/max(length(v.xz),.001);
  if(m<.5){vec2 g=vec2(az*9.,el*9.),i=floor(g),f=fract(g)-.5;float q=h2(i);if(q>.8&&el>.3){f*=6.;float s=max(abs(f.x)*.87+f.y*.5,-f.y),s2=max(abs(f.x)*.87-f.y*.5,f.y);float st=min(s,s2);o=mix(o,I,aa(st,.62));o=mix(o,vec3(.96,.82,.25),aa(st,.4));}
   float y1=.05+.2*abs(n1(az*3.2)-.5)*2.+.05*n1(az*13.);o=mix(o,I,step(el,y1+.012));o=mix(o,mix(vec3(.93,.95,.94),c*1.15,r*.6),step(el,y1));float hs=step(.62,fract(az*26.+el*14.))*step(y1-.09*n1(az*17.),el)*step(el,y1-.01)*step(n1(az*3.2+.09),n1(az*3.2));o=mix(o,I,hs*step(el,y1));}
  else if(m<1.5){vec2 q=p-vec2(0.,.06);float a=length(q),b=length(q-vec2(.13,.05));float w=max(a-.3,.25-b);o=mix(o,I,aa(w,.018));o=mix(o,mix(vec3(.97,.83,.25),vec3(.75,.78,.8),r),aa(w,0.));
   float ln=step(.9,fract(el*36.+sin(az*7.+floor(el*36.))*.2))*step(.35,n1(az*8.+floor(el*36.)*7.3))*step(el,.55)*step(.02,el);o=mix(o,mix(I,c*.6,.5),ln*.6);o=mix(o,c2,step(el,.02));}
  else if(m<2.5){float N=9.,s=an/6.28318*N,i=floor(s),f=fract(s)-.5;float hw=.27*(1.-smoothstep(.2,1.9,rr))+.015;float w=f+sin(rr*17.-t*.8)*.12*smoothstep(.2,.5,rr);float e1=abs(w);float s3=an/6.28318*N+.5,f3=fract(s3)-.5;float e2=abs(f3);float hw2=.17*(1.-smoothstep(.2,1.7,rr));
   float L=smoothstep(2.6,1.6,rr);vec3 yl=mix(vec3(.98,.85,.27),vec3(.93,.55,.16),r);o=mix(o,I,aa(e2,hw2+.03/max(rr,.2)*.5)*step(rr,1.75));o=mix(o,yl,aa(e2,hw2)*step(rr,1.72));o=mix(o,I,aa(e1,hw*.6+.03/max(rr,.2)*.5)*step(rr,1.95));o=mix(o,yl,aa(e1,hw*.6)*step(rr,1.92));if(r>.5){o=mix(o,I,aa(rr,.36));}}
  else{vec2 q=(p-vec2(0.,.12))*2.6;float s=dot(q,q),L=abs(s*s-1.1*(q.x*q.x-q.y*q.y))/(length(vec2(4.*s*q.x-2.2*q.x,4.*s*q.y+2.2*q.y))+.12);o=mix(o,mix(I,vec3(.95,.9,.8),0.),aa(L,.085)*step(abs(q.x),1.4));}
  return o;}
 void main(){vec3 v=normalize(d);vec3 o=E(v,A,a2,mA,rA,dA);if(k>0.){float g=acos(clamp(dot(v,dB),-1.,1.))/3.1416+(n1(atan(v.x,-v.z)*6.)-.5)*.07+(n1(v.y*14.)-.5)*.04;float q=k*1.2;if(g<q){o=g>q-.012?I:E(v,B,b2,mB,rB,dB);}}
  gl_FragColor=vec4(o*mix(vec3(1.),vec3(.3,.38,.46),dark),1.);}`});
 const o=new THREE.Mesh(new THREE.SphereGeometry(10,48,32),m);o.frustumCulled=false;o.renderOrder=-10;return o}

/* ---------- le rendu : contours à l'encre + papier ---------- */
export function rendu(R){const dT=new THREE.DepthTexture(4,4);dT.type=THREE.UnsignedIntType;const rt=new THREE.WebGLRenderTarget(4,4,{samples:4,depthTexture:dT});const s=new THREE.Scene(),c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tC:{value:rt.texture},tD:{value:dT},px:{value:new THREE.Vector2()},n:{value:.1},f:{value:260},asp:{value:1},th:{value:1},wt:{value:1.4},dpr:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tC,tD;uniform vec2 px;uniform float n,f,asp,th,wt,dpr;
 float Z(vec2 p){float z=texture2D(tD,p).r*2.-1.;return 2.*n*f/(f+n-z*(f-n));}vec3 P(vec2 p){float z=Z(p);vec2 q=(p*2.-1.)*vec2(asp*th,th)*z;return vec3(q,-z);}
 void main(){vec3 c=texture2D(tC,u).rgb;vec2 e=px*wt;float z=Z(u);
  if(z<f*.9){float a=Z(u-vec2(e.x,0.)),b=Z(u+vec2(e.x,0.)),g=Z(u-vec2(0.,e.y)),h=Z(u+vec2(0.,e.y));float q=(abs(a+b-2.*z)+abs(g+h-2.*z))/z;float k=smoothstep(.035,.09,q);
   vec3 p0=P(u),dx1=P(u+vec2(e.x,0.))-p0,dx2=p0-P(u-vec2(e.x,0.)),dy1=P(u+vec2(0.,e.y))-p0,dy2=p0-P(u-vec2(0.,e.y));vec3 n1=normalize(cross(dx1,dy1)),n2=normalize(cross(dx2,dy2));k=max(k,smoothstep(.12,.4,1.-dot(n1,n2))*step(z,40.));
   k*=1.-smoothstep(45.,110.,z);c=mix(c,vec3(.09,.07,.055),k);}
  vec2 g=gl_FragCoord.xy/dpr;float gr=fract(sin(dot(floor(g),vec2(12.98,78.23)))*43758.5);c*=.975+.03*gr;vec2 dt=mod(vec2(g.x+g.y,g.x-g.y),6.)-3.;c*=1.-.045*(1.-smoothstep(.9,1.5,length(dt)));vec2 v=u-.5;c*=1.-dot(v,v)*.22;gl_FragColor=vec4(c,1.);}`});
 s.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),m));
 return{taille(w,h,d){rt.setSize(Math.round(w*d),Math.round(h*d));m.uniforms.px.value.set(1/(w*d),1/(h*d));m.uniforms.wt.value=Math.max(1,.95*d);m.uniforms.dpr.value=d},go(sc,cam){m.uniforms.asp.value=cam.aspect;m.uniforms.th.value=Math.tan(cam.fov*PI/360);R.setRenderTarget(rt);R.render(sc,cam);R.setRenderTarget(null);R.render(s,c)}}}
export{THREE};
