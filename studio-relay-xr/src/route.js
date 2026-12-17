import * as T from 'three';
import {wheelResult} from './stage.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {PI,TAU,V,group,mesh,metal,light,picture,box,card,cyl,disc,ring,ball,bar,cable,black,rubber,body,steel,chrome,gold,glass,white,warm,aqua,red,blue,amber,gradient,glow,shadow,batch,text,roundRect,circle,seed,clamp,ease} from './build.js';

// The back wall faces the stage. Keep the workbench, paths, tour and VR in one coordinate system.
export const depth=8.73;
export const centers=[-6.53,-3.86,-1.14,1.47,4.07,6.66];
export const wall=(x,y,z)=>[-x,y,depth-z];
export const routeView={eye:[0,3.76,1.35],target:[0,1.34,8.42],fov:40,fit:3.21};
export const fiberView={eye:[-7.36,3.56,5.61],target:[1.1,.7,2.46],fov:44,fit:2.27};
const colors=['#ffbf63','#6df1d6','#77d3ff','#bca0ff','#59dffd','#ffcc80'];
const steelBlue=metal('#253444',.35),coal=metal('#0f1823',.16),edge=metal('#405a72',.52),ice=light('#93dfff');
const tiles=[
 ['Direct Connect','FIBER  /  TRANSIT VIF'],
 ['AWS gateways','PRIVATE ROUTING'],
 ['Media VPC','VPC ATTACHMENT'],
 ['Stream origin','MEDIA PROCESSING'],
 ['CloudFront','GLOBAL CDN'],
 ['Live player','CLIENT APPLICATION']
];
function sign(g,s,x,y,z,w,h,color='#ecf6ff',bg='#09131e',size=.58,mono=false){
 return card(g,picture(768,104,(c,W,H)=>{
   c.fillStyle=bg;c.fillRect(0,0,W,H);
   // Match glyph proportions to the actual plane, including long narrow fasciae.
   c.scale(W*h/(H*w),1);
   text(c,s,H*w/h*.5,H*.53,size*H,color,'center',mono?'monospace':'Manrope, Arial','bold',H*w/h*.94)
 }),x,y,z,w,h)
}
function badge(g,x,y,z,s,m,w=.65){
 box(g,black,x,y,z,w,.124,.033,.015);
 sign(g,s,x,y,z+.018,w-.015,.112,m,'#09131d',.55)
}
function backplane(g,i){
 const color=colors[i],m=light(color);
 box(g,coal,0,1.53,-.506,2.565,3.02,.182,.046);
 const bg=picture(640,768,(c,w,h)=>{
   c.fillStyle=gradient(c,[w*.5,h*.52,0,w*.5,h*.5,w*.71],['#1b364c','#0c1e2a','#08101a']);c.fillRect(0,0,w,h);
   for(let j=19;j<h;j+=19)for(let k=16;k<w;k+=19)circle(c,k,j,1.1,'#84dcfc38');
   c.fillStyle=color+'18';c.fillRect(0,0,w,9);
   c.fillStyle=color;c.fillRect(32,48,6,26);
   text(c,tiles[i][1],52,62,20,color,'left','monospace','bold',460);
   text(c,String(i+9).padStart(2,'0'),w-31,62,25,color,'right','monospace');
   text(c,tiles[i][0],29,125,54,'#f6fbff','left','Manrope, Arial','bold',w-60);
   c.fillStyle='#69829466';c.fillRect(33,176,w-66,2);
 });
 card(g,bg,0,1.535,-.408,2.46,2.945);
 for(let s of [-1,1]){
   box(g,steelBlue,s*1.248,1.52,-.377,.038,2.91,.104);
   for(let y of [.32,.46,2.64,2.78])box(g,m,s*1.247,y,-.322,.021,.079,.008)
 }
 box(g,steelBlue,0,3.008,-.24,2.48,.092,.42,.017);
 box(g,m,0,2.966,-.049,2.37,.014,.014);
 if(i===5)return;
 shadow(g,0,.006,.113,2.94,1.98);
 box(g,black,0,.365,.063,2.235,.72,.81,.082);
 for(let x=-.92;x<=.93;x+=.08)box(g,steelBlue,x,.3,.48,.025,.391,.03);
 box(g,edge,0,.675,.072,2.341,.052,.914,.021);
 box(g,coal,0,.75,.082,2.429,.132,1.026,.038);
 box(g,m,0,.748,.602,2.32,.014,.011);
 sign(g,['Optical cross-connect','Gateway association','Private video ingest','Transcoding and packaging','Edge delivery'][i],0,.555,.489,1.79,.137,color);
 for(let s of [-1,1])box(g,edge,s*.99,.91,.55,.052,.232,.056,.016)
}
function optic(g){
 for(let side of [-1,1]){
  const p=group(g,side*.514,.83,.014);
  box(p,rubber,0,.597,0,.9,1.188,.456,.033);
  for(let k of [-1,1]){
   box(p,steelBlue,k*.424,.59,.227,.049,1.136,.061,.012);
   for(let j=0;j<14;j++)box(p,black,k*.425,.071+.077*j,.266,.023,.029,.01)
  }
  for(let j=0;j<5;j++){
   const y=.152+j*.19;
   box(p,side===1?steelBlue:body,0,y,.235,.78,.166,.046,.006);
   for(let k=0;k<9;k++){
    const x=(k-4)*.078;
    box(p,black,x,y,.269,.067,.082,.028);
    box(p,side<0?blue:aqua,x,y,.287,.051,.064,.026);
    box(p,rubber,x,y,.307,.034,.038,.02);
    box(p,k%4===1?amber:aqua,x,y+.056,.26,.019,.01,.004)
   }
  }
  badge(p,0,1.072,.266,side<0?'Carrier fiber':'AWS port','#ffd089',.77)
 }
 for(let j=0;j<6;j++){
  let x=-.514+.078*(j-2),y=1.735-.19*(j%3),z=.443+j*.031;
  cable(g,j%2?gold:metal('#da7735'),[[x,y,.318],[x,y,z],[x+.057,y-.195,z],[.02,1.046+j*.024,z],[.35+j*.074,1.2+.03*j,z],[.358+j*.078,1.36+.19*(j%2),z],[.358+j*.078,1.36+.19*(j%2),.318]],.009,26)
 }
 badge(g,0,2.17,.098,'Transit VIF   /   BGP','#ffce81',1.09)
}
function gateways(g,spins,link){
 for(let i=0;i<2;i++){
  const x=i?.643:-.643,shade=i?'#89cfff':'#72ffdc',m=light(shade);
  const p=group(g,x,1.535,.112);
  cyl(p,black,0,-.652,0,.428,.095,44);
  cyl(p,m,0,-.596,0,.389,.018,44);
  cyl(p,steelBlue,0,-.563,0,.392,.056,44);
  for(let s of [-1,1])bar(p,edge,[s*.19,-.54,0],[s*.276,-.27,0],.039);
  disc(p,metal('#133044'),0,0,-.06,.38,.13);
  ring(p,edge,0,0,-.01,.414,.049,60);
  ring(p,m,0,0,.041,.39,.013,60);ring(p,black,0,0,.024,.344,.024,60);
  ring(p,m,0,0,.035,.23,.005,48);
  const spin=group(p);spin.userData.vel=i?-.37:.37;
  for(let k=0;k<36;k++){
   const a=TAU*k/36,r=.431;
   box(spin,k%6===0?white:k%3===0?m:steel,Math.cos(a)*r,Math.sin(a)*r,.052,k%6===0?.092:.033,.013,.016).rotation.z=a
  }
  for(let k=0;k<3;k++)ring(spin,m,0,0,.058,.303,.011,26,1.14).rotation.z=k*TAU/3;
  for(let k=0;k<(i?6:4);k++){
   let a=k*TAU/(i?6:4)+(i?0:PI/4),u=Math.cos(a)*.158,v=Math.sin(a)*.158;
   bar(p,m,[0,0,.092],[u,v,.092],.008);ball(p,white,u,v,.092,.025);
  }
  disc(p,m,0,0,.09,.068,.036,8);disc(p,black,0,0,.115,.044,.021,8);
  glow(p,0,0,.087,1.37,shade,.26);
  badge(p,0,-.506,.307,i?'AWS Transit Gateway':'Direct Connect gateway',shade,1.206);
  sign(p,i?'TGW':'DXGW',0,.598,.01,.48,.145,shade,'#0e2130',.68,true);
  batch(spin);spins.push(spin)
 }
 link([[-1.29,1.544,.115],[-1.112,1.544,.115]],2);
 link([[-.184,1.544,.115],[.184,1.544,.115]],2);
 link([[1.109,1.544,.115],[1.32,1.544,.115]],3)
}
function vpc(g,feed,link){
 box(g,steelBlue,0,.914,0,2.14,.15,.89,.03);
 for(let i=0;i<2;i++){
  const x=(i-.5)*1.035,p=group(g,x,.996,0);
  box(p,black,0,.494,-.053,.864,.983,.502,.036);
  for(let s of [-1,1])box(p,steel,s*.404,.49,.206,.031,.92,.025);
  for(let k=0;k<4;k++){
   const y=.103+.119*k;
   box(p,steelBlue,0,y,.214,.739,.109,.053,.009);
   for(let n=0;n<21;n++)box(p,rubber,-.318+.021*n,y,.247,.011,.059,.013);
   for(let n=0;n<3;n++){box(p,black,.161+n*.069,y,.249,.045,.043,.022);box(p,n===1?amber:aqua,.16+n*.069,y+.034,.243,.027,.007,.004)}
  }
  card(p,feed,0,.727,.231,.714,.402);
  badge(g,x,2.09,.02,i?'Receiver B':'Receiver A','#b4e2ff',.92);
  link([[x,.929,.502],[x,.989,.454],[x,1.07,.338],[x,1.099,.255]],3);
 }
 for(let s of [-1,1])box(g,ice,s*1.089,1.565,-.01,.014,1.27,.016);
 box(g,ice,0,2.2,-.01,2.188,.014,.016)
}
function origin(g,feed,link,segments){
 const purple=light('#bea3ff');
 box(g,body,0,1.525,-.116,2.033,1.196,.275,.035);
 box(g,black,-.311,1.652,.032,1.28,.759,.078,.022);
 card(g,feed,-.311,1.652,.076,1.233,.694);
 sign(g,'LIVE',-.822,1.934,.081,.177,.072,'#fff','#c93354',.68);
 for(let j=0;j<3;j++){
  const y=1.914-j*.226;
  badge(g,.642,y,.127,['1080p','720p','480p'][j],'#e0d6ff',.472);
  link([[.319,1.646,.132],[.378,y,.13],[.437,y,.137]],4)
 }
 for(let j=0;j<9;j++){
   let p=group(g,-.796+j*.2,1.102,.065);
   box(p,steelBlue,0,0,0,.167,.155,.116,.018);
   const b=box(p,purple,0,0,.071,.118,.092,.024,.006);b.userData.keep=true;segments.push(b)
 }
 badge(g,.26,2.254,.036,'HLS  /  Manifest + segments','#d9bfff',1.546);
}
function continents(c,w,h){
 c.fillStyle='#0d2946';c.fillRect(0,0,w,h);
 for(let x=0;x<w;x+=w/24){c.fillStyle='#144365';c.fillRect(x,0,2,h);c.fillRect(0,x,w,2)}
 // Stylised dotted landmasses for the miniature globe.
 const polys=[[[.02,.19],[.11,.102],[.2,.134],[.26,.106],[.338,.204],[.286,.29],[.24,.335],[.217,.41],[.284,.476],[.228,.473],[.16,.394],[.124,.246]],[[.258,.445],[.32,.459],[.397,.548],[.353,.671],[.308,.803],[.282,.764],[.28,.661],[.25,.559]],[[.275,.097],[.397,.038],[.413,.145],[.34,.208]],[[.462,.314],[.541,.29],[.63,.444],[.574,.641],[.526,.699],[.495,.536],[.416,.463],[.419,.384]],[[.44,.264],[.532,.142],[.762,.075],[.979,.16],[.9,.258],[.855,.358],[.813,.462],[.767,.378],[.71,.454],[.676,.338],[.636,.394],[.53,.28],[.478,.314]],[[.81,.613],[.903,.555],[.944,.694],[.897,.731],[.863,.669],[.817,.684]],[[.743,.501],[.859,.494],[.92,.57],[.818,.546]]];
 c.save();c.beginPath();for(let a of polys){a.forEach(([x,y],j)=>c[j?'lineTo':'moveTo'](x*w,y*h));c.closePath()}c.clip();
 for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8)circle(c,x,y,3,'#57c5db');c.restore()
}
function cdn(g,spins,link){
 const globe=group(g,0,1.552,.113);
 mesh(globe,new T.SphereGeometry(.494,48,32),picture(1024,512,continents));globe.userData.vel=.145;spins.push(globe);
 for(let k=0;k<3;k++){
  let a=k*2.05+.7,b=(k-1)*.48;
  const pts=[];for(let j=0;j<=12;j++){
    let t=j/12,ang=a+t*1.76,r=.49+.199*Math.sin(PI*t),el=b+.5*t;
    pts.push([r*Math.cos(el)*Math.sin(ang),r*Math.sin(el),r*Math.cos(el)*Math.cos(ang)])
  }
  cable(globe,k===1?warm:aqua,pts,.006,22);for(let n of [0,12])ball(globe,white,...pts[n],.021)
 }
 ring(g,ice,0,1.552,.113,.665,.008,80).rotation.set(-1.13,.22,.09);
 ring(g,edge,0,1.552,.113,.713,.011,80).rotation.set(-1.38,-.37,.09);
 for(let j of [-1,1]){
  const x=j*.867;
  for(let n=0;n<3;n++)cyl(g,n===1?ice:steelBlue,x,.919+.068*n,.156,.179,.048,6);
  bar(g,edge,[x,1.08,.156],[x,1.545,.156],.02);
  ball(g,aqua,x,1.56,.156,.062);glow(g,x,1.56,.156,.446,'#53d9ff',.56);
  link([[x,1.56,.156],[x*.71,1.577,.289],[x*.5,1.55,.353]].sort((a,b)=>a[0]-b[0]),3);
  badge(g,x,1.263,.26,j<0?'Origin':'Edge POP','#a7f4ff',.516)
 }
 cyl(g,steelBlue,0,.91,.11,.413,.185,42);cyl(g,ice,0,1.013,.11,.381,.018,42);
 badge(g,0,2.242,.04,'HTTPS    /    Internet','#7aeaff',1.18);
}

// Adapt the rig's seated pose to the chair and keep both hands at the input devices.
export async function seatedPlayer(desk){
 const actor=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./viewer.glb');
 const seat=group(desk,.304,.013,.694),person=actor.scene;
 seat.rotation.y=PI+.24;seat.scale.setScalar(1.05);seat.add(person);
 person.traverse(o=>{if(o.isMesh){
  if(['Teeth','Tongue'].includes(o.material.name))o.visible=false;
  if(o.material.name==='Skin')o.material.color.multiplyScalar(1.2)
 }});
 const mixer=new T.AnimationMixer(person);mixer.clipAction(actor.animations[0]).play();
 const rig=n=>person.getObjectByName(n),head=rig('Head'),q=new T.Quaternion(),par=new T.Quaternion();
 const position=n=>n.getWorldPosition(V());
 function turn(b,end,dir){
  q.setFromUnitVectors(position(end).sub(position(b)).normalize(),dir.normalize());
  b.parent.getWorldQuaternion(par);q.premultiply(par.clone().invert()).multiply(par);
  b.quaternion.premultiply(q);b.updateWorldMatrix(false,true)
 }
 function reach(side,wrist){
  const arm=rig(side+'Arm'),elbow=rig(side+'ForeArm'),hand=rig(side+'Hand');
  const a=position(arm),b=position(elbow),c=position(hand),l=a.distanceTo(b),m=b.distanceTo(c);
  const d=wrist.clone().sub(a),r=clamp(d.length(),Math.abs(l-m)+.001,l+m-.001);d.normalize();
  const pole=desk.localToWorld(V(side==='Right'?.83:-.12,.47,1.17)).sub(a);
  pole.addScaledVector(d,-d.dot(pole)).normalize();
  const t=(l*l+r*r-m*m)/(2*r);
  turn(arm,elbow,d.multiplyScalar(t).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-t*t))));
  turn(elbow,hand,wrist.sub(position(elbow)));
  turn(hand,rig(side+'HandMiddle3'),V(.12,-.26,1))
 }
 return (now,spin)=>{
  mixer.setTime(now%actor.animations[0].duration);
  head.rotateX(-.07+.035*Math.sin(now*1.2));head.rotateY(.05*Math.sin(now*.6));
  seat.updateWorldMatrix(true,true);
  const tap=ease((spin-.16)*5)*(1-ease((spin-.45)*6));
  reach('Right',desk.localToWorld(V(.546,.796-.012*tap,.879)));
  reach('Left',desk.localToWorld(V(.125,.785,.866)));
 }
}

function workstation(g,feed,link){
 const dark=metal('#17202b'),leather=metal('#263649',.14);
 box(g,dark,0,.688,.435,2.194,.068,.861,.028);
 box(g,ice,0,.666,.866,2.085,.006,.007);
 for(let s of [-1,1]){
  box(g,black,s*.968,.331,.416,.091,.654,.622,.03);
  box(g,steelBlue,s*.968,.035,.4,.164,.068,.83,.024);
 }
 shadow(g,0,.007,.511,3.283,1.66);
 const monitor=group(g,-.153,.721,.157);
 box(monitor,steelBlue,0,.019,.043,.471,.038,.249,.017);
 box(monitor,edge,0,.172,-.021,.079,.319,.085,.013);
 box(monitor,rubber,0,.623,0,1.604,.96,.074,.038);
 box(monitor,steelBlue,0,.622,.034,1.572,.932,.012,.006);
 box(monitor,black,0,.623,.043,1.543,.893,.01);
 card(monitor,feed,-.163,.669,.051,1.164,.655);
 sign(monitor,'STUDIO   /   LIVE',-.518,1.033,.052,.442,.061,'#84f9e0','#0e2130',.69,true);
 sign(monitor,'ON AIR',.58,1.033,.052,.258,.061,'#fff','#c0324e',.69,true);
 const status=group(monitor,.589,.669,.055);
 box(status,coal,0,0,0,.289,.655,.008);
 sign(status,'ROUND',0,.22,.007,.267,.069,'#9adfdc','#0f1920',.72,true);
 ring(status,aqua,0,.051,.016,.101,.006,46);
 const pin=group(status,0,.051,.017);ball(pin,white,0,.1,.006,.014).userData.keep=true;
 const game=sign(status,'LIVE',0,.05,.014,.16,.073,'#fbfcff','#0f1920',.78,true);
 const result=sign(status,String(wheelResult()),0,.051,.014,.14,.14,'#ffd17e','#0f1920',.87);
 const captions=['Joining','Spinning','Result'].map(s=>sign(status,s,0,-.165,.012,.267,.081,'#bde7ea','#0f1920',.68));
 for(let j=0;j<9;j++)box(monitor,j%2?edge:steelBlue,-.674+j*.148,.252,.053,.14,.061,.006);
 const buf=box(monitor,aqua,-.745,.299,.055,1,.012,.004);buf.userData.keep=true;
 sign(monitor,'HD',.683,.242,.052,.105,.067,'#84f9e0','#18302d',.67);
 box(g,black,.227,.728,.632,1.009,.008,.423,.004);
 box(g,steelBlue,.095,.742,.64,.598,.024,.204,.01);
 for(let y=0;y<5;y++)for(let j=0;j<15;j++){
  box(g,y===0?edge:body,-.172+j*.038,.758,.566+.037*y,.033,.011,.03);
 }
 const mouse=ball(g,body,.526,.752,.726,.057,18);mouse.scale.set(.046,.034,.071);
 box(g,ice,.526,.784,.699,.006,.002,.024);
 cyl(g,body,-.804,.822,.637,.076,.199,28,.067);cyl(g,black,-.804,.923,.637,.069,.008);
 ring(g,body,-.874,.833,.638,.048,.011,18);
 const chair=group(g,.439,0,1.236);chair.rotation.y=.24;
 shadow(chair,0,.009,.013,1.54,1.56);
 cyl(chair,steel,0,.249,0,.048,.339);cyl(chair,black,0,.183,0,.075,.179);
 for(let i=0;i<5;i++){
  const a=i*TAU/5,x=.313*Math.cos(a),z=.313*Math.sin(a);
  bar(chair,steelBlue,[0,.161,0],[x,.083,z],.022);
  ball(chair,rubber,x,.051,z,.046)
 }
 box(chair,leather,0,.415,-.048,.546,.104,.551,.05);
 const back=group(chair,0,.744,.227);back.rotation.x=.108;
 box(back,black,0,0,.046,.463,.674,.083,.04);
 box(back,leather,0,0,0,.478,.683,.056,.026);
 box(back,steelBlue,0,.342,.008,.306,.14,.107,.043);
 for(let s of [-1,1]){
  box(back,ice,s*.196,0,.091,.008,.503,.007);
  bar(chair,steelBlue,[s*.258,.398,.034],[s*.295,.647,.035],.022);
  box(chair,black,s*.295,.654,.021,.07,.04,.253,.016)
 }
 badge(g,-.131,2.077,-.12,'CDN   /   Player app','#ffc975',1.21);
 link([[-1.27,.9,.573],[-1.084,.903,.515],[-1.05,1.031,.364],[-1.008,1.251,.211],[-.939,1.27,.189]],3);
 batch(g);
 return (t,spin)=>{
  const end=spin>=15;
  game.visible=pin.visible=!end;result.visible=end;
  pin.rotation.z=-t*3;captions.forEach((o,i)=>o.visible=i===(end?2:spin<1.27?0:1));
  buf.scale.x=.024+1.288*clamp(spin/15);buf.position.x=-.743+buf.scale.x/2
 }
}

export function buildRoute(scene,fx,feed){
 const corridor=group(scene,0,0,depth);corridor.rotation.y=PI;
 const spins=[],segments=[],highlights=[],active=[7,8,9,10,11,12,13];
 const route=(pts,type,stages=active,w=.012,n=2)=>fx.line(pts.map(p=>wall(...p)),type,stages,w,n,'route');
 let screen,player,desk;
 for(let i=0;i<6;i++){
  const x=centers[i],g=group(corridor,x,0,0);
  const link=(pts,type)=>route(pts.map(([u,y,z])=>[x+u,y,z]),type,active,.012,2);
  backplane(g,i);
  const focus=box(g,light(colors[i]),0,2.314,-.38,2.21,.014,.007);
  focus.userData.keep=true;highlights.push(focus);
  if(i===0)optic(g);
  if(i===1)gateways(g,spins,link);
  if(i===2)vpc(g,feed,link);
  if(i===3)origin(g,feed,link,segments);
  if(i===4)cdn(g,spins,link);
  if(i===5){desk=g;screen=workstation(g,feed,link)}
  else{
   // Leave rotating children out of the static geometry merge.
   const frozen=spins.filter(o=>o.parent===g);for(let p of frozen)p.visible=false;
   batch(g);for(let p of frozen)p.visible=true
  }
 }
 // A single continuous rail joins the equipment and branches into each demonstration.
 const backbone=group(corridor);
 box(backbone,steelBlue,-1.203,.854,.573,13.11,.047,.086);
 const stop=[-7.758,-5.217,-2.52,.163,2.757,5.39];
 for(let i=0;i<5;i++){
   const l=stop[i],r=stop[i+1],type=[1,2,3,4,3][i];
   route([[l,.9,.573],[r,.9,.573]],type,active,.0175,3);
   const arrow=light(colors[i]);
   for(let d of [-1,1])bar(backbone,arrow,[r-.14,.9+.056*d,.612],[r-.056,.9,.612],.011)
 }
 route([[-7.758,.9,.573],[-7.59,1.012,.594],[-7.54,1.28,.38],[-7.35,1.35,.32]],1);
 route([[-5.153,.9,.573],[-5.147,1.039,.438],[-5.144,1.338,.115],[-5.15,1.544,.115]],2);
 route([[-2.54,.9,.573],[-2.54,1.2,.113],[-2.54,1.544,.115]],3);
 route([[1.47,.9,.573],[1.47,.9,.221],[1.47,1.084,.135]],4);
 route([[4.07,.9,.573],[4.07,.99,.48],[4.07,1.083,.1]],3);
 batch(backbone);
 const cablePath=[[-3.052,.957,-.03],[-2.801,.951,.083],[-2.71,.171,.281],[-2.66,.039,.534],[-2.43,.038,.87],[-1.9,.038,1.069],[.4,.038,1.233],[4.17,.038,1.046],[5.82,.038,1.061],[7.368,.038,1.35],[7.716,.038,2.585],[7.762,.038,6.734],[7.762,.04,7.612],[7.762,.187,8.008],wall(-7.758,.9,.573)];
 fx.line(cablePath,1,active,.014,22,'route');
 const lamp=ball(scene,white,0,0,0,.054,12),track=new T.CatmullRomCurve3(cablePath.map(p=>V(...p)));
 function tick(t,index,spin,overview=false){
   lamp.visible=index>=7||overview;
   if(lamp.visible)track.getPointAt((t*.112)%1,lamp.position);
   spins.forEach(o=>o.rotation[o.userData.vel===.145?'y':'z']=o.userData.vel*t);
   highlights.forEach((o,i)=>o.visible=overview||index===i+8);
   segments.forEach((b,i)=>b.material=(Math.floor(t*5)+9-i)%9<3?white:light('#885dcc'));
   screen(t,spin);player?.(t,spin)
 }
 return {tick,desk,corridor,loadAvatar:async()=>{player=await seatedPlayer(desk)}}
}
