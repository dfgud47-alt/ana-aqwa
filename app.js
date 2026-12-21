const $=s=>document.querySelector(s);
const STORE="ana-aqwa-data-v2";
const today=()=>iso(new Date());
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const dateObj=s=>new Date(s+"T12:00:00");
const plusDays=(s,n)=>{let d=dateObj(s);d.setDate(d.getDate()+n);return iso(d)};
const fmt=s=>dateObj(s).toLocaleDateString("ar-LY",{weekday:"long",day:"numeric",month:"long"});
const blank=()=>({startDate:today(),profile:{name:"صفية"},logs:{},walks:{},skills:{},period:{active:false,startedAt:null},reminders:true});
let data=load(),workouts={},quarter=[],techniques=[],roadmap=[],page="home",activeSkill=null,timerHandle=null,timerLeft=0;
function load(){try{let x=JSON.parse(localStorage.getItem(STORE)||"null");return x?{...blank(),...x,profile:{...blank().profile,...x.profile},period:{...blank().period,...x.period}}:blank()}catch{return blank()}}
function save(){localStorage.setItem(STORE,JSON.stringify(data))}
function log(d=today()){return data.logs[d]||(data.logs[d]={strength:false,walk:false,mobility:false,technique:false,exercises:{}})}
function dayNumber(d=today()){return Math.max(1,Math.min(90,Math.floor((dateObj(d)-dateObj(data.startDate))/86400000)+1))}
function planDay(d=today()){let n=dayNumber(d);return quarter[n-1]||quarter[89]}
function workoutCode(d=today()){let wd=dateObj(d).getDay();return ({6:"A",1:"B",3:"C"})[wd]||null}
function workoutLevel(){let n=dayNumber();return n<=30?{sets:1,extra:0,label:"مرحلة التأسيس"}:n<=60?{sets:2,extra:0,label:"مرحلة بناء التحمل"}:{sets:2,extra:1,label:"مرحلة تثبيت الأداء"}}
function activeDays(){return Object.values(data.logs).filter(x=>x.strength||x.walk||x.mobility||x.technique).length}
function walkTotal(){return Object.values(data.walks).reduce((a,b)=>a+(Number(b)||0),0)}
function skillTotal(){return Object.values(data.skills).reduce((a,b)=>a+b.filter(Boolean).length,0)}
function nav(p){page=p;render()}
function setTitle(){let name=data.profile.name||"صفية";$("#welcomeTitle").textContent=`مرحبًا يا ${name} ♡`;$("#welcomeLine").textContent=data.period.active?"خذي راحتك؛ الراحة جزء من رحلتك.":"كل يوم فرصة صغيرة لتصبحي أقوى."}
function heading(title,sub=""){return `<div class="section-heading"><h2>${title}</h2>${sub?`<span class="subtle">${sub}</span>`:""}</div>`}
function button(label,action,primary=false){return `<button class="btn-small ${primary?"primary":""}" data-action="${action}">${label}</button>`}
function render(){
 if(!quarter.length)return;
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("selected",b.dataset.page===page));
 setTitle();let d=today(),p=planDay(d),w=workoutCode(d),l=log(d),n=dayNumber(d),html="";
 if(page==="home"){
  let percent=Math.round(n/90*100);
  html=heading("رحلتك حتى الآن","الأيام التسعون الأولى")+`<div class="grid">
  <div class="card"><span class="stat-label">مرحلة الرحلة</span><div class="stat" style="font-size:1.2rem">${p.phase}</div><div class="progress"><span style="width:${percent}%"></span></div><small class="subtle">${percent}% من المرحلة الأولى</small></div>
  <div class="card"><span class="stat-label">أيام النشاط المسجلة</span><div class="stat">${activeDays()}</div><small class="subtle">كل خطوة لها قيمة</small></div>
  <div class="card"><span class="stat-label">مجموع المشي</span><div class="stat">${walkTotal()}</div><small class="subtle">دقيقة مسجلة</small></div>
  <div class="card"><span class="stat-label">مراحل المهارات</span><div class="stat">${skillTotal()}</div><small class="subtle">من أصل ${techniques.length*5}</small></div></div>
  ${heading("خطة اليوم",fmt(d))}
  <div class="card"><div class="task-list">
  <div class="task-row"><div class="task-left"><span class="task-icon">🏋️</span><div><b>${w?`جلسة التقوية — برنامج ${w}`:"يوم تعافٍ من التقوية"}</b><div class="subtle">${w?"جلسة قصيرة مع راحة بين الحركات":"مهارات أو مرونة لطيفة"}</div></div></div><span class="pill">${l.strength?"مكتملة":w?"مقررة":"راحة"}</span></div>
  <div class="task-row"><div class="task-left"><span class="task-icon">👟</span><div><b>المشي</b><div class="subtle">هدف اليوم ${p.walkMinutes} دقيقة</div></div></div><span class="pill">${data.walks[d]||0} / ${p.walkMinutes}</span></div>
  <div class="task-row"><div class="task-left"><span class="task-icon">🎯</span><div><b>مهارة اليوم</b><div class="subtle">${p.technique}</div></div></div><span class="pill">${l.technique?"تم":"اختياري"}</span></div>
  <div class="task-row"><div class="task-left"><span class="task-icon">🌿</span><div><b>حركة ومرونة</b><div class="subtle">5 دقائق لطيفة</div></div></div><span class="pill">${l.mobility?"تم":"اختياري"}</span></div></div>
  <div class="btn-row">${button("افتحي جدول اليوم","today",true)}${button("ابدئي المشي","walk")}${button("شاهدي الحديقة","garden")}</div></div>
  ${data.period.active?`<div class="notice">🌸 وضع الراحة مفعّل. لا توجد مهام متأخرة ولا حاجة للتعويض.</div>`:""}
  ${heading("مراحل السنة","تحديث التقوية كل ثلاثة أشهر")}
  <div class="month-strip">${roadmap.slice(0,3).map(m=>`<div class="month-item"><strong>الشهر ${m.month}</strong>${m.title}</div>`).join("")}</div>`;
 }
 if(page==="today"){
  html=heading("جدول اليوم",fmt(d))+`<div class="card"><h3>مهامك اليوم</h3>
  <div class="task-list">
  <label class="task-row"><span class="task-left"><span class="task-icon">🏋️</span><span>${w?`التقوية — برنامج ${w}`:"راحة من التقوية"}</span></span>${w?`<input class="check" type="checkbox" data-log="strength" ${l.strength?"checked":""}>`:`<span class="pill">راحة</span>`}</label>
  <label class="task-row"><span class="task-left"><span class="task-icon">👟</span><span>المشي — ${p.walkMinutes} دقيقة</span></span><input class="check" type="checkbox" data-log="walk" ${l.walk?"checked":""}></label>
  <label class="task-row"><span class="task-left"><span class="task-icon">🎯</span><span>تدريب مهارة — ${p.technique}</span></span><input class="check" type="checkbox" data-log="technique" ${l.technique?"checked":""}></label>
  <label class="task-row"><span class="task-left"><span class="task-icon">🌿</span><span>مرونة أو حركة لطيفة — 5 دقائق</span></span><input class="check" type="checkbox" data-log="mobility" ${l.mobility?"checked":""}></label></div>
  <div class="btn-row">${button("تفاصيل التقوية","strength",true)}${button("تسجيل المشي","walk")}${button("المهارات","skills")}</div></div>
  <div class="notice">الجمعة راحة من التقوية. المشي اختياري حسب طاقتك، ولا تعوّضي ما فاتك. إذا ظهر ألم أو دوار أو ضيق نفس غير معتاد فتوقفي.</div>
  <div class="card"><h3>🌸 وضع الراحة</h3><p>${data.period.active?"وضع الراحة مفعّل؛ لا تُحسب الأيام المتوقفة إخفاقًا.":"يمكنك تفعيل وضع الراحة في أيام الحيض أو التعب أو المرض."}</p>${data.period.active?button("إنهاء وضع الراحة","period-off") : button("تفعيل وضع الراحة","period-on")}</div>`;
 }
 if(page==="strength"){
  let code=w||"A",obj=workouts[code],level=workoutLevel();
  html=heading("برنامج التقوية اليومي",w?`برنامج ${code} • ${level.label}`:"اليوم ليس يوم تقوية");
  html+=`<div class="card"><div class="task-row"><div><h3>${obj.title}</h3><span class="subtle">${obj.focus}</span></div><span class="pill">${level.sets} مجموعة مبدئيًا</span></div>
  <p class="subtle">إحماء 3 دقائق، ثم الحركات بهدوء، وختام لطيف. لا تتجاوزي 15–20 دقيقة.</p>`;
  obj.exercises.forEach((e,i)=>{let checked=!!l.exercises[e.id+"-"+i];html+=`<div class="exercise"><img src="assets/exercises/${e.id}.svg" alt="${e.name}"><div><h3>${e.name}</h3><div class="exercise-meta"><span class="tag">${e.reps}</span><span class="tag">${level.sets} مجموعة</span><span class="tag">راحة ${e.rest} ث</span></div><p>${e.tip}</p><label class="subtle"><input class="check" type="checkbox" data-exercise="${e.id}-${i}" ${checked?"checked":""}> أنجزت الحركة</label></div></div>`});
  html+=`<div class="btn-row">${button("تسجيل إكمال الجلسة","finish-strength",true)}${button("إلغاء تحديد الحركات","clear-exercises")}</div></div>
  <div class="notice">التدرج المقترح: الشهر الأول مجموعة واحدة لتعلم الوضعية. الشهر الثاني مجموعتان إذا كان الأداء مريحًا. الشهر الثالث مجموعتان مع زيادة بسيطة في بعض التكرارات عند القدرة. لا تزيدي الحمل عند الألم أو التعب.</div>
  <div class="card"><h3>مؤقت الراحة</h3><div class="center"><div class="timer" id="timer">00:45</div><div class="btn-row" style="justify-content:center">${button("ابدئي 30 ثانية","timer-30")}${button("ابدئي 45 ثانية","timer-45")}${button("إيقاف","timer-stop")}</div></div></div>`;
 }
 if(page==="walk"){
  let goal=p.walkMinutes,done=Number(data.walks[d]||0);
  html=heading("مسيرتي في المشي 👟","كل خطوة تُحسب")+`<div class="card center"><div class="stat">${done} / ${goal}</div><p>دقيقة مشي مسجلة اليوم</p><div class="progress"><span style="width:${Math.min(100,done/goal*100)}%"></span></div>
  <label class="field" style="justify-content:center">مدة المشي بالدقائق <input type="number" id="walkValue" min="0" max="240" value="${done}"></label>
  <div class="btn-row" style="justify-content:center">${button("حفظ المشي","save-walk",true)}${button("إكمال هدف اليوم","walk-goal")}</div></div>
  <div class="card"><h3>التدرج في الشهر الأول</h3><p>يبدأ الهدف من 30 دقيقة ويزيد دقيقة يوميًا حتى 40 دقيقة، ثم يثبت. هذه أهداف مقترحة وليست إلزامًا؛ يمكنك تثبيت المدة أو تقليلها في أيام التعب.</p><span class="badge">هدف اليوم: ${goal} دقيقة</span><span class="badge">المجموع: ${walkTotal()} دقيقة</span></div>
  ${heading("سجل آخر سبعة أيام")}
  <div class="card">${Array.from({length:7},(_,i)=>{let day=plusDays(d,i-6);return `<div class="task-row"><span>${fmt(day)}</span><b>${data.walks[day]||0} دقيقة</b></div>`}).join("")}</div>`;
 }
 if(page==="skills"){
  html=heading("مهاراتي وتقنياتي","كل مهارة لها مسار مستقل")+`<div class="grid">${techniques.map(t=>{let a=data.skills[t.id]||[],count=a.filter(Boolean).length;return `<div class="card skill-card"><span class="skill-emoji">${t.emoji}</span><h3>${t.name}</h3><p class="subtle">${t.desc}</p><div class="progress"><span style="width:${count/5*100}%"></span></div><span class="subtle">${count} من 5 مراحل</span>${button("عرض مسار المهارة","skill-"+t.id,true)}</div>`}).join("")}</div><div id="skillPanel"></div>`;
  if(activeSkill){let t=techniques.find(x=>x.id===activeSkill);if(t){let a=data.skills[t.id]||[];html+=`<div class="card" id="activeSkill"><h3>${t.emoji} ${t.name}</h3><p>${t.desc}</p><p class="subtle">التكرار: ${t.frequency}</p><div class="notice">${t.safety}</div>${t.stages.map((s,i)=>`<label class="stage"><input class="check" type="checkbox" data-stage="${i}" ${a[i]?"checked":""}><span><b>المرحلة ${i+1}</b><br>${s}</span></label>`).join("")}<p class="subtle">انتقلي للمرحلة التالية عندما تصبح الحالية مريحة ومتحكمًا بها.</p></div>`}}
 }
 if(page==="garden"){
  let n=activeDays(),flowers=Math.min(60,n);
  html=heading("حديقة الإنجاز 🌷","حديقتك تكبر بخطواتك")+`<div class="garden-box"><div style="font-size:2rem">🌳</div><h2 style="color:var(--olive)">أحسنتِ يا ${data.profile.name||"صفية"}!</h2><p>كل نشاط تسجلينه يزهر في حديقتك.</p><div class="garden-flowers">${Array.from({length:flowers},(_,i)=>["🌸","🌼","🌷","🌻"][i%4]).join(" ")||"🌱"}</div><div class="stat">${n}</div><small>يوم نشاط مسجل</small></div>
  <div class="grid" style="margin-top:12px"><div class="card"><h3>🌱 بداية الرحلة</h3><p>${n>=1?"حصلتِ على شارة البداية!":"تُفتح عند تسجيل أول نشاط."}</p>${n>=1?'<span class="badge">بدأت رحلتي</span>':""}</div><div class="card"><h3>🌼 أسبوع من الحركة</h3><p>${n>=7?"أحسنتِ، سبعة أيام نشاط!":"تُفتح عند تسجيل 7 أيام."}</p>${n>=7?'<span class="badge">المثابرة</span>':""}</div><div class="card"><h3>🏆 ثلاثون يومًا</h3><p>${n>=30?"إنجاز جميل!":"تُفتح عند 30 يوم نشاط."}</p>${n>=30?'<span class="badge">قوة الاستمرار</span>':""}</div></div>`;
 }
 if(page==="flexibility"){
  const moves=[
   ["إطالة ربلة الساق","قفي مقابل الحائط، ضعي قدمًا خلف الأخرى واثني الركبة الأمامية قليلًا مع بقاء الكعب الخلفي على الأرض.","20 ثانية لكل جهة"],
   ["إطالة خلف الفخذ","اجلسي على طرف كرسي ثابت ومدّي ساقًا للأمام مع ظهر مستقيم، وميلي قليلًا من الورك.","15–20 ثانية لكل جهة"],
   ["فتح الصدر","شبكي اليدين خلف الظهر أو ضعيهما على جانبي الباب وافتحي الصدر بلطف دون ألم.","15 ثانية"],
   ["إطالة جانبية","ارفعي ذراعًا فوق الرأس وميلي بالجذع إلى الجانب الآخر برفق.","15 ثانية لكل جهة"],
   ["تحريك الكتفين","ارفعي الكتفين ودوّريهما للخلف ثم للأمام بحركة بطيئة.","8 دورات"],
   ["حركة الكاحل","حرّكي القدم في دوائر صغيرة في الاتجاهين وأنت جالسة.","8 دوائر لكل قدم"]
  ];
  html=heading("المرونة والحركة 🌿","حركات لطيفة دون إجبار")+`<div class="notice">الاستطالة تكون مريحة وليست مؤلمة. لا تهزي الجسم ولا تضغطي للوصول إلى مدى أكبر. يمكنك الاكتفاء بحركة واحدة أو اثنتين.</div><div class="card"><h3>جلسة مرونة خفيفة — 5 إلى 8 دقائق</h3>${moves.map((m,i)=>`<div class="exercise"><div class="task-icon" style="font-size:1.7rem">🌿</div><div><h3>${m[0]}</h3><p>${m[1]}</p><span class="tag">${m[2]}</span><label class="subtle"><input class="check" type="checkbox" data-flex="${i}"> أنجزت الحركة</label></div></div>`).join("")}<div class="btn-row">${button("تسجيل جلسة المرونة","finish-flex",true)}</div></div>`;
 }
 if(page==="calendar"){
  let start=dateObj(data.startDate),monthStart=new Date(start.getFullYear(),start.getMonth(),1,12),monthName=monthStart.toLocaleDateString("ar-LY",{month:"long",year:"numeric"});
  let offset=monthStart.getDay(),daysIn=new Date(start.getFullYear(),start.getMonth()+1,0).getDate();
  let cells=Array.from({length:offset},()=>'<span></span>').join("");
  for(let day=1;day<=daysIn;day++){let dt=new Date(start.getFullYear(),start.getMonth(),day,12),key=iso(dt),l=data.logs[key]||{},done=l.strength||l.walk||l.mobility||l.technique;cells+=`<button class="cal-day ${done?"done":""} ${key===today()?"today":""} ${dt.getDay()===5?"rest":""}" data-date="${key}">${day}</button>`}
  html=heading("تقويم الرحلة 📅",monthName)+`<div class="card"><p class="subtle">الأخضر: يوم سُجل فيه نشاط • البيج: يوم راحة الجمعة • الإطار: اليوم</p><div class="calendar">${["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"].map(x=>`<span class="subtle center">${x.slice(0,1)}</span>`).join("")}${cells}</div><div id="calendarDetail" class="notice">اختاري يومًا لعرض تفاصيله.</div></div><div class="card"><h3>توزيع الأسبوع</h3><p>السبت: برنامج A • الاثنين: برنامج B • الأربعاء: برنامج C • الجمعة: راحة من التقوية. بقية الأيام للمهارات والمرونة والتعافي.</p></div>`;
 }
 if(page==="reports"){
  let strength=Object.values(data.logs).filter(x=>x.strength).length,days=activeDays();
  html=heading("تقاريري وتقدمي","تقييم بلا وزن أو مقارنة بالآخرين")+`<div class="grid"><div class="card"><span class="stat-label">أيام النشاط</span><div class="stat">${days}</div></div><div class="card"><span class="stat-label">جلسات التقوية</span><div class="stat">${strength}</div></div><div class="card"><span class="stat-label">دقائق المشي</span><div class="stat">${walkTotal()}</div></div><div class="card"><span class="stat-label">مراحل المهارات</span><div class="stat">${skillTotal()}</div></div></div>
  ${heading("تقييم نهاية الشهر")}
  <div class="card"><p>راجعي هذه الأسئلة في نهاية كل شهر، واكتبي ملاحظاتك لنفسك.</p><div id="reviewQuestions">${["هل أصبحت الحركات أسهل وأكثر ثباتًا؟","هل أستطيع إكمال الجلسة دون إجهاد زائد؟","هل تحسن توازني أو تحكمي؟","هل احترمت الراحة عند الحاجة؟","ما المهارة التي أريد تحسينها؟"].map((q,i)=>`<label class="stage"><input type="checkbox" class="check" data-review="${i}"><span>${q}</span></label>`).join("")}</div><textarea id="reviewNote" placeholder="ملاحظات الشهر..." style="width:100%;min-height:80px;border:1px solid var(--line);border-radius:12px;padding:10px;font:inherit;margin-top:10px"></textarea><div class="btn-row">${button("حفظ مراجعة الشهر","save-review",true)}${button("تصدير تقرير","export")}</div></div>
  ${heading("مسار السنة")}
  <div class="grid">${roadmap.map(m=>`<div class="card"><span class="pill">الشهر ${m.month}</span><h3>${m.title}</h3><p class="subtle">${m.goal}</p></div>`).join("")}</div>
  <div class="notice">البرنامج التفصيلي الحالي يغطي أول 90 يومًا. تتجدد خطة التقوية بعد كل ثلاثة أشهر، مع بقاء التقارير والإنجازات محفوظة.</div>`;
 }
 if(page==="settings"){
  html=heading("الإعدادات والخصوصية","بياناتك محفوظة على هذا الجهاز")+`<div class="card">
  <div class="settings-row"><label for="profileName">اسم الترحيب</label><input id="profileName" value="${data.profile.name||""}" style="max-width:130px;padding:8px;border:1px solid var(--line);border-radius:10px"></div>
  <div class="settings-row"><label for="planStart">تاريخ بداية الخطة</label><input id="planStart" type="date" value="${data.startDate}" style="padding:8px;border:1px solid var(--line);border-radius:10px"></div>
  <div class="settings-row"><span>التنبيهات داخل التطبيق</span><input id="reminders" type="checkbox" class="check" ${data.reminders?"checked":""}></div>
  <div class="btn-row">${button("حفظ الإعدادات","save-settings",true)}${button("تصدير نسخة احتياطية","export")}${button("استيراد نسخة","import")}</div>
  <div class="notice warning">مهم: بياناتك محفوظة محليًا في المتصفح. صدّري نسخة احتياطية قبل مسح بيانات الموقع أو تغيير الجهاز. لا تحذفي بيانات الموقع عند تحديث ملفات التطبيق.</div></div>
  ${heading("عن التطبيق")}
  <div class="card"><h3>أنا أقوى — رحلة 365 يومًا</h3><p>تطبيق شخصي لمتابعة القوة والحركة والمهارات والإنجازات. برنامج التقوية يُحدّث كل ثلاثة أشهر، أما بياناتك فتبقى محفوظة.</p><span class="badge">نسخة الواجهة: 2.0</span><span class="badge">خطة التقوية: الربع الأول</span></div>`;
 }
 $("#pageContent").innerHTML=html;
 bindPage();
}
function bindPage(){
 document.querySelectorAll("[data-page]").forEach(b=>b.onclick=e=>{e.preventDefault();nav(b.dataset.page)});
 document.querySelectorAll("[data-log]").forEach(x=>x.onchange=()=>{log()[x.dataset.log]=x.checked;save();render()});
 document.querySelectorAll("[data-exercise]").forEach(x=>x.onchange=()=>{log().exercises[x.dataset.exercise]=x.checked;save()});
 document.querySelectorAll("[data-stage]").forEach(x=>x.onchange=()=>{let a=data.skills[activeSkill]||[];a[+x.dataset.stage]=x.checked;data.skills[activeSkill]=a;save();render()});
 document.querySelectorAll("[data-flex]").forEach(x=>x.onchange=()=>{log().flexMoves=log().flexMoves||{};log().flexMoves[x.dataset.flex]=x.checked;save()});
 document.querySelectorAll("[data-date]").forEach(x=>x.onclick=()=>{let k=x.dataset.date,l=data.logs[k]||{},p=planDay(k),w=workoutCode(k);$("#calendarDetail").innerHTML=`<b>${fmt(k)}</b><br>${w?`جلسة التقوية: برنامج ${w}`:"راحة من التقوية"}<br>هدف المشي: ${p?.walkMinutes||30} دقيقة<br>المهارة: ${p?.technique||"—"}<br>الحالة: ${(l.strength||l.walk||l.mobility||l.technique)?"سُجل نشاط":"لم يُسجل نشاط"}`});
 document.querySelectorAll("[data-action]").forEach(b=>b.onclick=()=>action(b.dataset.action));
 $("#settingsBtn").onclick=()=>nav("settings");
 $("#bellBtn").onclick=()=>alert(data.reminders?"تذكير لطيف: الحركة بقدر الاستطاعة، والراحة جزء من الخطة.":"التنبيهات داخل التطبيق غير مفعلة.");
}
function action(a){
 if(a.startsWith("skill-")){activeSkill=a.slice(6);render();setTimeout(()=>$("#activeSkill")?.scrollIntoView({behavior:"smooth",block:"start"}),40);return}
 if(a==="finish-flex"){log().mobility=true;save();alert("أحسنتِ! سُجلت جلسة المرونة 🌿");render();return}
 if(a==="finish-strength"){log().strength=true;save();alert("أحسنتِ! تم تسجيل جلسة التقوية 🌱");render();return}
 if(a==="clear-exercises"){log().exercises={};log().strength=false;save();render();return}
 if(a==="save-walk"){let v=Math.max(0,Math.min(240,Number($("#walkValue").value)||0));data.walks[today()]=v;log().walk=v>0;save();render();return}
 if(a==="walk-goal"){$("#walkValue").value=planDay().walkMinutes;action("save-walk");return}
 if(a==="period-on"){data.period={active:true,startedAt:today()};save();render();return}
 if(a==="period-off"){data.period.active=false;save();render();return}
 if(a==="timer-30"||a==="timer-45"){timerLeft=a==="timer-30"?30:45;runTimer();return}
 if(a==="timer-stop"){clearInterval(timerHandle);timerHandle=null;$("#timer").textContent="00:00";return}
 if(a==="export"){exportData();return}
 if(a==="import"){$("#importFile").click();return}
 if(a==="save-settings"){data.profile.name=$("#profileName").value.trim()||"صفية";data.startDate=$("#planStart").value||data.startDate;data.reminders=$("#reminders").checked;save();nav("home");return}
 if(a==="save-review"){let answers=[...document.querySelectorAll("[data-review]")].map(x=>x.checked),note=$("#reviewNote").value;data.reviews=data.reviews||{};data.reviews[new Date().toISOString().slice(0,7)]={answers,note};save();alert("حُفظت مراجعتك الشهرية.");return}
}
function runTimer(){clearInterval(timerHandle);let el=$("#timer");if(!el)return;const draw=()=>{el.textContent=`${String(Math.floor(timerLeft/60)).padStart(2,"0")}:${String(timerLeft%60).padStart(2,"0")}`};draw();timerHandle=setInterval(()=>{timerLeft--;draw();if(timerLeft<=0){clearInterval(timerHandle);timerHandle=null;alert("انتهت فترة الراحة 🌿")}},1000)}
function exportData(){let blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="ana-aqwa-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$("#importFile").addEventListener("change",async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!x.logs||!x.startDate)throw Error();data={...blank(),...x};save();alert("تم استيراد النسخة الاحتياطية.");nav("home")}catch{alert("الملف غير صالح أو لا يحتوي نسخة احتياطية من التطبيق.")}e.target.value=""});
Promise.all(["data/workouts.json","data/quarter-one.json","data/techniques.json","data/annual-roadmap.json"].map(u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()}))).then(([w,q,t,r])=>{workouts=w;quarter=q;techniques=t;roadmap=r;render()}).catch(err=>{$("#pageContent").innerHTML='<div class="notice warning">تعذر تحميل بيانات التطبيق. تأكدي من رفع مجلد data كاملًا إلى جذر المستودع.</div>'});
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
