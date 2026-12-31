// ---------- 랭킹 (지금은 이 기기에 저장 · 나중에 DB로 바꿀 때 Records만 교체) ----------
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Records={key:'skyace_records',
  async list(){try{const a=JSON.parse(localStorage.getItem(this.key)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}},
  async add(rec){const a=await this.list();a.push(rec);a.sort((x,y)=>(y.score||0)-(x.score||0));try{localStorage.setItem(this.key,JSON.stringify(a.slice(0,100)));}catch(e){}return {all:a.indexOf(rec)+1,mode:a.filter(x=>x.mode===rec.mode).indexOf(rec)+1};},
  async clear(){try{localStorage.removeItem(this.key);}catch(e){}}};
let rankMode='all',rankHi=null,clrT=0;
async function showRank(hi){if(hi!==undefined)rankHi=hi;const all=await Records.list(),list=all.filter(q=>rankMode==='all'||q.mode===rankMode).slice(0,10);
  $('rankBody').innerHTML=list.length?list.map((q,i)=>`<tr class="${q.id===rankHi?'me':''}"><td class="n">${i+1}</td><td>${esc(q.name)}</td><td class="n">${(Number(q.score)||0).toLocaleString()}</td><td>${esc(q.mode)}</td><td>${esc(q.diff||'보통')}</td><td>${esc(q.plane)}</td><td class="n">${Number(q.wave)|0}</td><td class="n">${Number(q.kills)|0}</td><td class="n">${Number(q.bosses)|0}</td><td class="n">${fmtT(Number(q.time)||0)}</td><td>${esc(q.date)}</td></tr>`).join('')
    :'<tr><td colspan="11" class="em">아직 기록이 없어요. 출격해서 첫 기록을 남겨 보세요.</td></tr>';
  document.querySelectorAll('#rankTabs .md').forEach(b=>b.classList.toggle('on',b.dataset.m===rankMode));$('rank').classList.remove('hidden');}
document.querySelectorAll('#rankTabs .md').forEach(b=>b.onclick=()=>{rankMode=b.dataset.m;showRank();});
$('rankBtn').onclick=()=>{rankMode='all';showRank(null);};$('rankClose').onclick=()=>$('rank').classList.add('hidden');
$('rankClear').onclick=async()=>{if(Date.now()-clrT>3000){clrT=Date.now();$('rankClear').textContent='한 번 더 누르면 삭제';setTimeout(()=>{$('rankClear').textContent='기록 지우기';},3000);return;}clrT=0;await Records.clear();$('rankClear').textContent='기록 지우기';showRank(null);};
const pad2=n=>String(n).padStart(2,'0');
$('saveBtn').onclick=async()=>{if($('saveBtn').disabled)return;const nm=($('rankName').value.trim()||'파일럿').slice(0,10);try{localStorage.setItem('skyace_name',nm);}catch(e){}const d=new Date();
  const rec={id:Date.now()+'-'+Math.floor(Math.random()*1e6),name:nm,score:S.score,kills:S.kills,time:Math.round(S.time),wave:S.level,bosses:S.bossKills,plane:S.lastPlane,mode:S.two?'2P':'1P',diff:DF().n,date:`${d.getFullYear()}.${pad2(d.getMonth()+1)}.${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`};
  $('saveBtn').disabled=true;const rk=await Records.add(rec);$('saveMsg').textContent=`전체 ${rk.all}위 · ${rec.mode} ${rk.mode}위로 저장했어요`;rankMode='all';showRank(rec.id);};
$('rankName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('saveBtn').click();}});

