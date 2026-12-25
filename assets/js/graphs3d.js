/* Function graphs for the 3D figures (needs scene3d.js): points first, then the curve, then the area. */
(function(){
"use strict";
/* o.curves: [f, colour, from, to]; o.points: [x, y, colour, label, dx, dy];
   o.areas: [f, g, from, to, colour, label, x, y]; o.lines: vertical lines x = value */
window.Graph3D=function(id, o){
  Scene3D(id, {x:o.x, y:o.y, equal:o.equal, sx:o.sx, sy:o.sy, tx:o.tx, ty:o.ty, nums:o.nums, caption:o.caption, label:o.label, build:function(s){
    (o.lines||[]).forEach(function(v){ s.step(400, function(){ s.dash([v,s.y0], [v,s.y1], "--text-secondary"); }); });
    (o.points||[]).forEach(function(p){ s.step(350, function(){ s.dot([p[0],p[1]], p[2], p[3], p[4], p[5]); }); });
    o.curves.forEach(function(c){
      var f=c[0], a=c[2]==null?s.x0:Math.max(s.x0,c[2]), b=c[3]==null?s.x1:Math.min(s.x1,c[3]), n=400, i, from=null, runs=[];
      function inside(x){ var y=f(x); return y>=s.y0 && y<=s.y1; }
      function edge(u, v){ for(var k=0; k<30; k++){ var m=(u+v)/2; if(inside(m)) u=m; else v=m; } return u; } /* u is inside */
      for(i=0; i<=n; i++){
        var x=a+(b-a)*i/n, p=a+(b-a)*(i-1)/n, on=inside(x);
        if(on && from===null) from=i?edge(x,p):x;
        if(!on && from!==null){ runs.push([from,edge(p,x)]); from=null; }
      }
      if(from!==null) runs.push([from,b]);
      runs.forEach(function(r){ s.step(1500, function(){ s.curve(function(x){ return [x,f(x)]; }, r[0], r[1], c[1]); }); });
    });
    (o.areas||[]).forEach(function(r){
      s.step(700, function(){
        var p=[], i, n=40;
        for(i=0; i<=n; i++){ var x=r[2]+(r[3]-r[2])*i/n; p.push([x,r[0](x)]); }
        for(i=n; i>=0; i--){ var X=r[2]+(r[3]-r[2])*i/n; p.push([X,r[1](X)]); }
        s.solid(p, r[4], .62);
      });
      if(r[5]) s.step(300, function(){ s.text([r[6],r[7]], r[5], null, 0, 4); });
    });
  }});
};
})();
