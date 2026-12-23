import{buildTrack,SEG_LEN,ROAD_W,wrap}from'./track.js';
import{makeKarts,rankOf}from'./karts.js';
import{sfx}from'./audio.js';
const cv=document.getElementById('game'),ctx=cv.getContext('2d'),W=1280,H=800;
const track=buildTrack(),TRACK_LEN=track.length*SEG_LEN,MAX=12000;
let karts=makeKarts(),player=karts[0],state='grid',count=3.6,time=0,keys={},msg='',msgT=0,drift=0;
const q=new URLSearchParams(location.search),shot=q.get('shot');
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key==='Enter'&&state!=='race')start();if(e.key===' '){useItem();e.preventDefault()}});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
cv.addEventListener('click',()=>{if(state!=='race')start();else useItem()});
function start(){karts=makeKarts();player=karts[0];state='count';count=3.6;time=0;msg=''}
function useItem(){if(state!=='race'||!player.item)return;const it=player.item;player.item=null;
 if(it==='BOOST'){player.speed=MAX*1.45;sfx.boost();flash('TURBO!')}
 if(it==='SHELL'){const ahead=rankOf(karts).find(k=>k!==player&&(k.lap*TRACK_LEN+k.z)>(player.lap*TRACK_LEN+player.z));if(ahead){ahead.spin=1.4;ahead.speed*=0.25;flash('SHELL HIT '+ahead.name+'!')}sfx.spin()}
 if(it==='STAR'){player.star=4;flash('STAR POWER!');sfx.lap()}}
function flash(t){msg=t;msgT=2}
function segAt(z){return track[Math.floor(wrap(z,TRACK_LEN)/SEG_LEN)%track.length]}
function update(dt){msgT-=dt;
 if(state==='count'){count-=dt;if(count<=0){state='race';flash('GO!')}return}
 if(state!=='race')return;time+=dt;
 const seg=segAt(player.z),off=Math.abs(player.x)>1;
 const accel=(keys.arrowup||keys.w)?5200:0,brake=(keys.arrowdown||keys.s)?9000:0;
 player.speed+=accel*dt-brake*dt-(off?2600*dt:600*dt);
 if(player.star>0){player.star-=dt;player.speed=Math.max(player.speed,MAX*1.25)}
 player.speed=Math.max(0,Math.min(MAX*1.5,player.speed));
 const steer=((keys.arrowleft||keys.a)?-1:0)+((keys.arrowright||keys.d)?1:0);
 drift=(keys.shift&&steer&&player.speed>MAX*0.45)?steer:0;
 player.x+=steer*dt*(1.5+player.speed/MAX)*(drift?1.7:1)-seg.curve*dt*player.speed/MAX*0.55;
 player.x=Math.max(-2.2,Math.min(2.2,player.x));
 if(drift&&Math.random()<dt*8)player.speed=Math.min(MAX*1.3,player.speed+700);
 move(player,dt);
 for(const it of seg.items)if(!it.taken&&Math.abs(it.x-player.x)<0.35&&player.speed>500){it.taken=true;player.item=['BOOST','SHELL','STAR'][Math.floor(Math.random()*3)];flash('ITEM: '+player.item+'  [SPACE]');sfx.pickup();setTimeout(()=>it.taken=false,6000)}
 if(seg.boost&&Math.abs(player.x)<0.8&&player.speed>500){player.speed=MAX*1.4;sfx.boost()}
 for(const k of karts.slice(1)){if(k.finished)continue;
  if(k.spin>0){k.spin-=dt;k.speed=Math.max(800,k.speed-5000*dt)}
  else{const gap=(player.lap*TRACK_LEN+player.z)-(k.lap*TRACK_LEN+k.z);
   const target=MAX*k.skill*(gap>9000?1.09:gap<-9000?0.93:1);
   k.speed+=(target-k.speed)*dt*0.5;
   k.x+=Math.sin(time*0.7+k.phase)*dt*0.7-segAt(k.z).curve*dt*0.25;k.x=Math.max(-0.85,Math.min(0.85,k.x))}
  move(k,dt)}
 if(player.lap>3){state='finish';sfx.win()}}
function move(k,dt){k.z+=k.speed*dt;if(k.z>=TRACK_LEN){k.z-=TRACK_LEN;k.lap++;if(k===player&&k.lap<=3){flash('LAP '+k.lap+' / 3');sfx.lap()}}if(k.lap>3&&!k.finished)k.finished=time}
function project(z,x,y,camZ,camX,camY){const dz=z-camZ;if(dz<10)return null;const scale=900/dz;return{x:W/2+scale*(x-camX),y:H*0.58+scale*260,w:scale*ROAD_W/5,scale}}
function poly(x1,y1,x2,y2,x3,y3,x4,y4,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x3,y3);ctx.lineTo(x4,y4);ctx.fill()}
function drawKart(x,y,s,color,name,spin){ctx.save();ctx.translate(x,y);if(spin)ctx.rotate(Math.sin(time*18)*0.5);
 ctx.fillStyle='#111';for(const[wx,wy]of[[-1,.25],[1,.25],[-.9,-.45],[.9,-.45]])ctx.fillRect(wx*s-14*s/50,wy*s,28*s/50,20*s/50);
 ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(-s,-s*0.55,s*2,s*0.95,s*0.25);ctx.fill();
 ctx.fillStyle='#fff3';ctx.fillRect(-s*0.7,-s*0.45,s*1.4,s*0.18);
 ctx.fillStyle='#26324d';ctx.beginPath();ctx.arc(0,-s*0.62,s*0.42,0,7);ctx.fill();
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,-s*0.72,s*0.34,Math.PI,0);ctx.fill();
 ctx.fillStyle='#fff';ctx.font=`bold ${Math.max(11,s*0.34)}px sans-serif`;ctx.textAlign='center';ctx.fillText(name,0,s*0.72);ctx.restore()}
function render(){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2b4c9b');g.addColorStop(.55,'#ff9e64');g.addColorStop(.62,'#1d7a5f');g.addColorStop(1,'#14532d');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#ffd166';ctx.beginPath();ctx.arc(1050,150,62,0,7);ctx.fill();
 ctx.fillStyle='#ffffffcc';for(let i=0;i<7;i++){ctx.beginPath();ctx.ellipse(120+i*180,90+(i%3)*45,85,24,0,0,7);ctx.fill()}
 ctx.fillStyle='#17365d';for(let i=0;i<9;i++)ctx.fillRect(i*150,330-(i%4)*55,95,180);
 ctx.fillStyle='#ffe9a8';for(let i=0;i<70;i++)ctx.fillRect((i*173)%W,300+(i*47)%150,7,9);
 const base=Math.floor(wrap(player.z,TRACK_LEN)/SEG_LEN),camZ=player.z-900,camX=player.x*900;let curveX=0,curveDx=0;
 let maxY=H;const drawn=[];const offs=[];{let cx=0,dx=0;for(let n=0;n<=56;n++){offs.push(cx*3);dx+=track[(base+n)%track.length].curve*2.2;cx+=dx}}
 for(let n=55;n>=0;n--){const idx=(base+n)%track.length,seg=track[idx],z1=(base+n)*SEG_LEN,z2=z1+SEG_LEN;
  const p1=project(z1,offs[n],0,camZ,camX,0),p2=project(z2,offs[n+1],0,camZ,camX,0);
  if(!p1||!p2)continue;
  const alt=Math.floor((base+n)/3)%2;
  ctx.fillStyle=alt?'#1f9d63':'#178a55';ctx.fillRect(0,p2.y,W,p1.y-p2.y);
  poly(p1.x-p1.w*1.18,p1.y,p1.x+p1.w*1.18,p1.y,p2.x+p2.w*1.18,p2.y,p2.x-p2.w*1.18,p2.y,alt?'#e63946':'#f1fa8c');
  poly(p1.x-p1.w,p1.y,p1.x+p1.w,p1.y,p2.x+p2.w,p2.y,p2.x-p2.w,p2.y,alt?'#3d405b':'#454a68');
  if(alt)poly(p1.x-p1.w*.03,p1.y,p1.x+p1.w*.03,p1.y,p2.x+p2.w*.03,p2.y,p2.x-p2.w*.03,p2.y,'#fff');
  if(idx===0)for(let c=0;c<8;c++)poly(p1.x-p1.w+c*p1.w/4,p1.y,p1.x-p1.w+(c+1)*p1.w/4,p1.y,p2.x-p2.w+(c+1)*p2.w/4,p2.y,p2.x-p2.w+c*p2.w/4,p2.y,c%2?'#111':'#fff');
  if(seg.boost)poly(p1.x-p1.w*.7,p1.y,p1.x+p1.w*.7,p1.y,p2.x+p2.w*.7,p2.y,p2.x-p2.w*.7,p2.y,'#00e5ff');
  drawn.push({seg,p1,p2,idx})}
 for(const d of drawn){for(const it of d.seg.items)if(!it.taken){const x=d.p1.x+it.x*d.p1.w,y=d.p1.y-18*d.p1.scale;ctx.fillStyle='#ffd60a';ctx.save();ctx.translate(x,y);ctx.rotate(time*2);const s=Math.max(5,22*d.p1.scale);ctx.fillRect(-s/2,-s/2,s,s);ctx.fillStyle='#e63946';ctx.font=`bold ${s}px sans-serif`;ctx.textAlign='center';ctx.fillText('?',0,s*0.36);ctx.restore()}
  for(const sp of d.seg.sprites){const x=d.p1.x+sp.x*d.p1.w,y=d.p1.y,s=Math.max(4,55*d.p1.scale);
   if(sp.kind==='tree'){ctx.fillStyle='#6b4226';ctx.fillRect(x-s*.08,y-s,s*.16,s);ctx.fillStyle='#0b6e4f';ctx.beginPath();ctx.arc(x,y-s*1.15,s*.65,0,7);ctx.fill()}
   else if(sp.kind==='lamp'){ctx.fillStyle='#222';ctx.fillRect(x-2,y-s*1.5,4,s*1.5);ctx.fillStyle='#ffe66d';ctx.beginPath();ctx.arc(x,y-s*1.55,s*.18,0,7);ctx.fill()}
   else{ctx.fillStyle=sp.kind==='sign'?'#118ab2':'#b5651d';ctx.fillRect(x-s*.5,y-s,s,s*.7)}}}
 const vis=karts.slice(1).map(k=>{let dz=(k.lap-player.lap)*TRACK_LEN+k.z-player.z;return{k,dz}}).filter(o=>o.dz>-500&&o.dz<11000).sort((a,b)=>b.dz-a.dz);
 for(const{k,dz}of vis){const p=project(player.z+dz,k.x*900,0,player.z-900,camX,0);if(p)drawKart(p.x,p.y,Math.max(12,95*p.scale),k.color,k.name,k.spin>0)}
 drawKart(W/2+(drift?-26:0),H-118,92,player.color,'YOU',false);
 if(player.star>0){ctx.strokeStyle='#ffd60a';ctx.lineWidth=6;ctx.beginPath();ctx.arc(W/2,H-150,105,0,7);ctx.stroke()}
 hud()}
function hud(){const rank=rankOf(karts).indexOf(player)+1;
 ctx.fillStyle='#000a';ctx.beginPath();ctx.roundRect(18,16,430,118,18);ctx.fill();
 ctx.fillStyle='#fff';ctx.font='900 44px sans-serif';ctx.textAlign='left';
 ctx.fillText(`LAP ${Math.min(3,player.lap)}/3   POS ${rank}/8`,36,68);
 ctx.font='700 27px sans-serif';ctx.fillText(`TIME ${time.toFixed(1)}s   ${Math.round(player.speed/55)} km/h`,36,112);
 ctx.fillStyle='#000a';ctx.beginPath();ctx.roundRect(W-330,16,312,92,18);ctx.fill();
 ctx.fillStyle='#ffd60a';ctx.font='900 34px sans-serif';ctx.fillText(player.item?'ITEM: '+player.item:'ITEM: —',W-306,58);
 ctx.fillStyle='#fff';ctx.font='600 21px sans-serif';ctx.fillText('SPACE use · SHIFT drift',W-306,90);
 ctx.fillStyle='#0009';ctx.beginPath();ctx.roundRect(18,H-205,205,178,14);ctx.fill();
 ctx.font='700 20px sans-serif';rankOf(karts).forEach((k,i)=>{ctx.fillStyle=k.color;ctx.fillText(`${i+1}. ${k.name}`,34,H-172+i*21)});
 if(msgT>0){ctx.fillStyle='#ffd60a';ctx.font='900 58px sans-serif';ctx.textAlign='center';ctx.fillText(msg,W/2,190)}
 if(state==='grid')overlay('NEON HARBOR KART','8 karts · 3 laps · items, shells, stars & turbo pads','WASD / Arrows drive · SHIFT drift · SPACE item','ENTER or CLICK to race');
 if(state==='count')overlay(String(Math.ceil(count)),'On the grid — get ready','','');
 if(state==='finish'){const r=rankOf(karts).indexOf(player)+1;overlay(r===1?'🏆 YOU WIN!':'FINISHED P'+r,`Time ${time.toFixed(1)}s · crossed the line ${r===1?'first':''}`,'ENTER to race again','')}}
function overlay(a,b,c,d){ctx.fillStyle='#081126b8';ctx.fillRect(0,0,W,H);ctx.textAlign='center';
 ctx.fillStyle='#ffd60a';ctx.font='900 82px sans-serif';ctx.fillText(a,W/2,300);
 ctx.fillStyle='#fff';ctx.font='700 34px sans-serif';ctx.fillText(b,W/2,380);ctx.font='600 27px sans-serif';ctx.fillText(c,W/2,445);ctx.fillText(d,W/2,505)}
if(shot==='grid'){state='grid'}
if(shot==='race'){state='race';time=42;player.z=26000;player.lap=2;player.speed=MAX*0.92;player.item='SHELL';player.x=0;karts.forEach((k,i)=>{k.z=player.z+1200+i*1500;k.lap=2;k.speed=MAX*0.85});msg='LAP 2 / 3';msgT=9}
if(shot==='item'){state='race';time=18;player.z=12500;player.speed=MAX;player.item='BOOST';player.x=0;karts.forEach((k,i)=>{k.z=player.z+(i-3)*1800;k.speed=MAX*0.9});msg='ITEM: BOOST';msgT=9}
if(shot==='finish'){state='finish';time=96.4;player.lap=4;player.z=400;karts.forEach((k,i)=>{k.lap=i?3:4;k.z=TRACK_LEN-3000-i*2500})}
let last=performance.now();function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!shot)update(dt);render();requestAnimationFrame(frame)}requestAnimationFrame(frame);
