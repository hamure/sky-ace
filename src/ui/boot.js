// ---------- boot ----------
function start(data){
  S.best=Math.max(loadBest(),data&&data.best||0);if(data&&Number.isInteger(data.sel))S.sel=clamp(data.sel,0,PLANES.length-1);
  setMode(data&&typeof data.two==='boolean'?data.two:loadTwo());showDiff();
  $('bestT').textContent=`최고 점수 ${S.best.toLocaleString()}`;
  buildBackground();initFx();updChunks();buildMenu();initTouch();render();requestAnimationFrame(loop);
}
if(window.claude&&window.claude.hot&&window.claude.hot.snapshot)window.claude.hot.snapshot(()=>({sel:S.sel,best:S.best,two:S.two}));
if(window.claude&&window.claude.hot&&window.claude.hot.ready)window.claude.hot.ready(start);else start((window.claude&&window.claude.hot&&window.claude.hot.data)||{});
