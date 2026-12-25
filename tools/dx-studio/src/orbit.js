// Calibrated image-space dimensions. Heights are in units of frame width.
// At the reference pose every vertex projects to its source texel.
function studioMesh(k){
 const n=160, stride=n+1, count=stride*stride;
 const xyz=new Float32Array(3*count),uv=new Float32Array(2*count),tri=new Uint16Array(n*n*6);
 const clamp=q=>Math.min(1,Math.max(q,0)),ease=q=>(q=clamp(q),q*q*(3-2*q));
 const box=(t,a,b,w)=>ease((t-a+w)/w)*ease((b+w-t)/w);
 const dome=(x,y)=>Math.sqrt(Math.max(0,1-x*x-y*y));
 function surface(x,y){
  const h=[.805,.823,.786,.88,.78,.72,.815,.766][k];
  let z=Math.max(k===7?-.052:k===1||k===2?-.105:-.163,(y-h)*1.54);
  const part=(weight,depth)=>{z+=(depth-z)*weight};
  const rect=(l,t,r,b,w=.07)=>box(x,l,r,w)*box(y,t,b,w);
  const d=x-.5;
  if(k===0){
   const r=Math.hypot(d/.18,Math.min(0,y-.37)/.22);
   part(box(r,.76,1.21,.38)*box(y,0,.47,.04),.02+.035*dome((r-1)*3,0));
   const u=(Math.abs(d)-.139+(y-.59)*.25)/.124,v=(y-.604)/.18;
   part(ease((1.56-Math.hypot(u,v))/.57),.036+.078*dome(u*.89,v*.9));
   part(rect(.19,.781,.81,.901),.025+.11*dome(d/.34,0)*ease((y-.74)/.076));
  }else if(k===1){
   const r=Math.hypot(d/.273,Math.min(0,y-.427)/.258);
   part(ease((1.35-r)/.36)*box(y,0,.455,.078),.012+.145*dome(r*.97,0));
   part(rect(.598,.414,.626,.537,.062),.027);
   const w=.03+.106*clamp((y-.54)/.28)**2;
   part(box(d,-w,w,.094)*box(y,.45,.84,.04),.019+w*.54*dome(d/(w*1.1),0));
  }else if(k===2){
   const f=x-.632;
   part(rect(.331,0,.572,.224,.055),-.007);
   part(rect(.286,.214,.699,.759,.096),.102+.22*Math.min(0,f)-1.54*Math.max(0,f)-.025*(1-ease((y-.214)/.045)));
   part(rect(.37,.18,.578,.202,.05),-.012);
  }else if(k===3){
   const band=(x-.49)/.095,b=(y-.49)/.412;
   part(rect(.401,.092,.601,.879,.096),-.036+.137*dome(0,b)-.019*band*band);
   const r=Math.hypot((x-.48)/.183,(y-.42)/.184);
   part(ease((1.53-r)/.5),.124+.012*dome(r,0)-.044*ease((r-.956)/.22));
   part(rect(.664,.394,.685,.446,.03),.085);
  }else if(k===4){
   part(rect(.402,.20,.597,.381,.086),.018+.072*dome(d/.102,0));
   part(rect(.265,.381,.725,.788,.087),.103-.066*ease((Math.abs(d)-.155)/.089)-.044*ease((.45-y)/.08));
  }else if(k===5){
   const t=y-.067*d;
   part(rect(.22,.31,.85,.574,.065),-.074+.05*dome((Math.abs(d)-.139)/.18,(y-.45)/.179));
   part(rect(.075,.439,.919,.65,.075),-.064+.147*ease((t-.45)/.119));
   part(box(x,.09,.758,.06)*box(t,.552,.705,.058),.092+.031*dome((Math.abs(x-.395)-.151)/.166,(t-.585)/.09));
   part(rect(.77,.435,.921,.662,.055),.103-.179*clamp((x-.764)/.16)-.047*ease((y-.638)/.055));
  }else if(k===6){
   const r=Math.hypot((x-.465)/.317,(y-.47)/.35);
   part(ease((1.33-r)/.29),.015+.091*ease((r-.17)/.78)-.158*ease((r-.98)/.24)+.042*dome(r/.26,0));
  }else{
   part(rect(.064,.258,.944,.755,.047),.009);
   // Keep the faucet, crockery and counter on one continuous plane.
   part(rect(.255,.476,.923,.555,.063),-.011);
   part(rect(.809,.381,.915,.446,.032),-.014);
  }
  return z;
 }
 let p=0;
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const a=j*stride+i,u=(i-1)/(n-2),v=(j-1)/(n-2),z=surface(clamp(u),clamp(v));
  xyz[3*a]=(u-.5+(i===0?-.21:i===n?.21:0))*(1-z/2);xyz[3*a+1]=(v-.5+(j===0?-.21:j===n?.21:0))*(1-z/2);xyz[3*a+2]=z;
  uv[a*2]=clamp(u);uv[a*2+1]=clamp(v);
  if(i<n&&j<n){tri[p++]=a;tri[p++]=a+stride;tri[p++]=a+1;tri[p++]=a+stride;tri[p++]=a+stride+1;tri[p++]=a+1}
 }
 return {xyz,uv,tri};
}
function studioProject(mesh,k,h,v,out){
 const a=h*[.164,.169,.176,.194,.183,.145,.184,.191][k],b=v*.079;
 const co=Math.cos(a),si=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
 const lens=1+a*a*(k===7?1.6:2.4)+b*b*4;
 const m=mesh.xyz;
 for(let i=0;i<m.length;i+=3){
  const x=m[i]*co+m[i+2]*si,z=m[i+2]*co-m[i]*si;
  out[i]=x*lens*2;out[i+1]=-(m[i+1]*cb+z*sb)*lens*2;out[i+2]=z*cb-m[i+1]*sb;
 }
}
function studioGPU(canvas,g){
 const program=g.createProgram();
 for(const [type,code] of [[g.VERTEX_SHADER,'attribute vec3 pos;attribute vec2 uv; varying highp vec2 tex;void main(){tex=uv;gl_Position=vec4(pos.xy,-pos.z,1.0-pos.z*.5);}'],[g.FRAGMENT_SHADER,'precision highp float;varying highp vec2 tex;uniform sampler2D plate;void main(){gl_FragColor=texture2D(plate,tex);}']]){
  const sh=g.createShader(type);g.shaderSource(sh,code);g.compileShader(sh);g.attachShader(program,sh)
 }
 g.linkProgram(program);if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error('GL');
 g.useProgram(program);g.enable(g.DEPTH_TEST);
 const buf=g.createBuffer(),uv=g.createBuffer(),idx=g.createBuffer();
 function attr(name,b,size){
  const loc=g.getAttribLocation(program,name);g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,size,g.FLOAT,false,0,0)
 }
 attr('pos',buf,3);attr('uv',uv,2);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,idx);
 g.bindTexture(g.TEXTURE_2D,g.createTexture());
 for(const t of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,t,g.CLAMP_TO_EDGE);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
 let current;
 return (m,src,pos)=>{
  if(m!==current){
   canvas.width=canvas.height=Math.min(1600,src.naturalWidth);
   g.viewport(0,0,canvas.width,canvas.height);
   g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);
   g.bindBuffer(g.ARRAY_BUFFER,uv);g.bufferData(g.ARRAY_BUFFER,m.uv,g.STATIC_DRAW);
   g.bufferData(g.ELEMENT_ARRAY_BUFFER,m.tri,g.STATIC_DRAW);current=m
  }
  g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,pos,g.DYNAMIC_DRAW);
  g.drawElements(g.TRIANGLES,m.tri.length,g.UNSIGNED_SHORT,0)
 }
}
// Software triangle rasterizer for browsers without hardware acceleration.
function studioCPU(canvas,N=720){
 canvas.width=canvas.height=N;
 const ctx=canvas.getContext('2d'),frame=ctx.createImageData(N,N);
 const screen=new Uint32Array(frame.data.buffer),depth=new Float32Array(N*N);
 let current,pixels,S;
 return (m,src,pos)=>{
  if(m!==current){
   S=src.naturalWidth;
   const tmp=document.createElement('canvas');tmp.width=tmp.height=S;
   const c=tmp.getContext('2d');c.drawImage(src,0,0);pixels=new Uint32Array(c.getImageData(0,0,S,S).data.buffer);current=m;
  }
  depth.fill(-10);screen.fill(0);
  const t=m.tri,u=m.uv;
  for(let j=0;j<pos.length;j+=3){
   const f=N*.5/(1-pos[j+2]*.5);
   pos[j]=N*.5+pos[j]*f-.5;pos[j+1]=N*.5-pos[j+1]*f-.5;
  }
  for(let j=0;j<t.length;j+=3){
   const a=t[j],b=t[j+1],c=t[j+2];
   const x=pos[3*a],y=pos[3*a+1],z=pos[3*a+2],bx=pos[3*b]-x,by=pos[3*b+1]-y,cx=pos[3*c]-x,cy=pos[3*c+1]-y;
   const det=bx*cy-by*cx;if(Math.abs(det)<.000001)continue;
   const left=Math.max(0,Math.ceil(x+Math.min(0,bx,cx))),right=Math.min(N-1,x+Math.max(0,bx,cx));
   const bottom=Math.min(N-1,y+Math.max(0,by,cy));
   for(let row=Math.max(0,Math.ceil(y+Math.min(0,by,cy)));row<=bottom;row++)for(let col=left;col<=right;col++){
    const l=((col-x)*cy-(row-y)*cx)/det,r=((row-y)*bx-(col-x)*by)/det,q=1-l-r;
    if(Math.min(q,l,r)<-.00001)continue;
    const at=row*N+col,d=z*q+pos[3*b+2]*l+pos[3*c+2]*r;
    if(d<depth[at])continue;
    depth[at]=d;
    screen[at]=pixels[Math.min(S-1,Math.floor((u[a*2]+(u[b*2]-u[a*2])*l+(u[c*2]-u[a*2])*r)*S))+S*Math.min(S-1,Math.floor((u[a*2+1]+(u[b*2+1]-u[a*2+1])*l+(u[c*2+1]-u[a*2+1])*r)*S))];
   }
  }
  ctx.putImageData(frame,0,0)
 }
}
function studioCamera(){
 let k=-1,m,pos,draw,canvas;
 function hide(){if(canvas)canvas.hidden=true;hero.style.opacity='1'}
 function show(){
  if(!hero.complete||!hero.naturalWidth||(!orbitX&&!orbitY)){hide();return}
  if(!draw){
   canvas=document.createElement('canvas');canvas.id='orbitView';hero.insertAdjacentElement('afterend',canvas);
   try{
    const gl=canvas.getContext('webgl',{antialias:false,alpha:false});
    if(!gl)throw Error('GL');
    draw=studioGPU(canvas,gl);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();hide();canvas.remove();draw=null;schedule()})
   }catch{
    canvas.remove();canvas=document.createElement('canvas');canvas.id='orbitView';hero.insertAdjacentElement('afterend',canvas);
    draw=studioCPU(canvas)
   }
  }
  if(k!==index){k=index;m=studioMesh(k);pos=new Float32Array(m.xyz.length)}
  studioProject(m,k,orbitX,orbitY,pos);draw(m,hero,pos);
  canvas.style.transform=hero.style.transform;canvas.hidden=false;hero.style.opacity='0';
 }
 return {show,hide}
}
