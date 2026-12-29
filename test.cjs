// Run from repository root with jsdom 26 installed.
const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const html=read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,url)=>url.startsWith('.')?'<script>'+read(url.split('?')[0])+'</script>':'');
for(const mode of ['dumbbell','bodyweight']){
 let data={strengthSettings:JSON.stringify({mode,weights:[3,5],strengthAnchorType:'A'}),strengthProgress:'{"curl":{"weight":5}}'};
 for(const [day,key] of [...'AUWBFAS'].entries()){
 const date=new Date(2026,11,28+day,12).getTime();
 function boot(){
 const dom=new JSDOM(html,{url:'https://example.org/',runScripts:'dangerously',beforeParse(w){
 w.Date=class extends Date{constructor(...a){super(...(a.length?a:[date]))}static now(){return date}};
 w.matchMedia=()=>({matches:false});
 Object.assign(w.localStorage,data);
 }});
 return dom.window;
 }
 let w=boot();
 const $=sel=>w.document.querySelector(sel),run=s=>w.eval(s);
 assert.equal(run('currentWorkoutKey'),key);
 run('renderPlan()');
 assert.equal(w.document.querySelectorAll('.day').length,7);
 const before=run('JSON.stringify(progress)');
 if(key==='U'){
   const legacy={...data};
   const active=run('currentState().activeSession');
   for(const id of Object.keys(active.sessionState).slice(4)) delete active.sessionState[id];
   const first=Object.values(active.sessionState)[0];
   first.done=[true,false];first.prescribedSets=2;
   data={...legacy,strengthActiveSessionV1:JSON.stringify(active)};
   w.close();w=boot();assert($('.donebtn.done'));assert.equal(w.document.querySelectorAll('.donebtn').length,2);
   w.close();data={...legacy,strengthHistory:JSON.stringify([{date:new Date(date).toISOString(),workout:'手臂＋核心｜短版',mode,items:[]}])};
   w=boot();assert.equal($('#todayPill').textContent,'✓ DONE');w.close();data=legacy;w=boot();
 }
 const n=run('currentWorkout().exercises.length');
 for(let i=0;i<n;i++){
 assert($('.illustration svg'));
 $('#detailBtn').click();
 assert(!$('#tutorialContent').textContent.includes('undefined'));
 if($('#workClock')){
 $('#workClock').click();assert($('#workClock').textContent.includes('停止'));$('#workClock').click();
 }
 if(i===0){
 $('.donebtn').click();data={...w.localStorage};w.close();w=boot();assert($('.donebtn.done'));
 }
 while($('.donebtn:not(.done)')) $('.donebtn:not(.done)').click();
 $('[data-feedback=good]').click();$('#nextBtn').click();
 }
 $('#finishHomeBtn').click();
 assert.equal($('#todayPill').textContent,'✓ DONE');
 assert.equal(run('history.length'),day+1);
 assert(!run('currentState().activeSession'));
 if(!'AB'.includes(key)) assert.equal(run('JSON.stringify(progress)'),before);
 w.stale=JSON.parse(data.strengthActiveSessionV1);
 assert.equal(run('mergeStates({activeSession:window.stale},currentState()).activeSession'),null);
 assert(!run('makeSummary(history[0])').includes('undefined'));
 data={...w.localStorage};w.close();
 console.log(mode,key,n);
 }
}
