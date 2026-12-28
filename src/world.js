import * as THREE from 'three';

const mat=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const palette={stucco:['#d4b68f','#dfc8a9','#c9a88a','#e3d3b8','#bf947a','#d3c4a0','#bfa88b'],trim:['#a35c43','#537d72','#d5a74f','#eee0c8','#6b877c'],roof:['#a95f49','#b47756','#5e6961']};
function mesh(geo,material,parent,pos=[0,0,0]){const m=new THREE.Mesh(geo,material);m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function box(parent,pos,scale,material,radius=0){let g;if(radius){g=new THREE.BoxGeometry(...scale,3,3,3);const p=g.attributes.position;for(let i=0;i<p.count;i++){p.setXYZ(i,THREE.MathUtils.clamp(p.getX(i),-scale[0]/2+radius,scale[0]/2-radius),THREE.MathUtils.clamp(p.getY(i),-scale[1]/2+radius,scale[1]/2-radius),THREE.MathUtils.clamp(p.getZ(i),-scale[2]/2+radius,scale[2]/2-radius));}g.computeVertexNormals()}else g=new THREE.BoxGeometry(...scale);return mesh(g,material,parent,pos)}
function cylinder(parent,pos,rTop,rBot,height,material,segments=12){return mesh(new THREE.CylinderGeometry(rTop,rBot,height,segments),material,parent,pos)}
function addBuilding(scene,x,z,w,d,h,kind='home',facing=1){
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=facing*Math.PI/2;scene.add(g);
 const wall=mat(palette.stucco[Math.floor(Math.random()*palette.stucco.length)]),trim=mat(palette.trim[Math.floor(Math.random()*palette.trim.length)]),roof=mat(palette.roof[Math.floor(Math.random()*palette.roof.length)]),glass=mat('#334d50',.27,.12),dark=mat('#463a32');
 const body=box(g,[0,h/2,0],[w,h,d],wall,.12);body.material.side=THREE.DoubleSide;
 box(g,[0,h+.1,0],[w+.45,.22,d+.42],roof,.09);
 // parapet and a small roof terrace detail
 box(g,[0,h+.43,-d*.43],[w,.47,.16],wall,.04);box(g,[0,h+.43,d*.43],[w,.47,.16],wall,.04);
 const front=d/2+.035;
 // Plinth and colorful fascia
 box(g,[0,.36,front],[w,.22,.12],trim,.035);
 if(kind!=='home'){
   box(g,[0,h*.69,front],[w*.93,.47,.16],trim,.035);
   const sign=box(g,[0,h*.70,front+.095],[w*.68,.27,.035],mat('#f1d8a8'),.025);
   if(kind==='market')box(g,[0,h*.7,front+.12],[w*.28,.14,.025],mat('#cb6c42'),.015);
   // broad display glazing and framed entrance
   box(g,[-w*.17,h*.32,front],[w*.43,h*.48,.12],glass,.05);
   box(g,[w*.3,h*.29,front],[w*.25,h*.57,.13],dark,.025);
   box(g,[w*.3,h*.30,front+.08],[w*.19,h*.49,.035],mat('#24383b',.3),.015);
   box(g,[-w*.17,h*.58,front+.08],[w*.47,.055,.05],trim,.02);
 }else{
   // deep-set arched-looking paired windows, shutters, and recessed entry
   const floors=Math.max(1,Math.floor(h/3.3));
   for(let floor=0;floor<floors;floor++){
     const yy=2.05+floor*3.05;
     for(const sx of [-.27,.27]){
       const ww=w*.18,hh=1.35;
       box(g,[sx*w,yy,front],[ww,hh,.12],trim,.06);
       box(g,[sx*w,yy,front+.08],[ww*.78,hh*.79,.04],glass,.055);
       box(g,[sx*w-ww*.51,yy,front+.1],[.07,hh,.07],trim,.02);
       box(g,[sx*w+ww*.51,yy,front+.1],[.07,hh,.07],trim,.02);
       box(g,[sx*w,yy-hh*.48,front+.13],[ww*1.25,.09,.13],trim,.03);
     }
     if(floor===0)box(g,[0,.94,front],[w*.16,1.8,.14],dark,.025);
   }
   if(Math.random()>.45){box(g,[w*.34,h*.38,front+.43],[w*.3,.13,.8],trim,.06);cylinder(g,[w*.34,h*.32,front+.75],.055,.055,.1,mat('#3d312a'),12).rotation.x=Math.PI/2;}
 }
 // wall corner pilasters
 for(const sx of [-1,1])box(g,[sx*(w/2-.14),h*.51,front],[.19,h,.2],trim,.04);
 // small rooftop water tanks / vent pipes
 cylinder(g,[w*.29,h+.73,-d*.18],.29,.29,.82,mat('#d7d0bc'),14);
 const vent=cylinder(g,[-w*.3,h+.62,d*.12],.095,.13,.55,mat('#77766d'),10);vent.rotation.z=.12;
 return g;
}
function tree(scene,x,z,size=1){const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);const trunk=mat('#73553b'),leaf=[mat('#496a4d'),mat('#5f7952'),mat('#3d604c')][Math.floor(Math.random()*3)];cylinder(group,[0,size*.9,0],.17*size,.25*size,size*1.8,trunk,9);for(let i=0;i<5;i++){const a=i*2.4;const orb=mesh(new THREE.IcosahedronGeometry(size*(.62+Math.random()*.22),2),leaf,group,[Math.cos(a)*size*.38,size*(1.9+(i%3)*.31),Math.sin(a)*size*.38]);orb.scale.y=.82;}return group}
function lamp(scene,x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const iron=mat('#34413e',.5,.4);cylinder(g,[0,2.1,0],.075,.11,4.2,iron,9);const arm=box(g,[.38,4.16,0],[.82,.07,.07],iron,.03);arm.rotation.z=-.12;cylinder(g,[.75,4.04,0],.12,.12,.17,mat('#f2d89e'),12);}
function car(scene,x,z,color,axis='z',speed=4){const g=new THREE.Group();g.position.set(x,.04,z);scene.add(g);g.userData={axis,speed};const paint=mat(color,.35,.32),glass=mat('#253a3e',.2,.15),rubber=mat('#202326'),metal=mat('#aaa99b',.35,.65),lampmat=new THREE.MeshStandardMaterial({color:'#fff1c8',emissive:'#ffcf73',emissiveIntensity:.8});
 const lower=mesh(new THREE.CapsuleGeometry(.72,.72,4,10),paint,g,[0,.66,0]);lower.scale.set(1.05,.65,2.15);lower.rotation.x=Math.PI/2;
 const cabin=mesh(new THREE.CapsuleGeometry(.58,.68,4,10),paint,g,[0,1.16,-.05]);cabin.scale.set(.84,.72,1.18);cabin.rotation.x=Math.PI/2;
 box(g,[0,1.2,0],[1.04,.59,1.6],glass,.18);
 // rounded fascia, bumpers, lamps
 box(g,[0,.45,1.47],[1.68,.22,.16],metal,.08);box(g,[0,.48,-1.47],[1.68,.22,.16],paint,.07);
 for(const sx of [-.57,.57]){box(g,[sx,.8,1.38],[.28,.19,.09],lampmat,.055);box(g,[sx,.79,-1.39],[.25,.17,.08],mat('#b74e3f'),.045);for(const sz of [-.98,.98]){const w=mesh(new THREE.CylinderGeometry(.34,.34,.19,16),rubber,g,[sx*1.34,.42,sz]);w.rotation.z=Math.PI/2;cylinder(g,[sx*1.34,.42,sz],.18,.18,.2,metal,12).rotation.z=Math.PI/2;}}
 g.userData.wheels=[];g.traverse(o=>{if(o.geometry&&o.geometry.type==='CylinderGeometry')g.userData.wheels.push(o)});return g;}
export function makePerson(scene,x,z,shirt='#3c786d',pants='#303c3d',scale=1){const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);root.scale.setScalar(scale);const skin=mat('#b47e5c'),shirtMat=mat(shirt),pantsMat=mat(pants),hair=mat('#242423'),shoe=mat('#27292a');
 const torso=mesh(new THREE.CapsuleGeometry(.25,.55,4,8),shirtMat,root,[0,1.25,0]);torso.scale.set(1,.95,.62);
 const head=mesh(new THREE.SphereGeometry(.22,16,12),skin,root,[0,1.95,0]);head.scale.set(.88,1.12,.86);
 const haircap=mesh(new THREE.SphereGeometry(.23,14,9,0,Math.PI*2,0,Math.PI*.61),hair,root,[0,2.02,-.025]);haircap.scale.set(.92,.9,.9);
 const limbs=[];for(const sx of [-1,1]){const arm=mesh(new THREE.CapsuleGeometry(.085,.42,3,7),shirtMat,root,[sx*.34,1.3,0]);arm.rotation.z=sx*.15;limbs.push(arm);const leg=mesh(new THREE.CapsuleGeometry(.11,.55,3,7),pantsMat,root,[sx*.14,.55,0]);limbs.push(leg);box(root,[sx*.14,.12,.09],[.19,.16,.34],shoe,.05);}
 root.userData={limbs,baseY:0,walkPhase:Math.random()*5};return root;}
function road(scene,x,z,w,d,rotation=0){const roadMesh=box(scene,[x,-.12,z],[w,.24,d],mat('#454846'));roadMesh.rotation.y=rotation;}

export function buildWorld(scene){
 const ground=mesh(new THREE.PlaneGeometry(330,330,1,1),mat('#9f9e77'),scene,[0,-.27,0]);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;
 // broad avenues, sidewalks, curb edges, and painted markings
 road(scene,0,0,13,170);road(scene,-36,0,10,160);road(scene,36,0,10,160);road(scene,0,-36,150,10,Math.PI/2);road(scene,0,36,150,10,Math.PI/2);
 const sidewalk=mat('#bcb7a5'),curb=mat('#d0c8b3');
 for(const x of [-7.35,7.35]){box(scene,[x,.04,0],[1.7,.32,170],sidewalk,.08);for(let z=-82;z<85;z+=17)box(scene,[x-Math.sign(x)*.82,.1,z],[.18,.18,16],curb,.03);}
 for(const z of [-41,-31,31,41])for(let i=-5;i<=5;i++)box(scene,[i*1.15,.015,z],[.67,.04,1.1],mat('#d6d3c5'));
 // lane markers are road paint, not grid-like decoration
 for(const z=-80;z<85;z+=8){box(scene,[-2.65,-.005,z],[.12,.025,3.8],mat('#d2c7a6'));box(scene,[2.65,-.005,z],[.12,.025,3.8],mat('#d2c7a6'));}
 // buildings in varied blocks with street-facing shop fronts
 const shopTypes=['market','home','home','restaurant','home','home','market'];
 for(const side of [-1,1])for(let row=0;row<8;row++){
   const z=-70+row*19+Math.random()*3;const width=8+Math.random()*3,depth=10+Math.random()*3,height=7+Math.random()*8;const kind=row===2&&side===1?'restaurant':row===5&&side===-1?'market':shopTypes[(row+(side===1?2:0))%shopTypes.length];
   addBuilding(scene,side*(11+width*.52),z,width,depth,height,kind,-side);
   // narrow garden setback, low wall, and street trees
   for(const dz of [-5,5])if(row%2===0)tree(scene,side*8.15,z+dz,.86+Math.random()*.36);
   if(row%3===0){box(scene,[side*9.5,.48,z+7],[4,.8,.18],mat('#ad9b7d'),.05);}
 }
 // corner restaurant and its shaded patio
 addBuilding(scene,15,-9,10,10,9,'restaurant',-1);
 for(let i=0;i<3;i++){cylinder(scene,[19+i*1.1,.48,-2],.34,.34,.95,mat('#67513d'),10);mesh(new THREE.SphereGeometry(.12,12,8),mat('#597251'),scene,[19+i*1.1,1.05,-2]);}
 // shops across side streets and neighborhood homes
 for(const side of [-1,1])for(let row=0;row<5;row++){const z=-68+row*31;addBuilding(scene,side*(42+Math.random()*6),z,12+Math.random()*5,13,9+Math.random()*9,row%3===0?'market':'home',-side);}
 // mountain ridgeline and scrub forest on the edge of town
 for(let i=0;i<18;i++){const x=-105+i*12,z=-116-Math.random()*12;const hill=mesh(new THREE.IcosahedronGeometry(20+Math.random()*16,3),mat(['#777b68','#89826a','#6d796c'][i%3]),scene,[x,-4,z]);hill.scale.set(1.4,.75,.75);}
 for(let i=0;i<80;i++){const x=(Math.random()-.5)*210,z=-96+Math.random()*28;if(Math.abs(x)<62)continue;tree(scene,x,z,.7+Math.random()*1.5);}
 // greenery, planters, street lamps, and utility poles
 for(const side of [-1,1])for(let z=-76;z<=76;z+=13){lamp(scene,side*6.35,z);if(Math.abs(z%26)>3)tree(scene,side*8.25,z+2,1.05+Math.random()*.28);}
 for(const z of [-24,24]){for(const side of [-1,1]){box(scene,[side*10,.42,z],[2,.75,1.2],mat('#b7a787'),.12);for(let j=0;j<3;j++)mesh(new THREE.SphereGeometry(.28,12,8),mat('#5d7653'),scene,[side*10+(j-1)*.52,.98,z]);}}
 const cars=[];const carColors=['#c45e44','#b5a27e','#4e7777','#d1d0c1','#486274','#c58d42','#754e49'];
 for(let i=0;i<9;i++){const lane=i%2===0?-3.9:3.9;const c=car(scene,lane,-75+i*18,carColors[i%carColors.length],'z',i%2===0?3.5:-3.1);c.userData.speed*=i%2===0?1:-1;cars.push(c);}
 const npcs=[];const colors=['#d2754e','#36776d','#d5ad68','#687c9b','#9c6254','#75906e'];
 for(let i=0;i<16;i++){const side=i%2===0?-1:1;const z=-68+Math.random()*136;const n=makePerson(scene,side*(7.95+Math.random()*.9),z,colors[i%colors.length],['#35404a','#555044','#343a39'][i%3],.88+Math.random()*.12);n.userData.pathSide=side;n.userData.walking=Math.random()>.3;n.userData.speed=.35+Math.random()*.35;npcs.push(n);}
 // mission giver at the neighborhood food stall
 const lupita=makePerson(scene,11.9,8,'#b96049','#3b3d3b',1.05);lupita.rotation.y=-Math.PI/2;lupita.userData.isLupita=true;
 const awning=box(scene,[12.2,2.52,8],[4.3,.22,2.3],mat('#b9543f'),.08);awning.rotation.z=-.06;
 for(let i=0;i<4;i++){const stripe=box(scene,[10.7+i*1,2.53,8],[.48,.24,2.35],mat(i%2?'#e7d0a6':'#b9543f'),.02);stripe.rotation.z=-.06;}
 box(scene,[12.1,1.2,6.35],[3.3,.12,.9],mat('#805f43'),.04);for(let i=0;i<3;i++){const food=mesh(new THREE.SphereGeometry(.18,12,10),mat(['#d39b53','#9f6647','#6a8555'][i]),scene,[11.3+i*.8,1.42,6.35]);food.scale.set(1.25,.42,.8);}
 // A welcoming casita with a visible street-facing door.
 addBuilding(scene,16,54,10,12,8.5,'home',-1);
 // interactive ride, parked near the plaza
 const ride=car(scene,4.9,10,'#c45b42','parked',0);ride.rotation.y=-.12;
 // A furnished, enterable casita interior lives in its own quiet scene pocket.
 const room=new THREE.Group();room.position.set(220,0,220);scene.add(room);
 box(room,[0,.05,0],[11,.18,12],mat('#c5a982'),.08);
 for(const [p,s] of [[[0,2.1,-6],[11,4.2,.22]],[[-5.5,2.1,0],[.22,4.2,12]],[[5.5,2.1,0],[.22,4.2,12]],[[0,2.1,6],[11,4.2,.22]]])box(room,p,s,mat('#dfc9a6'),.06);
 box(room,[0,4.2,0],[11,.18,12],mat('#8d6651'),.04);
 box(room,[-2,.55,-2.5],[3.3,.75,1.8],mat('#9e684c'),.22);box(room,[-2,.98,-2.5],[3.3,.18,1.8],mat('#dbc39b'),.07);
 box(room,[2.8,.72,-3.3],[1.8,1.35,1.7],mat('#765444'),.15);box(room,[2.8,1.43,-3.3],[1.92,.18,1.8],mat('#d7c8a9'),.08);
 box(room,[0,.5,1.2],[2.5,.9,1.3],mat('#805f43'),.12);cylinder(room,[0,1.14,1.2],.63,.63,.1,mat('#eee0c8'),20);
 for(const sx of [-1,1]){box(room,[sx*4.8,2.4,-1],[.08,1.2,1.8],mat('#446269'),.02);box(room,[sx*4.74,2.4,-1],[.035,.1,1.9],mat('#dbc39b'));box(room,[sx*4.74,2.4,-1],[.035,1.3,.1],mat('#dbc39b'));}
 box(room,[0,2.3,-5.84],[2.2,1.3,.08],mat('#887b60'),.03);box(room,[0,2.3,-5.77],[1.8,.98,.04],mat('#6a897b'),.02);
 const warmLamp=new THREE.PointLight('#ffd18c',1.8,14);warmLamp.position.set(0,3.55,0);room.add(warmLamp);
 return {cars,npcs,lupita,ride,interior:{group:room,door:{x:9.7,z:54},inside:{x:220,z:2}},shops:[{x:15,z:-9,name:'La Esquina · Cocina mexicana'},{x:-18,z:28,name:'Mercado San Miguel'},{x:17,z:-47,name:'Farmacia & abarrotes'}]};
}
