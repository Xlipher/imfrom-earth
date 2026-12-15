(function(){
'use strict';
var canvas=document.getElementById('game3d');
var ctx=canvas.getContext('2d');
var mini=document.getElementById('minimap');
var mctx=mini.getContext('2d');
var W=0,H=0,DPR=1;
function resize(){
  DPR=Math.min(window.devicePixelRatio||1,2);
  var r=canvas.getBoundingClientRect();
  W=r.width;H=r.height;
  canvas.width=W*DPR;canvas.height=H*DPR;
  ctx.setTransform(DPR,0,0,DPR,0,0);
}
window.addEventListener('resize',resize);

var player={x:0,y:26,z:190,hp:100,energy:100,xp:0,level:1,score:0,orbs:0,stamps:0,shield:0};
var best=Number(localStorage.getItem('imfrom-3d-ui-best')||0);
var camera={yaw:0.35,pitch:0.38,dist:430};
var paused=false,keys={},touchMove={},visited={},questStampGiven=false;
var party=[100,96,100,92];
var stars=[],orbs=[],planets=[
  {name:'Earth',label:'🌍 Earth',color:'#38bdf8',color2:'#22c55e',r:52,orbit:0,speed:0,angle:0,link:'/',text:'Home of the Earthlings. Im From Earth — for all civilians.'},
  {name:'Atom Universe',label:'⚛ Atom Universe',color:'#f5c542',color2:'#b45309',r:24,orbit:150,speed:0.00045,angle:0.4,link:'/atom-universe',text:'Fly as an atom to 5 playable Game Planets and earn Cosmic Stamps.'},
  {name:'2D MMORPG',label:'🎮 2D MMORPG',color:'#4ade80',color2:'#166534',r:22,orbit:205,speed:0.00034,angle:2.2,link:'/mmorpg',text:'Dawnmeadow Vale — 8 classes, capture, quests, Creator Space. Free Asset $0.'},
  {name:'Worlds',label:'🪐 Worlds',color:'#c084fc',color2:'#6d28d9',r:20,orbit:255,speed:0.00027,angle:4.1,link:'/worlds',text:'Game Planets and the aiDavid Galaxy. Every game its own world.'},
  {name:'Studio',label:'🎨 Studio',color:'#fbbf24',color2:'#92400e',r:19,orbit:300,speed:0.00022,angle:5.4,link:'/studio',text:'DavidsDesigns.Studio, live now through DavidsDesigns.xyz.'},
  {name:'The Davids',label:'-: The Davids',color:'#f87171',color2:'#7f1d1d',r:18,orbit:340,speed:0.00018,angle:1.3,link:'/davids',text:'Six AIs, six jobs, one Designer. Davidai pushes the limits.'}
];
for(var i=0;i<380;i++){stars.push({x:(Math.random()-0.5)*1400,y:(Math.random()-0.5)*900,z:(Math.random()-0.5)*1400,s:Math.random()*1.8+0.4});}
function spawnOrb(){
  var a=Math.random()*Math.PI*2,d=90+Math.random()*260;
  return {x:Math.cos(a)*d,y:(Math.random()-0.5)*130,z:Math.sin(a)*d,r:7,spin:Math.random()*6};
}
for(var j=0;j<14;j++)orbs.push(spawnOrb());

function $(id){return document.getElementById(id);}
function log(msg){
  var ul=$('gameLog'),li=document.createElement('li');
  li.textContent=msg;ul.insertBefore(li,ul.firstChild);
  while(ul.children.length>6)ul.removeChild(ul.lastChild);
}
function planetPos(p,t){
  if(p.orbit===0)return{x:0,y:0,z:0};
  var a=p.angle+t*p.speed;
  return{x:Math.cos(a)*p.orbit,y:Math.sin(a*1.7)*22,z:Math.sin(a)*p.orbit};
}
function project(p){
  var cy=Math.cos(camera.yaw),sy=Math.sin(camera.yaw),cp=Math.cos(camera.pitch),sp=Math.sin(camera.pitch);
  var x=p.x*cy-p.z*sy;
  var z=p.x*sy+p.z*cy;
  var y=p.y*cp-z*sp;
  var z2=p.y*sp+z*cp;
  var depth=camera.dist+z2;
  if(depth<30)return null;
  var scale=620/depth;
  return{x:W/2+x*scale,y:H/2-y*scale,scale:scale,depth:depth};
}
function drawSphere(p,pos,t){
  var s=project(pos);if(!s)return null;
  var r=Math.max(4,p.r*s.scale);
  var g=ctx.createRadialGradient(s.x-r*0.35,s.y-r*0.4,r*0.1,s.x,s.y,r);
  g.addColorStop(0,'#ffffff');g.addColorStop(0.25,p.color);g.addColorStop(1,p.color2);
  ctx.beginPath();ctx.arc(s.x,s.y,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
  ctx.strokeStyle='rgba(245,197,66,.85)';ctx.lineWidth=2;ctx.stroke();
  if(p.name==='Earth'){
    ctx.save();ctx.beginPath();ctx.arc(s.x,s.y,r,0,Math.PI*2);ctx.clip();
    ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1;
    for(var k=-3;k<=3;k++){
      ctx.beginPath();ctx.ellipse(s.x,s.y+k*r/3.4,r,Math.max(2,r*0.18),0,0,Math.PI*2);ctx.stroke();
      var off=Math.sin(t*0.0004+k)*r*0.25;
      ctx.beginPath();ctx.ellipse(s.x+off,s.y,Math.max(3,r*0.34),r,0,0,Math.PI*2);ctx.stroke();
    }
    ctx.fillStyle='rgba(34,197,94,.75)';
    ctx.beginPath();ctx.ellipse(s.x-r*0.3,s.y-r*0.15,r*0.34,r*0.2,-0.5,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(s.x+r*0.32,s.y+r*0.22,r*0.28,r*0.17,0.4,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle='#fff';ctx.font='900 '+Math.max(11,Math.min(17,r*0.42))+'px system-ui';
  ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=6;
  ctx.fillText(p.label,s.x,s.y-r-9);ctx.shadowBlur=0;
  p.screen={x:s.x,y:s.y,r:r};
  return s;
}
function drawOrbit(p){
  if(!p.orbit)return;
  ctx.beginPath();var started=false;
  for(var a=0;a<=Math.PI*2+0.1;a+=0.12){
    var s=project({x:Math.cos(a)*p.orbit,y:Math.sin(a*1.7)*22,z:Math.sin(a)*p.orbit});
    if(!s){started=false;continue;}
    if(!started){ctx.moveTo(s.x,s.y);started=true;}else ctx.lineTo(s.x,s.y);
  }
  ctx.strokeStyle='rgba(245,197,66,.22)';ctx.lineWidth=1;ctx.stroke();
}
function drawPlayer(t){
  var s=project(player);if(!s)return;
  var r=13*s.scale+7;
  ctx.save();ctx.translate(s.x,s.y);
  if(player.shield>0){ctx.beginPath();ctx.arc(0,0,r*2.1,0,Math.PI*2);ctx.strokeStyle='rgba(56,189,248,.85)';ctx.lineWidth=3;ctx.stroke();}
  ctx.strokeStyle='#f5c542';ctx.lineWidth=2.5;
  for(var k=0;k<3;k++){
    ctx.save();ctx.rotate(t*0.0012+k*Math.PI*2/3);
    ctx.beginPath();ctx.ellipse(0,0,r*1.9,r*0.62,0,0,Math.PI*2);ctx.stroke();
    var ex=Math.cos(t*0.004+k*2)*r*1.9,ey=Math.sin(t*0.004+k*2)*r*0.62;
    ctx.beginPath();ctx.arc(ex,ey,4,0,Math.PI*2);ctx.fillStyle='#38bdf8';ctx.fill();
    ctx.restore();
  }
  var g=ctx.createRadialGradient(-r*0.3,-r*0.3,2,0,0,r);
  g.addColorStop(0,'#fff7cc');g.addColorStop(0.5,'#f5c542');g.addColorStop(1,'#92400e');
  ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
  ctx.fillStyle='#111';ctx.font='950 '+Math.max(11,r*0.72)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(':-:',0,1);
  ctx.restore();
}
function drawMini(t){
  var c=150;mctx.clearRect(0,0,300,300);
  mctx.fillStyle='rgba(2,6,23,.9)';mctx.beginPath();mctx.arc(c,c,148,0,Math.PI*2);mctx.fill();
  mctx.strokeStyle='rgba(245,197,66,.35)';
  [55,95,135].forEach(function(r){mctx.beginPath();mctx.arc(c,c,r,0,Math.PI*2);mctx.stroke();});
  function mp(p){return{x:c+p.x*0.38,y:c+p.z*0.38};}
  orbs.forEach(function(o){var q=mp(o);mctx.fillStyle='#f5c542';mctx.beginPath();mctx.arc(q.x,q.y,3,0,Math.PI*2);mctx.fill();});
  planets.forEach(function(p){var q=mp(planetPos(p,t));mctx.fillStyle=p.color;mctx.beginPath();mctx.arc(q.x,q.y,p.name==='Earth'?9:6,0,Math.PI*2);mctx.fill();});
  var q=mp(player);mctx.fillStyle='#fff';mctx.strokeStyle='#f5c542';mctx.lineWidth=3;
  mctx.beginPath();mctx.arc(q.x,q.y,7,0,Math.PI*2);mctx.fill();mctx.stroke();
  mctx.fillStyle='#ffe08a';mctx.font='900 22px system-ui';mctx.textAlign='center';mctx.fillText('N',c,30);
}
function gainXP(n){
  player.xp+=n;
  while(player.xp>=player.level*100){
    player.xp-=player.level*100;player.level++;player.hp=100;player.energy=100;
    log('⬆ Level '+player.level+'! The Designer grows stronger. !:-:!');
  }
}
function updateHUD(){
  $('hpBar').style.width=player.hp+'%';$('hpText').textContent=Math.round(player.hp)+' / 100 HP';
  $('energyBar').style.width=player.energy+'%';$('energyText').textContent=Math.round(player.energy)+' Energy';
  var need=player.level*100;
  $('xpBar').style.width=(player.xp/need*100)+'%';$('xpText').textContent=player.xp+' / '+need+' XP';
  $('level').textContent=player.level;$('score').textContent=player.score;
  $('orbs').textContent=player.orbs;$('stamps').textContent=player.stamps;
  $('invOrbs').textContent=player.orbs;$('invStamps').textContent=player.stamps;
  $('charLevel').textContent=player.level;$('charScore').textContent=player.score;$('bestScore').textContent=best;
  party.forEach(function(v,i){$('party'+i).style.width=v+'%';$('partyHp'+i).textContent=Math.round(v);});
  var vcount=Object.keys(visited).length;
  $('questOrbs').textContent='Collect 10 Cosmic Orbs ('+Math.min(player.orbs,10)+'/10)';
  $('questOrbs').className=player.orbs>=10?'quest-done':'';
  $('questPlanets').textContent='Visit 3 Game Planets ('+Math.min(vcount,3)+'/3)';
  $('questPlanets').className=vcount>=3?'quest-done':'';
  $('questLevel').className=player.level>=3?'quest-done':'';
  if(!questStampGiven&&player.orbs>=10&&vcount>=3&&player.level>=3){
    questStampGiven=true;player.stamps++;player.score+=500;
    log('🏅 Quest complete: First Flight! Cosmic Stamp earned.');
  }
  if(player.score>best){best=player.score;localStorage.setItem('imfrom-3d-ui-best',String(best));}
}
var abilities=[
  {icon:'⚡',name:'Boost',cd:0,max:0,run:function(){player.energy=Math.min(100,player.energy+45);log('⚡ Boost charged.');}},
  {icon:'🛡',name:'Shield',cd:0,max:600,run:function(){player.shield=600;log('🛡 Paladin shield up.');}},
  {icon:'✨',name:'Heal',cd:0,max:600,run:function(){player.hp=Math.min(100,player.hp+35);party=party.map(function(v){return Math.min(100,v+18);});log('✨ Priest heals the party.');}},
  {icon:'📡',name:'Scan',cd:0,max:300,run:function(){player.score+=25;gainXP(15);log('📡 Scan complete: '+Object.keys(visited).length+' planets visited.');}},
  {icon:'🌍',name:'Warp',cd:0,max:600,run:function(){player.x=0;player.y=34;player.z=185;log('🌍 Warped home to Earth.');}},
  {icon:'🏅',name:'Stamp',cd:0,max:900,run:function(){if(player.orbs>=5){player.orbs-=5;player.stamps++;player.score+=150;log('🏅 5 Orbs forged into a Cosmic Stamp.');}else log('🏅 Need 5 Orbs to forge a Stamp.');}},
  {icon:'!:■:!',name:'Push',cd:0,max:900,run:function(){gainXP(40);player.score+=75;log('!:■:! Davidai: Push · Prove · Expand.');}},
  {icon:'⏸',name:'Pause',cd:0,max:0,run:function(){togglePanel('pausePanel');}}
];
var bar=$('abilityBar');
abilities.forEach(function(a,i){
  var b=document.createElement('button');b.className='slot';b.type='button';
  b.innerHTML='<span class="key">'+(i+1)+'</span>'+a.icon+'<small>'+a.name+'</small>';
  b.title=a.name+' ['+(i+1)+']';
  b.onclick=function(){useAbility(i);};
  bar.appendChild(b);a.el=b;
});
function useAbility(i){
  var a=abilities[i];if(!a||a.cd>0||paused&&i!==7)return;
  a.run();a.cd=a.max;updateHUD();
}
function closePanels(){
  document.querySelectorAll('.panel').forEach(function(p){p.classList.remove('show');});
  paused=false;$('pauseBtn').textContent='⏸ Pause [Esc]';
}
function togglePanel(id){
  var p=$(id),was=p.classList.contains('show');
  closePanels();
  if(!was){p.classList.add('show');paused=true;$('pauseBtn').textContent='▶ Resume [Esc]';}
}
document.querySelectorAll('[data-panel]').forEach(function(b){b.onclick=function(){togglePanel(b.getAttribute('data-panel'));};});
document.querySelectorAll('[data-close]').forEach(function(b){b.onclick=closePanels;});
$('pauseBtn').onclick=function(){togglePanel('pausePanel');};

window.addEventListener('keydown',function(e){
  var k=e.key.toLowerCase();keys[k]=true;
  if(e.key===' '){keys.space=true;e.preventDefault();}
  if(k>='1'&&k<='8')useAbility(Number(k)-1);
  if(k==='i')togglePanel('inventoryPanel');
  if(k==='c')togglePanel('characterPanel');
  if(k==='m')togglePanel('mapPanel');
  if(k==='q')togglePanel('questPanel');
  if(e.key==='Escape')togglePanel('pausePanel');
});
window.addEventListener('keyup',function(e){keys[e.key.toLowerCase()]=false;if(e.key===' ')keys.space=false;});

var dragging=false,lastX=0,lastY=0,moved=0;
canvas.addEventListener('pointerdown',function(e){dragging=true;moved=0;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',function(e){
  if(!dragging)return;
  var dx=e.clientX-lastX,dy=e.clientY-lastY;moved+=Math.abs(dx)+Math.abs(dy);
  camera.yaw+=dx*0.006;camera.pitch=Math.max(-1.1,Math.min(1.25,camera.pitch+dy*0.005));
  lastX=e.clientX;lastY=e.clientY;
});
canvas.addEventListener('pointerup',function(e){
  dragging=false;
  if(moved>6)return;
  var r=canvas.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;
  for(var i=planets.length-1;i>=0;i--){
    var p=planets[i];
    if(p.screen&&Math.hypot(mx-p.screen.x,my-p.screen.y)<=Math.max(26,p.screen.r+8)){
      $('targetName').textContent=p.label;
      $('targetText').textContent=p.text;
      $('targetLink').href=p.link;
      $('targetLink').textContent='Enter '+p.name;
      $('targetFrame').classList.add('show');
      log('🎯 Target locked: '+p.name);
      return;
    }
  }
  $('targetFrame').classList.remove('show');
});
canvas.addEventListener('wheel',function(e){e.preventDefault();camera.dist=Math.max(230,Math.min(760,camera.dist+e.deltaY*0.45));},{passive:false});
document.querySelectorAll('[data-move]').forEach(function(b){
  var m=b.getAttribute('data-move');
  b.addEventListener('pointerdown',function(e){e.preventDefault();touchMove[m]=true;});
  ['pointerup','pointerleave','pointercancel'].forEach(function(ev){b.addEventListener(ev,function(){touchMove[m]=false;});});
});

var last=performance.now(),frame=0;
function tick(now){
  requestAnimationFrame(tick);
  var dt=Math.min(50,now-last);last=now;frame++;
  if(!W)resize();
  var bg=ctx.createRadialGradient(W/2,H/2,50,W/2,H/2,Math.max(W,H));
  bg.addColorStop(0,'#0b1e4b');bg.addColorStop(0.55,'#020617');bg.addColorStop(1,'#000');
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  stars.forEach(function(s){
    var q=project(s);if(!q)return;
    ctx.fillStyle='rgba(255,255,255,'+Math.min(1,q.scale)+')';
    ctx.beginPath();ctx.arc(q.x,q.y,s.s*q.scale,0,Math.PI*2);ctx.fill();
  });
  planets.forEach(drawOrbit);
  var drawList=[];
  planets.forEach(function(p){var pos=planetPos(p,now);var q=project(pos);drawList.push({type:'planet',p:p,pos:pos,depth:q?q.depth:9999});});
  orbs.forEach(function(o){var q=project(o);drawList.push({type:'orb',o:o,depth:q?q.depth:9999});});
  var pq=project(player);drawList.push({type:'player',depth:pq?pq.depth:9999});
  drawList.sort(function(a,b){return b.depth-a.depth;});
  drawList.forEach(function(item){
    if(item.type==='planet')drawSphere(item.p,item.pos,now);
    else if(item.type==='player')drawPlayer(now);
    else{
      var s=project(item.o);if(!s)return;
      var r=Math.max(3,item.o.r*s.scale*(1+Math.sin(now*0.006+item.o.spin)*0.18));
      var g=ctx.createRadialGradient(s.x,s.y,1,s.x,s.y,r*2.4);
      g.addColorStop(0,'rgba(255,247,204,1)');g.addColorStop(0.35,'rgba(245,197,66,.95)');g.addColorStop(1,'rgba(245,197,66,0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(s.x,s.y,r*2.4,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff7cc';ctx.beginPath();ctx.arc(s.x,s.y,r*0.55,0,Math.PI*2);ctx.fill();
    }
  });
  drawMini(now);

  if(paused)return;
  var speed=(keys.space||touchMove.boost)&&player.energy>0?0.34:0.17;
  if((keys.space||touchMove.boost)&&player.energy>0)player.energy=Math.max(0,player.energy-dt*0.045);
  else player.energy=Math.min(100,player.energy+dt*0.018);
  var fwdX=-Math.sin(camera.yaw),fwdZ=-Math.cos(camera.yaw);
  var rightX=Math.cos(camera.yaw),rightZ=-Math.sin(camera.yaw);
  var mx=0,mz=0;
  if(keys.w||touchMove.forward){mx+=fwdX;mz+=fwdZ;}
  if(keys.s||touchMove.back){mx-=fwdX;mz-=fwdZ;}
  if(keys.d||touchMove.right){mx+=rightX;mz+=rightZ;}
  if(keys.a||touchMove.left){mx-=rightX;mz-=rightZ;}
  var len=Math.hypot(mx,mz)||1;
  player.x+=mx/len*speed*dt;player.z+=mz/len*speed*dt;
  if(keys.r)player.y+=speed*dt;
  if(keys.f)player.y-=speed*dt;
  var distHome=Math.hypot(player.x,player.z);
  if(distHome>390){player.x*=390/distHome;player.z*=390/distHome;log('🧭 Edge of the known galaxy. Turn back, Earthling.');}
  player.y=Math.max(-120,Math.min(150,player.y));
  if(player.shield>0)player.shield-=dt;
  abilities.forEach(function(a){
    if(a.cd>0)a.cd-=dt;
    a.el.classList.toggle('cooldown',a.cd>0);
  });
  for(var i=orbs.length-1;i>=0;i--){
    var o=orbs[i];
    if(Math.hypot(player.x-o.x,player.y-o.y,player.z-o.z)<34){
      orbs.splice(i,1);orbs.push(spawnOrb());
      player.orbs++;player.score+=50;gainXP(25);
      log('🔮 Cosmic Orb collected ('+player.orbs+'). +50 score.');
    }
  }
  planets.forEach(function(p){
    if(p.name==='Earth')return;
    var pos=planetPos(p,now);
    if(!visited[p.name]&&Math.hypot(player.x-pos.x,player.y-pos.y,player.z-pos.z)<p.r+42){
      visited[p.name]=true;player.score+=100;gainXP(35);
      log('🪐 Visited '+p.name+'! +100 score.');
    }
  });
  if(frame%90===0){
    party=party.map(function(v){return Math.max(55,Math.min(100,v+(Math.random()*8-4)));});
    if(player.hp<100)player.hp=Math.min(100,player.hp+1);
  }
  if(frame%6===0)updateHUD();
}
resize();
log(':-: Welcome, Earthling #1. Fly with W A S D.');
log('🔮 Collect golden Cosmic Orbs.');
log('🪐 Click a planet to target it.');
updateHUD();
requestAnimationFrame(tick);
})();
