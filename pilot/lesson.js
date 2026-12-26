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
})();
