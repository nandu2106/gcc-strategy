import * as T from "three";
import {PI,TAU,V,clamp,ease,group,mesh,metal,light,texture,picture,label,box,card,cyl,disc,ring,ball,bar,cable,black,rubber,body,steel,chrome,gold,brass,glass,white,warm,aqua,red,blue,amber,pink,gradient,glow,shadow,batch,text,roundRect,circle,seed} from './build.js';
const tag=(p,str,x,y,z,w,h,fg,bg)=>card(p,label(str,512,88,fg,bg),x,y,z,w,h);
const off=metal('#323e4d',.09),cyanKey=light('#19e6cc'),ivory=metal('#b4c0c6',.13);
function cameraBody(parent,pos,target,id,feed,remote=false){
 const pivot=group(parent,...pos);pivot.lookAt(V(...target));
 const g=group(pivot);g.rotation.y=PI;
 // Matte box, focusing rings and lens hood, with the optical axis along local -Z.
 box(g,body,0,0,.02,.286,.265,.542,.035);
 box(g,rubber,0,0,.285,.256,.23,.085,.02);
 for(let i=0;i<7;i++)box(g,black,0,.089-i*.026,.332,.207,.012,.01);
 box(g,black,0,-.14,.014,.24,.047,.577,.009);
 for(let s of [-1,1]){
  bar(g,steel,[.091*s,-.161,-.48],[.091*s,-.161,.37],.011);
  box(g,black,.148*s,0,.02,.02,.211,.406,.007);
  for(let i=0;i<11;i++)box(g,steel,.16*s,.059,-.109+i*.026,.007,.05,.007);
  for(let i=0;i<4;i++){
   let d=disc(g,i===1?red:steel,.166*s,-.038,-.092+i*.064,.017,.011,12);d.rotation.y=PI/2
  }
  let t=tag(g,'CAM   '+id,.163*s,.012,.026,.21,.053,'#d5dce8','#202536');t.rotation.y=s*PI/2;
 }
 for(let i=0;i<11;i++)disc(g,i===7?brass:i%2?black:body,0,0,-.25-.028*i,.102+(i%2)*.014,.03,32);
 disc(g,glass,0,0,-.569,.097,.066);ring(g,steel,0,0,-.607,.093,.008,28);
 for(let s of [-1,1]){
  let a=box(g,rubber,0,s*.123,-.586,.39,.018,.193);a.rotation.x=s*.22;
  let b=box(g,black,.183*s,0,-.586,.018,.273,.188);b.rotation.y=-s*.2;
 }
 for(let j of [-.132,.151])box(g,body,0,.184,j,.049,.142,.036);
 box(g,rubber,0,.239,0,.06,.039,.336,.01);
 const tally=box(g,red,0,.159,.235,.147,.045,.054,.01);
 tally.userData.keep=true;
 const lamp=glow(g,0,.17,.28,.248,'#ff3434',.67,.153);
 if(!remote){
  const view=group(g,0,.315,.113);
  view.rotation.x=-.08;
  box(view,black,0,0,0,.496,.309,.071,.018);
  card(view,feed,0,.004,.037,.455,.256);
  tag(view,'CAM '+id,-.166,-.092,.039,.103,.034,'#ffffff','#14181f');
  box(view,steel,.208,.152,0,.059,.02,.03);
  for(let x=0;x<5;x++)box(view,x===0?aqua:steel,.081+x*.031,-.139,.037,.018,.007,.008);
  box(view,black,0,.16,-.024,.514,.021,.15);
  for(let s of [-1,1])box(view,black,s*.246,0,-.034,.017,.337,.14);
  bar(g,steel,[.01,.199,.153],[.01,.312,.104],.025);
  tag(g,id,0,0,.34,.18,.13,'#f5f4ef','#10131a');
  for(let s of [-1,1]){
   bar(g,steel,[s*.116,-.204,.083],[s*.273,-.39,.61],.017);
   bar(g,rubber,[s*.236,-.35,.493],[s*.301,-.448,.745],.032);
  }
 }
 batch(g);return {pivot,tally,lamp}
}
function tripod(parent,x,y,z){
 let g=group(parent,x,0,z);
 shadow(g,0,.013,0,1.79,1.52);
 for(let i=0;i<3;i++){
  let leg=group(g);leg.rotation.y=TAU*i/3+.42;
  box(leg,body,0,.108,.278,.104,.075,.68,.017);
  cyl(leg,black,0,.104,.574,.083,.075);
  for(let s of [-1,1]){
   disc(leg,rubber,s*.039,.064,.586,.065,.031,12).rotation.y=PI/2;
   bar(leg,steel,[s*.038,.14,.548],[s*.037,y-.48,.116],.019,10);
   bar(leg,black,[s*.037,.63,.318],[s*.037,y-.325,.076],.027,10)
  }
  box(leg,body,0,.61,.342,.179,.086,.116,.014);
  bar(leg,black,[0,.31,.1],[0,.34,.46],.023)
 }
 cyl(g,body,0,.28,0,.103,.4);cyl(g,black,0,y-.44,0,.185,.198);cyl(g,steel,0,y-.33,0,.146,.063);
 cyl(g,body,0,y-.239,0,.169,.12);cyl(g,rubber,0,y-.169,0,.13,.037);
 batch(g);
}
const signalColors=['#ffe2a0','#ffca6f','#61eedc','#67beff','#b8a4ff'];
export function effects(root){
 const paths=[];
 function line(points,type,at,r=.011,count=3,role=''){
  let s=group(root);const shade=signalColors[type];
  const pipe=cable(s,metal(type<2?'#442c22':type===2?'#165c5f':'#334261',.16),points,r,Math.max(40,points.length*8));
  const glowline=cable(s,light(new T.Color(shade).multiplyScalar(.66).getHex()),points,r*1.11,Math.max(40,points.length*8));
  const beads=[];
  for(let i=0;i<count;i++){
   let b=group(s);ball(b,white,0,0,0,r*1.95,9);glow(b,0,0,.001,r*16,shade,1);
   beads.push(b)
  }
  paths.push({curve:pipe.userData.curve,beads,glowline,at,role})
 }
 function tick(time,chapter,all,fail){
  for(let {curve,beads,glowline,at,role} of paths){
   let on=(all||at.includes(chapter))&&!(role==="A"&&fail);glowline.visible=on;
   beads.forEach((b,k)=>{b.visible=on;if(on)curve.getPointAt((time*.43+k/beads.length)%1,b.position)})
  }
 }
 return {line,tick}
}
export function cameras(parent,feeds,fx){
 const g=group(parent);
 const cams=[];
 for(const [pos,tgt,i] of [[[-1.55,1.49,2.38],[.21,1.78,-2.2],0],[[1.62,1.55,2.57],[0,1.78,-2.2],1],[[-.88,3.88,.08],[0,2.12,-2.2],2]]){
  let [x,y,z]=pos;
  if(i<2)tripod(g,x,y,z);
  else {bar(g,body,[x,4.59,z],[x,4.05,z],.052);box(g,steel,x,4.089,z,.29,.077,.22)}
  let cam=cameraBody(g,pos,tgt,'0'+(i+1),feeds[i],i===2);cams.push(cam);
  let output=new T.PerspectiveCamera([41,34,45][i],16/9,.03,30);
  output.position.set(...pos);output.lookAt(...tgt);cam.feedCamera=output;
  let conn=cam.pivot.localToWorld(V(-.096,-.056,-.329)).toArray();
  let relay=[-6.732+i*.071,.886,.262];
  let path=i===2?[[x-.11,y,z],[x-.4,4.37,z],[-4,4.35,z],[-7.08,4.21,-.69],[-7.06,1.38,-.12],[-7.01,.915,.49],[-6.58,.926,.391],relay]:
   [conn,[x+.26,y-.34,z+.39],[x+.22,.29,z+.32],[x+.13,.078,z+.459],[x-.09,.032,z+.49],[x-.96,.033,z+.56+i*.22],[-3.61,.033,2.68+i*.11],[-4.68,.033,1.18+i*.1],[-6.55,.033,.91+i*.065],[-6.73+i*.069,.048,.848+i*.062],[-6.73+i*.069,.183,.813+i*.051],[-6.73+i*.069,.83,.781+i*.04],[-6.73+i*.069,.91,.656+i*.04],relay];
  fx.line(path,i<2?0:1,[1,2,3],.013,5)
 }
 return cams
}
function monitor(p,x,y,z,w,m,txt,accent=red){
 let g=group(p,x,y,z),h=w*9/16;
 box(g,black,0,0,0,w+.049,h+.07,.066,.016);
 box(g,steel,0,0,.033,w+.009,h+.011,.004);
 card(g,m,0,0,.037,w,h);
 tag(g,txt,0,-h/2-.019,.036,w*.31,.027,'#dbe6ee','#070b0f');
 const tally=box(g,accent,0,h/2+.02,.035,.07,.01,.01);tally.userData.keep=true;g.userData.tally=tally;
 for(let i=0;i<4;i++)box(g,i===3?aqua:steel,w*.5-.116+.029*i,-h/2-.018,.037,.015,.006,.007);
 return g
}
function mixer(p){
 const g=group(p,-5.62,.864,.29);g.rotation.x=-.138;
 box(g,body,0,0,0,1.33,.126,.536,.023);
 for(let s of [-1,1])box(g,rubber,s*.668,0,0,.031,.16,.54,.012);
 box(g,black,0,.066,.022,1.26,.017,.39,.005);
 const cuts=[];
 for(let i=0;i<12;i++)for(let j=0;j<4;j++){
  let x=-.56+i*.058,z=.159-j*.071;
  box(g,black,x,.079,z,.056,.04,.058,.005);
  let key=box(g,j===1&&i===1?aqua:j===0&&i===0?red:i>9?blue:ivory,x,.096,z,.048,.025,.048,.005);
  if(i<3&&j===0){key.userData.keep=true;cuts.push(key)}
  let top=card(g,label(String(i+1),64,64,'#141820','#00000000','bold 36px Arial'),x,.11,z,.036,.036);
  top.material.transparent=true;top.rotation.x=-PI/2
 }
 for(let i=0;i<9;i++)for(let j=0;j<2;j++){
  let x=-.55+i*.081,z=-.196+j*.051;
  cyl(g,steel,x,.092,z,.022,.055,12);cyl(g,black,x,.119,z,.018,.014,12);
  box(g,warm,x,.127,z-.009,.004,.002,.015)
 }
 for(let x=0;x<4;x++)for(let j=0;j<4;j++)box(g,x===2&&j===0?red:j%2===0?ivory:blue,.202+x*.053,.092,.151-.063*j,.043,.032,.048,.006);
 for(let i=0;i<2;i++){
  let x=.454+i*.116;
  box(g,steel,x,.112,.051,.033,.107,.253,.009);box(g,black,x,.167,.051,.016,.006,.196)
  bar(g,chrome,[x,.125,.049],[x,.242,.114],.012)
 }
 bar(g,rubber,[.427,.238,.114],[.595,.238,.114],.024);
 let t=tag(g,'ATEM   //   PROGRAM',.376,.081,-.177,.346,.062,'#7cfce5','#061713');t.rotation.x=-PI/2;
 batch(g);return cuts
}
export function control(p,feeds,raw,pgm,fx){
 const g=group(p),x=-5.65;
 for(let s of [-1,1])box(g,body,x+.92*s,.403,-.06,.11,.8,.84,.025);
 box(g,black,x,.756,-.052,2.48,.096,1.36,.032);box(g,steel,x,.715,.578,2.39,.012,.031);
 box(g,body,x,1.345,-.561,2.42,1.15,.129,.027);
 const indicators=[];for(let i=0;i<3;i++){indicators.push(monitor(g,x+(i-1)*.771,1.116,-.351,.708,feeds[i],['CAM 01   /   WIDE','CAM 02   /   TIGHT','CAM 03   /   HIGH'][i],i===0?red:aqua).userData.tally)}
 monitor(g,x-.545,1.716,-.366,1.018,raw,'ATEM    /    PROGRAM',red);
 monitor(g,x+.545,1.716,-.366,1.018,pgm,'ULTIMATTE    /    OUTPUT',aqua);
 box(g,black,x,2.17,-.476,2.39,.13,.18,.019);
 tag(g,'PRODUCTION    /    01',x,2.17,-.379,1.12,.106);
 for(let i=0;i<3;i++){
  let u=-6.732+i*.071;disc(g,chrome,u,.886,.25,.023,.036,16);disc(g,black,u,.886,.27,.014,.009,16)
 }
 box(g,body,-6.66,.892,.042,.32,.166,.391,.014);
 tag(g,'SDI  /  IN',-6.66,.944,.24,.239,.039);
 box(g,body,-4.66,.913,.183,.31,.208,.609,.027);
 tag(g,'ULTIMATTE',-4.66,.95,.491,.251,.047);
 for(let j=0;j<7;j++)box(g,j===0?red:j===3?amber:aqua,-4.76+j*.034,.882,.492,.024,.024,.014);
 batch(g);
 const cuts=mixer(p);cuts.indicators=indicators;
 fx.line([[-5.04,.912,.28],[-4.967,.856,.56],[-4.805,.891,.603],[-4.75,.921,.492]],1,[3,4],.008,2);
 fx.line([[-4.526,.922,.492],[-4.48,.901,.615],[-4.324,1.01,.484],[-4.31,1.122,.184],[-4.16,1.137,.013],[-4.135,1.144,-.027]],1,[4,5],.009,3);
 return cuts
}


function rackpanel(name,kind=0){
 return picture(1024,216,(c,w,h)=>{
  c.fillStyle=gradient(c,[0,0,0,h],['#566272','#323d49','#18212b','#1b222c']);c.fillRect(0,0,w,h);
  for(let y=11;y<202;y+=8)for(let x=12;x<1020;x+=8){
   if(x>594||y>118||y<25)circle(c,x,y,2.45,'#020910')
  }
  roundRect(c,24,43,552,76,4,'#0d151e');
  text(c,name,49,84,47,kind===0?'#fff2d1':'#dffbff','left','Arial','bold',490);
  if(kind===2){
   roundRect(c,696,45,214,113,6,'#62141b');
   text(c,'OFFLINE',803,99,35,'#fff');
  }else if(kind===0){
   roundRect(c,701,45,209,113,6,'#030a13');
   text(c,'SDI    /    LOCK',805,77,26,'#61eac2');
   text(c,'1080p50',805,122,29,'#ebf1f2')
  }
  for(let j=0;j<3;j++)circle(c,952,67+j*36,8,kind===2?'#ec5b56':['#3bfff7','#a7dd7b','#ffc854'][j])
 })
}
function jack(g,x,y,z,m){
 box(g,steel,x,y,z,.018,.017,.014);box(g,black,x,y,z+.006,.015,.012,.007);
 for(let j=0;j<4;j++)box(g,brass,x-.005+j*.003,y-.003,z+.01,.001,.004,.001);
 box(g,m,x+.005,y+.007,z+.009,.003,.002,.003)
}
export function racks(p,fx){
 const g=group(p),rail=metal('#313f50',.48),leds=[];
 const vent=picture(512,96,(c,w,h)=>{c.fillStyle='#1c2331';c.fillRect(0,0,w,h);
  for(let i=0;i<63;i++)for(let j=0;j<10;j++)circle(c,6+i*8+(j%2)*3,6+j*9,2.83,'#07090e')});
 for(let r=0;r<2;r++){
  const x=-3.945+r*.709,G=group(g,x,0,-.528);
  shadow(G,0,.012,0,1.28,1.65);
  box(G,rubber,0,1.094,-.185,.62,2.155,.636,.015);
  for(let s of [-1,1]){
   box(G,body,.305*s,1.09,0,.053,2.165,1.015,.008);
   box(G,rail,.26*s,1.08,.442,.041,2.09,.061,.006);
   for(let i=0;i<54;i++)box(G,rubber,.263*s,.111+i*.037,.477,.013,.019,.012);
   box(G,r===0?warm:aqua,.31*s,1.095,.514,.005,2.064,.004);
   box(G,black,0,1.096+s*1.04,0,.635,.092,1.04,.009)
  }
  tag(G,r?'R02     /     NETWORK':'R01     /     VIDEO',0,2.135,.528,.491,.059);
  for(let i=0;i<19;i++){
   let y=1.974-i*.1;
   box(G,body,0,y,.222,.489,.093,.479,.006);card(G,vent,0,y,.462,.468,.084);
   if((!r&&i>=4&&i<=8)||(r&&[4,6,8].includes(i)))continue;
   for(let j=0;j<3;j++){
    let a=box(G,j===1?aqua:i%3?blue:amber,.144+j*.026,y,.465,.01,.006,.006);
    if(j===1){a.userData.keep=true;leds.push(a)}
   }
   if(i<2||i>13)for(let k=0;k<9;k++){
    box(G,black,-.208+k*.05,y,.468,.042,.074,.011,.002);
    box(G,steel,-.21+k*.05,y,.477,.026,.011,.006)
   }
  }
  if(r===0){
   for(let i=0;i<2;i++){
    let y=1.566-i*.199;
    box(G,black,0,y,.421,.49,.182,.104,.008);
    const face=card(G,rackpanel('ENCODER   '+(i?'B':'A')),0,y,.475,.47,.104);
    if(!i){const ok=face.material,failed=rackpanel('ENCODER   A',2);leds.offline=flag=>{face.material=flag?failed:ok}}
    for(let s of [-1,1])box(G,steel,s*.236,y,.492,.016,.142,.038,.004);
    disc(G,chrome,-.187,y-.032,.49,.015,.028,14);disc(G,black,-.187,y-.032,.503,.01,.004,14);
    jack(G,.201,y-.026,.499,aqua)
   }
   tag(G,'SDI   DISTRIBUTION',.037,1.18,.473,.344,.057,'#fcdb91','#121920');
   for(let x of [-.19,-.11,-.047])disc(G,chrome,x,1.144,.478,.016,.027,16);
  }else{
   for(let i=0;i<3;i++){
    let y=1.565-i*.2;
    box(G,black,0,y,.42,.495,.164,.116,.007);
    card(G,rackpanel(['ACCESS    SW 01','CORE       SW 01','EDGE       RTR 01'][i],1),0,y+.023,.482,.474,.096);
    for(let j=0;j<(i===2?8:19);j++)jack(G,-.197+j*.0216,y-.037,.488,j%3?cyanKey:amber);
    if(i===2)for(let j=0;j<3;j++)box(G,j===0?amber:steel,.073+j*.052,y-.037,.487,.038,.02,.027,.003);
   }
   for(let j=0;j<7;j++){
    let a=-.061+j*.023;
    cable(G,metal(j%2?'#2b6088':'#136e77',.16),[[a,1.53,.502],[a,1.52,.58],[a+.056,1.43,.63+j*.009],[a+.02,1.356,.586],[a+.02,1.332,.5]],.004,12)
   }
   tag(G,'OPTICAL   PATCH',-.056,.957,.474,.32,.063,'#fff0b8','#131923');
   for(let j=0;j<2;j++)box(G,amber,.144+j*.04,.957,.488,.031,.027,.021)
  }
  batch(G)
 }
 for(let j=0;j<2;j++)fx.line([[-4.055+j*.063,1.144,-.026],[-4.106+j*.075,1.118,.071],[-4.271+j*.054,1.221,.093],[-4.259+j*.041,1.502-j*.195,.06],[-4.132,1.534-j*.199,-.024]],1,[5],.005,2);
 for(let i=0;i<2;i++)fx.line([[-3.743,1.54-i*.2,-.02],[-3.696,1.563-i*.18,.06],[-3.552,1.61-i*.068,.113],[-3.433+i*.022,1.529,-.024]],2,[5,6],.007,3,i===0?'A':'B');
 fx.line([[-3.063,1.533,-.024],[-2.977,1.51,.077],[-2.96,1.335,.086],[-3.064,1.33,-.024]],2,[6],.007,2);
 fx.line([[-3.431,1.334,-.024],[-3.524,1.293,.075],[-3.514,1.165,.08],[-3.429,1.129,-.024]],3,[6,7],.007,2);
 fx.line([[-3.164,1.13,-.024],[-3.062,1.085,.072],[-3.026,.98,.081],[-3.092,.956,-.03]],1,[7,8],.007,2);
 fx.line([[-3.052,.957,-.03],[-2.777,.967,.118],[-2.7,.13,.289],[-2.75,.044,.52],[-2.85,.041,.771],[-4.55,.038,1.46],[-6.87,.052,2.08],[-7.17,.144,2.32],[-7.25,1.35,2.91],[-7.26,1.88,3.48]],1,[7,8],.012,7);
 return leds
}
export function cloud(p,fx,pgm){
 const g=group(p,-5.87,0,3.34);
 for(const s of [-1,1]){box(g,body,s*1.16,1.32,-.143,.086,2.64,.13);box(g,black,s*1.16,.041,0,.433,.081,.628,.029)}
 box(g,black,0,1.58,-.035,3.46,1.929,.178,.062);
 card(g,picture(1536,864,(c,w,h)=>{
   c.fillStyle=gradient(c,[0,0,w,h],['#07111c','#12364a','#0c1425']);c.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=20)for(let x=0;x<w;x+=20)circle(c,x,y,1.3,'#76dacc4f');
   text(c,'AWS   /   Direct Connect',79,76,47,'#f4f9ff','left');
   text(c,'TRANSIT VIF      •      BGP',1446,76,25,'#9cdfdf','right','monospace');
   roundRect(c,66,178,825,294,24,'#172936');roundRect(c,904,178,570,603,24,'#12364c');roundRect(c,66,475,825,306,24,'#192f49');
   text(c,'CARRIER   /   COLOCATION',102,214,21,'#f8c486','left','monospace');
   text(c,'AWS NETWORK',947,214,21,'#80f6e0','left','monospace');
   text(c,'MEDIA DELIVERY',109,511,21,'#b7ccff','left','monospace');
 }),0,1.58,.059,3.39,1.872);
 let points=[[-1.18,1.82],[-.29,1.82],[.96,1.82],[.96,1.16],[-.29,1.16],[-1.18,1.16]];
 let names=['Studio edge','DX location','DX gateway','Transit Gateway','Streaming VPC','CDN edge'];
 points.forEach(([x,y],i)=>{
  let m=[amber,amber,aqua,aqua,blue,blue][i];
  box(g,m,x,y,.105,.708,.286,.068,.028);
  box(g,black,x,y,.146,.69,.268,.037,.019);
  tag(g,names[i],x,y-.048,.168,.646,.12,'#f2f7fd','#10151e');
  for(let j=-1;j<2;j++)box(g,m,x+j*.042,y+.064,.172,.024,.033+.05*(j===0),.012);
  if(!i)return;
  let [a,b]=points[i-1];
  fx.line([[a-5.87,b,3.46],[a-5.87+(x-a)*.45,b+(y-b)*.45,3.495],[x-5.87,y,3.46]],i===1?1:i<4?2:3,[8],.012,3)
 });
 batch(g);
 const desk=group(p,-3.29,0,3.57);
 box(desk,body,0,.737,0,1.66,.087,.849,.043);
 for(let s of [-1,1])box(desk,rubber,s*.659,.35,.035,.099,.708,.65,.02);
 box(desk,steel,0,.795,0,.635,.035,.415,.018);
 const screen=group(desk,0,.802,-.193);screen.rotation.x=-.152;
 box(screen,black,0,.194,0,.639,.397,.027,.018);card(screen,pgm,0,.204,.015,.601,.338);
 tag(screen,'LIVE   /   PROGRAM',-.215,.345,.018,.139,.03,'#fff','#bd2343');
 for(let j=0;j<5;j++)for(let i=0;i<14;i++)box(desk,black,-.268+i*.041,.821,-.131+j*.039,.036,.009,.032,.003);
 box(desk,body,0,.815,.12,.239,.006,.122,.007);
 cyl(desk,ivory,.54,.875,.035,.064,.185,24,.061);cyl(desk,rubber,.54,.968,.035,.062,.003);
 ring(desk,ivory,.61,.868,.035,.05,.009,16);
 shadow(desk,.53,.786,.028,.41,.31);shadow(desk,0,.785,.001,1.13,.73);
 batch(desk);
}

