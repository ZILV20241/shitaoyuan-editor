(()=>{
'use strict';
const $=s=>document.querySelector(s),el=id=>document.getElementById(id);
const icons={
 cube:'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10',
 flat:'M3 3h18v18H3ZM3 13h6m3-10v10h5m-5 4v4',
 undo:'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-4',
 redo:'M16 4l5 5-5 5m5-5H10a6 6 0 0 0 0 12h4',
 folder:'M2 6a2 2 0 0 1 2-2h6l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 11h20',
 save:'M4 3h13l4 4v14H3V3Zm3 0v7h9V3M8 21v-7h8v7',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',list:'M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M8 8h8v8H8Z',
 tag:'M3 3h9l10 10-9 9L3 12ZM8 8h.5',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2.3Q12 12.5 12 14m0 3v.2',
 choose:'M4 3l16 10-7 1-4 7Z',hand:'M6 12V6a1.6 1.6 0 1 1 3.2 0v5-7a1.6 1.6 0 1 1 3.2 0v7-6a1.6 1.6 0 1 1 3.2 0v7-4a1.6 1.6 0 1 1 3.2 0v6q0 8-7 8-4 0-6-4l-3-5q0-3 3-1l2 2',
 desk:'M2 13h20M4 13v8m16-8v8M6 4h12v7H6ZM12 11v2m4 3h4',
 group:'M3 6h18v12H3ZM3 12h18M9 6v12m6 0V6M5 3h2m4 0h2m4 0h2M5 21h2m4 0h2m4 0h2',
 wall:'M2 4h20v16H2ZM2 9h20M2 15h20M8 4v5m8 0V4m-4 5v6m-4 0v5m8 0v-5',
 pillar:'M6 5 12 2l6 3-6 3ZM6 5v14l6 3 6-3V5m-6 3v14',plant:'M12 16Q2 16 3 6q9 0 9 10Zm0-3q-1-10 9-11 1 9-9 11ZM7 16h10l-1 6H8Z',
 ruler:'M2 16 16 2l6 6L8 22ZM6 12l3 3m1-7 3 3m1-7 3 3',close:'M6 6l12 12M6 18 18 6',rotate:'M20 10a8 8 0 1 0-1 7m1-13v6h-6',copy:'M8 8h13v13H8ZM4 16H3V3h13v1',del:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',pic:'M3 4h18v16H3ZM3 18l6-6 4 4 4-6 4 6M8 8h.5'
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(b=>{b.innerHTML=icon(b.dataset.i)+b.innerHTML;if(b.title)b.setAttribute('aria-label',b.title)});
function btn(txt,k,cl=''){return '<button class="'+cl+'">'+(k?icon(k):'')+txt+'</button>'}
function add(box,txt,k,fn){let b=document.createElement('button');b.innerHTML=(k?icon(k):'')+txt;b.onclick=fn;box.append(b);return b}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P=Math.PI,rad=a=>a*P/180,clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),round=x=>Math.round(x*10000)/10000,snap=x=>Math.round(x*20)/20;
const px=x=>(x-791)/14.15,pz=z=>(z-395)/14.15;
const areas=[
 ['A1',110,192,371,329],['A2',110,329,257,420],['B',110,420,415,560],
 ['C1',500,181,616,329],['C2',616,212,733,329],['C3',733,212,850,329],['C4',850,212,967,329],['C5',967,181,1082,329],
 ['D1',499,353,675,444],['D2',675,353,850,454],['D3',850,353,1084,444],['E',1211,192,1473,318],
 ['F1',1323,318,1473,421],['F2',1323,421,1473,509],['F3',1323,509,1473,609],['F4',1167,440,1293,609]
].map(([id,x,z,X,Z])=>({id,l:px(x),t:pz(z),r:px(X),b:pz(Z),x:px((x+X)/2),z:pz((z+Z)/2)}));
const wings=[['全层',110,181,1473,609],['西翼',110,181,500,560],['中段',499,181,1084,454],['东翼',1082,181,1473,609]].map(([id,x,z,X,Z])=>({id,l:px(x),t:pz(z),r:px(X),b:pz(Z),x:px((x+X)/2),z:pz((z+Z)/2)}));
const area=o=>areas.find(q=>o.x>=q.l&&o.x<q.r&&o.z>=q.t&&o.z<q.b)?.id||'公共区';
const names={desk:'工位',pillar:'立柱',plant:'绿植',wall:'隔墙'},statuses=['空闲','已分配','预留','故障'],colors=['#b88955','#217e6a','#6485a8','#d45e42'],key='taoyuan-editor-65-v1';
let seq=0;
function make(t,x,z,r=0){
 let [w,d,h]={desk:[1,.5,.75],plant:[.92,.92,1.08],wall:[2,.14,1.4],pillar:[.6,.6,1.5]}[t];
 return {id:'o'+(++seq),t,x,z,r,w,d,h,code:'',name:'',team:'',num:'',note:'',status:'空闲',kind:'普通位'}
}
function original(){
 let counts={};
 return [...FLOOR.desks.map(([x,z,r])=>{let o=make('desk',x,z,r),a=area(o);counts[a]=(counts[a]||0)+1;o.code=a+'-'+String(counts[a]).padStart(3,'0');return o}),
 ...FLOOR.plants.map(([x,z,k])=>{let o=make('plant',x,z);o.w=o.d=.86*k;o.h=1.16*k;return o})]
}
function parse(s){
 let data=JSON.parse(s);if(data.project!=='世外桃源广场'||!Array.isArray(data.items)||data.items.length>900)throw Error();
 let ids=new Set(),codes=new Set();
 for(let o of data.items){
  if(!Object.keys(names).includes(o.t)||typeof o.id!=='string'||!/^o\d+$/.test(o.id)||ids.has(o.id)||!statuses.includes(o.status)||!['普通位','管理位'].includes(o.kind))throw Error();
  if(['name','team','code','note','num'].some(k=>typeof o[k]!=='string'||o[k].length>200))throw Error();
  if(['x','z','r','w','d','h'].some(k=>!Number.isFinite(o[k]))||Math.abs(o.x)>80||Math.abs(o.z)>60||Math.abs(o.r)>360||Math.min(o.w,o.d,o.h)<=0||Math.max(o.w,o.d,o.h)>100)throw Error();
  if(o.t==='desk'){if(!o.code.trim()||codes.has(o.code))throw Error();codes.add(o.code)}
  ids.add(o.id);if(o.id.length>12)throw Error();seq=Math.max(seq,Number(o.id.slice(1)))
 }return data.items
}
let items=original(),memory=false,error=false;
try{let s=localStorage.getItem(key);if(s){items=parse(s);memory=true}}catch{error=true}
let picked=new Set(),stack=[],redo=[],mode='choose',orient=0,floor=0,labels=true,flat=false,hover=null,ghost=null,drag=null,measure=null,marks=[],space=false,groupN=3,rows=2;
const cv=el('overlay'),g=cv.getContext('2d'),renderer=makeRenderer(el('gl')),aside=$('aside'),tip=el('tip'),results=el('results'),menu=el('menu'),zones=el('zones'),search=el('search');
const v={x:0,z:0,a:-.30,e:.94,scale:12,W:0,H:0,ratio:1},sel=()=>items.filter(o=>picked.has(o.id)),desks=()=>items.filter(o=>o.t==='desk');
const projected=(x,z,y=0)=>({x:v.W/2+((x-v.x)*Math.cos(v.a)-(z-v.z)*Math.sin(v.a))*v.scale,y:v.H/2+(((x-v.x)*Math.sin(v.a)+(z-v.z)*Math.cos(v.a))*Math.sin(v.e)-y*Math.cos(v.e))*v.scale});
function ground(x,y,h=0){
 let u=(x-v.W/2)/v.scale,b=((y-v.H/2)/v.scale+h*Math.cos(v.e))/Math.sin(v.e);
 return {x:v.x+Math.cos(v.a)*u+Math.sin(v.a)*b,z:v.z-Math.sin(v.a)*u+Math.cos(v.a)*b}
}
let frame=0,dirty=true;
function draw(change=false){dirty||=change;if(!frame)frame=requestAnimationFrame(render)}
function render(){
 frame=0;if(dirty){renderer.update(items,picked,!!drag?.moved);dirty=false}
 renderer.draw(v,items,picked,projected);paint();
 el('compass').querySelector('svg').style.transform='rotate('+v.a+'rad)';
 el('scale').textContent=(Math.round(v.scale/v.base*100))+'%　·　示意尺寸';
}
function resize(){
 v.W=cv.clientWidth;v.H=cv.clientHeight;v.ratio=Math.min(2,Math.max(1.5,devicePixelRatio));cv.width=v.W*v.ratio;cv.height=v.H*v.ratio;g.setTransform(v.ratio,0,0,v.ratio,0,0);fit(floor)
}
function fit(n=0){
 floor=n;let q=typeof n==='number'?wings[n]:n;
 let w=q.r-q.l,d=q.b-q.t,ca=Math.abs(Math.cos(v.a)),sa=Math.abs(Math.sin(v.a));
 let docked=matchMedia('(min-width:1100px)').matches,pad=v.W<680?32:docked?52:118,free=Math.max(v.H*.5,v.H-(v.W<680?240:docked?86:198));
 v.scale=Math.min((v.W-pad)/(w*ca+d*sa),free/((w*sa+d*ca)*Math.sin(v.e)+2));
 if(n===0)v.base=v.scale;
 v.x=q.x;v.z=q.z;
 if(v.W>700&&n===0){v.x+=1.6;v.z+=.2}
 if(v.W<=680)v.z-=.5;
 if(n===0&&v.W<680){v.z-=10/v.scale}
 [...el('quick').children].forEach((b,i)=>b.classList.toggle('active',i===n));draw()
}
function focus(o){
 v.scale=Math.max(v.scale,Math.min(115,v.W/8,v.H/5));v.x=o.x;v.z=o.z;
 if(v.W>680){let a=ground(v.W/2+145,v.H/2);v.x=a.x;v.z=a.z}draw()
}
function zoom(k,x=v.W/2,y=v.H/2){let a=ground(x,y);v.scale=clamp(v.scale*k,Math.min(2,v.base),320);let b=ground(x,y);v.x+=a.x-b.x;v.z+=a.z;draw()}
function setView(isFlat){
 flat=isFlat;v.a=flat?0:-.30;v.e=flat?P/2:.94;
 el('flat').classList.toggle('active',flat);el('three').classList.toggle('active',!flat);
 if(v.scale<=v.base*1.2)fit(0);else draw()
}
function tell(msg){let n=el('notice');n.textContent=msg;n.hidden=false;clearTimeout(tell.id);tell.id=setTimeout(()=>n.hidden=true,2700)}
function updateStats(){
 let list=desks();el('total').textContent=list.length;
 el('legend').innerHTML=statuses.map((s,i)=>'<span style="--color:'+colors[i]+'">'+s+'<b>'+list.filter(o=>o.status===s).length+'</b></span>').join('');
 el('undo').disabled=!stack.length;el('redo').disabled=!redo.length;
}
function json(){return JSON.stringify({project:'世外桃源广场',version:1,items})}
function save(){
 try{localStorage.setItem(key,json());el('sync').textContent='已保存到本机 '+new Date().toTimeString().slice(0,5);return true}
 catch{el('sync').textContent='请导出方案备份';tell('本机存储不可用，请用「文件」导出方案');return false}
}
const state=()=>JSON.stringify(items);
function commit(before){
 if(before!==state()){stack.push(before);if(stack.length>70)stack.shift();redo=[];save()}
 hover=null;ghost=null;updateStats();panel();draw(true)
}
function mutate(fn){let before=state();fn();commit(before)}
function history(back){el('notice').hidden=true;
 let from=back?stack:redo,to=back?redo:stack;if(!from.length)return;
 to.push(state());items=JSON.parse(from.pop());picked.clear();tool('choose');save();updateStats();draw(true)
}
function path(points,stroke,fill,w=1.6){g.beginPath();points.forEach(p=>g.lineTo(p.x,p.y));if(fill)g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function rect(o,h=0,margin=0){
 let c=Math.cos(rad(o.r)),s=Math.sin(rad(o.r));return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{let x=i*(o.w/2+margin),z=j*(o.d/2+margin);return projected(o.x+c*x-s*z,o.z+s*x+c*z,h)})
}
function chip(x,y,txt,bg='#fffffff5',fg='#1c473e',sz=13){
 g.font='600 '+sz+'px "Microsoft YaHei",sans-serif';let w=g.measureText(txt).width+18,h=sz+12;
 g.shadowColor='#20322920';g.shadowBlur=6;g.shadowOffsetY=2;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,6);g.fillStyle=bg;g.fill();g.shadowBlur=0;g.shadowOffsetY=0;
 g.fillStyle=fg;g.textBaseline='middle';g.textAlign='center';g.fillText(txt,x,y+.6);return w
}
function paint(){
 g.clearRect(0,0,v.W,v.H);marks=[];
 let ds=desks(),counts={},used=[];for(let o of ds){let k=area(o);counts[k]=(counts[k]||0)+1}
 if(labels&&mode==='choose'&&!drag&&!picked.size&&v.scale<42&&v.W>640){
  let wide=v.scale>=20;
  let anchors=wide?areas.map(q=>[q.id,q.x,q.t+.5,counts[q.id]||0]):
   [['A',213,195],['B',240,559],['C',790,212],['D',780,453],['E',1340,192],['F',1335,608]].map(([id,x,z])=>[id,px(x),pz(z),ds.filter(o=>area(o)[0]===id).length]);
  for(let [id,x,z,n] of anchors){
   let p=projected(x,z,1),side='BDF'.includes(id[0])?1:-1,Y=p.y+side*(wide?26:39);
   if(p.x<40||p.x>v.W-45||Y<14||Y>v.H-50)continue;
   path([p,{x:p.x,y:Y}],'#758981',null,1);
   g.beginPath();g.arc(p.x,p.y,3,0,2*P);g.fillStyle='#176552';g.fill();
   let label=wide?id+' · '+n: id+' 区  '+n+'席';
   let w=chip(p.x,Y,label);marks.push({id,x:p.x,y:Y,w})
  }
 }
 for(let o of ds){
  let p=projected(o.x,o.z,o.h+.045);
  if(p.x<-60||p.x>v.W+60||p.y<-20||p.y>v.H+20)continue;
  if(o.status!=='空闲'){let c=colors[statuses.indexOf(o.status)];path(rect(o,o.h+.04),c,c+'94',1.5)}
  if(labels&&v.scale>60&&o!==hover&&!picked.has(o.id)&&mode==='choose'&&!drag){
    let a=rad(o.r),off=o.d/2+.28,at=projected(o.x-Math.sin(a)*off,o.z+Math.cos(a)*off,.71);
    let text=(o.name||o.code).slice(0,7);
    g.font='600 12px "Microsoft YaHei",sans-serif';let width=g.measureText(text).width+20;
    if(!used.some(b=>Math.abs(at.x-b.x)<(width+b.width)/2&&Math.abs(at.y-b.y)<26)){
     chip(at.x,at.y,text,'#ffffffee','#324941',12);used.push({...at,width})
    }
  }
 }
 for(let o of items)if(picked.has(o.id)||hover===o){
  path(rect(o,o.h+.02,.028),'#007a61','#24cf933e',2.3);
  if(picked.size<=1){let p=projected(o.x,o.z,o.h+.25);chip(p.x,p.y-22,o.code||names[o.t],'#104c40','white')}
 }
 if(ghost)for(let o of ghost)path(rect(o,o.t==='wall'?0:o.h),o.bad?'#c64d35':'#0a8562',o.bad?'#ed645552':'#159b6c55');
 if(measure)measurement()
}
function measurement(){
 let {a,b}=measure,A=projected(a.x,a.z),B=projected(b.x,b.z),C=projected(b.x,a.z);
 let dx=Math.abs(b.x-a.x),dz=Math.abs(b.z-a.z);
 function dim(p,q,d,c,txt){
  if(d<.001)return;
  path([p,q],c,null,2.6);for(let k of [p,q]){g.fillStyle=c;g.fillRect(k.x-4,k.y-4,8,8)}
  chip((p.x+q.x)/2,(p.y+q.y)/2,txt+' '+Math.round(d*1000)+' mm',c,'#fff')
 }
 if(dx>.1&&dz>.1){g.setLineDash([5,4]);path([A,B],'#30433e',null,1);g.setLineDash([]);chip((A.x+B.x)/2,(A.y+B.y)/2-16,'直线 '+Math.round(Math.hypot(dx,dz)*1000)+' mm')}
 dim(A,C,dx,'#c53b30','东西');dim(C,B,dz,'#118153','南北')
}

function field(k,title,val,choices,wide=false){
 let str='<label class="'+(wide?'wide':'')+'">'+title;
 if(Array.isArray(choices))str+='<select data-key="'+k+'">'+choices.map(c=>'<option '+(val===c?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select>';
 else str+='<input data-key="'+k+'" '+(choices==='number'?'type="number" step="1"':'maxlength="48"')+' value="'+esc(val)+'">';
 return str+'</label>'
}
function select(set){picked=new Set(set);hover=null;panel();draw(true)}
function dismiss(){select([])}
function valid(o){
 let x=o.x*14.15+791,z=o.z*14.15+395;
 return [[110,192,415,560],[368,181,622,440],[622,212,960,440],[960,181,1214,440],[1167,192,1473,609],[630,440,953,454]].some(([l,t,r,b])=>x>=l&&x<=r&&z>=t&&z<=b)
}
function overlap(a,b){
 if(Math.abs(a.x-b.x)>(a.w+a.d+b.w+b.d)/2||Math.abs(a.z-b.z)>(a.w+a.d+b.w+b.d)/2)return false;
 let A=rad(a.r),B=rad(b.r);
 for(let k of [A,B,A+P/2,B+P/2]){
  let span=(o,t)=>Math.abs(Math.cos(t-k))*o.w+Math.abs(Math.sin(t-k))*o.d;
  if(Math.abs((a.x-b.x)*Math.cos(k)+(a.z-b.z)*Math.sin(k))*2>=span(a,A)+span(b,B)-.008)return false
 }return true
}
function collision(arr){
 return arr.some((o,i)=>!valid(o)||items.some(b=>!arr.includes(b)&&overlap(o,b))||arr.slice(0,i).some(b=>overlap(o,b)))
}
function checkSelection(){if(collision(sel()))tell('请检查位置，可能超出楼层或与其他物件重叠')}
function panel(){
 let arr=sel();aside.hidden=!arr.length;el('view').hidden=!!arr.length;document.body.classList.toggle('editing',arr.length>0);
 if(!arr.length)return;
 let o=arr[0],one=arr.length===1,desk=o.t==='desk',D=arr.every(o=>o.t==='desk');
 let title=one?(desk?o.code:names[o.t]):'已选 '+arr.length+' 项';
 let top='<div class="row"><h2>'+esc(title)+'</h2>'+btn('','close','close')+'</div>';
 let body='<div class="sub">'+(one?area(o)+'　·　位置与尺寸单位 mm':'可整体拖动、旋转或删除')+'</div><div class="fields">';
 if(one&&desk)body+=field('code','工位编号',o.code)+field('kind','工位类型',o.kind,['普通位','管理位'])+field('name','姓名',o.name)+field('num','工号',o.num);
 if(D)body+=field('team','部门 / 项目',one?o.team:'')+field('status','使用状态',one?o.status:'保持原状',one?statuses:['保持原状',...statuses]);
 if(one&&desk)body+=field('note','备注',o.note,null,true);
 if(one||D){
  for(let [k,label] of [['w','宽度'],['d','进深'],['h','高度'],['r','旋转角度 °'],['x','中心 X · 东向'],['z','中心 Y · 南向']]){
   if(!one&&['x','z','r'].includes(k))continue;
   body+=field(k,label,k==='r'?Math.round(o.r):Math.round((o[k]-(k==='x'?px(110):k==='z'?pz(181):0))*1000),'number')
  }
 }
 body+='</div>';
 let footer=(one&&desk?'<div class="row extra">'+btn('选中整组','group','bank')+btn('选中本区','grid','zone')+'</div>':'')+'<div class="row">'+btn('旋转','rotate','rotate')+btn('复制','copy','copy')+btn('删除','del','danger')+'</div><hr><div class="row">'+btn('定位','fit','locate')+btn('完成',null,'primary done')+'</div>';
 aside.innerHTML=top+'<div class="panel-body scroll">'+body+'</div><div class="panel-footer">'+footer+'</div>';
 aside.querySelector('.close').onclick=aside.querySelector('.done').onclick=dismiss;
 aside.querySelector('.rotate').onclick=rotate;aside.querySelector('.copy').onclick=copy;aside.querySelector('.danger').onclick=remove;
 aside.querySelector('.locate').onclick=()=>focus(o);
 if(one&&desk){
  aside.querySelector('.zone').onclick=()=>select(desks().filter(b=>area(b)===area(o)).map(b=>b.id));
  aside.querySelector('.bank').onclick=()=>{
   let group=new Set([o]),all=desks();
   for(let a of group)for(let b of all){
    if(!group.has(b)&&area(a)===area(b)&&Math.abs(Math.sin(rad(a.r-b.r)))<.01&&overlap({...a,w:a.w+.06,d:a.d+.06},b))group.add(b)
   }
   if(group.size===1)tell('未找到相连的同向或对向工位，可按 Shift 加选');
   else select([...group].map(b=>b.id))
  }
 }
 aside.querySelectorAll('[data-key]').forEach(input=>{
  input.onchange=()=>{
   let k=input.dataset.key,val=input.value.trim();
   if(k==='code'&&(!val||items.some(x=>x!==o&&x.code===val))){tell('请填写唯一的工位编号');panel();return}
   if(val==='保持原状'&&k==='status')return;
   if(input.type==='number'){
    if(val===''||!Number.isFinite(+val)){panel();return}
    val=k==='r'?((+val%360)+360)%360:+val/1000;
    if(k==='x'||k==='z')val=round(val+(k==='x'?px(110):pz(181)));
    if(['w','d','h'].includes(k)&&(val<.02||val>100)){tell('尺寸范围为 20 至 100000 mm');panel();return}
    if(desk&&((k==='w'&&val<.45)||(k==='d'&&val<.25)||(k==='h'&&val<.35))){tell('桌面规格过小，请核对毫米单位');panel();return}
    if((k==='x'||k==='z')&&!valid({...o,[k]:val})){tell('位置超出楼层');panel();return}
   }
   let before=state();
   arr.forEach(obj=>{obj[k]=val;if(k==='name'&&val&&obj.status==='空闲')obj.status='已分配'});
   if(['x','z','r','w','d'].includes(k))checkSelection();
   if(state()!==before){stack.push(before);if(stack.length>70)stack.shift();redo=[];save();updateStats();draw(true)}
   if(k==='name')aside.querySelector('[data-key="status"]').value=o.status;
   if(k==='code')aside.querySelector('h2').textContent=val;
   if(k==='z'||k==='x')aside.querySelector('.sub').textContent=area(o)+'　·　位置与尺寸单位 mm'
  }
 })
}
function rotate(){
 if(!picked.size){orient=(orient+90)%360;ghost=null;draw();tell('放置角度 '+orient+'°');return}
 let a=sel(),x=a.reduce((s,o)=>s+o.x,0)/a.length,z=a.reduce((s,o)=>s+o.z,0)/a.length;
 if(a.some(o=>!valid({x:x+z-o.z,z:z+o.x-x})))return tell('旋转后会超出楼层，请先移动选区');
 mutate(()=>{for(let o of a){let dx=o.x-x;o.x=round(x+z-o.z);o.z=round(z+dx);o.r=(o.r+90)%360}});checkSelection()
}
function remove(confirm=false){if(picked.size){
 if(picked.size>1&&confirm!==true){modal('删除选中物件','<p>将删除 '+picked.size+' 项及对应分配信息，操作后可撤销。</p>','确认删除',()=>remove(true));return}let n=picked.size;mutate(()=>{items=items.filter(o=>!picked.has(o.id));picked.clear()});tell('已删除 '+n+' 项，可撤销')}}
function fresh(o,codes){
 let tag=area(o);if(tag==='公共区')tag='P';
 let i=1,code;do{code=tag+'-'+String(i++).padStart(3,'0')}while(codes.has(code));codes.add(code);return code
}
function insert(arr){
 if(arr.length+items.length>900){tell('单个方案最多 900 个可编辑对象');return}
 let codes=new Set(items.map(o=>o.code));
 mutate(()=>{arr.forEach(o=>{o.id='o'+(++seq);delete o.bad;if(o.t==='desk')o.code=fresh(o,codes);items.push(o)});picked=new Set(arr.map(o=>o.id))});
 tool('choose',true);checkSelection()
}
function copy(){
 let a=sel();if(!a.length)return;
 for(let dist=1;dist<=15;dist++)for(let [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1]]){
  let c=a.map(o=>({...o,x:round(o.x+dist*dx),z:round(o.z+dist*dz),name:'',num:'',note:'',status:'空闲'}));
  if(!collision(c)){insert(c);tell('已复制，可拖动调整位置');return}
 }tell('附近没有足够的空位')
}
function place(p){
 let arr=[],a=rad(orient),x=snap(p.x),z=snap(p.z);
 if(mode==='group'){
  for(let i=0;i<groupN;i++)for(let j=0;j<rows;j++){
   let dx=i-(groupN-1)/2,dz=rows===1?0:(j-.5)*.5;
   arr.push(make('desk',round(x+dx*Math.cos(a)-dz*Math.sin(a)),round(z+dx*Math.sin(a)+dz*Math.cos(a)),(orient+(rows===2&&j===0?180:0))%360))
  }
 }else arr.push(make(mode,x,z,orient));
 let bad=collision(arr);arr.forEach(o=>o.bad=bad);return arr
}
function wall(a,b){
 let dx=b.x-a.x,dz=b.z-a.z,o=make('wall',(a.x+b.x)/2,(a.z+b.z)/2,Math.atan2(dz,dx)*180/P);
 o.w=Math.hypot(dx,dz);o.bad=collision([o]);return o
}
function modal(title,html,yes,fn){
 let d=el('dlg');d.innerHTML='<h2>'+title+'</h2>'+html+'<div class="row">'+btn('取消')+btn(yes,null,'primary')+'</div>';
 d.querySelector('button').onclick=()=>d.close();d.querySelector('.primary').onclick=()=>{d.close();fn?.(d)};d.showModal()
}
const tools=[['choose','选择'],['hand','平移'],['desk','添加工位'],['group','添加桌组'],['wall','隔墙'],['pillar','立柱'],['plant','绿植'],['ruler','测距']];
function tool(k,keep=false){
 mode=k;ghost=null;measure=null;hover=null;drag=null;hidePop();
 if(!keep)dismiss();else panel();
 [...el('tools').children].forEach((b,i)=>b.classList.toggle('active',tools[i][0]===k));
 cv.style.cursor=k==='choose'?'default':k==='hand'?'grab':'crosshair';
 tip.textContent=({choose:'',wall:'拖动画隔墙 · Esc 退出',ruler:'按住拖动测距 · 红色东西向，绿色南北向 · 示意值',hand:'拖动画布平移 · Esc 退出'})[k]??((k==='group'?groupN*rows+' 人桌组 · ':'')+'点击空位放置 · R 旋转 · Esc 退出');
 tip.hidden=!tip.textContent;draw()
}
tools.forEach(([k,t])=>add(el('tools'),t,k,()=>{
 if(k===mode&&mode!=='choose')return tool('choose');
 if(k==='group')modal('添加桌组','<div class="fields">'+field('count','每排工位数',String(groupN),Array.from({length:12},(_,i)=>String(i+1)))+field('rows','排列方式',rows===2?'面对面双排':'单排',['面对面双排','单排'])+'</div><p>单席默认 1000 × 500 mm，放置后可选中单个工位修改。</p>','开始放置',d=>{groupN=+d.querySelector('select').value;rows=d.querySelectorAll('select')[1].value==='单排'?1:2;tool(k)});
 else tool(k)
}));
function hidePop(){zones.hidden=menu.hidden=results.hidden=true}
wings.forEach((q,i)=>add(el('quick'),q.id,null,()=>{tool('choose');v.a=flat?0:-.30;v.e=flat?P/2:.94;fit(i)}));
add(el('quick'),'分区','grid',()=>{
 let open=zones.hidden;hidePop();zones.hidden=!open;zones.innerHTML='';
 areas.forEach(q=>add(zones,q.id+'<span>'+desks().filter(o=>area(o)===q.id).length+' 席</span>',null,()=>{tool('choose');fit(q)}))
});
function find(){
 let s=search.value.trim().toLowerCase(),all=desks().filter(o=>[o.code,o.name,o.num,o.team,o.status,o.note,o.kind,area(o)].join(' ').toLowerCase().includes(s));
 hidePop();results.hidden=false;results.innerHTML='<p>　找到 '+all.length+' 个工位</p>';
 all.forEach(o=>add(results,esc(o.code)+'<span>'+esc((o.name||o.team||'')+'　'+o.status)+'</span>',null,()=>{tool('choose');select([o.id]);focus(o);search.value=''}))
}
search.oninput=search.onfocus=find;search.onkeydown=e=>{if(e.key==='Enter')results.querySelector('button')?.click();if(e.key==='Escape'){search.blur();hidePop()}};
el('list').onclick=()=>results.hidden?find():hidePop();el('file').onclick=()=>{let open=menu.hidden;hidePop();menu.hidden=!open};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#menu,#file,#results,.find,#zones,#quick'))hidePop()});
function download(data,name,type){
 let url=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download='世外桃源广场_'+name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
const exportJSON=()=>download(json(),'职场方案.json','application/json');
function screenshot(){
 let c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;let ctx=c.getContext('2d');ctx.fillStyle='#0b1614';ctx.fillRect(0,0,c.width,c.height);render();ctx.drawImage(el('gl'),0,0);ctx.drawImage(cv,0,0);
 c.toBlob(b=>download(b,'工位布置.png'))
}
function csv(){
 let header=['工位编号','当前分区','姓名','工号','部门','类型','状态','备注','中心X(mm)','中心Y(mm)','宽(mm)','深(mm)','高(mm)','角度'];
 let rows=desks().map(o=>[o.code,area(o),o.name,o.num,o.team,o.kind,o.status,o.note,...[o.x-px(110),o.z-pz(181),o.w,o.d,o.h].map(x=>Math.round(x*1000)),o.r]);
 let safe=s=>'"'+String(s).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"';
 download('\ufeff'+[header,...rows].map(a=>a.map(safe).join(',')).join('\r\n'),'工位清单.csv','text/csv;charset=utf-8')
}
function replace(data){tool('choose');mutate(()=>items=data);fit(0)}
el('upload').onchange=async e=>{
 let f=e.target.files[0];e.target.value='';if(!f)return;
 try{if(f.size>5000000)throw Error();let list=parse(await f.text());modal('导入方案','<p>包含 '+list.filter(o=>o.t==='desk').length+' 个工位，将替换当前布局。可撤销。</p>','确认导入',()=>replace(list))}
 catch{tell('无法读取，请使用本系统导出的 JSON 方案')}
};
for(let [t,k,fn] of [['导出方案 JSON','save',exportJSON],['导入方案 JSON','folder',()=>el('upload').click()],['导出工位清单 CSV','list',csv],['导出当前视图 PNG','pic',screenshot],['恢复初始试排','undo',()=>modal('恢复初始试排','<p>恢复 454 个初始工位，同时清除当前分配信息。建议先导出方案备份。</p>','确认恢复',()=>replace(original()))]])add(menu,t,k,()=>{hidePop();fn()});
el('save').onclick=()=>{if(save())tell('已保存到本机，可从文件菜单导出备份');else exportJSON()};
el('help').onclick=()=>modal('操作说明','<p>滚轮缩放，拖动空白处旋转三维，右键拖动平移。触屏可双指缩放及平移。</p><p>点击工位修改人员与尺寸，按住拖动移动。Shift 加选，多选后可成组移动。R 旋转，Delete 删除，Ctrl+Z 撤销，Esc 退出工具。</p><p>工位编号保持稳定，当前分区按桌心位置更新。位置从整层最西、最北边界的交点起算。测距按地面投影估算。</p><p>原建筑固定，可增删家具和自建隔墙。重叠检查仅针对可编辑物件主体，不含椅后、原墙和通道，请复核现场净距。</p><p>当前为试排模型。数据保存在此浏览器，导出 JSON 可换电脑继续编辑。</p>','知道了');
el('undo').onclick=()=>history(true);el('redo').onclick=()=>history(false);
el('three').onclick=()=>setView(false);el('flat').onclick=()=>setView(true);
el('plus').onclick=()=>zoom(1.34);el('minus').onclick=()=>zoom(1/1.34);
el('fit').onclick=()=>{tool('choose');v.a=flat?0:-.3;v.e=flat?P/2:.94;fit()};
el('compass').onclick=()=>{v.a=0;draw()};
el('tag').onclick=()=>{labels=!labels;el('tag').classList.toggle('active',labels);paint()};

function hit(p){
 let best=null,dist=Infinity;
 for(let o of items){
  let a=rad(o.r),s=Math.sin(a),c=Math.cos(a);
  for(let idx=0;idx<(o.t==='desk'?3:2);idx++){
   let h=idx===0?o.h:idx===1?o.h*.54:.49,loc=ground(p.x,p.y,h);
   let u=(loc.x-o.x)*c+(loc.z-o.z)*s,b=-(loc.x-o.x)*s+(loc.z-o.z)*c;
   let w=o.w/2,d=o.d/2;
   if(idx===2){w=d=.24;b-=o.d/2+.31}
   if(Math.abs(u)>w+.75/v.scale||Math.abs(b)>d+.75/v.scale)continue;
   let score=Math.hypot(u,b)+(idx===0?0:.14);
   if(score<dist){dist=score;best=o}
  }
 }return best
}
const pos=e=>{let b=cv.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}};
const touch=new Map();let pinch;
function pair(){
 let [a,b]=[...touch.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
}
function cancel(){
 if(drag?.before&&drag.moved){items=JSON.parse(drag.before);panel();draw(true)}
 drag=ghost=null;hover=null;draw()
}
cv.oncontextmenu=e=>e.preventDefault();
cv.onwheel=e=>{e.preventDefault();let p=pos(e);zoom(Math.exp(-clamp(e.deltaY,-180,180)*.0016),p.x,p.y)};
cv.onpointerdown=e=>{
 if(e.button>2)return;
 let p=pos(e),q=ground(p.x,p.y);cv.setPointerCapture(e.pointerId);touch.set(e.pointerId,p);
 if(touch.size>=2){cancel();pinch=pair();return}
 let k=(e.button!==0||space||mode==='hand')?'pan':mode,object=k==='choose'?hit(p):null;
 let mark=marks.find(m=>Math.abs(p.x-m.x)<m.w/2&&Math.abs(p.y-m.y)<13);
 drag={p,q,k,object,mark,moved:false,x:v.x,z:v.z,a:v.a,e:v.e,add:e.shiftKey||e.ctrlKey||e.metaKey};
 if(k==='ruler'){measure={a:q,b:q};paint()}
 if(object){
  drag.before=state();let selected=picked.has(object.id)?sel():[object];drag.start=selected.map(o=>[o,o.x,o.z])
 }
};
cv.onpointermove=e=>{
 let p=pos(e),q=ground(p.x,p.y);
 if(touch.has(e.pointerId))touch.set(e.pointerId,p);
 if(touch.size>=2){let t=pair();let b=ground(pinch.x,pinch.y);v.scale=clamp(v.scale*t.d/Math.max(1,pinch.d),2,320);let a=ground(t.x,t.y);v.x+=b.x-a.x;v.z+=b.z-a.z;pinch=t;draw();return}
 if(!drag){
  if(mode==='choose'){let obj=hit(p);cv.style.cursor=obj||marks.some(m=>Math.abs(p.x-m.x)<m.w/2&&Math.abs(p.y-m.y)<14)?'pointer':'grab';if(obj!==hover){hover=obj;paint()}}
  else if(['desk','group','plant','pillar'].includes(mode)){ghost=place(ground(p.x,p.y,mode==='plant'?1.08:mode==='pillar'?1.5:.75));paint()}
  return
 }
 let d=drag,dx=p.x-d.p.x,dy=p.y-d.p.y;if(!d.moved&&Math.hypot(dx,dy)<4)return;
 d.moved=true;hover=null;
 if(d.k==='pan'||(d.k==='choose'&&!d.object&&flat)){v.x+=d.q.x-q.x;v.z+=d.q.z-q.z;draw()}
 else if(d.k==='choose'&&!d.object){v.a=d.a+dx*.007;v.e=clamp(d.e+dy*.005,.23,1.56);draw()}
 else if(d.k==='choose'){
  if(!picked.has(d.object.id))picked=new Set([d.object.id]);
  for(let [o,x,z] of d.start){o.x=round(x+snap(q.x-d.q.x));o.z=round(z+snap(q.z-d.q.z))}
  draw(true)
 }else if(d.k==='wall'){ghost=[wall(d.q,q)];paint()}
 else if(d.k==='ruler'){measure.b=q;paint()}
 else{ghost=place(ground(p.x,p.y,mode==='plant'?1.08:mode==='pillar'?1.5:.75));paint()}
};
cv.onpointerup=e=>{
 touch.delete(e.pointerId);if(!drag)return;
 let p=pos(e),q=ground(p.x,p.y),d=drag;drag=null;hover=null;
 if(d.k==='choose'){
  if(d.moved&&d.object){
   if(sel().some(o=>!valid(o))){items=JSON.parse(d.before);tell('已移回原位，请在楼层内放置')}
   else checkSelection();
   commit(d.before)
  }else if(!d.moved){
   if(d.mark){
    let a=areas.filter(o=>o.id.startsWith(d.mark.id));
    let l=Math.min(...a.map(o=>o.l)),r=Math.max(...a.map(o=>o.r)),t=Math.min(...a.map(o=>o.t)),b=Math.max(...a.map(o=>o.b));
    fit({l,r,t,b,x:(l+r)/2,z:(t+b)/2});return
   }
   if(!d.object)dismiss();
   else if(d.add){if(picked.has(d.object.id))picked.delete(d.object.id);else picked.add(d.object.id);panel();draw(true)}
   else{select([d.object.id]);if(p.x>v.W-346&&v.W>680)focus(d.object)}
  }
  draw()
 }else if(d.k==='wall'){
  let o=wall(d.q,q);ghost=null;if(o.w<.2){tell('按住拖动绘制隔墙');draw();return}
  if(!valid(d.q)||!valid(q)){tell('请在楼层内绘制');draw();return}insert([o])
 }else if(d.k==='ruler'){measure.b=q;paint()}
 else if(d.k!=='pan'){
  let a=place(ground(p.x,p.y,mode==='plant'?1.08:mode==='pillar'?1.5:.75));ghost=null;
  if(a[0].bad){tell('该位置超出楼层或与其他物件重叠，请换个位置');draw();return}
  insert(a)
 }
};
cv.onpointercancel=e=>{touch.delete(e.pointerId);cancel()};
cv.onpointerleave=()=>{if(!drag){hover=null;ghost=null;paint()}};
window.addEventListener('keydown',e=>{
 if(el('dlg').open||e.target.closest('input,select,textarea'))return;
 let key=e.key.toLowerCase();
 if(e.code==='Space'){space=true;e.preventDefault()}
 if(key==='escape'){cancel();tool('choose')}
 if(drag)return;
 if(e.ctrlKey||e.metaKey){
  if(key==='s'){e.preventDefault();el('save').click()}
  if(key==='z'||key==='y'){e.preventDefault();history(key==='z'&&!e.shiftKey)}
  if(key==='d'){e.preventDefault();copy()}
 }else if(key==='delete'||key==='backspace'){e.preventDefault();remove()}
 else if(key==='r')rotate()
 else if(['arrowleft','arrowright','arrowdown','arrowup'].includes(key)&&picked.size){
  e.preventDefault();let k=e.shiftKey ? .5 : .05;let axis=key==='arrowleft'||key==='arrowright'?'x':'z',dir=key==='arrowleft'||key==='arrowup'?-1:1;
  if(sel().every(o=>valid({...o,[axis]:o[axis]+k*dir})))mutate(()=>sel().forEach(o=>o[axis]=round(o[axis]+k*dir)))
 }
});
window.addEventListener('keyup',()=>space=false);
window.addEventListener('blur',()=>{space=false;touch.clear();cancel()});
window.addEventListener('resize',resize);
updateStats();resize();setView(false);tool('choose');el('tag').classList.add('active');
requestAnimationFrame(()=>resize());
if(memory)el('sync').textContent='已恢复本机方案';
if(error)tell('本机记录读取失败，当前显示初始试排');
})();
