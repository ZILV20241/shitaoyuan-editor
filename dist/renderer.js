// Ground coordinates are metres. +x east, +z south, y up.
function makeRenderer(canvas){
 const T=window.T, PI=Math.PI, shapes=FLOOR.shapes;
 let gl,scene,cam,solids=[],fallback,shadow,texture;
 try{
   gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
 }catch(err){ console.info('使用兼容绘制'); }
 const local=document.createElement('canvas');local.width=4096;local.height=1536;
 const ctx=local.getContext('2d');
 const shade=(x,z,w,d,r,a,b)=>{ctx.save();ctx.translate(x,z);ctx.rotate(r);ctx.shadowColor='rgba(36,29,19,'+a+')';ctx.shadowBlur=b*40;ctx.shadowOffsetX=1;ctx.shadowOffsetY=4;ctx.fillStyle='rgba(61,50,34,.18)';ctx.fillRect(-w/2,-d/2,w,d);ctx.restore()};
 function footprint(c,s){c.beginPath(); for(let j=3;j<s.length;j+=2)c.lineTo(s[j],s[j+1]);c.closePath()}
 function shadows(items){
   ctx.setTransform(40,0,0,40,2048,768);ctx.clearRect(-51.2,-19.2,102.4,38.4);
   for(let s of shapes)if(s[1]===0&&s[2]>.28){ctx.save();ctx.fillStyle='#2720174d';ctx.shadowColor='#41341e99';ctx.shadowBlur=16;ctx.shadowOffsetY=5;footprint(ctx,s);ctx.fill();ctx.restore()}
   for(let o of items){
    let a=o.r*PI/180;
    if(o.t==='desk'){shade(o.x,o.z,o.w*.97,o.d*.95,a,.61,.25);shade(o.x-Math.sin(a)*(o.d/2+.31),o.z+Math.cos(a)*(o.d/2+.31),.47,.45,a,.62,.21)}
    else shade(o.x,o.z,o.w*.97,o.d*.95,a,.52,.26)
   }
   if(texture)texture.needsUpdate=true
 }
 if(gl){
  scene=new T.Scene();cam=new T.OrthographicCamera(-1,1,1,-1,.1,600);
  scene.add(new T.HemisphereLight(0xfffcf7,0xd6cec5,1.86));
  const sun=new T.DirectionalLight(0xfff9ee,1.75);sun.position.set(-22,46,18);scene.add(sun);
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  let vert=[],colors=[];
  for(let s of shapes){
    let [hex,h,depth]=s,c=new T.Color('#'+hex),v=[];
    for(let j=3;j<s.length;j+=2)v.push([s[j],h,s[j+1]]);
    let t=v.map(([x,y,z])=>[x,y+depth,z]);
    function tri(a,b,d){vert.push(...a,...b,...d);for(let k=0;k<3;k++)colors.push(c.r,c.g,c.b)}
    for(let j=1;j<t.length-1;j++)tri(t[0],t[j+1],t[j]);
    for(let j=0;j<v.length;j++){let k=(j+1)%v.length;tri(v[j],t[j],t[k]);tri(v[j],t[k],v[k])}
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vert,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  scene.add(new T.Mesh(g,material));
  texture=new T.CanvasTexture(local);
  let sh=new T.Mesh(new T.PlaneGeometry(102.4,38.4),new T.MeshBasicMaterial({transparent:true,map:texture,depthWrite:false}));
  sh.rotation.x=-PI/2;sh.position.y=.017;scene.add(sh);
  let mat=new T.MeshLambertMaterial();
  for(const geo of [new T.BoxGeometry(1,1,1),new T.CylinderGeometry(.5,.42,1,12),new T.SphereGeometry(.5,8,6)]){
    let mesh=new T.InstancedMesh(geo,mat,24000);mesh.frustumCulled=false;mesh.count=0;solids.push(mesh);scene.add(mesh)
  }
 }else{
  fallback=canvas.getContext('2d')
 }
 let dummy=new T.Object3D(),color=new T.Color();
 function update(items,selection,moving){
  if(!moving)shadows(items);
  if(!gl)return;
  for(let m of solids)m.count=0;
  for(let o of items){
   let a=o.r*PI/180,c=Math.cos(a),s=Math.sin(a),w=o.w,d=o.d,h=o.h;
   function part(x,y,z,W,H,D,col,kind=0,turn=0,tilt=0){
    let mesh=solids[kind];
    dummy.position.set(o.x+x*c-z*s,y,o.z+x*s+z*c);dummy.scale.set(W,H,D);dummy.rotation.set(0,-a-turn,tilt,'YXZ');dummy.updateMatrix();
    mesh.setMatrixAt(mesh.count,dummy.matrix);mesh.setColorAt(mesh.count++,color.set(col))
   }
   let sel=selection.has(o.id),accent=sel?'#27ae8c':o.status==='故障'?'#d75a45':o.status==='已分配'?'#287e70':o.status==='预留'?'#6887ad':'#6e8177';
   if(o.t==='desk'){
    const steel='#465250',dark='#243333',sz=Math.min(1,w/.86),b=d/2+.31;
    for(let x of [-w*.42,w*.42])part(x,h/2,0,.047,h-.03,d*.81,steel);
    part(0,h-.045,0,w-.009,.09,d-.008,sel?'#7fe1c3':o.kind==='管理位'?'#b97e4d':'#e1bd91');
    part(0,h-.15,-d*.41,w-.05,.18,.045,'#b19372');
    part(0,h+.135,-d/2+.014,w-.012,.32,.025,accent);
    part(0,h+.045,-d*.18,.19,.045,.13,steel);
    part(0,h+.18,-d*.18,.035,.28,.035,dark);
    part(0,h+.33,-d*.18,.51*sz,.30,.056,dark);
    part(0,h+.33,-d*.18+.031,.475*sz,.263,.009,'#527178');
    part(0,h+.02,d*.21,.38*sz,.031,.125,dark);
    part(.29*sz,h+.02,d*.21,.065,.04,.1,steel,2);
    part(0,.24,b,.064,.45,.064,steel,1);
    part(0,.455,b,.45,.115,.427,'#394847',1);
    part(0,.702,b+.196,.45,.478,.076,'#273836');
    part(0,.76,b+.234,.315,.29,.016,'#3e504d');
    for(let k of [-1,1]){part(.225*k,.57,b,.034,.197,.17,dark);part(.225*k,.684,b,.053,.046,.227,steel)}
    for(let j=0;j<3;j++)part(0,.079,b,.478,.044,.041,steel,0,j*PI/3);
    if(o.status!=='空闲'||sel)part(0,h+.31,-d/2+.014,w-.01,.048,.068,accent)
   }else if(o.t==='plant'){
     part(0,h*.19,0,w*.54,h*.38,d*.54,'#f4ecde',1);
     part(0,h*.39,0,w*.48,.03,d*.48,'#514233',1);
     for(let j=0;j<13;j++){
      let u=j*2.4,r=.27*(1-j/16);
      part(w*r*Math.cos(u),h*(.54+.023*j),d*r*Math.sin(u),w*.245,h*.43,d*.214,['#427250','#6d914d','#87a865','#3e7041'][j%4],2,u,-.96+.06*j)
     }
   }else{part(0,h/2,0,w,h,d,o.t==='wall'?'#ded8c8':'#66716b');part(0,h,0,w+.005,.04,d+.005,sel?'#15a285':'#36443f')}
  }
  for(let m of solids){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
 let lastW=0,lastH=0;
 function draw(v,items,sel,project){
   let {W,H,scale,a,e,x,z,ratio}=v;
   if(gl){
    if(W*ratio!==lastW||H*ratio!==lastH){gl.setPixelRatio(ratio);gl.setSize(W,H,false); lastW=W*ratio;lastH=H*ratio}
    let w=W/scale/2,h=H/scale/2;
    Object.assign(cam,{left:-w,right:w,top:h,bottom:-h});
    cam.position.set(x+200*Math.sin(a)*Math.cos(e),200*Math.sin(e),z+200*Math.cos(a)*Math.cos(e));
    cam.up.set(-Math.sin(a)*Math.sin(e),Math.cos(e),-Math.cos(a)*Math.sin(e));cam.lookAt(x,0,z);cam.updateProjectionMatrix();
    gl.render(scene,cam);return
   }
   // Orthographic software path for machines without hardware acceleration.
   let g=fallback;
   if(canvas.width!==Math.round(W*ratio)||canvas.height!==Math.round(H*ratio)){canvas.width=W*ratio;canvas.height=H*ratio}
   g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,W,H);
   let ca=Math.cos(a),sa=Math.sin(a),se=Math.sin(e),ce=Math.cos(e),q=project(0,0);
   const all=[],floor=[];
   function add(col,y,h,pts,base=false){
    let min=Infinity,max=-Infinity,l=Infinity,r=-Infinity;
    for(let j=0;j<pts.length;j+=2){let x=pts[j],z=pts[j+1],f=x*sa+z*ca,u=x*ca-z*sa;min=Math.min(min,f);max=Math.max(max,f);l=Math.min(l,u);r=Math.max(r,u)}
    if(q.x+r*scale<0||q.x+l*scale>W||q.y+(min*se-(h+y)*ce)*scale>H||q.y+(max*se-y*ce)*scale<0)return;
    (base?floor:all).push([col,y,h,pts,(min+max)/2+(y+h)*.18])
   }
   for(let s of shapes)add('#'+s[0],s[1],s[2],s.slice(3),s[1]<.014&&s[1]+s[2]<.02);
   for(let o of items){
    let b=o.r*PI/180,c=Math.cos(b),s=Math.sin(b),d=o.d,w=o.w,h=o.h;
    let u=project(o.x,o.z),delta=scale*(w+d+h+2);if(u.x<-delta||u.x>W+delta||u.y<-delta||u.y>H+delta)continue;
    function box(x,z,W,D,y,h,col){let pts=[];for(let [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){let X=x+W*i/2,Z=z+D*j/2;pts.push(o.x+c*X-s*Z,o.z+s*X+c*Z)}add(col,y,h,pts)}
    function ellipse(x,z,W,D,y,h,col,angle=0){
     let pts=[];for(let i=0;i<12;i++){let a=i*PI/6,l=W*.5*Math.cos(a),u=D*.5*Math.sin(a),X=x+l*Math.cos(angle)-u*Math.sin(angle),Z=z+l*Math.sin(angle)+u*Math.cos(angle);pts.push(o.x+c*X-s*Z,o.z+s*X+c*Z)}add(col,y,h,pts)
    }
    if(o.t==='desk'){
     let m=sel.has(o.id)?'#63d7ae':o.status==='故障'?'#dc6d50':o.status==='已分配'?'#4cae99':o.status==='预留'?'#889cbf':o.kind==='管理位'?'#b67949':'#dfbc93';
     for(let i of [-1,1])box(i*w*.413,0,.05,d*.8,.01,h-.1,'#515d58')
     box(0,0,w-.014,d-.008,h-.09,.09,m);box(0,-d*.43,w-.02,.042,h,.26,'#586c65');box(0,-d*.12,Math.min(w*.65,.52),.066,h+.15,.28,'#273837');
     box(0,d*.25,Math.min(w*.54,.37),.1,h+.01,.025,'#354644');if(scale>30){
      const z=d/2+.31;
      ellipse(0,z,.12,.12,.04,.37,'#495352');
      ellipse(0,z,.46,.42,.39,.1,'#475453');ellipse(0,z+.19,.45,.105,.46,.47,'#273936');
      for(let k of [-1,1])box(k*.218,z,.035,.23,.45,.21,'#2a3838');
      ellipse(.289*w,d*.23,.066,.094,h+.01,.035,'#354342');box(0,-d*.12,.06,.045,h,.18,'#354342');
     }else{box(0,d/2+.3,.42,.41,.27,.2,'#475858');box(0,d/2+.49,.43,.085,.42,.51,'#253737')}
    }else if(o.t==='plant'){ellipse(0,0,w*.56,d*.56,0,h*.43,'#ede3d3');for(let k=0;k<15;k++)ellipse((.29-.013*k)*w*Math.cos(k*2.4),(.29-.013*k)*d*Math.sin(k*2.4),w*.48,d*.192,h*(.46+k*.032),h*.035,['#52743b','#789758','#345f42','#6a924d'][k%4],k*2.4)}
    else box(0,0,w,d,0,h,'#63746c')
   }
   function polygon(pts,color){g.fillStyle=color;g.beginPath();for(let v of pts)g.lineTo(v.x,v.y);g.closePath();g.fill()}
   function solid([col,y,h,pts]){
    let top=[],bottom=[];for(let j=0;j<pts.length;j+=2){let p=project(pts[j],pts[j+1],y+h);top.push(p);bottom.push({x:p.x,y:p.y+h*scale*ce})}
    if(ce>.01&&h>.035){for(let i=0;i<top.length;i++){let k=(i+1)%top.length,p=top[i],t=top[k];if(t.x>=p.x)continue;let face=[p,t,bottom[k],bottom[i]];polygon(face,col);polygon(face,t.y<p.y?'#19292052':'#19292030')}}
    polygon(top,col);
   }
   floor.forEach(solid);
   g.save();g.transform(scale*ca,scale*sa*se,-scale*sa,scale*ca*se,q.x,q.y);g.drawImage(local,-51.2,-19.2,102.4,38.4);g.restore();
   all.sort((a,b)=>a[4]-b[4]).forEach(solid)
 }
 return {update,draw,webgl:!!gl}
}
