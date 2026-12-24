/* Vorlesen: Für jeden Satz liegt eine Aufnahme in ton/. Fehlt eine (zum Beispiel nach einer Textänderung), spricht die Stimme des Geräts. */
{
const X=window.Spuernasen,syn=window.speechSynthesis;
const STILLE='data:audio/wav;base64,UklGRkQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';

/* Text so umschreiben, dass er sich gut anhört */
function klartext(t){
  return t.replace(/<br>/g,'. ').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ')
    .replace(/(\d+)–(\d+):30 Uhr/g,'$1 bis $2 Uhr 30').replace(/(\d+):00 Uhr/g,'$1 Uhr').replace(/(\d+):00/g,'$1').replace(/(\d+):(\d\d) Uhr/g,'$1 Uhr $2').replace(/(\d+):(\d\d)/g,'$1 Uhr $2')
    .replace(/×/g,'mal').replace(/ \+ /g,' plus ').replace(/ = \?/g,' sind?').replace(/ = /g,' sind ').replace(/\(gähn\)/,'Uaaah')
    .replace(/[„“”]/g,'').replace(/ – /g,', ').replace(/ … /g,', ').replace(/ ?…/g,'.').replace(/\s+/g,' ').trim();
}
/* Dateiname einer Aufnahme: Prüfsumme aus Sprecher und Text */
function datei(wer,text){let h=0x811c9dc5;for(const b of new TextEncoder().encode(wer+'|'+text)){h^=b;h=Math.imul(h,0x01000193)>>>0}return'ton/'+h.toString(16).padStart(8,'0')+'.mp3'}

/* Zwei feste Audio-Elemente. Safari erlaubt späteres Abspielen nur Elementen, die einmal direkt beim Antippen liefen. */
const mund=new Audio(),glocke=new Audio(),knaller=[new Audio(),new Audio(),new Audio(),new Audio()];for(const a of[mund,glocke,...knaller]){a.preload='auto';a.setAttribute('playsinline','')}
let lauf=0,an=true,frei=false,abbruch=null;
X.entsperren=()=>{if(frei)return;frei=true;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  for(const a of[mund,glocke,...knaller]){a.src=STILLE;a.play()?.catch(()=>{})}
};
/* Aufnahmen vorab laden. Als Blob, weil Safari Ton sonst nur von Servern mit Teilabruf spielt. */
const lager=new Map();
const hole=d=>{if(!lager.has(d))lager.set(d,/^http/.test(location.protocol)?fetch(d).then(r=>{if(!r.ok)throw Error(r.status);return r.blob()}).then(b=>URL.createObjectURL(b.type.startsWith('audio')?b:new Blob([b],{type:'audio/mpeg'}))).catch(()=>{lager.delete(d);return d}):Promise.resolve(d));return lager.get(d)};
const teile=z=>[].concat(z.sag||z.text).map(klartext).filter(t=>/[a-zäöüß0-9]/i.test(t));
X.vorladen=zeilen=>{for(const z of zeilen)for(const t of teile(z))hole(datei(z.wer,t))};

const warte=ms=>new Promise(r=>setTimeout(r,ms));
async function satz(text,wer,id){
  const dauer=700+text.length*72;
  if(!an)return warte(dauer);
  const url=await hole(datei(wer,text));if(id!==lauf)return;
  const wie=await new Promise(fertig=>{
    let uhr;const ende=w=>{clearTimeout(uhr);mund.onended=mund.onerror=mund.onplaying=null;abbruch=null;fertig(w)};
    abbruch=()=>{mund.pause();ende('ab')};
    mund.onended=()=>ende('ok');mund.onerror=()=>ende('fehlt');
    mund.onplaying=()=>{clearTimeout(uhr);uhr=setTimeout(()=>ende('ok'),((mund.duration||dauer/500)-mund.currentTime)*1000+2500)};
    uhr=setTimeout(()=>ende('fehlt'),6000);
    mund.src=url;mund.play()?.catch(e=>{if(e.name==='NotAllowedError'){ende('gesperrt')}else if(e.name!=='AbortError')ende('fehlt')});
  });
  if(id!==lauf)return;
  if(wie==='gesperrt'){frei=false;X.gesperrt?.();return}
  if(wie==='fehlt')await geraet(text,id);
}
/* Notlösung: Stimme des Geräts */
function geraet(text,id){return new Promise(fertig=>{
  const dauer=700+text.length*72;if(!syn||!window.SpeechSynthesisUtterance)return setTimeout(fertig,dauer);
  const u=X.letzte=new SpeechSynthesisUtterance(text.replace(/god jul/gi,'Guh Jühl')),v=syn.getVoices().find(v=>/^de/i.test(v.lang)),uhr=setTimeout(()=>ende(),dauer*2+2000),ende=()=>{clearTimeout(uhr);abbruch=null;fertig()};
  u.lang='de-DE';if(v)u.voice=v;u.onend=u.onerror=ende;abbruch=()=>{syn.cancel();ende()};syn.speak(u)})}

/* Liest Zeilen nacheinander: {wer,text,sag,vor,nach}. Ein neuer Aufruf bricht den alten ab. */
X.lies=async function(zeilen,{beginn,ende,fertig}={}){
  X.still();const id=lauf;X.vorladen(zeilen);
  for(const z of zeilen){
    if(id!==lauf)return false;
    z.vor?.();beginn?.(z);
    for(const s of teile(z)){await satz(s,z.wer,id);if(id!==lauf)return false}
    ende?.(z);z.nach?.();await warte(260);
  }
  if(id!==lauf)return false;fertig?.();return true;
};
X.still=()=>{lauf++;abbruch?.()};
X.ton=v=>{an=v;if(!v)glocke.pause()};
X.klang=async art=>{if(!an||!frei)return;const u=await hole('ton/klang-'+art+'.mp3');glocke.src=u;glocke.play()?.catch(()=>{})};
/* Knallerbsen: vier Elemente im Wechsel, damit schnelle Würfe sich überlagern können */
let kn=0;const knallDatei=i=>'ton/klang-knall'+(i%3+1)+'.mp3';
X.knallLaden=()=>{for(let i=0;i<3;i++)hole(knallDatei(i))};
X.knall=async()=>{if(!an||!frei)return;const i=kn++,a=knaller[i%4],u=await hole(knallDatei(i));if(a.src!==u)a.src=u;else a.currentTime=0;a.play()?.catch(()=>{})};
Object.assign(X,{klartext,datei,teile});
}
