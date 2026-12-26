/* Site-wide home page behaviour: fade-up reveal.
   This is the top-level chapter-selector page, so unlike the per-chapter
   site-chN.js scripts it has no sidebar, lesson list, or progress tracker. */
(function(){
  "use strict";

  function revealOnScroll(){
    var items = document.querySelectorAll(".fade-up");
    if(!("IntersectionObserver" in window)){
      items.forEach(function(i){ i.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, {threshold:.01, rootMargin:"400px 0px 400px 0px"});
    items.forEach(function(i, idx){
      io.observe(i);
      setTimeout(function(){ i.classList.add("in"); }, 300 + idx*60);
    });
  }

  function init(){
    revealOnScroll();
  }

  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", init);
  } else { init(); }
})();
