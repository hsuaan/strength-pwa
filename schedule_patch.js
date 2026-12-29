(() => {
  if (window.__strengthFinalScheduleV180) return;
  window.__strengthFinalScheduleV180 = true;


  const cloneEx = (src, id, extra={}) => ({
    ...src,
    id,
    svg: src.svg || src.id,
    auxSourceId: src.id,
    ...extra
  });

  const findBase = id => {
    for (const w of Object.values(baseWorkouts)) {
      const x = w.exercises.find(e=>e.id===id);
      if (x) return x;
    }
    return null;
  };
  const findBW = id => {
    for (const w of Object.values(bodyweightWorkouts)) {
      const x = w.exercises.find(e=>e.id===id);
      if (x) return x;
    }
    return null;
  };

  // 使用獨立 ID，不會和 Full Body A/B 的正式進度混在一起。
  baseWorkouts.U = {
    name:"手臂＋核心｜完整版",
    duration:"40–50 分",
    exercises:[
      cloneEx(findBase("curl"),"aux_curl",{weight:3,target:8,sets:3}),
      cloneEx(findBase("triceps"),"aux_triceps",{weight:3,target:8,sets:3}),
      cloneEx(findBase("deadbug"),"aux_deadbug",{target:8,sets:3}),
      cloneEx(findBase("plank"),"aux_plank",{target:20,sets:3})
    ]
  };

  bodyweightWorkouts.U = {
    name:"上半身＋核心｜徒手完整版",
    duration:"40–50 分",
    exercises:[
      cloneEx(findBW("bw_triceps"),"aux_bw_triceps",{target:5,sets:3}),
      cloneEx(findBW("bw_back"),"aux_bw_back",{target:8,sets:3}),
      cloneEx(findBW("bw_deadbug"),"aux_bw_deadbug",{target:6,sets:3}),
      cloneEx(findBW("bw_plank"),"aux_bw_plank",{target:20,sets:3})
    ]
  };

  baseWorkouts.U.exercises.push(
    cloneEx(findBase("pushup"),"aux_push",{sets:3}),
    cloneEx(findBase("row"),"aux_row",{sets:3})
  );
  bodyweightWorkouts.U.exercises.push(
    cloneEx(findBW("bw_snow"),"aux_snow",{sets:3}),
    cloneEx(findBW("bw_push"),"aux_push_bw",{sets:3})
  );

  // 每組為完整的計時段。左右側動作用相鄰的兩組輪替。
  const moves = {
    bird:["鳥狗式","Bird Dog","四足跪姿","對側手腳向遠處伸展","慢慢收回，左右交替","軀幹保持平穩","腰部下沉", "42,41 M55 47H119L147 43H185 M119 47L122 83H153 M55 47L50 83 M55 47H12"],
    cat:["貓牛式","Cat–Cow","四足跪姿","吐氣慢慢拱背","吸氣回到平背，反覆進行","背部溫和活動","用力仰頭","48,47 M61 50Q93 12 134 46L133 83H168 M61 50L60 83 M61 50H134"],
    knee:["仰躺交替抬膝","Supine March","仰躺屈膝，腳掌踩地","單膝抬至髖部上方","緩慢放下，左右交替","腹部輕微出力","腰部拱起","24,72 M37 80H97L130 43L153 81H166 M97 80V31H148"],
    child:["嬰兒式伸展","Child’s Pose","雙膝跪地，臀部向腳跟靠近","雙手沿地面往前伸","維持自然呼吸","背部輕微拉伸","強迫臀部坐到底","77,66 M91 59L151 52L112 81H173 M91 59L55 80H14"],
    hip:["跪姿髖屈肌伸展","Hip Flexor Stretch","單膝跪地，前腳踩穩","軀幹直立，髖部略向前移","每組換側，左右各兩組","後腿髖部前側拉伸","腰部過度後仰","98,15 M98 28V51L58 50V83H41 M98 51L127 83H173 M98 30L84 47H60"],
    twist:["仰躺屈膝轉體","Supine Twist","仰躺，雙臂向兩側展開","雙膝併攏彎曲，緩慢倒向一側","每組換側，左右各兩組","腰側溫和伸展","肩膀離地","99,15 M99 28V60L146 60L112 84 M31 34H166"],
    reach:["站姿側伸展","Side Reach","雙腳分開站穩","單手越過頭頂，身體向對側伸展","每組換側，左右各兩組","軀幹側面伸展","身體向前傾","83,22 M91 34L104 55L80 83 M104 55L129 83 M91 34L107 10H68 M91 34L69 56"],
    heel:["仰躺腳跟滑行","Heel Slide","仰躺屈膝，腳掌著地","單側腳跟沿地板向前滑","收回再換腳，緩慢交替","腹部輕微出力","骨盆左右晃動","24,72 M37 80H97L130 43L153 81H166 M97 80H187"]
  };
  for(const [id,[zh,en,start,action,repeat,feel,mistakes,pose]] of Object.entries(moves)){
    const [head,...lines]=pose.split(" M");
    const [x,y]=head.split(",");
    svgs[id]=`<svg viewBox="0 0 200 96" role="img" aria-label="${zh}"><path stroke="#bbb" d="M8 88H192"/><g fill="none" stroke="#293c43" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="${x}" cy="${y}" r="8" fill="#b7e8cb"/><path d="M${lines.join(' M')}"/></g></svg>`;
    tutorialLibrary[id]={steps:[start,action,repeat,"時間到後緩慢回到起始姿勢"],feel,mistakes};
  }
  function mobility(key,name,ids){
    const exercises=ids.map(id=>{
      const [zh,en,...tips]=moves[id];
      return {id:key+"_"+id,svg:id,zh,en,weight:0,weightMode:"徒手",sets:4,
        min:15,max:90,target:60,isTime:true,rest:30,cues:tips.slice(0,3)};
    });
    baseWorkouts[key]=bodyweightWorkouts[key]={name,duration:"40–50 分",exercises};
  }
  mobility("W","核心穩定＋活動度",["cat","bird","knee","heel","hip","twist","child"]);
  mobility("F","輕度核心＋伸展",["reach","heel","knee","cat","hip","twist","child"]);
  mobility("S","全身活動度＋伸展",["reach","cat","bird","hip","child","heel","twist"]);
  for(const set of [baseWorkouts,bodyweightWorkouts]){
    for(const workout of Object.values(set)){
      workout.exercises.forEach(ex=>knownExerciseIds.add(ex.id));
    }
  }
  // 教學按鈕沿用來源動作的原教學。
  const originalTutorialKeyFor = tutorialKeyFor;
  tutorialKeyFor = function(ex){
    if(moves[ex?.svg]) return ex.svg;
    if(ex?.auxSourceId){
      return originalTutorialKeyFor({...ex,id:ex.auxSourceId});
    }
    return originalTutorialKeyFor(ex);
  };

  function mainTypeFromEntry(entry){
    const m=String(entry?.workout||"").match(/^Full Body\s+([AB])/);
    return m?m[1]:null;
  }
  function startOfDay(d){
    return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();
  }
  function lastCompletedMainBefore(date){
    const cutoff=startOfDay(date);
    let best=null, bestT=-Infinity;
    for(const h of history||[]){
      const type=mainTypeFromEntry(h);
      if(!type) continue;
      const t=Date.parse(h.date);
      if(Number.isFinite(t) && t<cutoff && t>bestT){
        bestT=t; best=type;
      }
    }
    return best;
  }
  function dueMain(date){
    const prev=lastCompletedMainBefore(date);
    if(prev==="A") return "B";
    if(prev==="B") return "A";
    return settings.strengthAnchorType==="B"?"B":"A";
  }


  ["main","U","W","main","F","main","S"].forEach((type,i)=>{
    weekly[i].type=type;
    weekly[i].label=type==="main"?"Full Body A/B":baseWorkouts[type].name;
  });
  planForDate = function(date){
    const p=weekly[localDay(date)];
    if(p.type==="main"){
      const type=dueMain(date);
      return {...p,type,label:`Full Body ${type}`};
    }
    return {...p};
  };
  getTodayPlan = function(){ return planForDate(new Date()); };
  renderPlan=function(){
    const now=new Date(), t=localDay(now);
    $("#planGrid").innerHTML=weekly.map((d,i)=>{
      let label=d.label;
      if(d.type==="main") label="Full Body A/B｜依實際完成順序";
      const right=i===t?"今天":"";
      return `<div class="day ${i===t?'today':''}"><div><strong>${d.name}</strong><br><span>${label}</span></div><div>${right}</div></div>`;
    }).join("");
  };

  // UI 文案。


  const planHero=document.querySelector("#planSection .hero");
  if(planHero){
    const sub=planHero.querySelector(".sub");
    const pill=planHero.querySelector(".pill");
    if(sub) sub.textContent="3 天全身重訓・1 天手臂核心・3 天穩定與伸展";
    if(pill) pill.textContent="每週 7 天";
  }

  const planNote=document.querySelector("#planSection .small-note");
  if(planNote){
    planNote.textContent="每天目標 40–50 分鐘，含暖身與收操。週三、五、日免器材，跑步自行安排。Full Body A/B 依實際完成順序輪替。";
  }
})();
