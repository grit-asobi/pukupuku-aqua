'use strict';
const cv=document.querySelector('canvas'),c=cv.getContext('2d'),{PI,sin,cos,hypot,random,min,max,round,floor,abs,exp}=Math,T=PI*2;
const imgs=['lagoon.jpg','sea.png','pals.png','yummy.png'].map(f=>{const a=new Image;a.src=f;return a});
const labels=['にじいろ おえかき','かめさんの ごはん','ぷくぷく あわわ','くじらの ふんすい','かいがら かくれんぼ','くらげの がっそう','わたしの すいぞくかん','ぷくぷく まほうの水族館'];
const colors=['#ff9470','#70e9ac','#ff92c0','#8fe4ff','#ffdb59','#c6a3ff','#69f3ef','#fff9ab'];
const limit=(x,l,h)=>min(h,max(l,x)),pick=a=>a[floor(random()*a.length)],near=(x,y,p)=>hypot(x-p.x,y-p.y);
let W,H,ratio,portrait,mode=7,t=0,dt=0,last=0,S={},flares=[],ready=false,muted=false,stars=[0,0,0,0,0,0],night=false;
const hands=new Map();
let tankComplete=false;
try{tankComplete=localStorage.umiTankComplete==='1'}catch{}
const allStars=()=>stars.every(n=>n>=3);
const unlocked=i=>tankComplete?3:stars[i];
try{const a=JSON.parse(localStorage.umiProgress);if(a?.length===6)stars=a;muted=localStorage.umiMute==='1'}catch{}
function resize(){
 const w=innerWidth,h=innerHeight,ar=limit(w/h,.48,1.86);portrait=ar<.97;
 W=portrait?840:round(900*ar);H=portrait?round(W/ar):900;
 const scale=min(w/W,h/H);ratio=min(1.55,1920/max(W,H),max(1,devicePixelRatio*scale));
 cv.width=round(W*ratio);cv.height=round(H*ratio);cv.style.width=W*scale+'px';cv.style.height=H*scale+'px';
}
resize();window.addEventListener('resize',()=>{let w=W,h=H;resize();if(w!==W||h!==H)enter(mode,false)});
let audio,loop;
function voice(n,when,vol=.04,d=.4,type='sine',sweep=1){
 if(!audio||muted)return;
 let o=audio.createOscillator(),g=audio.createGain(),hz=440*2**((n-69)/12);o.type=type;o.frequency.setValueAtTime(hz,when);o.frequency.exponentialRampToValueAtTime(hz*sweep,when+.12);
 g.gain.setValueAtTime(.00001,when);g.gain.linearRampToValueAtTime(vol,when+.012);g.gain.exponentialRampToValueAtTime(.00001,when+d);o.connect(g).connect(audio.destination);o.start(when);o.stop(when+d+.01)
}
const track='tide.wav';
let bus=null,loading=false;
function mix(){
 if(!bus)return;
 bus.gain.setTargetAtTime(mode===5?.025:mode===6&&night?.083:.117,audio.currentTime,.18)
}
async function music(){
 if(loop||loading||!audio||muted)return;
 loading=true;
 try{
 const response=await fetch(track);
 if(!response.ok)throw Error('Audio unavailable');
 const pcm=await audio.decodeAudioData(await response.arrayBuffer());
 const player=audio.createBufferSource();
 player.buffer=pcm;player.loop=true;bus=audio.createGain();bus.gain.value=0;
 player.connect(bus).connect(audio.destination);mix();player.start();loop=player
 }catch(e){console.warn('BGM',e)}finally{loading=false}
}
function sound(){if(muted)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();music()}catch{}}
let lastPing=-1;
function ping(i=0,bubble=false){
 if(!audio||muted||t-lastPing<.043)return;lastPing=t;let n=[60,62,64,67,69,72,74,76][i%8],a=audio.currentTime;
 voice(n,a,.073,.52,'sine',bubble?1.65:1);voice(n+12,a,.021,.26,'sine',bubble?1.65:1)
}
function save(){try{if(tankComplete)localStorage.umiTankComplete="1";localStorage.umiProgress=JSON.stringify(stars);localStorage.umiMute=muted?'1':'0'}catch{}}
function pos(x,y,a,s,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
function fill(v){c.fillStyle=v;c.fill()}
function stroke(v,w){c.strokeStyle=v;c.lineWidth=w;c.stroke()}
function oval(x,y,w,h,v){c.beginPath();c.ellipse(x,y,w,h,0,0,T);fill(v)}
function box(x,y,w,h,r,v){c.beginPath();c.roundRect(x,y,w,h,r);fill(v)}
function bar(x,y,u,v,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);stroke(col,w)}
function grad(y,h,...colors){const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function text(s,x,y,size,color='#105579',outline=0){c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px "Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic",sans-serif';if(outline){c.strokeStyle='#fffef1';c.lineWidth=outline;c.strokeText(s,x,y)}c.fillStyle=color;c.fillText(s,x,y)}
function star(x,y,r,v='#ffe167',a=0){pos(x,y,a,1,()=>{c.beginPath();for(let j=0;j<10;j++){let z=j%2?.54*r:r;c.lineTo(sin(j*PI/5)*z,-cos(j*PI/5)*z)}c.closePath();stroke('#fffbe4',r*.18);fill(v);oval(-.18*r,-.24*r,.14*r,.08*r,'#fffab8')})}
function pearl(x,y,r,col){let g=c.createRadialGradient(x-r*.32,y-r*.36,0,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.48,col);g.addColorStop(.88,col);g.addColorStop(1,'#ad79b9');oval(x,y,r,r,g);stroke('#fff9de',r*.045)}
function bubble(x,y,r){
 const g=c.createRadialGradient(x,y,r*.35,x,y,r);g.addColorStop(0,'#c4ffff08');g.addColorStop(.84,'#bffaff4a');g.addColorStop(1,'#fffaffb8');oval(x,y,r,r,g);stroke('#e9ffffa8',max(1,r*.021));
 c.beginPath();c.arc(x,y,r*.82,3.68,4.41);stroke('#ffffffcb',r*.075);oval(x+r*.53,y+r*.57,r*.092,r*.072,'#fff9dbbc')
}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffffff00');oval(x,y,r,r,g)}
function animal(i,x,y,w,dir=1,a=0){
 let j=i%6,sx=j%3*512,sw=512;if(i===9)sw=498;if(i===10){sx=500;sw=524}
 pos(x,y,a,w/512,()=>{c.scale(dir,1);c.drawImage(imgs[1+floor(i/6)],sx,floor(j/3)*512,sw,512,-sw/2,-256,sw,512)})
}
function burst(x,y,n=12,style=0){
 for(let i=0;i<n;i++){let a=random()*T,s=60+random()*230;flares.push({x,y,dx:s*cos(a),dy:s*sin(a)-64,life:.56+random()*.48,col:pick(colors),r:9+random()*18,style})}
 if(flares.length>140)flares.splice(0,flares.length-140)
}
function particles(){flares=flares.filter(f=>{f.life-=dt;let r=f.r*limit(f.life*2,0,1);if(r<.3)return false;f.x+=f.dx*dt;f.y+=f.dy*dt;f.dy-=90*dt;if(f.style===1)bubble(f.x,f.y,r);else star(f.x,f.y,r,f.col,t*3);return true})}
function sea(){
 const im=imgs[0],ar=W/H;let sw=min(im.width,im.height*ar),sh=min(im.height,im.width/ar);
 if(portrait)c.drawImage(im,0,0,W,H);else c.drawImage(im,(im.width-sw)/2,0,sw,sh,0,0,W,H);
 if(mode===5||mode===6&&night)box(0,0,W,H,0,grad(0,H,'#031d658a','#090f63bb','#1d145eb0'));
 for(let i=0;i<28;i++){let x=(i*173.21)%W+sin(t*.6+i)*24,y=H+22-((i*73+t*(23+i%6*8))%(H+50));bubble(x,y,4+i%6*2.17)}
}
function pill(x,y,w,h,col='#d9fcff'){
 box(x-w/2,y-h/2+7,w,h,h/2,'#057098');box(x-w/2,y-h/2,w,h,h/2,grad(y-h/2,h,'#fffef0',col));stroke('#ffffffea',5)
}
function controls(){
 if(mode!==7){pill(75,73,102,98);pos(75,75,0,1,()=>{bar(-29,-1,0,-27,'#16628a',12);bar(0,-27,29,-1,'#16628a',12);box(-21,-3,42,31,6,'#16628a');box(-6,9,12,20,3,'#e0ffff')})}
 pill(W-75,73,102,98);
 pos(W-75,73,0,1,()=>{c.beginPath();for(let p of [[-27,-9],[-16,-9],[-4,-24],[-4,24],[-16,9],[-27,9]])c.lineTo(...p);fill('#16628a');for(let r of [14,26]){c.beginPath();c.arc(0,0,r,-.85,.85);stroke('#16628a',5)}if(muted)bar(-28,27,27,-26,'#e34d51',8)});
 if(mode<7){pill(184,73,78,78,'#ffec97');text('?',184,76,51)}
 if(mode===0&&S.distance)box(W/2-152,115,304*S.distance/S.step,11,6,'#ffdf59');
 if(mode<6){let w=min(W*.48,360);pill(W/2,70,w,76);for(let i=0;i<S.goal;i++){let x=W/2+(i-(S.goal-1)/2)*w/(S.goal+.5);pearl(x,70,min(19,w/(S.goal+1)*.34),i<S.count?'#ffbc31':'#91c7d3')}}
}
function cells(i){
 const cols=portrait?2:3,rows=6/cols,rowH=(H-258)/rows;
 return {x:W*(i%cols+.5)/cols,y:142+rowH*(floor(i/cols)+.45),r:min(rowH*.413,W/cols*.404)}
}
function home(){
 let size=min(68,W*.055);text('ぷくぷく まほうの水族館',W/2,83,size,'#1271a0',16);
 for(let i=0;i<6;i++){
 const {x,y,r}=cells(i),v=y+sin(t*1.8+i)*7;
 bubble(x,v,r);animal(i,x,v,r*1.73,i%3===2?-1:1,.075*sin(t*1.6+i));
 let z=r*.142;for(let k=0;k<3;k++)star(x+(k-1)*z*2.47,y+r*.98,z,k<stars[i]?'#ffbf28':'#9bd9e4')
 }
 const ax=allStars()?W/2-145:W/2;
 pill(ax,H-68,465,92,'#ffe18b');animal(6,ax-174,H-69,83);text('わたしの すいぞくかん',ax+38,H-65,32,'#894a25');
 if(allStars()){
  pill(W/2+245,H-68,264,86,'#d3f8fc');text('星をリセット',W/2+245,H-65,32)
 }
}
function resetDialog(){
 const x=W/2,y=H/2;
 box(0,0,W,H,0,'#062e5aa8');
 box(x-345,y-196,690,392,55,grad(y-196,392,'#fffef3','#ccf7ff'));stroke('#ffffff',8);
 star(x,y-188,59);
 text('星を 0 に戻しますか？',x,y-88,43);
 text('水族館の生き物と飾りは残ります',x,y-10,32);
 pill(x-158,y+100,274,91);text('やめる',x-158,y+102,35);
 pill(x+158,y+100,274,91,'#ffbc92');text('星を 0 にする',x+158,y+102,33,'#87391e')
}
function resetTap(x,y){
 if(abs(y-H/2-100)>46)return;
 if(abs(x-W/2+158)<137){S.reset=false;return}
 if(abs(x-W/2-158)<137&&allStars()){
  tankComplete=true;stars.fill(0);save();S.reset=false;ping(5);burst(W/2,H-68,14,1)
 }
}
function enter(m,guide=true){
 mode=m;mix();hands.clear();flares=[];cv.setAttribute('aria-label',labels[m]);
 S={demo:guide?t+5:0,count:0,goal:[8,5,8,5,6,8][m],level:(stars[m]||0)%3,start:t,lock:0,items:[],last:-1};
 if(m===0){S.paths=[];S.nextPath=S.level;S.distance=0;S.step=min(W,H)*1.6}
 if(m===1){S.food=[];S.bite=0}
 if(m===2)S.free=[];if(m===2)for(let i=0;i<7;i++)newOrb(i,true);
 if(m===3){S.x=W/2;S.tx=W/2;S.jet=0;S.lit=new Map()}
 if(m===4){S.open=new Map();S.order=[1,7,8,10,11].sort(()=>random()-.5);S.order.splice(floor(random()*4),0,4)}
 if(m===5){S.hits=[];S.song=[]}
 if(m===6){
 const roster=[];for(let i=0;i<6;i++){if(unlocked(i))roster.push(i);if(unlocked(i)>=2)roster.push(i+6)}
 if(!roster.length)roster.push(0);
 S.items=roster.map((id,i)=>({id,x:W*(.16+.68*((i*.618+.4)%1)),y:180+(H-366)*(i+.5)/roster.length,dir:i%2?-1:1,a:i*1.3,tx:W*.5,ty:H*.5,until:0}));S.food=[]}
}
function progress(x,y){
 if(S.won)return;
 S.count++;burst(x,y,7);if(S.count<S.goal)return;
 const level=stars[mode]++;save();S.won=t+.55;S.gift=level%3===0?mode:level%3===1?mode+6:12+mode;
 // Keep the concert playable while the reward is on screen.
 if(mode===5){
  S.encore=t;S.won=0;
  if(audio&&!muted)[72,76,79,84].forEach((n,i)=>voice(n,audio.currentTime+.05+i*.1,.043,.38));
  return
 }
 hands.clear();
 if(audio&&!muted)[67,72,76,79,84].forEach((n,i)=>voice(n,audio.currentTime+.56+i*.108,.056,.67))
}
function drawPath(x,y,start,p){
 if(start){p.origin={x,y};const n=S.nextPath++;p.path={pts:[],id:[0,9,6,8,3,10][n%6],color:colors[n%8],held:true,time:t,life:6};S.paths.push(p.path);if(S.paths.length>10)S.paths.shift()}
 const path=p.path;if(!path)return;let v=path.pts;
 if(!start&&v.length&&near(x,y,v[v.length-1])<10)return;
 if(start){for(let i=0;i<14;i++)v.push({x:x+(i-13)*5,y:y+12*sin(i*.48)})}
 else if(!path.traced){v.splice(0,14);path.traced=true}
 v.push({x,y});path.time=t;if(v.length>230)v.shift();
 if(start)return;
 if(!p.drag&&near(x,y,p.origin)<min(W,H)*.035)return;
 p.drag=true;S.demo=0;
 S.distance+=near(x,y,v[v.length-2]);
 if(S.distance>=S.step){S.distance-=S.step;progress(x,y);ping(S.count-1)}
 else if(t-S.last>.45){S.last=t;ping(S.count,true)}
}
function swimStart(path){
 path.held=false;path.time=t;
 let length=0;
 path.pts.forEach((q,i)=>{if(i)length+=near(q.x,q.y,path.pts[i-1]);q.d=length});
 path.length=length;
 path.duration=max(2.65,length/(min(W,H)*.46));
 path.life=max(6,path.duration+1.8)
}
function swimmer(path,age){
 const v=path.pts,end=v.length-1;
 if(path.held||age<.26)return {...v[end],dir:v[end].x>=v[end-1].x?1:-1};
 const phase=(age-.26)*PI/path.duration,d=path.length*(1+cos(phase))*.5;
 let i=1;while(i<end&&v[i].d<d)i++;
 const a=v[i-1],b=v[i],f=(d-a.d)/(b.d-a.d||1);
 return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,dir:(b.x>=a.x?1:-1)*(sin(phase)>0?-1:1)}
}
function drawing(){
 S.paths=S.paths.filter(p=>p.held||t-p.time<p.life);
 if(!S.paths.length&&S.demo<=t){for(let i=0;i<3;i++){let x=W*(.5+.29*sin(t*.85-i*.42)),y=H*(.53+.12*cos(t*1.65-i*.72));animal([0,9,1][i],x,y,185-i*27,cos(t*.85-i*.42)>0?1:-1,.15*sin(t*2+i))}}
 S.paths.forEach(p=>{
 let pts=p.pts,age=p.held?0:t-p.time;c.save();c.globalAlpha=limit((p.life-age)*.7,0,1);
 c.beginPath();for(let v of pts)c.lineTo(v.x,v.y);stroke('#fffcef73',24);stroke(p.color,15);stroke('#fffefa88',4);
 for(let k=5;k<pts.length;k+=13)star(pts[k].x,pts[k].y,9,p.color,t+k);
 const P=swimmer(p,age);
 animal(p.id,P.x,P.y+7*sin(t*5),154,P.dir,.11*sin(t*4));c.restore()
 })
}
function snackPos(i){return{x:W*(i+.5)/3,y:H*.81}}
function snack(i,x,y,r){
 pos(x,y,.12*sin(t*3+i),r/100,()=>{
 if(i===0){for(let k=-1;k<2;k++)pos(k*18,0,k*.58,1,()=>{oval(0,0,33,73,k===0?'#7bd94d':'#46b74a');stroke('#397e43',4);bar(0,63,0,-52,'#d1f69c',5)})}
 if(i===1){oval(0,10,65,63,'#f54a4b');stroke('#ae3c33',5);bar(0,-42,7,-76,'#824032',11);oval(28,-62,30,15,'#60b838');oval(-30,-15,13,20,'#ffab94')}
 if(i===2){for(let j=0;j<6;j++)pearl((j%3-1)*40+(j>2?5:0),floor(j/3)*44-24,30,'#ba7beb');pearl(0,57,29,'#a55dcd');oval(8,-61,29,12,'#7bc658')}
 })
}
function feed(x,y,p,start){
 if(start){p.i=p.target;p.food={i:p.i,x,y};S.food.push(p.food);ping(p.i+1)}
 if(p.food){p.food.x=x;p.food.y=y}
}
function dinner(){
 const w=min(W*.59,H*.56),x=W*.47,y=H*.416+sin(t*2)*12;
 if(S.bite>t){
 const a=(1.65-S.bite+t)/1.65;
 pos(x,y-16*sin(PI*a),.06*sin(t*1.7)-.09*sin(PI*a),1+.035*sin(6*PI*a)*(1-a),()=>c.drawImage(imgs[3],-w/2,-w/2,w,w));
 for(let j=0;j<3;j++){let k=limit((a-j*.13)*1.36,0,1);if(k>0&&k<1)text('♥',x+w*(.18+j*.14)+10*sin(7*k+j),y-w*(.27+.25*k),55*sin(PI*k),'#ff6491',4)}
 }else animal(1,x,y,w,1,.06*sin(t*1.7));
 for(let i=0;i<3;i++){let q=snackPos(i),r=min(W*.12,H*.132);bubble(q.x,q.y,r);if(!S.food.some(f=>i===f.i))snack((i+S.level)%3,q.x,q.y,r*.97)}
 S.food=S.food.filter(f=>{let k=f.until?limit(1-(f.until-t)/.46,0,1):0;
 const u=x+w*.36,v=y-w*.06;
 if(k>=1){S.bite=t+1.65;ping(4+f.i,true);progress(u,v);return false}
 snack((f.i+S.level)%3,f.x+(u-f.x)*k,f.y+(v-f.y)*k,min(101,W*.11)*(1-k*.88));return true})
}
function newOrb(i,initial=false){
 let r=min(W,H)*(.081+random()*.036);
 S.items[i]={x:W*((i%4+.5)/4)+(i>3?W*.1:0),y:initial?H*(i<4?.34:.62)+random()*45:H+r,r,a:random()*T,id:[7,8,9,6,11,0,10][(i+S.level)%7]}
}
function orbs(){
 S.free=S.free.filter(b=>{let u=(t-b.time)/1.18;if(u>=1)return false;animal(b.id,b.x+(b.dir>0?W+150-b.x:-150-b.x)*u*u,b.y-74*sin(u*PI),b.r*(1.36+.52*sin(PI*u)),b.dir,.18*sin(9*u));return true});
 animal(2,W*.49,H*.83,187+sin(t*3)*9,1,sin(t*2)*.11);
 S.items.forEach((b,i)=>{b.y-=dt*(33+10*(i%4)+S.level*9);if(b.y<-b.r)newOrb(i);
 b.cx=b.x+33*sin(t*1.2+b.a);animal(b.id,b.cx,b.y,b.r*1.36,1,.15*sin(t*2+i));bubble(b.cx,b.y,b.r)})
}
function pop(x,y){
 // Test the frontmost rendered bubble first, once per new touch.
 for(let i=S.items.length-1;i>=0;i--){
  const b=S.items[i];
  if(b.cx===undefined||hypot(b.cx-x,b.y-y)>b.r)continue;
  S.demo=0;
  S.free.push({...b,x:b.cx,time:t,dir:b.cx<W/2?1:-1});
  newOrb(i);
  burst(b.cx,b.y,14,1);ping(i,true);progress(x,y);
  return
 }
}
function target(i){return {x:W*(i+.5)/5,y:H*.29+sin(t*1.6+i)*22}}
function jet(x,y){
 if(t-S.last<.32)return;
 S.tx=limit(x,W*.16,W*.84);S.last=t;
 S.items.push({x:limit(x,0,W),y:limit(y,148,H*.56),time:t});ping(S.count,true)
}
function fountain(){
 S.x+=(S.tx-S.x)*(1-exp(-dt*8));let y=H*.759+sin(t*2)*12,w=min(W*.48,H*.42);
 S.items=S.items.filter(b=>{
 let k=(t-b.time)/.94;if(k>=1)return false;
 let u=S.x+.05*w,z=y-w*.22,v=z-(z-b.y)*sin(PI*k);
 c.beginPath();c.moveTo(u,z);c.quadraticCurveTo(u,v,b.x,v);stroke('#c0faffdd',38);stroke('#ffffffbe',15);
 for(let j=-3;j<=3;j++)bubble(b.x+j*17,v+abs(j)*17,10+5*sin(j+t*8));
 if(!b.done&&!S.won)for(let i=0;i<5;i++){
 if(S.lit.has(i))continue;
 let p=target(i);
 for(let j=24;j>=0;j--){
 let a=j/24;
 if(near(u+(b.x-u)*a*a,v+(z-v)*(1-a)**2,p)>52)continue;
 S.lit.set(i,t);b.done=true;burst(p.x,p.y,20);progress(p.x,p.y);ping(i+3);break
 }
 if(b.done)break
 }
 return true});
 for(let i=0;i<5;i++){
 let {x,y}=target(i),lit=S.lit.has(i),k=lit?min(1,(t-S.lit.get(i))/.68):1;
 if(lit){glow(x,y,88,'#fff785');if(k<1){c.save();c.globalAlpha=1-k;c.beginPath();c.arc(x,y,43+90*k,0,T);stroke('#fff9a4',10);c.restore()}}
 star(x,y,42+18*sin(PI*k),lit?'#ffca26':colors[i],.2*sin(t+i));
 if(lit){bar(x-14,y,x-4,y+10,'#99541a',7);bar(x-4,y+10,x+15,y-12,'#99541a',7)}
 }
 animal(3,S.x,y,w,1,.072*sin(t*2));bubble(S.x+w*.37,y-w*.07,12+sin(t*4)*4)
}
function shellPos(i){let cols=portrait?2:3;return{x:W*(i%cols+.5)/cols,y:H*(.29+.56*floor(i/cols)/(6/cols-1)),r:min(W/cols*.38,H*(portrait?.106:.159))}}
function shell(x,y,r,col,open){
 pos(x,y,0,r/100,()=>{
 oval(0,49,105,40,'#14688e44');oval(0,35,99,36,'#f4a188');oval(0,29,94,28,'#fff0cc');
 pos(0,24,0,1,()=>{c.scale(1,1-open*.76);for(let j=-3;j<=3;j++)pos(0,0,j*.34,1,()=>{oval(0,-58,26,67,grad(-115,112,'#fff6e6',col));stroke('#fff1d9',3)})})
 })
}
function hide(){
 for(let i=0;i<6;i++){const p=shellPos(i),start=S.open.get(i),k=start===undefined?0:min(1,(t-start)*4);
 shell(p.x,p.y,p.r,colors[(i+S.level)%6],k);
 if(k>0)animal(S.order[i],p.x,p.y-p.r*.4*k+sin(t*4+i)*6,p.r*1.55*k,1,.14*sin(t*3+i))}
}
function nearest(x,y,fn,n){let d=Infinity,id=0;for(let i=0;i<n;i++){let p=fn(i),v=near(x,y,p);if(v<d){id=i;d=v}}return id}
function find(x,y,i){
 if(S.open.has(i)){S.open.delete(i);ping(0,true);return}
 S.open.set(i,t);ping(i+1);progress(x,y)
}
function jellyPos(i){let n=portrait?2:4;return{x:W*(i%n+.5)/n,y:H*(.235+.56*floor(i/n)/(8/n-1))+(portrait?13:30)*sin(t*1.6+i),r:min(W/n*.42,H*(portrait?.083:.172))}}
function jellyFrame(i){
 const p=jellyPos(i),k=max(0,1-(t-(S.hits[i]??-5))*2.5);
 return {...p,k,cy:p.y-37*k,w:p.r*(1.65+.32*k),dir:i%2?1:-1,a:.1*sin(t*3+i)}
}
function concert(){
 for(let i=0;i<8;i++){
 const p=jellyFrame(i),k=p.k;
 glow(p.x,p.y,p.r*(1.4+k),colors[i]+'bb');
 c.save();c.filter='hue-rotate('+i*42+'deg)';animal(5,p.x,p.cy,p.w,p.dir,p.a);c.restore();
 if(k)text('♪',p.x+p.r*.6,p.y-p.r*k,55,colors[i],4)
 }
}
function key(x,y,p,start){let i=start?p.target:playTarget(x,y);if(i<0)return;if(i===p.prev||t-(S.hits[i]??-3)<.09)return;if(S.count===S.goal){S.count=0;S.song=[]}
 p.prev=i;S.hits[i]=t;ping(i);S.song.push(i);progress(x,y);
 if(S.count===S.goal&&audio&&!muted)S.song.slice(-8).forEach((n,j)=>voice([60,62,64,67,69,72,74,76][n],audio.currentTime+.53+j*.18,.045,.52))}
function decor(i,x,y,w){
 pos(x,y,0,w/160,()=>{
 if(i%3===0){for(let j=-2;j<=2;j++){c.beginPath();c.moveTo(0,65);c.bezierCurveTo(-j*22,15,j*43,20,j*29,-70+abs(j)*29);stroke('#156974',25);stroke(colors[i],20);oval(j*29,-70+abs(j)*29,13,13,'#ffed97')}}
 if(i%3===1){shell(0,17,65,colors[i],.65);pearl(0,-9,33,colors[i])}
 if(i%3===2){star(0,0,73,colors[i],.28);for(let k of [-1,1])oval(k*15,-6,4,7,'#654233');c.beginPath();c.arc(0,4,11,.16,3);stroke('#654233',4)}
 })
}
function aquarium(){
 for(let i=0;i<6;i++)if(unlocked(i)>=3)decor(i,W*(i+.5)/6,H-96,min(162,W*.146));
 S.food=S.food.filter(p=>{p.y+=dt*31;pearl(p.x,p.y,13,'#ffba40');return p.y<H-36&&t-p.time<4});
 const size=min(W,H)*(S.items.length<4?.32:S.items.length<8?.214:.164);
 S.items.forEach((a,i)=>{
 let b=S.food[0],x=a.x,y=a.y;
 if(b){a.tx=b.x;a.ty=b.y;if(near(x,y,b)<size*.27){S.food.shift();a.until=t+.62;burst(x,y,8);ping(i%8,true)}}
 else if(t>(a.change||0)||hypot(a.tx-x,a.ty-y)<20){a.tx=.13*W+random()*.74*W;a.ty=H*.2+random()*H*.57;a.change=t+2+random()*4}
 let dx=a.tx-x,dy=a.ty-y,d=hypot(dx,dy)||1,v=min(d,dt*(b?310:52+i%4*17));
 a.x+=v*dx/d;a.y+=v*dy/d;if(abs(dx)>10)a.dir=dx>0?1:-1;
 let z=a.until>t?1+.22*sin((a.until-t)*5):1;
 if(night)glow(a.x,a.y,size*.72,colors[i%8]+'78');
 animal(a.id,a.x,a.y+12*sin(t*2+i),size*z,a.dir,.08*sin(t*2.6+i))
 });
 pill(W/2,72,251,77);text((tankComplete?12:stars.filter(v=>v>0).length+stars.filter(v=>v>1).length)+' / 12',W/2,74,39);
 pill(W-77,H-73,105,99);oval(W-77,H-73,29,29,'#ffb32a');if(!night)oval(W-64,H-85,27,27,'#f1ffff');else for(let i=0;i<8;i++)bar(W-77+cos(i*PI/4)*33,H-73+sin(i*PI/4)*33,W-77+cos(i*PI/4)*39,H-73+sin(i*PI/4)*39,'#efa729',5);
 if(!tankComplete&&!stars.some(Boolean))text('あそんで なかまを ふやそう',W/2,H-176,34,'#155c7f',9)
}
function tankTouch(x,y,p,start){
 if(start&&x>W-153&&y>H-149){night=!night;mix();ping(5);p.skip=true;return}
 if(p.skip||t-S.last<.095)return;S.last=t;
 S.food.push({x:limit(x,80,W-80),y:limit(y,158,H-205),time:t});if(S.food.length>16)S.food.shift();burst(x,y,4,1);ping(S.food.length%6,true)
}
function gift(){
 const concertReward=mode===5;
 let u=t-(concertReward?S.encore:S.won);if(u<0)return;
 let s=min(1,u*4,(2.42-u)*4);
 if(u>=2.42){
  if(concertReward)delete S.encore;
  else enter(mode,false);
  return
 }
 if(s<=0)return;
 pos(W/2,H*.48,.045*sin(t*4),s,()=>{
 glow(0,0,380,'#fffbdc');oval(0,0,218,218,'#edffffea');stroke('#fff9cf',10);
 if(S.gift<12)animal(S.gift,0,-5,346);else decor(S.gift-12,0,0,272);
 for(let i=0;i<9;i++){let a=i*T/9+t*.36;star(239*cos(a),239*sin(a),24,colors[i%8],a)}
 pill(0,248,474,85,'#ffe893');text((concertReward||mode===3)?'スタンプ ゲット！':'すいぞくかんに いこう！',0,248,34,'#804225')
 })
}
function tutorial(){
 if(mode===7||S.won||S.demo<=t)return;
 const a=(5+t-S.demo)%2.5,k=limit((a-.26)/1.8,0,1),u=k*k*(3-2*k);
 let x=W*.5,y=H*.45;
 c.save();c.globalAlpha=min(1,(S.demo-t)*4);
 if(mode===0){
 c.beginPath();
 for(let j=0;j<=50;j++){let v=u*j/50;x=W*(.16+.68*v);y=H*.52+min(W,H)*.12*sin(v*T);c.lineTo(x,y)}
 stroke('#fffdeb',26);stroke('#ff9171',15);animal(0,x,y,158)
 }else if(mode===1){
 let q=snackPos(1),w=min(W*.59,H*.56);
 x=q.x+(W*.47+.36*w-q.x)*u;y=q.y+(H*.416-w*.06-q.y)*u;
 snack((1+S.level)%3,x,y,100-63*u)
 }else if(mode===2){
 let b=S.items.find(b=>b.y>240&&b.y<H*.76&&b.x>W*.26&&b.x<W*.75)||S.items[0];x=b.cx||b.x;y=b.y
 }else if(mode===3){
 let i=[2,1,3,0,4].find(i=>!S.lit.has(i));if(i!==undefined)({x,y}=target(i));
 let z=H*.759-min(W*.48,H*.42)*.22;
 for(let j=0;j<16*u;j++){let v=j/16;oval(S.x+(x-S.x)*v*v,y+(z-y)*(1-v)**2,8,8,'#edffff')}
 }else if(mode===4){({x,y}=shellPos(portrait?2:4))}
 else if(mode===5){({x,y}=jellyPos(portrait?2:5));text('♪',x+75,y-62,68,'#ffe76d',6)}
 else pearl(x,y+42*u,17,'#ffbe48');
 let f=mode<2?1:1-abs(sin(a*PI/1.25));
 c.beginPath();c.arc(x,y,36+24*f,0,T);stroke('#08799b99',12);stroke('#fff9a6',7);
 pos(x,y+30*(1-f),x>W*.8?.46:-.34,1.12-.13*f,()=>{
 c.beginPath();c.moveTo(-13,60);c.lineTo(-13,8);c.bezierCurveTo(-13,-10,13,-10,13,8);c.lineTo(13,43);
 for(let j=0;j<3;j++){let l=13+j*22;c.bezierCurveTo(l,29+j*7,l+22,31+j*7,l+22,51+j*7)}
 c.lineTo(78,90);c.quadraticCurveTo(72,131,39,131);c.quadraticCurveTo(8,134,-7,112);c.lineTo(-40,70);c.quadraticCurveTo(-45,46,-13,60);c.closePath();stroke('#16628a',10);fill('#fffef4')
 });
 let msg=['ゆびで ながく なぞろう','ごはんを おくちへ はこぼう','あわを タッチしよう','ほしを タッチして みずを あてよう','かいを タッチして ひらこう','くらげを タッチして ならそう','タッチして ごはんを あげよう'][mode];
 let cy=[4,5].includes(mode)?H*(portrait?(mode===4?.43:.515):.515):mode===3?H*.5:171;
 pill(W/2,cy,msg.length*34+52,67,'#fff1ba');text(msg,W/2,cy+2,33);c.restore()
}
function frame(ms){
 t=ms/1000;dt=min(.045,t-last);last=t;
 c.setTransform(cv.width/W,0,0,cv.height/H,0,0);c.lineCap=c.lineJoin='round';
 sea();[drawing,dinner,orbs,fountain,hide,concert,aquarium,home][mode]();
 controls();particles();tutorial();if(S.won||S.encore!==undefined)gift();if(S.reset)resetDialog();requestAnimationFrame(frame)
}
function coord(e){let r=cv.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
// Transform taps into the same local coordinates used by the artwork.
function localPoint(x,y,a,scale){
 return [(x*cos(a)+y*sin(a))/scale,(y*cos(a)-x*sin(a))/scale]
}
function ellipseHit(x,y,w,h){return (x/w)**2+(y/h)**2<=1}
function snackHit(i,x,y){
 const [u,v]=localPoint(x,y,.12*sin(t*3+i),min(W*.12,H*.132)*.97/100);
 if(i===0){
  for(let k=-1;k<=1;k++)if(ellipseHit(...localPoint(u-k*18,v,k*.58,1),35,75))return true;
  return false
 }
 if(i===1)return ellipseHit(u,v-10,68,66)||ellipseHit(u-28,v+62,30,15)||(v>=-81&&v<=-42&&abs(u+(v+42)*7/34)<6);
 for(let j=0;j<6;j++)if(hypot(u-((j%3-1)*40+(j>2?5:0)),v-floor(j/3)*44+24)<=31)return true;
 return hypot(u,v-57)<=31||ellipseHit(u-8,v+61,29,12)
}
function shellHit(i,u,v){
 if(ellipseHit(u,v-35,99,36)||ellipseHit(u,v-29,94,28))return true;
 const open=S.open.has(i)?min(1,(t-S.open.get(i))*4):0;
 for(let j=-3;j<=3;j++){
  const [x,y]=localPoint(u,(v-24)/(1-open*.76),j*.34,1);
  if(ellipseHit(x,y+58,28,69))return true
 }
 return false
}
let jellyPixels;
function jellyHit(p,x,y){
 const [u,v]=localPoint(x-p.x,y-p.cy,p.a,p.w/512);
 const col=floor(256+u*p.dir),row=floor(256+v);
 if(col<0||row<0||col>=512||row>=512)return false;
 if(!jellyPixels){
  const mask=document.createElement('canvas');mask.width=mask.height=512;
  const ctx=mask.getContext('2d');
  ctx.drawImage(imgs[1],1024,512,512,512,0,0,512,512);
  jellyPixels=ctx.getImageData(0,0,512,512).data
 }
 return jellyPixels[(row*512+col)*4+3]>48
}
function playTarget(x,y){
 if(mode===1)for(let i=0;i<3;i++){
  const q=snackPos(i);
  if(!S.food.some(f=>f.i===i)&&snackHit((i+S.level)%3,x-q.x,y-q.y))return i
 }
 if(mode===4)for(let i=5;i>=0;i--){
  const q=shellPos(i);
  if(shellHit(i,(x-q.x)*100/q.r,(y-q.y)*100/q.r))return i
 }
 if(mode===5)for(let i=7;i>=0;i--)if(jellyHit(jellyFrame(i),x,y))return i;
 return -1
}
function use(x,y,p,start){
 if(S.won)return;
 if(mode===0)drawPath(x,y,start,p);
 if(mode===1)feed(x,y,p,start);
 if(mode===3)jet(x,y);
 if(mode===4&&start)find(x,y,p.target);
 if(mode===5)key(x,y,p,start);
 if(mode===6)tankTouch(x,y,p,start)
}
cv.onpointerdown=e=>{
 e.preventDefault();if(!ready)return;let [x,y]=coord(e);cv.setPointerCapture(e.pointerId);
 if(S.reset){resetTap(x,y);return}
 if(x>W-148&&y<146){muted=!muted;save();if(muted)audio?.suspend();else{sound();ping(5)}return}
 sound();
 if(mode!==7&&x<148&&y<146){ping(0);enter(7);return}
 if(mode===7){if(y>H-127){
  if(allStars()&&abs(x-W/2-245)<132&&abs(y-H+68)<43){S.reset=true;ping(2);return}
  if(abs(x-W/2+(allStars()?145:0))<233){enter(6);ping(5)}
  return
 }let i=nearest(x,y,cells,6);if(y<136){burst(x,y);ping(3);return}enter(i);ping(i,true);return}
 if(S.won){if(mode!==3&&t>S.won+.1&&abs(x-W/2)<274&&abs(y-H*.48)<312)enter(6);return}
 if(x<232&&y<146){S.demo=t+5;ping(4);return}
 if(mode===2){pop(x,y);return}
 let p={x,y};
 if(mode===1||mode===4||mode===5){
  p.target=playTarget(x,y);
  if(p.target<0)return
 }
 if(mode!==0)S.demo=0;
 hands.set(e.pointerId,p);use(x,y,p,true)
};
cv.onpointermove=e=>{let p=hands.get(e.pointerId);if(!p)return;let [x,y]=coord(e);
 x=limit(x,0,W);y=limit(y,0,H);if(near(x,y,p)<9)return;p.x=x;p.y=y;use(x,y,p,false)};
function release(e){let p=hands.get(e.pointerId);if(p?.path)swimStart(p.path);if(p?.food)p.food.until=t+.46;hands.delete(e.pointerId)}
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=release;
document.oncontextmenu=e=>e.preventDefault();
document.addEventListener('visibilitychange',()=>{for(let pointerId of hands.keys())release({pointerId});if(document.hidden)audio?.suspend();else if(!muted)audio?.resume()});
Promise.all(imgs.map(a=>a.decode())).then(()=>{document.querySelector('#load').remove();ready=true;enter(7);requestAnimationFrame(frame);if(location.protocol!=='file:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})}).catch(()=>document.querySelector('#load').textContent='もういちど ひらいてね')
