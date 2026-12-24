/* Die Figuren: jede Person wird aus einfachen 3D-Formen gebaut und kann sprechen, blinzeln und Posen einnehmen. */
{
const T=THREE,PI=Math.PI;
const mats={};
const mat=(c,r=.7,x)=>{const k=c+'|'+r+'|'+(x?JSON.stringify(x):'');return mats[k]??=new T.MeshStandardMaterial({color:c,roughness:r,...x})};
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
const kugel=(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const n=r<.03?10:r<.09?16:24,o=mesh(new T.SphereGeometry(r,n,Math.round(n*.75)),m,x,y,z);o.scale.set(sx,sy,sz);return o};

/* Unbewegte Teile mit gleichem Material zu einem Netz zusammenfassen: viel weniger Arbeit fürs Handy */
function schmelze(wurzel,tabu=new Set()){
  const eimer=new Map(),weg=[];
  const geh=(o,M)=>{for(const c of o.children){
    if(tabu.has(c)||c.isInstancedMesh||c.isPoints||!c.visible||c.userData.tick)continue;
    c.updateMatrix();const m=M.clone().multiply(c.matrix);
    if(c.isMesh&&!Array.isArray(c.material)){
      const g=c.geometry.clone().applyMatrix4(m),uv=!!c.material.map;
      for(const n of Object.keys(g.attributes))if(n!=='position'&&n!=='normal'&&!(uv&&n==='uv'))g.deleteAttribute(n);
      if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);g.clearGroups();
      const k=c.material.uuid+c.castShadow;if(!eimer.has(k))eimer.set(k,{mat:c.material,wirft:c.castShadow,gs:[]});eimer.get(k).gs.push(g);weg.push(c);
    }
    geh(c,m)}};
  geh(wurzel,new T.Matrix4());weg.forEach(c=>c.removeFromParent());
  for(const{mat,wirft,gs}of eimer.values()){const n=new T.Mesh(gs.length>1?T.mergeGeometries(gs):gs[0],mat);n.castShadow=wirft;n.receiveShadow=true;wurzel.add(n)}
  return wurzel;
}

/* Wer wie aussieht. Größen in Metern. */
const AUSSEHEN={
  madita:{skin:'#f6cfae',hair:'#eba75c',brow:'#c98645',eye:'#4f86a8',st:'offen',shirt:'#e23a2e',hose:'#3f5f94',schuh:'#7a4a2c',bein:.36,rumpf:.42,kopf:1.03,kind:1,schal:'#ffc83d',ex:'lupe'},
  linus:{skin:'#b07c57',hair:'#2a1b15',eye:'#432818',st:'kraus',shirt:'#2f8f4e',hose:'#3a527c',schuh:'#e9e6df',bein:.56,rumpf:.52,lippenfarbe:'#7f4034',ex:'kragen'},
  regina:{skin:'#f3cdae',hair:'#a6abb1',brow:'#8b9096',eye:'#5b7f5e',st:'dutt',shirt:'#c0392b',hose:'#6c4a52',schuh:'#5a3a34',bein:.5,rumpf:.52,ex:'schuerze',lippe:'#b5423f'},
  frank:{skin:'#f2c4a4',hair:'#8e959d',brow:'#8e959d',eye:'#4a7fb0',st:'glatze',brille:1,bart:{dick:.09,lang:.05},shirt:'#1e5fae',hose:'#5d6166',schuh:'#e8b21c',bein:.5,rumpf:.56,breit:1.3,ex:'schweden',stiefel:1},
  henk:{skin:'#f3cba8',hair:'#8a6038',eye:'#5a7a4a',st:'kurz',brille:'#6b4226',bart:{dick:.03,lang:0},shirt:'#d88a1e',hose:'#5b6b46',schuh:'#5a4030',bein:.55,rumpf:.54,ex:'topf'},
  maren:{skin:'#f1c7a6',hair:'#2c1d17',eye:'#5a3a22',st:'lang',shirt:'#3b3f68',hose:'#2d2f3c',schuh:'#8b2f3a',bein:.55,rumpf:.52,ex:'stern',lippe:'#b9504e'},
  christiane:{skin:'#f1c5a2',hair:'#7a4c2b',eye:'#5e7d8c',st:'bob',shirt:'#d4508a',hose:'#4a4668',schuh:'#7c3f63',bein:.5,rumpf:.54,breit:1.25,ex:'glitzer',lippe:'#b8455f'},
  nils:{skin:'#f3cba8',hair:'#2b1e18',eye:'#5a6a3a',st:'zopf',bart:{dick:.06,lang:.03},shirt:'#5a7d8c',hose:'#39465c',schuh:'#ffffff',bein:.86,rumpf:.7,breit:1.05,turnschuh:1},
  kind1:{skin:'#e3b088',hair:'#3a2418',eye:'#3a2413',st:'kurz',shirt:'#f0b429',hose:'#4a6a8a',schuh:'#b23b2e',bein:.28,rumpf:.36,kopf:.98,kind:1},
  kind2:{skin:'#f5cfb0',hair:'#e6c56a',eye:'#4f86a8',st:'bob',shirt:'#4fae9a',hose:'#7a5a94',schuh:'#5a4030',bein:.28,rumpf:.36,kopf:.98,kind:1}
};

/* Kopfform: Ellipsoid mit schmalerem Kinn. Alles im Gesicht sitzt genau auf dieser Fläche. */
function aufKopf(x,y,z,f=1){
  let k=1;if(y<0)k=1-.12*y*y;
  const v=new T.Vector3(x*.268*k,y*.292,z*.262*(y<0?1-.06*y*y:1));
  return v.multiplyScalar(f);
}
const punkt=(az,el,f=1)=>aufKopf(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el),f);
function kopfGeo(){
  const g=new T.SphereGeometry(1,40,32),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const v=aufKopf(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,v.x,v.y,v.z)}
  g.computeVertexNormals();return g;
}
/* Haarsträhne: Röhre, die auf dem Kopf liegt und spitz zuläuft */
function straehne(pts,r0,r1=.004,flach=.55){
  const c=new T.CatmullRomCurve3(pts.map(p=>punkt(p[0],p[1],p[2]??1.07))),n=14,m=8,pos=[],idx=[];
  for(let i=0;i<=n;i++){
    const t=i/n,o=c.getPoint(t),d=c.getTangent(t),out=o.clone().normalize(),side=new T.Vector3().crossVectors(d,out).normalize(),up=new T.Vector3().crossVectors(side,d).normalize();
    const r=(r0*Math.sin(PI*(.22+.78*t))+r1)*(t>.98?.35:1);
    for(let j=0;j<m;j++){const a=j/m*2*PI,q=o.clone().addScaledVector(side,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r*flach);pos.push(q.x,q.y,q.z)}
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;idx.push(a,b,a+m,b,b+m,a+m)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
/* Haarkappe mit feinen Rillen */
function kappe(theta=1.75,tilt=-.7,f=1.09){
  const g=new T.SphereGeometry(1,72,26,0,2*PI,0,theta),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ph=Math.atan2(x,z),e=Math.hypot(x,z),k=f+.012*Math.sin(ph*17)*e;
    p.setXYZ(i,x*.268*k,y*.29*k,z*.266*k);
  }
  g.rotateX(tilt);g.computeVertexNormals();g.deleteAttribute('uv');return g;
}
/* Offene Haare: Vorhang um den Hinterkopf, vorne frei fürs Gesicht */
function vorhang({len,auf=1.05,weit=.05,oben=.12,wellen=.008}){
  const n=90,m=16,pos=[],idx=[];
  for(let lage=0;lage<2;lage++)for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const v=j/m,u=i/n,ph=auf+(2*PI-2*auf)*u,rand=Math.sin(PI*u);
    const y=oben-v*(len+.035*Math.sin(ph*7)*v+.03*rand*v);
    let r=.287+weit*Math.sin(v*PI*.6)-.03*v*v+wellen*Math.sin(ph*20+v*4)+.006*Math.sin(v*9+ph*3);
    if(lage)r-=.045*Math.pow(rand,.35)*(v<.98?1:.3);
    pos.push(Math.sin(ph)*r,y,Math.cos(ph)*r*.97);
  }
  const w=n+1,o=w*(m+1);
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;idx.push(a,c,b,b,c,d);idx.push(o+a,o+b,o+c,o+b,o+d,o+c)}
  for(let i=0;i<n;i++){const a=m*w+i;idx.push(a,o+a,a+1,a+1,o+a,o+a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function haare(o){
  const G=[],st=o.st;
  const s=(...a)=>G.push(straehne(...a));
  if(st==='kurz'){
    G.push(kappe(1.62,-.62,1.07));
    for(let i=0;i<9;i++){const a=-.8+i*.2;s([[a*.7+.12,1.15,1.05],[a+.06,.85,1.12],[a,.52+.04*Math.sin(i*2),1.07]],.042,.006,.6)}
    for(const e of[-1,1])s([[e*1.25,.65,1.06],[e*1.32,.25,1.07],[e*1.34,-.06,1.03]],.03,.006,.45);
  }
  if(st==='zopf'){ // lange Haare, nach hinten gekämmt, Zopf über der Schulter
    G.push(kappe(1.62,-.78,1.06));
    for(let i=0;i<13;i++){const a=-1.14+i*.19,b=Math.abs(a);s([[a,.74-.16*b*b,.97],[a*1.03,.9-.13*b*b,1.09],[a*1.12,1.12-.2*b*b,1.13],[a*1.4,1.3-.3*b,1.08]],.052,.03,.55)}
    for(const e of[-1,1])for(let i=0;i<6;i++){const v=i<3?1.2+i*.09:1.78+(i-3)*.06;s([[e*v,.5-i*.12,.97],[e*(v+.3),.44-i*.12,1.08],[e*2.4,.24-i*.08,1.11],[e*2.85,.03-i*.04,1.11],[e*3.3,-.04-i*.01,1.08]],.052,.03,.45)}
    for(let k=0;k<7;k++){const a=k/6*2*PI,d=k<6?.032:0,dx=Math.cos(a)*d,dy=Math.sin(a)*d,n=1.15+.1*Math.sin(k*2.4);
      const c=new T.CatmullRomCurve3([[0,0,-.29,.5],[.11,-.05,-.35,1],[.25,-.18,-.24,1.2],[.31,-.3,-.03,1.25],[.28,-.43,.15,1.15],[.24,-.62*n+.09,.21,.5]].map(([x,y,z,f])=>new T.Vector3(x+dx*f,y+dy*f,z+dx*f*.5)));
      const t=new T.TubeGeometry(c,34,.036,9),p=t.attributes.position;for(let i=0;i<p.count;i++){const u=Math.floor(i/10)/34,m=c.getPointAt(u),f=u<.1?.75+u*2.5:u>.6?1-.85*Math.pow((u-.6)/.4,1.6):1;p.setXYZ(i,m.x+(p.getX(i)-m.x)*f,m.y+(p.getY(i)-m.y)*f,m.z+(p.getZ(i)-m.z)*f)}t.computeVertexNormals();G.push(t)}
  }
  if(st==='kraus'){ // viele kleine Kringel
    G.push(kappe(1.6,-.72,1.07));
    const N=860;for(let i=0;i<N;i++){
      const y=1-2*(i+.5)/N,el=Math.asin(y),az=((i*2.39996)%(2*PI)+2*PI)%(2*PI)-PI,b=Math.abs(az);
      const rand=b<.95?.45-.04*Math.cos(az*3):b<1.35?.47-(b-.95)*1.28:b<1.75?-.04:-.04-(b-1.75)*.75;
      if(el<rand)continue;
      const t=new T.TorusGeometry(.0175+.004*Math.sin(i*1.7),.0088,5,9);t.rotateX(i*1.3);t.rotateY(i*2.1);
      const p=punkt(az,el,1.105+.035*Math.max(0,y)+.012*Math.sin(i*4.7));t.translate(p.x,p.y,p.z);t.deleteAttribute('uv');G.push(t);
    }
  }
  if(st==='offen'){
    G.push(kappe(1.8,-.72,1.1),vorhang({len:.52,auf:.98,weit:.065}));
    /* Seitenscheitel, weich zur Seite gekämmt */
    for(let i=0;i<6;i++){const d=i*.11;s([[.34-d*.3,1.2-d*.2,1.09],[-.1-d*.8,.92-d*.3,1.13],[-.62-d*.6,.55-d*.5,1.12],[-1.02-d*.18,.05-d*.3,1.12],[-1.12-d*.1,-.5,1.18]],.05,.01,.5)}
    for(let i=0;i<4;i++){const d=i*.13;s([[.4+d*.2,1.2-d*.1,1.09],[.75+d*.4,.8-d*.2,1.13],[1.02+d*.2,.25-d*.2,1.13],[1.1+d*.1,-.48,1.18]],.05,.01,.5)}
  }
  if(st==='lang'){
    G.push(kappe(1.8,-.72,1.1),vorhang({len:.74,auf:1.0,weit:.06}));
    for(const e of[-1,1])for(let i=0;i<5;i++){const d=i*.12;s([[e*.03,1.25-d*.2,1.09],[e*(.45+d*.6),.85-d*.3,1.13],[e*(.92+d*.35),.35-d*.3,1.13],[e*(1.1+d*.1),-.45,1.2]],.052,.01,.5)}
  }
  if(st==='bob'){
    G.push(kappe(1.8,-.72,1.1),vorhang({len:.36,auf:1.0,weit:.085}));
    for(let i=0;i<9;i++){const a=-.88+i*.22;s([[a*.5,1.2,1.09],[a*.85,.85,1.14],[a,.36+.05*Math.abs(a),1.1]],.055,.012,.5)}
    for(const e of[-1,1])s([[e*.85,.8,1.12],[e*1.08,.3,1.15],[e*1.12,-.4,1.2]],.06,.012,.5);
  }
  if(st==='dutt'){
    G.push(kappe(1.72,-.68,1.08));
    for(const e of[-1,1])for(let i=0;i<5;i++){const d=i*.14;s([[e*(.05+d),.52+d*.12-.1*d,1.06],[e*(.35+d),.95-d*.2,1.11],[e*(.8+d),1.15-d*.5,1.09]],.045,.02,.5)}
    /* Pony bis kurz über die Augenbrauen */
    for(let i=0;i<11;i++){const a=-.8+i*.16;s([[a*.4,1.22,1.1],[a*.75,.95,1.2],[a*.98,.6,1.2],[a*1.05,.26+.05*a*a+.025*Math.sin(i*2.3),1.15]],.066,.026,.5)}
    const b=new T.SphereGeometry(.105,28,20);b.scale(1,.85,1);b.translate(0,.36,-.06);b.deleteAttribute('uv');G.push(b);
    for(let i=0;i<3;i++){const t=new T.TorusGeometry(.075-.02*i,.026,10,26);t.rotateX(PI/2);t.translate(0,.33+.035*i,-.06);t.deleteAttribute('uv');G.push(t)}
  }
  const g=T.mergeGeometries(G.map(x=>{const y=x.index?x.toNonIndexed():x;y.deleteAttribute('uv');return y}));
  const h=mesh(g,new T.MeshStandardMaterial({color:o.hair,roughness:o.st==='kraus'?.85:.5,side:T.DoubleSide}));
  return h;
}

/* Bart: liegt als Fell auf Wangen und Kinn, Mund bleibt frei. dick = wie weit er absteht, lang = Spitze am Kinn */
function bart(o){
  const{dick,lang}=o.bart,G=[],n=84,m=20,pos=[],idx=[],mix=(a,b,t)=>a+(b-a)*t,weich=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},A=1.38;
  for(let i=0;i<=n;i++){
    const az=(i/n*2-1)*A,b=Math.abs(az),ob=b<.62?mix(-.7,-.44,weich((b-.2)/.24)):mix(-.44,.06,weich((b-.62)/(A-.62))),un=mix(-1.32,-.42,weich((b-.35)/(A-.35)));
    for(let j=0;j<=m;j++){
      const v=j/m,el=mix(ob,un,v),rand=Math.min(1,Math.min(v,(1-v)*1.3)*6)*Math.min(1,(A-b)*7),f=.985+(.02+dick)*Math.sqrt(rand)+rand*.012*Math.sin(az*34+Math.sin(v*5+az*3)*1.2);
      const p=punkt(az,el,f),k=lang*Math.exp(-az*az*5)*Math.sin(PI*Math.min(1,v*1.15))*rand;pos.push(p.x,p.y-k,p.z+k*.25);
    }
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+1,c=a+m+1,d=c+1;idx.push(a,b,c,b,d,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();G.push(g.toNonIndexed());
  /* Schnurrbart und Übergang neben dem Mund */
  for(const e of[-1,1])for(let i=0;i<3;i++)G.push(straehne([[e*.015,-.275-i*.03,1.04],[e*.16,-.29-i*.035,1.07],[e*(.33-i*.02),-.4-i*.03,1.05],[e*(.41-i*.02),-.62,1.03]],.018+dick*.09,.005,.6).toNonIndexed());
  G.forEach(x=>x.deleteAttribute('uv'));
  return mesh(T.mergeGeometries(G),new T.MeshStandardMaterial({color:o.hair,roughness:.75,side:T.DoubleSide}));
}
function gesicht(kopf,o){
  const f={augen:[],lider:[],brauen:[]};
  const an=(ob,az,el,fa=1)=>{const p=punkt(az,el,fa);ob.position.copy(p);const d=new T.Vector3(Math.sin(az)*.8,Math.sin(el)*.35,Math.cos(az));ob.lookAt(p.clone().add(d));kopf.add(ob);return ob};
  for(const s of[-1,1]){
    const a=new T.Group(),gr=o.kind?1.12:1;
    a.add(kugel(.046*gr,mat('#ffffff',.25),0,0,0,1,1.06,.5));
    const blick=new T.Group();
    blick.add(kugel(.034*gr,mat(o.eye,.3),0,.003,.0125,1,1.05,.42),kugel(.0205*gr,mat('#120d0c',.15),0,.003,.0205,1,1,.4),kugel(.009*gr,new T.MeshBasicMaterial({color:'#fff'}),.011,.016,.0275,1,1,.4));
    a.add(blick);
    const wim=mesh(new T.TorusGeometry(.0465*gr,.0062,8,20,PI*.8),mat(o.kind||o.lippe?'#3a231a':o.brow||o.hair,.6),0,.001,.012);wim.rotation.z=PI*.1;wim.scale.y=.98;a.add(wim);
    const lid=kugel(.053*gr,mat(o.skin,.6),0,0,.002,1,1.12,.56);lid.visible=false;a.add(lid);
    a.traverse(m=>{m.castShadow=false});
    an(a,s*.36,.03,.985);f.augen.push(blick);f.lider.push(lid);
    const br=mesh(new T.TorusGeometry(.055,.0095,8,16,PI*.55),mat(o.brow||o.hair,.8));br.geometry=br.geometry.clone();br.geometry.rotateZ(PI*.225);br.geometry.translate(0,-.05,0);br.scale.set(1.05,.7,.8);br.castShadow=false;
    an(br,s*.37,.335,1.02);br.userData.y=br.position.y;br.userData.s=s;f.brauen.push(br);
    const wa=kugel(.05,new T.MeshStandardMaterial({color:o.ex==='kragen'?'#c9624a':'#f08a7c',transparent:true,opacity:.42,roughness:1}),0,0,0,1,.75,.12);wa.castShadow=false;an(wa,s*.62,-.3,1.0);
    const ohr=kugel(.055,mat(o.skin,.6),s*.27,-.01,-.01,.5,1,.75);kopf.add(ohr);
  }
  an(kugel(.03,mat(o.skin,.55),0,0,0,1,.95,.95),0,-.13,1.03);
  const lach=mesh(new T.TorusGeometry(.066,.0085,8,24,PI*.62),mat(o.lippe||o.lippenfarbe||'#a8453c',.5));
  lach.geometry.rotateZ(PI*1.19);lach.geometry.translate(0,.045,0);lach.castShadow=false;an(lach,0,-.47,1.025);
  const mund=new T.Group(),loch=kugel(.05,mat('#5a1518',.5),0,0,0,1,1,.35);
  mund.add(loch,kugel(.03,mat('#e0635f',.5),0,-.024,.008,1,.55,.35),kugel(.032,mat('#ffffff',.3),0,.03,.008,1,.3,.3));
  mund.traverse(m=>m.castShadow=false);an(mund,0,-.47,1.005);mund.visible=false;
  Object.assign(f,{lach,mund});return f;
}

const sohleTex=(()=>{let t;return()=>t??=window.Spuernasen.sohle()})();
function schuh(o,s){
  const g=new T.Group();
  if(o.stiefel){
    g.add(mesh(new T.CylinderGeometry(.105,.1,.26,20),mat(o.schuh,.25),0,.17,0),mesh(new T.TorusGeometry(.105,.016,8,24),mat('#fff3c4',.4),0,.3,0));g.children[1].rotation.x=PI/2;
    g.add(kugel(.115,mat(o.schuh,.25),0,.07,.09,.92,.72,1.35));
    const so=mesh(new T.CapsuleGeometry(.1,.17,6,20),mat('#6b4a14',.8),0,.012,.06);so.rotation.x=PI/2;so.scale.set(1.05,1,.22);g.add(so);
    const d=mesh(new T.PlaneGeometry(.23,.42),new T.MeshStandardMaterial({map:sohleTex(),transparent:true,roughness:.9}),0,-.0125,.06);d.rotation.x=PI/2;d.castShadow=false;g.add(d);
  }else{
    g.add(kugel(.1,mat(o.schuh,.45),0,.055,.05,.88,.72,1.45));
    const so=mesh(new T.CapsuleGeometry(.082,.13,6,18),mat(o.turnschuh?'#e23a2e':'#3b2a22',.8),0,.012,.05);so.rotation.x=PI/2;so.scale.set(1.08,1,.2);g.add(so);
    if(o.turnschuh){for(let i=0;i<3;i++){const l=mesh(new T.CapsuleGeometry(.007,.07,4,8),mat('#2b6fd1'),0,.118-.014*i,.045+.042*i);l.rotation.z=PI/2;g.add(l)}
      for(const e of[-1,1]){const st=mesh(new T.CapsuleGeometry(.009,.07,4,8),mat('#2b6fd1'),e*.084,.06,.04);st.rotation.x=.6;g.add(st)}}
  }
  g.position.x=s*.005;return g;
}

/* Posen: Schulter vor/hoch, Schulter seitlich, Ellenbogen, Unterarm nach innen */
const POSEN={
  ruhe:{L:[0,.16,-.25,0],R:[0,.16,-.25,0]},
  winken:{L:[0,.16,-.25,0],R:[0,2.45,-.1,.35],wink:1},
  lupe:{L:[0,.2,-.3,0],R:[-1.15,.12,-.95,.1],kopf:[.02,-.12,0]},
  schreck:{L:[-1.0,.62,-2.0,.62],R:[-1.0,.62,-2.0,.62],sorge:1},
  denken:{L:[-.55,.1,-1.5,.75],R:[-.95,.12,-2.15,.45],kopf:[-.08,.15,.1]},
  zeigen:{L:[0,.2,-.3,0],R:[-1.35,.35,-.1,0]},
  jubel:{L:[0,2.6,-.15,.1],R:[0,2.6,-.15,.1],hops:1,froh:1},
  achsel:{L:[-.35,.45,-1.25,-.55],R:[-.35,.45,-1.25,-.55],kopf:[0,0,.12]},
  halten:{L:[-.75,.05,-.95,.3],R:[-.75,.05,-.95,.3]},
  reden:{L:[-.3,.25,-1.1,.1],R:[-.45,.3,-1.25,-.05]},
  sohle:{L:[0,.8,-.3,0],R:[0,.8,-.3,0],bein:-1.45},
  hoeren:{L:[-.55,.95,-2.1,.5],R:[-.55,.95,-2.1,.5],wiegen:1},
  huefte:{L:[.25,.85,-.4,1.5],R:[.25,.85,-.4,1.5]}
};

function figur(k){
  const o=AUSSEHEN[k],w=o.breit||1,tz=o.rumpf/.52,g=new T.Group(),f={k,o,g,pose:POSEN.ruhe,redet:false,t:Math.random()*9,j:{}};
  const J=f.j,hose=mat(o.hose,.85),stoff=mat(o.shirt,.85),haut=mat(o.skin,.6);
  /* Beine */
  for(const s of[-1,1]){
    const b=new T.Group();b.position.set(s*.105*w,o.bein+.05,0);
    const bl=mesh(new T.CapsuleGeometry(.085*(w>1.1?1.15:1),Math.max(.05,o.bein-.17),8,18),hose,0,-(o.bein)/2+.02,0);b.add(bl);
    const sch=schuh(o,s);sch.position.y=-o.bein-.05;b.add(sch);g.add(b);J[s>0?'bL':'bR']=b;
  }
  /* Rumpf */
  const r=new T.Group();r.position.y=o.bein;g.add(r);J.rumpf=r;
  const h=o.rumpf,bauch=w>1.1?.03:0;
  const prof=[[0,-.02],[.15,-.02],[.2,.0],[.212+bauch,.1*tz],[.205+bauch*.8,.22*tz],[.19,.34*tz],[.165,.43*tz],[.1,.5*tz],[.055,.53*tz],[0,.535*tz]].map(p=>new T.Vector2(p[0],p[1]));
  const lg=new T.LatheGeometry(new T.CatmullRomCurve3(prof.map(p=>new T.Vector3(p.x,p.y,0))).getPoints(36).map(p=>new T.Vector2(Math.max(0,p.x),p.y)),36);
  const leib=mesh(lg,stoff);leib.scale.set(w,1,.8*(w>1.1?1.18:1));r.add(leib);
  const tiefe=y=>{let q=0;for(let i=1;i<prof.length;i++)if(prof[i].y>=y){const a=prof[i-1],b=prof[i];q=a.x+(b.x-a.x)*(y-a.y)/((b.y-a.y)||1);break}return q*leib.scale.z};
  const bund=mesh(new T.TorusGeometry(.2,.022,10,36),stoff,0,.012,0);bund.rotation.x=PI/2;bund.scale.set(w,.8*(w>1.1?1.18:1),1);r.add(bund);
  r.add(mesh(new T.CylinderGeometry(.06,.07,.14,18),haut,0,h+.03,0));
  /* Arme */
  for(const s of[-1,1]){
    const a=new T.Group();a.position.set(s*(.165*w+.012),h-.105*tz,0);a.scale.setScalar(Math.max(.8,tz*.98));
    a.add(kugel(.072,stoff,0,0,0));
    a.add(mesh(new T.CapsuleGeometry(.06,.17,8,16),stoff,0,-.11,0));
    const u=new T.Group();u.position.y=-.225;a.add(u);
    u.add(mesh(new T.CapsuleGeometry(.054,.15,8,16),stoff,0,-.09,0));
    const m=mesh(new T.TorusGeometry(.05,.015,8,20),stoff,0,-.18,0);m.rotation.x=PI/2;u.add(m);
    const hd=new T.Group();hd.position.y=-.235;u.add(hd);
    hd.add(kugel(.055,haut,0,0,0,.8,1.05,.95),kugel(.02,haut,-s*.028,.0,.045,1,1.5,1));
    for(let i=0;i<3;i++)hd.add(kugel(.019,haut,0,-.05,-.028+.028*i,.9,1.5,.95));
    r.add(a);const n=s>0?'L':'R';J['a'+n]=a;J['u'+n]=u;J['h'+n]=hd;
  }
  /* Kopf */
  const kp=new T.Group();kp.position.y=h+.05;r.add(kp);J.kopf=kp;
  const ks=new T.Group();ks.position.y=.27*(o.kopf||.97);ks.scale.setScalar(o.kopf||.97);kp.add(ks);
  ks.add(mesh(kopfGeo(),haut));if(o.st!=='glatze')ks.add(haare(o));f.g3=ks;Object.assign(f,gesicht(ks,o));if(o.bart)ks.add(bart(o));

  /* Kleidung und Dinge, an denen man die Person erkennt */
  if(o.schal){
    const c=mat(o.schal,.95),t=mesh(new T.TorusGeometry(.105,.045,12,30),c,0,h+.0,.005);t.rotation.x=PI/2-.12;r.add(t);
    const z=mesh(new T.RoundedBoxGeometry(.085,.22,.035,3,.015),c,.075,h-.15,tiefe(h-.16)+.03);z.rotation.set(-.12,0,.12);r.add(z);
  }
  if(k==='madita'){for(let i=0;i<3;i++)r.add(kugel(.016,mat('#ffc83d',.3),-.03,.07+.085*i,tiefe(.07+.085*i)+.006,1,1,.5))}
  if(o.ex==='lupe'){
    const l=new T.Group();
    const ring=mesh(new T.TorusGeometry(.085,.014,12,36),mat('#3a2a20',.35)),glas=mesh(new T.CircleGeometry(.08,30),new T.MeshStandardMaterial({color:'#cfeaff',transparent:true,opacity:.38,roughness:.05,metalness:.2,side:T.DoubleSide}));
    const st=mesh(new T.CapsuleGeometry(.016,.12,6,12),mat('#8a5a3c',.5),0,-.16,0);glas.castShadow=false;l.add(ring,glas,st);l.position.set(0,-.04,.06);l.rotation.x=1.95;l.children.forEach(c=>c.position.y+=.17);J.hR.add(l);f.lupe=l;
  }
  if(o.ex==='schuerze'){
    const w2=mat('#fbf6ec',.9),fl=new T.CylinderGeometry(.222,.262,.36,30,1,true,-1.05,2.1),p=mesh(fl,new T.MeshStandardMaterial({color:'#fbf6ec',roughness:.9,side:T.DoubleSide}),0,.0,0);p.scale.z=.84;r.add(p);
    const la=mesh(new T.CylinderGeometry(.178,.215,.24,24,1,true,-.62,1.24),p.material,0,.28,.0);la.scale.z=.86;r.add(la);
    const ta=mesh(new T.RoundedBoxGeometry(.13,.08,.02,3,.01),mat('#e8d9bd',.9),0,-.03,.222);r.add(ta);
    const hz=new T.Shape();hz.moveTo(0,-.03);hz.bezierCurveTo(-.06,.01,-.03,.05,0,.022);hz.bezierCurveTo(.03,.05,.06,.01,0,-.03);
    r.add(mesh(new T.ExtrudeGeometry(hz,{depth:.008,bevelEnabled:false}),mat('#c0392b',.6),0,.3,.172));
    const rock=mesh(new T.CylinderGeometry(.2,.27,.3,30),stoff,0,-.13,0);rock.scale.z=.82;r.add(rock);
  }
  if(o.ex==='schweden'){
    const ge=mat('#ffcc00',.85),W=w,Z=leib.scale.z;
    for(const[y,b]of[[.2*tz,.05]]){const q=mesh(new T.CylinderGeometry(.214+bauch,.218+bauch,b,40,1,true),ge,0,y,0);q.scale.set(W,1,Z);r.add(q)}
    const pts=[];for(let i=0;i<=20;i++){const y=.0+(h-.08)*i/20;pts.push([y,tiefe(y)+.004])}
    const pos=[],idx=[];pts.forEach(([y,z])=>{pos.push(-.095,y,z*.955,-.035,y,z*.992)});for(let i=0;i<20;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
    const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(pos,3));sg.setIndex(idx);sg.computeVertexNormals();r.add(mesh(sg,ge));
  }
  if(o.ex==='stern'){
    const s=mesh(new T.ExtrudeGeometry(stern(.075,.032),{depth:.012,bevelEnabled:true,bevelSize:.004,bevelThickness:.004}),mat('#ffc83d',.35),0,h*.56,tiefe(h*.56)-.002);r.add(s);
    const hp=new T.Group(),b=mesh(new T.TorusGeometry(.305,.018,10,40,PI),mat('#e8e6ef',.4));hp.add(b);for(const e of[-1,1]){const c=mesh(new T.CylinderGeometry(.075,.075,.06,24),mat('#e23a2e',.4),e*.305,-.02,0);c.rotation.z=PI/2;hp.add(c)}
    hp.visible=false;ks.add(hp);f.hoerer=hp;
  }
  if(o.ex==='glitzer'){
    const cs=['#fff6d8','#ffc83d','#9ff0ff','#ff9fd0'];
    for(let i=0;i<46;i++){const y=.03+((i*.6180339)%1)*(h*.72),a=(((i*.7548776)%1)-.5)*2.5,t=tiefe(y)/leib.scale.z;r.add(kugel(.0085,mat(cs[i%4],.15,{metalness:.5}),Math.sin(a)*t*w*1.005,y,Math.cos(a)*tiefe(y)*1.01))}
  }
  if(o.st==='zopf'){const b=mesh(new T.TorusGeometry(.048,.018,10,24),mat('#d8492f',.6),.075,-.012,-.33);b.rotation.y=PI/2-.45;ks.add(b)}
  if(o.st==='glatze'){const m=kappen.schieber();m.position.set(0,.15,.0);m.rotation.x=-.06;ks.add(m)}
  if(o.brille){
    const g=new T.Group(),r=mat(o.brille===1?'#2f3238':o.brille,.3,{metalness:.3});
    for(const s of[-1,1]){const x=s*.097,ri=mesh(new T.TorusGeometry(.069,.0075,10,36),r,x,.012,.272);ri.scale.y=.92;ri.rotation.y=s*.2;
      const gl=mesh(new T.CircleGeometry(.066,28),new T.MeshStandardMaterial({color:'#dff0ff',transparent:true,opacity:.14,roughness:.05}),x,.012,.272);gl.scale.y=.92;gl.rotation.y=s*.2;gl.castShadow=false;
      const bu=mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(s*.163,.022,.26),new T.Vector3(s*.235,.025,.19),new T.Vector3(s*.272,.02,.02)]),12,.0065,8),r);g.add(ri,gl,bu)}
    const st=mesh(new T.TorusGeometry(.03,.0065,8,16,PI*.8),r,0,.012,.282);st.rotation.z=PI*.1;g.add(st);ks.add(g);
  }
  if(o.ex==='kragen'){const k=mesh(new T.TorusGeometry(.082,.024,10,30),stoff,0,h-.012,0);k.rotation.x=PI/2;k.scale.z=1.3;r.add(k);}
  if(o.ex==='topf'){const t=window.Spuernasen.topf();t.scale.setScalar(.8);t.position.set(0,h*.42,.36);t.visible=false;r.add(t);f.topf=t}
  const fest=new Set([...Object.values(J),ks,...f.lider,...f.brauen,f.mund,f.lach,f.lupe,f.hoerer,f.topf].filter(Boolean));
  for(const t of[...Object.values(J),ks])schmelze(t,fest);
  for(const t of[f.lupe,f.hoerer,f.topf])if(t){const v=t.visible;t.visible=true;schmelze(t);t.visible=v}
  f.setPose=n=>{f.pose=POSEN[n]||POSEN.ruhe};
  f.hoehe=o.bein+o.rumpf+.6;
  g.visible=false;return f;
}
function stern(a,b,n=5){const s=new T.Shape();for(let i=0;i<n*2;i++){const r=i%2?b:a,w=PI/2+i*PI/n;s[i?'lineTo':'moveTo'](Math.cos(w)*r,Math.sin(w)*r)}s.closePath();return s}

/* Mützen, einzeln auch als kleine Bilder im Rätsel */
const tweed=(()=>{let t;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#858b93';g.fillRect(0,0,128,128);g.lineWidth=2.5;for(let y=-16;y<144;y+=8)for(let x=0;x<128;x+=16){g.strokeStyle=(x/16)%2?'#6b717a':'#a3a9b0';g.beginPath();g.moveTo(x,y);g.lineTo(x+8,y+8);g.lineTo(x+16,y);g.stroke()}t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(5,3);return t}})();
const kappen={
  schieber(){
    const g=new T.Group(),m=new T.MeshStandardMaterial({map:tweed(),roughness:1,side:T.DoubleSide}),d=mat('#666c75',1);
    /* flacher, nach vorne gezogener Deckel */
    const k=new T.SphereGeometry(1,44,24,0,2*PI,0,1.75),p=k.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=Math.max(0,z);p.setXYZ(i,x*(.318-.02*v),y*(.17-.045*v)+.012*Math.sin(Math.atan2(x,z)*8)*Math.max(0,y),z*(.305+.055*v)+.012)}
    k.computeVertexNormals();g.add(mesh(k,m,0,.0,0));
    const s=mesh(new T.CylinderGeometry(.205,.215,.022,36,1,false,-PI/2,PI),m,0,-.022,.2);s.scale.z=.95;s.rotation.x=.24;g.add(s);
    const b=mesh(new T.TorusGeometry(.283,.018,8,44),d,0,-.03,-.004);b.rotation.x=PI/2;b.scale.y=.97;g.add(b,kugel(.02,d,0,.168,.0,1,.5,1));return g},
  base(){
    const g=new T.Group(),c=mat('#2f8f4e',.8),kg=new T.SphereGeometry(.305,32,16,0,2*PI,0,1.42);kg.scale(.97,1.02,.98);
    const sh=mesh(new T.CylinderGeometry(.2,.2,.018,32,1,false,-PI/2,PI),c,0,.05,.25);sh.rotation.x=.14;
    g.add(mesh(kg,new T.MeshStandardMaterial({color:'#2f8f4e',roughness:.8,side:T.DoubleSide})),sh,kugel(.022,c,0,.31,0));return g},
  bommel(){
    const g=new T.Group(),r=mat('#d8362b',.95),w=mat('#fbf6ec',.95),kg=new T.SphereGeometry(.3,36,18,0,2*PI,0,1.5);kg.scale(1,1.12,1);
    const b=mesh(new T.TorusGeometry(.285,.05,12,44),w,0,.02,0);b.rotation.x=PI/2;g.add(mesh(kg,r),b);for(let i=0;i<26;i++){const a=i*2.4,q=1-2*(i+.5)/26,s=Math.sqrt(1-q*q);g.add(kugel(.045,w,Math.cos(a)*s*.06,.39+q*.06,Math.sin(a)*s*.06))}return g}
};

/* Bewegung: Atmen, Blinzeln, Sprechen und weicher Wechsel zwischen den Posen */
function bewege(f,dt,ruhig){
  f.t+=dt;const t=f.t,p=f.pose,J=f.j,q=1-Math.exp(-dt*9),lp=(o,a,z)=>{o[a]+=(z-o[a])*q};
  const red=f.redet?1:0,g=ruhig?0:1;
  const pp=red&&(p===POSEN.ruhe)?POSEN.reden:p;
  for(const n of['L','R']){
    const s=n==='L'?1:-1,a=pp[n],ph=n==='L'?0:1.7;
    lp(J['a'+n].rotation,'x',a[0]+g*(.03*Math.sin(t*1.7+ph)+red*.13*Math.sin(t*4.3+ph)));
    lp(J['a'+n].rotation,'z',s*(a[1]+(p.hops?g*.18*Math.sin(t*9+ph):0)));
    lp(J['u'+n].rotation,'x',a[2]+g*red*.2*Math.sin(t*5.1+ph*2));
    lp(J['u'+n].rotation,'z',-s*a[3]+(p.wink&&n==='R'?g*.45*Math.sin(t*8):0));
  }
  lp(J.bR.rotation,'x',p.bein||0);
  const k=p.kopf||[0,0,0];
  lp(J.kopf.rotation,'x',k[0]+g*(.02*Math.sin(t*1.3)+red*.05*Math.sin(t*6))+(p.sorge?.06:0));
  lp(J.kopf.rotation,'y',k[1]+(f.nein?.45*Math.sin(t*9):0)+g*.05*Math.sin(t*.7));
  lp(J.kopf.rotation,'z',k[2]+g*(red*.05*Math.sin(t*3.1)+(p.wiegen?.14*Math.sin(t*3.6):.015*Math.sin(t))));
  J.rumpf.scale.y=1+.008*Math.sin(t*2.1);
  f.g.position.y=(f.y0||0)+(p.hops?g*.12*Math.abs(Math.sin(t*5.2+f.o.bein*9)):0);
  const bl=(t%3.7)<.13;f.lider.forEach(l=>l.visible=bl);
  const auf=red?.28+.62*Math.abs(Math.sin(t*8.5)*Math.sin(t*3.3+1)):(p.froh?.75:(p.sorge?.42:0));
  f.mund.visible=auf>0;f.lach.visible=!auf;f.mund.scale.set(p.froh?1.25:(p.sorge?.75:.95),auf||.1,1);
  f.brauen.forEach(b=>{b.position.y=b.userData.y+(p.sorge?.022:red*.008*Math.sin(t*4)+(p.froh?.015:0));b.rotation.z=p.sorge?b.userData.s*-.35:0});
}
window.Spuernasen={...window.Spuernasen,figur,bewege,mat,mesh,kugel,stern,AUSSEHEN,POSEN,straehne,schmelze,kappen};
}
