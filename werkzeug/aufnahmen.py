"""Erzeugt die Sprachaufnahmen in ton/ mit Supertonic 3 (sherpa-onnx).
Aufruf: aufnahmen.py <Modellordner> <saetze.json> <Zielordner> [Teil Teile]
saetze.json: Liste aus [Sprecher, Text, Datei], wie sie stimme.js mit klartext() und datei() bildet."""
import sys,json,re,os,subprocess
import numpy as np,sherpa_onnx as s
# Stimme im Modell, Tempo, Tonhöhe in Halbtönen
WER={'erz':(4,.95,0),'madita':(3,.97,3.2),'linus':(5,1.0,.5),'regina':(2,.96,-.5),'frank':(6,.92,-.4),'henk':(8,.98,0),'maren':(0,.98,0),'christiane':(1,1.0,.6),'nils':(9,.95,-1.2)}
E1='null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'.split()
Z10={2:'zwanzig',3:'dreißig',4:'vierzig',5:'fünfzig'}
def zahl(n):
    if n<20:return E1[n]
    a,b=divmod(n,10);return Z10[a] if not b else ('ein' if b==1 else E1[b])+'und'+Z10[a]
BUCH=dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ','Ah Beh Zeh Deh Eh Eff Geh Hah Ih Jott Kah Ell Emm Enn Oh Peh Kuh Err Ess Teh Uh Vau Weh Iks Üpsilon Zett'.split()))
def lautschrift(t):
    t=re.sub(r'god jul','Guh Jühl',t,flags=re.I).replace('Hej då','Hej doh').replace('Uaaah','uaah')
    t=t.replace(', es hat die ','. Es hat die ');t=re.sub(r'^Richtig, ([A-Z])!$',r'Richtig, das \1!',t)
    t=re.sub(r'\b(das|ist|Richtig,) ([A-Z])\b',lambda m:m[1]+' '+BUCH[m[2]],t)
    t=re.sub(r'\d+',lambda m:zahl(int(m[0])),t);t=t.replace('(',', ').replace(')','').replace(' ,',',')
    t=t[0].upper()+t[1:];return t if t[-1] in '.!?' else t.rstrip(':')+'.'
if __name__=='__main__':
    m,liste,ziel=sys.argv[1:4];teil,n=map(int,sys.argv[4:6] or (0,1));f=lambda x:os.path.join(m,x)
    tts=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=s.OfflineTtsSupertonicModelConfig(duration_predictor=f('duration_predictor.onnx'),text_encoder=f('text_encoder.onnx'),vector_estimator=f('vector_estimator.onnx'),vocoder=f('vocoder.onnx'),tts_json=f('tts.json'),unicode_indexer=f('unicode_indexer.bin'),voice_style=f('voice.bin')),num_threads=1)))
    for wer,text,datei in json.load(open(liste))[teil::n]:
        aus=os.path.join(ziel,os.path.basename(datei))
        if os.path.exists(aus):continue
        sid,tempo,ht=WER[wer];g=s.GenerationConfig();g.sid=sid;g.speed=tempo;g.num_steps=12;g.extra={'lang':'de'}
        a=tts.generate(lautschrift(text),g);k=2**(ht/12);r=a.sample_rate
        af=(f'asetrate={int(r*k)},aresample={r},atempo={1/k:.5f},' if ht else '')+'silenceremove=start_periods=1:start_threshold=-58dB,loudnorm=I=-16:TP=-1.5:LRA=9,adelay=50,apad=pad_dur=0.12'
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(r),'-ac','1','-i','-','-af',af,'-ar','44100','-ac','1','-b:a','56k','-map_metadata','-1',aus],input=np.array(a.samples,dtype=np.float32).tobytes(),check=True)
        print(datei,flush=True)
