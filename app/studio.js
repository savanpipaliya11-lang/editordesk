// Editor Desk Studio: a 3D office with one robot per client.
// Loaded only when the studio is opened (#studio, or under the Work board). Uses three.js from jsDelivr.
import * as THREE from './studio/three-lib.js';  // three.js 0.170 parts, bundled into one file (see studio-src/three-lib.entry.js)
const {GLTFLoader,MeshoptDecoder,OrbitControls,RoomEnvironment,RoundedBoxGeometry,EffectComposer,RenderPass,GTAOPass,UnrealBloomPass,OutputPass,ShaderPass}=THREE;

const ROBOT_URL='/app/studio/robot-v2.glb'; // compressed (meshopt); robot.glb stays for old cached pages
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
.stPill.edit{background:#a8dcff}.stPill.todo{background:#ffdc9e;color:#4a2a00}.stPill.rest{background:#9ff0d2}.stPill.late,.stPill.due{background:#fff;color:#c4161c}
/* urgency colours: red = late or due today (blinks), orange = to do, blue = editing (moving shine), green = done / no work (calm) */
.stHolo.u-todo{background:linear-gradient(160deg,rgba(240,168,60,.7),rgba(214,122,28,.58));border-color:rgba(255,232,190,.95);box-shadow:0 0 24px rgba(255,170,60,.5),inset 0 0 18px rgba(255,255,255,.25)}
.stHolo.u-rest{background:linear-gradient(160deg,rgba(72,184,138,.64),rgba(38,146,108,.54));border-color:rgba(205,255,232,.9);box-shadow:0 0 20px rgba(90,220,160,.4),inset 0 0 18px rgba(255,255,255,.22)}
.stHolo.u-late,.stHolo.u-due{background:linear-gradient(160deg,rgba(236,72,72,.76),rgba(186,32,44,.66));border-color:rgba(255,210,210,.95);animation:stFloat 5s ease-in-out infinite,stAlarm 1.4s ease-in-out infinite}
@keyframes stAlarm{50%{box-shadow:0 0 42px rgba(255,60,60,.9),inset 0 0 22px rgba(255,255,255,.35);border-color:#fff}}
.stHolo.u-edit{overflow:hidden}
.stHolo.u-edit::before{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.28) 50%,transparent 65%);transform:translateX(-100%);animation:stShine 3.2s ease-in-out infinite;pointer-events:none}
@keyframes stShine{60%,100%{transform:translateX(100%)}}
.stList em{margin-left:auto;font-style:normal;font-size:11px;font-weight:700;background:#fff;color:#c4161c;border-radius:6px;padding:1px 6px;flex:none}
.stHolo.u-rest .stDone{font-size:16px;font-weight:700;margin:2px 0 8px}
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
.stHint{position:absolute;left:50%;top:58px;transform:translateX(-50%);font-size:12px;color:#5a5249;background:rgba(255,255,255,.6);padding:4px 10px;border-radius:99px;pointer-events:none;transition:opacity 1s}
.stMsg{position:absolute;inset:0;display:grid;place-items:center;color:#5a5249;font-size:15px}
.stEmpty{display:flex;flex-direction:column;align-items:center;gap:12px;max-width:min(360px,86%);text-align:center;background:rgba(255,255,255,.93);color:#1d1d1d;padding:18px 22px;border-radius:16px;box-shadow:0 6px 24px rgba(0,0,0,.15);font-size:16px;line-height:1.4}
.stEmpty a{background:#1240e0;color:#fff;text-decoration:none;font-weight:600;padding:9px 18px;border-radius:10px}
.stWrap.emb{height:min(72vh,700px);min-height:480px}
.stBar{cursor:pointer}.stBar:hover,.stBar:focus-visible{border-color:#fff;box-shadow:0 0 26px rgba(150,220,255,.6);outline:0}
.stDone{text-align:center;font-size:13px;margin:-4px 0 9px;opacity:.95;text-shadow:0 1px 4px rgba(20,60,100,.4)}
.stTip{position:absolute;z-index:6;left:0;top:0;pointer-events:none;background:rgba(255,255,255,.96);color:#1d1d1d;border-radius:12px;padding:9px 13px;font-size:13px;line-height:1.5;box-shadow:0 4px 18px rgba(0,0,0,.18);white-space:nowrap}
.stTip b{display:block;font-size:15px}
.stCard{position:absolute;z-index:5;right:14px;top:58px;width:320px;max-height:calc(100% - 150px);overflow:auto;background:rgba(255,255,255,.97);color:#1d1d1d;border-radius:16px;padding:14px 16px 16px;box-shadow:0 8px 30px rgba(0,0,0,.22);pointer-events:auto;text-align:left}
.stCard h4{margin:0 34px 10px 0;font-size:19px;line-height:1.25}
.stCard .x{position:absolute;right:10px;top:10px;width:32px;height:32px;border:0;border-radius:99px;background:#f0ebe4;color:#1d1d1d;font-size:20px;line-height:1;cursor:pointer}
.stStats{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px}
.stStats div{background:#f4f0ea;border-radius:10px;padding:7px 10px;font-size:12px;color:#5a5249}
.stStats b{display:block;font-size:17px;color:#1d1d1d}
.stCard h5{margin:12px 0 4px;font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:#6b635a}
.stCard .row{all:unset;box-sizing:border-box;display:flex;gap:9px;align-items:center;width:100%;padding:7px 9px;border-radius:9px;cursor:pointer;font-size:14px}
.stCard .row:hover,.stCard .row:focus-visible{background:#f0ebe4}
.stCard .row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stCard .row i{flex:none;width:16px;text-align:center;font-style:normal;color:#6b635a}
.stCard .none{color:#6b635a;font-size:14px;margin:10px 0 0}
.stCard .go{margin-top:12px;width:100%;border:0;border-radius:10px;background:#1240e0;color:#fff;font:inherit;font-size:14px;font-weight:600;padding:10px;cursor:pointer}
.stCheer{position:absolute;left:50%;top:-50px;padding:6px 16px;border-radius:99px;background:#22b866;color:#fff;font-size:20px;font-weight:700;white-space:nowrap;box-shadow:0 0 20px rgba(40,220,120,.6);pointer-events:none;animation:stCheer 1.9s ease-out forwards}
@keyframes stCheer{0%{opacity:0;transform:translate(-50%,14px) scale(.7)}15%{opacity:1;transform:translate(-50%,0) scale(1.06)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-34px)}}
.stFlat{position:absolute;inset:0;overflow:auto;padding:62px 18px 96px;background:linear-gradient(#f3eee7,#e7dfd4)}
.stFlatNote{margin:0 0 14px;text-align:center;color:#5a5249;font-size:14px}
.stFlatGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;align-items:start}
.stFlat .stHolo{position:relative;width:auto;transform:none!important;animation:none;background:linear-gradient(160deg,#5d9bc9,#4579b0)}
.stFlat .stHolo.u-todo{background:linear-gradient(160deg,#e9a446,#d27a22)}.stFlat .stHolo.u-rest{background:linear-gradient(160deg,#3fae82,#2a8f6a)}.stFlat .stHolo.u-late,.stFlat .stHolo.u-due{background:linear-gradient(160deg,#e04848,#b4202c);animation:stAlarm 1.4s ease-in-out infinite}
@media (max-width:700px){.stCard{left:8px;right:8px;width:auto;top:auto;bottom:62px;max-height:58%}}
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
  // the file is compressed (whole numbers + a scale on the node): turn it back into plain metres
  for(const n in mesh.geometry.attributes){const at=mesh.geometry.attributes[n];if(at.array instanceof Float32Array&&!at.isInterleavedBufferAttribute)continue;
    const f=new Float32Array(at.count*at.itemSize);for(let i=0;i<at.count;i++)for(let k=0;k<at.itemSize;k++)f[i*at.itemSize+k]=at.getComponent(i,k);mesh.geometry.setAttribute(n,new THREE.BufferAttribute(f,at.itemSize))}
  gltf.scene.updateMatrixWorld(true);mesh.geometry.applyMatrix4(mesh.matrixWorld);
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
  if(mode==='cheer'){
    g.lineWidth=10;for(const s of[-1,1]){g.beginPath();g.arc(cx+s*62,cy+6,22,1.15*Math.PI,1.85*Math.PI);g.stroke()}
    g.lineWidth=7;g.beginPath();g.arc(cx,cy+20,24,.15*Math.PI,.85*Math.PI);g.stroke();
  }else if(mode==='rest'){
    g.lineWidth=9;for(const s of[-1,1]){g.beginPath();g.arc(cx+s*62,cy-6,24,.15*Math.PI,.85*Math.PI);g.stroke()}
    g.lineWidth=6;g.beginPath();g.arc(cx,cy+30,12,.2*Math.PI,.8*Math.PI);g.stroke();
  }else{
    let ox=0,oy=0,eh=56;
    if(mode==='edit'){oy=10;ox=Math.sin(t*.9)*8}
    if(mode==='todo'){oy=-10;ox=18+Math.sin(t*.6)*10}
    if(mode==='worry'){oy=2;ox=Math.sin(t*3.2)*14;g.shadowColor='#ff5a4a';g.fillStyle=g.strokeStyle='#ffd4cc';eh=Math.max(eh,48);
      g.lineWidth=6;for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*40+ox,cy-58);g.lineTo(cx+s*82+ox,cy-44);g.stroke()}}
    if(blink)eh=6;
    for(const s of[-1,1]){const ex=cx+s*62+ox,ey=cy-8+oy;g.beginPath();g.roundRect(ex-15,ey-eh/2,30,eh,15);g.fill()}
    g.lineWidth=6;g.beginPath();
    if(mode==='worry'){const mx=cx+ox*.4;g.moveTo(mx-18,cy+42);g.quadraticCurveTo(mx-9,cy+34,mx,cy+42);g.quadraticCurveTo(mx+9,cy+50,mx+18,cy+42)}
    else if(mode==='todo'){g.moveTo(cx-10+ox*.4,cy+40);g.lineTo(cx+10+ox*.4,cy+40)}else g.arc(cx+ox*.4,cy+28,14,.2*Math.PI,.8*Math.PI);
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
  root.userData={hip,bodyPiv,head,armL,armR,fc,ft,phase:Math.random()*10,nextBlink:1+Math.random()*3,blinkUntil:0,lastFace:'',nextLook:3+Math.random()*6,lookUntil:0,lookY:0};
  return root;
}
function poseRobot(r,mode,t,dt,cheer=0,worry=false){
  const u=r.userData,k=Math.min(1,dt*(cheer>0?9:5)),p=t+u.phase;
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
  // now and then an awake robot looks up and around for a moment
  if(t>u.nextLook){u.lookUntil=t+1.3+Math.random()*1.2;u.lookY=(Math.random()<.5?-1:1)*(.3+Math.random()*.3);u.nextLook=t+6+Math.random()*8}
  if(mode!=='rest'&&t<u.lookUntil){headY=u.lookY;headZ=mode==='edit'?.04:-.1}
  if(worry&&mode!=='rest'){headY+=Math.sin(p*3.2)*.12;bob+=Math.abs(Math.sin(p*6))*.004}
  // work just moved to Done: wave and hop
  if(cheer>0){hipZ=0;aRz=-2.7;aRx=-.35+Math.sin(t*14)*.3;aLz=-.5;aLx=.2;headZ=-.18;headY=-.12+Math.sin(t*5)*.06;headX=0;bob=Math.abs(Math.sin(t*7))*.035}
  const L=(o,key,v)=>o[key]=lerp(o[key],v,k);
  L(u.hip.rotation,'z',hipZ);L(u.head.rotation,'z',headZ);L(u.head.rotation,'y',headY);L(u.head.rotation,'x',headX);
  L(u.armL.rotation,'z',aLz);L(u.armL.rotation,'x',aLx);L(u.armR.rotation,'z',aRz);L(u.armR.rotation,'x',aRx);
  u.bodyPiv.position.y=bob;
  // face
  let blink=false;if(t>u.nextBlink){u.blinkUntil=t+.13;u.nextBlink=t+2.5+Math.random()*3.5}
  if(t<u.blinkUntil)blink=true;
  const fm=cheer>0?'cheer':worry&&mode!=='rest'?'worry':mode;
  const key=fm+(blink?'b':'')+(fm==='rest'||fm==='cheer'?'':Math.round(t*8));
  if(key!==u.lastFace){drawFace(u.fc.getContext('2d'),u.fc.width,u.fc.height,fm,p,blink&&fm!=='cheer');u.ft.needsUpdate=true;u.lastFace=key}
}

/* ---------- data ---------- */
function deskData(d){
  const byClient=new Map(d.clients.map(c=>[c.id,{...c,edit:[],todo:[],done:[]}]));
  for(const t of d.tasks){const c=byClient.get(t.client);if(!c)continue;
    if(t.status==='edit')c.edit.push(t);else if(t.status==='todo')c.todo.push(t);else if(t.status==='done'&&String(t.date||'').startsWith(d.month))c.done.push(t)}
  const list=[...byClient.values()];
  const today=(x=>`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`)(new Date());
  list.forEach(c=>{const open=[...c.edit,...c.todo];c.late=open.filter(t=>t.due&&t.due<today);c.dueToday=open.filter(t=>t.due===today);
    const hot=t=>t.due&&t.due<=today?0:1;c.edit.sort((a,b)=>hot(a)-hot(b));c.todo.sort((a,b)=>hot(a)-hot(b));});
  list.forEach(c=>{c.mode=c.edit.length?'edit':c.todo.length?'todo':'rest';c.urg=c.late.length?'late':c.dueToday.length?'due':c.mode;c.done.sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')))});
  // each client keeps its own desk (client order); with more than MAX_DESKS clients the busiest ones get a desk
  const rank={edit:0,todo:1,rest:2};
  const keep=new Set(list.slice().sort((a,b)=>rank[a.mode]-rank[b.mode]||(b.edit.length+b.todo.length)-(a.edit.length+a.todo.length)).slice(0,MAX_DESKS));
  return{all:list,desks:list.filter(c=>keep.has(c)),hidden:Math.max(0,list.length-MAX_DESKS)};
}
const ICONS=['🎬','🌿','◈','✦','▣','◉'];
const VIGNETTE={uniforms:{tDiffuse:{value:null},amt:{value:.3}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D tDiffuse;uniform float amt;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 d=vUv-.5;c.rgb*=1.-amt*dot(d,d)*1.6;gl_FragColor=c;}'};
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};

/* ---------- mount ---------- */
// api: data(), openEdit(id), goWork(), goFull(), goMoney(), openClient(id), hide()
export function mount(root,api){
  if(!document.getElementById('stCss')){const st=document.createElement('style');st.id='stCss';st.textContent=CSS;document.head.appendChild(st)}
  root.innerHTML=`<div class="stWrap"><canvas aria-label="3D studio: one robot for each client"></canvas><div class="stLayer"></div>
    <div class="stTop"><span class="stTag">Studio</span><span class="sp"></span><button type="button" data-st="view" hidden>Corner view</button><button type="button" data-st="reset">Reset view</button><button type="button" data-st="full" hidden>Full screen</button><button type="button" data-st="hide" hidden>Hide studio</button><button type="button" data-st="work">Back to Work</button></div>
    <div class="stHint">Drag to look around · Point at a robot for a summary · Click a robot or a task</div>
    <button type="button" class="stNav l" data-st="prev" aria-label="Previous desk" hidden>‹</button><button type="button" class="stNav r" data-st="next" aria-label="Next desk" hidden>›</button>
    <div class="stBar" role="button" tabindex="0" data-st="money"></div><div class="stTip" hidden></div><div class="stCard" hidden></div><div class="stMsg">Loading the studio…</div></div>`;
  const wrap=root.querySelector('.stWrap'),canvas=wrap.querySelector('canvas'),layer=wrap.querySelector('.stLayer'),bar=wrap.querySelector('.stBar'),msg=wrap.querySelector('.stMsg'),
    tip=wrap.querySelector('.stTip'),card=wrap.querySelector('.stCard'),hint=wrap.querySelector('.stHint');
  const btn=k=>wrap.querySelector(`[data-st=${k}]`);
  setTimeout(()=>{hint.style.opacity=0},7000);

  // phones get the light version; PCs get soft shadows in corners (AO), glow and a lens vignette
  const hi=!(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<820)&&!/[?&]lo\b/.test(location.search);
  let emb=false,flat=false,flatBox=null,corner=localStorage.getItem('edStudioCorner')==='1';
  let renderer=null,scene=null,camera=null,controls=null,sun=null,composer=null,gtao=null,M=null,world=null;
  let warming=false,clock=null,R=null,desks=[],holos=[],dl=[],data=null,n=0,focus=null,fly=null,running=true,last=performance.now(),sig=null,cardId=null,prevDone=null,prevMonth=null;
  const t0=last,now=()=>(performance.now()-t0)/1000,fit={pos:new THREE.Vector3(),tgt:new THREE.Vector3()},cheer=new Map(),perf={n:0,sum:0,step:0};
  const mon=()=>data?String(data.mName).split(' ')[0]:'';

  // can this device draw 3D? (?flat in the address forces the simple view, for testing)
  let canGL=!/[?&]flat\b/.test(location.search);
  if(canGL){try{const c=document.createElement('canvas');canGL=!!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')))}catch(e){canGL=false}}
  if(canGL){try{init3D()}catch(e){console.error(e);canGL=false}}

  function init3D(){
    renderer=new THREE.WebGLRenderer({canvas,antialias:!hi,powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(devicePixelRatio,hi?1.5:1.75));
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=hi?1.0:1.05;renderer.outputColorSpace=THREE.SRGBColorSpace;
    scene=new THREE.Scene();scene.background=new THREE.Color(0xefe9e1);
    const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=hi?.6:.55;
    camera=new THREE.PerspectiveCamera(36,1,.1,60);
    controls=new OrbitControls(camera,canvas);
    controls.enableDamping=true;controls.dampingFactor=.08;controls.enablePan=false;
    controls.minPolarAngle=1.05;controls.maxPolarAngle=1.53;controls.minAzimuthAngle=-.65;controls.maxAzimuthAngle=.95;controls.minDistance=2.2;
    controls.addEventListener('start',()=>{fly=null});
    scene.add(new THREE.HemisphereLight(0xfffaf2,0xe2d6c6,hi?.8:1.25));
    sun=new THREE.DirectionalLight(0xfff1dd,hi?3.0:2.4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;
    scene.add(sun,sun.target);
    const fillL=new THREE.DirectionalLight(0xe8f0ff,.5);fillL.position.set(4,4,6);scene.add(fillL);
    M=makeMats();M.hdr=hi;
    if(hi){M.strip.color.multiplyScalar(2.2);M.cove.color.multiplyScalar(1.8);M.glow.color.multiplyScalar(3);M.bulb.color.multiplyScalar(5);
      M.wall.emissiveIntensity=.07;M.ceil.emissiveIntensity=.3}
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
    canvas.dataset.fx=hi?'full':'basic';
    world=new THREE.Group();scene.add(world);
  }

  // no 3D: show the same desks as simple cards
  function goFlat(why){
    if(flat)return;flat=true;console.warn('Studio: simple view ('+why+')');
    if(renderer){renderer.setAnimationLoop(null);try{renderer.dispose()}catch(e){}}
    canvas.hidden=true;layer.innerHTML='';desks=[];holos=[];tip.hidden=true;hint.hidden=true;
    for(const k of['view','reset','prev','next'])btn(k).hidden=true;
    flatBox=document.createElement('div');flatBox.className='stFlat';wrap.insertBefore(flatBox,layer);
    msg.hidden=true;sig=null;if(data)refresh(data);
  }

  function fitHeight(){
    if(emb)return;
    const r=wrap.getBoundingClientRect(),z=(r.height/wrap.offsetHeight)||1;const h=Math.max(420,(innerHeight-(r.top+scrollY)-14)/z);if(Math.abs(wrap.clientHeight-h)>2)wrap.style.height=h+'px';
  }
  addEventListener('resize',fitHeight);
  const wide=()=>camera&&camera.aspect>=1;
  const homeFocus=()=>camera&&camera.aspect<1&&n>1?0:null;
  function layout(instant=true){
    fitHeight();if(flat||!renderer)return;
    const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;
    renderer.setSize(w,h,false);if(composer)composer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();
    const rowW=Math.max(1,n)*GAP;const vf=THREE.MathUtils.degToRad(camera.fov)/2;const hf=Math.atan(Math.tan(vf)*camera.aspect);
    const showW=camera.aspect<1?GAP*1.05:rowW+.35;
    const few=n<=2&&camera.aspect>=1,d=Math.max(few?4.6:3.2,(showW/2)/Math.tan(hf)); // 1-2 clients: step back so the panels fit
    if(corner&&wide()){ // 3/4 view from the front-right corner
      const az=.52,pol=1.12,D=d*1.1;fit.tgt.set(GAP*.12,1.25,-.6);
      fit.pos.set(fit.tgt.x+D*Math.sin(pol)*Math.sin(az),fit.tgt.y+D*Math.cos(pol),fit.tgt.z+D*Math.sin(pol)*Math.cos(az));
    }else{fit.tgt.set(0,few?1.55:1.3,-.6);fit.pos.set(0,few?2.15:1.95,-.6+d)}
    controls.maxDistance=d*1.45;
    const small=camera.aspect<1&&n>1;btn('prev').hidden=!small;btn('next').hidden=!small;
    btn('view').hidden=!wide()||n<2;btn('view').textContent=corner?'Front view':'Corner view';
    if(small&&focus===null)focus=0;
    goTo(focus,instant);
  }
  function goTo(i,instant){
    if(flat||!camera)return;
    focus=i;let p,t;
    if(i===null){p=fit.pos.clone();t=fit.tgt.clone()}
    else if(camera.aspect<1){const x=desks[i]?desks[i].x:0;t=new THREE.Vector3(x,1.5,-.6);p=new THREE.Vector3(x,1.95,4.3)}
    else{ // fit one desk in the window; on PC keep it left of the client card
      const x0=desks[i]?desks[i].x:0,th=Math.tan(THREE.MathUtils.degToRad(camera.fov)/2)*camera.aspect,cf=wrap.clientWidth>760?Math.min(.45,345/wrap.clientWidth):0;
      const d=Math.max(4.9,GAP*1.25/(1-cf)/(2*th)),x=x0+d*th*cf;t=new THREE.Vector3(x,1.72,-.6);p=new THREE.Vector3(x,2.1,-.6+d)}
    if(instant){camera.position.copy(p);controls.target.copy(t);controls.update();fly=null}
    else fly={p0:camera.position.clone(),t0:controls.target.clone(),p,t,s:0};
  }

  function newHolo(i,parent){const el=document.createElement('div');el.className='stHolo';el.style.animationDelay=(-i*1.3)+'s';parent.appendChild(el);return el}
  function build(dd){
    world.clear();layer.innerHTML='';desks=[];
    n=dd.desks.length;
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
      desks.push({c,x,g,robot,laptop,book,charger,scrL,el:newHolo(i,layer),anchor:new THREE.Vector3(x,1.84,-.7)});
    });
    holos=desks.map(D=>D.el);
    if(!n){msg.innerHTML='<span class="stEmpty">Add your first client, and a robot will sit at a desk here.<a href="#clients">Go to Clients</a></span>';msg.hidden=false}else msg.hidden=true;
    layout();
    // prepare the GPU programs in the background, so the page does not freeze on the first picture
    if(n&&renderer.compileAsync){warming=true;layer.style.visibility='hidden';msg.textContent='Getting the office ready…';msg.hidden=false;
      renderer.compileAsync(scene,camera).catch(()=>{}).then(()=>{warming=false;layer.style.visibility='';msg.hidden=true})}
  }
  function buildFlat(dd){
    n=dd.desks.length;
    flatBox.innerHTML=`<p class="stFlatNote">3D can't run on this device, so here is the simple view.</p><div class="stFlatGrid"></div>`;
    const grid=flatBox.querySelector('.stFlatGrid');holos=dd.desks.map((c,i)=>newHolo(i,grid));
    if(!n)grid.outerHTML='<p class="stFlatNote">Add a client and some work to see them here.</p>';
  }
  function fill(dd){
    dl=dd.desks;
    dl.forEach((c,i)=>{
      const el=holos[i];if(!el)return;const D=desks[i];
      if(D){D.c=c;D.laptop.visible=c.mode==='edit';D.book.visible=c.mode==='todo';D.charger.visible=c.mode==='rest'}
      const pill=c.urg==='late'?`⚠ LATE ${c.late.length}`:c.urg==='due'?`⏰ DUE TODAY ${c.dueToday.length}`:c.mode==='edit'?`EDITING ${c.edit.length}`:c.mode==='todo'?`TO DO ${c.todo.length}`:'ALL DONE';
      const lateIds=new Set(c.late.map(t=>t.id)),todayIds=new Set(c.dueToday.map(t=>t.id));
      const base=c.mode==='edit'?c.edit:c.todo,hotL=[...c.late,...c.dueToday],items=c.urg==='late'||c.urg==='due'?[...hotL,...base.filter(t=>!hotL.includes(t))]:base;
      const rows=items.slice(0,3).map(t=>`<button type="button" data-edit="${esc(t.id)}" title="Edit: ${esc(t.title)}"><span class="${c.mode==='edit'?'pl':'bx'}"></span>${esc(t.title||'Untitled')}${lateIds.has(t.id)?'<em>LATE</em>':todayIds.has(t.id)?'<em>TODAY</em>':''}</button>`).join('')
        +(items.length>3?`<button type="button" class="more" data-card="${esc(c.id)}">+${items.length-3} more · see all</button>`:'');
      const body=c.mode==='rest'?`<div class="stBatt"><i><b></b><span class="bolt">⚡</span></i>Charging</div>`:`<div class="stList">${rows}</div>`;
      el.className='stHolo u-'+c.urg;
      el.innerHTML=`<h3 data-desk="${i}" title="Open ${esc(c.name)}"><span class="ic">${ICONS[i%ICONS.length]}</span>${esc(c.name)}</h3><span class="stPill ${c.urg}">${pill}</span><div class="stDone">✓ ${c.done.length} done in ${esc(mon())}</div>${body}`;
    });
    bar.innerHTML=`<span class="ok">✓</span><span>Work done</span><strong>${esc(data.rs(data.work))}</strong><span class="sep"></span><span class="wait">◷</span><span>Pending</span><strong>${esc(data.rs(data.owed))}</strong>`;
    bar.title=`Work done in ${data.mName} · Pending payment, all months · Click to open Money`+(dd.hidden?` · ${dd.hidden} more client${dd.hidden>1?'s':''} not shown`:'');
    drawCard(dd);
  }
  function refresh(d){
    data=d;const dd=deskData(d);
    // a client's Done count went up (same month): that robot cheers
    const dn=new Map(dd.all.map(c=>[c.id,c.done.length])),fresh=[];
    if(prevDone&&prevMonth===d.month)for(const [id,k] of dn)if(k>(prevDone.get(id)||0)){cheer.set(id,now()+2.4);fresh.push(id)}
    prevDone=dn;prevMonth=d.month;
    if(!flat&&!R)return;
    const s=dd.desks.map(c=>c.id).join('|');
    if(s!==sig){sig=s;if(flat)buildFlat(dd);else build(dd)}
    fill(dd);
    for(const id of fresh){const i=dl.findIndex(c=>c.id===id);if(i<0||!holos[i])continue;
      const b=document.createElement('div');b.className='stCheer';b.textContent='✓ Done!';holos[i].appendChild(b);setTimeout(()=>b.remove(),2000)}
  }

  // client card: counts, pending money and every task of this month
  function openCard(id){cardId=id||null;tip.hidden=true;drawCard(data?deskData(data):null)}
  function closeCard(){cardId=null;card.hidden=true}
  function drawCard(dd){
    const c=cardId&&dd&&dd.all.find(x=>x.id===cardId);
    if(!c){card.hidden=true;return}
    const sec=(title,arr,ic)=>arr.length?`<h5>${esc(title)} · ${arr.length}</h5>`+arr.map(t=>`<button type="button" class="row" data-edit="${esc(t.id)}" title="Edit: ${esc(t.title)}"><i>${ic}</i><span>${esc(t.title||'Untitled')}</span></button>`).join(''):'';
    card.innerHTML=`<button type="button" class="x" data-st="close" aria-label="Close">×</button><h4>${esc(c.name)}</h4>
      <div class="stStats"><div><b>${c.edit.length}</b>Editing</div><div><b>${c.todo.length}</b>To do</div><div><b>${c.done.length}</b>Done in ${esc(mon())}</div><div><b>${esc(data.rs(c.owed||0))}</b>Pending, all months</div></div>
      ${sec('Editing',c.edit,'▶')}${sec('To do',c.todo,'□')}${sec('Done in '+mon(),c.done,'✓')}${c.edit.length+c.todo.length+c.done.length?'':'<p class="none">No work this month yet.</p>'}
      <button type="button" class="go" data-st="cli" data-id="${esc(c.id)}">Show ${esc(c.name)} on the Work page</button>`;
    card.hidden=false;
  }

  // pointing and clicking
  const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let down=null,hovT=0;
  function pick(e){
    if(flat||!camera||!desks.length)return null;
    const r=canvas.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
    ray.setFromCamera(mouse,camera);
    const hit=ray.intersectObjects(desks.map(d=>d.robot),true)[0];
    return hit&&hit.object.userData.desk!==undefined?hit.object.userData.desk:null;
  }
  canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];tip.hidden=true});
  canvas.addEventListener('pointerup',e=>{
    if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
    const i=pick(e);if(i!==null){goTo(i);openCard(dl[i]&&dl[i].id)}
  });
  canvas.addEventListener('pointermove',e=>{
    if(e.buttons||e.pointerType==='touch'){tip.hidden=true;return}
    const t=performance.now();if(t-hovT<60)return;hovT=t;
    const i=pick(e);const c=i!==null&&dl[i];
    if(!c){tip.hidden=true;canvas.style.cursor='';return}
    canvas.style.cursor='pointer';
    tip.innerHTML=`<b>${esc(c.name)}</b>Editing ${c.edit.length} · To do ${c.todo.length}<br>Done in ${esc(mon())}: ${c.done.length} · Pending ${esc(data.rs(c.owed||0))}`;tip.hidden=false;
    const r=wrap.getBoundingClientRect(),z=(r.width/wrap.offsetWidth)||1;
    const x=Math.min((e.clientX-r.left)/z+16,wrap.clientWidth-tip.offsetWidth-8),y=Math.min((e.clientY-r.top)/z+18,wrap.clientHeight-tip.offsetHeight-8);
    tip.style.transform=`translate(${Math.max(8,x)}px,${Math.max(8,y)}px)`;
  });
  canvas.addEventListener('pointerleave',()=>{tip.hidden=true;canvas.style.cursor=''});
  wrap.addEventListener('click',e=>{
    const b=e.target.closest('[data-edit],[data-card],[data-desk],[data-st]');if(!b)return;
    if(b.dataset.edit){api.openEdit(b.dataset.edit);return}
    if(b.dataset.card){openCard(b.dataset.card);return}
    if(b.dataset.desk!==undefined){const i=+b.dataset.desk;goTo(i);openCard(dl[i]&&dl[i].id);return}
    switch(b.dataset.st){
      case 'reset':closeCard();goTo(homeFocus());break;
      case 'close':closeCard();break;
      case 'view':corner=!corner;localStorage.setItem('edStudioCorner',corner?'1':'0');closeCard();focus=null;layout(false);break;
      case 'work':api.goWork();break;
      case 'full':api.goFull&&api.goFull();break;
      case 'hide':api.hide&&api.hide();break;
      case 'money':api.goMoney&&api.goMoney();break;
      case 'cli':api.openClient&&api.openClient(b.dataset.id);break;
      case 'prev':goTo(((focus??0)-1+n)%n);break;
      case 'next':goTo(((focus??0)+1)%n);break;
    }
  });
  bar.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();api.goMoney&&api.goMoney()}});
  const ro=new ResizeObserver(()=>layout());ro.observe(wrap);

  const v=new THREE.Vector3(),v2=new THREE.Vector3();
  function placeHolos(){
    const w=wrap.clientWidth,h=wrap.clientHeight,lo=corner&&wide()?.52:.45,top=corner&&wide()?.95:1.05;
    for(const D of desks){
      v.copy(D.anchor).project(camera);
      if(v.z>1||v.x<-1.6||v.x>1.6){D.el.style.display='none';continue}
      v2.set(D.anchor.x+1,D.anchor.y,D.anchor.z).project(camera);
      const pxPerM=Math.hypot((v2.x-v.x)*w/2,(v2.y-v.y)*h/2);const sc=Math.max(lo,Math.min(top,pxPerM*1.6/300));
      D.el.style.display='';
      D.el.style.transform=`translate(${(v.x+1)/2*w-150}px,${(1-v.y)/2*h-D.el.offsetHeight}px) scale(${sc})`;
    }
  }
  function frame(nowMs){
    if(!running)return;
    if(warming){last=nowMs;return}
    const raw=(nowMs-last)/1000,dt=Math.min(.05,raw);last=nowMs;const t=(nowMs-t0)/1000;
    if(fly){fly.s=Math.min(1,fly.s+dt*1.4);const e=1-Math.pow(1-fly.s,3);camera.position.lerpVectors(fly.p0,fly.p,e);controls.target.lerpVectors(fly.t0,fly.t,e);if(fly.s>=1)fly=null}
    controls.update();
    for(const D of desks){poseRobot(D.robot,D.c.mode,t,dt,(cheer.get(D.c.id)||0)-t,D.c.urg==='late'||D.c.urg==='due');if(D.c.mode==='rest'){D.charger.userData.ring.material.opacity=.5+.4*Math.sin(t*2.2)}
      if(D.laptop.visible)D.laptop.userData.screen.material.color.setHSL(.6,.6,.72+.05*Math.sin(t*3));
      D.scrL.intensity=D.c.mode==='edit'?(hi?.16:.12)*(1+.12*Math.sin(t*3+D.x)):0}
    if(clock){const d=new Date(),s=d.getSeconds()+d.getMilliseconds()/1e3,m=d.getMinutes()+s/60,h=d.getHours()%12+m/60,u=clock.userData;
      u.s.rotation.z=-s/60*Math.PI*2;u.m.rotation.z=-m/60*Math.PI*2;u.h.rotation.z=-h/12*Math.PI*2}
    if(composer)composer.render(dt);else renderer.render(scene,camera);placeHolos();
    // if the PC is too slow, drop the extra effects step by step
    if(composer&&raw<.2){perf.sum+=raw;if(++perf.n>=90){const avg=perf.sum/perf.n;perf.n=perf.sum=0;
      if(avg>.045){if(++perf.step===2){gtao.enabled=false;canvas.dataset.fx='noao'}else if(perf.step>=4){composer=null;canvas.dataset.fx='basic';renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));layout()}}}}
  }

  if(canGL){
    renderer.setAnimationLoop(frame);
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(ROBOT_URL,gltf=>{R=splitRobot(gltf,hi);if(data){sig=null;refresh(data)}},
      e=>{if(e.total&&!R)msg.textContent=`Loading the studio… ${Math.min(99,Math.round(e.loaded/e.total*100))}%`},err=>{console.error(err);goFlat('robot model did not load')});
  }else goFlat('no WebGL');
  refresh(api.data());

  return{
    refresh,
    setMode(m){emb=m==='embed';wrap.classList.toggle('emb',emb);btn('full').hidden=!emb;btn('hide').hidden=!emb;btn('work').hidden=emb;wrap.style.height='';layout()},
    pause(){if(!running)return;running=false;tip.hidden=true;if(renderer)renderer.setAnimationLoop(null)},
    resume(){if(running)return;running=true;if(flat)return;last=performance.now();renderer.setAnimationLoop(frame);layout()},
  };
}
