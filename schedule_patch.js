(() => {
  if (window.__strengthFinalScheduleV1160) return;
  window.__strengthFinalScheduleV1160 = true;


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
    hinge:["徒手髖鉸鏈","Hip Hinge","腳掌踩穩，膝蓋微彎","雙手扶髖，臀部向後移","背部保持自然，緩慢站直","大腿後側拉長","彎腰低頭或蹲太低","69,21 M80 27L131 48L115 66L119 84H97 M85 30L90 49L124 45 M145 48H172L164 41"],
    wallPush:["靠牆推撐","Wall Push-up","雙手扶牆略寬於肩","手肘彎曲讓胸口靠近牆","身體成一直線再推回","胸部與手臂出力","腰部下沉","76,15 M85 26L139 84H122 M88 30L68 47L44 29V17 M40 6V86"],
    rdl:["羅馬尼亞硬舉","Romanian Deadlift","雙手握啞鈴，膝蓋微彎","臀部向後移，啞鈴沿腿下降","背部維持自然，腿後有拉伸感就站回","大腿後側出力","圓背或硬把啞鈴放到地上","66,20 M77 27L131 47L115 65L119 84H96 M82 30L88 66 M73 68H105 M74 62V74 M104 62V74 M145 48H172L164 41"],
    lateral:["側平舉","Lateral Raise","站穩，手肘稍微彎曲","雙臂向兩側抬到舒適高度","控制放下，不用甩動","肩膀外側出力","聳肩或身體擺動","100,14 M100 26V55L80 84 M100 55L120 84 M100 30L68 33L40 29 M100 30L132 33L160 29 M38 23V35 M162 23V35 M52 56L42 43L41 52 M148 56L158 43L159 52"],
    reverseFly:["俯身反向飛鳥","Reverse Fly","屈髖俯身，背部保持自然","手肘微彎，雙臂朝兩側展開","慢慢回到肩膀下方","後肩與上背出力","靠腰甩動或聳肩","100,22 M100 34V58L78 83 M100 58L122 83 M100 37L67 41L40 52 M100 37L133 41L160 52 M38 45V57 M162 45V57"],
    walkEasy:["舒適步行","Easy Walk","選擇平坦空間或原地踏步","雙臂放鬆，自然擺動","保持能輕鬆說話的速度","身體微暖，呼吸順暢","勉強加速或跨太大步","105,13 M102 25L97 54L66 81H78 M97 54L125 83H141 M102 32L121 49L138 36 M102 32L80 46L64 36"],
    scapWall:["站姿扶牆肩胛推撐","Wall Scapular Push-up","面牆站立，手掌與肩同高貼牆","手肘保持伸直，胸口緩慢靠近牆面","輕推牆面讓肩胛分開，來回練習","肩胛骨平順靠攏再分開","彎肘、聳肩或塌腰","92,14 M98 26L116 54L136 84H119 M99 31H49V21 M44 6V87 M73 51H98L91 45 M73 51L80 57"],
    wallHinge:["扶牆胸椎伸展","Wall Thoracic Stretch","雙手扶牆，雙腳後退，膝蓋微彎","臀部向後移，胸口向下放鬆","緩慢回正再重複，保持自然呼吸","上背和肩膀周圍輕微伸展","腰部過度下凹或強壓肩膀","76,45 M87 38L143 39L134 61L144 84H123 M87 38L38 25V14 M33 6V87 M107 51V71L100 64 M107 71L114 64"],
    stepTouch:["左右併步","Step Touch","雙腳與髖同寬，膝蓋放鬆","向右踏一小步，左腳跟著輕點","換方向重複，保持輕鬆呼吸","重心平穩左右移動","交叉雙腳或跳躍","95,13 M95 25L95 50 M95 32L71 45L55 38 M95 32L119 45L135 38 M95 50L82 66L78 83H68 M95 50L120 66L142 83H152 M136 56H174L166 48 M174 56L166 64"],
    heelTap:["交替腳跟點地","Heel Tap","站穩，膝蓋微彎","一腳向前伸，腳尖朝上，腳跟輕點地面","收回腳步，再換另一腳","重心在支撐腳","用力蹬地或膝蓋鎖死","89,13 M89 25L94 52 M91 30L68 46L54 38 M91 30L114 47L130 36 M94 52L86 69L90 84H106 M94 52L121 66L145 84L155 72 M164 65V43L157 50 M164 43L171 50"],

    march:["原地踏步","March","站直放鬆肩膀","雙腳輪流抬起","配合手臂自然擺動","全身逐漸暖和","用力跺腳","100,13 M100 25V52L66 49V74 M100 52L110 85 M100 30L125 49L139 34 M100 30L75 44"],
    roll:["肩膀繞環","Shoulder Rolls","雙臂自然下垂","肩膀向上、向後、向下繞圈","前後方向各半","肩帶活動","頭部跟著轉","95,14 M95 26V60L77 85 M95 60L113 85 M71 31H119 M71 31V60 M119 31V60 M133 44A16 16 0 1 0 133 19L144 20 M133 19L135 10"],
    squat:["徒手深蹲","Air Squat","雙腳約肩寬","屈髖屈膝坐下","踩穩地板站起","腿部出力","膝蓋內夾","112,15 M106 26L78 54L124 54L118 83H139 M104 30H160 M78 54L103 63L94 83H109"],
    swing:["手臂前後擺動","Arm Swings","雙腳踩穩","雙臂放鬆前後擺","讓幅度漸漸增加","肩部暖和","聳肩借力","100,14 M100 25V55L84 84 M100 55L115 84 M100 31L54 50 M100 31L146 19 M63 60Q111 83 148 32"],
    circles:["髖關節繞環","Hip Circles","雙手扶髖","骨盆緩慢畫圈","兩個方向各半","髖部放鬆","快速甩腰","100,13 M100 25V55L73 84 M100 55L127 84 M100 29L75 38L94 51 M100 29L125 38L106 51 M63 53C47 73 160 73 137 53L148 55"],
    chest:["靠牆胸肌伸展","Wall Chest Stretch","側身靠牆，前臂貼牆","胸口慢慢轉離牆面","換側重複","胸前拉伸","肩膀前頂","103,16 M103 28V56L85 84 M103 56L124 84 M103 32H62V11 M103 32L126 55 M55 6V88"],
    cross:["肩膀橫拉伸展","Cross-body Stretch","單臂橫過胸前","另一手托住上臂","換側重複","肩膀後側拉伸","直接拉手肘","100,14 M100 26V60L83 85 M100 60L117 85 M78 31H122L61 41 M78 31L95 53L104 28"],
    quad:["站姿大腿前側伸展","Standing Quad Stretch","扶牆站穩","屈膝向後握住腳踝","膝蓋靠攏，換側重複","大腿前側拉伸","向後拱腰","103,14 M103 26V51L97 84H81 M103 51L108 81L137 55 M103 32L137 55 M103 32H59 M55 7V86"],
    calfWall:["扶牆小腿伸展","Calf Stretch","雙手扶牆，前後站立","前膝微彎，後腳跟貼地","換腳重複","後腿小腿拉伸","腳跟浮起","77,15 M84 26L110 54L155 84H134 M110 54L70 56V84H53 M86 30L43 27 M40 8V86"],
    breath:["腹式呼吸","Belly Breathing","仰躺屈膝，一手放腹部","吸氣讓腹部微微隆起","放慢吐氣並重複","腹部自然起伏","刻意憋氣","29,73 M42 80Q74 68 107 80L140 43L164 83H181 M48 78L67 60L85 69 M89 53V24L80 34 M89 24L98 34"],
    elbow:["手肘屈伸","Elbow Flexion","雙臂放在身側","固定上臂並彎曲手肘","伸直再重複","肘部靈活","前後甩動","100,14 M100 25V58L83 84 M100 58L117 84 M78 31H122 M78 31V55L57 32 M122 31V55L143 32"],
    wrist:["手腕繞環","Wrist Circles","手臂向前平舉","手腕緩慢畫圈","正反各半","手腕放鬆","拳頭握太緊","77,14 M77 25V55L60 84 M77 55L94 84 M77 32H132L147 23 M145 44A16 16 0 1 0 132 17L142 16"],
    angel:["靠牆天使","Wall Angels","背靠牆，屈肘呈 W","雙臂沿牆慢慢上滑","回到起點再重複","肩胛平穩移動","腰部離牆拱起","100,16 M100 28V57L83 84 M100 57L117 84 M100 32L68 39V12 M100 32L132 39V12 M55 42V13L49 20 M145 42V13L151 20"],
    ytw:["俯臥 Y-T-W","Prone Y-T-W","俯臥，額頭朝下","依序做 Y、T、W 三個姿勢","每個姿勢各做指定次數","肩胛骨向內收","抬頭聳肩","100,15 M100 27V66L91 85 M100 66L109 85 M62 7L100 36L138 7 M53 36H147 M100 36L73 54L51 26 M100 36L127 54L149 26"],
    seated:["坐姿胸椎旋轉","Seated Rotation","坐穩，雙手抱胸","骨盆不動，胸口轉向一側","回正再換側","上背旋轉","腰部用力扭動","98,15 M98 27V57L136 58V84 M72 32L119 42L82 30 M68 61H110 M73 61V84 M54 43Q97 66 143 35L131 36"],
    biceps:["二頭肌伸展","Biceps Stretch","手臂伸直放在身後","掌心向外，肩膀下沉","換手重複","上臂前側拉伸","手肘過度鎖死","93,14 M93 26V55L78 85 M93 55L108 85 M93 30L145 56L153 48 M93 30L70 58"],
    tri:["三頭肌伸展","Triceps Stretch","單手舉高屈肘放到背後","另一手輕扶手肘","保持肋骨穩定，換側重複","上臂後側拉伸","用力拉扯","99,27 M99 39V65L82 85 M99 65L116 85 M78 43H120L117 7L95 42 M78 43L72 10L115 7"],
    rotate:["站姿軀幹旋轉","Standing Rotation","雙腳站穩","雙手平舉，胸口輕轉","左右交替","胸背活動","快速甩動","100,14 M100 26V55L75 84 M100 55L125 84 M51 44L149 23 M55 49Q95 73 145 42L135 43"],
    tilt:["仰躺骨盆前後傾","Pelvic Tilt","仰躺屈膝踩地","吐氣讓腰背輕貼地面","吸氣回到自然位置","下腹控制骨盆","把臀部抬離地面","28,73 M41 80H72Q90 66 109 80L139 42L163 82H178 M89 31V59L79 50 M89 59L99 50"],
    thread:["四足跪姿胸椎旋轉","Quadruped Rotation","四足跪姿，一手放耳側","手肘朝天花板轉開","回正，做完換側","上背旋轉","骨盆跟著翻開","58,33 M70 40L135 46V83H168 M70 40L62 83 M70 40L91 9L63 24"],
    sideChild:["嬰兒式左右側伸展","Side Child’s Pose","跪坐後雙手向前延伸","雙手一起移到一側","回正再換側","軀幹側面拉伸","身體硬壓向地板","82,57 M94 53L150 54L112 82H174 M94 53L57 79H17 M94 53L60 34H20"],
    hug:["仰躺單膝抱胸","Knee to Chest","仰躺，一腿伸直","雙手抱另一側膝蓋靠近胸口","換腿重複","下背放鬆","抬頭拉頸","28,73 M41 80H180 M105 80L72 36L129 26 M45 80L51 44L78 35"],
    step:["交替後跨步","Step Back","雙腳與髖同寬","一腳向後輕點地面","收腳換邊","腿部暖和","跨步過遠","86,14 M86 26V53L74 84H58 M86 53L148 84H162 M86 31L59 48 M86 31L114 51"],
    ankle:["腳踝繞環","Ankle Circles","扶牆站穩","一腳離地，用腳尖畫圈","換腳重複","腳踝活動","整條腿甩動","85,14 M85 25V54L78 84H65 M85 54L122 49L140 66H155 M85 30H46 M43 8V86 M138 80A16 16 0 1 0 135 51L146 48"],
    leg:["扶牆前後擺腿","Leg Swings","扶牆站穩","單腿緩慢前後擺動","換腿重複","髖部活動","靠甩腰增加幅度","100,14 M100 26V54L96 84 M100 54L154 69 M100 31H57 M54 7V86 M64 68Q101 97 154 76"],
    ham:["坐姿大腿後側伸展","Hamstring Stretch","坐姿伸直一腿","背部延伸，從髖部略前傾","換腿重複","大腿後側拉伸","彎腰硬拉腳尖","114,27 M104 36L68 81H168V64 M104 39L143 67 M68 81L91 55L111 80"],
    fly:["蝴蝶式伸展","Butterfly Stretch","坐姿腳掌相對","膝蓋自然向兩旁放鬆","坐直並保持呼吸","大腿內側拉伸","用手壓膝蓋","100,14 M100 26V64L49 56L100 84L151 56L100 64 M100 30L81 58L98 80 M100 30L119 58L102 80"],
    wall:["膝蓋靠牆腳踝活動","Knee to Wall","面向牆，前腳踩穩","前膝向腳尖方向靠近牆壁","腳跟貼地，完成換腳","腳踝前後活動","腳跟抬起","70,15 M78 25L106 52L52 56L75 84H50 M106 52L151 84 M82 30H46 M43 7V86"],
    neck:["頸部側伸展","Neck Stretch","雙肩自然下沉","耳朵輕靠向同側肩膀","回正後換側","頸側輕微拉伸","用手強壓頭部","82,16 M91 24L100 34V61L82 85 M100 61L118 85 M72 34H128 M72 34V65 M128 34V65"],
    book:["側躺開書式","Open Book","側躺屈膝，雙手向前伸","上方手臂往另一側展開","雙膝保持相疊，換側重複","胸前及上背打開","膝蓋跟著轉動","100,14 M100 26V61L146 60L114 84 M32 32H168 M48 23Q100 -9 152 23L142 22"],
    relax:["仰躺自然放鬆","Supine Rest","平躺在墊上","手臂自然放在兩側","放鬆肩膀與下顎","身體自然下沉","刻意用力","27,72 M40 79H171L182 68 M45 78L97 68"],
    bird:["鳥狗式","Bird Dog","四足跪姿","對側手腳向遠處伸展","慢慢收回，左右交替","軀幹保持平穩","腰部下沉", "42,41 M55 47H119L147 43H185 M119 47L122 83H153 M55 47L50 83 M55 47H12"],
    cat:["貓牛式","Cat–Cow","四足跪姿","吐氣慢慢拱背","吸氣回到平背，反覆進行","背部溫和活動","用力仰頭","48,47 M61 50Q93 12 134 46L133 83H168 M61 50L60 83 M61 50H134"],
    knee:["仰躺交替抬膝","Supine March","仰躺屈膝，腳掌踩地","單膝抬至髖部上方","緩慢放下，左右交替","腹部輕微出力","腰部拱起","24,72 M37 80H97L130 43L153 81H166 M97 80V31H148"],
    child:["嬰兒式伸展","Child’s Pose","雙膝跪地，臀部向腳跟靠近","雙手沿地面往前伸","維持自然呼吸","背部輕微拉伸","強迫臀部坐到底","77,66 M91 59L151 52L112 81H173 M91 59L55 80H14"],
    hip:["跪姿髖屈肌伸展","Hip Flexor Stretch","單膝跪地，前腳踩穩","軀幹直立，髖部略向前移","每組左右兩側都要做","後腿髖部前側拉伸","腰部過度後仰","98,15 M98 28V51L58 50V83H41 M98 51L127 83H173 M98 30L84 47H60"],
    twist:["仰躺屈膝轉體","Supine Twist","仰躺，雙臂向兩側展開","雙膝併攏彎曲，緩慢倒向一側","每組左右兩側都要做","腰側溫和伸展","肩膀離地","99,15 M99 28V60L146 60L112 84 M31 34H166"],
    reach:["站姿側伸展","Side Reach","雙腳分開站穩","單手越過頭頂，身體向對側伸展","每組左右兩側都要做","軀幹側面伸展","身體向前傾","83,22 M91 34L104 55L80 83 M104 55L129 83 M91 34L107 10H68 M91 34L69 56"],
    calfHold:["雙腳提踵・頂端停 1 秒","Paused Calf Raise","雙腳與髖同寬，扶穩固定支撐","用 1 秒踮起腳尖，保持 1 秒","用 2 秒慢慢放下腳跟","小腿收縮，重心均勻","彈跳、腳踝外翻","90,12 M90 25V49L83 77L96 85 M90 49L102 77L115 85 M90 31L127 36V85 M71 74V56 M66 61L71 56L76 61"],
    calfSingle:["扶牆單腳提踵","Supported Single-leg Calf Raise","手扶穩固牆面，另一腳離地","站立腳踮起，保持骨盆平穩","慢慢放下，聽提示換邊","站立側小腿出力","借力跳起、身體側傾","85,12 M85 24L90 48V77L105 85 M90 48L107 60L74 67 M85 30L112 40L136 27 M140 8V85 M62 72V48 M57 53L62 48L67 53"],
    chin:["下巴回收","Chin Tuck","坐直平視，放鬆肩膀與下顎","頭部輕輕水平後移，不低頭","停 5 秒再放鬆，保持呼吸","後頸輕微拉長","低頭、咬牙或用力後頂","99,24 M99 35V47L91 80 M79 52L99 47L119 52 M79 52L72 81 M119 52L126 81 M91 25L87 28"],
    nod:["仰躺微點頭","Supine Chin Nod","仰躺屈膝，後腦勺貼地","輕輕做小幅度點頭，頭不要抬起","停 5 秒再放鬆，保持呼吸","頸部輕輕出力","抬頭、憋氣或用力壓地","29,76 M40 78L57 74L106 78L138 41L162 83H177 M56 73L73 61L94 71"],
    thorax:["坐姿胸椎伸展","Seated Thoracic Extension","穩固椅背支撐上背，腳掌踩穩","雙手輕扶後腦，上背輕輕向後伸展","停 3 秒，慢慢回正","胸前溫和打開","拱腰、甩頭或用手拉脖子","74,14 M81 24L96 39L99 59H136V84H152 M91 34L110 15L84 10 M84 36V63H116 M89 64V85 M113 64V85"],
    slide:["靠牆滑手","Wall Slide","面向牆壁，雙前臂輕貼牆面","沿牆向上滑 2 秒，不勉強抬高","慢慢下滑 2 秒","肩胛骨順暢移動","聳肩或過度拱腰","92,19 M92 30V57L85 84 M92 57L105 84 M93 33L130 31V7 M136 5V86"],
    rotate:["側躺肩關節外旋","Side-lying External Rotation","側躺，上方手肘彎曲 90 度並貼近身體","手肘不移動，前臂用 2 秒向上旋轉","用 2 秒放下，提示後換邊","肩膀後側輕微出力","軀幹跟著翻轉或手肘離身","35,62 M46 67L107 73L141 76L180 80 M55 68L85 66L89 32 M55 70L35 81L18 72"],
    kneeSide:["屈膝側平板支撐","Bent-knee Side Plank","側躺屈膝，前臂貼地，手肘置於肩膀正下方","收腹抬髖，肩膀、髖部與膝蓋連成直線","保持呼吸，提示音響後換側，左右完成算一組","側腹和臀部外側出力","聳肩、骨盆往後翻或髖部下沉","37,21 M48 30L96 56L147 83L181 57 M48 30V83H15 M48 30L80 26L96 56"],
    heel:["仰躺腳跟滑行","Heel Slide","仰躺屈膝，腳掌著地","單側腳跟沿地板向前滑","收回再換腳，緩慢交替","腹部輕微出力","骨盆左右晃動","24,72 M37 80H97L130 43L153 81H166 M97 80H187"]
  };
  for(const [id,[zh,en,start,action,repeat,feel,mistakes,pose]] of Object.entries(moves)){
    const [head,...lines]=pose.split(" M");
    const [x,y]=head.split(",");
    svgs[id]=`<svg viewBox="0 0 200 96" role="img" aria-label="${zh}"><path stroke="#bbb" d="M8 88H192"/><g fill="none" stroke="#293c43" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="${x}" cy="${y}" r="8" fill="#b7e8cb"/><path d="M${lines.join(' M')}"/></g></svg>`;
    tutorialLibrary[id]={steps:[start,action,repeat,"完成後緩慢回到起始姿勢"],feel,mistakes};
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
      const right=(i===t?"今天 · ":"")+"40–50 分";
      if(d.type==="U" && i===t && variantFor("U")==="recovery") label="核心＋肩胛控制｜手臂恢復";
      return `<div class="day ${i===t?'today':''}"><div><strong>${d.name}</strong><br><span>${label}</span></div><div>${right}</div></div>`;
    }).join("");
  };

  // [動作, 組數, 每組目標, 休息秒數, 單位]。左右各做完整目標才算一組。
  const stages=["暖身","正式訓練","收操"];
  const warmA=[["march",1,120],["roll",1,60],["squat",1,12,0,"下"],["swing",1,60],["circles",1,60]];
  const warmF=[["march",1,300],["circles",1,60],["ankle",1,30,0,"每側秒"],["leg",1,30,0,"每側秒"]];
  const stretch=id=>[id,1,30,0,"每側秒"];
  const breathe=["breath",1,60], longBreath=["breath",1,180], child=["child",2,30];
  const warm={
    A:warmA,
    B:[warmA[0],warmA[1],warmA[3],warmA[2],["step",1,6,0,"每側下"]],
    U:[warmA[0],warmA[1],["elbow",1,60],["wrist",1,60]],
    W:[["march",1,180],warmA[1],warmA[4],["rotate",1,60]],
    F:warmF,S:[warmF[0],warmA[1],warmA[3],warmA[4]]
  };
  const cool={
    A:[...["chest","cross","quad","calfWall"].map(stretch),breathe],
    B:[...["biceps","tri","chest","quad"].map(stretch),breathe],
    U:[...["biceps","tri","chest","cross"].map(stretch),child,breathe],
    W:[["hug",2,30,0,"每側秒"],child,longBreath],
    F:[["twist",2,30,0,"每側秒"],child,longBreath],
    S:[stretch("hug"),["relax",1,120],longBreath]
  };
  const sessions={
    W:[["cat",2,10,30,"下"],["bird",3,8,60,"每側下"],["heel",3,10,45,"每側下"],
      ["tilt",2,12,45,"下"],["thread",2,8,45,"每側下"],["twist",2,8,30,"每側下"],
      ["hip",2,30,30,"每側秒"],["sideChild",2,30,30,"每側秒"]],
    F:[["heel",2,10,45,"每側下"],["knee",2,8,45,"每側下"],["cat",2,10,30,"下"],
      ...["quad","ham","hip","calfWall"].map(id=>[id,2,30,30,"每側秒"]),
      ["fly",2,30,30],["wall",2,10,30,"每側下"]],
    S:[["neck",2,20,20,"每側秒"],...["cross","chest","reach"].map(id=>[id,2,30,20,"每側秒"]),
      ["cat",2,10,30,"下"],["book",2,8,30,"每側下"],
      ...["twist","ham","calfWall"].map(id=>[id,2,30,30,"每側秒"]),["child",2,30,30]],
    U:[["angel",2,10,45,"下"],["scapWall",2,45,30],["wallHinge",2,45,30],["ytw",2,6,60,"每姿勢下"]],
    core:[["knee",2,10,45,"每側下"],["seated",2,8,30,"每側下"]]
  };
  function block(key,stage,rows){
    return rows.map(([id,sets,target,rest=0,unit="秒"])=>{
      const [zh,en,...tips]=moves[id];
      return {id:"v19_"+key+stage+"_"+id,svg:id,zh,en,sets,target,rest,
        stage:stages[stage],weight:0,weightMode:"徒手",cues:tips.slice(0,3),
        isTime:unit.endsWith("秒"),prefix:unit.slice(0,-1),fixed:true};
    });
  }
  function resistance(ex,sets,target,rest,prefix="",extra={}){
    return {...ex,stage:stages[1],sets,target,rest,prefix,...extra};
  }
  function tuesday(set,recovery){
    const [curl,tri,dead,plank]=set.U.exercises;
    let arms;
    if(recovery) arms=block("U",1,[["march",1,240],["roll",1,60],["swing",1,60]]);
    else if(set===baseWorkouts) arms=[curl,tri].map(e=>resistance(e,2,10,75,"",{weight:2.5}));
    else arms=[resistance(curl,2,5,60)];
    return [...arms,...block("U",1,sessions.U),resistance(dead,3,8,60,"每側"),
      resistance(plank,3,25,60),...block("U",1,sessions.core)];
  }
  const doses={
    A:[[12,90],[10,90,"每側"],[10,90],[8,75],[18,60],[8,60,"每側"]],
    B:[[10,90,"每側"],[10,75],[10,75],[8,90,"每側"],[6,90],[25,60]]
  };
  const minutes={A:[6,35,5],B:[6,35,5],U:[5,32,6],W:[6,30,6],F:[8,28,6],S:[8,29,6]};
  function build(set,key,variant){
    const source=set[key];
    if(variant==="legacy") return source;
    const intro=variant==="intro";
    let main;
    if(key==="U") main=tuesday(set,variant==="recovery");
    else if(sessions[key]) main=block(key,1,sessions[key]);
    else main=source.exercises.map((ex,i)=>{
      const secondary=key==="A"?i>=3:[1,2,5].includes(i);
      const dose=set===baseWorkouts?doses[key][i]:[ex.target,ex.rest,["bw_deadbug","bw_lunge"].includes(ex.id)?"每側":""];
      return resistance(ex,intro&&secondary?2:3,...dose);
    });
    if(intro) main.push(...block(key,1,[["march",1,240]]));
    const times=minutes[key];
    return {name:source.name,duration:"40–50 分",times,
      exercises:[...block(key,0,warm[key]),...main,...block(key,2,cool[key])]};
  }
  function completedCount(){
    return history.filter(h=>h.program==="1.12" && mainTypeFromEntry(h)).length;
  }
  function variantFor(key){
    if(key==="U"){
      const yesterday=new Date();
      yesterday.setDate(yesterday.getDate()-1);
      if(history.some(h=>sameLocalDay(h.date,yesterday)&&mainTypeFromEntry(h)==="B")) return "recovery";
    }
    if(["A","B"].includes(key)&&completedCount()<3) return "intro";
    return "standard";
  }
  // 使用暫存的動作 ID 固定當次課表，避免同步或重新開啟時切換版本。
  const plans=new Map();
  currentWorkout=function(){
    const key=currentWorkoutKey;
    const set=settings.mode==="bodyweight"?bodyweightWorkouts:baseWorkouts;
    let variant=variantFor(key);
    if(Object.keys(sessionState).length){
      if(sessionState["v19_"+key+"0_march"]){
        variant=sessionState["v19_"+key+"1_march"]?(key==="U"?"recovery":"intro"):"standard";
      }else if(set[key].exercises.some(ex=>sessionState[ex.id])) variant="legacy";
    }
    // Do not move the active index of a Tuesday already started in 1.10.
    const oldTuesday=key==="U" && sessionState.v19_U0_march && !sessionState.v19_U1_scapWall &&
      (activeIndex>0 || Object.values(sessionState).some(x=>x.done?.some(Boolean)||x.startedAt!=null||x.elapsedMs));
    const id=settings.mode+key+variant+(oldTuesday?"-previous":"");
    if(!plans.has(id)) plans.set(id,{...build(set,key,variant),variant});
    const workout=plans.get(id);
    if(oldTuesday && workout.exercises.some(e=>e.svg==="scapWall")){
      workout.exercises=workout.exercises.filter(e=>!["scapWall","wallHinge"].includes(e.svg));
    }
    return workout;
  };
  for(const set of [baseWorkouts,bodyweightWorkouts]){
    for(const key of Object.keys(warm)){
      build(set,key,"standard").exercises.filter(ex=>!ex.fixed).forEach(ex=>knownExerciseIds.add(ex.id));
    }
  }

  // Keep the previous builder above for sessions already in progress.
  const strengthWarm=[["march",1,150],["roll",1,45],["hinge",1,10,0,"下"],["squat",1,10,0,"下"],["wallPush",1,10,0,"下"],["step",1,6,0,"每側下"]];
  const easyWarm=[["march",1,300],["roll",1,60],["circles",1,60]];
  const strengthCool=[...["chest","cross","quad","ham"].map(stretch),breathe];
  const easyCool=[stretch("hug"),child,longBreath];
  const mobilityRows={
    W:[["cat",2,10,30,"下"],["bird",2,8,45,"每側下"],["thread",2,8,30,"每側下"],
       ["hip",2,30,30,"每側秒"],["sideChild",2,30,30,"每側秒"],["walkEasy",1,840]],
    F:[["walkEasy",1,720],["wall",2,10,30,"每側下"],
       ...["calfWall","quad","hip","ham"].map(id=>[id,2,30,30,"每側秒"]),["fly",2,30,30]],
    S:[["walkEasy",1,780],...["cross","chest","reach"].map(id=>[id,2,30,20,"每側秒"]),
       ["book",2,8,30,"每側下"],["twist",2,30,30,"每側秒"],["calfWall",2,30,30,"每側秒"]]
  };
  function buildBalanced(set,key,variant,legacy=false,prior=false,fly=false){
    const intro=variant==="intro", recovery=variant==="recovery";
    const weighted=set===baseWorkouts;
    const mainDay=["A","B"].includes(key);
    const prep=mainDay?strengthWarm:[...easyWarm,...(key==="U"?[["wrist",1,60]]:key==="F"?[["ankle",1,30,0,"每側秒"]]:[])];
    const finish=mainDay||key==="U"?strengthCool:easyCool;
    const fixed=(stage,rows)=>block(key,stage,rows).map(e=>({...e,id:e.id.replace("v19_","v12_")}));
    const warmup=fixed(0,prep);
    warmup[0].id+="_"+variant;
    // Separate prescriptions prevent an old saved target from overriding the new cycle.
    function lift(id,sets,target,rest,prefix="",extra={}){
      const src=findBase(id);
      return resistance(cloneEx(src,"v12_"+id),sets,target,rest,prefix,extra);
    }
    function drill(id,sets,target,rest,weight,weightMode,extra={}){
      const [e]=fixed(1,[[id,sets,target,rest,"下"]]);
      return {...e,id:"v12_"+id,weight,weightMode,min:8,max:15,fixed:false,...extra};
    }
    const bottle=id=>drill(id,2,12,60,weighted?0.5:0,weighted?"每手水瓶":"徒手",{bottle:true,min:10});
    let main;
    if(key==="U"){
      main=[...fixed(1,[["angel",2,10,45,"下"],["scapWall",2,45,30],["wallHinge",2,45,30]]),
        ...(recovery?[]:[bottle("reverseFly")]),
        ...fixed(1,[["ytw",2,6,60,"每姿勢下"],["seated",2,8,30,"每側下"]]),
        lift("plank",2,20,60),...fixed(1,[["knee",2,8,45,"每側下"],["walkEasy",1,recovery?540:360]])];
    }else if(!mainDay) main=fixed(1,mobilityRows[key]);
    else if(!weighted){
      main=set[key].exercises.map(e=>resistance(e,intro?2:3,e.target,e.rest,
        ["bw_lunge","bw_deadbug"].includes(e.id)?"每側":""));
    }else{
      const sets=intro?2:3;
      const row=lift("row",3,10,90,"每側",{weightMode:"單顆"});
      const rdl=drill("rdl",2,10,90,2.5,"每手",{max:12});
      const side=bottle("lateral");
      main=key==="A"?[
        lift("goblet",sets,10,90),row,lift("floorpress",sets,10,90,"",{weight:3}),
        rdl,lift("shoulder",2,8,75),side,lift("calf",2,15,45),lift("deadbug",2,6,45,"每側")
      ]:[
        row,lift("pushup",sets,intro?8:6,90,"",{min:4,zh:"標準伏地挺身"}),
        rdl,lift("curl",2,10,75),lift("triceps",2,10,75),lift("lunge",sets,8,90,"每側"),
        side,lift("plank",2,20,45)
      ];
    }
    const name=key==="U"?(recovery?"肩胛穩定＋核心恢復":"肩胛穩定＋後肩＋核心"):
      key==="F"?"下半身恢復＋伸展":set[key].name;
    if(!legacy && weighted){
      warmup[0].id+=prior?"_13":"_14";
      if(key==="U"){
        if(recovery&&fly)main.splice(3,0,bottle("reverseFly"));
        const [side]=fixed(1,[["kneeSide",2,recovery?20:15,45,"每側秒"]]);
        main[main.findIndex(e=>e.svg==="plank")]={...side,weightMode:"體重",fixed:false,min:10,max:30,swap:5};
      }
      if(key==="B") main.splice(-1,0,lift("calf",2,15,45));
      if(key==="A"&&!intro) main.splice(-2,0,bottle("reverseFly"));
      for(const e of main.filter(x=>!x.fixed)){
        e.guided=true;
        if(e.svg==="row") {e.max=15;if(!intro&&key==="B") e.target=12;}
        if(e.svg==="lateral") {e.max=20;if(!intro)e.target=15;}
        const trial={goblet:5.5,floorpress:4,rdl:3}[e.svg];
        if(prior){
          if(!intro&&trial){e.fallback=e.weight;e.weight=trial;}
          continue;
        }
        e.smart=true;
        if(e.bottle)e.max=20;
        const last=recentDoses(e.id)[0];
        if(last&&["failed","heavy"].includes(last.feedback)){
          // Avoid increasing sets after an incomplete session.
          e.sets=Math.min(e.sets,Math.max(1,last.plannedSets||last.sets||1));
          const easier=previousAdvice(e);
          if(easier){
            e.target=Math.min(e.target,easier.target);
            e.weight=Math.min(e.weight,easier.weight);
          }
        }
        if(!intro&&trial){
          e.trial=trial;
          if(readyForTrial(e)){
            e.fallback=e.weight;
            e.weight=trial;
            if(e.svg!=="rdl")e.target=8;
          }
        }
      }
    }
    return {name:fly?"肩胛穩定＋後肩＋核心":name,variant,optionalFly:weighted&&!legacy&&!prior&&key==="U"&&recovery,fly,program:"1.12",duration:"40–50 分",times:mainDay?[6,33,5]:key==="W"||key==="S"?[7,32,5]:[8,31,5],
      exercises:[...warmup,...main,...fixed(2,finish)]};
  }
  const arrows={
    chin:"M111 22H145m-6 -6l6 6 -6 6",
    nod:"M27 56Q38 43 49 60m-9 -2l9 2 1 -9",
    thorax:"M65 42Q49 29 57 13m-8 5l8 -5 3 9",
    slide:"M152 43V10m-6 6l6 -6 6 6",
    rotate:"M61 56Q57 35 78 31m-7 -5l7 5 -5 7"
  };
  for(const [id,path] of Object.entries(arrows)){
    svgs[id]=svgs[id].replace("</svg>",'<path fill="none" stroke="#087961" stroke-width="3" stroke-linecap="round" d="'+path+'"/></svg>');
  }
  function posturePlan(plan,key){
    const a=plan.exercises;
    a[0].id=a[0].id.replace(/_14$/,"")+"_15";
    const drill=(id,n,pace,sets=1,rest=0,prefix="",stage=1)=>{
      const [e]=block(key,stage,[[id,sets,n,rest,prefix+"下"]]);
      return {...e,id:"posture_"+id,pace,swap:prefix?5:0,posture:true};
    };
    const start=()=>a.findIndex(e=>e.stage===stages[1]);
    const chin=stage=>drill("chin",6,7,1,0,"",stage);
    const spine=stage=>drill("thorax",8,5,1,0,"",stage);
    const slide=drill("slide",10,4,2,45),rot=drill("rotate",10,4,1,0,"每側"),nod=drill("nod",6,7);
    if(key==="A"||key==="B"){
      a[0].target=105;a[1].target=30;
      const monday=localDay(new Date())===0;
      a.splice(2,0,chin(0),...(monday?[spine(0)]:[]));
      plan.times=[monday?6:5,34,5];
    }else if(key==="U"||key==="F"){
      a[0].target=180;plan.times=[6,33,5];
      if(key==="U"){
        a.splice(start(),1,slide);
        a.splice(a.findIndex(e=>e.svg==="ytw"),0,rot);
        a.splice(a.findIndex(e=>e.svg==="knee"),0,nod);
      }else{
        a.find(e=>e.svg==="walkEasy").target=600;
        a.splice(start(),0,slide,rot,nod);
      }
    }else a.splice(start(),0,chin(1),spine(1));
    return plan;
  }
  const previousWorkout=currentWorkout;
  currentWorkout=function(){
    const key=currentWorkoutKey;
    const set=settings.mode==="bodyweight"?bodyweightWorkouts:baseWorkouts;
    const variants=["intro","standard","recovery"];
    const old=variants.find(v=>sessionState["v12_"+key+"0_march_"+v]);
    const prior=variants.find(v=>sessionState["v12_"+key+"0_march_"+v+"_13"]);
    const v14=variants.find(v=>sessionState["v12_"+key+"0_march_"+v+"_14"]);
    const saved=old||prior||v14||variants.find(v=>sessionState["v12_"+key+"0_march_"+v+"_15"]);
    if(!saved && Object.keys(sessionState).length) return previousWorkout();
    const variant=saved||variantFor(key);
    const fly=key==="U"&&variant==="recovery"&&(sessionState.v12_U0_march_recovery_15||sessionState.v12_U0_march_recovery_14)?.fly===true;
    const id="balanced-"+settings.mode+key+variant+(old?"-old":prior?"-13":v14?"-14":"-15")+(fly?"-fly":"");
    if(!plans.has(id)){
      const plan=buildBalanced(set,key,variant,!!old,!!prior,fly);
      plans.set(id,old||prior||v14?plan:posturePlan(plan,key));
    }
    return plans.get(id);
  };
  for(const key of Object.keys(warm)){
    buildBalanced(baseWorkouts,key,"standard").exercises.filter(e=>!e.fixed).forEach(e=>knownExerciseIds.add(e.id));
  }
  weekly[1].label="肩胛穩定＋後肩＋核心";
  weekly[4].label="下半身恢復＋伸展"; weekly[6].label="全身活動度＋伸展（彈性休息）";

  // Independent, deadline-based mini session. Do not enter the workout history.
  const rounds=[
    ["chin",40,"眼睛平視，頭部輕輕後移。每次停 5 秒，放鬆 3 秒。"],
    ["roll",30,"肩膀放鬆，先向後繞環，再向前繞環。"],
    ["slide",40,"前臂輕貼牆面，向上、向下各 2 秒。"],
    ["chest",20,"左前臂貼牆，胸口輕輕轉離牆面。","左側"],
    ["chest",20,"換右前臂貼牆，肩膀放鬆。","右側"],
    ["breath",30,"放鬆下顎與肩膀，一手放腹部，慢慢呼吸。"]
  ];
  function refreshCount(){
    $("#neckCount").textContent="今日 "+storage.get("neckCount:"+dateKey(),0)+" 次";
  }
  refreshCount();
  document.addEventListener("visibilitychange",refreshCount);
  setInterval(refreshCount,30000);
  $("#reviewForm").onsubmit=ev=>{
    ev.preventDefault();
    const date=dateKey(),logs=storage.get("strengthReviews",[]).filter(x=>x.date!==date);
    logs.push({...Object.fromEntries(new FormData(ev.target)),date});
    storage.set("strengthReviews",logs);
    reviewPanel();
  };
  reviewPanel();
  const dialog=$("#neckDialog");
  let miniStart=null,miniMs=0,miniTimer=null,shown=-1;
  const miniElapsed=()=>miniMs+(miniStart===null?0:Math.max(0,Date.now()-miniStart));
  function pauseMini(){
    miniMs=Math.min(180000,miniElapsed());
    miniStart=null;clearInterval(miniTimer);miniTimer=null;
  }
  function paintMini(){
    const elapsed=Math.min(180,Math.floor(miniElapsed()/1000));
    let index=0,left=elapsed;
    while(index<rounds.length&&left>=rounds[index][1])left-=rounds[index++][1];
    const done=index===rounds.length;
    if(done){
      pauseMini();
      if(shown!==index){
        const k="neckCount:"+dateKey();
        storage.set(k,storage.get(k,0)+1);
        refreshCount();
      }
    }
    if(shown!==index){
      if(shown>=0&&index>shown)beep(done?880:660,.22);
      shown=index;
      const [id,,tip,side]=rounds[index]||[];
      $("#neckTitle").textContent=done?"練習完成":moves[id][0]+(side?" · "+side:"");
      $("#neckArt").innerHTML=done?"":svgs[id];
      $("#neckTip").textContent=done?"休息一下，回到舒服的姿勢。":tip;
      const next=rounds[index+1];
      $("#neckNext").textContent=done?"本次共 3 分鐘":next?"接著做 "+moves[next[0]][0]+" "+(next[3]||"")+" · "+next[1]+" 秒":"最後一段";
    }
    $("#neckProgress").value=elapsed;
    $("#neckTotal").textContent="全程剩餘 "+formatClock(180-elapsed);
    const cue=index===0?(left%8<5?"輕收":"放鬆"):index===1?(left<15?"向後":"向前"):index===2?(left%4<2?"上滑":"下滑"):"";
    $("#neckClock").textContent=formatClock(done?0:rounds[index][1]-left);
    $("#neckPlay").textContent=done?"再做一次":miniStart!==null?"暫停"+(cue?" · "+cue:""):miniMs?"繼續":"開始";
  }
  function resetMini(){pauseMini();miniMs=0;shown=-1;paintMini();}
  $("#neckOpen").onclick=()=>{
    if(Object.values(sessionState).some(st=>st.totalStart!=null||st.startedAt!=null||st.fill?.start!=null)||
       restEndsAt>Date.now()||(cardioState.running&&!cardioState.paused)){
      alert("請先暫停目前計時或結束組間休息，再開啟肩頸練習。");return;
    }
    paintMini();
    if(dialog.showModal)dialog.showModal();else dialog.setAttribute("open","");
  };
  $("#neckPlay").onclick=()=>{
    if(miniStart!==null)pauseMini();
    else{
      if(miniMs>=180000)resetMini();
      miniStart=Date.now();miniTimer=setInterval(paintMini,150);
    }
    paintMini();
  };
  $("#neckReset").onclick=resetMini;
  $("#neckClose").onclick=()=>{
    pauseMini();
    if(dialog.close)dialog.close();else dialog.removeAttribute("open");
  };
  dialog.addEventListener("close",pauseMini);
  dialog.addEventListener("cancel",pauseMini);
  // UI 文案。


  const planHero=document.querySelector("#planSection .hero");
  if(planHero){
    const sub=planHero.querySelector(".sub");
    const pill=planHero.querySelector(".pill");
    if(sub) sub.textContent="3 天全身重訓・肩頸控制與胸椎活動・週日彈性恢復";
    if(pill) pill.textContent="每週 7 天";
  }

  const planNote=document.querySelector("#planSection .small-note");
  if(planNote){
    planNote.textContent="每天目標 40–50 分鐘。正式訓練後預留收操，距 44 分鐘尚差至少 15 秒才安排輕鬆補時，可略過。前 3 次主訓練採適應版，伏地挺身 2 組 × 8 下，正式期 3 組 × 6 下。週一完成 B 後，週二預設恢復版。肩膀恢復良好可在暖身時加做反向飛鳥。啞鈴重量只計槓片，握桿和鎖扣另計。週三、五、日免器材，週日疲累可休息。深蹲、臥推和硬舉連續兩次穩定達標才試重。完成動作後選擇難度，下次可套用建議。Full Body A/B 依實際完成順序輪替。";
  }
})();
