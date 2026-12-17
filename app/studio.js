// Editor Desk Studio (preview): a 3D office with one robot per client.
// Loaded only when someone opens #studio. Uses three.js from jsDelivr.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/+esm';
import {GLTFLoader} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js/+esm';
import {OrbitControls} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js/+esm';
import {RoomEnvironment} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js/+esm';
import {RoundedBoxGeometry} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/geometries/RoundedBoxGeometry.js/+esm';
import {EffectComposer} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/EffectComposer.js/+esm';
import {RenderPass} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/RenderPass.js/+esm';
import {GTAOPass} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/GTAOPass.js/+esm';
import {UnrealBloomPass} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/UnrealBloomPass.js/+esm';
import {OutputPass} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/OutputPass.js/+esm';
import {ShaderPass} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/ShaderPass.js/+esm';

const ROBOT_URL='/app/studio/robot.glb';
const GAP=2.15;            // metres between desks
const MAX_DESKS=6;
const DESK_TOP=0.75;

const CSS=`
#studioRoot{position:relative}
.stWrap{position:relative;height:calc(100vh - 215px);min-height:440px;border-radius:18px;overflow:hidden;background:#eee7de;user-select:none;-webkit-user-select:none}
.stWrap canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.stWrap canvas:active{cursor:grabbing}
.stLayer{position:absolute;inset:0;pointer-events:none}
.stHolo{position:absolute;left:0;top:0;width:300px;transform-origin:50% 100%;pointer-events:auto;color:#fff;
  background:linear-gradient(160deg,rgba(96,160,205,.62),rgba(70,130,185,.5));border:1.5px solid rgba(215,245,255,.9);
  border-radius:18px;padding:14px 16px 12px;box-shadow:0 0 22px rgba(120,210,255,.45),inset 0 0 18px rgba(255,255,255,.25);
  backdrop-filter:blur(6px) saturate(1.2);-webkit-backdrop-filter:blur(6px) saturate(1.2);font-family:inherit;animation:stFloat 5s ease-in-out infinite}
@keyframes stFloat{50%{margin-top:-6px}}
.stHolo h3{margin:0;display:flex;align-items:center;justify-content:center;gap:10px;font-size:22px;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;
  text-shadow:0 1px 8px rgba(20,60,100,.45);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stHolo h3 .ic{flex:none;width:30px;height:30px;border-radius:8px;border:2px solid rgba(255,255,255,.9);display:grid;place-items:center;font-size:15px}
.stPill{display:block;width:max-content;margin:8px auto 10px;padding:4px 18px;border-radius:99px;font-weight:700;font-size:14px;letter-spacing:.04em;color:#10233a}
.stPill.edit{background:#a8dcff}.stPill.todo{background:#d2b8ff}.stPill.rest{background:#9ff0d2}
.stList{display:flex;flex-direction:column;gap:6px}
.stList button{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:7px 12px;border-radius:10px;cursor:pointer;
  background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);font-size:15px;text-shadow:0 1px 4px rgba(20,60,100,.4);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stList button:hover,.stList button:focus-visible{background:rgba(255,255,255,.3)}
.stList .bx{flex:none;width:15px;height:15px;border:2px solid #fff;border-radius:4px}
.stList .pl{flex:none;width:0;height:0;border-left:12px solid #fff;border-top:7px solid transparent;border-bottom:7px solid transparent;margin:0 2px}
.stList .more{justify-content:center;font-size:13px;opacity:.9}
.stBatt{display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px 0 2px;font-size:17px;text-shadow:0 1px 4px rgba(20,60,100,.4)}
.stBatt i{position:relative;width:76px;height:34px;border:3px solid #fff;border-radius:8px;overflow:hidden}
.stBatt i::after{content:"";position:absolute;right:-9px;top:9px;width:6px;height:12px;background:#fff;border-radius:2px}
.stBatt b{position:absolute;inset:3px;width:40%;background:#38e27a;border-radius:4px;animation:stCharge 2.4s linear infinite}
.stBatt span.bolt{position:absolute;inset:0;display:grid;place-items:center;font-size:17px;color:#fff}
@keyframes stCharge{0%{width:12%}100%{width:calc(100% - 6px)}}
.stBar{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);display:flex;align-items:center;gap:26px;padding:12px 34px;border-radius:18px;
  background:linear-gradient(160deg,rgba(92,120,142,.7),rgba(70,98,122,.62));border:1.5px solid rgba(220,245,255,.85);box-shadow:0 0 20px rgba(120,200,255,.35);
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;font-size:22px;white-space:nowrap;text-shadow:0 1px 6px rgba(20,50,80,.45);pointer-events:auto}
.stBar strong{font-size:26px}.stBar .sep{width:1.5px;height:34px;background:rgba(255,255,255,.7)}
.stBar .ok{color:#7dfbb0;font-size:24px}.stBar .wait{color:#ffd66b;font-size:24px}
.stTop{position:absolute;left:14px;top:12px;right:14px;display:flex;gap:8px;align-items:center;pointer-events:none}
.stTop>*{pointer-events:auto}
.stTag{padding:6px 12px;border-radius:99px;background:rgba(255,255,255,.75);color:#2b2b2b;font-size:13px;font-weight:600}
.stTop button,.stNav{border:0;border-radius:99px;background:rgba(255,255,255,.85);color:#1d1d1d;font:inherit;font-size:13px;padding:7px 13px;cursor:pointer;box-shadow:0 1px 6px rgba(0,0,0,.12)}
.stTop .sp{flex:1}
.stNav{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;padding:0;font-size:22px;pointer-events:auto}
.stNav.l{left:12px}.stNav.r{right:12px}
.stHint{position:absolute;left:50%;top:14px;transform:translateX(-50%);font-size:12px;color:#5a5249;background:rgba(255,255,255,.6);padding:4px 10px;border-radius:99px;pointer-events:none;transition:opacity 1s}
.stMsg{position:absolute;inset:0;display:grid;place-items:center;color:#5a5249;font-size:15px}
@media (max-width:700px){.stBar{gap:7px;padding:8px 12px;font-size:13px;bottom:10px;max-width:calc(100% - 16px)}.stBar strong{font-size:15px}.stBar .sep{height:22px}.stBar .ok,.stBar .wait{display:none}.stHint{display:none}.stTag{display:none}.stTop{top:8px}.stTop button{padding:6px 10px;font-size:12px}}
`;

/* ---------- small helpers ---------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lerp=(a,b,t)=>a+(b-a)*t;
function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function woodTex(base='#c79d6c'){
  return canvasTex(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
    for(let i=0;i<140;i++){const y=Math.random()*h,a=.04+Math.random()*.08;g.strokeStyle=`rgba(${90+Math.random()*30|0},${55+Math.random()*20|0},25,${a})`;g.lineWidth=1+Math.random()*3;
      g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=32)g.lineTo(x,y+Math.sin(x/60+i)*3+Math.random()*1.5);g.stroke()}
    const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(255,255,255,.05)');gr.addColorStop(1,'rgba(0,0,0,.05)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
}

function floorTex(){
  return canvasTex(1024,1024,(g,w,h)=>{
    const cols=12,cw=w/cols;
    for(let c=0;c<cols;c++){
      let y=-Math.random()*h*.5;
      while(y<h){
        const len=h*(.32+Math.random()*.3);
        g.fillStyle=`hsl(${31+Math.random()*6},${28+Math.random()*10}%,${70+Math.random()*9}%)`;g.fillRect(c*cw,y,cw,len);
        for(let i=0;i<9;i++){g.strokeStyle=`rgba(120,85,50,${.04+Math.random()*.07})`;g.lineWidth=.6+Math.random()*1.6;const x=c*cw+3+Math.random()*(cw-6);
          g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+(Math.random()-.5)*9,y+len*.33,x+(Math.random()-.5)*9,y+len*.66,x+(Math.random()-.5)*5,y+len);g.stroke()}
        g.fillStyle='rgba(70,50,30,.32)';g.fillRect(c*cw,y,cw,2);
        y+=len;
      }
      g.fillStyle='rgba(70,50,30,.28)';g.fillRect(c*cw,0,1.5,h);
    }
  });
}
function noiseTex(base,amp){return canvasTex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);const im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const n=(Math.random()-.5)*amp;d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(im,0,0)})}
function artTex(seed){return canvasTex(256,320,(g,w,h)=>{g.fillStyle='#f4efe6';g.fillRect(0,0,w,h);const cols=[['#c96f4a','#e7c9a0','#3d5a6c'],['#7f9c8a','#e3d5b8','#2f3e46'],['#d9a441','#a3b8c2','#5b4636']][seed%3];
  g.fillStyle=cols[0];g.beginPath();g.arc(w*.38,h*.42,w*.26,0,7);g.fill();g.fillStyle=cols[1];g.fillRect(w*.45,h*.3,w*.38,h*.5);g.fillStyle=cols[2];g.fillRect(w*.18,h*.72,w*.62,h*.05)})}

/* ---------- materials ---------- */
function makeMats(){
  const oakTop=woodTex('#cfa676');oakTop.wrapS=oakTop.wrapT=THREE.RepeatWrapping;
  const slat=woodTex('#b98654');slat.wrapS=slat.wrapT=THREE.RepeatWrapping;slat.rotation=Math.PI/2;
  const fl=floorTex();fl.wrapS=fl.wrapT=THREE.RepeatWrapping;
  const rug=noiseTex('#d9d3c9',22);rug.wrapS=rug.wrapT=THREE.RepeatWrapping;rug.repeat.set(6,3);
  return{
    oak:new THREE.MeshStandardMaterial({map:oakTop,roughness:.42,metalness:0}),
    slat:new THREE.MeshStandardMaterial({map:slat,roughness:.62}),
    metal:new THREE.MeshStandardMaterial({color:0x9a9ea3,roughness:.32,metalness:.85}),
    dark:new THREE.MeshStandardMaterial({color:0x2b2d30,roughness:.45,metalness:.3}),
    white:new THREE.MeshStandardMaterial({color:0xf3f1ee,roughness:.55}),
    panel:new THREE.MeshStandardMaterial({color:0xe7e3de,roughness:.7}),
    chairMesh:new THREE.MeshStandardMaterial({color:0xb9b7b2,roughness:.9}),
    chairSeat:new THREE.MeshStandardMaterial({color:0xcfcdc9,roughness:.8}),
    pot:new THREE.MeshStandardMaterial({color:0xf6f4f0,roughness:.4}),
    leaf:new THREE.MeshStandardMaterial({color:0x3f8f3a,roughness:.6,side:THREE.DoubleSide}),
    leaf2:new THREE.MeshStandardMaterial({color:0x5aa64a,roughness:.6,side:THREE.DoubleSide}),
    soil:new THREE.MeshStandardMaterial({color:0x4a3626,roughness:1}),
    alu:new THREE.MeshStandardMaterial({color:0xc9cbce,roughness:.28,metalness:.8}),
    paper:new THREE.MeshStandardMaterial({color:0xfbf8f1,roughness:.9}),
    cover:new THREE.MeshStandardMaterial({color:0x7a5a3c,roughness:.7}),
    bulb:new THREE.MeshBasicMaterial({color:0xfff2d6}),
    glow:new THREE.MeshBasicMaterial({color:0x5dffa8,transparent:true,opacity:.85,toneMapped:false}),
    floor:new THREE.MeshStandardMaterial({map:fl,roughness:.48,metalness:0}),
    rug:new THREE.MeshStandardMaterial({map:rug,roughness:1}),
    stem:new THREE.MeshStandardMaterial({color:0xb08a5a,roughness:.8}),
    vase:new THREE.MeshStandardMaterial({color:0x9aa79c,roughness:.3}),
    mug:new THREE.MeshStandardMaterial({color:0xf2efe9,roughness:.28}),
    wall:new THREE.MeshStandardMaterial({color:0xf3eee7,roughness:.92,emissive:0xf3eee7,emissiveIntensity:.18}),
    ceil:new THREE.MeshStandardMaterial({color:0xf7f4f0,roughness:1,emissive:0xf7f4f0,emissiveIntensity:.45}),
    strip:new THREE.MeshBasicMaterial({color:0xfff8ea,toneMapped:false}),
    cove:new THREE.MeshBasicMaterial({color:0xffe9c4,toneMapped:false}),
  };
}
const box=(w,h,d,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.castShadow=o.receiveShadow=true;return o};
const rbox=(w,h,d,r,m)=>{const o=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,r),m);o.castShadow=o.receiveShadow=true;return o};
const cyl=(rt,rb,h,m,seg=24)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),m);o.castShadow=o.receiveShadow=true;return o};

/* ---------- furniture ---------- */
function makeDesk(M){
  const g=new THREE.Group();
  const top=rbox(1.7,.045,.78,.012,M.oak);top.position.y=DESK_TOP-.0225;g.add(top);
  for(const sx of[-.8,.8]){
    for(const sz of[-.33,.33]){const l=box(.045,DESK_TOP-.045,.045,M.metal);l.position.set(sx,(DESK_TOP-.045)/2,sz);g.add(l)}
    const f=box(.045,.04,.72,M.metal);f.position.set(sx,DESK_TOP-.065,0);g.add(f);
  }
  const back=box(1.56,.4,.02,M.panel);back.position.set(0,DESK_TOP-.25,-.33);g.add(back); // hides the robot's legs
  const rail=box(1.56,.04,.04,M.metal);rail.position.set(0,DESK_TOP-.065,.33);g.add(rail);
  return g;
}
function makeChair(M){
  const g=new THREE.Group();
  const seat=rbox(.46,.07,.44,.03,M.chairSeat);seat.position.y=.45;g.add(seat);
  const back=rbox(.42,.34,.04,.03,M.chairMesh);back.position.set(0,.72,.23);back.rotation.x=-.1;g.add(back);
  const frame=rbox(.46,.38,.03,.02,M.metal);frame.position.set(0,.72,.25);frame.rotation.x=-.1;frame.scale.set(1,1,.5);g.add(frame);
  for(const s of[-1,1]){const arm=rbox(.04,.035,.26,.012,M.dark);arm.position.set(.25*s,.6,.04);g.add(arm);const ap=box(.025,.13,.025,M.metal);ap.position.set(.25*s,.53,.1);g.add(ap)}
  const gas=cyl(.025,.025,.3,M.metal);gas.position.y=.3;g.add(gas);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const leg=box(.04,.03,.32,M.metal);leg.position.set(Math.sin(a)*.16,.1,Math.cos(a)*.16);leg.rotation.y=a;g.add(leg);
    const w=new THREE.Mesh(new THREE.SphereGeometry(.03,12,10),M.dark);w.position.set(Math.sin(a)*.31,.03,Math.cos(a)*.31);w.castShadow=true;g.add(w)}
  return g;
}
function makeLamp(M){
  const g=new THREE.Group();
  const base=cyl(.07,.08,.02,M.dark);base.position.y=.01;g.add(base);
  const a1=cyl(.008,.008,.36,M.dark,8);a1.position.set(.04,.18,0);a1.rotation.z=-.22;g.add(a1);
  const a2=cyl(.008,.008,.3,M.dark,8);a2.position.set(.15,.38,0);a2.rotation.z=-1.05;g.add(a2);
  const shade=new THREE.Mesh(new THREE.ConeGeometry(.075,.11,24,1,true),M.dark);shade.material=M.dark.clone();shade.material.side=THREE.DoubleSide;
  shade.position.set(.27,.42,0);shade.rotation.z=-2.3;shade.castShadow=true;g.add(shade);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.03,12,10),M.bulb);bulb.position.set(.24,.39,0);g.add(bulb);
  return g;
}
function makePlant(M,big=false){
  const g=new THREE.Group(),s=big?3.2:1;
  const pot=cyl(.075*s,.06*s,.12*s,M.pot);pot.position.y=.06*s;g.add(pot);
  const soil=cyl(.07*s,.07*s,.01,M.soil);soil.position.y=.115*s;g.add(soil);
  const leafGeo=new THREE.SphereGeometry(1,10,8);
  const n=big?26:12;
  for(let i=0;i<n;i++){
    const l=new THREE.Mesh(leafGeo,i%3?M.leaf:M.leaf2);const a=i/n*Math.PI*2*1.7,h=(.12+Math.random()*.16)*s,r=(.03+Math.random()*.05)*s;
    l.scale.set(.018*s,.07*s,.035*s);l.position.set(Math.cos(a)*r,.12*s+h*.6,Math.sin(a)*r);
    l.rotation.set(Math.sin(a)*.7,-a,Math.cos(a)*.7);l.castShadow=true;g.add(l);
  }
  return g;
}
function makePens(M){
  const g=new THREE.Group();const c=cyl(.03,.03,.1,M.dark);c.position.y=.05;g.add(c);
  const cols=[0xd23b3b,0x222222,0xd23b3b,0x2a4fd0];
  cols.forEach((col,i)=>{const p=cyl(.004,.004,.15,new THREE.MeshStandardMaterial({color:col,roughness:.5}),6);p.position.set((i-1.5)*.012,.12,(i%2-.5)*.012);p.rotation.z=(i-1.5)*.08;g.add(p)});
  return g;
}
function makeLaptop(M){
  const g=new THREE.Group();
  const base=rbox(.36,.016,.25,.006,M.alu);base.position.y=.008;g.add(base);
  const lid=new THREE.Group();lid.position.set(0,.016,.12);lid.rotation.x=.3; // hinge on the camera side, screen faces the robot
  const shell=rbox(.36,.24,.012,.006,M.alu);shell.position.y=.12;lid.add(shell);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.33,.21),new THREE.MeshBasicMaterial({color:0x9fc7ff,toneMapped:false}));scr.position.set(0,.12,-.0065);scr.rotation.y=Math.PI;lid.add(scr);
  const logo=new THREE.Mesh(new THREE.CircleGeometry(.02,20),new THREE.MeshBasicMaterial({color:0xeef3f8}));logo.position.set(0,.13,.0065);lid.add(logo);
  g.add(lid);g.userData.screen=scr;
  return g;
}
function makeBook(M){
  const g=new THREE.Group();
  for(const s of[-1,1]){const c=box(.17,.008,.24,M.cover);c.position.set(.085*s,.004,0);c.rotation.z=.05*s;g.add(c);
    const p=box(.16,.012,.225,M.paper);p.position.set(.083*s,.014,0);p.rotation.z=.07*s;g.add(p)}
  return g;
}
function makeCharger(M){
  const g=new THREE.Group();
  const pad=cyl(.11,.12,.015,M.white,32);pad.position.y=.008;g.add(pad);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.105,.008,10,48),M.glow);ring.rotation.x=Math.PI/2;ring.position.y=.017;g.add(ring);
  g.userData.ring=ring;return g;
}

function makeMug(M){
  const g=new THREE.Group();const c=cyl(.035,.032,.09,M.mug);c.position.y=.045;g.add(c);
  const cf=cyl(.031,.031,.004,new THREE.MeshStandardMaterial({color:0x3b2416,roughness:.15}));cf.position.y=.083;g.add(cf);
  const h=new THREE.Mesh(new THREE.TorusGeometry(.024,.007,8,16,Math.PI),M.mug);h.position.set(.035,.045,0);h.rotation.z=-Math.PI/2;h.castShadow=true;g.add(h);
  return g;
}
function makeBooks(){
  const g=new THREE.Group(),cols=[0x2f4b6e,0xc9b48f,0x8c3b2e,0xe9e4da,0x4f6b4a];let y=0;
  for(let i=0;i<4;i++){const h=.025+Math.random()*.02;const b=box(.24-Math.random()*.05,h,.17,new THREE.MeshStandardMaterial({color:cols[(Math.random()*5)|0],roughness:.8}));b.position.y=y+h/2;b.rotation.y=(Math.random()-.5)*.3;g.add(b);y+=h}
  return g;
}
function makeVase(M){
  const g=new THREE.Group(),pts=[];for(let i=0;i<=14;i++){const t=i/14;pts.push(new THREE.Vector2(.03+.05*Math.sin(Math.PI*Math.min(1,t*1.05))+(t>.9?.012:0),t*.26))}
  const v=new THREE.Mesh(new THREE.LatheGeometry(pts,32),M.vase);v.castShadow=v.receiveShadow=true;g.add(v);
  for(let i=0;i<6;i++){const s=cyl(.0025,.0025,.34,M.stem,5);const a=i/6*Math.PI*2;s.position.set(Math.cos(a)*.012,.4,Math.sin(a)*.012);s.rotation.set(Math.sin(a)*.22,0,Math.cos(a)*.22);g.add(s)}
  return g;
}
function makeFrame(M,seed){
  const g=new THREE.Group();const f=box(.24,.3,.02,M.dark);f.position.y=.15;g.add(f);
  const a=new THREE.Mesh(new THREE.PlaneGeometry(.2,.26),new THREE.MeshStandardMaterial({map:artTex(seed),roughness:.85}));a.position.set(0,.15,.011);g.add(a);
  g.rotation.x=-.12;return g;
}
function makeSideboard(M,len){
  const g=new THREE.Group(),H=.62,D=.42;
  const top=rbox(len,.035,D,.008,M.oak);top.position.y=H-.0175;g.add(top);
  const body=box(len-.02,H-.1,D-.03,M.white);body.position.set(0,(H-.1)/2+.06,-.005);g.add(body);
  const plinth=box(len-.06,.06,D-.08,M.dark);plinth.position.y=.03;g.add(plinth);
  const doors=Math.max(2,Math.round(len/.6)),dw=(len-.02)/doors;
  for(let i=1;i<doors;i++){const s=box(.006,H-.12,.004,M.dark);s.castShadow=false;s.position.set(-len/2+.01+i*dw,(H-.1)/2+.06,D/2-.018);g.add(s)}
  for(let i=0;i<doors;i++){const hd=box(.12,.012,.015,M.dark);hd.position.set(-len/2+.01+(i+.5)*dw,H-.11,D/2-.01);g.add(hd)}
  return g;
}
function makeClock(M){
  const g=new THREE.Group();
  const rim=cyl(.2,.2,.04,M.dark,48);rim.rotation.x=Math.PI/2;g.add(rim);
  const ft=canvasTex(256,256,(c)=>{c.fillStyle='#fbfaf7';c.beginPath();c.arc(128,128,128,0,7);c.fill();c.fillStyle='#2b2b2b';for(let i=0;i<12;i++){c.save();c.translate(128,128);c.rotate(i*Math.PI/6);c.fillRect(-3,-118,6,i%3?14:26);c.restore()}});
  const face=new THREE.Mesh(new THREE.CircleGeometry(.185,48),new THREE.MeshStandardMaterial({map:ft,roughness:.5}));face.position.z=.021;g.add(face);
  const hand=(len,wd,m)=>{const p=new THREE.Group();const b=box(wd,len,.005,m);b.castShadow=false;b.position.y=len/2-.02;p.add(b);p.position.z=.028;g.add(p);return p};
  g.userData={h:hand(.1,.012,M.dark),m:hand(.15,.008,M.dark),s:hand(.16,.003,new THREE.MeshStandardMaterial({color:0xd23b3b}))};
  return g;
}

/* ---------- room ---------- */
function makeRoom(M,W){
  const g=new THREE.Group(),D=7,H=3.3,back=-1.9;
  M.floor.map.repeat.set(W/2.4,(D+6)/2.4);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(W,D+6),M.floor);floor.rotation.x=-Math.PI/2;floor.position.z=back+D/2;floor.receiveShadow=true;g.add(floor);
  const base=box(W,.08,.015,M.white);base.position.set(0,.04,back+.008);g.add(base);
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(W,H),M.wall);wall.position.set(0,H/2,back);wall.receiveShadow=true;g.add(wall);
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(W,D+6),M.ceil);ceil.rotation.x=Math.PI/2;ceil.position.set(0,H,back+D/2);g.add(ceil);
  // ceiling light strips and a warm cove line on the back wall
  for(const z of[-.8,1.4]){const s=box(W*.62,.02,.08,M.strip);s.castShadow=false;s.position.set(0,H-.01,z);g.add(s)}
  const cove=box(W,.025,.04,M.cove);cove.castShadow=false;cove.position.set(0,H-.18,back+.03);g.add(cove);
  // wood slat panels at both ends of the back wall
  const slatW=1.5;
  for(const side of[-1,1]){
    const cx=side*(W/2-slatW/2-.0);
    for(let i=0;i<14;i++){const s=box(.06,H,.06,M.slat);s.position.set(cx-slatW/2+.05+i*.105,H/2,back+.04);g.add(s)}
  }
  // left window wall with soft daylight outside
  const sky=canvasTex(512,512,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#f4f8fb');gr.addColorStop(.45,'#e3eff2');gr.addColorStop(.62,'#b9d3a6');gr.addColorStop(1,'#8fb37c');c.fillStyle=gr;c.fillRect(0,0,w,h);
    c.filter='blur(14px)';for(let i=0;i<40;i++){c.fillStyle=`rgba(${60+Math.random()*60|0},${120+Math.random()*60|0},${50+Math.random()*30|0},.55)`;c.beginPath();c.arc(Math.random()*w,h*.45+Math.random()*h*.45,30+Math.random()*60,0,7);c.fill()}});
  const glass=new THREE.Mesh(new THREE.PlaneGeometry(D,H),new THREE.MeshBasicMaterial({map:sky,toneMapped:false}));if(M.hdr)glass.material.color.setScalar(1.35);glass.rotation.y=Math.PI/2;glass.position.set(-W/2,H/2,back+D/2);g.add(glass);
  for(let i=0;i<=5;i++){const m=box(.06,H,.07,M.dark);m.position.set(-W/2+.03,H/2,back+i*D/5);g.add(m)}
  const sill=box(.1,.06,D,M.dark);sill.position.set(-W/2+.04,.03,back+D/2);g.add(sill);
  // right wall
  const rw=new THREE.Mesh(new THREE.PlaneGeometry(D,H),M.wall);rw.rotation.y=-Math.PI/2;rw.position.set(W/2,H/2,back+D/2);g.add(rw);
  // big plants in the corners
  const p1=makePlant(M,true);p1.position.set(-W/2+.6,0,back+.6);g.add(p1);
  const p2=makePlant(M,true);p2.position.set(W/2-.6,0,back+.6);g.add(p2);
  return g;
}

/* ---------- robot ---------- */
// The model is one mesh. We split it into head, arms and body by position so each part can move.
function splitRobot(gltf,hi){
  let mesh=null;gltf.scene.traverse(o=>{if(o.isMesh&&!mesh)mesh=o});
  const geo=mesh.geometry,pos=geo.attributes.position,idx=geo.index.array;
  const B={head:[],armL:[],armR:[],body:[]};
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2];
    const y=(pos.getY(a)+pos.getY(b)+pos.getY(c))/3,z=(pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/3;
    const k=y>.088?'head':(z>.178&&y<.075)?'armL':(z<-.178&&y<.075)?'armR':'body';
    B[k].push(a,b,c);
  }
  const old=mesh.material;const mat=hi?new THREE.MeshPhysicalMaterial({map:old.map,normalMap:old.normalMap||null,roughness:.4,metalness:0,clearcoat:.4,clearcoatRoughness:.3,envMapIntensity:.8}):old;
  if(!hi){mat.roughness=.42;mat.metalness=0}
  const parts={};
  for(const k in B){const g=new THREE.BufferGeometry();for(const n in geo.attributes)g.setAttribute(n,geo.attributes[n]);g.setIndex(B[k]);g.computeBoundingSphere();parts[k]=g}
  return{parts,mat};
}
function drawFace(g,w,h,mode,t,blink){
  g.clearRect(0,0,w,h);
  g.fillStyle='#0c1311';const r=22;g.beginPath();g.roundRect(4,4,w-8,h-8,r);g.fill();
  g.save();g.shadowColor='#3dffaa';g.shadowBlur=18;g.fillStyle='#bfffe4';g.strokeStyle='#bfffe4';g.lineCap='round';
  const cx=w/2,cy=h/2;
  if(mode==='rest'){
    g.lineWidth=9;for(const s of[-1,1]){g.beginPath();g.arc(cx+s*62,cy-6,24,.15*Math.PI,.85*Math.PI);g.stroke()}
    g.lineWidth=6;g.beginPath();g.arc(cx,cy+30,12,.2*Math.PI,.8*Math.PI);g.stroke();
  }else{
    let ox=0,oy=0,eh=56;
    if(mode==='edit'){oy=10;ox=Math.sin(t*.9)*8}
    if(mode==='todo'){oy=-10;ox=18+Math.sin(t*.6)*10}
    if(blink)eh=6;
    for(const s of[-1,1]){const ex=cx+s*62+ox,ey=cy-8+oy;g.beginPath();g.roundRect(ex-15,ey-eh/2,30,eh,15);g.fill()}
    g.lineWidth=6;g.beginPath();
    if(mode==='todo'){g.moveTo(cx-10+ox*.4,cy+40);g.lineTo(cx+10+ox*.4,cy+40)}else g.arc(cx+ox*.4,cy+28,14,.2*Math.PI,.8*Math.PI);
    g.stroke();
  }
  g.restore();
}
function makeRobot(R,M){
  const s=1.3;                                     // model is ~0.98 tall; this makes ~1.27 m
  const root=new THREE.Group();
  const inner=new THREE.Group();inner.rotation.y=Math.PI/2;inner.scale.setScalar(s);root.add(inner); // model faces -x; turn it to face the camera
  const hip=new THREE.Group();hip.position.set(0,-.21,0);inner.add(hip);
  const add=(geo,parent,px,py,pz)=>{const m=new THREE.Mesh(geo,R.mat);m.position.set(-px,-py,-pz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
  const bodyPiv=new THREE.Group();hip.add(bodyPiv);
  add(R.parts.body,bodyPiv,0,-.21,0);
  const head=new THREE.Group();head.position.set(0,.09+.21,0);bodyPiv.add(head);add(R.parts.head,head,0,.09,0);
  const armL=new THREE.Group();armL.position.set(0,.045+.21,.2);bodyPiv.add(armL);add(R.parts.armL,armL,0,.045,.2);
  const armR=new THREE.Group();armR.position.set(0,.045+.21,-.2);bodyPiv.add(armR);add(R.parts.armR,armR,0,.045,-.2);
  // animated face screen over the printed one
  const fc=document.createElement('canvas');fc.width=256;fc.height=168;
  const ft=new THREE.CanvasTexture(fc);ft.colorSpace=THREE.SRGBColorSpace;
  const faceMat=M.hdr?new THREE.MeshPhysicalMaterial({map:ft,emissiveMap:ft,emissive:0xffffff,emissiveIntensity:1.8,color:0x050505,roughness:.35,metalness:0,clearcoat:.35,clearcoatRoughness:.2,envMapIntensity:.15,transparent:true})
    :new THREE.MeshBasicMaterial({map:ft,transparent:true,toneMapped:false});
  const face=new THREE.Mesh(new THREE.PlaneGeometry(.405,.266),faceMat);
  face.position.set(-.1795,.314-.09,0);face.rotation.y=-Math.PI/2;head.add(face);
  root.userData={hip,bodyPiv,head,armL,armR,fc,ft,phase:Math.random()*10,nextBlink:1+Math.random()*3,blinkUntil:0,lastFace:''};
  return root;
}
function poseRobot(r,mode,t,dt){
  const u=r.userData,k=Math.min(1,dt*5),p=t+u.phase;
  let hipZ=0,headZ=0,headY=0,headX=0,aLz=0,aLx=0,aRz=0,aRx=0,bob=0;
  if(mode==='edit'){
    aLz=-1.2+Math.sin(p*13)*.07;aRz=-1.2+Math.sin(p*13+Math.PI)*.07;aLx=.42;aRx=-.42;
    headZ=.2+Math.sin(p*1.1)*.03;headY=Math.sin(p*.45)*.1;bob=Math.sin(p*2)*.004;
  }else if(mode==='todo'){
    aLz=-.95;aLx=.35;aRz=-1.55+Math.sin(p*.8)*.05;aRx=-.75;
    headZ=-.06;headY=.12+Math.sin(p*.5)*.18;headX=Math.sin(p*.7)*.08;bob=Math.sin(p*1.2)*.003;
  }else{
    hipZ=-.2;aLz=.12;aLx=.14;aRz=.12;aRx=-.14;headX=.22+Math.sin(p*.4)*.04;headZ=-.12;bob=Math.sin(p*1.0)*.006;
  }
  const L=(o,key,v)=>o[key]=lerp(o[key],v,k);
  L(u.hip.rotation,'z',hipZ);L(u.head.rotation,'z',headZ);L(u.head.rotation,'y',headY);L(u.head.rotation,'x',headX);
  L(u.armL.rotation,'z',aLz);L(u.armL.rotation,'x',aLx);L(u.armR.rotation,'z',aRz);L(u.armR.rotation,'x',aRx);
  u.bodyPiv.position.y=bob;
  // face
  let blink=false;if(t>u.nextBlink){u.blinkUntil=t+.13;u.nextBlink=t+2.5+Math.random()*3.5}
  if(t<u.blinkUntil)blink=true;
  const key=mode+(blink?'b':'')+(mode==='rest'?'':Math.round(t*8));
  if(key!==u.lastFace){drawFace(u.fc.getContext('2d'),u.fc.width,u.fc.height,mode,p,blink);u.ft.needsUpdate=true;u.lastFace=key}
}

/* ---------- data ---------- */
function deskData(d){
  const byClient=new Map(d.clients.map(c=>[c.id,{...c,edit:[],todo:[]}]));
  for(const t of d.tasks){const c=byClient.get(t.client);if(!c)continue;if(t.status==='edit')c.edit.push(t);else if(t.status==='todo')c.todo.push(t)}
  const list=[...byClient.values()];
  list.forEach(c=>{c.mode=c.edit.length?'edit':c.todo.length?'todo':'rest'});
  const rank={edit:0,todo:1,rest:2};
  list.sort((a,b)=>rank[a.mode]-rank[b.mode]||(b.edit.length+b.todo.length)-(a.edit.length+a.todo.length));
  return{desks:list.slice(0,MAX_DESKS),hidden:Math.max(0,list.length-MAX_DESKS)};
}
const ICONS=['🎬','🌿','◈','✦','▣','◉'];
const VIGNETTE={uniforms:{tDiffuse:{value:null},amt:{value:.3}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D tDiffuse;uniform float amt;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 d=vUv-.5;c.rgb*=1.-amt*dot(d,d)*1.6;gl_FragColor=c;}'};
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};

/* ---------- mount ---------- */
export function mount(root,api){
  if(!document.getElementById('stCss')){const st=document.createElement('style');st.id='stCss';st.textContent=CSS;document.head.appendChild(st)}
  root.innerHTML=`<div class="stWrap"><canvas aria-label="3D studio: one robot for each client"></canvas><div class="stLayer"></div>
    <div class="stTop"><span class="stTag">Studio · preview</span><span class="sp"></span><button type="button" data-st="reset">Reset view</button><button type="button" data-st="work">Back to Work</button></div>
    <div class="stHint">Drag to look around · Click a robot to zoom in · Click a task to edit it</div>
    <button type="button" class="stNav l" data-st="prev" aria-label="Previous desk" hidden>‹</button><button type="button" class="stNav r" data-st="next" aria-label="Next desk" hidden>›</button>
    <div class="stBar"></div><div class="stMsg">Loading the studio…</div></div>`;
  const wrap=root.querySelector('.stWrap'),canvas=wrap.querySelector('canvas'),layer=wrap.querySelector('.stLayer'),bar=wrap.querySelector('.stBar'),msg=wrap.querySelector('.stMsg');
  setTimeout(()=>{const h=wrap.querySelector('.stHint');if(h)h.style.opacity=0},7000);

  // phones get the light version; PCs get soft shadows in corners (AO), glow and a lens vignette
  const hi=!(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<820)&&!/[?&]lo\b/.test(location.search);
  const renderer=new THREE.WebGLRenderer({canvas,antialias:!hi,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,hi?1.5:1.75));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=hi?1.0:1.05;renderer.outputColorSpace=THREE.SRGBColorSpace;
  const scene=new THREE.Scene();scene.background=new THREE.Color(0xefe9e1);
  const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=hi?.6:.55;
  const camera=new THREE.PerspectiveCamera(36,1,.1,60);
  const controls=new OrbitControls(camera,canvas);
  controls.enableDamping=true;controls.dampingFactor=.08;controls.enablePan=false;
  controls.minPolarAngle=1.05;controls.maxPolarAngle=1.53;controls.minAzimuthAngle=-.65;controls.maxAzimuthAngle=.65;controls.minDistance=2.2;
  scene.add(new THREE.HemisphereLight(0xfffaf2,0xe2d6c6,hi?.8:1.25));
  const sun=new THREE.DirectionalLight(0xfff1dd,hi?3.0:2.4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;
  scene.add(sun,sun.target);
  const fillL=new THREE.DirectionalLight(0xe8f0ff,.5);fillL.position.set(4,4,6);scene.add(fillL);

  const M=makeMats();M.hdr=hi;
  if(hi){M.strip.color.multiplyScalar(2.2);M.cove.color.multiplyScalar(1.8);M.glow.color.multiplyScalar(3);M.bulb.color.multiplyScalar(5);
    M.wall.emissiveIntensity=.07;M.ceil.emissiveIntensity=.3}
  let composer=null,gtao=null;
  if(hi){
    composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4}));
    composer.addPass(new RenderPass(scene,camera));
    gtao=new GTAOPass(scene,camera,1,1);
    gtao.updateGtaoMaterial({radius:.4,distanceExponent:1.5,thickness:1,scale:1.2,samples:16});
    gtao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:16});
    composer.addPass(gtao);
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(256,256),.3,.55,1.3));
    composer.addPass(new ShaderPass(VIGNETTE));
    composer.addPass(new OutputPass());
  }
  const perf={n:0,sum:0,step:0};canvas.dataset.fx=hi?'full':'basic';
  const world=new THREE.Group();scene.add(world);
  let clock=null,R=null,desks=[],data=null,n=0,focus=null,fit={pos:new THREE.Vector3(),tgt:new THREE.Vector3()},fly=null,running=true,last=performance.now(),t0=last,sig='';

  function fitHeight(){const r=wrap.getBoundingClientRect(),z=(r.height/wrap.offsetHeight)||1;const h=Math.max(420,(innerHeight-(r.top+scrollY)-14)/z);if(Math.abs(wrap.clientHeight-h)>2)wrap.style.height=h+'px'}
  addEventListener('resize',fitHeight);
  function layout(){
    fitHeight();const w=wrap.clientWidth,h=wrap.clientHeight;renderer.setSize(w,h,false);if(composer)composer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();
    const rowW=Math.max(1,n)*GAP;const vf=THREE.MathUtils.degToRad(camera.fov)/2;const hf=Math.atan(Math.tan(vf)*camera.aspect);
    const showW=camera.aspect<1?GAP*1.05:rowW+.35;
    const d=Math.max(3.2,(showW/2)/Math.tan(hf));
    fit.tgt.set(0,1.3,-.6);fit.pos.set(0,1.95,-.6+d);
    controls.maxDistance=d*1.35;
    const small=camera.aspect<1&&n>1;wrap.querySelector('[data-st=prev]').hidden=!small;wrap.querySelector('[data-st=next]').hidden=!small;
    if(small&&focus===null)focus=0;
    goTo(focus,true);
  }
  function goTo(i,instant){
    focus=i;let p,t;
    if(i===null){p=fit.pos.clone();t=fit.tgt.clone()}
    else{const x=desks[i]?desks[i].x:0;const d=camera.aspect<1?4.9:3.5;t=new THREE.Vector3(x,camera.aspect<1?1.5:1.55,-.6);p=new THREE.Vector3(x,1.95,-.6+d)}
    if(instant){camera.position.copy(p);controls.target.copy(t);controls.update();fly=null}
    else fly={p0:camera.position.clone(),t0:controls.target.clone(),p,t,s:0};
  }

  function build(){
    world.clear();layer.innerHTML='';desks=[];
    const dd=deskData(data);n=dd.desks.length;
    const W=Math.max(10,n*GAP+4.4);
    world.add(makeRoom(M,W));
    const back=-1.9,rowLen=Math.max(2,n*GAP+.4);
    const rugM=rbox(n*GAP+.8,.012,2.8,.005,M.rug);rugM.position.set(0,.006,.1);rugM.castShadow=false;world.add(rugM);
    const sb=makeSideboard(M,rowLen);sb.position.set(0,0,back+.22);world.add(sb);
    for(let i=0;i<=n;i++){const x=(i-n/2)*GAP,k=i%4;let o;
      if(k===0){o=makePlant(M);o.scale.setScalar(1.5)}else if(k===1){o=makeBooks();o.rotation.y=.2}else if(k===2)o=makeVase(M);else o=makeFrame(M,i);
      o.position.set(x+(rnd(i+11)-.5)*.3,.62,back+.22+(k===3?-.08:0));world.add(o)}
    clock=makeClock(M);clock.position.set(n%2?GAP/2:0,2.62,back+.03);world.add(clock);
    sun.position.set(-W/2-2,5.2,1.8);sun.target.position.set(0,0,-.6);
    const sc=sun.shadow.camera;sc.left=-W/2;sc.right=W/2;sc.top=5;sc.bottom=-3;sc.near=.5;sc.far=W+12;sc.updateProjectionMatrix();
    dd.desks.forEach((c,i)=>{
      const x=(i-(n-1)/2)*GAP;const g=new THREE.Group();g.position.x=x;world.add(g);
      g.add(makeDesk(M));
      const chair=makeChair(M);chair.position.set(.42+rnd(i)*.12,0,.74+rnd(i+7)*.08);chair.rotation.y=.45+rnd(i+3)*.35;g.add(chair);
      const mug=makeMug(M);mug.position.set(.5,DESK_TOP,.16);mug.rotation.y=rnd(i+5)*6;g.add(mug);
      const lampL=new THREE.SpotLight(0xffd29a,hi?.8:.55,1.8,.8,.9,2);lampL.position.set(-.38,1.1,-.18);lampL.target.position.set(-.22,DESK_TOP,0);g.add(lampL,lampL.target);
      const scrL=new THREE.PointLight(0x8fc0ff,0,.9,2);scrL.position.set(0,.93,-.18);g.add(scrL);
      const lamp=makeLamp(M);lamp.position.set(-.62,DESK_TOP,-.18);g.add(lamp);
      const plant=makePlant(M);plant.position.set(-.48,DESK_TOP,.18);g.add(plant);
      const pens=makePens(M);pens.position.set(.62,DESK_TOP,-.05);g.add(pens);
      const laptop=makeLaptop(M);laptop.position.set(0,DESK_TOP,-.13);g.add(laptop);
      const book=makeBook(M);book.position.set(0,DESK_TOP,-.14);g.add(book);
      const charger=makeCharger(M);charger.position.set(.34,DESK_TOP,-.1);g.add(charger);
      const robot=makeRobot(R,M);robot.position.set(0,DESK_TOP+.16,-.66);g.add(robot);
      robot.traverse(o=>{if(o.isMesh)o.userData.desk=i});
      const el=document.createElement('div');el.className='stHolo';el.style.animationDelay=(-i*1.3)+'s';layer.appendChild(el);
      desks.push({c,x,g,robot,laptop,book,charger,scrL,el,anchor:new THREE.Vector3(x,1.84,-.7)});
    });
    if(!n){msg.textContent='Add a client and some work to see your robots here.';msg.hidden=false}else msg.hidden=true;
    layout();
  }
  function fill(){
    const dd=deskData(data);
    desks.forEach((D,i)=>{
      const c=dd.desks[i]||D.c;D.c=c;
      D.laptop.visible=c.mode==='edit';D.book.visible=c.mode==='todo';D.charger.visible=c.mode==='rest';
      const pill=c.mode==='edit'?`EDITING ${c.edit.length}`:c.mode==='todo'?`TO DO ${c.todo.length}`:'NO WORK';
      const items=c.mode==='edit'?c.edit:c.todo;
      const rows=items.slice(0,3).map(t=>`<button type="button" data-edit="${esc(t.id)}" title="Edit: ${esc(t.title)}"><span class="${c.mode==='edit'?'pl':'bx'}"></span>${esc(t.title||'Untitled')}</button>`).join('')
        +(items.length>3?`<button type="button" class="more" data-st="work">+${items.length-3} more on the Work page</button>`:'');
      const body=c.mode==='rest'?`<div class="stBatt"><i><b></b><span class="bolt">⚡</span></i>Charging</div>`:`<div class="stList">${rows}</div>`;
      D.el.innerHTML=`<h3 data-desk="${i}" title="Zoom to ${esc(c.name)}"><span class="ic">${ICONS[i%ICONS.length]}</span>${esc(c.name)}</h3><span class="stPill ${c.mode==='edit'?'edit':c.mode==='todo'?'todo':'rest'}">${pill}</span>${body}`;
    });
    bar.innerHTML=`<span class="ok">✓</span><span>Work done</span><strong>${esc(data.rs(data.work))}</strong><span class="sep"></span><span class="wait">◷</span><span>Pending</span><strong>${esc(data.rs(data.owed))}</strong>`;
    bar.title=`Work done in ${data.mName} · Pending payment, all months`+(dd.hidden?` · ${dd.hidden} more client${dd.hidden>1?'s':''} not shown`:'');
  }
  function refresh(d){
    data=d;if(!R)return;
    const s=deskData(d).desks.map(c=>c.id).join('|');
    if(s!==sig){sig=s;build()}
    fill();
  }

  // clicks: robots zoom in, hologram tasks open the edit window
  const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let down=null;
  canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
  canvas.addEventListener('pointerup',e=>{
    if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
    const r=canvas.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
    ray.setFromCamera(mouse,camera);
    const hit=ray.intersectObjects(desks.map(d=>d.robot),true)[0];
    if(hit&&hit.object.userData.desk!==undefined)goTo(hit.object.userData.desk);
  });
  controls.addEventListener('start',()=>{fly=null});
  wrap.addEventListener('click',e=>{
    const b=e.target.closest('[data-edit],[data-st],[data-desk]');if(!b)return;
    if(b.dataset.edit)api.openEdit(b.dataset.edit);
    else if(b.dataset.desk!==undefined)goTo(+b.dataset.desk);
    else if(b.dataset.st==='reset')goTo(camera.aspect<1&&n>1?0:null);
    else if(b.dataset.st==='work')api.goWork();
    else if(b.dataset.st==='prev')goTo(((focus??0)-1+n)%n);
    else if(b.dataset.st==='next')goTo(((focus??0)+1)%n);
  });
  const ro=new ResizeObserver(()=>layout());ro.observe(wrap);

  const v=new THREE.Vector3(),v2=new THREE.Vector3();
  function placeHolos(){
    const w=wrap.clientWidth,h=wrap.clientHeight;
    for(const D of desks){
      v.copy(D.anchor).project(camera);
      if(v.z>1||v.x<-1.6||v.x>1.6){D.el.style.display='none';continue}
      v2.set(D.anchor.x+1,D.anchor.y,D.anchor.z).project(camera);
      const pxPerM=Math.abs(v2.x-v.x)*w/2;const sc=Math.max(.45,Math.min(1.05,pxPerM*1.6/300));
      D.el.style.display='';
      D.el.style.transform=`translate(${(v.x+1)/2*w-150}px,${(1-v.y)/2*h-D.el.offsetHeight}px) scale(${sc})`;
    }
  }
  function frame(now){
    if(!running)return;
    const raw=(now-last)/1000,dt=Math.min(.05,raw);last=now;const t=(now-t0)/1000;
    if(fly){fly.s=Math.min(1,fly.s+dt*1.4);const e=1-Math.pow(1-fly.s,3);camera.position.lerpVectors(fly.p0,fly.p,e);controls.target.lerpVectors(fly.t0,fly.t,e);if(fly.s>=1)fly=null}
    controls.update();
    for(const D of desks){poseRobot(D.robot,D.c.mode,t,dt);if(D.c.mode==='rest'){D.charger.userData.ring.material.opacity=.5+.4*Math.sin(t*2.2)}
      if(D.laptop.visible)D.laptop.userData.screen.material.color.setHSL(.6,.6,.72+.05*Math.sin(t*3));
      D.scrL.intensity=D.c.mode==='edit'?(hi?.16:.12)*(1+.12*Math.sin(t*3+D.x)):0}
    if(clock){const d=new Date(),s=d.getSeconds()+d.getMilliseconds()/1e3,m=d.getMinutes()+s/60,h=d.getHours()%12+m/60,u=clock.userData;
      u.s.rotation.z=-s/60*Math.PI*2;u.m.rotation.z=-m/60*Math.PI*2;u.h.rotation.z=-h/12*Math.PI*2}
    if(composer)composer.render(dt);else renderer.render(scene,camera);placeHolos();
    // if the PC is too slow, drop the extra effects step by step
    if(composer&&raw<.2){perf.sum+=raw;if(++perf.n>=90){const avg=perf.sum/perf.n;perf.n=perf.sum=0;
      if(avg>.045){if(++perf.step===2){gtao.enabled=false;canvas.dataset.fx='noao'}else if(perf.step>=4){composer=null;canvas.dataset.fx='basic';renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));layout()}}}}
  }
  renderer.setAnimationLoop(frame);

  new GLTFLoader().load(ROBOT_URL,gltf=>{R=splitRobot(gltf,hi);if(data){sig='';refresh(data)}},undefined,err=>{msg.textContent='Could not load the robot. Check your internet and reload.';console.error(err)});
  refresh(api.data());

  return{
    refresh,
    pause(){running=false;renderer.setAnimationLoop(null)},
    resume(){if(running)return;running=true;last=performance.now();renderer.setAnimationLoop(frame);layout()},
  };
}
