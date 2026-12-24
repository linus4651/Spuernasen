/* Vorlesen mit der Stimme des Geräts. Jede Figur klingt etwas anders. Dazu kleine Töne für richtig und falsch. */
{
const X=window.Spuernasen,syn=window.speechSynthesis;
/* Tonhöhe, Tempo, m = Männerstimme, falls das Gerät eine hat */
const KLANG={erz:[1,.92],madita:[1.5,1],linus:[1.05,.98,'m'],regina:[.95,.95],frank:[.6,.86,'m'],henk:[.85,.96,'m'],maren:[1.12,.97],christiane:[1.28,1],nils:[.68,.92,'m']};
const MANN=/markus|martin|conrad|killian|stefan|yannick|viktor|christoph|florian|ralf|bernd|jonas|männlich|\bmale/i,SCHRAEG=/eddy|flo\b|grandma|grandpa|oma|opa|reed|rocko|sandy|shelley|compact.*novelty/i;
let stimmen=[];
const laden=()=>{const a=(syn?.getVoices?.()||[]).filter(v=>/^de/i.test(v.lang)&&!SCHRAEG.test(v.name)),w=v=>(/siri|premium|erweitert|enhanced|natural|neural|online|google/i.test(v.name+v.voiceURI)?4:0)+(/de[-_]DE/i.test(v.lang)?2:0)+(v.default?1:0);stimmen=a.sort((x,y)=>w(y)-w(x))};
if(syn){laden();try{syn.addEventListener('voiceschanged',laden)}catch{syn.onvoiceschanged=laden}}
const stimmeFuer=w=>{const m=stimmen.filter(v=>MANN.test(v.name)),f=stimmen.filter(v=>!MANN.test(v.name));return KLANG[w]?.[2]?m[0]||f[0]:f[0]||m[0]};

/* Text so umschreiben, dass er sich gut anhört */
function klartext(t){
  return t.replace(/<br>/g,'. ').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ')
    .replace(/(\d+)–(\d+):30 Uhr/g,'$1 bis $2 Uhr 30').replace(/(\d+):00 Uhr/g,'$1 Uhr').replace(/(\d+):00/g,'$1').replace(/(\d+):(\d\d) Uhr/g,'$1 Uhr $2').replace(/(\d+):(\d\d)/g,'$1 Uhr $2')
    .replace(/(\d)\. (?=Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)/g,'$1§ ').replace(/×/g,'mal').replace(/ \+ /g,' plus ').replace(/ = \?/g,' sind?').replace(/ = /g,' sind ')
    .replace(/\(gähn\)/,'Uaaah').replace(/god jul/gi,'Guh Jühl').replace(/Hej då/g,'Hej doo').replace(/[„“”]/g,'').replace(/ – /g,', ').replace(/ … /g,', ').replace(/…/g,'.').replace(/\s+/g,' ').trim();
}
let lauf=0,an=true,halten=null,frei=false,gesprochen=false;
const warte=ms=>new Promise(r=>setTimeout(r,ms));
function satz(text,wer,id){
  return new Promise(fertig=>{
    const[h,r]=KLANG[wer]||KLANG.erz,dauer=500+text.length*68/r;let zu=false,uhr;
    const ende=()=>{if(zu)return;zu=true;clearTimeout(uhr);fertig()};
    if(!an||!syn||!window.SpeechSynthesisUtterance){uhr=setTimeout(ende,dauer);return}
    const u=halten=new SpeechSynthesisUtterance(text),v=stimmeFuer(wer);u.lang='de-DE';if(v)u.voice=v;u.pitch=h;u.rate=r;
    let los=false;u.onstart=()=>{los=true;gesprochen=true;X.stimmeOk?.()};u.onend=ende;
    u.onerror=e=>{if(id!==lauf||/interrupt|cancel/.test(e.error))return ende();if(!gesprochen)X.keineStimme?.();clearTimeout(uhr);uhr=setTimeout(ende,dauer)};
    uhr=setTimeout(()=>{if(!los&&!gesprochen)X.keineStimme?.();ende()},dauer*2+3500);
    syn.speak(u);
  });
}
/* Liest Zeilen nacheinander: {wer,text,vor,nach}. Ein neuer Aufruf bricht den alten ab. */
X.lies=async function(zeilen,{beginn,ende,fertig}={}){
  const id=++lauf;if(syn&&(syn.speaking||syn.pending)){syn.cancel();await warte(70)}
  for(const z of zeilen){
    if(id!==lauf)return false;
    z.vor?.();beginn?.(z);
    for(const s of klartext(z.sag||z.text).match(/[^.!?]+[.!?]*(\s|$)/g)||[]){if(!/[a-zäöüß0-9]/i.test(s))continue;await satz(s.trim().replace(/§/g,'.'),z.wer,id);if(id!==lauf)return false}
    ende?.(z);z.nach?.();await warte(220);
  }
  if(id!==lauf)return false;fertig?.();return true;
};
X.still=()=>{lauf++;syn?.cancel()};
X.ton=v=>{an=v};
/* iPhone und iPad erlauben Ton erst nach einem Tipp */
let ac;
X.entsperren=()=>{if(frei)return;frei=true;try{ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume?.()}catch{}try{if(syn&&an){const u=new SpeechSynthesisUtterance(' ');u.volume=0;u.lang='de-DE';syn.speak(u)}}catch{}};
X.klang=art=>{if(!ac||!an)return;const N={gut:[[659,0],[784,.1],[1047,.2]],falsch:[[330,0],[262,.16]],fund:[[880,0],[1319,.09]],sieg:[[523,0],[659,.13],[784,.26],[1047,.39],[784,.55],[1047,.68]]}[art]||[];
  for(const[f,t]of N){const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=art==='falsch'?'sine':'triangle';o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.16,s+.015);g.gain.exponentialRampToValueAtTime(.001,s+.34);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+.36)}};
X.klartext=klartext;
}
