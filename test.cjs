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
 const pick=k=>$(' [data-condition="'+k+'"]').click();
 if(day===0){
   pick('red');assert(!$('#workClock'));
   pick('orange');assert.equal(w.plannedDuration().fill,0);
   assert(w.currentWorkout().exercises.some((e,i)=>w.prescribedExerciseAt(i).sets<e.sets));
   pick('yellow');assert(w.limited());
   const form=$('#reviewForm');
   for(const [k,v] of Object.entries({kg:46,power:'8',neck:0,pose:'ok'}))form.elements[k].value=v;
   form.requestSubmit();form.requestSubmit();assert.equal(JSON.parse(w.localStorage.strengthReviews).length,1);
 }
 pick('green');
 assert(w.plannedDuration().total>=2400&&w.plannedDuration().total<=3000);
 console.log("green",mode,day,w.plannedDuration().total);
 if(day===0){
   pick("orange");
   run("sessionClockState().totalMs=100;prepareFill(currentWorkout())");
   assert.equal(run("sessionClockState().fill.limit"),0);
   run("delete sessionClockState().fill;delete sessionClockState().totalMs");
 }
 if(mode==="dumbbell"&&day===3){
   const idx=w.currentWorkout().exercises.findIndex(e=>e.svg==="row");
   const row=w.currentWorkout().exercises[idx];
   const old=w.recentDoses(row.id)[0];
   const original={...old};
   old.target=9;old.weight=3;pick("green");
   assert.equal(w.prescribedExerciseAt(idx).target,9);
   assert.equal(w.prescribedExerciseAt(idx).weight,3);
   Object.assign(old,original);
 }
 pick('base');

 assert.equal(run('currentWorkoutKey'),key);
 if(mode==='dumbbell'&&[7,10,12].includes(day)){
   const original=data;
   for(const mask of day===10?[0,1,2,3,4,5,6,7]:[0]){
     const h=JSON.parse(original.strengthHistory);
     for(const entry of h)for(const x of entry.items){
       const bit={v12_goblet:1,v12_floorpress:2,v12_rdl:4}[x.id];
       if(bit&&!(mask&bit)){x.ready=false;x.feedback="good";x.weight=x.id==="v12_rdl"?2.5:x.id==="v12_goblet"?4:3;}
     }
     data={...original,strengthHistory:JSON.stringify(h)};
     const alt=boot();
     const total=alt.plannedDuration().total;
     assert(total>=2400&&total<=3000);
     assert.equal(total,day===10?[2859,2931,2751,2823,2859,2931,2841,2913][mask]:day===7?2837:2782);
     const main=alt.currentWorkout().exercises;
     for(const [id,bit,low,high] of [['goblet',1,4,5.5],['floorpress',2,3,4],['rdl',4,2.5,3]]){
       const e=main.find(x=>x.svg===id);
       if(!e)continue;
       assert.equal(e.weight,mask&bit?high:low);
       assert.equal(e.target,mask&bit&&bit!==4?8:10);
     }
     alt.close();
   }
   data=original;
 }
 if(mode==='dumbbell'&&day===10){
   const original=data;
   const old=run('currentState().activeSession'),st=old.sessionState;
   st.v12_A0_march_standard_15.prescribedTarget=150;
   st.v12_A0_roll.prescribedTarget=45;
   st.v12_A0_march_standard_13=st.v12_A0_march_standard_15;
   delete st.v12_A0_march_standard_15;
   st.v12_goblet.prescribedTarget=10;st.v12_floorpress.prescribedTarget=10;
   data={...original,strengthActiveSessionV1:JSON.stringify(old)};
   const legacy=boot();assert.equal(legacy.plannedDuration().total,2952);
   legacy.close();
   st.v12_A0_march_standard_14=st.v12_A0_march_standard_13;
   delete st.v12_A0_march_standard_13;
   st.v12_goblet.prescribedTarget=8;st.v12_floorpress.prescribedTarget=8;
   data={...original,strengthActiveSessionV1:JSON.stringify(old)};
   const v14=boot();assert.equal(v14.plannedDuration().total,2916);v14.close();
   data=original;
 }
 run('renderPlan()');
 assert.equal(w.document.querySelectorAll('.day').length,7);
 if(day===0){
   const saved=run('JSON.stringify([sessionState,history,progress,activeIndex])');
   $('#neckOpen').click();assert($('#neckDialog').open);
   $('#neckPlay').click();
   const tick=secs=>{date+=secs*1000;run('document.querySelector("#neckPlay").click()')};
   tick(10);assert.equal($('#neckClock').textContent,'00:30');
   date+=6000;$('#neckPlay').click();tick(30);
   assert.match($('#neckTitle').textContent,/繞環/);
   $('#neckClose').click();$('#neckOpen').click();
   for(const [secs,name] of [[30,/滑手/],[40,/左側/],[20,/右側/],[20,/呼吸/],[30,/完成/]]){
     assert($('#neckArt svg'));$('#neckPlay').click();tick(secs);
     assert.match($('#neckTitle').textContent,name);
   }
   assert.equal($('#neckProgress').value,180);assert.match($('#neckCount').textContent,/1 次/);
   $('#neckReset').click();
   const realInterval=w.setInterval;
   let pulse;
   w.setInterval=(callback,delay)=>{assert.equal(delay,150);pulse=callback;return 0};
   $('#neckPlay').click();
   for(const [ms,name] of [[39999,/回收/],[1,/繞環/],[30000,/滑手/],[40000,/左側/],[20000,/右側/],[20000,/呼吸/],[30000,/完成/]]){
     date+=ms;pulse();assert.match($('#neckTitle').textContent,name);
   }
   assert.equal($('#neckClock').textContent,'00:00');
   w.setInterval=realInterval;
   $('#neckReset').click();$('#neckClose').click();
   assert.equal(run('JSON.stringify([sessionState,history,progress,activeIndex])'),saved);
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
   w=boot();assert.equal($('#todayPill').textContent,'✓ DONE');w.close();data=legacy;w=boot();pick("base");
 }
 let added=0;
 if(key==="U"){
   const drills=run('currentWorkout().exercises.filter(e=>["scapWall","wallHinge"].includes(e.svg))');
   assert.equal(drills.length,2);
   for(const e of drills)assert(e.fixed&&e.isTime&&e.target===45&&e.sets===2&&e.rest===30);
 }
 if(mode==='dumbbell'){
   if(day===8){
     assert.equal(run('plannedDuration().fill'),136);
     $('#flyOption').click();assert.equal(run('plannedDuration().fill'),0);
     $('#flyOption').click();assert.equal(run('plannedDuration().fill'),136);
     $('#flyOption').click();
   }
   const expected=[2715,2715,2685,2715,2685,2715,2680,2927,2711,2685,2913,2685,2872,2680];
   assert.equal(run('plannedDuration().total'),expected[day]);
   assert.equal(run('plannedDuration().fill'),[191,189,42,206,68,246,0,0,0,42,0,68,0,0][day]);
   if(day===0){
     const dose={id:"demo",weight:4,target:12,min:8,max:12};
     assert.equal(w.recommendDose(dose,'light').weight,4);
     assert.equal(w.recommendDose(dose,'failed').weight,3);
     assert.equal(w.recommendDose({...dose,bottle:true,weight:0.5},'light').weight,0.5);
     assert.equal(w.recommendDose(dose,'hard').target,12);
     run('history.unshift({mode:"dumbbell",items:[{id:"demo",weight:4,target:12,feedback:"light"},{id:"water",weight:0.5,target:20,feedback:"light"}]})');
     assert.equal(w.recommendDose(dose,'light').weight,5.5);
     const bottle=w.recommendDose({id:'water',weight:0.5,target:20,max:20,bottle:true},'light');
     assert.equal(bottle.weight,0.75);assert.equal(bottle.target,12);
     run('history.shift()');
   }
 }
 assert(run('plannedDuration().total>=2400&&plannedDuration().total<=3000'));
 const n=run('currentWorkout().exercises.length');
 const exercises=run('currentWorkout().exercises');
 assert.equal(new Set(exercises.map(e=>e.id)).size,n);
 assert.deepEqual([...new Set(exercises.map(e=>e.stage))],['暖身','正式訓練','收操']);
 if(key==='U')assert.equal(run('currentWorkout().variant'),day===8?'recovery':'standard');
 if('AB'.includes(key)&&mode==='dumbbell'){
   const main=exercises.filter(e=>e.stage==='正式訓練');
   assert.equal(main.reduce((s,e)=>s+e.sets,0),day<7?(key==="B"?19:17):21);
   if(day===10){
     assert.equal(main[0].target,8);assert.equal(main[2].target,8);
   }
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
 if(key==='U')assert.equal(exercises.some(e=>e.svg==='reverseFly'),day===1||mode==='dumbbell'&&day===8);
 for(let i=0;i<n;i++){
 assert($('#workClock'));
 if(day===0&&exercises[i].svg==="row"&&mode==="dumbbell"){
   $("#doseTarget").value="9";$("#manualDose").click();
   assert.equal(w.prescribedExerciseAt(i).target,9);$("#restoreDose").click();
 }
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
 if(day===0&&exercises[i].id==='v12_calf'){
   for(const [stage,target] of [[2,15],[3,8]]){
     run('changeDose(prescribedExerciseAt(activeIndex),sessionState.v12_calf,{weight:0,calfStep:'+stage+',target:'+target+'})');
     assert($('.illustration svg'));
     assert.match($('.exercise-name h2').textContent,stage===2?/頂端/:/單腳/);
     $('#detailBtn').click();assert(!$('#tutorialContent').textContent.includes('undefined'));$('#closeTutorialBtn').click();
     $('#workClock').click();
     if(stage===2){date+=1000;run('renderWorkout()');assert.match($('#workClock').textContent,/停住/);date+=59000;}
     else{date+=24000;run('renderWorkout()');assert.match($('#workClock').textContent,/換側/);date+=5000;run('renderWorkout()');assert.match($('#workClock').textContent,/第 2 側/);date+=24000;}
     run('renderWorkout()');assert.match($('#workClock').textContent,/時間到/);
     $('#resetClock').click();$('#restoreDose').click();
   }
 }
 if(exercises[i].svg==="rotate"&&exercises[i].posture&&day===1){
   for(let n=1;n<=5;n++){
     $("#rotUp").click();assert.equal(run("sessionState.posture_rotate.rotation"),n);
     assert($(".illustration svg")&&$("#workClock"));
   }
   assert.equal(w.prescribedExerciseAt(i).target,12);
   assert.equal(w.prescribedExerciseAt(i).weight,.5);
   assert.equal(w.prescribedExerciseAt(i).rest,45);
   for(let n=5;n;n--)$("#rotDown").click();
 }
 if(exercises[i].posture){
   const e=exercises[i];
   $('#resetClock').click();$('#workClock').click();date+=1000;run('renderWorkout()');
   assert.match($('#workClock').textContent,/第 1 下/);
   date+=1000*(e.target*e.pace-1);run('renderWorkout()');
   if(e.swap){
     assert.match($('#workClock').textContent,/換側/);
     date+=5000;run('renderWorkout()');assert.match($('#workClock').textContent,/第 2 側/);
     date+=40000;run('renderWorkout()');
   }
   assert.match($('#workClock').textContent,/時間到/);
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
   assert.equal(run('prescribedExerciseAt(activeIndex).target'),11);
   data={...w.localStorage};w.close();w=boot();
   assert.equal(run('prescribedExerciseAt(activeIndex).target'),11);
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
   assert.match($('#workClock').textContent,/01:35/);
   $('#totalTime').click();date+=30000;run('renderWorkout()');
   assert.match($('#workClock').textContent,/01:35/);
   assert.match($('#totalTime').textContent,/00:10/);
   $('#workClock').click();date+=95000;run('renderWorkout()');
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
 if($('#readyTrial'))$('#readyTrial').click();
 const boundary=exercises[i].stage==='正式訓練' && exercises[i+1]?.stage==='收操';
 if(boundary){
   const expectedCool=300;
   assert.equal(run('cooldownSeconds(currentWorkout())'),expectedCool);
   const estimate=[2449,2451,2583,2419,2557,2379,2635,2852,2636,2583,2838,2557,2797,2635][day];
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
       }else if(day===3){
         assert.equal(extra,221);
         date+=198000;run('renderWorkout()');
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
