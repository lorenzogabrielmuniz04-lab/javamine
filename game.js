import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8bc9f0);
scene.fog = new THREE.Fog(0x8bc9f0, 18, 55);
const camera = new THREE.PerspectiveCamera(70, innerWidth/innerHeight, .1, 100);
camera.position.set(0, 2.2, 6);
const renderer = new THREE.WebGLRenderer({antialias:false});
renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled = true; document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff,0x63734b,2));
const sun = new THREE.DirectionalLight(0xffffff,2.1); sun.position.set(8,14,5); sun.castShadow=true; scene.add(sun);
const mat = c => new THREE.MeshLambertMaterial({color:c});
const materials = [mat(0x65a843),mat(0x8b5a32),mat(0x777d82)];
const blocks=[];
function addBlock(x,y,z,type=0){
 const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),materials[type]);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;m.userData.type=type;scene.add(m);blocks.push(m);return m;
}
for(let x=-12;x<=12;x++)for(let z=-12;z<=12;z++){addBlock(x,-.5,z,1);if(Math.random()>.13)addBlock(x,0,z,0);}
for(let i=0;i<16;i++){let x=Math.floor(Math.random()*18-9),z=Math.floor(Math.random()*18-9);if(Math.abs(x)>2||Math.abs(z)>2)addBlock(x,1,z,2);}
const ray=new THREE.Raycaster();let yaw=0,pitch=0,keys={},locked=false,selected=0;
const start=document.querySelector('#start'),hud=document.querySelector('#hud');
document.querySelector('#play').onclick=()=>{start.style.display='none';hud.hidden=false;};
document.querySelector('#back').onclick=()=>{start.style.display='flex';hud.hidden=true;};
function look(dx,dy){yaw-=dx*.002;pitch-=dy*.002;pitch=Math.max(-1.35,Math.min(1.35,pitch));}
renderer.domElement.addEventListener('click',()=>{if(!('ontouchstart'in window))renderer.domElement.requestPointerLock?.();});
document.addEventListener('pointerlockchange',()=>locked=document.pointerLockElement===renderer.domElement);
document.addEventListener('mousemove',e=>{if(locked)look(e.movementX,e.movementY)});
let touchLook=null;
renderer.domElement.addEventListener('touchstart',e=>{if(e.touches.length===1)touchLook={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
renderer.domElement.addEventListener('touchmove',e=>{if(touchLook&&e.touches.length===1){const t=e.touches[0];look(t.clientX-touchLook.x,t.clientY-touchLook.y);touchLook={x:t.clientX,y:t.clientY};}},{passive:true});
document.addEventListener('touchend',()=>touchLook=null);
document.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key>='1'&&e.key<='3')choose(+e.key-1)});
document.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function choose(n){selected=n;document.querySelectorAll('.slot').forEach((s,i)=>s.classList.toggle('selected',i===n))}
document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});
let vy=0,onGround=false;
function target(){camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);ray.setFromCamera(new THREE.Vector2(0,0),camera);return ray.intersectObjects(blocks,false)[0]}
function mine(){let hit=target();if(hit&&hit.distance<6){scene.remove(hit.object);blocks.splice(blocks.indexOf(hit.object),1)}}
function place(){let hit=target();if(hit&&hit.distance<6){let p=hit.object.position.clone().add(hit.face.normal);if(!blocks.some(b=>b.position.distanceTo(p)<.1))addBlock(Math.round(p.x),Math.round(p.y),Math.round(p.z),selected)}}
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
renderer.domElement.addEventListener('mousedown',e=>{if(e.button===0)mine();if(e.button===2)place()});
document.querySelector('#mine').onclick=mine;document.querySelector('#place').onclick=place;
document.querySelector('#jump').onclick=()=>{if(onGround){vy=7;onGround=false}};
function animate(){requestAnimationFrame(animate);const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));let move=new THREE.Vector3();if(keys.w||keys.arrowup)move.add(forward);if(keys.s||keys.arrowdown)move.sub(forward);if(keys.d||keys.arrowright)move.add(right);if(keys.a||keys.arrowleft)move.sub(right);if(move.length())move.normalize().multiplyScalar(.11);camera.position.add(move);vy-=.22;camera.position.y+=vy*.016;if(camera.position.y<2.1){camera.position.y=2.1;vy=0;onGround=true}if(keys[' ']){if(onGround){vy=7;onGround=false}keys[' ']=false}camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);renderer.render(scene,camera)}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
