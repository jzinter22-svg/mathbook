/* Worked solutions one step at a time, and lessons one part at a time (all chapters).
   Loaded before the chapter's site script, which calls BookSteps.mount().

   Solution: the student first sees only the question, what is required and what is given.
   «تلميح» shows the rule, then the idea of the first steps; «إظهار الحل» opens step 1, and
   the bar under the steps moves on, goes back or shows everything. The final answer waits
   for the last step. Only the current step is prominent. Its reason stays closed behind
   «لماذا؟», and the given and the rule behind one button, so the student reads little at a
   time and loses nothing. Everything comes from the page; nothing is invented here.

   Lesson: each group of explanations and each example or exercise is one part, so a page is
   a few screens at most. The bar at the bottom moves between parts and lists them all.
   The marks, the last part and the choice of view are kept in localStorage. */
(function(){
"use strict";
var KEY="mathbook_study_v1",store={};
try{store=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(store));}catch(e){}}
function el(tag,cls,text,to){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;if(to)to.appendChild(e);return e;}
function btn(text,cls,to,fn){var b=el("button",(cls==="why-btn"?"":"neu-btn ")+cls,text,to);b.type="button";b.addEventListener("click",fn);return b;}
function all(sel,root){return [].slice.call((root||document).querySelectorAll(sel));}
/* narrow screens: a formula wider than its line is made smaller, down to 60%, instead of scrolling sideways */
function fit(){
  var main=document.querySelector("main"),todo=[];if(!main)return;
  all("mjx-container",main).forEach(function(m){
    if(!m.offsetParent||m.closest(".lesson-bar"))return;
    var b=m.parentElement;while(b&&/^inline/.test(getComputedStyle(b).display)&&!b.matches(".calc-box"))b=b.parentElement;
    var line=b.closest(".calc-flow")||b,c=getComputedStyle(b),room=(b===line?b.clientWidth:Math.min(b.clientWidth,line.clientWidth))-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight),
        now=parseFloat(m.dataset.fit||1),w=(m.getAttribute("display")&&m.firstElementChild||m).getBoundingClientRect().width; /* a displayed formula fills its box; its content does not */
    if(w>room+1&&room>0)todo.push([m,Math.max(.6,now*room/w*.985)]);});
  todo.forEach(function(t){if(!t[0].dataset.base)t[0].dataset.base=parseFloat(getComputedStyle(t[0]).fontSize)/parseFloat(getComputedStyle(t[0].parentElement).fontSize);
    t[0].dataset.fit=t[1];t[0].style.fontSize=t[0].dataset.base*t[1]*100+"%";});
}
function unfit(m){m.style.fontSize=m.dataset.base*100+"%";delete m.dataset.fit;}
var fitting=0;
function later(){cancelAnimationFrame(fitting);fitting=requestAnimationFrame(function(){fit();fit();});}
function whenTypeset(){var M=window.MathJax;if(M&&M.startup&&M.startup.promise)M.startup.promise.then(later);else setTimeout(whenTypeset,60);}
var MARK={1:"✓ حللتها بنفسي",2:"↻ تحتاج مراجعة"};
var page={marks:{}},onMark=function(){};

/* ---------- one worked solution ---------- */
function solution(open){
  var id=open.getAttribute("data-reveal-steps"),box=document.getElementById(id);
  if(!box)return;
  var card=open.closest(".example,.qpart-card")||open.closest("section"),
      list=box.matches("ol")?box:box.querySelector("ol.steps"),
      steps=[].slice.call(list.children),n=steps.length,k=0,shownHints=0;
  card.classList.add("sol-card");

  /* the rule is a hint, not part of the question */
  var rules=all(".neu-inset > p",card).filter(function(p){return /^\s*(🔧|💡)/.test(p.textContent);});
  rules.forEach(function(p){p.classList.add("sol-rule");});
  var info=rules[0]?rules[0].parentNode:null;

  /* while the solution is open the question stays, its given and rule wait behind a button */
  if(info)all(":scope > p",info).forEach(function(p){p.classList.add("sol-info");});

  /* the reason of a step opens on request */
  steps.forEach(function(x){
    var more=all(".calc-why,.calc-so",x),note=x.querySelector(".calc-note");if(!more.length||!note)return;
    var name=x.querySelector(".calc-why")?"لماذا؟":"بماذا يفيدنا؟",
        b=btn(name,"why-btn",null,function(){var on=x.classList.toggle("why-on");b.setAttribute("aria-expanded",on);b.textContent=on?"إخفاء":name;later();});
    b.setAttribute("aria-expanded","false");note.parentNode.insertBefore(b,note.nextSibling);
    var box=el("div","why-box");x.querySelector(".step-body").appendChild(box);
    more.forEach(function(m){box.appendChild(m);});
  });

  /* the final answer and the remarks after the steps wait for the last step */
  var tail=all(".exercise-final,.callout",card).filter(function(t){return list.compareDocumentPosition(t)&4;});
  for(var s=list.nextElementSibling;s&&box!==list;s=s.nextElementSibling)if(tail.indexOf(s)<0)tail.push(s);
  tail.forEach(function(t){t.classList.add("sol-tail");});

  var start=el("div","sol-start"),split=box.closest(".sol-split")||box;
  /* after the question's rows, which some cards keep beside the figure */
  if(info&&split.contains(info))info.parentNode.insertBefore(start,info.nextSibling);else split.parentNode.insertBefore(start,split);
  var hints=el("div","sol-hints","",start);hints.setAttribute("aria-live","polite");
  var row=el("div","sol-row","",start);
  if(open.closest(".example,.qpart-card"))el("span","sol-try","حاول أولاً في دفترك.",row);
  var notes=steps.map(function(x){return x.querySelector(".calc-note");}).slice(0,n>2?2:n-1),
      total=(rules.length?1:0)+notes.length;
  var hint=total&&btn("","sol-hint",row,function(){
    shownHints++;
    if(rules.length&&shownHints===1)card.classList.add("with-rule");
    else{var i=shownHints-(rules.length?2:1),p=el("p","","",hints);el("b","","فكرة الخطوة "+(i+1)+": ",p);
      if(notes[i])[].forEach.call(notes[i].childNodes,function(c){p.appendChild(c.cloneNode(true));});}
    label();later();});
  function label(){if(!hint)return;hint.disabled=shownHints>=total;hint.textContent=shownHints?"💡 تلميح آخر ("+shownHints+" من "+total+")":"💡 تلميح";}
  label();
  var facts=info&&btn("📋 المعطى والقاعدة","sol-facts",row,function(){
    facts.setAttribute("aria-expanded",card.classList.toggle("with-info"));later();});
  if(facts)facts.setAttribute("aria-expanded","false");
  row.appendChild(open);open.classList.add("sol-open","primary");
  open.setAttribute("aria-controls",id);
  var showText=(open.textContent.trim()||"إظهار الحل");

  /* the bar sits under the steps, still on screen while the solution is long */
  var bar=el("div","sol-bar"),prev,count,next,whole;
  if(n>1){
    prev=btn("السابقة","sol-prev",bar,function(){go(k-1);});
    count=el("span","sol-count","",bar);count.setAttribute("aria-live","polite");
    next=btn("الخطوة التالية","sol-next primary",bar,function(){go(k+1,true);});
    whole=btn("الحل كاملاً","sol-whole",bar,function(){go(n);});
  }
  list.parentNode.insertBefore(bar,list.nextSibling);

  var mark=el("div","sol-mark");el("span","","كيف كانت محاولتك؟",mark);
  var picks=[1,2].map(function(v){return btn(MARK[v],"sol-pick",mark,function(){
    if(page.marks[id]===v)delete page.marks[id];else page.marks[id]=v;paint();save();onMark();});});
  function paint(){picks.forEach(function(b,i){b.setAttribute("aria-pressed",page.marks[id]===i+1);});}
  paint();
  if(open.closest(".example,.qpart-card"))card.appendChild(mark);else mark=null;

  function go(to,move){
    k=Math.max(0,Math.min(n,to));
    var on=k>0;
    card.classList.toggle("sol-on",on);card.classList.toggle("sol-done",k===n);
    box.classList.toggle("shown",on);
    open.textContent=on?"إخفاء الحل":showText;open.setAttribute("aria-expanded",on);
    steps.forEach(function(x,i){x.classList.toggle("later",i>=k);x.classList.toggle("now",n>1&&i===k-1);});
    if(n>1){
      count.textContent=k===n?"اكتمل الحل":"الخطوة "+k+" من "+n;prev.disabled=k<=1;next.disabled=whole.disabled=k===n;
    }
    /* the current step is larger than the others, so long formulas are measured again */
    all("mjx-container[data-fit]",list).forEach(unfit);
    if(on)card.dispatchEvent(new CustomEvent("solutionstep",{detail:{k:k,n:n}}));
    later();if(move&&k)show(steps[k-1]);
  }
  /* keep the new step above the bars and below the header */
  function show(x){
    var r=x.getBoundingClientRect(),head=document.querySelector(".site-header"),h=head?Math.max(0,head.getBoundingClientRect().bottom):0,
        low=innerHeight-bar.offsetHeight-(pager?pager.offsetHeight:0)-12,dy=0;
    if(r.bottom>low)dy=Math.min(r.bottom-low,r.top-h-12);
    else if(r.top<h+12)dy=r.top-h-12;
    if(dy)scrollBy({top:dy,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  }
  open.addEventListener("click",function(){
    if(k){go(0);card.classList.remove("with-rule","with-info");if(facts)facts.setAttribute("aria-expanded","false");shownHints=0;hints.textContent="";label();}
    else go(1,true);});
  go(0);
}

/* ---------- one lesson, part by part ---------- */
var pager=null;
function lesson(done){
  var main=document.querySelector("main"),nav=document.querySelector(".lesson-nav");
  if(!main||!nav)return;
  var parts=[],leaves=[],BIG=700;
  function has(e){return e.matches(".example,.qpart-card")?1:all("[data-reveal-steps]",e).length;}
  function put(e,p){leaves.push({e:e,p:p});}
  function words(e){return e.textContent.trim().length;}
  function title(e){
    var t=e.matches("h2,h3")?e:e.querySelector("h2,h3,.def-label,.example-title");
    return t?t.textContent.replace(/\s+/g," ").trim():"";
  }
  function part(label,group,theory){parts.push({label:label,group:group,theory:theory,size:0,ids:[]});return parts.length-1;}
  function cardLabel(e){
    var t=e.querySelector(".example-title"),b=t&&t.querySelector(".example-badge,.qpart-badge");
    if(!t)return title(e);
    var c=t.cloneNode(true),x=c.querySelector(".example-badge,.qpart-badge");if(x)x.remove();
    c=c.textContent.replace(/\s+/g," ").trim();
    return b&&(e.matches(".qpart-card")||/^\$/.test(c))?b.textContent.trim()+" — "+c:c;
  }
  /* split a container whose children hold several solutions */
  function walk(box,group){
    var wait=[],heads=[],first=true;
    [].forEach.call(box.children,function(e){
      var h=/^H[2-4]$/.test(e.tagName),c=has(e);
      if(h){if(!heads.length||e.tagName!=="H2")heads=heads.filter(function(x){return x.e.tagName==="H2"&&e.tagName!=="H2";});
        var o={e:e,p:[]};heads.push(o);leaves.push(o);return;}
      if(!c&&e.matches(".diagram-card")&&heads.length&&heads[heads.length-1].e===e.previousElementSibling){var d={e:e,p:[]};heads.push(d);leaves.push(d);return;}
      if(!c){
        var len=wait.reduce(function(a,x){return a+words(x);},words(e));
        wait.push(e);
        if(len>BIG||e.querySelector(".sol-fig")){var q=part(title(e)||group,group,true);wait.forEach(function(x){put(x,[q]);});heads.forEach(function(x){x.p.push(q);});wait=[];}
        return;}
      if(c>1&&!e.matches(".example,.qpart-card")){walk(e,group);return;}
      var p=part(cardLabel(e),group);
      wait.forEach(function(x){put(x,[p]);});wait=[];
      heads.forEach(function(x){x.p.push(p);});put(e,[p]);
    });
    if(wait.length){var z=parts.length-1;wait.forEach(function(x){put(x,[z]);});}
  }
  var group="";
  [].forEach.call(main.children,function(s){
    if(s===nav)return;
    var c=has(s),name=s.getAttribute("data-navlabel");
    if(name)group=name;
    var from=parts.length;
    if(c>1||c===1&&all(".example,.qpart-card",s).length&&words(s)>2*BIG&&s.children.length>1)walk(s,group);
    else{
      var last=parts[parts.length-1],size=words(s);
      /* short explanations share a part; the mistakes always stand alone */
      if(!c&&last&&last.theory&&!last.closed&&s.id!=="mistakes"&&(last.size+size<BIG||s.id==="objectives"))last.size+=size;
      else if(!c&&!title(s)&&last&&s.id!=="mistakes"&&last.closed!==undefined&&!name){/* a closing remark */}
      else{var ex=c&&s.querySelector(".example");
        part(s.id==="mistakes"?"الأخطاء الشائعة":(title(s)||group)+(ex&&title(s)!==cardLabel(ex)?" · "+cardLabel(ex):""),group,!c);last=parts[parts.length-1];last.size=size;if(c||s.id==="mistakes")last.closed=true;}
      put(s,[parts.length-1]);if(s.id==="objectives")last.closed=true;
    }
    if(s.id)for(var i=from<parts.length?from:parts.length-1;i<parts.length;i++)parts[i].ids.push(s.id);
  });
  var n=parts.length;if(n<2)return;
  parts[0].label="مقدمة الدرس";
  parts.forEach(function(p,i){p.sols=[];leaves.forEach(function(l){if(l.p.indexOf(i)>=0&&(l.p.length===1))all("[data-reveal-steps]",l.e).forEach(function(b){p.sols.push(b.getAttribute("data-reveal-steps"));});});});
  put(nav,[n-1]);

  pager=el("nav","lesson-bar","",main);pager.setAttribute("aria-label","أجزاء الدرس");
  main.insertBefore(pager,null);
  var cur=0,prev=btn("السابق","part-prev",pager,function(){go(cur-1,true);}),
      menu=btn("","part-menu",pager,function(){toggle();}),
      next=btn("التالي","part-next primary",pager,function(){
        if(cur===n-1){var a=nav.querySelector("a:last-child");if(a)a.click();}else go(cur+1,true);});
  menu.setAttribute("aria-expanded","false");
  var sheet=el("div","part-list","",pager);sheet.hidden=true;
  var view=btn("","part-view",sheet,function(){page.whole=!page.whole;save();toggle(false);mode();
    if(!page.whole)go(cur,true);else{var f=leaves.filter(function(l){return l.p[0]===cur;})[0];if(f)f.e.scrollIntoView();}});
  var items=[],old=null,ul;
  parts.forEach(function(p,i){
    if(p.group!==old||!ul){if(p.group&&i)el("p","part-group",p.group,sheet);ul=el("ol","","",sheet);old=p.group;}
    var li=el("li","","",ul),b=btn("","part-item",li,function(){toggle(false);go(i,true);});
    el("span","part-num",String(i+1),b);el("span","part-name",p.label,b);items.push({b:b,m:el("span","part-mark","",b)});
  });
  onMark=function(){parts.forEach(function(p,i){
    var m=p.sols.map(function(id){return page.marks[id];}),t=m.indexOf(2)>=0?"↻":m.length&&m.every(function(x){return x===1;})?"✓":"";
    items[i].m.textContent=t;items[i].m.title=t?MARK[t==="✓"?1:2]:"";});};
  onMark();
  function toggle(on){
    on=on===undefined?sheet.hidden:on;sheet.hidden=!on;menu.setAttribute("aria-expanded",on);
    if(on){var b=items[cur].b;sheet.scrollTop=b.offsetTop-sheet.clientHeight/2;b.focus({preventScroll:true});}
  }
  document.addEventListener("click",function(e){if(!sheet.hidden&&!pager.contains(e.target))toggle(false);});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!sheet.hidden){toggle(false);menu.focus();}});

  function mode(){
    var root=document.documentElement;root.classList.toggle("by-part",!page.whole);
    view.textContent=page.whole?"📄 عرض الدرس جزءاً جزءاً":"📜 عرض الدرس كاملاً في صفحة واحدة";
    paint();
  }
  function paint(){
    leaves.forEach(function(l){l.e.classList.toggle("off-part",l.p.indexOf(cur)<0);});
    /* a container with nothing to show leaves no gap */
    all("main > section, main > section .card").forEach(function(s){
      var inside=leaves.filter(function(l){return l.e!==s&&s.contains(l.e);});
      if(inside.length)s.classList.toggle("off-part",inside.every(function(l){return l.p.indexOf(cur)<0;}));});
    menu.innerHTML="";
    var now=el("span","part-now",page.whole?"أجزاء الدرس":"",menu);
    if(!page.whole)[].forEach.call(items[cur].b.querySelector(".part-name").childNodes,function(c){now.appendChild(c.cloneNode(true));});
    el("span","part-of",page.whole?n+" جزءاً":(cur+1)+" من "+n+" ▴",menu);
    prev.disabled=cur===0;next.textContent=cur===n-1?"الدرس التالي":"التالي";
    next.hidden=cur===n-1&&!nav.querySelector("a[href*='lesson-"+(+(document.body.dataset.page.match(/\d+/)||[0])[0]+1)+"']");
    later();
    items.forEach(function(x,i){if(i===cur&&!page.whole)x.b.setAttribute("aria-current","true");else x.b.removeAttribute("aria-current");});
  }
  function go(i,move){
    cur=Math.max(0,Math.min(n-1,i));page.at=cur;save();paint();
    if(page.whole){if(move){var f=leaves.filter(function(l){return l.p[0]===cur;})[0];if(f)f.e.scrollIntoView();}return;}
    if(move)scrollTo({top:0,behavior:"instant"});
    if(cur===n-1)done();
  }
  /* links to a section (side menu, address) open the part that holds it */
  function find(id){for(var i=0;i<n;i++)if(parts[i].ids.indexOf(id)>=0)return i;return -1;}
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||page.whole)return;
    var i=find(a.getAttribute("href").slice(1));if(i<0)return;e.preventDefault();go(i,true);},true);
  var h=find(decodeURIComponent(location.hash.slice(1)).split("~")[0]);
  cur=h>=0?h:Math.min(page.at||0,n-1);
  mode();if(cur===n-1&&!page.whole)done();
}

window.BookSteps={mount:function(o){
  var id=o.key.replace(/_.*/,"")+"/"+o.page.replace(/\D+/g,"");
  page=store[id]||(store[id]={});page.marks=page.marks||{};
  all("[data-reveal-steps]").forEach(solution);
  if(document.getElementById("MathJax-script"))whenTypeset();
  var wide=innerWidth;addEventListener("resize",function(){if(innerWidth===wide)return;wide=innerWidth;
    all("main mjx-container[data-fit]").forEach(unfit);later();});
  if(/lesson-/.test(o.page))lesson(function(){window.Ch4.markComplete(o.page);});
}};
})();
