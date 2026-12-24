/* Die 3D-Welt: Schrebergarten im Schnee, alle Schauplätze, Kamera und kleine Bilder für Knöpfe und Notizbuch. */
{
const T=THREE,PI=Math.PI,X=window.Spuernasen=window.Spuernasen||{};
const {mat,mesh,kugel,stern,schmelze}=X;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const kiste=(w,h,d,m,x=0,y=0,z=0,r=.02)=>mesh(new T.RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.1,h/2.1,d/2.1)),m,x,y,z);
const rohr=(r,l,m,x=0,y=0,z=0)=>mesh(new T.CylinderGeometry(r,r,l,16),m,x,y,z);
const gruppe=(...o)=>{const g=new T.Group();if(o.length)g.add(...o);return g};
const leucht=c=>new T.MeshBasicMaterial({color:c});
function tafel(w,h,mal){const c=document.createElement('canvas');c.width=w;c.height=h;mal(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const zufall=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4711);

/* ---------- Dinge ---------- */
function elch(c,x,y,g,farbe){ // Elchkopf mit Geweih
  c.save();c.translate(x,y);c.scale(g,g);c.fillStyle=c.strokeStyle=farbe;c.lineCap=c.lineJoin='round';
  c.beginPath();c.ellipse(0,0,15,20,0,0,7);c.fill();c.beginPath();c.ellipse(0,25,18,17,0,0,7);c.fill();
  for(const s of[-1,1]){c.save();c.scale(s,1);c.beginPath();c.ellipse(20,-8,10,5,-.4,0,7);c.fill();
    c.lineWidth=9;c.beginPath();c.moveTo(7,-15);c.quadraticCurveTo(20,-28,38,-26);c.stroke();
    c.beginPath();c.moveTo(26,-24);c.quadraticCurveTo(48,-14,58,-34);c.quadraticCurveTo(60,-52,54,-58);c.lineTo(49,-44);c.lineTo(43,-60);c.lineTo(38,-43);c.lineTo(30,-56);c.lineTo(28,-34);c.closePath();c.fill();c.restore()}
  c.globalCompositeOperation='destination-out';for(const s of[-1,1]){c.beginPath();c.arc(s*6,-5,3,0,7);c.fill();c.beginPath();c.arc(s*7,28,3,0,7);c.fill()}
  c.restore();
}
function sohleMalen(c,w,h,f){
  c.strokeStyle=c.fillStyle=f;c.lineWidth=9;c.beginPath();c.moveTo(w*.5,h*.03);c.bezierCurveTo(w*.98,h*.03,w*.98,h*.36,w*.82,h*.58);c.bezierCurveTo(w*.76,h*.7,w*.9,h*.97,w*.5,h*.97);c.bezierCurveTo(w*.1,h*.97,w*.24,h*.7,w*.18,h*.58);c.bezierCurveTo(w*.02,h*.36,w*.02,h*.03,w*.5,h*.03);c.stroke();
  elch(c,w/2,h*.31,1.35,f);c.lineWidth=11;c.lineCap='round';for(let i=0;i<4;i++){const y=h*(.67+.065*i);c.beginPath();c.moveTo(w*.34,y);c.lineTo(w*.5,y+9);c.lineTo(w*.66,y);c.stroke()}
}
X.sohle=()=>tafel(256,470,(c,w,h)=>sohleMalen(c,w,h,'#ffe08a'));
X.topf=()=>{
  const g=gruppe(mesh(new T.CylinderGeometry(.13,.095,.19,24),mat('#c1663a',.8),0,0,0),mesh(new T.CylinderGeometry(.145,.145,.05,24),mat('#cf7445',.8),0,.09,0),mesh(new T.CylinderGeometry(.122,.122,.01,20),mat('#3f2a1c',1),0,.117,0),rohr(.011,.3,'#4f9a45',0,.26,0));
  for(let i=0;i<8;i++){const a=i*2.4,y=.17+i*.033,b=kugel(.07,mat('#58a84c',.7),Math.sin(a)*.075,y,Math.cos(a)*.075,.55,.14,1);b.rotation.y=a;b.rotation.x=-.35;g.add(b)}
  for(const[x,y,z]of[[.06,.24,.06],[-.06,.31,.05],[.02,.38,.05]])g.add(kugel(.032,mat('#e23a2e',.25),x,y,z));
  return g;
};
const KEKSFORM=['stern','rund','herz'];
function keks(art='stern'){
  const teig=mat('#d39a55',.85),g=new T.Group();let s;
  if(art==='stern')s=stern(.1,.052);
  else if(art==='herz'){s=new T.Shape();s.moveTo(0,-.09);s.bezierCurveTo(-.16,.02,-.08,.13,0,.055);s.bezierCurveTo(.08,.13,.16,.02,0,-.09)}
  else{s=new T.Shape();s.absarc(0,0,.085,0,2*PI)}
  const e=(d,k,m,z)=>{const q=mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,curveSegments:20}),m,0,0,z);q.scale.set(k,k,1);return q};
  g.add(e(.018,1,teig,0),e(.004,.76,mat(art==='herz'?'#e8564a':'#fff7ea',.35),.024));
  const cs=['#e23a2e','#ffc83d','#4fae5a','#5fb7ff'];for(let i=0;i<5;i++){const a=i*1.257+.3;g.add(kugel(.009,mat(cs[i%4],.3),Math.cos(a)*.036,Math.sin(a)*.036,.038))}
  g.rotation.x=-PI/2;const h=new T.Group();h.add(g);return h;
}
function blech(){
  const g=gruppe(kiste(.84,.025,.6,mat('#7d868c',.35,{metalness:.6}),0,0,0,.012));
  for(const[w,d,x,z]of[[.86,.03,0,.3],[.86,.03,0,-.3],[.03,.62,.42,0],[.03,.62,-.42,0]])g.add(kiste(w,.055,d,mat('#949da3',.35,{metalness:.6}),x,.02,z,.012));
  for(let i=0;i<6;i++){const k=keks(KEKSFORM[i%3]);k.position.set(-.26+.26*(i%3),.02,i<3?-.135:.135);k.scale.setScalar(1.08);g.add(k)}
  return g;
}
const teller=()=>gruppe(mesh(new T.LatheGeometry([[0,0],[.16,0],[.2,.012],[.3,.045],[.305,.055],[.2,.028],[0,.02]].map(p=>new T.Vector2(...p)),48),mat('#fdfdfb',.25)),(()=>{const r=mesh(new T.TorusGeometry(.262,.007,8,48),mat('#c0392b',.3),0,.041,0);r.rotation.x=PI/2;return r})());
function kruemel(n=16,w=.16){const g=new T.Group();for(let i=0;i<n;i++){const s=.008+zufall()*.02,k=mesh(new T.SphereGeometry(s,6,5),mat(i%3?'#c98f4c':'#8a5426',.95),(zufall()-.5)*w*2,s*.5,(zufall()-.5)*w);k.rotation.set(zufall()*3,zufall()*3,0);g.add(k)}return g}
function faden(){ // grauer Wollfaden mit Fusseln
  const g=new T.Group(),m=mat('#7f868e',1),c=new T.CatmullRomCurve3([[-.15,.012,.03],[-.09,.02,-.035],[-.01,.03,-.02],[.03,.035,.035],[-.02,.04,.05],[-.045,.03,.01],[.03,.025,-.04],[.1,.02,-.02],[.15,.012,.035]].map(q=>V(...q)));
  g.add(mesh(new T.TubeGeometry(c,90,.0085,8),m));
  for(let i=0;i<70;i++){const p=c.getPoint(i/70),f=mesh(new T.CylinderGeometry(.0011,.0011,.032+zufall()*.02,4),mat('#a9afb6',1),p.x,p.y,p.z);f.rotation.set(zufall()*6,zufall()*6,zufall()*6);f.castShadow=false;g.add(f)}
  return g;
}
function glitzer(n=70,w=.3){const g=new T.Group(),cs=['#ffc83d','#ff6fb5','#6fe3ff','#a8ff9a','#ffffff'];for(let i=0;i<n;i++){const s=mesh(new T.CircleGeometry(.008+zufall()*.007,6),mat(cs[i%5],.15,{metalness:.35,emissive:cs[i%5],emissiveIntensity:.45,side:T.DoubleSide}),(zufall()-.5)*w*2,.006+zufall()*.006,(zufall()-.5)*w);s.rotation.set(-PI/2+(zufall()-.5)*.8,(zufall()-.5)*.8,0);s.castShadow=false;g.add(s)}return g}
function zettelTex(){return tafel(512,360,(c,w,h)=>{c.fillStyle='#fff6da';c.fillRect(0,0,w,h);c.strokeStyle='#d8c48f';c.lineWidth=3;for(let y=60;y<h;y+=50){c.beginPath();c.moveTo(18,y);c.lineTo(w-18,y);c.stroke()}
  c.fillStyle='#1f3d8a';c.textAlign='center';c.font='800 104px "Baloo 2",sans-serif';c.fillText('7 15 4',w/2,150);c.fillText('10 21 12',w/2,290)})}
let zTex;const zettel=(w=.42)=>{const g=new T.PlaneGeometry(w,w*.7,8,6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.02*Math.sin(p.getX(i)*9)+.012*Math.cos(p.getY(i)*11));g.computeVertexNormals();return mesh(g,new T.MeshStandardMaterial({map:zTex??=zettelTex(),roughness:.95,side:T.DoubleSide}))};
let aTex;const abdruck=(k=1)=>{const m=mesh(new T.PlaneGeometry(.3*k,.55*k),new T.MeshStandardMaterial({map:aTex??=tafel(256,470,(c,w,h)=>{c.fillStyle='#b9cdea';c.beginPath();c.ellipse(w/2,h*.31,w*.4,h*.28,0,0,7);c.ellipse(w/2,h*.78,w*.27,h*.18,0,0,7);c.fill();sohleMalen(c,w,h,'#3f5f92')}),transparent:true,roughness:1}));m.rotation.x=-PI/2;m.castShadow=false;return m};

function schild(text,bild,w=1.5){return mesh(new T.PlaneGeometry(w,w*.27),new T.MeshStandardMaterial({roughness:.8,map:tafel(768,208,(c,W,H)=>{c.fillStyle='#f3e2bd';c.fillRect(0,0,W,H);c.strokeStyle='#8a5a3c';c.lineWidth=16;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#4a2c1a';c.textAlign='center';c.textBaseline='middle';let s=104;c.font=`800 ${s}px "Baloo 2",sans-serif`;const p=bild?150:40;while(c.measureText(text).width>W-p-50){s-=4;c.font=`800 ${s}px "Baloo 2",sans-serif`}c.fillText(text,(W+(bild?110:0))/2,H/2+8);
  if(bild==='lupe'){c.lineWidth=14;c.strokeStyle='#e23a2e';c.beginPath();c.arc(90,86,36,0,7);c.stroke();c.beginPath();c.moveTo(114,114);c.lineTo(142,150);c.stroke()}})}))}
function fahne(){const g=gruppe(rohr(.025,1.9,mat('#e9e6df',.4),0,.95,0),kugel(.04,mat('#ffc83d',.3),0,1.92,0));
  const f=mesh(new T.PlaneGeometry(.95,.6,20,6),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.85,map:tafel(320,200,(c,w,h)=>{c.fillStyle='#1e6bb8';c.fillRect(0,0,w,h);c.fillStyle='#ffcc00';c.fillRect(100,0,40,h);c.fillRect(0,80,w,40)})}),.49,1.56,0);g.add(f);g.userData.tick=t=>{const p=f.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+.475;p.setZ(i,.07*x*Math.sin(x*7-t*4))}p.needsUpdate=true;f.geometry.computeVertexNormals()};return g}
function dach(w,d,h,farbe){ // Satteldach mit Schnee
  const g=new T.Group(),l=Math.hypot(w/2,h)+.18,a=Math.atan2(h,w/2);
  for(const s of[-1,1]){const p=kiste(l,.09,d+.4,mat(farbe,.8),s*w/4,h/2,0,.02);p.rotation.z=-s*a;const sn=kiste(l*.98,.15,d+.44,mat('#f7f9ff',.95),s*w/4+s*Math.sin(a)*.1,h/2+Math.cos(a)*.1,0,.07);sn.rotation.z=-s*a;g.add(p,sn)}
  const sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(0,h);sh.lineTo(w/2,0);sh.closePath();return[g,sh];
}
function laube(farbe,dachf,text,bild,flagge){
  const g=new T.Group(),w=2.7,h=1.9,d=2.1;
  g.add(kiste(w,h,d,mat(farbe,.85),0,h/2,0,.03));
  for(let i=1;i<8;i++)g.add(kiste(w+.02,.018,d+.02,mat(new T.Color(farbe).multiplyScalar(.72).getStyle(),.9),0,i*h/8,0,.005));
  const[da,gi]=dach(w,d,.85,dachf);da.position.y=h;g.add(da);
  const gb=mesh(new T.ExtrudeGeometry(gi,{depth:d,bevelEnabled:false}),mat(farbe,.85),0,h,-d/2);g.add(gb);
  g.add(kiste(.72,1.45,.07,mat('#f4efe2',.7),0,.73,d/2+.01),kiste(.6,1.33,.08,mat('#5f8f7a',.7),0,.68,d/2+.025),kugel(.035,mat('#ffc83d',.25,{metalness:.6}),.21,.7,d/2+.09));
  const kr=mesh(new T.TorusGeometry(.15,.045,10,26),mat('#2f7a42',.9),0,1.08,d/2+.09);g.add(kr);for(let i=0;i<6;i++)g.add(kugel(.02,mat('#e23a2e',.3),Math.cos(i*1.05)*.15,1.08+Math.sin(i*1.05)*.15,d/2+.135));
  for(const s of[-1,1]){g.add(kiste(.62,.62,.06,mat('#f4efe2',.7),s*.88,1.12,d/2+.01),mesh(new T.PlaneGeometry(.5,.5),leucht('#ffd58a'),s*.88,1.12,d/2+.046),kiste(.03,.5,.02,mat('#f4efe2',.7),s*.88,1.12,d/2+.05,.005),kiste(.5,.03,.02,mat('#f4efe2',.7),s*.88,1.12,d/2+.05,.005),kiste(.7,.08,.16,mat('#f7f9ff',.95),s*.88,.8,d/2+.06,.035))}
  if(text){const s=schild(text,bild,1.75);s.position.set(0,1.86,d/2+.2);g.add(s)}
  if(flagge){const f=fahne();f.position.set(w/2+.12,h*.55,d/2-.1);g.add(f);g.userData.tick=f.userData.tick}
  return g;
}
function tisch(w=2.1,d=.95,h=.86){const g=gruppe(kiste(w,.07,d,mat('#a56b43',.75),0,h-.035,0));for(let i=1;i<4;i++)g.add(kiste(w+.002,.004,.012,mat('#7d4c2c',.9),0,h+.0005,-d/2+i*d/4,.001));for(const x of[-1,1])for(const z of[-1,1])g.add(kiste(.08,h-.06,.08,mat('#7d4c2c',.8),x*(w/2-.1),(h-.06)/2,z*(d/2-.09)));return g}
function weihnachtsbaum(){const g=gruppe(rohr(.11,.5,mat('#6d452e',.9),0,.25,0)),gr=mat('#1f6b43',.9);[[.95,1.0,.8],[.76,.9,1.32],[.55,.8,1.8],[.34,.6,2.22]].forEach(([r,h,y],n)=>{g.add(mesh(new T.ConeGeometry(r,h,28),gr,0,y,0));const k=9-n*2;for(let i=0;i<k;i++){const a=i/k*2*PI+n*.4;g.add(kugel(.062,mat(['#e23a2e','#ffc83d','#5fb7ff','#ff8ac0'][(i+n)%4],.2,{emissive:['#e23a2e','#ffb020','#5fb7ff','#ff8ac0'][(i+n)%4],emissiveIntensity:.5}),Math.cos(a)*r*.93,y-h*.42,Math.sin(a)*r*.93))}});
  g.add(mesh(new T.ExtrudeGeometry(stern(.2,.085),{depth:.04,bevelEnabled:true,bevelSize:.01,bevelThickness:.01}),mat('#ffd34d',.3,{emissive:'#ffb020',emissiveIntensity:.8}),0,2.66,-.02));return g}
/* Tüte Knallerbsen und das Päckchen */
function tuete(){
  const g=new T.Group(),bild=tafel(256,320,(c,w,h)=>{c.fillStyle='#e23a2e';c.fillRect(0,0,w,h);c.save();c.translate(w/2,120);c.fillStyle='#ffc83d';c.beginPath();for(let i=0;i<24;i++){const r=i%2?58:100,a=i*Math.PI/12;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill();c.fillStyle='#fff';for(const[x,y]of[[-22,-8],[20,-20],[6,22]]){c.beginPath();c.arc(x,y,17,0,7);c.fill();c.beginPath();c.moveTo(x-6,y-14);c.lineTo(x-16,y-34);c.lineTo(x+14,y-34);c.lineTo(x+6,y-14);c.fill()}c.restore();c.fillStyle='#fff';c.textAlign='center';c.font='800 43px "Baloo 2",sans-serif';c.fillText('Knallerbsen',w/2,276)});
  const p=mesh(new T.PlaneGeometry(.196,.246),new T.MeshStandardMaterial({map:bild,roughness:.7}),0,.0,.0365);g.add(kiste(.2,.25,.07,mat('#e23a2e',.7),0,0,0,.012),p);
  for(let i=0;i<9;i++)g.add(erbse().translateX(-.07+.0175*i).translateY(.128+.012*(i%3)).translateZ(-.015+.015*(i%3)));return g}
function erbse(){const m=mat('#fdfaf2',.9),k=mesh(new T.ConeGeometry(.017,.034,8),m,0,.025,0);k.rotation.x=PI;return gruppe(kugel(.021,m,0,0,0),k)}
function paeckchen(){
  const go=mat('#ffc83d',.3,{metalness:.35,emissive:'#ffb020',emissiveIntensity:.25}),g=gruppe(kiste(.5,.34,.4,mat('#2f8f4e',.6),0,.17,0,.015),kiste(.07,.35,.41,go,0,.172,0,.005),kiste(.51,.35,.07,go,0,.172,0,.005));
  for(const s of[-1,1]){const t=mesh(new T.TorusGeometry(.065,.018,8,22),go,s*.062,.39,0);t.scale.y=.7;t.rotation.z=s*.45;g.add(t)}
  const z=mesh(new T.PlaneGeometry(.25,.13),new T.MeshStandardMaterial({roughness:.9,side:T.DoubleSide,map:tafel(300,156,(c,w,h)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);c.strokeStyle='#ffc83d';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10);c.fillStyle='#b32a20';c.textAlign='center';c.font='800 50px "Baloo 2",sans-serif';c.fillText('Für',w/2,64);c.fillText('Madita',w/2,118)})}),.11,.16,.212);z.rotation.z=-.08;g.add(z);return g}
function schneemann(){const s=mat('#ffffff',.95),g=gruppe(kugel(.36,s,0,.31,0),kugel(.26,s,0,.8,0),kugel(.19,s,0,1.17,0));const n=mesh(new T.ConeGeometry(.032,.2,12),mat('#f08a2a',.7),0,1.16,.26);n.rotation.x=PI/2;g.add(n);for(const e of[-1,1])g.add(kugel(.022,mat('#1c1c1c',.4),e*.065,1.23,.165));for(let i=0;i<3;i++)g.add(kugel(.024,mat('#1c1c1c',.4),0,.7+i*.1,.245-.0*i));
  g.add(mesh(new T.CylinderGeometry(.13,.14,.2,24),mat('#2b2f3a',.7),0,1.42,0),mesh(new T.CylinderGeometry(.21,.21,.02,28),mat('#2b2f3a',.7),0,1.33,0));const t=mesh(new T.TorusGeometry(.17,.04,10,26),mat('#e23a2e',.95),0,1.0,0);t.rotation.x=PI/2;g.add(t);return g}
function haengematte(){
  const g=new T.Group(),L=2.5;for(const s of[-1,1]){const p=rohr(.07,1.7,mat('#7d4c2c',.85),s*(L/2+.25),.85,0);g.add(p,kugel(.12,mat('#f7f9ff',.95),s*(L/2+.25),1.72,0,1,.6,1));
    const seil=mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(s*(L/2+.25),1.35,0),V(s*(L/2),1.22,0)]),6,.014,8),mat('#e8dcc0',.9));g.add(seil)}
  const fl=new T.PlaneGeometry(1,1,40,14),p=fl.attributes.position,tx=tafel(512,128,(c,w,h)=>{for(let i=0;i<16;i++){c.fillStyle=i%2?'#ffcc00':'#1e6bb8';c.fillRect(i*w/16,0,w/16+1,h)}});
  const form=(u,v)=>{const e=Math.abs(2*u-1),b=.42*(1-e*e*e*.92);return V((u-.5)*L,1.22-.72*(1-Math.pow(2*u-1,2))+.32*v*v*4*b*.5,v*2*b)};
  for(let i=0;i<p.count;i++){const q=form(p.getX(i)+.5,p.getY(i));p.setXYZ(i,q.x,q.y,q.z)}fl.computeVertexNormals();g.add(mesh(fl,new T.MeshStandardMaterial({map:tx,side:T.DoubleSide,roughness:.9})));
  const s=mat('#ffffff',.97);for(let i=0;i<11;i++){const u=.17+.066*i,q=form(u,0),r=.2+.07*Math.sin(i*2.1);g.add(kugel(r,s,q.x,q.y+.17+.05*Math.sin(i*1.7),(i%2-.5)*.12,1.25,.95,1.35))}
  return g;
}
function kompost(){const g=new T.Group(),h=mat('#8a5f3c',.9);for(let i=0;i<4;i++){for(const s of[-1,1])g.add(kiste(1.7,.15,.05,h,0,.13+i*.22,s*.6),kiste(.05,.15,1.25,h,s*.82,.13+i*.22,0))}for(const a of[-1,1])for(const b of[-1,1])g.add(kiste(.09,1.05,.09,mat('#6d452e',.9),a*.82,.52,b*.6));
  const cs=['#6b4a2c','#7f6a2e','#567a34','#a0622d','#4a3320'];for(let i=0;i<70;i++){const x=(zufall()-.5)*1.45,z=(zufall()-.5)*1.0,k=kugel(.13,mat(cs[i%5],.95),x,.72+.3*(1-(x*x*1.3+z*z*2.5))+zufall()*.06,z,1,.35,.7);k.rotation.set(zufall()*2,zufall()*3,zufall());g.add(k)}
  const ap=kugel(.07,mat('#d8432f',.4),.3,1.08,.25),ba=mesh(new T.TorusGeometry(.13,.035,10,20,2.2),mat('#f2cf3a',.6),-.3,1.05,.3);g.add(ap,ba);return g}
function radio(){const g=gruppe(kiste(.78,.44,.24,mat('#e23a2e',.4),0,.22,0,.06),kiste(.34,.17,.02,mat('#fdf3dc',.5),0,.27,.122,.02));for(const s of[-1,1]){const r=mesh(new T.CylinderGeometry(.115,.115,.03,28),mat('#2a2a33',.5),s*.255,.2,.12);r.rotation.x=PI/2;const i=mesh(new T.CylinderGeometry(.05,.06,.035,20),mat('#9aa0ad',.3),s*.255,.2,.125);i.rotation.x=PI/2;g.add(r,i);const sp=mesh(new T.TorusGeometry(.038,.012,8,20),mat('#6d452e',.6),s*.075,.27,.135);g.add(sp)}
  const b=mesh(new T.TorusGeometry(.3,.02,10,30,PI),mat('#c9ccd4',.3,{metalness:.6}),0,.42,0);b.scale.y=.55;g.add(b);return g}
function noten(){const g=new T.Group(),m=mat('#ffc83d',.3,{emissive:'#ffb020',emissiveIntensity:.6});for(let i=0;i<5;i++){const n=gruppe(kugel(.055,m,0,0,0,1.25,.9,.7),rohr(.012,.25,m,.055,.13,0),kiste(.11,.045,.02,m,.1,.24,0,.01));n.userData.p=i/5;g.add(n)}
  g.userData.tick=t=>g.children.forEach((n,i)=>{const q=(t*.28+n.userData.p)%1;n.position.set(-.1+Math.sin(q*7+i)*.16+i*.09-.15,q*1.15,.0);n.scale.setScalar(Math.sin(q*PI)*1.1+.001);n.rotation.z=.25*Math.sin(t*2+i)});return g}
/* Uhr mit beweglichen Zeigern */
function uhr(){
  const g=new T.Group(),rand=mesh(new T.TorusGeometry(.8,.075,16,60),mat('#e23a2e',.35)),zb=mesh(new T.CircleGeometry(.79,60),new T.MeshStandardMaterial({roughness:.6,map:tafel(640,640,(c,w)=>{const m=w/2;c.fillStyle='#fffdf6';c.fillRect(0,0,w,w);c.translate(m,m);
    c.fillStyle='#ffe3a1';for(let i=0;i<60;i++){c.save();c.rotate(i*PI/30);c.fillStyle=i%5?'#9aa39d':'#1b211e';c.fillRect(i%5?-2:-5,-m+16,i%5?4:10,i%5?16:28);c.restore()}
    c.fillStyle='#1b211e';c.textAlign='center';c.textBaseline='middle';c.font='800 74px "Baloo 2",sans-serif';for(let i=1;i<=12;i++){const a=i*PI/6;c.fillText(i,Math.sin(a)*m*.71,-Math.cos(a)*m*.71+6)}})}),0,0,0);
  const spur=mesh(new T.CircleGeometry(.5,60,0,.001),new T.MeshBasicMaterial({color:'#ffc83d',transparent:true,opacity:.6}),0,0,.01);spur.castShadow=false;
  const ze=(l,b,m,z)=>{const q=new T.Group(),k=kiste(b,l,.03,m,0,l/2-.06,0,.012);q.add(k);q.position.z=z;return q},st=ze(.44,.075,mat('#1b211e',.5),.045),mi=ze(.66,.05,mat('#e23a2e',.5),.08);
  g.add(rand,zb,spur,st,mi,kugel(.06,mat('#1b211e',.4),0,0,.1));
  let ab=null;g.userData.stell=(min,von=null)=>{mi.rotation.z=-min/60*2*PI;st.rotation.z=-min/720*2*PI;spur.visible=von!==null&&min>von;if(spur.visible){const l=Math.min(1,(min-von)/60)*2*PI,s=PI/2-(von%60)/60*2*PI;spur.geometry.dispose();spur.geometry=new T.CircleGeometry(.5,60,s-l,l)}g.userData.min=min};
  g.userData.stell(885);return g;
}
function lichterkette(x0,x1,y,z,n,haeng=.35){
  const g=new T.Group(),pt=u=>V(x0+(x1-x0)*u,y-haeng*4*u*(1-u),z),pts=[];for(let i=0;i<=30;i++)pts.push(pt(i/30));
  const k=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),60,.011,6),mat('#24302c',.9));g.add(k);
  const im=new T.InstancedMesh(new T.SphereGeometry(.055,12,10),leucht('#fff'),n),m=new T.Matrix4(),cs=['#ffcf5a','#ff5a4a','#7fd1ff','#9be37a','#ff9fd0'];for(let i=0;i<n;i++){const p=pt((i+.5)/n);m.makeScale(1,1.35,1);m.setPosition(p.x,p.y-.07,p.z);im.setMatrixAt(i,m);im.setColorAt(i,new T.Color(cs[i%5]))}g.add(im);
  for(const x of[x0,x1])g.add(rohr(.04,y,mat('#6d452e',.9),x,y/2,z));return g}

/* ---------- Welt ---------- */
X.welt=function(canvas){
  const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:false});
  R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
  const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const sz=new T.Scene(),cam=new T.PerspectiveCamera(42,1.6,.05,120);
  const pm=new T.PMREMGenerator(R),env=pm.fromScene(new T.RoomEnvironment(),.04).texture;sz.environment=env;sz.environmentIntensity=.32;
  sz.background=tafel(16,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#16245a');g.addColorStop(.45,'#34539a');g.addColorStop(.75,'#7f8fc4');g.addColorStop(1,'#e9b7a5');c.fillStyle=g;c.fillRect(0,0,w,h)});
  sz.fog=new T.Fog('#7f8fc4',11,34);
  sz.add(new T.HemisphereLight('#c3d6ff','#a99a92',1.25));
  const so=new T.DirectionalLight('#fff0da',2.5);so.castShadow=true;so.shadow.mapSize.set(1536,1536);Object.assign(so.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:24});so.shadow.bias=-.0004;so.shadow.normalBias=.025;so.shadow.radius=4;sz.add(so,so.target);
  const rl=new T.DirectionalLight('#8fb4ff',1.1);sz.add(rl,rl.target);
  /* Boden mit sanften Schneehügeln */
  const hoch=(x,z)=>z>-3.4?0:Math.min(1,(-3.4-z)/3)*(.22*Math.sin(x*.7)+.16*Math.sin(x*.31+z)+.2);
  const bg=new T.PlaneGeometry(130,34,260,50);bg.rotateX(-PI/2);bg.translate(28,0,-7);{const p=bg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hoch(p.getX(i),p.getZ(i)))}bg.computeVertexNormals();
  const bo=mesh(bg,mat('#f1f5ff',.96));bo.castShadow=false;sz.add(bo);
  /* Tannen, Zaun, Sterne, Mond */
  const inst=(geo,m,liste)=>{const im=new T.InstancedMesh(geo,m,liste.length),d=new T.Object3D();liste.forEach((l,i)=>{d.position.set(l[0],l[1],l[2]);d.scale.setScalar(l[3]);d.rotation.y=l[4]||0;d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.castShadow=im.receiveShadow=false;im.frustumCulled=false;sz.add(im);return im};
  const tn=[];for(let i=0;i<150;i++){const z=-8.2-zufall()*9;tn.push([-30+i*.8+zufall()*.6,hoch(0,z)-.1,z,.85+zufall()*1.0,zufall()*6])}
  const kg=(r,h,y)=>{const g=new T.ConeGeometry(r,h,14);g.translate(0,y,0);return g};
  inst(T.mergeGeometries([kg(.95,1.3,.95),kg(.75,1.15,1.6),kg(.52,1.0,2.2)]),mat('#2c6a55',.95),tn);
  inst(T.mergeGeometries([kg(.6,.72,1.31),kg(.47,.62,1.92),kg(.33,.6,2.45)]),mat('#eef4ff',.95),tn);
  const zl=[];for(let i=0;i<330;i++)zl.push([-28+i*.33,.36,-3.7,1,0]);const lat=new T.RoundedBoxGeometry(.13,.78,.04,2,.02);inst(lat,mat('#d9c3a0',.9),zl);
  const kap=new T.SphereGeometry(.075,10,8);kap.scale(1,.55,.6);kap.translate(0,.41,0);inst(kap,mat('#ffffff',.95),zl);
  for(const y of[.25,.55]){const q=kiste(110,.07,.04,mat('#b99f78',.9),26,y,-3.74);q.castShadow=false;sz.add(q)}
  const sterne=new T.BufferGeometry(),sp=[];for(let i=0;i<260;i++)sp.push(-45+zufall()*150,9+zufall()*26,-45);sterne.setAttribute('position',new T.Float32BufferAttribute(sp,3));sz.add(new T.Points(sterne,new T.PointsMaterial({color:'#fff',size:.16,fog:false,transparent:true,opacity:.9})));
  const mond=gruppe(mesh(new T.CircleGeometry(1.5,40),new T.MeshBasicMaterial({color:'#fff6d2',fog:false}))) ;sz.add(mond);
  /* Schneeflocken um die Kamera */
  const NF=ruhig?0:260,fg=new T.BufferGeometry(),fp=new Float32Array(NF*3);for(let i=0;i<NF;i++){fp[i*3]=(zufall()-.5)*12;fp[i*3+1]=zufall()*6;fp[i*3+2]=(zufall()-.5)*9}fg.setAttribute('position',new T.BufferAttribute(fp,3));
  const fl=new T.Points(fg,new T.PointsMaterial({size:.05,transparent:true,opacity:.85,depthWrite:false,map:tafel(32,32,c=>{const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,32,32)})}));fl.frustumCulled=false;sz.add(fl);

  const ticks=[],setz=(o,x,y,z,ry=0,ganz=true)=>{if(ganz&&!o.isMesh&&!o.userData.tick)schmelze(o);else if(o.userData.tick&&o.children.length>6)schmelze(o);o.position.set(x,y,z);o.rotation.y=ry;sz.add(o);if(o.userData.tick)ticks.push(o.userData.tick);return o};
  /* Fest-Tisch (Tatort) bei x=0 */
  setz(laube('#a8683f','#b23b2e','Frank & Regina',0,1),2.6,0,-6.0,-.12);setz(laube('#d9a441','#3f6a8a'),-3.1,0,-6.4,.14);
  setz(lichterkette(-3.6,3.6,2.75,-1.9,20),0,0,0);setz(schneemann(),-3.0,0,-1.5,.35);
  const ti=setz(tisch(2.3,1.0),0,0,-.55),tl=setz(teller(),0,.86,-.6);
  const spur={};
  spur.krumel=setz(kruemel(22,.17),-.55,.862,-.42);spur.faden=setz(faden(),.13,.865,-.32,.3);spur.glitzer=setz(glitzer(),.68,.862,-.5);
  spur.stiefel=gruppe();for(let i=0;i<4;i++){const a=abdruck(.86);a.position.set(1.15+i*.33,.012,.62+(i%2?-.17:.17)-i*.05);a.rotation.z=-1.25;spur.stiefel.add(a)}sz.add(spur.stiefel);
  spur.zettel=zettel(.46);spur.zettel.rotation.set(-PI/2+.25,0,.25);spur.zettel.position.set(-1.35,.085,.62);sz.add(spur.zettel);
  /* 4 Bleche mit je 6 Plätzchen, zum Mitzählen */
  const bl=new T.Group();for(let i=0;i<4;i++){const b=schmelze(blech());b.position.set((i%2-.5)*1.02,(i<2?.37:-.37),0);b.rotation.x=1.12;b.userData.y=b.position.y;bl.add(b)}bl.position.set(0,1.2,1.75);bl.visible=false;sz.add(bl);
  /* Detektivbüro bei x=-14 */
  setz(laube('#c4553f','#2f5d4a','Detektivbüro','lupe'),-14.6,0,-3.0,.06);setz(lichterkette(-17.6,-10.8,2.7,-1.5,18),0,0,0);setz(schneemann(),-17.1,0,-1.0,.5);
  const brett=gruppe(kiste(2.1,1.5,.07,mat('#8a5a3c',.8),0,1.45,0),kiste(1.95,1.35,.02,mat('#d6a86c',.98),0,1.45,.035,.005),kiste(.08,2.2,.08,mat('#6d452e',.85),-.85,1.05,-.07),kiste(.08,2.2,.08,mat('#6d452e',.85),.85,1.05,-.07));
  const bz=zettel(1.35);bz.position.set(0,1.45,.075);const nadel=kugel(.045,mat('#e23a2e',.3),0,1.86,.11);brett.add(bz,nadel);setz(brett,-11.9,0,-1.5,-.12,false);
  const uh=uhr();uh.position.set(0,1.45,.09);uh.scale.setScalar(.76);uh.visible=false;brett.add(uh);
  /* Hängematte bei x=16 */
  setz(laube('#a8683f','#b23b2e',0,0,1),19.0,0,-3.3,-.15);setz(haengematte(),16,0,-.9);setz(fahne(),14.35,0,-1.9);setz(schneemann(),18.7,0,-1.0).scale.setScalar(1.14);const pk=setz(paeckchen(),19.7,0,.35,-.25);pk.visible=false;setz(lichterkette(12.6,20.6,2.8,-1.9,18),0,0,0);
  /* Marens Laube bei x=32 */
  setz(laube('#6d78b5','#4b3a63','Maren'),31.5,0,-2.9,.05);const tk=setz(tisch(.95,.55,.62),32.95,0,-.35),ra=setz(radio(),32.95,.62,-.35,-.2);setz(noten(),32.95,1.15,-.25);setz(lichterkette(28.4,35.2,2.75,-1.6,18),0,0,0);
  /* Basteltisch bei x=48 */
  setz(laube('#e0a3b8','#8a4a6a'),47.2,0,-4.6,.1);const bt=setz(tisch(2.0,.8,.58),48,0,.1);setz(lichterkette(44.6,51.4,2.6,-1.5,18),0,0,0);
  const sm=['#ffc83d','#ff7fb5','#6fd3ff'];for(let i=0;i<5;i++){const s=mesh(new T.ExtrudeGeometry(stern(.13,.058),{depth:.02,bevelEnabled:true,bevelSize:.008,bevelThickness:.008}),mat(sm[i%3],.2,{metalness:.35,emissive:sm[i%3],emissiveIntensity:.25}));s.rotation.x=-PI/2+.0;s.rotation.z=i;setz(gruppe(s),47.25+i*.37,.6,.12+(i%2)*.18-.05)}
  setz(glitzer(130,.8),48,.585,.1);
  for(let i=0;i<4;i++){const s=mesh(new T.ExtrudeGeometry(stern(.16,.07),{depth:.02,bevelEnabled:false}),mat(sm[i%3],.2,{metalness:.35,emissive:sm[i%3],emissiveIntensity:.35}));const h=gruppe(s,rohr(.005,.5,mat('#fff'),0,.4,0));setz(h,46.2+i*1.2,1.95-.12*(i%2),-1.5);ticks.push(t=>{h.rotation.y=Math.sin(t*1.3+i)*.8})}
  /* Kompost bei x=64 */
  setz(kompost(),64,0,-1.15,.0);setz(laube('#7fa06a','#6d452e'),67.6,0,-4.4,-.2);setz(lichterkette(60.6,67.4,2.8,-2.3,18),0,0,0);
  const tp=[];for(let i=0;i<3;i++)tp.push(setz(X.topf(),65.55+i*.36,.1,-.35+(i%2)*.25));
  /* Julfest bei x=80 */
  const ba=setz(weihnachtsbaum(),80,0,-2.0);setz(laube('#a8683f','#b23b2e','God Jul!',0,1),83.3,0,-5.2,-.25);setz(laube('#d9a441','#3f6a8a'),76.4,0,-5.2,.25);setz(lichterkette(76.2,83.8,2.95,-1.3,22),0,0,0);
  setz(tisch(1.7,.6,.62),80,0,1.25);const vt=setz(teller(),80,.62,1.25);vt.scale.setScalar(1.25);
  for(let i=0;i<15;i++){const k=keks(KEKSFORM[i%3]),e=i<9?0:i<14?1:2,a=i*(e?1.26:.7);k.position.set(80+Math.cos(a)*(e===2?0:e?.12:.24),.665+e*.045,1.25+Math.sin(a)*(e===2?0:e?.12:.24));k.rotation.y=i;sz.add(schmelze(k))}
  for(const s of[-1,1]){const m=mat('#b9743a',.85);for(let j=0;j<3;j++){const z=gruppe();for(let i=0;i<3;i++){const q=mesh(new T.TorusGeometry(.075-.024*i,.02,8,24),m);q.rotation.x=PI/2;q.position.y=.02+.008*i;z.add(q)}z.add(kugel(.02,m,0,.035,0));for(let i=0;i<6;i++)z.add(kugel(.008,mat('#fff',.5),Math.cos(i)*.06,.045,Math.sin(i)*.06));setz(z,80+s*(.52+.17*(j%2)),.625+(j>1?.05:0),1.1+.14*j)}
    setz(gruppe(rohr(.022,.2,mat('#fff8e8',.5),0,.1,0),kugel(.022,leucht('#ffcf5a'),0,.235,0,.8,1.6,.8)),80+s*.36,.62,1.42)}
  const NK=ruhig?0:110,km=new T.InstancedMesh(new T.PlaneGeometry(.05,.075),new T.MeshBasicMaterial({side:T.DoubleSide}),Math.max(1,NK)),kd=[];for(let i=0;i<NK;i++){kd.push([(zufall()-.5)*6,zufall()*4,(zufall()-.5)*3,zufall()*6,.5+zufall()]);km.setColorAt(i,new T.Color(['#ffc83d','#e23a2e','#6fd3ff','#9be37a','#ff8ac0'][i%5]))}km.frustumCulled=false;km.visible=false;sz.add(km);
  /* warmes Licht an jedem Schauplatz */
  const wl=new T.PointLight('#ffb765',9,8,1.6);sz.add(wl);

  /* ---------- Figuren ---------- */
  const F={};for(const k of Object.keys(X.AUSSEHEN)){F[k]=X.figur(k);sz.add(F[k].g)}
  const stelle=l=>{for(const k in F){F[k].g.visible=false;F[k].redet=false;F[k].nein=false;if(F[k].topf)F[k].topf.visible=false;if(F[k].hoerer)F[k].hoerer.visible=false;if(F[k].lupe)F[k].lupe.visible=false}
    for(const[k,x,z,ry=0,p='ruhe',y=0]of l){const f=F[k];f.g.visible=true;f.g.position.set(x,y,z);f.y0=y;f.g.rotation.y=ry;f.setPose(p);for(let i=0;i<30;i++)X.bewege(f,.05,true);if(f.lupe)f.lupe.visible=p==='lupe';if(f.topf)f.topf.visible=p==='halten';if(f.hoerer)f.hoerer.visible=p==='hoeren'}};

  /* ---------- Maditas Hände: Man spielt aus ihrer Sicht ---------- */
  const hs=new T.Scene(),hc=new T.PerspectiveCamera(42,1.6,.05,10);hs.environment=env;hs.environmentIntensity=.4;hs.add(new T.HemisphereLight('#dbe6ff','#b9a89a',1.4));{const l=new T.DirectionalLight('#fff0da',2.3);l.position.set(-2,3,3);hs.add(l)}
  const arm=(s,mitLupe)=>{
    const a=X.AUSSEHEN.madita,haut=mat(a.skin,.6),rot=mat(a.shirt,.85),g=new T.Group(),finger=(x,y,z,l,rx=0,rz=0)=>{const f=mesh(new T.CapsuleGeometry(.0165,l,6,12),haut,x,y,z);f.rotation.set(rx,0,rz);g.add(f)};
    g.add(mesh(new T.CapsuleGeometry(.082,.5,8,22),rot,0,-.4,0));const b=mesh(new T.TorusGeometry(.066,.022,10,28),rot,0,-.075,0);b.rotation.x=PI/2;g.add(b,kugel(.058,haut,0,-.01,0,.95,1.05,.72));
    if(mitLupe){
      for(let i=0;i<4;i++)finger(-s*.012,-.036+.026*i,.05,.052,0,PI/2);finger(s*.045,.03,.035,.035,-.3,s*.5);
      const r=mesh(new T.TorusGeometry(.105,.0135,14,48),mat('#3a2a20',.35),0,.225,.0),gl=mesh(new T.CircleGeometry(.1,40),new T.MeshStandardMaterial({color:'#dff1ff',transparent:true,opacity:.13,roughness:.05}),0,.225,0),bl=mesh(new T.TorusGeometry(.08,.0045,6,20,.9),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.75}),0,.225,.004);bl.rotation.z=1.7;
      g.add(r,gl,bl,mesh(new T.CapsuleGeometry(.0165,.15,6,14),mat('#8a5a3c',.5),0,.03,.012));
    }else{for(let i=0;i<4;i++)finger(-.039+.026*i,.075-.006*Math.abs(i-1.4),0,.05,0,(1.5-i)*.09);finger(-s*.062,.02,.01,.035,0,s*.75)}
    const h=new T.Group();h.add(g);h.userData={x:s*.6,y:-2,z:0,k:1};hs.add(h);return h};
  /* Knallerbsen: Wurf, Funken und Rauch */
  const NP=1000,pp=new Float32Array(NP*3).fill(-99),pc=new Float32Array(NP*3),pv=Array.from({length:NP},()=>({v:V(0,0,0),l:0,g:0})),pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('color',new T.BufferAttribute(pc,3));let pi=0;
  const pu=new T.Points(pg,new T.PointsMaterial({size:.15,vertexColors:true,transparent:true,depthWrite:false,fog:false,map:fl.material.map}));pu.frustumCulled=false;sz.add(pu);
  const spritz=(o,n,farben,tempo,schwere,leben,hoch=.6)=>{for(let i=0;i<n;i++){const k=pi++%NP,a=zufall()*2*PI,e=hoch===0?Math.acos(2*zufall()-1)-PI/2:zufall()*1.3+.1,s=tempo*(.45+zufall()*.55),c=new T.Color(farben[i%farben.length]);pp.set([o.x,o.y,o.z],k*3);pc.set([c.r,c.g,c.b],k*3);pv[k].v.set(Math.cos(a)*Math.cos(e)*s,Math.sin(e)*s,Math.sin(a)*Math.cos(e)*s);pv[k].l=leben*(.6+zufall()*.4);pv[k].g=schwere}pg.attributes.color.needsUpdate=true};
  const funken=dt=>{for(let i=0;i<NP;i++){const p=pv[i];if(p.l<=0)continue;p.l-=dt;if(p.l<=0){pp[i*3+1]=-99;continue}p.v.y-=p.g*dt;p.v.multiplyScalar(1-dt*1.2);pp[i*3]+=p.v.x*dt;pp[i*3+1]=Math.max(.01,pp[i*3+1]+p.v.y*dt);pp[i*3+2]+=p.v.z*dt}pg.attributes.position.needsUpdate=true};
  const blitz=new T.PointLight('#ffd27a',0,4,1.8);sz.add(blitz);
  const rauch=Array.from({length:5},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:fl.material.map,color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));s.visible=false;sz.add(s);return s});let ri=0;
  const erbsen=Array.from({length:8},()=>{const e=schmelze(erbse());e.scale.setScalar(2.1);e.visible=false;sz.add(e);return e});let ei=0;
  const sternBild=tafel(256,256,(c,w)=>{const st=(r,f)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<22;i++){const q=i%2?r*.58:r*(i%4?1:.86),a=i*PI/11;c.lineTo(w/2+Math.cos(a)*q,w/2+Math.sin(a)*q)}c.fill()};c.clearRect(0,0,w,w);st(124,'#e8481c');st(104,'#ffb52e');st(66,'#fff6cf')});
  const zacken=Array.from({length:5},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:sternBild,transparent:true,depthWrite:false,fog:false,toneMapped:false}));s.visible=false;sz.add(s);return s});let si=0;
  function knallen(o){const k=zacken[si++%zacken.length],dreh=zufall()*3;k.visible=true;k.position.set(o.x,.24,o.z+.05);lauf(.38,u=>{k.scale.setScalar(.2+.62*Math.min(1,u*3.2));k.material.rotation=dreh+u*.35;k.material.opacity=u<.55?1:1-(u-.55)/.45},()=>k.visible=false);
    spritz(o,40,['#ff8a1f','#ffb52e','#e8481c','#ffd84a'],2.8,5,.65);spritz(o,16,['#ffffff','#e6eeff'],1.5,4.5,.6);lauf(.22,u=>blitz.intensity=7*(1-u));blitz.position.set(o.x,.35,o.z+.1);
    const s=rauch[ri++%rauch.length];s.visible=true;lauf(1.1,u=>{s.position.set(o.x,.15+u*.5,o.z);s.scale.setScalar(.25+u*.75);s.material.opacity=.55*(1-u)},()=>s.visible=false)}
  const FELD={versteck:[18.1,20.2,-.2,1.2],fest:[78.6,81.4,2.0,3.2]};let feld='fest';

  const HL=arm(1,true),HR=arm(1,false),HO=arm(-1,false);const tu=schmelze(tuete());tu.position.set(0,.13,.055);tu.scale.setScalar(1.15);tu.rotation.z=-.05;HO.children[0].add(tu);const he=schmelze(erbse());he.scale.setScalar(1.5);he.position.set(-.02,.11,.05);HR.children[0].add(he);
  /* Lage im Bild: x und y von -1 bis 1, Drehung, Größe */
  const WEG=[.7,-2.4,.3,1],HAND={normal:[[.8,-1.0,.3,.82],WEG,WEG],mitte:[[.2,-.98,.22,.85],WEG,WEG],lupe:[[.0,-.98,.0,1.95],WEG,WEG],winken:[WEG,[.68,-.62,.12,.95],WEG],jubel:[WEG,[.74,-.6,-.12,.88],[-.74,-.6,.12,.88]],werfen:[WEG,[.74,-.84,.1,.8],[-.7,-1.12,.06,.74]],aus:[WEG,WEG,WEG]};
  let hand='normal';
  function haende(dt,geht){
    tu.visible=he.visible=hand==='werfen';hc.aspect=cam.aspect;hc.updateProjectionMatrix();const H=Math.tan(21*PI/180),B=H*hc.aspect,q=1-Math.exp(-dt*6);
    [HL,HR,HO].forEach((h,i)=>{const z=HAND[hand][i],u=h.userData;u.x+=(z[0]-u.x)*q;u.y+=(z[1]-u.y)*q;u.z+=(z[2]-u.z)*q;u.k+=(z[3]-u.k)*q;
      const r=ruhig?0:1,wi=(hand==='winken'||hand==='jubel')&&i?r:0;
      h.position.set(u.x*B+r*.006*Math.sin(zeit*1.3+i),u.y*H+r*(.006*Math.sin(zeit*1.9+i)+Math.min(1,geht)*.02*Math.abs(Math.sin(zeit*7)))+wi*(hand==='jubel'?.05*Math.abs(Math.sin(zeit*6)):0),-1);
      h.rotation.z=u.z+wi*.22*Math.sin(zeit*8+i);h.scale.setScalar(u.k);h.visible=u.y>-2.2});
  }

  /* ---------- Kamera ---------- */
  let ziel={at:V(0,1,0),w:4,h:2.4,yaw:0,pitch:.1};const ist={at:V(0,1,0),d:8,yaw:0,pitch:.1,ich:0};/* Maditas Augenhöhe */const AUGE=1.2;let zeit=0,hart=true;
  const abstand=s=>{const v=Math.tan(cam.fov*PI/360);return Math.max(s.h/2/v,s.w/2/(v*cam.aspect))};
  const schau=(at,w,h,yaw=0,pitch=.1,schnitt=false)=>{ziel={at:V(...at),w,h,yaw,pitch};if(schnitt||ruhig)hart=true};
  const ANSICHT={
    start:[[-13.75,1.12,-.6],4.6,2.75,.0,.07],
    alarm:[[0,.98,0],3.4,2.5,0,.1],bleche:[[0,1.42,1.75],2.5,2.05,0,.1],
    tatort:[[0,.84,-.05],3.6,2.15,0,.42],
    krumel:[[-.55,.87,-.42],.62,.46,.1,.75],faden:[[.13,.88,-.32],.46,.36,0,.8],glitzer:[[.68,.87,-.5],.75,.55,-.1,.75],stiefel:[[1.3,0,.66],.95,.75,0,1.0],zettel:[[-1.35,.09,.62],.62,.45,0,1.1],
    brett:[[-11.9,1.25,-1.2],3.0,2.15,-.06,.03],uhr:[[-11.9,1.42,-1.4],1.75,1.45,-.1,.0],buero:[[-11.85,1.1,-.7],3.7,2.4,-.05,.05],
    versteck:[[18.8,1.02,-.4],4.2,2.6,0,.07],geschenk:[[19.7,.2,.35],1.25,.95,.0,.3],reihe:[[0,1.18,1.4],4.75,2.7,0,.07],
    frank:[[16,1.0,0],3.5,2.3,0,.09],matte:[[16,.95,-.85],2.6,1.5,.25,.3],sohle:[[15.05,.6,.75],1.25,1.0,.0,.03],
    maren:[[32.2,1.0,0],2.9,2.1,.1,.07],christiane:[[48,.88,0],3.2,2.0,0,.16],henk:[[64.3,1.05,-.2],3.9,2.4,0,.09],nils:[[64.3,1.2,-.2],3.7,2.65,0,.05],schuhe:[[64.86,.16,.45],1.0,.7,-.35,.3],
    fest:[[80,1.05,.2],5.6,2.9,0,.1],frankfest:[[80,.95,.9],2.9,2.0,0,.12]
  };
  const ICH=new Set('versteck start alarm buero brett reihe frank maren christiane henk nils fest frankfest'.split(' ')),NAH=new Set('krumel faden glitzer stiefel zettel'.split(' '));
  const zeig=(n,schnitt)=>{schau(...ANSICHT[n],schnitt);ziel.ich=ICH.has(n)?1:0;hand=NAH.has(n)?'lupe':n==='tatort'?'mitte':ICH.has(n)&&n!=='brett'?'normal':'aus'};

  /* ---------- Bewegungs-Abläufe ---------- */
  const laeufe=new Set(),lauf=(dauer,fn,ende)=>{const l={t:0,dauer,fn,ende};laeufe.add(l);return l};

  let schaerfe=2,langsam=0,gezaehlt=0;
  function messen(){const b=canvas.parentElement.getBoundingClientRect(),w=Math.max(1,b.width),h=Math.max(1,b.height);R.setPixelRatio(Math.min(devicePixelRatio||1,schaerfe));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  let letzt=0;
  function schritt(ms){
    /* Ruckelt es, wird das Bild etwas gröber gerechnet */
    if(letzt&&ms-letzt<400&&schaerfe>1){gezaehlt++;if(ms-letzt>34)langsam++;if(gezaehlt>=60){if(langsam>36){schaerfe=schaerfe>1.5?1.5:1;messen()}gezaehlt=langsam=0}}
    const dt=Math.min(.05,(ms-letzt)/1000||.016);letzt=ms;zeit+=dt;
    const q=hart?1:1-Math.exp(-dt*3.2);hart=false;
    ist.at.lerp(ziel.at,q);const d=abstand(ziel);ist.d+=(d-ist.d)*q;ist.yaw+=(ziel.yaw-ist.yaw)*q;ist.pitch+=(ziel.pitch-ist.pitch)*q;
    const y=ist.yaw+(ruhig?0:.035*Math.sin(zeit*.35)),p=ist.pitch;
    const geht=ist.at.distanceTo(ziel.at)+Math.abs(d-ist.d);ist.ich+=((ziel.ich||0)-ist.ich)*q;
    cam.position.set(ist.at.x+Math.sin(y)*Math.cos(p)*ist.d,Math.max(.12,ist.at.y+Math.sin(p)*ist.d),ist.at.z+Math.cos(y)*Math.cos(p)*ist.d);cam.position.y+=(AUGE-cam.position.y)*ist.ich+(ruhig?0:ist.ich*Math.min(1,geht)*.03*Math.sin(zeit*9));cam.lookAt(ist.at);haende(dt,geht);
    const nah=Math.max(0,ist.d-7);sz.fog.near=11+nah;sz.fog.far=34+nah;
    so.position.set(ist.at.x-3.4,7,ist.at.z+6);so.target.position.set(ist.at.x,.5,ist.at.z);rl.position.set(ist.at.x+4,4,ist.at.z-5);rl.target.position.copy(so.target.position);wl.position.set(ist.at.x+1.2,2.5,-1.2);
    mond.position.set(ist.at.x+9,13.5,-40);
    for(const k in F)if(F[k].g.visible)X.bewege(F[k],dt,ruhig);
    ticks.forEach(f=>f(ruhig?0:zeit));
    if(NF){for(let i=0;i<NF;i++){fp[i*3+1]-=dt*(.35+.2*(i%3));fp[i*3]+=dt*.12*Math.sin(zeit+i);if(fp[i*3+1]<0)fp[i*3+1]=6}fg.attributes.position.needsUpdate=true;fl.position.set(ist.at.x,0,ist.at.z)}
    if(km.visible&&NK){const o=new T.Object3D();kd.forEach((k,i)=>{const yy=4-((zeit*k[4]*.8+k[1])%4);o.position.set(80+k[0]+.2*Math.sin(zeit+k[3]),yy,.6+k[2]);o.rotation.set(zeit*2+k[3],zeit*3*k[4],k[3]);o.updateMatrix();km.setMatrixAt(i,o.matrix)});km.instanceMatrix.needsUpdate=true}
    funken(dt);
    for(const l of[...laeufe]){l.t+=dt;const u=Math.min(1,l.t/l.dauer);l.fn(u);if(u>=1){laeufe.delete(l);l.ende?.()}}
    R.render(sz,cam);R.autoClear=false;R.clearDepth();R.render(hs,hc);R.autoClear=true;X.nachBild?.();
  }

  /* ---------- Kleine Bilder ---------- */
  const bilder={};
  function knips(name,ob,at,h,o={}){
    const s=new T.Scene();s.environment=env;s.environmentIntensity=.5;s.background=new T.Color(o.bg||'#cfe3f5');const a=new T.DirectionalLight('#fff3e0',2.4);a.position.set(-2,3,4);s.add(new T.HemisphereLight('#fff','#b9a89a',1.5),a);
    const alt=ob.parent,v=ob.visible,pp=ob.position.clone(),rr=ob.rotation.clone();ob.position.set(0,0,0);ob.rotation.set(o.rx||0,o.ry||0,0);ob.visible=true;s.add(ob);
    const c=new T.PerspectiveCamera(26,1,.01,30),d=h/2/Math.tan(13*PI/180);c.position.set(at[0]+d*Math.sin(o.yaw||0)*Math.cos(o.pitch||0),at[1]+d*Math.sin(o.pitch||0),at[2]+d*Math.cos(o.yaw||0)*Math.cos(o.pitch||0));c.lookAt(...at);
    R.shadowMap.enabled=false;R.render(s,c);bilder[name]=canvas.toDataURL('image/jpeg',.9);R.shadowMap.enabled=true;
    ob.position.copy(pp);ob.rotation.copy(rr);ob.visible=v;if(alt)alt.add(ob);else s.remove(ob);
  }
  R.setPixelRatio(1);R.setSize(220,220,false);
  const HG={madita:'#ffe3a1',linus:'#bfe6cf',regina:'#f7cfc9',frank:'#c6dcf6',henk:'#f8dcae',maren:'#d3d2ee',christiane:'#fbd0e2',nils:'#cfe0e6'};
  for(const k in HG){const f=F[k],o=f.o;f.setPose('ruhe');for(let i=0;i<20;i++)X.bewege(f,.05,true);f.lider.forEach(l=>l.visible=false);if(f.lupe)f.lupe.visible=false;const y=o.bein+o.rumpf+.05+.2;knips(k,f.g,[0,y,0],o.st==='lang'?.98:.86,{bg:HG[k],yaw:-.18,pitch:.03})}
  knips('krumel',kruemel(20,.13),[0,.01,0],.34,{pitch:.8,bg:'#a56b43'});knips('faden',faden(),[0,.02,0],.32,{pitch:.95,bg:'#d9b48c'});knips('muetzeGrau',X.kappen.schieber(),[0,.03,.05],.84,{yaw:-.5,pitch:.25,bg:'#f0d2b8'});knips('muetzeGruen',X.kappen.base(),[0,.12,.07],.86,{yaw:-.5,pitch:.2,bg:'#f0d2b8'});knips('muetzeRot',X.kappen.bommel(),[0,.18,0],.92,{yaw:-.4,pitch:.15,bg:'#f0d2b8'});
  knips('glitzer',glitzer(110,.22),[0,0,0],.4,{pitch:.95,bg:'#6d4a8a'});{const g=gruppe(abdruck(1));knips('stiefel',g,[0,0,0],.62,{pitch:1.45,bg:'#eef4ff'})}knips('zettel',gruppe(zettel(.5)),[0,0,0],.56,{bg:'#8a5a3c'});knips('matte',haengematte(),[0,.85,0],3.3,{pitch:.18,yaw:.35,bg:'#5a78b5'});
  knips('erbsen',tuete(),[0,.02,0],.36,{yaw:.25,pitch:.1,bg:'#ffe3a1'});
  knips('keks',(()=>{const g=gruppe();KEKSFORM.forEach((k,i)=>{const q=keks(k);q.position.set((i-1)*.15,.02*i,(i%2)*.1);g.add(q)});return g})(),[0,.02,.03],.48,{pitch:.95,bg:'#fff3d6'});
  {const g=gruppe();const b=F.frank;b.setPose('sohle');for(let i=0;i<40;i++)X.bewege(b,.05,true);knips('sohle',b.g,[-.14,.6,.6],.62,{bg:'#c6dcf6'})}
  knips('turnschuhe',F.nils.g,[0,.1,.05],.5,{yaw:-.6,pitch:.35,bg:'#cfe0e6'});knips('radio',ra,[0,.24,0],.95,{yaw:.3,pitch:.12,bg:'#d3d2ee'});{const u=uhr();u.userData.stell(885);knips('uhr',u,[0,0,0],1.95,{bg:'#fff3d6'})}
  messen();

  addEventListener('resize',messen);if(self.ResizeObserver)new ResizeObserver(messen).observe(canvas.parentElement);
  const lauft=ms=>{schritt(ms);requestAnimationFrame(lauft)};requestAnimationFrame(lauft);

  return{F,stelle,zeig,schau,lauf,bilder,
    projiziere:n=>{const v=spur[n].position.clone();if(n==='stiefel')v.set(1.5,.02,.6);v.project(cam);return[(v.x+1)/2*100,(1-v.y)/2*100]},
    bleche(an){const neu=an&&!bl.visible;bl.visible=an;if(neu)lauf(.9,u=>bl.children.forEach((b,i)=>{const q=Math.max(0,Math.min(1,u*2.2-i*.35));b.scale.setScalar(.001+q*(1+.25*Math.sin(q*PI)))}))},
    blecheHuepfen(){lauf(1.8,u=>bl.children.forEach((b,i)=>{const q=Math.max(0,Math.min(1,u*2.5-i*.45));b.position.y=b.userData.y+.12*Math.sin(q*PI)}))},
    brett(m){bz.visible=nadel.visible=m==='zettel';uh.visible=m==='uhr'},
    uhr(a,b,dauer=2.4){if(b===undefined||a===b)return uh.userData.stell(a);lauf(dauer,u=>uh.userData.stell(a+(b-a)*u,a))},
    konfetti(an){km.visible=an&&NK>0},
    hand(n){hand=n},
    paeckchen(an,glitzern){pk.visible=an;if(an&&glitzern)for(let i=0;i<5;i++)lauf(.35*(i+1),()=>{},()=>spritz(V(19.7,.3,.35),22,['#ffc83d','#fff3b0','#ffffff'],.8,.35,1.6))},
    wurffeld(n){feld=n},
    /* Wurf zum angetippten Punkt; gelandet wird immer vor den Leuten im Schnee */
    wirf(nx,ny,treffer){
      const[x0,x1,z0,z1]=FELD[feld],p=V(nx,ny,.5).unproject(cam).sub(cam.position).normalize(),t=p.y<-.02?-cam.position.y/p.y:1e3,o=V(cam.position.x+p.x*t,.02,cam.position.z+p.z*t);
      if(t>=1e3)o.x=cam.position.x+nx*2;o.x=Math.max(x0,Math.min(x1,o.x+(zufall()-.5)*.1));o.z=Math.max(z0,Math.min(z1,o.z));
      const v=cam.position.clone().add(V(.35,-.35,-.9)),e=erbsen[ei++%erbsen.length];e.visible=true;HR.userData.y+=.55;HR.userData.z+=.35;
      lauf(.42,u=>{e.position.lerpVectors(v,o,u);e.position.y+=Math.sin(u*PI)*.55;e.rotation.set(u*14,0,u*9)},()=>{e.visible=false;knallen(o);treffer()});
    },
    /* Frank hinter dem Schneemann */
    erschrecken(n){const f=F.frank,s=n%2?1:-1,x0=f.g.position.x;lauf(1,u=>{f.y0=.34*Math.sin(PI*Math.min(1,u*2.4));f.g.position.x=x0+(18.7+s*.42-x0)*u})},
    heraus(){const f=F.frank,a=f.g.position.clone();f.setPose('achsel');lauf(1.3,u=>{const q=u*u*(3-2*u);f.g.position.x=a.x+(19.75-a.x)*q;f.g.position.z=a.z+(-.45-a.z)*q;f.y0=.1*Math.abs(Math.sin(u*PI*3))})},
    feuerwerk(){const cs=[['#ffc83d','#fff3b0'],['#ff5a4a','#ffb0a8'],['#6fd3ff','#ffffff'],['#9be37a','#eaffdc'],['#ff8ac0','#ffe0ef']];for(let i=0;i<7;i++)lauf(.05+i*.42,()=>{},()=>spritz(V(77.9+((i*1.7)%4.2),2.9+(i%3)*.4,-2.5),110,cs[i%5],2.6,1.0,1.9,0))},
    messen,info:()=>R.info.render};
};
}
