// Draws the demo shop's made-up products: node demo/catalog/draw.mjs [kind]. Needs the real soap photos in img/ first (see recolor.py).
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)), puppeteer=createRequire(import.meta.url)(path.join(here,'../../../hyperframes-test/node_modules/puppeteer'));
const slug=s=>s.toLowerCase().replace(/&/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''), data=JSON.parse(fs.readFileSync(path.join(here,'products.json'),'utf8'));
const FRAG=`precision highp float;uniform vec2 R;uniform int K;uniform vec3 A,B;uniform vec4 P;uniform sampler2D T;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cyl(vec3 p,float r,float hh,float e){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,hh)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float seg(vec2 p,vec2 a,vec2 b,inout float s){vec2 e=b-a,w=p-a;vec2 q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);bvec3 c=bvec3(p.y>=a.y,p.y<b.y,e.x*w.y>e.y*w.x);if((c.x&&c.y&&c.z)||!(c.x||c.y||c.z))s=-s;return dot(q,q);}
float tee(vec2 p){p.x=abs(p.x);float s=1.,d=9.;vec2 v0=vec2(-.3,1.),v1=vec2(.3,1.),v2=vec2(.66,.86),v3=vec2(1.1,.3),v4=vec2(.84,.1),v5=vec2(.64,.36),v6=vec2(.67,-1.08),v7=vec2(-.3,-1.1);d=min(d,seg(p,v0,v1,s));d=min(d,seg(p,v1,v2,s));d=min(d,seg(p,v2,v3,s));d=min(d,seg(p,v3,v4,s));d=min(d,seg(p,v4,v5,s));d=min(d,seg(p,v5,v6,s));d=min(d,seg(p,v6,v7,s));d=min(d,seg(p,v7,v0,s));return max(s*sqrt(d),.28-length((p-vec2(0.,1.))*vec2(1.,1.25)));}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 cp(vec3 p){p.xz=rot(.32)*p.xz;p.yz=rot(-.07)*p.yz;return p;}
vec2 map(vec3 p){
 if(K==0){vec3 q=p;float d=cyl(q,.82,.95,.08);d=max(d,-cyl(q-vec3(0,.62,0),.72,.6,.04));vec2 r=vec2(d,1.);r=U(r,vec2(cyl(q-vec3(0,-.1,0),.74,.72,.02),2.));r=U(r,vec2(cyl(q-vec3(0,.72,0),.022,.16,.01),3.));return r;}
 if(K==1){float g=.012*n(p*26.);float d=length(p)-.98-g;d=min(d,max(length(p.xz)-1.03,abs(p.y)-.035)-.01);return vec2(d,4.);}
 if(K==2){vec2 r=vec2(cyl(p-vec3(0,-.2,0),.92,.66,.12),5.);return U(r,vec2(cyl(p-vec3(0,.62,0),.95,.2,.05),6.));}
 if(K==3){float a=P.x,b=P.y;vec3 q=p-vec3(-.15,b-.95,0);float d=cyl(q,a,b,.09);d=max(d,-cyl(q-vec3(0,.12,0),a-.075,b,.06));vec3 t=q-vec3(a+.02,0.,0.);t.y*=.82;float hd=length(vec2(length(t.xy)-b*.5,t.z))-.085;hd=max(hd,-(length(q.xz)-a+.05));return vec2(min(d,hd),7.);}
 if(K==4){vec3 q=cp(p);vec2 r=vec2(box(q,vec3(.76,1.04,.02),.012),8.);vec3 e=p-vec3(.42,-.28,-.42);e.xz=rot(.1)*e.xz;return U(r,vec2(box(e,vec3(1.02,.72,.02),.012),9.));}
 float w=.02*sin(p.x*7.+n(p*2.)*5.)*smoothstep(.9,-1.,p.y);vec2 e=vec2(tee(p.xy*.98),abs(p.z+w)-.05);return vec2((min(max(e.x,e.y),0.)+length(max(e,0.))-.035)*.7,10.);}
vec3 nor(vec3 p){vec2 e=vec2(.0015,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
vec4 tx(vec2 u){return (u.x<0.||u.y<0.||u.x>1.||u.y>1.)?vec4(0):texture2D(T,u);}
float sh(vec3 o,vec3 d){float r=1.,t=.03;for(int i=0;i<48;i++){float q=map(o+d*t).x;r=min(r,9.*q/t);t+=clamp(q,.02,.2);if(r<.01||t>5.)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/R.y;bool wall=K>=5;
 vec3 o=wall?vec3(0,.0,7.):vec3(0.,2.1,6.6),ta=wall?vec3(0,-.05,0):vec3(K==4?.12:0.,-.08,0),f=normalize(ta-o),s=normalize(cross(f,vec3(0,1,0))),v=cross(s,f),d=normalize(f*(wall?4.9:4.3)+s*u.x+v*u.y);
 vec3 l=normalize(wall?vec3(-.6,.9,1.1):vec3(-.7,1.15,.75)),c=vec3(1);float t=0.;vec2 m=vec2(1,0);bool hit=false;
 for(int i=0;i<110;i++){m=map(o+d*t);if(m.x<.0008){hit=true;break;}t+=m.x*.9;if(t>12.)break;}
 float fl=wall?(-.14-o.z)/d.z:(-.96-o.y)/d.y;
 if(hit&&t<fl+.02){vec3 p=o+d*t,N=nor(p);vec3 a=A;float gl=.35,pw=50.;vec3 q=p;
  if(m.y<1.5){float an=atan(q.x,q.z);vec4 k=tx(vec2(an/1.5+.5,(q.y+.62)/1.2+.0));if(length(q.xz)>.8)a=mix(a,k.rgb,k.a);}
  else if(m.y<2.5){a=vec3(.97,.94,.86);gl=.1;}else if(m.y<3.5){a=vec3(.25,.2,.16);gl=0.;}
  else if(m.y<4.5){float z=smoothstep(.42,.58,n(q*1.7+3.)*.6+n(q*5.)*.25+.15+q.y*.12);a=mix(A,B,z);a*=.9+.14*n(q*38.);N=normalize(N+.16*(vec3(n(q*40.),n(q*40.+9.),n(q*40.+21.))-.5));gl=.03;}
  else if(m.y<5.5){a*=.9+.2*n(q*45.);float an=atan(q.x,q.z);vec4 k=tx(vec2(an/1.6+.5,(q.y+.78)/1.2));a=mix(a,k.rgb,k.a);gl=.5;}
  else if(m.y<6.5){a=vec3(.16,.17,.2);gl=.5;if(N.y<.5)N=normalize(N+.0);}
  else if(m.y<7.5){a=mix(A,vec3(.8,.68,.55),smoothstep(-.8,-.83,q.y));if(P.z>.5)a=mix(a,vec3(.35,.28,.24),smoothstep(.79,.83,n(q*19.)));gl=.55;if(length((q-vec3(-.15,0,0)).xz)<P.x-.05)a=mix(a,vec3(.97,.95,.91),.85);}
  else if(m.y<8.5){vec3 w=cp(p);if(w.z>0.)a=texture2D(T,vec2(w.x/1.52+.5,w.y/2.08+.5)).rgb;else a=vec3(.97);gl=.02;}
  else if(m.y<9.5){a=vec3(.78,.65,.5)*(.95+.1*n(q*60.));gl=0.;}
  else{vec4 k=tx(vec2(q.x/1.0+.5,(q.y+.55)/1.2));a=mix(a,k.rgb,k.a*.96);float rb=abs(length((q.xy-vec2(0.,1.))*vec2(1.,1.25))-.31);a*=.93+.07*smoothstep(.0,.012,abs(rb-.035));a*=.97+.05*n(q*90.);gl=0.;N=normalize(N+vec3(.25*(n(q*3.)-.5),.2*(n(q*3.+7.)-.5),0));}
  a=pow(a,vec3(2.2));float df=max(dot(N,l),0.)*sh(p+N*.01,l),am=.55+.35*N.y+.12*N.z;vec3 H=normalize(l-d);float fr=pow(1.-max(dot(N,-d),0.),4.);
  c=a*(df*1.05+am*.62+.06)+gl*(pow(max(dot(N,H),0.),pw)*.7+fr*.3);
  vec3 r=reflect(d,N);c+=gl*.16*smoothstep(.1,.16,r.x+.62)*smoothstep(-.35,-.4,r.x)*smoothstep(-.3,.1,r.y);
  c=pow(clamp(c,0.,1.),vec3(1./2.2));}
 else if(fl>0.){vec3 p=o+d*fl,N=wall?vec3(0,0,1):vec3(0,1,0);float s1=sh(p+N*.01,l),oc=1.;for(int i=1;i<5;i++){float e=.09*float(i);oc-=(e-min(map(p+N*e).x,e))*.9;}c=vec3(1.)-vec3(.2,.19,.17)*(1.-s1)*smoothstep(4.2,1.,length(p))-vec3(.3)*(1.-clamp(oc,0.,1.));}
 gl_FragColor=vec4(c,1);}`;
const only=process.argv[2], jobs=[];for(const c of data.categories)if(c.kind!=='soap'&&(!only||only===c.kind))for(const [name,o] of c.items)jobs.push({kind:c.kind,name,o,slug:slug(name)});
const b=await puppeteer.launch({headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist']});const p=await b.newPage();
await p.setContent('<canvas id=g width=1000 height=1000></canvas><p style="font-family:Georgia">.</p>');
await p.evaluate(F=>{const g=document.getElementById('g').getContext('webgl',{preserveDrawingBuffer:true});window.g=g;const S=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x};const q=g.createProgram();g.attachShader(q,S(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));g.attachShader(q,S(g.FRAGMENT_SHADER,F));g.linkProgram(q);if(!g.getProgramParameter(q,g.LINK_STATUS))throw Error(g.getProgramInfoLog(q));g.useProgram(q);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);window.loc=n=>g.getUniformLocation(q,n)},FRAG);
for(const j of jobs){const url=await p.evaluate(j=>{
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),W=j.kind==='card'?740:800,H=j.kind==='card'?1012:800,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
 const words=(t,y,s,f,gap=1.1)=>{const a=t.split('|');a.forEach((w,i)=>{let z=s;do{x.font=f.replace('SZ',z+'px');z-=4}while(x.measureText(w).width>W*.86);x.fillText(w,W/2,y+(i-(a.length-1)/2)*s*gap)})};
 let A='#ffffff',B='#ffffff',P=[0,0,0,0];const o=j.o;
 if(j.kind==='candle'||j.kind==='jar'){A=o;x.fillStyle='#fbf8f1';x.fillRect(90,170,620,400);x.strokeStyle='#26324a';x.lineWidth=5;x.strokeRect(112,192,576,356);x.fillStyle='#26324a';x.save();x.beginPath();const a=j.name.split(' '),two=a.length>1?a.slice(0,Math.ceil(a.length/2)).join(' ')+'|'+a.slice(Math.ceil(a.length/2)).join(' '):a[0];const t=two.split('|');t.forEach((w,i)=>{let z=92;do{x.font='600 '+z+'px Georgia';z-=4}while(x.measureText(w).width>510);x.fillText(w,400,345+(i-(t.length-1)/2)*94)});x.font='600 30px Arial';x.fillText(j.kind==='candle'?'S O Y   C A N D L E':'S U G A R   S C R U B',400,500);x.restore()}
 if(j.kind==='bomb'){A=o[0];B=o[1]}
 if(j.kind==='mug'){A=o[0];P=[o[1],o[2],o[3],0]}
 if(j.kind==='tee'){A=o[0];x.fillStyle=o[1];words(o[2],400,190,'700 SZ Georgia',.95)}
 if(j.kind==='card'){const [bg,t,art]=o,dark=hex(bg).reduce((a,b)=>a+b)<1.5,ink=dark?'#fff6e6':'#26324a',acc=dark?'#f0b95a':'#c4573f',ac2=dark?'#d9879a':'#e0a53c';x.fillStyle=bg;x.fillRect(0,0,W,H);let sd=j.name.length*7+3;const r=()=>(sd=(sd*9301+49297)%233280)/233280,at=(X,Y,S,i)=>{x.save();x.translate(X,Y);x.fillStyle=x.strokeStyle=[acc,ac2,ink][i%3];x.lineWidth=6;x.beginPath();
  if(art==='hearts'){x.moveTo(0,S*.9);x.bezierCurveTo(-S*1.5,-S*.2,-S*.7,-S*1.1,0,-S*.35);x.bezierCurveTo(S*.7,-S*1.1,S*1.5,-S*.2,0,S*.9);x.fill()}
  else if(art==='stars'){for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,q=k%2?S*.42:S;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}x.fill()}
  else if(art==='balloons'){x.ellipse(0,0,S*.85,S*1.05,0,0,7);x.fill();x.beginPath();x.moveTo(0,S);x.quadraticCurveTo(S*.5,S*1.8,0,S*2.5);x.lineWidth=4;x.strokeStyle=ink;x.stroke()}
  else if(art==='flowers'){for(let k=0;k<6;k++){x.beginPath();x.ellipse(Math.cos(k*1.047)*S*.6,Math.sin(k*1.047)*S*.6,S*.48,S*.34,k*1.047,0,7);x.fill()}x.beginPath();x.fillStyle=ink;x.arc(0,0,S*.26,0,7);x.fill()}
  else if(art==='leaves'){x.rotate(r()*6);x.fillStyle=['#6f8f6a','#4f6f55','#a3b899'][i%3];x.ellipse(0,0,S*1.2,S*.45,0,0,7);x.fill()}
  else{x.arc(0,0,S*.5,0,7);x.fill()}x.restore()};
  if(art==='sun'||art==='house'){x.save();x.translate(W/2,310);x.fillStyle=acc;x.strokeStyle=acc;if(art==='sun'){x.beginPath();x.arc(0,0,95,0,7);x.fill();x.lineWidth=18;x.lineCap='round';for(let k=0;k<12;k++){x.beginPath();x.moveTo(Math.cos(k*.5236)*130,Math.sin(k*.5236)*130);x.lineTo(Math.cos(k*.5236)*180,Math.sin(k*.5236)*180);x.stroke()}}else{x.fillRect(-110,-20,220,170);x.fillStyle=ink;x.beginPath();x.moveTo(-150,-10);x.lineTo(0,-140);x.lineTo(150,-10);x.fill();x.fillStyle=bg;x.fillRect(-30,50,60,100)}x.restore()}
  else for(const [X,Y,S,i] of [[120,140,58,0],[330,190,46,1],[560,130,62,2],[640,330,40,0],[90,380,42,2],[130,880,54,1],[370,905,44,0],[610,860,58,2]])at(X,Y,art==='balloons'&&Y>700?0.01:S,i);
  x.fillStyle=ink;words(t,art==='sun'||art==='house'?690:570,140,'700 SZ Georgia')}
 const g=window.g,tex=g.createTexture();g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.bindTexture(g.TEXTURE_2D,tex);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);
 g.viewport(0,0,1000,1000);g.uniform2f(loc('R'),1000,1000);g.uniform1i(loc('K'),{candle:0,bomb:1,jar:2,mug:3,card:4,tee:5}[j.kind]);g.uniform3fv(loc('A'),hex(A));g.uniform3fv(loc('B'),hex(B));g.uniform4fv(loc('P'),P);g.drawArrays(g.TRIANGLES,0,3);g.finish();
 const s=document.createElement('canvas');s.width=s.height=500;const y=s.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(g.canvas,0,0,500,500);return s.toDataURL('image/jpeg',.9)},j);
 fs.writeFileSync(path.join(here,'img',j.slug+'.jpg'),Buffer.from(url.split(',')[1],'base64'))}
await b.close();console.log(jobs.length,'drawn');
