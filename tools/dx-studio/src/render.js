// WebGL 1 with a local rasterizer for browsers with 3D acceleration disabled.
function gpu(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false});
 if(!gl||!gl.getExtension('OES_standard_derivatives')||!gl.getExtension('OES_element_index_uint'))return null;
 const program=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,'#extension GL_OES_standard_derivatives : enable\n'+frag]]){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const uni={};
 for(const name of ['angles','viewport','extend','body','tone','kind','glow','pass','shadowed','locked','sun','strength','texel'])uni[name]=gl.getUniformLocation(program,name);
 const vertices=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
 const elements=gl.createBuffer(),rest=gl.createBuffer(),plane=gl.createBuffer();
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);
 const slots=[['p',3,0],['n',3,12],['uv',2,24],['tag',3,32],['anchor',3,0]].map(([name,d,offset])=>[gl.getAttribLocation(program,name),d,offset,name]);
 for(const [loc] of slots)gl.enableVertexAttribArray(loc);
 // The material coordinates never move relative to their part.
 function attach(source,fixed){
  for(const [loc,d,offset,name] of slots){
   gl.bindBuffer(gl.ARRAY_BUFFER,name==='anchor'?fixed:source);
   gl.vertexAttribPointer(loc,d,gl.FLOAT,false,44,offset)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,source)
 }
 // WebGL origin [0,0] corresponds to the top left of the unflipped image.
 const atlas=gl.createTexture(),source=document.getElementById('surfaceMap');
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlas);
 gl.uniform1i(gl.getUniformLocation(program,'samples'),0);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([120,120,120,255]));
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const assign=()=>{
   if(!source.naturalWidth||gl.isContextLost())return;
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlas);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
   gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.uniform1f(gl.getUniformLocation(program,'mapped'),1);schedule()
 };
 if(source.complete&&source.naturalWidth)assign();else source.addEventListener('load',assign,{once:true});
 // Tileable leather, linen and boucle relief.
 const relief=gl.createTexture(),pattern=document.getElementById('detailMap');
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,relief);
 gl.uniform1i(gl.getUniformLocation(program,'detail'),2);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([140,140,140,255]));
 const emboss=()=>{
  if(!pattern?.naturalWidth||gl.isContextLost())return;
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,relief);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,pattern);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const sharp=gl.getExtension('EXT_texture_filter_anisotropic');
  if(sharp)gl.texParameterf(gl.TEXTURE_2D,sharp.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  gl.activeTexture(gl.TEXTURE0);schedule()
 };
 if(pattern?.complete)emboss();else pattern?.addEventListener('load',emboss,{once:true});
 gl.uniform1f(uni.locked,1);
 const size=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096?2048:1024,shadow=gl.createTexture(),fb=gl.createFramebuffer(),depth=gl.createRenderbuffer();
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shadow);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,shadow,0);
 gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
 gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
 const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);
 const map=gl.getUniformLocation(program,'shadowMap');
 gl.uniform1i(map,1);gl.uniform1f(uni.shadowed,+ok);gl.uniform1f(uni.texel,1/size);
 let last,rev,depthKey;
 return {canvas,hardware:true,draw(scene,u){
  if(!scene.ground){
   // The floor sits under the resting product, whatever the parts do afterwards.
   const v=scene.rest||scene.beforeOpen||scene.vertex;let low=9,lx=9,hx=-9,lz=9,hz=-9;
   for(let i=0;i<v.length;i+=11){
    const [x,y,z]=rx([v[i],v[i+1],v[i+2]],u.ang[2]);if(y<low)low=y;
    if(x<lx)lx=x;if(x>hx)hx=x;if(z<lz)lz=z;if(z>hz)hz=z
   }
   const span=Math.max(hx-lx,hz-lz)*.5,wx=span+1.9,wz=span+1.9,f=[];
   for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,-1],[1,1],[-1,1]])f.push(a*wx,low-.004,b*wz,0,1,0,0,0,wx,wz,0);
   scene.ground=new Float32Array(f)
  }
  const key0=u.k===7?[.52,.86,.95]:u.k===5?[-.66,.80,.74]:[-.62,.91,.86];
  gl.uniform3fv(uni.sun,norm(key0));gl.uniform1f(uni.kind,u.k);gl.disable(gl.BLEND);
  gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
  if(scene!==last){
   depthKey='';gl.bindBuffer(gl.ARRAY_BUFFER,plane);gl.bufferData(gl.ARRAY_BUFFER,scene.ground,gl.STATIC_DRAW);
   gl.bindBuffer(gl.ARRAY_BUFFER,rest);
   gl.bufferData(gl.ARRAY_BUFFER,scene.rest||scene.beforeOpen||scene.vertex,gl.STATIC_DRAW);
   gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
   gl.bufferData(gl.ARRAY_BUFFER,scene.vertex,gl.STATIC_DRAW);
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,scene.index,gl.STATIC_DRAW);last=scene;rev=scene.revision;
  }else if(rev!==scene.revision){
   gl.bufferSubData(gl.ARRAY_BUFFER,0,scene.vertex);rev=scene.revision;
  }
  attach(vertices,rest);
  const key=[rev,u.ext,...u.ang].join('/');
  if(ok&&depthKey!==key){
   gl.uniform3fv(uni.angles,u.ang);gl.uniform1f(uni.extend,u.ext);
   gl.uniform1f(uni.pass,1);gl.uniform1i(map,0);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
   gl.viewport(0,0,size,size);gl.clearColor(1,1,1,1);
   gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
   gl.drawElements(gl.TRIANGLES,scene.index.length,scene.index.BYTES_PER_ELEMENT===4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,0);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clearColor(0,0,0,0);
   gl.uniform1f(uni.pass,0);gl.uniform1i(map,1);depthKey=key
  }
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  gl.uniform3fv(uni.angles,u.ang);
  gl.uniform4f(uni.viewport,2*u.px/u.w,2*u.px/u.h,2*u.x/u.w-1,1-2*u.y/u.h);
  gl.uniform3fv(uni.body,u.body);gl.uniform3fv(uni.tone,u.tone);
  gl.uniform1f(uni.glow,u.glow);gl.uniform1f(uni.extend,u.ext);gl.enable(gl.BLEND);
  if(ok&&u.k!==7){
   gl.uniform1f(uni.pass,2);gl.uniform1f(uni.strength,[.62,.55,.60,.66,.62,.50,.62][u.k]);
   gl.depthMask(false);attach(plane,plane);gl.drawArrays(gl.TRIANGLES,0,6);
   gl.depthMask(true);attach(vertices,rest);gl.uniform1f(uni.pass,0)
  }
  gl.drawElements(gl.TRIANGLES,scene.index.length,scene.index.BYTES_PER_ELEMENT===4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,0);
 }};
}
function orbit(p,a){return rx(ry(rx(p,a[2]),a[0]),a[1])}
function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:true});
 let output,depth,screen;
 return {canvas,hardware:false,draw(scene,u){
  const w=canvas.width,h=canvas.height;
  if(!output||output.width!==w||output.height!==h){
   output=ctx.createImageData(w,h);depth=new Float32Array(w*h);
  }
  const colors=output.data,v=scene.vertex,faces=scene.index;
  if(!screen||screen.length<v.length)screen=new Float32Array(v.length);
  colors.fill(0);depth.fill(-1000);
  const a=u.ang,b=u.body,t=u.tone,G=u.glow,f=screen,px=u.px*w/u.w,py=u.px*h/u.h;
  const x0=u.x*w/u.w,y0=u.y*h/u.h;
  const [X,Y,Z]=[[1,0,0],[0,1,0],[0,0,1]].map(p=>orbit(p,a));
  const palette=[b,t,b.map((c,i)=>c*.32+[.61,.6,.58][i]),[.075,.075,.075],mul(t,.54),[.95,.739,.43],b,[.91+.18*G,.9+.11*G,.88-.18*G],[.13,.13,.135],[.13,.13,.135],mul(b,.29),b.map(c=>c*.75+.08),b,mul(b,.77),t,[1,.966,.88],[.565,.365,.212],t,b,t,[.93,.084,.035],b,mul(b,.743),[.058,.058,.06],b,t,[.61,.447,.292],[.802,.817,.843],[1,1,1]];
  const metals=[.56,.03,.94,.2,.08,.9,.06,0,.16,.16,.53,.75,.43,.31,.055,.081,.062,.1,0,.66,.022,.31,.37,.06,.051,0,.01,.87,0];
  for(let i=0,k=0;i<v.length;i+=11,k+=6){
   const x=v[i],y=v[i+1]+u.ext*v[i+10]*.395,z=v[i+2];
   const tx=X[0]*x+Y[0]*y+Z[0]*z,ty=X[1]*x+Y[1]*y+Z[1]*z,tz=X[2]*x+Y[2]*y+Z[2]*z;
   const inv=1/(1-tz/17); f[k]=x0+px*tx*inv;f[k+1]=y0-py*ty*inv;f[k+2]=tz*inv;
   const n=v[i+3],o=v[i+4],p=v[i+5],m=v[i+9],base=palette[m],metal=metals[m],ao=Math.min(1,1.12*Math.sqrt(v[i+8]));
   let nx=X[0]*n+Y[0]*o+Z[0]*p,ny=X[1]*n+Y[1]*o+Z[1]*p,nz=X[2]*n+Y[2]*o+Z[2]*p;
   if(nz*(17-tz)<nx*tx+ny*ty){nx=-nx;ny=-ny;nz=-nz}
   const F=Math.max(0,nz),L=-.397*nx+.80*ny+.45*nz,R=2*nz*ny,H=2*nz*nx;
   const key=Math.max(0,1-Math.abs(H+.628)*1.8)*Math.max(0,1-Math.abs(R-.532)*1.5);
   const white=Math.max(0,1-Math.abs(H-.685)*3.95)*Math.max(0,1-Math.abs(R-.48)*1.35);
   const rim=(1-F)*(1-F)*(1-F);
   let lit=(m===7?1:.62+.31*L+.137*Math.max(0,L)+.078*ny+([12,15,16,17,18,20,24,25].includes(m)?.105:0));
   if(m===16)lit+=.061*Math.sin((x*.89+z*.55)*42+Math.sin(6*y))+.024*Math.sin(x*221+Math.sin(y*5));
   if(m===13)lit+=.23*Math.cos(2*Math.atan2(y,x)+.88+u.ang[0]);
   if(m===27&&u.k===6)lit*=.66;
   if(m===17)lit-=.048*Math.sin(9*x+6*y+5*z);
   if(m===21)lit=.95+.09*L+.12*Math.cos(v[i+6]*276.46);
   const env=.771+.202*R-.319*Math.max(0,1-Math.abs(R+.136)*2.31)+.57*key+.65*white-.23*Math.max(0,1-Math.abs(H-.73)*3.88);
   const shine=(m===1||m===4||m===9||m===3||m===18||m===25?.025:m===21?.61:m===6?.36:m===24||m===16?.09:.235)*(key*key+white*white)+rim*.155;
   const light=lit*(1-metal)+env*metal, warm=u.k===1&&y<.15&&m!==7?G:0;
   for(let ch=0;ch<3;ch++){
    let c=base[ch]*light+shine;
    if(m===21){
     const a=sat((.425-y)*11,0,1)*sat((y+1.442)*5,0,1);
     c=c*(.44+.56*a)+(.88-.046*ch)*(.62-.46*a)+.17*rim;
    }
    if(warm)c+=warm*((ch===0?.56:ch===1?.34:.086)*(.5+.45*ny)-.22*c);
    f[k+3+ch]=255*ao*Math.min(1.01,c);
   }
  }
  // Perspective projection, interpolated vertex lighting and a per-pixel depth test.
  for(let j=0;j<faces.length;j+=3){
   if(v[faces[j]*11+9]===28)continue;
   const A=faces[j]*6,B=faces[j+1]*6,D=faces[j+2]*6;
   const ax=f[A],ay=f[A+1],bx=f[B],by=f[B+1],dx=f[D],dy=f[D+1];
   const left=Math.max(0,Math.ceil(Math.min(ax,bx,dx))),right=Math.min(w-1,Math.floor(Math.max(ax,bx,dx)));
   const top=Math.max(0,Math.ceil(Math.min(ay,by,dy))),bottom=Math.min(h-1,Math.floor(Math.max(ay,by,dy)));
   if(left>right||top>bottom)continue;
   const den=(by-dy)*(ax-dx)+(dx-bx)*(ay-dy);if(Math.abs(den)<1e-7)continue;
   const da=(by-dy)/den,db=(dy-ay)/den,ea=(dx-bx)/den,eb=(ax-dx)/den;
   for(let y=top;y<=bottom;y++){
    let a=da*(left-dx)+ea*(y-dy),b=db*(left-dx)+eb*(y-dy),ix=y*w+left;
    for(let x=left;x<=right;x++,ix++,a+=da,b+=db){
     const c=1-a-b;if(a<-.00001||b<-.00001||c<-.00001)continue;
     const z=f[A+2]*a+f[B+2]*b+f[D+2]*c;if(z<=depth[ix])continue;
     depth[ix]=z;
     const off=ix*4,grain=(((ix^ix>>>11)*16807&255)-127)*([1,18,14,25].includes(v[faces[j]*11+9])?.075:.015);
     colors[off]=a*f[A+3]+b*f[B+3]+c*f[D+3]+grain;
     colors[off+1]=a*f[A+4]+b*f[B+4]+c*f[D+4]+grain;
     colors[off+2]=a*f[A+5]+b*f[B+5]+c*f[D+5]+grain;
     colors[off+3]=255;
    }
   }
  }
  ctx.putImageData(output,0,0);
 }};
}
