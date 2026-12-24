/* Der Fall: Kapitel, Rätsel und Klicks. */
{
const X=window.Spuernasen,$=i=>document.getElementById(i),alle=q=>[...document.querySelectorAll(q)];
const P={
  madita:{n:'Du (Madita)',r:'Meisterdetektivin, 8 Jahre'},
  linus:{n:'Linus',r:'Dein Großcousin und Partner'},
  regina:{n:'Regina',r:'Backt die besten Plätzchen der Kolonie'},
  frank:{n:'Frank',r:'Rentner, liebt Schweden'},
  henk:{n:'Henk',r:'Gärtnert auf seinem Balkon'},
  maren:{n:'Maren',r:'Deine Mama, Star-Wars-Fan'},
  christiane:{n:'Christiane',r:'Erzieherin im Kindergarten'},
  nils:{n:'Nils',r:'Dein Onkel, riesengroß'}
};
const I={
  laut:'<svg class="laut" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 4.5v-15L7 9z"/><path d="M15 8.5a5 5 0 010 7M17.6 5.8a9 9 0 010 12.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  stumm:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 4.5v-15L7 9z"/><path d="M15.5 9l6 6m0-6l-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  neu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 107.5-7.5H7"/><path d="M10 1.5l-3.2 3L10 7.5"/></svg>',
  pfeil:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
  start:'<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M6 3.5v17l15-8.5z"/></svg>',
  haken:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11"/></svg>'
};
const uhrBild=(h,m)=>{const a=(w,l)=>[60+Math.sin(w)*l,60-Math.cos(w)*l].join(' '),M=m/30*Math.PI,H=(h%12+m/60)/6*Math.PI;return `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="#fffdf6" stroke="#e23a2e" stroke-width="8"/>${[...Array(12)].map((_,i)=>`<path d="M${a(i*Math.PI/6,i%3?46:41)}L${a(i*Math.PI/6,49)}" stroke="#1b211e" stroke-width="${i%3?2.5:5}"/>`).join('')}<path d="M60 60L${a(H,25)}" stroke="#1b211e" stroke-width="8" stroke-linecap="round"/><path d="M60 60L${a(M,38)}" stroke="#e23a2e" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="60" r="5"/></svg>`};

/* ---------- 3D-Welt; ohne WebGL läuft das Spiel mit Text und Stimme weiter ---------- */
let W=null;
function welt(){try{W=X.welt($('scene'))}catch(e){console.warn('Kein 3D:',e);$('buehne').classList.add('ohne3d');$('scene').hidden=true}}
const w=(n,...a)=>W?.[n]?.(...a),bild=(k,alt='')=>W?`<img src="${W.bilder[k]}" alt="${alt}">`:'';

/* ---------- Spielzustand ---------- */
let angefangen=false,S={step:0,notes:[],found:[],heard:[],code:'',accuse:'',proof:[]},ton=true,bereit=false;
const save=()=>{window.claude?.hot?.snapshot?.(()=>S)};
const notizBild=t=>/Knallerbsen/.test(t)?'erbsen':/2[14] Plätzchen/.test(t)?'keks':/^Zimt/.test(t)?'krumel':/^Grauer Wollfaden/.test(t)?'faden':/^Glitzer/.test(t)?'glitzer':/^Stiefel/.test(t)?'stiefel':/^Zettel|GOD JUL/.test(t)?'zettel':/^Henk/.test(t)?'henk':/^Nils/.test(t)?'nils':/bis 15:30 Uhr Hörspiel/.test(t)?'uhr':/^Maren/.test(t)?'maren':/^Christiane/.test(t)?'christiane':/voller Schnee|^Gelogen/.test(t)?'matte':/Elch-Sohle/.test(t)?'sohle':'frank';
function note(t){if(!S.notes.includes(t))S.notes.push(t);drawNotes();save()}
function drawNotes(){$('notes').innerHTML=S.notes.length?S.notes.map((t,i)=>`<button class="notiz" data-notiz="${i}">${bild(notizBild(t))}<span>${t}</span></button>`).join(''):'<p class="empty">Noch keine Spuren. Jede Spur, die ihr findet, landet hier.</p>'}

/* ---------- Zeilen, die vorgelesen werden ---------- */
let Z=[];
function zeile(wer,text,o={}){
  const i=Z.push({wer,text,...o})-1;Z[i].i=i;
  return wer==='erz'?`<button class="zeile erz" data-l="${i}"><span class="txt">${text}</span>${I.laut}</button>`
    :`<button class="zeile" data-l="${i}">${bild(wer)}<span class="bubble"><b class="wer">${P[wer].n}</b>${text}</span>${I.laut}</button>`;
}
const talk=(k,t,vor,sag)=>zeile(k,t,{vor,sag}),erz=(t,vor,sag)=>zeile('erz',t,{vor,sag});
/* Warnhinweis mit Bildern: Knallerbsen nur mit einem Erwachsenen */
const warnung=vor=>`<div class="warnung"><div class="warnbild" aria-hidden="true"><svg viewBox="0 0 48 44"><path d="M24 3 46 41H2Z" fill="#ffc83d" stroke="#1b211e" stroke-width="4" stroke-linejoin="round"/><path d="M24 16v12" stroke="#1b211e" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="35" r="2.8" fill="#1b211e"/></svg>${bild('erbsen')}<b>nur mit</b>${bild('maren')}</div>${talk('linus','Achtung, wichtig! Echte Knallerbsen darfst du nur zusammen mit einem Erwachsenen benutzen!',vor)}</div>`;
const spricht=(wer,an)=>{if(W&&W.F[wer])W.F[wer].redet=an};
function lies(zeilen,fertig){
  if(!bereit)return;
  X.lies(zeilen,{
    beginn(z){for(const k in W?.F||{})W.F[k].redet=false;spricht(z.wer,true);alle('.dran').forEach(e=>e.classList.remove('dran'));const e=z.el||document.querySelector(`[data-l="${z.i}"]`);if(e){e.classList.add('dran');sicht(e)}},
    ende(z){spricht(z.wer,false);alle('.dran').forEach(e=>e.classList.remove('dran'))},
    fertig(){fertig?.();alle('.btn.weiter').forEach(b=>b.classList.add('los'))}
  });
}
/* Zeile unter der angehefteten Bühne sichtbar halten */
function sicht(e){e=e.closest('.warnung')||e;const r=e.getBoundingClientRect(),b=$('buehne').getBoundingClientRect(),oben=getComputedStyle($('buehne')).position==='sticky'?Math.max(0,b.bottom):0;
  if(r.top<oben+4||r.bottom>innerHeight-8)scrollBy({top:r.top-oben-Math.max(12,(innerHeight-oben-r.height)/3),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
const weiter=(n,t)=>`<div class="row"><button class="btn weiter" data-go="${n}">${t}${I.pfeil}</button></div>`;
function go(n){S.step=n;save();render();scrollTo({top:0,behavior:'smooth'})}

/* Trennstellen für lange Wörter auf den Kacheln */
const trenn=t=>t.replace('Bommelmütze','Bommel&shy;mütze').replace('Schiebermütze','Schieber&shy;mütze').replace('Hängematte','Hänge&shy;matte').replace('Wollfaden','Woll&shy;faden').replace('Turnschuhe','Turn&shy;schuhe');

/* ---------- Texte ---------- */
const spotInfo={
  krumel:['Zimt-Krümel','Auf dem Tisch liegen Krümel. Linus schnuppert: „Das riecht nach Zimt!“','Zimt-Krümel am Tisch – wer mag Zimtschnecken?'],
  faden:['Ein Wollfaden','Mit der Lupe siehst du einen <b>grauen Wollfaden</b> am Teller. Der ist bestimmt von einer Mütze!','Grauer Wollfaden am Teller'],
  glitzer:['Glitzer','Überall liegt bunter Glitzer. Linus: „Hier wurde heute ganz viel gebastelt.“','Glitzer auf dem Tisch (heute wurde gebastelt)'],
  stiefel:['Stiefelabdruck','Im Schnee sind große Gummistiefel-Abdrücke. Auf der Sohle ist ein <b>Elch</b> abgedrückt!','Stiefelabdruck mit Elch-Muster im Schnee'],
  zettel:['Geheimer Zettel','Ein Zettel mit Zahlen! Den müssen wir im Büro entschlüsseln.','Zettel mit Geheimzahlen gefunden']
};
const verhoer={
  henk:[['Hallo Madita! Ich hab keinen Garten, nur meinen Balkon. Ich komme her, um Setzlinge zu tauschen. Von 15 bis 16 Uhr war ich mit Nils am Komposthaufen.'],'Henk: von 15 bis 16 Uhr mit Nils am Kompost'],
  nils:[['Na, kleine Detektivin? Ja, ich war mit Henk am Kompost. Er hat mir eine Stunde lang Tomaten erklärt … (gähn).','Und schau mal: Ich trage Turnschuhe, keine Gummistiefel.'],'Nils: bestätigt Henk, trägt Turnschuhe'],
  maren:[['Hallo, mein Schatz! Ich war in unserer Laube und hab ein Detektiv-Hörspiel gehört. Ich habe um 14:45 Uhr angefangen, und es dauert 45 Minuten.'],'Maren: Hörspiel ab 14:45 Uhr, 45 Minuten lang'],
  christiane:[['Hallo Madita! Ich habe mit den Kindern von 15 bis 15:30 Uhr Glitzersterne gebastelt, deshalb ist hier überall Glitzer! Und aus Marens Laube kam die ganze Zeit Hörspiel-Musik.'],'Christiane: bastelt 15–15:30 Uhr mit den Kindern, hört Marens Hörspiel'],
  frank:[['Ich, Madita? Ich habe von 15 bis 16 Uhr in meiner Hängematte geschlafen! Tief und fest! Hej då … äh, ich meine: Mehr weiß ich nicht.'],'Frank: sagt, er hat in der Hängematte geschlafen']
};
const suspects=['frank','henk','maren','christiane','nils'];
/* Schauplätze der Alibis */
function ort(k){
  if(!W)return;
  if(k==='henk'||k==='nils'){W.stelle([['henk',63.35,.15,.25,'halten'],['nils',64.85,-.1,-.25]]);W.zeig(k,true)}
  if(k==='maren'){W.stelle([['maren',31.9,.1,.12,'hoeren']]);W.zeig('maren',true)}
  if(k==='christiane'){W.stelle([['christiane',48,-.62,0],['kind1',46.72,.2,1.0,'jubel'],['kind2',49.28,.2,-1.0,'zeigen']]);W.zeig('christiane',true)}
  if(k==='frank'){W.stelle([['frank',14.95,.3,.2,'achsel']]);W.zeig('frank',true)}
}
const reihe=(vorn)=>{if(!W)return;W.stelle(suspects.map((k,i)=>[k,-1.92+i*.96,k===vorn?1.75:1.2,(2-i)*.05]));W.zeig('reihe',true)};
const buero=()=>{w('stelle',[['linus',-10.62,-.55,-.3]])};

/* ---------- Kapitel ---------- */
const GEHEIM='GODJUL',ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const codeHtml=()=>[...GEHEIM].map((c,i)=>`${i===3?'<i></i>':''}<span class="${i<S.code.length?'fertig':i===S.code.length?'jetzt':''}"><b>${S.code[i]||''}</b>${ABC.indexOf(c)+1}</span>`).join('');
const chapters=[
/* 0 Start */()=>{
  w('stelle',[['linus',-13.3,.35,.0,'winken']]);w('brett','');w('zeig','start',true);
  return `<h2>Willkommen im Detektivbüro!</h2>
  ${erz('<b>Du bist Madita, die Meisterdetektivin!</b> Heute ist Weihnachts-Gartenfest in der Kleingarten-Kolonie in Bochum. Überall leuchten Lichterketten, und es duftet nach Glühpunsch.')}
  ${talk('linus','Hallo Madita! Da bist du ja! Du bist die Chefin der Spürnasen, und ich bin Linus, dein Partner.',()=>w('hand','winken'))}
  ${talk('linus','Das hier ist unser Detektivbüro. Ich hab dir schon die Lupe geputzt. Bereit für einen Fall?',()=>w('hand','normal'))}
  ${weiter(1,'Los geht’s!')}`},
/* 1 Regina */()=>{
  w('stelle',[['regina',.42,.55,-.06,'schreck'],['linus',-.85,.2,.12]]);w('zeig','alarm',true);
  return `<h2>Kapitel 1: Alarm!</h2>
  ${talk('regina','Madita! Linus! Meine Plätzchen sind weg! Ich war nur kurz von 15:00 bis 15:30 Uhr Glühpunsch holen. Als ich zurückkam, war der Teller leer!',()=>{w('bleche',false);w('zeig','alarm')})}
  ${talk('regina','Ich hatte 4 Bleche gebacken, auf jedem Blech waren 6 Plätzchen.',()=>{w('bleche',true);w('zeig','bleche')})}
  ${talk('linus','Madita, rechne mal: Wie viele Plätzchen hat Regina gebacken?')}
  <div class="row">${[18,24,26,10].map(n=>`<button class="btn alt zahl" data-q1="${n}">${n}</button>`).join('')}</div><p class="msg" id="msg"></p><div id="q1b"></div>`},
/* 2 Tatort */()=>{
  w('stelle',[['linus',-.75,-1.4,.1,'denken']]);w('zeig','tatort',true);
  return `<h2>Kapitel 2: Der Tatort</h2>
  ${talk('linus','Madita, nimm deine Lupe! Fünf Spuren haben sich im Bild versteckt. Schau ganz genau hin und tippe sie an!')}
  <div id="rest"></div><p class="msg" id="msg"></p><div id="danach"></div>`},
/* 3 Code */()=>{
  if(!GEHEIM.startsWith(S.code))S.code='';
  buero();w('brett','zettel');w('zeig','buero',true);
  return `<h2>Kapitel 3: Die Geheimbotschaft</h2>
  ${talk('linus','Auf dem Zettel stehen Zahlen. Ich glaube, jede Zahl ist ein Buchstabe: 1 ist A, 2 ist B, 3 ist C …',()=>w('zeig','brett'),'Auf dem Zettel stehen Zahlen. Ich glaube, jede Zahl ist ein Buchstabe: 1 ist A. 2 ist B. 3 ist C.')}
  ${erz('Schau auf die Zahl im roten Kasten. Tippe unten auf den Buchstaben mit dieser Zahl.')}
  <div class="code" id="code">${codeHtml()}</div><p class="msg" id="msg"></p><div id="danach"></div>
  <div class="abc">${ABC.map((c,i)=>`<button data-abc="${c}" aria-label="${c}, Nummer ${i+1}">${c}<small>${i+1}</small></button>`).join('')}</div>`},
/* 4 Verhöre */()=>{
  reihe();
  return `<h2>Kapitel 4: Die Verdächtigen</h2>
  ${talk('linus','Jetzt verhörst du die Verdächtigen, Madita! Fünf Leute waren in der Nähe. Tippe auf jede Person und hör dir an, was sie sagt.')}
  <div class="bildwahl">${suspects.map(k=>`<button class="${S.heard.includes(k)?'done':''}" data-sus="${k}">${bild(k)}${P[k].n}<br><span class="small">${P[k].r}</span></button>`).join('')}</div>
  <div id="said"></div><div id="danach"></div>`},
/* 5 Rätsel-Check */()=>{
  buero();w('brett','uhr');w('uhr',885);w('zeig','buero',true);
  return `<h2>Kapitel 5: Detektiv-Denken</h2>
  ${talk('linus','Bevor wir jemanden beschuldigen, prüfen wir die Alibis. Die Plätzchen verschwanden zwischen 15:00 und 15:30 Uhr.')}
  ${erz('<b>Maren hat um 14:45 Uhr angefangen, ihr Hörspiel dauert 45 Minuten. Bis wann hat sie gehört?</b>',()=>w('zeig','uhr'))}
  <div class="bildwahl">${['15:00','15:15','15:30','16:00'].map(t=>`<button data-q5="${t}">${uhrBild(...t.split(':').map(Number))}${t} Uhr</button>`).join('')}</div>
  <p class="msg" id="msg"></p><div id="q5b"></div><div id="q5c"></div>`},
/* 6 Anklage */()=>{
  reihe();
  return `<h2>Kapitel 6: Wer war’s?</h2>
  ${talk('linus','Du bist die Chefin, Madita! Was glaubst du, wer war es? Tippe auf die Person.')}
  ${talk('madita','Ich weiß es! Der Täter ist …')}
  <div class="bildwahl">${suspects.map(k=>`<button class="${S.accuse===k?'pick':''}" data-acc="${k}">${bild(k)}${P[k].n}</button>`).join('')}</div>
  <p class="msg" id="msg"></p><div id="proof"></div>`},
/* 7 Knall-Trick */()=>{
  gefunden=false;w('stelle',[['frank',19.12,-1.75,0],['linus',17.45,.1,.35,'zeigen']]);w('paeckchen',false);w('zeig','versteck',true);X.knallLaden();
  return `<h2>Kapitel 7: Der Knall-Trick</h2>
  ${talk('linus','Oh nein, Frank ist weg! Schau mal, er versteckt sich hinter dem Schneemann!',()=>w('zeig','versteck'))}
  ${talk('linus','Pst, Madita! Hast du das Glöckchen gehört? Da liegt ein Päckchen im Schnee!',()=>{w('paeckchen',true,true);w('zeig','geschenk');X.klang('glocke')})}
  ${talk('linus','Da steht „Für Madita“ drauf! Das war bestimmt das Christkind! Und es sind Knallerbsen drin!',()=>{w('paeckchen',true,true);w('zeig','geschenk');note('Knallerbsen vom Christkind')})}
  ${warnung()}
  ${talk('linus','Damit locken wir Frank heraus! Triff immer den goldenen Kreis im Schnee! Und wirf nur auf den Boden, nie auf Leute oder Tiere.',versteckSpiel)}
  <div class="row"><button class="btn erbse" id="wurfBtn" hidden>${bild('erbsen')}Knallerbse werfen</button></div><div id="danach"></div>`},
/* 8 Auflösung */()=>{
  const feier=p=>w('stelle',[['frank',79.6,.4,.1],['regina',80.5,.4,-.1],['linus',78.5,.55,.2,p],['maren',81.35,-.1,-.2,p],['christiane',82.2,.05,-.25,p],['henk',77.0,-.5,.3,p],['nils',81.7,-1.1,-.1,p],['kind1',81.75,1.15,-.3,p],['kind2',77.75,1.2,.3,p]]);
  feier('ruhe');X.knallLaden();w('konfetti',true);w('zeig','fest',true);
  const d=new Date().toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'});
  return `<h2>Fall gelöst!</h2>
  ${talk('frank','Madita, du hast mich erwischt! Ja, ich habe die Plätzchen genommen. Aber nicht zum Essen! Ich habe sie in meiner Laube versteckt.',()=>w('zeig','frankfest'))}
  ${talk('frank','Ich wollte alle überraschen: um 18 Uhr gibt es ein schwedisches Julfest mit Zimtschnecken und Reginas Plätzchen. „God Jul“ heißt „Frohe Weihnachten“ auf Schwedisch. Das war meine Einladung!')}
  ${talk('regina','Frank, du alter Elch! Na gut, dann feiern wir eben alle zusammen.')}
  ${talk('linus','Starke Arbeit, Chefin. Ohne dich hätten wir das nie geknackt.',()=>{feier('jubel');w('zeig','fest');w('hand','jubel')})}
  <div class="cert"><p class="small">Detektiv-Urkunde</p>${bild('madita','Madita')}<h3>Meisterdetektivin Madita</h3>
  ${erz(`hat am ${d} den Fall der verschwundenen Plätzchen in der Kleingarten-Kolonie in Bochum gelöst.`,null,'Detektiv-Urkunde. Meisterdetektivin Madita hat den Fall der verschwundenen Plätzchen gelöst.')}
  <p class="small">Gezeichnet: Linus, Partner bei den Spürnasen</p></div>
  ${warnung()}
  ${talk('linus','Und jetzt machen wir ein Knallerbsen-Feuerwerk! Wirf zehn Stück in den Schnee!',()=>{w('zeig','fest');wurfStart('fest',10,()=>{},()=>{w('feuerwerk');say('Zehn Knaller! Was für ein Feuerwerk! Frohe Weihnachten, Madita!',1,{klang:'sieg'})})})}
  <div class="row"><button class="btn erbse" id="wurfBtn" hidden>${bild('erbsen')}Knallerbse werfen</button></div><p class="msg" id="msg"></p>
  <div class="row"><button class="btn alt" id="again">${I.neu}Noch mal spielen</button></div>`}
];

/* ---------- Knallerbsen ---------- */
let wurf=null,gefunden=false;
/* Ziele als Anteil des Bildes; ohne 3D zählt jeder Wurf */
const RINGE=[[51,79],[33,73],[66,75],[43,79],[60,71]];
const ringZeigen=()=>{const[x,y]=RINGE[wurf.n%RINGE.length],t=$('tipp');t.style.left=x+'%';t.style.top=y+'%';t.hidden=!W};
function wurfStart(feld,ziel,treffer,fertig,ring){
  w('hand','werfen');if(wurf)return;
  wurf={n:0,ziel,treffer,fertig,ring:ring&&!!W};w('wurffeld',feld);$('wurfBtn').hidden=wurf.ring;$('zaehler').hidden=false;zaehlen();ringZeigen();
}
const zaehlen=()=>{$('zaehler').innerHTML=Array.from({length:wurf.ziel},(_,i)=>`<i class="${i<wurf.n?'an':''}"></i>`).join('')};
const wurfEnde=()=>{wurf=null;$('zaehler').hidden=$('tipp').hidden=true;if($('wurfBtn'))$('wurfBtn').hidden=true};
function werfen(nx,ny){
  if(!wurf||!bereit)return;const s=wurf,t=$('tipp');let zaehlt=true;
  if(s.ring){const r=$('buehne').getBoundingClientRect(),q=t.getBoundingClientRect();zaehlt=!t.hidden&&Math.hypot(r.left+(nx+1)/2*r.width-q.left-q.width/2,r.top+(1-ny)/2*r.height-q.top-q.height/2)<48}
  if(zaehlt)t.hidden=true;
  const los=()=>{X.knall();if(s!==wurf||!zaehlt)return;s.n++;zaehlen();if(s.ring&&s.n<s.ziel)ringZeigen();s.treffer(s.n);if(s.n===s.ziel)s.fertig()};
  W?W.wirf(nx,ny,los):los();
}
function versteckSpiel(){
  w('paeckchen',false);w('zeig','versteck');if(gefunden)return;
  wurfStart('versteck',5,n=>{if(n<5)w('erschrecken',n)},()=>{
    gefunden=true;wurfEnde();w('heraus');w('hand','normal');note('Frank mit Knallerbsen aus dem Versteck gelockt');Z=Z.slice(0,5);
    $('danach').innerHTML=talk('frank','Huch! Sind das etwa Knallerbsen? Wie lustig! Na gut, Madita, du hast mich gefunden!')+weiter(8,'Frank befragen');lies([Z[5]]);
  },true);
}

function render(){
  X.still();for(const k in W?.F||{})W.F[k].redet=false;
  document.body.dataset.kapitel=S.step;$('stepBadge').textContent=S.step===0?'Start':S.step===8?'Gelöst!':'Kapitel '+S.step;
  w('bleche',false);w('konfetti',false);w('paeckchen',false);wurfEnde();Z=[];$('spots').innerHTML='';
  $('panel').innerHTML=chapters[S.step]();drawNotes();
  if(S.step===2)tatort();
  if(S.step===4)alleGehoert();
  if(S.step===8&&bereit)X.klang('sieg');
  lies(Z);
}
/* Rückmeldung zeigen und vorlesen */
function say(t,good,{wer='linus',id='msg',klang=good?'gut':'falsch',danach,vor,sag}={}){const m=$(id);if(!m)return;m.innerHTML=t;m.className='msg '+(good?'good':'bad');X.klang(klang);lies([{wer,text:t,el:m,vor,sag}],danach)}

/* ---------- Tatort ---------- */
let nah=false;
function tatort(){
  $('spots').innerHTML=Object.keys(spotInfo).map(k=>`<button class="spot" data-spot="${k}" aria-label="Spur untersuchen: ${spotInfo[k][0]}">?</button>`).join('');
  nah=false;suchzeit=0;tatortStand();
}
/* Wer länger nichts findet, sieht eine Spur kurz leuchten */
let suchzeit=0;
setInterval(()=>{
  if(S.step!==2||nah||!bereit||document.querySelector('.dran')||document.hidden)return;
  if(++suchzeit<10)return;suchzeit=0;
  const b=alle('.spot:not(.found)');if(b.length&&!b.some(x=>x.classList.contains('hilfe')))b[Math.floor(Math.random()*b.length)].classList.add('hilfe');
},1000);
function tatortStand(){
  const left=Object.keys(spotInfo).filter(k=>!S.found.includes(k)).length;
  alle('.spot').forEach(b=>{const f=S.found.includes(b.dataset.spot);b.classList.toggle('found',f);b.innerHTML=f?I.haken:'?'});
  $('rest').innerHTML=`<p class="small">${left?`Noch ${left} Spur${left>1?'en':''} zu finden.`:'Alle Spuren gefunden!'}</p>`;
  if(!left&&!$('danach').innerHTML)$('danach').innerHTML=weiter(3,'Ab ins Büro mit dem Zettel');
  return left;
}
X.nachBild=()=>{const s=$('spots');if(!s.firstChild)return;s.style.visibility=nah?'hidden':'';if(!nah)for(const b of s.children){const[x,y]=W.projiziere(b.dataset.spot);b.style.left=`clamp(30px,${x}%,calc(100% - 30px))`;b.style.top=`clamp(30px,${y}%,calc(100% - 30px))`}};

/* ---------- Verhöre ---------- */
function alleGehoert(){if(suspects.every(k=>S.heard.includes(k))&&!$('danach').innerHTML)$('danach').innerHTML=weiter(5,'Zum Rätsel-Check')}
function verhoeren(k){
  const[ts,n]=verhoer[k],neu=!S.heard.includes(k);if(neu)S.heard.push(k);note(n);
  alle('[data-sus]').forEach(b=>{b.classList.toggle('done',S.heard.includes(b.dataset.sus));b.classList.toggle('pick',b.dataset.sus===k)});
  Z=Z.slice(0,1);
  let h=ts.map((t,i)=>talk(k,t,()=>{if(i)w('zeig','schuhe');else ort(k)})).join('');
  if(k==='frank'){
    note('Franks Hängematte ist voller Schnee');note('Frank trägt Gummistiefel mit Elch-Sohle und eine graue Schiebermütze');
    h+=talk('linus','Psst, Madita … Schau dir Franks Hängematte mal ganz genau an. Fällt dir etwas auf?',()=>w('zeig','matte'));
    h+=talk('linus','Und schau dir auch seine Gummistiefel ganz genau an!',()=>{W?.F.frank.setPose('sohle');w('zeig','sohle')});
  }
  $('said').innerHTML=h;alleGehoert();lies(Z.slice(1),()=>reihe());
}

const luegen=[['radio','Marens Radio','Nein, das stimmt. Christiane hat das Hörspiel auch gehört.'],['turnschuhe','Nils’ Turnschuhe','Nein, das stimmt. Nils trägt wirklich Turnschuhe.'],['matte','Franks Hängematte','Genau! Die Hängematte ist voller Schnee. Da hat heute niemand geschlafen!'],['glitzer','Christianes Glitzer','Nein, das stimmt. Christiane hat wirklich mit den Kindern gebastelt.']];

/* ---------- Anklage ---------- */
const why={henk:'Henk war mit Nils am Kompost, Nils bestätigt das.',nils:'Nils war mit Henk am Kompost und trägt Turnschuhe, keine Gummistiefel.',maren:'Maren hat bis 15:30 Uhr Hörspiel gehört, Christiane hat die Musik gehört. Und Maren trägt gar keine Mütze.',christiane:'Christiane hat mit den Kindern gebastelt, dafür gibt es viele Zeugen. Der Glitzer ist vom Basteln.'};
const beweise=[['krumel','Zimt-Krümel',1],['faden','Grauer Wollfaden',1],['sohle','Stiefel mit Elch-Sohle',1],['matte','Hängematte voller Schnee',1],['glitzer','Glitzer auf dem Tisch',0],['turnschuhe','Turnschuhe',0]];
function anklagen(k){
  S.accuse=k;save();alle('[data-acc]').forEach(b=>b.classList.toggle('pick',b.dataset.acc===k));$('proof').innerHTML='';
  if(k!=='frank'){say(`Hmm, eher nicht: ${why[k]} Versuch es noch einmal!`,0,{vor:()=>{ort(k);if(W)W.F[k].nein=true},danach:()=>reihe()});return}
  reihe('frank');Z=Z.slice(0,2);
  $('proof').innerHTML=erz('<b>Tippe alle Spuren an, die zu Frank passen:</b>')+`<div class="bildwahl">${beweise.map(([k,t,c])=>`<button data-pr="${k}" data-c="${c}" data-t="${t}" aria-pressed="false">${bild(k)}${trenn(t)}</button>`).join('')}</div><div class="row"><button class="btn weiter" id="proveBtn">Beweise vorlegen${I.pfeil}</button></div><p class="msg" id="msg3"></p>`;
  const m=$('msg'),t='Ja, Frank! Aber ein echter Detektiv braucht Beweise …';m.innerHTML=t;m.className='msg good';X.klang('gut');lies([{wer:'linus',text:t,el:m},Z[2]]);
}

/* ---------- Klicks ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;X.entsperren();
  if(b.id==='startBtn'){b.hidden=true;$('nochmal').hidden=false;bereit=true;if(angefangen)lies(Z);else{angefangen=true;render()}return}
  if(!bereit&&b.id==='ich'){$('startBtn').click();return}
  if(!bereit&&b.id!=='tonBtn'){bereit=true;$('startBtn').hidden=true;$('nochmal').hidden=false}
  if(b.id==='ich'){lies([{wer:'erz',text:'Du bist Madita, die Meisterdetektivin!',el:b}]);return}
  if(b.id==='tonBtn'){ton=!ton;X.ton(ton);X.still();for(const k in W?.F||{})W.F[k].redet=false;tonKnopf();if(ton)lies(Z);return}
  if(b.id==='nochmal'){if(S.step===2&&nah){return}lies(S.step===4&&Z.length>1?Z.slice(1):Z,S.step===4&&Z.length>1?()=>reihe():null);return}
  if(d.l){const z=Z[+d.l];if(z)lies([z],S.step===4&&+d.l>0?()=>reihe():S.step===7&&+d.l<4&&(wurf||gefunden)?()=>{w('paeckchen',false);w('zeig','versteck');if(wurf)w('hand','werfen')}:null);return}
  if(b.id==='wurfBtn'){werfen(Math.random()*1.2-.6,-.6);return}
  if(d.notiz){lies([{wer:'erz',text:S.notes[+d.notiz],el:b}]);return}
  if(d.go)return go(+d.go);
  if(d.q1){if(d.q1==='24'){b.classList.add('ok');w('bleche',true);w('zeig','bleche');w('blecheHuepfen');alle('[data-q1]').forEach(x=>x.disabled=true);Z=Z.slice(0,3);
      $('q1b').innerHTML=talk('linus','Ähm, Madita … 3 davon habe ich heimlich genascht. Wie viele Plätzchen hat der Dieb dann mitgenommen?',()=>w('zeig','alarm'))+`<div class="row">${[27,20,21,23].map(n=>`<button class="btn alt zahl" data-q2="${n}">${n}</button>`).join('')}</div><p class="msg" id="msgb"></p>`;
      say('Richtig! 4 × 6 = 24 Plätzchen.',1,{danach:()=>lies([Z[3]])})}
    else{w('bleche',true);w('zeig','bleche');say('Hmm, nicht ganz. Tipp: 6 + 6 + 6 + 6 = ?',0)}return}
  if(d.q2){if(d.q2==='21'){note('21 Plätzchen verschwunden, zwischen 15:00 und 15:30 Uhr');b.classList.add('ok');alle('[data-q2]').forEach(x=>x.disabled=true);$('msgb').insertAdjacentHTML('afterend',weiter(2,'Zum Tatort'));say('Richtig! 24 weniger 3 sind 21. Der Dieb hat 21 Plätzchen!',1,{id:'msgb'})}
    else say('Hmm, nicht ganz. Fang bei 24 an und zähle 3 zurück!',0,{id:'msgb'});return}
  if(d.spot){if(nah)return;suchzeit=0;b.classList.remove('hilfe');const k=d.spot,[t,txt,n]=spotInfo[k];if(!S.found.includes(k))S.found.push(k);note(n);nah=!!W;
    say(`<b>${t}:</b> ${txt}`,1,{wer:'erz',klang:'fund',vor:()=>w('zeig',k),danach:()=>{if(S.step!==2)return;nah=false;w('zeig','tatort');if(!tatortStand())lies([{wer:'erz',text:'Alle Spuren gefunden! Ab ins Büro mit dem Zettel.',el:$('rest')}])}});tatortStand();return}
  if(d.abc){if(S.code.length>=GEHEIM.length)return;const c=GEHEIM[S.code.length],z=ABC.indexOf(c)+1;
    if(d.abc!==c){say(`Das ist das ${d.abc}, es hat die ${ABC.indexOf(d.abc)+1}. Such den Buchstaben mit der ${z}.`,0,{sag:[`Das ist das ${d.abc}, es hat die ${ABC.indexOf(d.abc)+1}.`,`Such den Buchstaben mit der ${z}.`]});return}
    S.code+=c;$('code').innerHTML=codeHtml();save();
    if(S.code!==GEHEIM){say(`Richtig, ${c}!`,1,{klang:'fund'});return}
    note('Geheimbotschaft: GOD JUL – Schwedisch für „Frohe Weihnachten“');const t='Geknackt! GOD JUL!';$('msg').innerHTML=t;$('msg').className='msg good';X.klang('gut');alle('[data-abc]').forEach(x=>x.disabled=true);
    Z=Z.slice(0,2);$('danach').innerHTML=talk('linus','„God Jul“ ist Schwedisch und heißt „Frohe Weihnachten“! Wer hier mag denn Schweden so gern?',()=>w('zeig','buero'))+weiter(4,'Verdächtige befragen');if(W)W.F.linus.setPose('jubel');
    lies([{wer:'madita',text:t,el:$('msg')},Z[2]]);return}
  if(d.sus){verhoeren(d.sus);return}
  if(d.q5){if(d.q5==='15:30'){note('Maren hat bis 15:30 Uhr Hörspiel gehört (Christiane hat es gehört)');b.classList.add('done');
      Z=Z.slice(0,2);$('q5b').innerHTML=erz('<b>Welche Mütze passt zu dem Wollfaden am Teller?</b>',()=>w('zeig','buero'))+'<div class="bildwahl">'+[['rote Bommelmütze','muetzeRot'],['grüne Kappe','muetzeGruen'],['graue Schiebermütze','muetzeGrau']].map(([h,k])=>`<button data-q6="${h}">${bild(k)}${trenn(h)}</button>`).join('')+'</div><p class="msg" id="msg2"></p>';alle('[data-q5]').forEach(x=>x.disabled=true);
      say('Genau! 14:45 + 45 Minuten = 15:30 Uhr.',1,{vor:()=>{w('zeig','uhr');w('uhr',885,930)},danach:()=>lies([Z[2]])})}
    else say('Rechne noch mal: Von 14:45 Uhr sind es 15 Minuten bis 15:00 Uhr, dann noch 30 Minuten …',0,{vor:()=>{w('zeig','uhr');w('uhr',885,900)}});return}
  if(d.q6){if(d.q6==='graue Schiebermütze'){b.classList.add('done');alle('[data-q6]').forEach(x=>x.disabled=true);Z=Z.slice(0,3);
      $('q5c').innerHTML=erz('<b>Eine Person hat uns angelogen! Welches Bild beweist die Lüge?</b>',()=>w('zeig','buero'))+`<div class="bildwahl">${luegen.map(([k,t])=>`<button data-q7="${k}">${bild(k)}${trenn(t)}</button>`).join('')}</div><p class="msg" id="msg4"></p>`;
      say('Richtig! Der Faden ist grau, genau wie die Schiebermütze. Und wer trägt so eine Mütze?',1,{id:'msg2',danach:()=>lies([Z[3]])})}
    else say(`${d.q6[0].toUpperCase()+d.q6.slice(1)}? Schau noch mal in dein Notizbuch! Welche Farbe hatte der Faden?`,0,{id:'msg2'});return}
  if(d.q7){const t=luegen.find(l=>l[0]===d.q7)[2];if(d.q7==='matte'){b.classList.add('done');alle('[data-q7]').forEach(x=>x.disabled=true);note('Gelogen! In der Hängematte lag niemand');$('msg4').insertAdjacentHTML('afterend',weiter(6,'Den Täter nennen'));say(t,1,{id:'msg4',vor:()=>w('zeig','matte')})}
    else say(t,0,{id:'msg4'});return}
  if(d.acc){anklagen(d.acc);return}
  if(d.pr){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);lies([{wer:'erz',text:d.t,el:b}]);return}
  if(b.id==='proveBtn'){const sel=alle('[data-pr]'),right=sel.every(x=>(x.getAttribute('aria-pressed')==='true')===(x.dataset.c==='1'));
    if(right){note('Fall gelöst: Es war Frank!');go(7)}
    else{const g=sel.find(x=>x.dataset.c==='0'&&x.getAttribute('aria-pressed')==='true');say(g?.dataset.pr==='turnschuhe'?'Turnschuhe? Die gehören Nils, nicht Frank!':g?'Der Glitzer ist vom Basteln mit den Kindern – der beweist nichts gegen Frank.':'Da fehlt noch eine Spur, die zu Frank passt!',0,{id:'msg3'})}return}
  if(b.id==='again'){S={step:0,notes:[],found:[],heard:[],code:'',accuse:'',proof:[]};save();go(0)}
});
$('buehne').addEventListener('click',e=>{if(e.target.closest('button'))return;if(!wurf&&!gefunden&&S.step===7&&S.notes.some(n=>/Knallerbsen/.test(n))){if(!document.querySelector('.warnung .dran'))lies(Z.slice(3,5))}const r=$('buehne').getBoundingClientRect();werfen((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2)});
const tonKnopf=()=>{$('tonBtn').innerHTML=ton?I.laut:I.stumm;$('tonBtn').setAttribute('aria-pressed',ton)};
/* Der Browser hat den Ton gesperrt: noch einmal antippen lassen */
X.gesperrt=()=>{X.still();bereit=false;$('startBtn').hidden=false;$('nochmal').hidden=true};
addEventListener('pagehide',()=>X.still());

tonKnopf();$('nochmal').innerHTML=I.neu;$('startPfeil').innerHTML=I.start;
function start(d){if(d&&typeof d.step==='number')S=Object.assign(S,d);
  /* kurz auf die Schrift warten, damit Schilder und Zettel sie benutzen */
  Promise.race([document.fonts?.load?.('800 20px "Baloo 2"'),new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(()=>{welt();for(const i of['ichBild','startBild'])$(i).innerHTML=bild('madita','Madita');$('ich').hidden=false;$('startBtn').hidden=false;render()})}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
