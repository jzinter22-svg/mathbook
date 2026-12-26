/* Conic sections for the 3D figures (needs scene3d.js). Drawn to scale from their equations,
   in the order the textbook gives: points first, then the guide lines, then the curve. */
(function(){
"use strict";
var BLUE="--line", ORANGE="--mark", RED="--mark-text", GREEN="--accent-green", PINK="--accent-pink", FAINT="--text-faint";
/* 1, 2 or 5 times a power of ten, giving at most ten or so numbers on the axis */
function nice(v){ var p=Math.pow(10,Math.floor(Math.log(v)/Math.LN10)), q=v/p; return (q<=1?1:q<=2?2:q<=5?5:10)*p; }
function plane(id, X, Y, o, build){
  var t=o.tick||nice(Math.max(X[1]-X[0], 1.2*(Y[1]-Y[0]))/10);
  Scene3D(id, {x:X, y:Y, equal:1, sx:t/2, sy:t/2, tx:t, ty:t, nums:o.nums, caption:o.eq, label:o.label, build:build});
}
function curve(s, f, a, b, color){ s.curve(f, a, b, color||BLUE); }

/* o.axis: "x" or "y"; o.a: signed distance from the vertex to the focus */
function parabola(id, o){
  var a=o.a, k=Math.abs(a), up=o.axis==="y", sg=a>0?1:-1;
  function pt(along, across){ return up ? [across, sg*along] : [sg*along, across]; }
  function span(lo, hi){ return sg>0 ? [lo*k, hi*k] : [-hi*k, -lo*k]; }
  o.label = o.label || "القطع المكافئ "+o.eq+"، بؤرته "+o.F+" ودليله "+o.dir;
  plane(id, up?[-3.3*k,3.3*k]:span(-1.7,3), up?span(-1.6,2.9):[-2.8*k,2.8*k], o, function(s){
    var F=pt(k,0), V=[0,0], M=pt(-k,2*k), Pt=pt(k,2*k), reach=up?Math.min(3.4*k, s.x1):2.8*k;
    s.step(400, function(){ s.dot(V, GREEN, "O", up?9:-9*sg, up&&sg>0?16:-8); });
    s.step(400, function(){ s.dot(F, RED, o.F, up?-22:8*sg, up?-8:-9); });
    s.step(700, function(){ s.line(up?[[s.x0,-a],[s.x1,-a]]:[[-a,s.y0],[-a,s.y1]], GREEN, 3); });
    s.step(300, function(){ up ? s.text([s.x0,-a], o.dir, GREEN, 8, -8) : s.text([-a,2.35*k], o.dir, GREEN, -8*sg, 0); });
    s.step(1500, function(){ curve(s, function(u){ return pt(u*u/(4*k), u); }, -reach, reach); });
    s.step(400, function(){ s.dot(Pt, BLUE, o.P||"P", up?9:10*sg, up?(sg>0?16:-6):14); });
    s.step(700, function(){ s.dash(Pt, F, ORANGE, 2.6).dash(Pt, M, ORANGE, 2.6); });
    s.step(300, function(){ s.dot(M, GREEN, "M", up?9:-9*sg, up&&sg<0?-8:18); });
  });
}

/* y²=4ax with y²=-4ax, or x²=4ay with x²=-4ay */
function twins(id, o){
  var up=o.axis==="y";
  plane(id, [-4,4], [-3.4,3.4], o, function(s){
    [[1,BLUE,o.F[0],o.eqs[0]],[-1,ORANGE,o.F[1],o.eqs[1]]].forEach(function(q){
      var g=q[0], c=g>0?BLUE:RED;
      function pt(al, ac){ return up?[ac,g*al]:[g*al,ac]; }
      s.step(1200, function(){ curve(s, function(u){ return pt(u*u/4,u); }, -3.3, 3.3, q[1]); });
      s.step(400, function(){ s.dot(pt(1,0), c, q[2], up?9:9*g, up?4:-9); });
      s.step(300, function(){ s.text(up?[0,g*2.5]:[g*2.3,-.9], q[3], c, up?9:0, 4); });
    });
    s.dot([0,0], GREEN, "O", -9, 16);
  });
}

function focalRadii(s, Pt, F1, F2){
  s.step(700, function(){ s.dash(Pt, F1, RED, 2.6).dash(Pt, F2, PINK, 2.6); });
  s.step(300, function(){
    s.text([(Pt[0]+F1[0])/2,(Pt[1]+F1[1])/2], "d₁", RED, 9, 4).text([(Pt[0]+F2[0])/2,(Pt[1]+F2[1])/2], "d₂", PINK, -4, -8).dot(Pt, BLUE, "P(x,y)", 9, -9);
  });
}

/* a: half the major axis, b: half the minor axis, onY: foci on the y axis */
function ellipse(id, o){
  var a=o.a, b=o.b, c=Math.sqrt(a*a-b*b), Y=o.onY, w=Y?b:a, h=Y?a:b;
  function on(v){ return Y?[0,v]:[v,0]; }
  function off(v){ return Y?[v,0]:[0,v]; }
  o.label = o.label || "القطع الناقص "+o.eq+"، رأساه وبؤرتاه على المحور "+(Y?"Y":"X");
  plane(id, [-1.25*w,1.25*w], [-1.25*h,1.25*h], o, function(s){
    s.step(300, function(){ s.dot([0,0], GREEN, "C", 9, -8); });
    s.step(400, function(){ s.dot(on(a), RED, "V₁", 9, -9).dot(on(-a), RED, "V₂", Y?9:-9, Y?18:-9); });
    s.step(400, function(){ s.dot(off(b), BLUE, "B₁", 9, -9).dot(off(-b), BLUE, "B₂", Y?-9:9, Y?-9:18); });
    s.step(400, function(){ s.dot(on(c), ORANGE).dot(on(-c), ORANGE).text(on(c), "F₁", RED, Y?9:0, Y?5:-10).text(on(-c), "F₂", RED, Y?9:0, Y?5:-10); });
    s.step(1500, function(){ curve(s, function(t){ return [w*Math.cos(t), h*Math.sin(t)]; }, 0, 2*Math.PI); });
    if(o.P!=null) focalRadii(s, [o.P, h*Math.sqrt(1-o.P*o.P/w/w)], on(c), on(-c));
  });
}

/* a: half the transverse axis, b: half the conjugate axis, onY: foci on the y axis */
function hyperbola(id, o){
  var a=o.a, b=o.b, c=Math.sqrt(a*a+b*b), Y=o.onY, w=Y?b:a, h=Y?a:b, W=Y?1.5*b:1.45*c, H=Y?1.45*c:1.5*b;
  function on(v){ return Y?[0,v]:[v,0]; }
  function off(v){ return Y?[v,0]:[0,v]; }
  o.label = o.label || "القطع الزائد "+o.eq+" مع المستطيل المحوري والمستقيمين المحاذيين، رأساه وبؤرتاه على المحور "+(Y?"Y":"X");
  plane(id, [-W,W], [-H,H], o, function(s){
    var X=s.x1, V=s.y1, k=Math.min(X/w, V/h), t=Y?Math.min(Math.acosh(V/a), Math.asinh(X/b)):Math.min(Math.acosh(X/a), Math.asinh(V/b));
    s.step(300, function(){ s.dot([0,0], GREEN, "C", 9, -8); });
    s.step(400, function(){ s.dot(on(a), RED, "V₁", Y?9:-8, Y?17:-9).dot(on(-a), RED, "V₂", Y?9:8, -9); });
    s.step(400, function(){ s.dot(off(b), BLUE, "B₁", 9, -9).dot(off(-b), BLUE, "B₂", Y?-9:9, Y?-9:18); });
    s.step(400, function(){ s.dot(on(c), ORANGE).dot(on(-c), ORANGE).text(on(c), "F₁", RED, 9, -8).text(on(-c), "F₂", RED, Y?9:-9, Y?17:-8); });
    s.step(800, function(){ s.line([[w,h],[-w,h],[-w,-h],[w,-h],[w,h]], FAINT, 1.8); });
    s.step(700, function(){ s.dash([-k*w,-k*h], [k*w,k*h], GREEN, 2.2).dash([-k*w,k*h], [k*w,-k*h], GREEN, 2.2); });
    [1,-1].forEach(function(g){
      s.step(900, function(){ curve(s, function(u){ var p=g*a*Math.cosh(u), q=b*Math.sinh(u); return Y?[q,p]:[p,q]; }, -t, t); });
    });
    if(o.P!=null) focalRadii(s, [o.P, h*Math.sqrt(o.P*o.P/w/w-1)], on(c), on(-c));
  });
}
window.Conics={parabola:parabola, twins:twins, ellipse:ellipse, hyperbola:hyperbola};
})();
