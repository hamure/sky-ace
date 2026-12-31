// ---------- sound (Web Audio) ----------
let AC=null,master=null,lpf=null,sfxBus=null,engBus=null,eng=null,noise=null,muted=false;const lastS={};
function initAudio(){if(AC){AC.resume&&AC.resume();return;}try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();lpf=AC.createBiquadFilter();lpf.type='lowpass';lpf.frequency.value=20000;master.connect(lpf).connect(AC.destination);sfxBus=AC.createGain();engBus=AC.createGain();sfxBus.connect(master);engBus.connect(master);applyVol();
  const len=AC.sampleRate*2;noise=AC.createBuffer(1,len,AC.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;}catch(e){AC=null;}}
function envG(t,peak,dur){const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+0.006);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);return g;}
function tone(type,f0,f1,dur,vol,delay=0){const t=AC.currentTime+delay,o=AC.createOscillator(),g=envG(t,vol,dur);o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(f1,20),t+dur);o.connect(g).connect(sfxBus);o.start(t);o.stop(t+dur+0.02);}
function nz(dur,vol,ft,f0,f1){const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=envG(t,vol,dur);s.buffer=noise;f.type=ft;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(f1,20),t+dur);s.connect(f).connect(g).connect(sfxBus);s.start(t,Math.random());s.stop(t+dur+0.05);}
function sfx(n){if(!AC||muted||S.mode==='menu')return;const now=performance.now(),gap={shoot:55,cannon:80,eshoot:90,shoot2:70,graze:45,hit:60,boom:70,flak:90,flakfire:120,hurt:90}[n]||0;if(gap&&now-(lastS[n]||0)<gap)return;lastS[n]=now;
  try{switch(n){case 'shoot':nz(0.06,0.12,'highpass',2400,900);break;case 'cannon':nz(0.13,0.28,'lowpass',1500,200);break;case 'eshoot':nz(0.05,0.05,'bandpass',1500,800);break;case 'shoot2':nz(0.05,0.07,'bandpass',3200,1600);break;
    case 'hit':tone('square',600,200,0.05,0.04);break;case 'hurt':nz(0.15,0.25,'lowpass',900,200);break;case 'boom':nz(0.55,0.5,'lowpass',900,60);break;
    case 'bigboom':nz(1.1,0.7,'lowpass',600,40);tone('sine',90,30,0.6,0.4);break;case 'thunder':nz(2.2,0.9,'lowpass',500,40);nz(0.25,0.5,'highpass',3000,800);break;
    case 'flak':nz(0.3,0.25,'lowpass',1200,150);break;case 'flakfire':nz(0.12,0.12,'lowpass',700,150);break;
    case 'stall':tone('square',880,880,0.12,0.07);tone('square',880,880,0.12,0.07,0.2);break;case 'pickup':tone('triangle',520,1040,0.25,0.15);break;
    case 'graze':tone('sine',1700,2600,0.07,0.05);break;case 'btOn':tone('sine',700,110,0.7,0.16);nz(0.5,0.12,'lowpass',1800,150);break;case 'btOff':tone('sine',160,640,0.35,0.1);break;
    case 'rumble':{const t=AC.currentTime,sr=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),o=AC.createOscillator(),og=AC.createGain();sr.buffer=noise;sr.loop=true;f.type='lowpass';f.frequency.setValueAtTime(120,t);f.frequency.linearRampToValueAtTime(900,t+1.5);
      g.gain.setValueAtTime(0.001,t);g.gain.linearRampToValueAtTime(0.5,t+1.45);g.gain.linearRampToValueAtTime(0.0001,t+1.52);o.type='sawtooth';o.frequency.setValueAtTime(38,t);o.frequency.linearRampToValueAtTime(95,t+1.5);og.gain.setValueAtTime(0.001,t);og.gain.linearRampToValueAtTime(0.18,t+1.45);og.gain.linearRampToValueAtTime(0.0001,t+1.52);
      sr.connect(f).connect(g).connect(sfxBus);o.connect(og).connect(sfxBus);sr.start(t);sr.stop(t+1.6);o.start(t);o.stop(t+1.6);}break;
    case 'sonicboom':nz(1.5,0.95,'lowpass',800,30);tone('sine',75,26,1.0,0.8);nz(0.18,0.55,'highpass',2600,900);break;case 'siren':for(let i=0;i<3;i++){tone('sawtooth',520,880,0.42,0.06,i*0.5);}break;
    case 'missile':nz(0.45,0.15,'bandpass',700,2400);break;
    case 'radio':nz(0.06,0.06,'bandpass',2200,1800);tone('square',1250,1250,0.05,0.025,0.05);tone('square',1650,1650,0.05,0.025,0.11);break;
    case 'combo':tone('triangle',660,660,0.08,0.09);tone('triangle',880,880,0.08,0.09,0.07);tone('triangle',1320,1320,0.14,0.09,0.14);break;
    case 'medal':tone('triangle',784,784,0.12,0.1);tone('triangle',988,988,0.12,0.1,0.11);tone('triangle',1175,1175,0.3,0.11,0.22);break;
    case 'dock':tone('sine',880,1760,0.18,0.12);tone('sine',1320,1320,0.25,0.08,0.12);break;
    case 'pop':nz(0.12,0.3,'highpass',1800,600);tone('sine',1200,300,0.15,0.08);break;
    case 'jump':tone('sine',320,900,0.16,0.08);break;
    case 'siren1':tone('sawtooth',600,900,0.3,0.05);break;
    case 'chain':tone('sawtooth',220,880,0.4,0.07);nz(0.6,0.3,'lowpass',700,60);break;
    case 'laser':tone('sawtooth',1900,500,0.22,0.07);tone('sine',2600,1200,0.18,0.05);nz(0.12,0.1,'highpass',3000,800);break;
    case 'bigLaser':tone('sawtooth',300,900,0.5,0.09);tone('sine',1400,700,1.4,0.06);nz(1.4,0.12,'bandpass',2200,900);break;
    case 'charge':tone('sine',300,1400,0.9,0.05);break;
    case 'rage':tone('sawtooth',110,55,0.8,0.12);tone('sawtooth',165,82,0.8,0.08);break;}}catch(e){}}
function toggleMute(){muted=!muted;$('mBtn').textContent=muted?'무음':'음';applyVol();}
function applyVol(){if(!AC)return;sfxBus.gain.value=0.43*SET.sfx;engBus.gain.value=0.3*SET.engine;master.gain.value=muted?0:1;applyMusVol();}
function muteAll(on){if(!AC)return;const t=AC.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(on?0:(muted?0:1),t);}
function engineOn(){if(!AC||eng)return;try{const o=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain(),ns=AC.createBufferSource(),nf=AC.createBiquadFilter(),ng=AC.createGain();
  o.type='sawtooth';o2.type='square';o.frequency.value=60;o2.frequency.value=30;f.type='lowpass';f.frequency.value=380;g.gain.value=0.0001;o.connect(f);o2.connect(f);f.connect(g).connect(engBus);
  ns.buffer=noise;ns.loop=true;nf.type='bandpass';nf.frequency.value=700;nf.Q.value=0.6;ng.gain.value=0.0001;ns.connect(nf).connect(ng).connect(engBus);o.start();o2.start();ns.start();eng={o,o2,ns,g,ng,nf};}catch(e){eng=null;}}
function engineOff(){if(!eng||!AC)return;const e=eng,t=AC.currentTime;eng=null;try{e.g.gain.setTargetAtTime(0.0001,t,0.08);e.ng.gain.setTargetAtTime(0.0001,t,0.08);setTimeout(()=>{try{e.o.stop();e.o2.stop();e.ns.stop();}catch(_){}} ,500);}catch(_){}}
function engineUpd(){if(!eng||!AC)return;const p=player,t=AC.currentTime,pl=p&&p.alive&&p instanceof Player,sn=pl&&p.sonic;let f=0,v=0;
  if(pl){f=55+p.speed*9;v=0.5;}else if(p&&p.alive&&p.type==='rover'){f=40+Math.abs(p.v)*20;v=0.4;}
  if(S.btT>0)f*=0.6;if(sn&&sn.ph==='charge')f*=1+sn.t/90;
  eng.o.frequency.setTargetAtTime(Math.max(30,f),t,0.08);eng.o2.frequency.setTargetAtTime(Math.max(20,f/2),t,0.08);eng.g.gain.setTargetAtTime(v||0.0001,t,0.15);
  eng.ng.gain.setTargetAtTime(pl?Math.min(0.5,0.08+p.speed*0.03)+(sn&&sn.ph==='sup'?0.3:0):0.04,t,0.2);eng.nf.frequency.setTargetAtTime(500+(pl?p.speed*60:0),t,0.2);
  lpf.frequency.setTargetAtTime(S.btT>0||S.kc?900:20000,t,0.1);}

