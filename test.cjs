// Run from repository root with jsdom 26 installed.
const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const html=read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,url)=>url.startsWith('.')?'<script>'+read(url.split('?')[0])+'</script>':'');
for(const mode of ['dumbbell','bodyweight']){
 let data={strengthSettings:JSON.stringify({mode,weights:[3,5],strengthAnchorType:'A'}),strengthProgress:'{"curl":{"weight":5}}'};
 for(const [day,key] of [...'AUWBFASBUWAFBS'].entries()){
 let date=new Date(2026,11,28+day,12).getTime();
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
 if(key==='U'&&day===1){
   const legacy={...data};
   const old=run('currentState().activeSession');
   old.version=4;
   const id=mode==='dumbbell'?'aux_curl':'aux_bw_triceps';
   old.sessionState={[id]:{done:[true,false],prescribedSets:2}};
   data={...legacy,strengthActiveSessionV1:JSON.stringify(old)};
   w.close();w=boot();assert($('.donebtn.done'));assert.equal(w.document.querySelectorAll('.donebtn').length,2);
   w.close();data={...legacy,strengthHistory:JSON.stringify([{date:new Date(date).toISOString(),workout:'手臂＋核心｜短版',mode,items:[]}])};
   w=boot();assert.equal($('#todayPill').textContent,'✓ DONE');w.close();data=legacy;w=boot();
 }
 let added=0;
 const n=run('currentWorkout().exercises.length');
 const exercises=run('currentWorkout().exercises');
 assert.equal(new Set(exercises.map(e=>e.id)).size,n);
 assert.deepEqual([...new Set(exercises.map(e=>e.stage))],['暖身','正式訓練','收操']);
 if(key==='U')assert.equal(run('currentWorkout().variant'),day===8?'recovery':'standard');
 if('AB'.includes(key))assert.equal(exercises.filter(e=>!e.fixed).reduce((s,e)=>s+e.sets,0),day<7?15:18);
 for(let i=0;i<n;i++){
 assert($('#workClock'));
 assert.equal(run('activeIndex'),i);
 assert.equal($('.phase-strip .selected').textContent.split(' ')[0],exercises[i].stage);
 assert($('.illustration svg'));
 assert.equal($('.exercise-name h2').textContent,exercises[i].zh);
 assert(run('!!tutorialLibrary[tutorialKeyFor(prescribedExerciseAt(activeIndex))]'));
 $('#detailBtn').click();
 assert(!$('#tutorialContent').textContent.includes('undefined'));
 if($('#workClock')){
 $('#workClock').click();assert($('#workClock').textContent.includes('暫停'));$('#workClock').click();
 }
 if(day===0 && i===0){
   $('#resetClock').click();$('#workClock').click();
   date+=10000;run('renderWorkout()');
   assert.match($('#workClock').textContent,/01:50/);
   $('#totalTime').click();date+=30000;run('renderWorkout()');
   assert.match($('#workClock').textContent,/01:50/);
   assert.match($('#totalTime').textContent,/00:10/);
   $('#workClock').click();date+=110000;run('renderWorkout()');
   assert.match($('#workClock').textContent,/時間到/);
 }
 if(day===0 && exercises[i].svg==='chest'){
   $('#resetClock').click();$('#workClock').click();
   date+=30000;data={...w.localStorage};w.close();w=boot();
   assert.match($('#workClock').textContent,/第 2 側 · 00:30/);
   date+=30000;run('renderWorkout()');assert.match($('#workClock').textContent,/時間到/);
 }
 if(day===0&&exercises[i].svg==='squat'){
   $('#resetClock').click();$('#workClock').click();date+=12000;run('renderWorkout()');
   assert.match($('#workClock').textContent,/00:12/);
 }
 if(i===0){
 $('.donebtn').click();data={...w.localStorage};w.close();w=boot();assert($('.donebtn.done'));
 }
 while($('.donebtn:not(.done)')) $('.donebtn:not(.done)').click();
 if(!exercises[i].fixed) $('[data-feedback=good]').click();
 const boundary=exercises[i].stage==='正式訓練' && exercises[i+1]?.stage==='收操';
 if(boundary){
   const expectedCool=['A','B'].includes(key)?300:360;
   assert.equal(run('cooldownSeconds(currentWorkout())'),expectedCool);
   const estimate=[2648,2308,2504,2465,2411,2648,2458,2505,2413,2504,2730,2411,2505,2458][day];
   const projected=mode==='dumbbell'?estimate:[2640,2639,2999,3100,2400,2600,2420][day%7];
   w.seconds=projected-expectedCool;
   run('Object.assign(sessionClockState(),{totalStart:Date.now(),totalMs:window.seconds*1000})');
   $('#nextBtn').click();
   const extra=Math.max(0,2640-projected);
   assert.equal(!!$('#fillPlay'),extra>0);
   if(extra){
     assert.equal(run('sessionClockState().fill.limit'),extra);
     assert($('#fillArt svg'));$('#detailBtn').click();
     assert.match($('#tutorialContent').textContent,/左右併步/);
     $('#closeTutorialBtn').click();
     if(mode==='bodyweight'){
       $('#fillSkip').click();
     }else{
       $('#fillPlay').click();
       if(day===1){
         date+=20000;$('#fillPlay').click();
         date+=50000;data={...w.localStorage};w.close();w=boot();
         assert.equal($('#fillClock').textContent,'00:40');
         $('#fillPlay').click();
         date+=40000;run('renderWorkout()');
         assert.equal($('#fillName').textContent,'交替腳跟點地');
         assert($('#fillArt svg'));$('#detailBtn').click();
         assert.match($('#tutorialContent').textContent,/交替腳跟點地/);
         $('#closeTutorialBtn').click();
         date+=60000;data={...w.localStorage};w.close();w=boot();
         assert.equal($('#fillName').textContent,'原地踏步');
         date+=(extra-120)*1000;
       }else date+=extra*1000;
       run('renderWorkout()');
       added=Math.ceil(extra/60);
       assert.equal(run('sessionSeconds(sessionClockState())')+expectedCool,2640);
       assert.equal(run('fillItems(sessionClockState().fill).reduce((n,e)=>n+e.target,0)'),extra);
     }
   }
   assert.equal($('.phase-strip .selected').textContent.split(' ')[0],'收操');
   $('#prevBtn').click();$('#nextBtn').click();assert(!$('#fillPlay'));
 }else $('#nextBtn').click();
 }
 $('#finishHomeBtn').click();
 assert.equal($('#todayPill').textContent,'✓ DONE');
 assert.equal(run('history.length'),day+1);
 assert(!run('currentState().activeSession'));
 if(!'AB'.includes(key)) assert.equal(run('JSON.stringify(progress)'),before);
 w.stale=JSON.parse(data.strengthActiveSessionV1);
 assert.equal(run('mergeStates({activeSession:window.stale},currentState()).activeSession'),null);
 assert.equal(run('history[0].items.length'),n+added);
 assert(!run('makeSummary(history[0])').includes('undefined'));
 data={...w.localStorage};w.close();
 console.log(mode,key,n);
 }
}
