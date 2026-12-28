// Script of grammar.html. It sits in its own file (not inline) so that the page's
// Content-Security-Policy can forbid inline scripts.
{
const ZW='‌';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const A=[
{w:'بزرگ',t:'bozorg'},
{w:'گرم',t:'garm'},
{w:'مهم',t:'mohem'},
{w:'قدیمی',t:'qadimi',n:'נגמר ב־ی: עדיף לכתוב את הסיומת בנפרד, בחצי רווח.'},
{w:'تازه',t:'tāze',n:'נגמר ב־ה שקטה: חובה לכתוב את הסיומת בנפרד.'},
{w:'خوب',t:'khub',c:'بهتر',s:'بهترین',ct:'behtar',st:'behtarin',n:'יוצא דופן! خوب'+ZW+'تر קיים, אבל بهتر נפוץ הרבה יותר. תמיד מחובר.'},
{w:'زیاد',t:'ziyād',c:'بیشتر',s:'بیشترین',ct:'bishtar',st:'bishtarin',n:'יוצא דופן: "יותר" = بیشتر, "הכי הרבה" = بیشترین.'}
];
const HE=[['גדול','גדול יותר','הכי גדול'],['חם','חם יותר','הכי חם'],['חשוב','חשוב יותר','הכי חשוב'],['ישן','ישן יותר','הכי ישן'],['טרי','טרי יותר','הכי טרי'],['טוב','טוב יותר','הכי טוב'],['הרבה','יותר','הכי הרבה']];
const chips=$('chips');
chips.innerHTML=A.map((a,i)=>`<button type="button" class="chip" data-i="${i}" aria-pressed="${i===0}">${a.w}</button>`).join('');
const show=i=>{
const a=A[i];
$('l0').textContent=a.w;$('l1').textContent=a.c||a.w+ZW+'تر';$('l2').textContent=a.s||a.w+ZW+'ترین';
$('h0').textContent=HE[i][0];$('h1').textContent=HE[i][1];$('h2').textContent=HE[i][2];
$('t0').textContent=a.t;$('t1').textContent=a.ct||a.t+'-tar';$('t2').textContent=a.st||a.t+'-tarin';
$('lnote').textContent=a.n||'רגיל: ـتر ליתרון, ـترین להפלגה. אפשר לכתוב מחובר או בחצי רווח.';
for(const b of chips.children)b.setAttribute('aria-pressed',b.dataset.i==i);
};
chips.addEventListener('click',e=>{const b=e.target.closest('.chip');if(b)show(+b.dataset.i)});
show(0);

/* [infinitive, Hebrew, past stem, present stem, note] */
const V=[
['آمدن','לבוא','آمد','آ (آی)','ی מעבר: می'+ZW+'آیم. ציווי: بیا'],
['افتادن','ליפול','افتاد','افت','הווה: می'+ZW+'افتم / میُفتم. ציווי: بیفت'],
['ایستادن','לעמוד','ایستاد','ایست',''],
['آوردن','להביא','آورد','آور','ציווי: بیاور'],
['انداختن','לזרוק','انداخت','انداز','ציווי: بینداز'],
['بردن','לקחת (למקום)','برد','بر',''],
['برداشتن','להרים','برداشت','بردار','תחילית بر: برمی'+ZW+'دارم, ציווי بردار'],
['برگشتن','לחזור','برگشت','برگرد','תחילית بر: برمی'+ZW+'گردم, ציווי برگرد'],
['بستن','לסגור','بست','بند',''],
['بودن','להיות','بود','باش','הווה = אוגד: هستم / ـم; ציווי: باش'],
['پختن','לבשל','پخت','پز',''],
['پذیرفتن','לקבל, להסכים','پذیرفت','پذیر',''],
['پرسیدن','לשאול','پرسید','پرس','לשאול מישהו: از'],
['توانستن','להיות מסוגל','توانست','توان',''],
['خریدن','לקנות','خرید','خر',''],
['خواستن','לרצות','خواست','خواه','אי־רגולרי'],
['خواندن','לקרוא, לשיר','خواند','خوان',''],
['خوابیدن','לישון','خوابید','خواب',''],
['خوردن','לאכול','خورد','خور','ציווי: بخور (bokhor)'],
['دادن','לתת','داد','ده','אי־רגולרי'],
['داشتن','שיש ל־','داشت','دار','בלי می בהווה: دارم'],
['دانستن','לדעת','دانست','دان',''],
['دویدن','לרוץ','دوید','دو',''],
['دیدن','לראות','دید','بین','אי־רגולרי'],
['رسیدن','להגיע','رسید','رس',''],
['رفتن','ללכת','رفت','رو','אי־רגולרי'],
['ریختن','למזוג','ریخت','ریز',''],
['زدن','להכות','زد','زن',''],
['ساختن','לבנות','ساخت','ساز',''],
['شدن','להיעשות, להפוך','شد','شو','בעיקר בפעלים מורכבים'],
['شستن','לשטוף','شست','شوی','הווה: می'+ZW+'شویم'],
['شکستن','לשבור','شکست','شکن',''],
['شناختن','להכיר','شناخت','شناس',''],
['شنیدن','לשמוע','شنید','شنو',''],
['فرستادن','לשלוח','فرستاد','فرست',''],
['فروختن','למכור','فروخت','فروش',''],
['فهمیدن','להבין','فهمید','فهم',''],
['کردن','לעשות','کرد','کن','רק בפעלים מורכבים'],
['کشتن','להרוג','کشت','کش',''],
['گذاشتن','להניח','گذاشت','گذار',''],
['گرفتن','לקחת','گرفت','گیر','אי־רגולרי'],
['گفتن','לומר','گفت','گو','ی מעבר: می'+ZW+'گویم'],
['ماندن','להישאר','ماند','مان',''],
['نشستن','לשבת','نشست','نشین',''],
['نوشتن','לכתוב','نوشت','نویس','אי־רגולרי'],
['نوشیدن','לשתות','نوشید','نوش',''],
['استراحت کردن','לנוח','کرد','کن','מורכב'],
['استفاده کردن','להשתמש (ב־: از)','کرد','کن','מורכב'],
['امیدوار بودن','לקוות','بود','—','מורכב עם بودن: امیدوارم / امیدوار است'],
['انتخاب کردن','לבחור','کرد','کن','מורכב'],
['بازدید کردن','לבקר (ב־: از)','کرد','کن','מורכב'],
['به دنیا آمدن','להיוולד','آمد','آ','מורכב'],
['بیدار شدن','להתעורר','شد','شو','מורכב. ציווי: بیدار شو'],
['تماشا کردن','לצפות','کرد','کن','מורכב'],
['پیدا کردن','למצוא','کرد','کن','מורכב'],
['تمام شدن','להסתיים','شد','شو','מורכב'],
['جشن گرفتن','לחגוג','گرفت','گیر','מורכב. ציווי: جشن بگیر'],
['جمع شدن','להתאסף','شد','شو','מורכב'],
['حرف زدن','לדבר','زد','زن','מורכב. ציווי: حرف بزن'],
['درس خواندن','ללמוד','خواند','خوان','מורכב'],
['درس دادن','ללמד','داد','ده','מורכב'],
['درست کردن','להכין','کرد','کن','מורכב'],
['دست زدن','לגעת (ב־: به)','زد','زن','מורכב. ציווי שלילי: دست نزن'],
['دوست داشتن','לאהוב','داشت','دار','בלי می בהווה: دوست دارم'],
['راه رفتن','ללכת, להתהלך','رفت','رو','מורכב'],
['سوارِ … شدن','לעלות על (אוטובוס וכו׳)','شد','شو','מורכב'],
['صحبت کردن','לדבר','کرد','کن','מורכב'],
['عکس گرفتن','לצלם (את: از)','گرفت','گیر','מורכב. ציווי: عکس بگیر'],
['فراموش کردن','לשכוח','کرد','کن','מורכב'],
['فکر کردن','לחשוב','کرد','کن','מורכב'],
['کار کردن','לעבוד','کرد','کن','מורכב'],
['کمک کردن','לעזור (ל־: به)','کرد','کن','מורכב'],
['گوش دادن','להקשיב (ל־: به)','داد','ده','מורכב. ציווי שומר ב: گوش بده'],
['مسواک زدن','לצחצח שיניים','زد','زن','מורכב'],
['منتظر ماندن','לחכות','ماند','مان','מורכב'],
['نگاه کردن','להסתכל (על: به)','کرد','کن','מורכב'],
['ورزش کردن','לעשות ספורט','کرد','کن','מורכב'],
['یاد دادن','ללמד','داد','ده','מורכב'],
['خوابم برد','נרדמתי','برد','بر','ביטוי: خوابم می'+ZW+'برد']
];
const body=$('stembody');
body.innerHTML=V.map(v=>`<tr><td class="fa">${esc(v[0])}</td><td>${esc(v[1])}</td><td class="fa">${esc(v[2])}</td><td class="fa"><b>${esc(v[3])}</b></td><td>${v[4]?'<span class="tag">'+esc(v[4])+'</span>':''}</td></tr>`).join('');
const rows=[...body.rows];
const filt=()=>{
const q=$('stemq').value.trim().toLowerCase().replace(/‌/g,'');
let n=0;
rows.forEach((r,i)=>{const hit=!q||V[i].join(' ').toLowerCase().replace(/‌/g,'').includes(q);r.hidden=!hit;if(hit)n++});
$('stemcount').textContent=n+' פעלים';
};
$('stemq').addEventListener('input',filt);
filt();

const C=["אני מזהה את כל האותיות ויודע אילו אותיות לא מתחברות לאות שאחריהן", "אני יודע מתי רבים הוא ـها ומתי ـان, ואיך כותבים אותם", "אני יודע את כינויי הגוף ואת این / آن (גם לפני רבים)", "אני מחבר אזאפה (שם + תואר, שם + שם) וכותב אותה נכון אחרי ا, و, ه ו־ی", "אני מטה את האוגד המלא (هستم…) ושולל אותו (نیستم…)", "אני מטה את האוגד המקוצר וכותב אותו נכון אחרי תנועה ואחרי ה שקטה", "אני יודע מה זה שם סוג ומתי משתמשים בו", "אני בונה נשוא שמני עם לוואי ומבין מה זה סיתום", "אני מטה עבר פשוט (גזע עבר + סיומת) ושולל אותו", "אני יודע איפה נכנסים می ו־ن בפועל מורכב", "אני יודע את מילות היחס העיקריות ואילו מהן מקבלות אזאפה", "אני מוסיף כינוי שייכות חבור (ـم ـت ـش…), גם אחרי תנועה ואחרי ה שקטה", "אני יודע את מילות השאלה ואיפה הן עומדות במשפט", "אני סופר עד אלף וקורא שנים", "אני יודע ששם העצם אחרי מספר נשאר ביחיד, ומשתמש בנומרטיב", "אני משתמש ב־مالِ + כינוי מלא כש\"שלי\" הוא הנשוא", "אני יודע את סדר המילים: הפועל בסוף, ומושא מסוים מקבל را", "אני בונה עבר ממושך ושולל אותו (نمی)", "אני מבחין בין פעולת רקע לאירוע נקודתי", "אני יודע להוסיף ـتر ולבנות משפט השוואה עם از", "אני יודע ש־خوب ← بهتر ו־زیاد ← بیشتر", "אני יודע ש־ـترین בא לפני שם העצם, בלי אזאפה", "אני מזהה \"یکی از + ـترین + רבים\" = אחד ה… ביותר", "אני מוצא גזע הווה, ויודע שבגוף שלישי יחיד בהווה יש ـد", "אני יודע ש־داشتن ו־بودن (ופעלים מורכבים איתם) בהווה בלי می", "אני מוסיף ی מעבר אחרי گو ו־آ (می‌گویم, می‌آیم)", "אני יודע את ימי השבוע ואת ביטויי הזמן: לפני X, בעוד X, שעבר והבא", "אני בונה ציווי: ب + גזע הווה, ו־ید ברבים", "אני יודע מתי ב נשמטת (کردن/شدن, بر), ושולל ציווי עם نَ", "אני בונה סוביונקטיב אחרי باید, شاید, می‌خواهم, می‌توانم, امیدوارم, تا", "אני מסמן אזאפה בטקסט: שם + תואר, שם + שם, אחרי ה שקטה ולפני این", "אני קורא טקסט קצר ומוצא בו את הפועל, הנושא ו־را", "אני אומר \"שיהיה לי\" בסוביונקטיב: داشته باشم", "אני בונה מספר סודר (چهارم, بیست و یکم) וזוכר את اول, دوم, سوم", "אני כותב תאריך: سومِ آبان, بیستمِ اکتبر", "אני בונה עתיד: خواهم + גזע עבר, ולא מתבלבל עם می‌خواهم"];
const KEY='fa-course-check';
let saved={};
try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){saved={}}
const list=$('check');
list.innerHTML=C.map((c,i)=>`<li><label><input type="checkbox" id="c${i}" ${saved['c'+i]?'checked':''}><span>${esc(c)}</span></label></li>`).join('');
const prog=()=>{const n=list.querySelectorAll('input:checked').length;$('prog').textContent=`${n} מתוך ${C.length} סומנו`};
list.addEventListener('change',e=>{saved[e.target.id]=e.target.checked;try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(err){}prog()});
prog();


$('openAll').addEventListener('click',()=>{for(const d of document.querySelectorAll('#practice details'))d.open=true});
$('closeAll').addEventListener('click',()=>{for(const d of document.querySelectorAll('#practice details'))d.open=false});
}

/* ---- one unit at a time ----
   The page holds every section, but shows only one "view" (a unit, a reference page or
   an exam page) at a time, or the home screen of cards. The address (#u07, #past, #days…)
   says what to show, so old links still work: a link to anything inside a section opens
   that section's view and scrolls to it. Unit views open with the "in short" box; the full
   explanation unfolds on request, and that choice is remembered. */
{
const $=id=>document.getElementById(id);
const VIEWS=[
 ...['u01','u02','u03','u04','u05','u06','u07','u08','u09','u10','u11','u12','u13','u14'].map((k,i)=>({k,s:[k],n:i+1})),
 {k:'past',s:['past'],n:15},{k:'comp',s:['comp','sup'],n:16},{k:'present',s:['present','daily'],n:17},
 {k:'time',s:['time'],n:18},{k:'imp',s:['imp'],n:19},{k:'u20',s:['u20'],n:20},{k:'u21',s:['u21'],n:21},{k:'u22',s:['u22'],n:22},
 {k:'stems',s:['stems'],g:'דף עזר'},{k:'tenses',s:['tenses'],g:'דף עזר'},{k:'ezafe',s:['ezafe'],g:'דף עזר'},{k:'texts',s:['texts'],g:'דף עזר'},
 {k:'exam',s:['exam'],g:'לקראת המבחן'},{k:'practice',s:['practice'],g:'לקראת המבחן'},{k:'checklist',s:['checklist'],g:'לקראת המבחן'}
];
const UNITS=VIEWS.filter(v=>v.n).length;
const byKey=new Map(VIEWS.map(v=>[v.k,v]));
const ofSection=new Map(); VIEWS.forEach(v=>v.s.forEach(id=>ofSection.set(id,v)));
const home=$('home'), main=document.querySelector('main');
const sections=[...main.querySelectorAll(':scope > section')];
const card=k=>home.querySelector(`a[data-v="${k}"]`);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
VIEWS.forEach(v=>{const b=card(v.k)&&card(v.k).querySelector('b');v.t=esc(b?b.textContent.trim():$(v.s[0]).querySelector('h2').textContent.trim())});
const label=v=>v.n?`יחידה ${v.n}`:v.g;
const TITLE=document.title;

// saved state: units marked as read, and whether the full explanation stays open
const RKEY='fa-gread',FKEY='fa-gfull';
let read={};try{read=JSON.parse(localStorage.getItem(RKEY)||'{}')||{}}catch(e){read={}}
let fullPref=false;try{fullPref=localStorage.getItem(FKEY)==='1'}catch(e){}
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

// wrap everything after the "in short" box in .full, and add the unfold button
VIEWS.forEach(v=>{
 const box=$('tldr-'+v.k); if(!box) return;
 v.brief=true;
 const full=document.createElement('div'); full.className='full'; full.id='full-'+v.k;
 while(box.nextSibling) full.appendChild(box.nextSibling);
 box.after(full);
 v.s.slice(1).forEach(id=>$(id).classList.add('full'));
 const b=document.createElement('button'); b.type='button'; b.className='tldr-more'; b.setAttribute('aria-controls',full.id);
 b.innerHTML='<span class="chev" aria-hidden="true">▾</span><span class="lbl"></span>';
 box.appendChild(b);
 b.addEventListener('click',()=>{
  const open=document.body.classList.contains('brief');
  fullPref=open; save(FKEY,open?'1':'0'); setBrief(!open);
  if(!open) box.scrollIntoView({block:'start'});
 });
});
function setBrief(on){
 document.body.classList.toggle('brief',on);
 document.querySelectorAll('.tldr-more').forEach(b=>{
  b.setAttribute('aria-expanded',String(!on));
  b.querySelector('.lbl').textContent=on?'להסבר המלא: דוגמאות, מלכודות ותרגול':'לקפל ולחזור לתקציר';
 });
}

// bar at the top of a view, and previous / next at the bottom
const bar=document.createElement('nav'); bar.className='ubar'; bar.setAttribute('aria-label','ניווט בין היחידות'); bar.hidden=true;
bar.innerHTML='<div class="ubar-in"><a class="home" href="#home">→ כל היחידות</a><span class="where" id="uwhere"></span>'
 +'<a class="arr" id="uprev" aria-label="הקודם">›</a><a class="arr" id="unext" aria-label="הבא">‹</a></div>';
main.before(bar);
const nav=document.createElement('nav'); nav.className='unav'; nav.setAttribute('aria-label','סיום היחידה'); nav.hidden=true;
nav.innerHTML='<button type="button" class="done" id="udone" aria-pressed="false"></button><div class="pn" id="upn"></div>';
main.after(nav);

let cur=null;
const linkTo=(v,cls,dir)=>v?`<a class="${cls}" href="#${v.k}"><small>${dir}</small><span>${label(v)} · ${v.t}</span></a>`:`<span class="none"></span>`;
function show(v,target){
 const first=cur!==v; cur=v;
 sections.forEach(sec=>{sec.hidden=v?!v.s.includes(sec.id):sec!==home});
 document.body.classList.toggle('inview',!!v);
 bar.hidden=nav.hidden=!v;
 if(!v){
  document.title=TITLE; paintHome(); return;
 }
 const i=VIEWS.indexOf(v), prev=VIEWS[i-1], next=VIEWS[i+1];
 $('uwhere').innerHTML=`${v.n?`יחידה ${v.n} <small>מתוך ${UNITS}</small>`:v.g} · ${v.t}`;
 for(const [el,w] of [[$('uprev'),prev],[$('unext'),next]]){
  if(w){el.href='#'+w.k;el.removeAttribute('aria-disabled');el.title=label(w)+' · '+card(w.k).querySelector('b').textContent.trim()}else{el.removeAttribute('href');el.setAttribute('aria-disabled','true');el.title=''}
 }
 $('upn').innerHTML=linkTo(prev,'prev','→ הקודם')+linkTo(next,'next','הבא ←');
 paintDone();
 setBrief(!!v.brief && !fullPref && !(target && insideFull(target)));
 document.title=label(v)+': '+$(v.s[0]).querySelector('h2').textContent.trim()+' · דקדוק פרסית 38126';
 if(first) save('fa-glast',v.k);
}
const insideFull=el=>!!el.closest('.full');
function paintDone(){
 const b=$('udone'), on=!!read[cur.k];
 b.setAttribute('aria-pressed',String(on));
 b.textContent=on?'✓ סימנת שקראת (ללחוץ כדי לבטל)':(cur.n?'סיימתי לקרוא את היחידה ✓':'סיימתי לקרוא ✓');
}
$('udone').addEventListener('click',()=>{
 if(read[cur.k]) delete read[cur.k]; else read[cur.k]=1;
 save(RKEY,JSON.stringify(read)); paintDone();
});
function paintHome(){
 VIEWS.forEach(v=>{const a=card(v.k); if(a) a.classList.toggle('read',!!read[v.k])});
 const units=VIEWS.filter(v=>v.n), done=units.filter(v=>read[v.k]).length;
 let last=null;try{last=byKey.get(localStorage.getItem('fa-glast'))}catch(e){}
 $('hprog').innerHTML=(done?`קראת ${done} מתוך ${UNITS} יחידות.`:'')
  +(last?` <a href="#${last.k}">להמשיך מאיפה שעצרת: ${label(last)} · ${last.t} ←</a>`:'');
 home.querySelectorAll('.gprog').forEach(el=>{
  const ks=[...el.closest('.hgroup').querySelectorAll('a[data-v]')].map(a=>a.dataset.v);
  const d=ks.filter(k=>read[k]).length; el.textContent=d?`${d}/${ks.length} ✓`:'';
 });
}

// which view does the address point to?
function route(){
 const id=decodeURIComponent(location.hash.slice(1));
 if(!id||id==='home'||id==='map'){
  const last=cur; show(null);
  const a=last&&card(last.k);
  home.querySelectorAll('a.last').forEach(x=>x.classList.remove('last'));
  if(a){a.classList.add('last');a.scrollIntoView({block:'center'});a.focus({preventScroll:true})}else window.scrollTo(0,0);
  return;
 }
 const el=document.getElementById(id);
 const sec=el&&el.closest('main > section');
 const v=sec&&ofSection.get(sec.id);
 if(!v){show(null);window.scrollTo(0,0);return}
 const inner=el!==$(v.s[0]);   // e.g. #days inside a unit, or #sup, the second section of unit 16
 show(v,inner?el:null);
 if(inner){el.scrollIntoView({block:'start'});return}
 window.scrollTo(0,0);
 const h=$(v.s[0]).querySelector('h2'); h.tabIndex=-1; h.focus({preventScroll:true});   // screen readers start at the new unit
}
addEventListener('hashchange',route);
route();

// print everything: show all sections for the print dialog only
$('printAll').addEventListener('click',()=>{
 document.body.classList.add('printall');
 const wasBrief=document.body.classList.contains('brief'); document.body.classList.remove('brief');
 const done=()=>{document.body.classList.remove('printall'); if(wasBrief) document.body.classList.add('brief'); removeEventListener('afterprint',done)};
 addEventListener('afterprint',done); print();
});
}
