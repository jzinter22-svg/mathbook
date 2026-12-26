/* Scene3D — small offline 3D figure engine (canvas, orthographic, no library).
   The graph paper behind never moves. Everything drawn on it turns as one rigid body:
   for flat figures that is the whole coordinate plane (axes, numbers and drawing),
   which starts face-on, lined up with the paper, exactly as in the textbook. */
(function(){
"use strict";
var scenes=[],calm=matchMedia("(prefers-reduced-motion: reduce)");
function rgb(v){var c=getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  if(c.length===4)c="#"+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];
  return [1,3,5].map(function(i){return parseInt(c.substr(i,2),16);});}
function css(c,a){return "rgba("+c.map(Math.round).join(",")+","+a+")";}
function lim(v,a,b){return Math.max(a,Math.min(b,v));}
function el(tag,cls,text,to){var e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;to.appendChild(e);return e;}
function Scene(host,o){
  var s=this;s.o=o;s.host=host;s.flat=!!o.x;s.items=[];s.steps=[];s.T=0;s.zoom=1;
  s.home=o.view||(s.flat?[0,0]:[.6,.35]);s.v=s.home.slice();
  host.classList.add("fig3d");
  var box=el("div","fig3d-box","",host),cv=s.cv=el("canvas","","",box);
  cv.setAttribute("role","img");cv.setAttribute("aria-label",o.label+". يمكن تحريكه بالسحب أو بأسهم لوحة المفاتيح");cv.tabIndex=0;
  var bar=el("div","fig3d-bar","",host);el("p","fig3d-hint","👆 اسحب بإصبعك لتدوير الرسم",bar);
  function btn(t,f){var b=el("button","neu-btn",t,bar);b.type="button";b.onclick=f;}
  btn("إعادة الرسم",function(){s.v=s.home.slice();s.zoom=1;s.play();});
  btn("من الأمام",function(){s.zoom=1;s.turn([0,0]);});
  if(!s.flat)btn("من الأعلى",function(){s.zoom=1;s.turn([0,Math.PI/2]);});
  if(o.caption)el("span","fig3d-cap",o.caption,bar).dir=/[\u0600-\u06ff]/.test(o.caption)?"rtl":"ltr";
  var ptr={},gap=0;
  cv.addEventListener("pointerdown",function(e){if(!host.classList.contains("on"))return;cancelAnimationFrame(s.tr);cv.setPointerCapture(e.pointerId);ptr[e.pointerId]=[e.clientX,e.clientY];gap=0;});
  cv.addEventListener("pointermove",function(e){var p=ptr[e.pointerId];if(!p)return;
    var dx=e.clientX-p[0],dy=e.clientY-p[1];ptr[e.pointerId]=[e.clientX,e.clientY];var k=Object.keys(ptr);
    if(k.length===1)s.move(dx,dy);
    else{var a=ptr[k[0]],b=ptr[k[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)s.zoom=lim(s.zoom*d/gap,.7,2.5);gap=d;s.draw();}});
  ["pointerup","pointercancel"].forEach(function(n){cv.addEventListener(n,function(e){delete ptr[e.pointerId];gap=0;});});
  cv.addEventListener("keydown",function(e){var m={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
    if(m&&host.classList.contains("on")){e.preventDefault();s.move(m[0],m[1]);}});
  if(!s.flat)o.build(s);
  new ResizeObserver(function(){s.draw();}).observe(cv);scenes.push(s);
}
Scene.prototype={
  move:function(dx,dy){var v=this.v;
    v[0]+=dx*.01;v[1]+=dy*.01;
    /* a flat plane stops before it turns edge-on or shows its back */
    if(this.flat){v[0]=lim(v[0],-1.2,1.2);v[1]=lim(v[1],-1.1,1.1);}else v[1]=lim(v[1],-.6,Math.PI/2);
    this.draw();},
  turn:function(to){var s=this,a=s.v.slice(),t0=performance.now(),P=Math.PI;cancelAnimationFrame(s.tr);
    if(!s.flat)a[0]=((a[0]-to[0]+P)%(2*P)+2*P)%(2*P)-P+to[0];
    if(calm.matches){s.v=to.slice();return s.draw();}
    (function f(t){var k=lim((t-t0)/400,0,1);k=k*k*(3-2*k);s.v=[a[0]+(to[0]-a[0])*k,a[1]+(to[1]-a[1])*k];s.draw();if(k<1)s.tr=requestAnimationFrame(f);})(t0);},
  /* draws the visible steps again; from: the steps that were there already and stay still */
  play:function(from){var s=this,t0=performance.now();cancelAnimationFrame(s.pl);
    if(calm.matches){s.T=1e9;return s.draw();}
    (function f(t){var e=Math.max(0,t-t0),total=0;s.off=s.steps.map(function(q,i){if(s.on&&!s.on(i)||from&&from(i))return -1e6;total+=q;return total-q;});
      s.T=e;s.draw();if(e<total||!s.steps.length&&e<500)s.pl=requestAnimationFrame(f);else{s.T=1e9;s.draw();}})(t0);},
  show:function(){var s=this;s.seen(true);if(s.on)return;cancelAnimationFrame(s.pl);s.T=1e9;s.draw();},
  /* follow the solution: which drawing steps belong to solution step k of n.
     data-draw on the figure has one token per step: 3 = the first three, 1+4 = just these, +2 = only step 2, * = all */
  follow:function(k,n){var s=this,L=(s.host.dataset.draw||"").split(","),t=L[k-1],old=s.on,was=s.k||0;
    if(!s.host.dataset.draw)return;
    s.k=k;s.on=k>=n||!t||t==="*"?function(){return true;}:t.indexOf("+")<0?function(i){return i<+t;}:function(i){return t.split("+").indexOf(String(i+1))>=0;};
    if(k>was&&k<=was+1)s.play(old||function(){return false;});else{cancelAnimationFrame(s.pl);s.T=1e9;s.draw();}},
  /* while the solution is closed the figure takes no room at all: no empty card */
  hide:function(){var s=this;cancelAnimationFrame(s.pl);s.on=null;s.k=0;s.zoom=1;s.v=s.home.slice();s.seen(false);},
  seen:function(on){this.host.classList.toggle("on",on);var p=this.host.closest(".sol-split");if(p)p.classList.toggle("no-fig",!on);},
  /* one drawing step; spread: its parts appear one after another */
  step:function(ms,fn,spread){var s=this,t=0,a=s.items.length,n;fn();n=s.items.length-a;
    for(var i=a;i<a+n;i++){var it=s.items[i],k=it.at!=null?it.at:spread?(i-a)/n:0,l=it.at!=null?it.len:spread?1/n:1;it.st=s.steps.length;it.t0=t+k*ms;it.t1=t+(k+l)*ms;}
    s.steps.push(ms);return s;},
  add:function(t,p,o){o=o||{};o.t=t;o.p=p;this.items.push(o);return this;},
  face:function(p,c,a,o){return this.add("f",p,Object.assign({c:c,a:a==null?.4:a},o));},
  line:function(p,c,w,o){for(var i=1,n=p.length-1;i<=n;i++)this.add("l",[p[i-1],p[i]],Object.assign({c:c,w:w||2,bias:.02,at:(i-1)/n,len:1/n},o));return this;},
  dash:function(a,b,c,w){return this.add("l",[a,b],{c:c,w:w||1.8,d:[6,5],bias:.02});},
  arrow:function(a,b,c,w){return this.add("l",[a,b],{c:c,w:w||3.2,head:1,bias:.03});},
  dot:function(p,c,label,dx,dy){this.add("d",[p],{c:c,bias:.3});if(label)this.text(p,label,c,dx,dy);return this;},
  text:function(p,s,c,dx,dy){return this.add("x",[p],{c:c||"--text-primary",s:s,dx:dx==null?9:dx,dy:dy==null?-9:dy,bias:9});},
  /* flat figures only: third number of a point is its depth, 0 on the plane, 1 at the back */
  wall:function(p,c,whole){for(var i=1,n=p.length-1;i<=n;i++){var a=p[i-1],b=p[i];this.face([a,b,[b[0],b[1],1],[a[0],a[1],1]],c,1,whole?{side:1}:{side:1,at:(i-1)/n,len:1/n});}return this;},
  curve:function(f,a,b,c,w){var p=[],i,n=80;for(i=0;i<=n;i++)p.push(f(a+(b-a)*i/n));return this.wall(p,c).line(p,c,w||3.2);},
  solid:function(p,c,a){return this.wall(p.concat([p[0]]),c,true).face(p,c,a||.6);},
  area:function(f,a,b,c){var p=[],i;for(i=0;i<=40;i++){var x=a+(b-a)*i/40;p.push([x,f(x)]);}return this.solid(p,c,.62);},
  draw:function(){
    var s=this,o=s.o,cv=s.cv,w=cv.clientWidth,h=cv.clientHeight,pal={},M;if(!w)return;
    var r=Math.min(3,devicePixelRatio||1);if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r);}
    var g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);g.lineCap=g.lineJoin="round";
    function col(v){return pal[v]||(pal[v]=rgb(v));}
    function seg(a,b,c,d,k,l){g.strokeStyle=k;g.lineWidth=l;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();}
    function label(t,x,y,c,size,align){/* keep (0,-4) in its own order inside an Arabic label */if(/[\u0600-\u06ff]/.test(t))t=t.replace(/\([^()\u0600-\u06ff]*\)/g,"\u2066$&\u2069");
      g.font="700 "+size+"px Cairo, sans-serif";g.direction=/[\u0600-\u06ff]/.test(t)?"rtl":"ltr";g.textAlign=align;g.lineWidth=4;g.strokeStyle=css(col("--surface"),.92);
      var m=t.indexOf("\u0304"),bar;if(m>0){bar=t[m-1];t=t.replace("\u0304","");}
      g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y);
      /* conjugate bar: fonts place the combining macron badly, so draw it */
      if(bar){var W=g.measureText(t).width,a=x-(align==="right"?W:align==="center"?W/2:0)+g.measureText(t.slice(0,m-1)).width;seg(a,y-size*.72,a+g.measureText(bar).width,y-size*.72,c,1.6);}}
    var gl=css(col("--shadow-dark"),.75),ink=css(col("--ink"),1),i;
    if(s.flat){
      var m=16,kx=(w-2*m)/(o.x[1]-o.x[0]),ky=(h-2*m)/(o.y[1]-o.y[0]);if(o.equal)kx=ky=Math.min(kx,ky);
      var ox=w/2-kx*(o.x[0]+o.x[1])/2,oy=h/2+ky*(o.y[0]+o.y[1])/2,sx=o.sx||1,sy=o.sy||1;
      s.x0=-ox/kx;s.x1=(w-ox)/kx;s.y0=(oy-h)/ky;s.y1=oy/ky;
      if(!s.items.length||s.bw!==w){s.bw=w;s.items=[];s.steps=[];o.build(s);}
      for(i=Math.ceil(-ox/kx/sx);i*sx*kx+ox<w;i++)seg(ox+i*sx*kx,0,ox+i*sx*kx,h,gl,.8);
      for(i=Math.ceil((oy-h)/ky/sy);oy-i*sy*ky>0;i++)seg(0,oy-i*sy*ky,w,oy-i*sy*ky,gl,.8);
      var c0=Math.cos(s.v[0]),s0=Math.sin(s.v[0]),c1=Math.cos(s.v[1]),s1=Math.sin(s.v[1]);
      M=function(p){var x=(ox+p[0]*kx-w/2)*s.zoom,y=(h/2-oy+p[1]*ky)*s.zoom,z=-15*(p[2]||0)*s.zoom,d=-x*s0+z*c0;return [w/2+x*c0+z*s0,h/2-(y*c1-d*s1),y*s1+d*c1];};
    }else for(i=w/2%22;i<w;i+=22){seg(i,0,i,h,gl,.6);if(i<h)seg(0,i,w,i,gl,.6);}
    function axes(){
      var f=css(col("--text-secondary"),1),nx=o.tx||sx,ny=o.ty||sy,e=.4;
      function axis(a,b){var A=M(a),B=M(b),n=Math.atan2(B[1]-A[1],B[0]-A[0]);seg(A[0],A[1],B[0],B[1],ink,1.8);g.fillStyle=ink;g.beginPath();g.moveTo(B[0],B[1]);[e,-e].forEach(function(d){g.lineTo(B[0]-11*Math.cos(n+d),B[1]-11*Math.sin(n+d));});g.fill();return B;}
      var X=axis([s.x0,0],[s.x1-3/kx,0]),Y=axis([0,(oy-h)/ky],[0,(oy-3)/ky]),q;
      if(o.nums!==false)for(i=Math.ceil(s.x0/nx);i*nx*kx+ox<w-26;i++)if(i&&i*nx*kx+ox>10){q=M([i*nx,0]);label(String(+(i*nx).toFixed(2)),q[0],q[1]+14,f,10.5,"center");}
      if(o.nums!==false)for(i=Math.ceil((oy-h)/ky/ny);oy-i*ny*ky>24;i++)if(i&&oy-i*ny*ky<h-8){q=M([0,i*ny]);label(String(+(i*ny).toFixed(2)),q[0]-6,q[1]+4,f,10.5,"right");}
      label(o.nx||"x",X[0]-5,X[1]-10,ink,13,"right");label(o.ny||"y",Y[0]+10,Y[1]+12,ink,13,"left");
    }
    var L;
    if(s.flat){
      L=s.items.map(function(t,j){var q=t.p.map(M),b=0;q.forEach(function(a){b+=a[2]/q.length;});
        return {t:t,q:q,z:t.side?-1e6+b:(t.t==="f"?0:1000)+(t.bias||0)*1000+j*.01};});
    }else{
      var cy=Math.cos(s.v[0]),sn=Math.sin(s.v[0]),cp=Math.cos(s.v[1]),sp=Math.sin(s.v[1]),x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
      L=s.items.map(function(t){var z=0,q=t.p.map(function(p){var x=p[0]*cy+p[2]*sn,d=-p[0]*sn+p[2]*cy,a=[x,p[1]*cp-d*sp,p[1]*sp+d*cp];z+=a[2]/t.p.length;
        x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,a[1]);y1=Math.max(y1,a[1]);return a;});return {t:t,n:q,z:z+(t.bias||0)};});
      var k=Math.min((w-50)/(x1-x0),(h-50)/(y1-y0));k=Math.min(k,s.cap||(s.cap=k*1.15))*s.zoom;
      L.forEach(function(e){e.q=e.n.map(function(a){return [w/2+(a[0]-(x0+x1)/2)*k,h/2-(a[1]-(y0+y1)/2)*k];});});
    }
    L.sort(function(a,b){return a.z-b.z;});
    var done=!s.flat;
    L.forEach(function(e){var t=e.t,q=e.q,c=col(t.c),T=s.T-(s.off&&s.off[t.st]||0),f=lim((T-t.t0)/(t.t1-t.t0||1),0,1);
      if(!done&&!t.side){axes();done=true;}
      if(T<=t.t0||s.on&&t.st!=null&&!s.on(t.st))return;
      if(t.t==="f"){var b=1,sf=col("--surface"),mx=0;
        if(t.side){b=.62+.38*Math.abs(q[1][0]-q[0][0])/(Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])||1);mx=.4;}
        else if(e.n&&!t.flat){var n=e.n,u=[0,1,2].map(function(i){return n[1][i]-n[0][i];}),v=[0,1,2].map(function(i){return n[2][i]-n[0][i];}),N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];b=.62+.38*Math.abs((N[0]*-.35+N[1]*.5+N[2]*.79)/(Math.hypot(N[0],N[1],N[2])||1));}
        g.beginPath();q.forEach(function(a,i){i?g.lineTo(a[0],a[1]):g.moveTo(a[0],a[1]);});g.closePath();
        g.fillStyle=css(c.map(function(x,i){return (x*(1-mx)+sf[i]*mx)*b;}),t.a*f);g.fill();if(t.side){g.strokeStyle=g.fillStyle;g.lineWidth=.6;g.stroke();}
      }else if(t.t==="l"){var a=q[0],z=[a[0]+(q[1][0]-a[0])*f,a[1]+(q[1][1]-a[1])*f];
        g.setLineDash(t.d||[]);seg(a[0],a[1],z[0],z[1],css(c,t.a||1),t.w);g.setLineDash([]);
        if(t.head&&Math.hypot(z[0]-a[0],z[1]-a[1])>12){var an=Math.atan2(z[1]-a[1],z[0]-a[0]);g.fillStyle=css(c,1);g.beginPath();g.moveTo(z[0],z[1]);[.4,-.4].forEach(function(d){g.lineTo(z[0]-12*Math.cos(an+d),z[1]-12*Math.sin(an+d));});g.closePath();g.fill();}
      }else if(t.t==="d"){g.fillStyle=css(c,1);g.beginPath();g.arc(q[0][0],q[0][1],5*f,0,7);g.fill();}
      else{g.font="700 13px Cairo, sans-serif";var tw=g.measureText(t.s).width,x=q[0][0]+t.dx,y=lim(q[0][1]+t.dy,13,h-5);x=t.dx<0?Math.max(tw+3,x):t.dx?Math.min(w-tw-3,x):x;
        g.globalAlpha=f;label(t.s,x,y,css(c,1),13,t.dx<0?"right":t.dx?"left":"center");g.globalAlpha=1;}
    });
    if(!done)axes();
  }};
window.Scene3D=function(id,o){var h=document.getElementById(id);if(!h)return null;var s=new Scene(h,o);bind(s);return s;};
/* The figure appears together with the solution, or at once where there is none. */
function bind(s){
  var card=s.host.closest(".example"),sp=s.host.closest(".sol-split");
  if(!card&&sp&&sp.querySelector(".hidden-steps"))card=s.host.closest("section");  /* a derivation */
  var st=card&&card.querySelector(".hidden-steps");
  if(card)card.addEventListener("solutionstep",function(e){s.follow(e.detail.k,e.detail.n);});
  if(!st||s.o.now)return s.show();  /* now: the figure belongs to the question itself */
  function sync(){if(st.classList.contains("shown"))s.show();else s.hide();}
  new MutationObserver(sync).observe(st,{attributes:true,attributeFilter:["class"]});sync();
}
function all(){scenes.forEach(function(s){s.draw();});}
new MutationObserver(all).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","data-colour"]});
if(document.fonts)document.fonts.ready.then(all);
})();
