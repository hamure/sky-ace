// 스카이 에이스 — 배경 음악 (Web Audio로 그 자리에서 연주: 낮 / 밤 / 보스전, 불릿타임엔 느려짐)
'use strict';
const NOTE=n=>440*Math.pow(2,(n-69)/12);
const SONGS={
  day:{bpm:132,prog:[57,53,48,55],qual:['m','M','M','M'],bass:[0,null,0,null,12,null,0,7,0,null,0,null,12,null,7,null],arp:2,arpV:0.045,kick:[0,6,8],snare:[4,12],hat:0.5,lead:[12,null,15,null,19,null,17,15,null,12,null,10,12,null,null,null]},
  night:{bpm:100,prog:[57,52,53,55],qual:['m','m','M','M'],bass:[0,null,null,null,7,null,null,null,0,null,null,null,5,null,7,null],arp:4,arpV:0.035,kick:[0,10],snare:[],hat:0.25,pad:true},
  boss:{bpm:156,prog:[50,46,43,45],qual:['m','M','m','M'],bass:[0,0,12,0,0,0,12,0,0,0,12,0,0,12,10,7],arp:1,arpV:0.03,kick:[0,4,8,12],snare:[4,12],hat:1,lead:[12,null,null,13,12,null,10,null,12,null,null,15,13,null,12,null]}};
let musBus=null;const mus={on:false,song:'day',step:0,next:0};
function musInit(){if(!AC||musBus)return;musBus=AC.createGain();musBus.connect(master);applyMusVol();}
function applyMusVol(){if(musBus)musBus.gain.value=0.2*SET.music;}
function musicWant(){return S.boss&&S.boss.state==='fly'?'boss':S.night>0.5?'night':'day';}
function musicStart(){if(!AC)return;musInit();mus.on=true;mus.step=0;mus.song=musicWant();mus.next=AC.currentTime+0.15;}
function musicStop(){mus.on=false;}
function mNote(type,f,t,dur,vol,cut){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  if(cut){const f2=AC.createBiquadFilter();f2.type='lowpass';f2.frequency.value=cut;o.connect(f2).connect(g);}else o.connect(g);g.connect(musBus);o.start(t);o.stop(t+dur+0.03);}
function mKick(t,v){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+0.13);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.2);o.connect(g).connect(musBus);o.start(t);o.stop(t+0.22);}
function mNoise(t,dur,v,type,f){const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noise;fl.type=type;fl.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.connect(fl).connect(g).connect(musBus);s.start(t,Math.random()*1.5);s.stop(t+dur+0.02);}
function playStep(sg,step,t,sd){const s=step%16,bar=Math.floor(step/16)%sg.prog.length,root=sg.prog[bar],ch=sg.qual[bar]==='m'?[0,3,7,12]:[0,4,7,12];
  const b=sg.bass[s];if(b!=null)mNote('triangle',NOTE(root-24+b),t,sd*1.8,0.16,900);
  if(s%sg.arp===0){const i=(s/sg.arp)%8,seq=[0,1,2,3,2,1,2,3];mNote('square',NOTE(root+12+ch[seq[i]]),t,sd*0.9,sg.arpV,2400);}
  if(sg.lead&&bar%2===1&&sg.lead[s]!=null)mNote('sawtooth',NOTE(root+sg.lead[s]),t,sd*1.6,0.03,1800);
  if(sg.pad&&s===0)for(const k of [0,1,2])mNote('sine',NOTE(root+ch[k]),t,sd*15,0.035);
  if(sg.kick.includes(s))mKick(t,0.5);
  if(sg.snare.includes(s)){mNoise(t,0.13,0.18,'bandpass',1800);mNote('triangle',190,t,0.08,0.06);}
  if(sg.hat>=1||(sg.hat===0.5&&s%2===1)||(sg.hat===0.25&&s%4===2))mNoise(t,0.035,s%4===2?0.07:0.04,'highpass',7000);}
function musicTick(){if(!AC||!mus.on||!musBus||AC.state!=='running')return;const now=AC.currentTime;if(mus.next<now-0.25)mus.next=now+0.05;
  while(mus.next<now+0.12){if(mus.step%16===0)mus.song=musicWant();const sg=SONGS[mus.song],slow=S.btT>0||S.kc?0.6:1,sd=60/sg.bpm/4/slow;
    try{playStep(sg,mus.step,mus.next,sd);}catch(e){}mus.next+=sd;mus.step++;}}
