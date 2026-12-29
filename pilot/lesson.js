/* PILOT: runs after the page's text and before the site script. */
(function(){
"use strict";
/* the operation beside the line, read from the step's own label */
function op(t){
  var m,S="\\$([^$]{1,18})\\$";
  if((m=t.match(new RegExp("^نقسم (?:الطرفين|كل حد)[^$]*على "+S))))return "$\\div "+m[1]+"$";
  if((m=t.match(new RegExp("^نضرب الطرفين في "+S))))return "$\\times "+m[1]+"$";
  if((m=t.match(/^ننقل \$(-?)(\d+)\$/)))return "$"+(m[1]?"+":"-")+m[2]+"$";
  if(/^نأخذ الجذر التكعيبي/.test(t))return "$\\sqrt[3]{\\;\\;}$";
  if(/^نأخذ (?:الجذر|جذر)/.test(t))return "$\\sqrt{\\;\\;}$";
  if(/^نربّع الطرفين/.test(t))return "$(\\;\\;)^2$";
}
document.querySelectorAll(".step .calc-note").forEach(function(n){
  var o=op(n.textContent.trim());if(!o)return;
  var s=document.createElement("span");s.className="op";s.textContent=o;n.insertBefore(s,n.firstChild);
});
/* the figure waits for the end of the solution, then draws itself once */
document.querySelectorAll(".sol-split").forEach(function(sp){
  var fig=sp.querySelector(".sol-fig"),card=sp.closest(".example");if(!fig||!card||!sp.querySelector(".hidden-steps"))return;
  fig.removeAttribute("data-draw");sp.classList.add("wait");
  card.addEventListener("solutionstep",function(e){
    var done=e.detail.k===e.detail.n,was=sp.classList.contains("wait");sp.classList.toggle("wait",!done);
    if(done&&was)setTimeout(function(){var b=fig.querySelector(".fig3d-bar button");if(b)b.click();},60);
  });
});

/* ---------- the lesson as pages of cards: for each topic a page that explains it (the lesson and
   its terms), then a page for its examples (the method first, then the examples in the book's order) ---------- */
var no=+document.body.dataset.page.match(/\d+/)[0],main=document.querySelector("main"),nav=document.querySelector(".lesson-nav"),
    sec=[].filter.call(main.children,function(x){return x!==nav;}),pages=[],at=0,open=null,PER=6;
function all(q,r){return [].slice.call((r||document).querySelectorAll(q));}
function make(t,c,x,to){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;if(to)to.appendChild(e);return e;}
nav.className="old-nav";document.documentElement.classList.add("by-part");
var group=sec.map(function(s){return all(".example",s);});
function pageOf(title,part){var p=make("div","pg","",main),h;p.minis=[];h=make("h2","pg-title",title,p);if(part)make("span","part",part,h);pages.push(p);return p;}
function card(p,kind,title){var c=make("section","pcard "+kind,"",p);make("h3","pcard-tab",title,c);return c;}
function minis(p,list,title,kind){
  if(!list.length)return;var c=make("div","minis","",card(p,kind,title));
  /* parts of one question stand together under its name */
  function name(x){return x?x.querySelector(".example-head").textContent.replace(/^\s*\d+/,"").trim().split("—"):[""];}
  c.classList.toggle("few",list.length<4);
  var parts=list.some(function(x){return name(x).length>1;});
  list.forEach(function(x,i){var a=name(x);
    if(a.length>1&&a[0]!==name(list[i-1])[0])make("h4","minis-name",a[0].trim(),c);
    if(a.length<2&&(parts||i===list.length-1&&i%2===0))x.classList.add("solo");
    c.appendChild(x);x.classList.add("mini");p.minis.push(x);
    x.tabIndex=0;x.setAttribute("role","button");
    make("span","mini-go","افتح الحل ←",x);
    x.addEventListener("click",function(e){if(open!==x&&!e.target.closest(".sol-split"))show(x);});
    x.addEventListener("keydown",function(e){if(open!==x&&e.target===x&&(e.key==="Enter"||e.key===" ")){e.preventDefault();show(x);}});});
}
function words(t,p){var c=make("dl","","",card(p,"words","🔤 مفردات الدرس"));t.w.forEach(function(w){make("dt","",w[0],c);make("dd","",w[1],c);});}
function how(t,p,name){var c=make("ol","","",card(p,"how",name));t.h.forEach(function(h){make("li","",h,c);});}
TOPICS[no].forEach(function(t,i){
  var p=pageOf(t.t,t.e?"الشرح":""),q=make("div","cols explain","",p),c;
  if(!i){p.insertBefore(sec[0],p.firstChild);var d=make("details","goals","",sec[0]);make("summary","","🎯 أهداف الدرس",d);d.appendChild(sec[1].querySelector(".obj-list"));}
  if(t.s.length){c=card(q,"learn","📖 الدرس");t.s.forEach(function(k){c.appendChild(sec[k]);});}
  var side=make("div","side","",q);words(t,side);
  if(!t.e||!t.s.length)how(t,t.s.length?side:q,"🧭 كيف نتعامل معه؟");
  if(!t.e)return;
  p=pageOf(t.t,"الأمثلة");q=make("div","cols solve","",p);q.minis=p.minis;
  if(t.s.length)how(t,q,"🧭 طريقة الحل");
  minis(q,group[t.e[0]].slice(t.e[1],t.e[2]),"✍️ الأمثلة","shown");
});
sec.forEach(function(s){
  if(s.id==="mistakes"){var p=pageOf("الأخطاء الشائعة"),c=card(p,"learn warn","⚠️ انتبه");c.appendChild(s);var h=s.querySelector("h2");if(h)h.remove();}
  if(s.id==="practice"){var l=all(".example",s),n=Math.ceil(l.length/PER),name=s.querySelector("h2").textContent.replace(/^[^\u0600-\u06ff]*/,"").trim();
    for(var i=0;i<n;i++)minis(pageOf(name),l.slice(i*PER,i*PER+PER),"📝 التمارين"+(n>1?" · صفحة "+(i+1)+" من "+n:""),"shown");}
});
var spare=make("div","spare","",main);sec.concat(nav).forEach(function(s){if(!s.closest(".pg"))spare.appendChild(s);});

var bar=make("nav","book-bar","",document.body),prev=make("button","","السابق",bar),index=make("a","","الفهرس",bar),count=make("b","","",bar),next=make("button","go","التالي",bar);
bar.setAttribute("aria-label","التنقل في الدرس");prev.type=next.type="button";index.href="../../home.html";
function visit(k){var a=make("a","","",document.body);
  if(k<1||k>7){try{localStorage.setItem("pilot_back",k<1?"1":"");}catch(e){}a.href=k<1?"../../index.html":"../../home.html";}else a.href="lesson-"+k+".html";
  if(k===no-1&&k>0)try{localStorage.setItem("pilot_last","1");}catch(e){}
  a.click();}
prev.addEventListener("click",function(){var p=pages[at],i=p.minis.indexOf(open);if(open)show(p.minis[i-1]||null);else if(at)go(at-1);else visit(no-1);});
next.addEventListener("click",function(){var p=pages[at],i=p.minis.indexOf(open);if(open){if(p.minis[i+1])show(p.minis[i+1]);else show(null);}else if(at<pages.length-1)go(at+1);else visit(no+1);});
index.addEventListener("click",function(e){if(open){e.preventDefault();show(null);}});

/* a formula wider than its card is made smaller, as solution-steps.js does inside a solution */
var ready=false;
function fit(){var L=[];all("mjx-container",pages[at]).forEach(function(m){
  if(!m.offsetParent)return;var b=m.parentElement;while(b&&/^inline/.test(getComputedStyle(b).display)&&!b.matches(".calc-box"))b=b.parentElement;
  if(b.closest(".steps"))return;
  var c=getComputedStyle(b),room=b.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight),now=parseFloat(m.dataset.fit||1),w=(m.getAttribute("display")&&m.firstElementChild||m).getBoundingClientRect().width;
  if(w<=room+1||room<=0)return;
  L.push([m,m.dataset.base||parseFloat(getComputedStyle(m).fontSize)/parseFloat(getComputedStyle(m.parentElement).fontSize),Math.max(.6,now*room/w*.985)]);});
  L.forEach(function(x){x[0].dataset.base=x[1];x[0].dataset.fit=x[2];x[0].style.fontSize=x[1]*x[2]*100+"%";});return L.length;}
/* on its side a short explanation runs over two columns; a long one does not, or the reader would scroll down and up again */
function flow(){var x=pages[at].querySelector(".explain");if(!x||open)return;x.classList.add("flow");
  if(document.documentElement.scrollHeight-innerHeight>60)x.classList.remove("flow");}
function later(){flow();if(ready&&fit())fit();}
(function wait(){var M=window.MathJax;if(M&&M.startup&&M.startup.promise)M.startup.promise.then(function(){ready=true;later();});else setTimeout(wait,60);})();
var width=innerWidth;addEventListener("resize",function(){if(innerWidth===width)return;width=innerWidth;all(".pg mjx-container[data-fit]").forEach(function(m){if(m.closest(".steps"))return;m.style.fontSize=m.dataset.base*100+"%";delete m.dataset.fit;});later();});

function marks(){var m={};try{m=(JSON.parse(localStorage.getItem("mathbook_study_v1"))||{})["ch1/"+no].marks||{};}catch(e){}
  pages[at].minis.forEach(function(x){var b=x.querySelector("[data-reveal-steps]"),k=b&&m[b.dataset.revealSteps];x.querySelector(".mini-go").textContent=k===1?"✓ حللتها":k===2?"↻ للمراجعة":"افتح الحل ←";});}
function paint(){
  var p=pages[at],i=p.minis.indexOf(open);
  pages.forEach(function(x,k){x.classList.toggle("off",k!==at);x.classList.toggle("one",k===at&&!!open);});
  p.minis.forEach(function(x){x.classList.toggle("opened",x===open);if(x===open){x.removeAttribute("role");x.removeAttribute("tabindex");}else{x.tabIndex=0;x.setAttribute("role","button");}});
  index.textContent=open?"رجوع إلى البطاقات":"الفهرس";
  count.textContent=open?(i+1)+" / "+p.minis.length:(at+1)+" / "+pages.length;
  prev.style.visibility=open&&!i?"hidden":"";
  next.textContent=open?(i<p.minis.length-1?"المثال التالي":"تم"):at===pages.length-1?(no<7?"الدرس التالي":"الفهرس"):"التالي";
  if(open&&open.matches(".exercise-card")&&i<p.minis.length-1)next.textContent="السؤال التالي";
  marks();later();
}
var from=0;
function show(x){if(x&&!open)from=scrollY;open=x;paint();scrollTo({top:x?0:from,behavior:"instant"});
  if(x&&x.querySelector(".sol-fig"))dispatchEvent(new Event("resize"));}
function go(k){at=Math.max(0,Math.min(pages.length-1,k));open=null;paint();scrollTo({top:0,behavior:"instant"});
  dispatchEvent(new Event("resize"));if(at===pages.length-1&&window.Ch4&&Ch4.markComplete)Ch4.markComplete(document.body.dataset.page);}
var last=false;try{last=localStorage.getItem("pilot_last")==="1";localStorage.removeItem("pilot_last");}catch(e){}
at=last?pages.length-1:0;paint();
window.Lesson={go:go,show:show,pages:pages,at:function(){return at;}};

/* day and night, in place of the bar of colours */
document.addEventListener("DOMContentLoaded",function(){setTimeout(function(){
  var box=document.querySelector(".header-actions"),r=document.documentElement,b=make("button","night-btn","",box);b.type="button";
  document.querySelector(".home-link").textContent="الفهرس";
  function name(){var d=r.getAttribute("data-colour")==="night";b.textContent=d?"☀️ نهاري":"🌙 ليلي";}
  b.addEventListener("click",function(){var to=r.getAttribute("data-colour")==="night"?"sage":"night";r.setAttribute("data-colour",to);r.setAttribute("data-theme",to==="night"?"dark":"light");try{localStorage.setItem("book_colour",to);}catch(e){}name();});name();
},0);});
})();
