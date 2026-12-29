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
 if(day===0){
   for(const [limit,lengths] of [[0,[]],[9,[9]],[60,[60]],[61,[61]],[74,[74]],[75,[60,15]],[120,[60,60]],[134,[60,74]],[135,[60,60,15]],[302,[60,60,60,60,62]]]){
     assert.deepEqual(Array.from(w.fillItems({limit,spent:limit*1000,closed:true}),x=>x.target),lengths);
   }
   assert.deepEqual(Array.from(w.fillItems({limit:135,spent:122000,closed:true}),x=>x.target),[60,60,2]);
 }
 const before=run('JSON.stringify(progress)');
 if(key==='U'&&day===1){
   const legacy={...data};
   const old=run('currentState().activeSession');
   const previous=JSON.parse(JSON.stringify(old));
   previous.version=5;previous.sessionState={v19_U0_march:{done:[true],prescribedSets:1}};
   delete previous.sessionState.v19_U1_wallHinge;
   previous.sessionState.v19_U0_march.done[0]=true;
   previous.activeIndex=1;
   data={...legacy,strengthActiveSessionV1:JSON.stringify(previous)};
   w.close();w=boot();
   assert.equal(run('activeIndex'),1);
   assert(!run('currentWorkout().exercises.some(e=>e.svg==="scapWall")'));
   old.version=4;
   const id=mode==='dumbbell'?'aux_curl':'aux_bw_triceps';
   old.sessionState={[id]:{done:[true,false],prescribedSets:2}};
   data={...legacy,strengthActiveSessionV1:JSON.stringify(old)};
   w.close();w=boot();assert($('.donebtn.done'));assert.equal(w.document.querySelectorAll('.donebtn').length,2);
   w.close();data={...legacy,strengthHistory:JSON.stringify([{date:new Date(date).toISOString(),workout:'手臂＋核心｜短版',mode,items:[]}])};
   w=boot();assert.equal($('#todayPill').textContent,'✓ DONE');w.close();data=legacy;w=boot();
 }
 let added=0;
 if(key==="U"){
   const drills=run('currentWorkout().exercises.filter(e=>["scapWall","wallHinge"].includes(e.svg))');
   assert.equal(drills.length,2);
   for(const e of drills)assert(e.fixed&&e.isTime&&e.target===45&&e.sets===2&&e.rest===30);
 }
 if(mode==='dumbbell'){
   const expected=[2715,2715,2685,2715,2685,2715,2685,2875,2715,2685,2952,2685,2875,2685];
   assert.equal(run('plannedDuration().total'),expected[day]);
   assert.equal(run('plannedDuration().fill'),[243,226,154,203,125,243,102,0,173,154,0,125,0,102][day]);
   if(day===0){
     const dose={weight:4,target:12,min:8,max:12};
     assert.equal(w.recommendDose(dose,'light').weight,5.5);
     assert.equal(w.recommendDose(dose,'failed').weight,3);
     assert.equal(w.recommendDose({...dose,bottle:true,weight:0.5},'light').weight,0.5);
   }
 }
 const n=run('currentWorkout().exercises.length');
 const exercises=run('currentWorkout().exercises');
 assert.equal(new Set(exercises.map(e=>e.id)).size,n);
 assert.deepEqual([...new Set(exercises.map(e=>e.stage))],['暖身','正式訓練','收操']);
 if(key==='U')assert.equal(run('currentWorkout().variant'),day===8?'recovery':'standard');
 if('AB'.includes(key)&&mode==='dumbbell'){
   const main=exercises.filter(e=>e.stage==='正式訓練');
   assert.equal(main.reduce((s,e)=>s+e.sets,0),day<7?(key==="B"?19:17):21);
   const push=main.find(e=>e.id==='v12_pushup');
   if(key==='B'){
     assert.deepEqual([push.sets,push.target],day<7?[2,8]:[3,6]);
     assert.equal(run('sessionState.v12_pushup.prescribedTarget'),day<7?8:6);
   }else assert.equal(run('sessionState.v12_floorpress.prescribedWeight'),day<7?3:4);
   assert.deepEqual(Array.from(main.filter(e=>e.weight&&!e.bottle),e=>e.weight),day<7?(key==='A'?[4,4,3,2.5,2.5]:[4,2.5,2.5,2.5]):(key==='A'?[5.5,4,4,3,2.5]:[4,3,2.5,2.5]));
   assert(main.some(e=>e.svg==='lateral'&&e.weight===0.5));
   assert(main.some(e=>e.svg==='rdl'&&e.weight===(day<7?2.5:3)));
 }
 if(mode==='bodyweight')assert(exercises.every(e=>e.weight===0));
 if(key==='U')assert.equal(exercises.some(e=>e.svg==='reverseFly'),day===1);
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
 if(exercises[i].svg==='kneeSide'){
   const t=day===1?15:20;
   assert.equal(exercises[i].target,t);
   $('#resetClock').click();$('#workClock').click();date+=t*1000;run('renderWorkout()');
   assert.match($('#workClock').textContent,/換側/);date+=5000;run('renderWorkout()');
   assert.match($('#workClock').textContent,/第 2 側/);date+=t*1000;run('renderWorkout()');
   assert.match($('#workClock').textContent,/時間到/);
 }
 if(exercises[i].guided&&day===7&&exercises[i].svg==='row'){
   $('#resetClock').click();$('#takeAdvice').click();
   assert.equal(run('prescribedExerciseAt(activeIndex).target'),10);
   data={...w.localStorage};w.close();w=boot();
   assert.equal(run('prescribedExerciseAt(activeIndex).target'),10);
   $('#restoreDose').click();
   assert.equal(run('prescribedExerciseAt(activeIndex).target'),12);
 }
 if(exercises[i].guided&&exercises[i].fallback){
   $('#resetClock').click();$('#lighterDose').click();
   assert.equal(run('prescribedExerciseAt(activeIndex).weight'),exercises[i].fallback);
   $('#restoreDose').click();
   assert.equal(run('prescribedExerciseAt(activeIndex).weight'),exercises[i].weight);
 }
 if(['scapWall','wallHinge'].includes(exercises[i].svg)){
   $('#resetClock').click();$('#workClock').click();date+=45000;run('renderWorkout()');
   assert.match($('#workClock').textContent,/時間到/);
   $('.donebtn').click();
   assert.equal(run('restEndsAt-Date.now()'),30000);
   run('showRestUI()');$('#plusRest').click();assert.equal(run('restEndsAt-Date.now()'),45000);
   $('#minusRest').click();assert.equal(run('restEndsAt-Date.now()'),30000);
   run('stopRest()');
 }
 if(day===0 && i===0){
   $('#resetClock').click();$('#workClock').click();
   date+=10000;run('renderWorkout()');
   assert.match($('#workClock').textContent,/02:20/);
   $('#totalTime').click();date+=30000;run('renderWorkout()');
   assert.match($('#workClock').textContent,/02:20/);
   assert.match($('#totalTime').textContent,/00:10/);
   $('#workClock').click();date+=140000;run('renderWorkout()');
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
 if(exercises[i].guided){
   $('#stopEarly').click();assert.match($('#stopEarly').textContent,/取消/);
   $('#stopEarly').click();
 }
 while($('.donebtn:not(.done)')) $('.donebtn:not(.done)').click();
 if(!exercises[i].fixed) $('[data-feedback=good]').click();
 if(exercises[i].guided){
   for(const choice of ['light','heavy','hard','good']){
     $('[data-feedback='+choice+']').click();
     assert($('#doseAdvice').textContent.includes('下次建議'));
   }
 }
 const boundary=exercises[i].stage==='正式訓練' && exercises[i+1]?.stage==='收操';
 if(boundary){
   const expectedCool=300;
   assert.equal(run('cooldownSeconds(currentWorkout())'),expectedCool);
   const estimate=[2397,2414,2471,2437,2500,2397,2523,2800,2452,2471,2877,2500,2800,2523][day];
   const projected=mode==='dumbbell'?estimate:[2640,2639,2637,2626,2625,2622,2622][day%7];
   w.seconds=projected-expectedCool;
   run('Object.assign(sessionClockState(),{totalStart:Date.now(),totalMs:window.seconds*1000})');
   $('#nextBtn').click();
   const extra=2640-projected>=15?2640-projected:0;
   assert.equal(!!$('#fillPlay'),extra>0);
   if(extra){
     assert.equal(run('sessionClockState().fill.limit'),extra);
     assert($('#fillArt svg'));$('#detailBtn').click();
     assert.match($('#tutorialContent').textContent,/左右併步/);
     $('#closeTutorialBtn').click();
     if(mode==='bodyweight'){
       if(day%7===4){
         assert.equal($('#fillClock').textContent,'00:15');
         $('#fillPlay').click();date+=2000;run('renderWorkout()');
         assert.equal($('#fillClock').textContent,'00:13');
         $('#fillSkip').click();added=1;
       }else if(day%7===5){
         date+=15000;run('renderWorkout()');
         assert(!$('#fillPlay'));
       }else{
         date+=4000;$('#fillPlay').click();
         assert(!$('#fillPlay'));
       }
     }else{
       $('#fillPlay').click();
       if(day===2){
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
       }else if(day===3){
         assert.equal(extra,203);
         date+=180000;run('renderWorkout()');
         assert.equal($('#fillClock').textContent,'00:23');
         assert.match($('#fillRemaining').textContent,/接著收操/);
         date+=10000;data={...w.localStorage};w.close();w=boot();
         assert.equal($('#fillName').textContent,'左右併步');
         assert.equal($('#fillClock').textContent,'00:13');
         date+=13000;
       }else date+=extra*1000;
       run('renderWorkout()');
       added=Math.ceil(extra/60)-(extra>60&&extra%60>0&&extra%60<15?1:0);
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
