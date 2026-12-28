import * as THREE from 'three';
import { buildWorld, makePerson } from './world.js';
import './style.css';

const mount=document.querySelector('#game');
const scene=new THREE.Scene();scene.background=new THREE.Color('#a9c2c2');scene.fog=new THREE.FogExp2('#a9c2c2',.0036);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,420);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;mount.appendChild(renderer.domElement);
const hemi=new THREE.HemisphereLight('#d5e5e5','#776a51',2.05);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffe0b0',3.2);sun.position.set(-42,65,38);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;sun.shadow.bias=-.0002;scene.add(sun);
const fill=new THREE.DirectionalLight('#b7d0de',.52);fill.position.set(45,28,-52);scene.add(fill);

const world=buildWorld(scene);
const player=makePerson(scene,0,13,'#355d56','#303536',1);

const rainCount=700,rainGeo=new THREE.BufferGeometry(),rainPos=new Float32Array(rainCount*3);
for(let i=0;i<rainCount;i++){rainPos[i*3]=(Math.random()-.5)*95;rainPos[i*3+1]=Math.random()*35;rainPos[i*3+2]=(Math.random()-.5)*100;}
rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:'#d2e4e9',size:.075,transparent:true,opacity:.58}));rain.visible=false;scene.add(rain);

const $=s=>document.querySelector(s);
const hud={start:$('#start-screen'),play:$('#play-button'),missionTitle:$('#mission-title'),missionCopy:$('#mission-copy'),missionStep:$('#mission-step'),progress:$('.mission-progress i'),energyNum:$('#energy-num'),energyBar:$('#energy-bar'),hungerNum:$('#hunger-num'),hungerBar:$('#hunger-bar'),cash:$('#cash'),clock:$('#clock'),weather:$('#weather-label'),weatherIcon:$('#weather-icon'),interaction:$('#interaction'),interactionText:$('#interaction-text'),dialogue:$('#dialogue'),dialogueText:$('#dialogue-text'),dialogueNext:$('#dialogue-next'),toast:$('#toast'),map:$('#map')};
const state={started:false,paused:false,hunger:28,energy:86,cash:240,mission:0,inCar:false,interior:false,yaw:0,pitch:.16,dayTime:8.4,weatherMode:0,weatherTimer:75,toastTimer:0,walkTime:0,jumpVelocity:0,dialogueIndex:0,dialogueLines:null};
const missions=[['A fresh start','Talk to Doña Lupita at the corner stand.','YOUR FIRST DAY IN THE BARRIO'],['A taste of home','Pick up tacos at La Esquina.','A LITTLE COMFORT FOOD'],['A new view','Take the red car for a drive through town.','GET TO KNOW THE NEIGHBORHOOD'],['Barrio corazón','Your day is just getting started. Explore the city, eat well, and meet your neighbors.','THE CITY IS YOURS']];
function setMission(n){state.mission=Math.min(n,3);hud.missionTitle.textContent=missions[state.mission][0];hud.missionCopy.textContent=missions[state.mission][1];hud.missionStep.textContent=missions[state.mission][2];hud.progress.style.width=['29%','58%','82%','100%'][state.mission];}
function showToast(text){hud.toast.textContent=text;hud.toast.classList.add('show');state.toastTimer=2.8;}
let audioCtx;
function chirp(freq=560,duration=.08){try{audioCtx??=new AudioContext();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.035,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration);}catch{}}
function openDialogue(lines){state.paused=true;state.dialogueIndex=0;state.dialogueLines=lines;hud.dialogueText.textContent=lines[0];hud.dialogue.classList.add('open');hud.interaction.classList.remove('visible');chirp(490,.12);}
function advanceDialogue(){state.dialogueIndex++;if(state.dialogueIndex>=state.dialogueLines.length){hud.dialogue.classList.remove('open');state.paused=false;if(state.mission===0){setMission(1);showToast('Doña Lupita: La Esquina is just down the street.');}else showToast('Doña Lupita: Come by anytime, mijo.');return;}hud.dialogueText.textContent=state.dialogueLines[state.dialogueIndex];chirp(630,.08);}
hud.dialogueNext.addEventListener('click',advanceDialogue);hud.play.addEventListener('click',()=>{state.started=true;hud.start.classList.add('hidden');chirp(420,.11);showToast('Welcome to Barrio del Sol, Chalvarez.');});

const keys={};
addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='KeyE'&&!e.repeat)interact();if(e.code==='KeyF'&&!e.repeat)toggleCar();if(e.code==='Space'&&!e.repeat&&state.started&&!state.paused&&!state.inCar&&!state.interior&&player.position.y<=.01)state.jumpVelocity=7.4;if(e.code==='Escape'&&state.started){state.paused=!state.paused;showToast(state.paused?'Paused — press Escape to continue.':'Back in the barrio.');}});
addEventListener('keyup',e=>keys[e.code]=false);
let dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging||!state.started||state.paused)return;state.yaw-=(e.clientX-lastX)*.004;state.pitch=THREE.MathUtils.clamp(state.pitch+(e.clientY-lastY)*.003,-.15,.58);lastX=e.clientX;lastY=e.clientY;});

function distance(a,b){return Math.hypot(a.position.x-b.x,a.position.z-b.z)}
function toggleCar(){
  if(!state.started||state.paused)return;
  if(state.inCar){
    state.inCar=false;player.visible=true;world.ride.visible=true;
    player.position.set(world.ride.position.x+2.2,0,world.ride.position.z);showToast('You stepped out of the car.');return;
  }
  if(!state.interior&&distance(player,{x:world.ride.position.x,z:world.ride.position.z})<3.6){state.inCar=true;player.visible=false;showToast('Red ride — W/S accelerate, A/D steer.');chirp(350,.09);}
}
function buyFood(name,cost,amount){
  if(state.cash<cost){showToast('Not enough pesos.');chirp(180,.12);return;}state.cash-=cost;state.hunger=Math.max(0,state.hunger-amount);state.energy=Math.min(100,state.energy+Math.round(amount*.25));showToast(`${name} added to the day. −$${cost}`);chirp(660,.12);
}
function interact(){
  if(!state.started||state.paused)return;
  if(state.interior){state.interior=false;player.position.set(16,0,49);player.visible=true;showToast('Back in the barrio.');return;}
  if(distance(player,{x:world.lupita.position.x,z:world.lupita.position.z})<3.2){openDialogue(['¡Buenas, Chalvarez! You made it to the barrio.','There is food at La Esquina and no two days feel the same here.','Take care of yourself, mijo — and enjoy every street.']);return;}
  if(distance(player,{x:world.interior.door.x,z:world.interior.door.z})<3.1){state.interior=true;player.position.set(world.interior.inside.x,0,world.interior.inside.z);player.visible=true;showToast('Welcome inside the casita.');return;}
  for(const shop of world.shops){if(distance(player,{x:shop.x,z:shop.z})<5){const menu=shop.name.includes('Esquina')?['Tacos al pastor',38,18]:shop.name.includes('Mercado')?['Burrito especial',52,24]:['Quesadilla',42,20];buyFood(menu[0],menu[1],menu[2]);return;}}
  if(distance(player,{x:world.ride.position.x,z:world.ride.position.z})<3.6){toggleCar();}
}

function clampPlayer(){player.position.x=THREE.MathUtils.clamp(player.position.x,-78,78);player.position.z=THREE.MathUtils.clamp(player.position.z,-78,78);}
function moveVehicle(dt){
  const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);
  const steer=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0);
  if(forward||steer)world.ride.rotation.y+=steer*dt*1.15*(forward>=0?1:-1);
  const speed=forward*14;world.ride.position.x+=Math.sin(world.ride.rotation.y)*speed*dt;world.ride.position.z+=Math.cos(world.ride.rotation.y)*speed*dt;
  world.ride.position.x=THREE.MathUtils.clamp(world.ride.position.x,-76,76);world.ride.position.z=THREE.MathUtils.clamp(world.ride.position.z,-76,76);
  world.ride.rotation.y%=Math.PI*2;
  state.walkTime+=dt*Math.abs(speed)*.9;
  for(const wheel of world.ride.userData.wheels||[])wheel.rotation.x+=speed*dt*.8;
}
function updatePlayer(dt){
  if(state.inCar){moveVehicle(dt);return;}if(state.interior)return;
  let dx=0,dz=0;
  if(keys.KeyW||keys.ArrowUp)dz-=1;if(keys.KeyS||keys.ArrowDown)dz+=1;if(keys.KeyA||keys.ArrowLeft)dx-=1;if(keys.KeyD||keys.ArrowRight)dx+=1;
  if(dx||dz){const length=Math.hypot(dx,dz);dx/=length;dz/=length;const run=keys.ShiftLeft||keys.ShiftRight;const speed=run?8.2:4.6;const cos=Math.cos(state.yaw),sin=Math.sin(state.yaw);const mx=dx*cos-dz*sin,mz=dx*sin+dz*cos;player.position.x+=mx*speed*dt;player.position.z+=mz*speed*dt;player.rotation.y=Math.atan2(mx,mz);state.walkTime+=dt*(run?12:7);state.energy=Math.max(0,state.energy-dt*(run?.15:.035));}
  clampPlayer();
  if(state.jumpVelocity>0||player.position.y>0){state.jumpVelocity-=18*dt;player.position.y+=state.jumpVelocity*dt;if(player.position.y<0){player.position.y=0;state.jumpVelocity=0;}}
}

function animateLimbs(root,time){if(!root.userData.limbs)return;const moving=root===player?state.walkTime>0&&((keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight)&&!state.inCar):root.userData.walking;const swing=moving?Math.sin(time*7+root.userData.walkPhase)*.42:0;for(let i=0;i<root.userData.limbs.length;i+=2){const arm=root.userData.limbs[i],leg=root.userData.limbs[i+1];if(arm){arm.rotation.x=swing*(i===0?-1:1)*.45;}if(leg){leg.rotation.x=swing*(i===0?1:-1);}}}

function updateWorld(dt,time){
  for(const c of world.cars){if(c===world.ride&&state.inCar)continue;const data=c.userData;if(data.axis==='z'){c.position.z+=data.speed*dt;if(c.position.z>82)c.position.z=-82;if(c.position.z<-82)c.position.z=82;}}
  for(const n of world.npcs){if(n.userData.walking){n.position.z+=n.userData.speed*n.userData.pathSide*dt*.18;if(n.position.z>76)n.position.z=-76;if(n.position.z<-76)n.position.z=76;n.rotation.y=n.userData.pathSide>0?0:Math.PI;}animateLimbs(n,time);}animateLimbs(player,time);
}

function updateInteraction(){
  if(!state.started||state.paused||state.inCar)return;let text=null,target=null;
  if(state.interior)text='Leave the casita';
  else if(distance(player,{x:world.lupita.position.x,z:world.lupita.position.z})<3.2)text='Talk to Doña Lupita';
  else if(distance(player,{x:world.interior.door.x,z:world.interior.door.z})<3.1)text='Enter the casita';
  else if(distance(player,{x:world.ride.position.x,z:world.ride.position.z})<3.6)text='Drive the red car';
  else for(const shop of world.shops){if(distance(player,{x:shop.x,z:shop.z})<5){text=shop.name.includes('Esquina')?'Order tacos':shop.name.includes('Mercado')?'Order burrito':'Buy quesadilla';break;}}
  if(text){hud.interactionText.textContent=text;hud.interaction.classList.add('visible');}else hud.interaction.classList.remove('visible');
}

function updateHud(dt){
  state.dayTime=(state.dayTime+dt*.012)%24;const hh=Math.floor(state.dayTime),mm=Math.floor((state.dayTime-hh)*60);hud.clock.textContent=`${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;
  state.hunger=Math.min(100,state.hunger+dt*.018);state.energy=Math.max(0,state.energy-dt*.008);
  hud.hungerNum.textContent=`${Math.round(state.hunger)}%`;hud.hungerBar.style.width=`${state.hunger}%`;hud.energyNum.textContent=`${Math.round(state.energy)}%`;hud.energyBar.style.width=`${state.energy}%`;hud.cash.textContent=state.cash;
  if(state.toastTimer>0){state.toastTimer-=dt;if(state.toastTimer<=0)hud.toast.classList.remove('show');}
  state.weatherTimer-=dt;if(state.weatherTimer<=0){state.weatherTimer=55+Math.random()*45;state.weatherMode=(state.weatherMode+1)%3;rain.visible=state.weatherMode===2;hud.weatherIcon.textContent=['☀','☁','☂'][state.weatherMode];hud.weather.textContent=['CLEAR SKIES','CLOUDY','SOFT RAIN'][state.weatherMode];if(state.weatherMode===2)showToast('A soft rain moves across the barrio.');}
}

function updateLighting(){
  const night=state.dayTime<6||state.dayTime>19.5;const angle=(state.dayTime/24)*Math.PI*2-Math.PI/2;sun.position.set(Math.cos(angle)*90,Math.max(-20,Math.sin(angle)*90),42);const daylight=THREE.MathUtils.clamp((Math.sin(angle)+.15)*1.7,.08,1);sun.intensity=.25+daylight*2.9;hemi.intensity=.28+daylight*1.65;
  const sky=night?'#101927':state.weatherMode===2?'#9aa7a5':state.dayTime>17?'#d9a486':'#a9c2c2';scene.background.set(sky);scene.fog.color.set(sky);
}

function updateCamera(dt){
  const target=state.inCar?world.ride.position:player.position;
  let dist=state.interior?7.2:state.inCar?9.5:7.5;
  const cx=target.x+Math.sin(state.yaw)*dist*Math.cos(state.pitch);const cz=target.z+Math.cos(state.yaw)*dist*Math.cos(state.pitch);const cy=target.y+2.1+Math.sin(state.pitch)*dist;
  camera.position.lerp(new THREE.Vector3(cx,cy,cz),1-Math.pow(.001,dt));camera.lookAt(target.x,target.y+1.35,target.z);
  if(state.interior){hemi.intensity=.5;sun.intensity=.15;}else updateLighting();
}

const mapCtx=hud.map.getContext('2d');
function drawMap(){
  const ctx=mapCtx,w=150,h=150;ctx.clearRect(0,0,w,h);ctx.fillStyle='#1d2b2d';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#52605a';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(75,0);ctx.lineTo(75,h);ctx.moveTo(0,75);ctx.lineTo(w,75);ctx.stroke();ctx.fillStyle='#b9a96f';for(let i=-72;i<82;i+=20){ctx.fillRect(0,75+(i*.55),w,1)}
  const pos=state.inCar?world.ride.position:player.position;const px=75+pos.x*(.78),py=75+pos.z*(.78);ctx.fillStyle='#e9c868';ctx.beginPath();ctx.arc(px,py,5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-Math.sin(state.yaw)*10,py-Math.cos(state.yaw)*10);ctx.stroke();
}

let last=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.033,(now-last)/1000||0);last=now;if(state.started&&!state.paused){updatePlayer(dt);updateWorld(dt,now*.001);updateHud(dt);}else updateWorld(dt,now*.001);updateCamera(dt);updateInteraction();drawMap();
  if(rain.visible){rain.position.copy(state.inCar?world.ride.position:player.position);const a=rain.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*18;if(y<-2)y=34;a.setY(i,y);}a.needsUpdate=true;}
  renderer.render(scene,camera);
}
player.position.set(0,0,13);camera.position.set(0,5,21);setMission(0);requestAnimationFrame(animate);

addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
