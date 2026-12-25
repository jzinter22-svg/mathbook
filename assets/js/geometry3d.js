/* Solid-geometry figures (needs scene3d.js). x to the right, y up, z towards the reader.
   Lengths and angles are true to scale, so an angle marked 60° is drawn from 60°. */
(function(){
"use strict";
function add(a,b,k){ return [a[0]+b[0]*k, a[1]+b[1]*k, a[2]+b[2]*k]; }
function sub(a,b){ return add(a,b,-1); }
function dot(a,b){ return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
function unit(a){ var n=Math.sqrt(dot(a,a)); return [a[0]/n, a[1]/n, a[2]/n]; }
var G={
  /* foot of the perpendicular from p to the line ab */
  foot:function(p,a,b){ var d=sub(b,a); return add(a,d,dot(sub(p,a),d)/dot(d,d)); },
  mid:function(a,b){ return add(a,sub(b,a),.5); },
  along:function(a,b,k){ return add(a,sub(b,a),k); },
  floor:function(w,d,y){ y=y||0; return [[-w,y,-d],[w,y,-d],[w,y,d],[-w,y,d]]; }
};
window.Geo3D=function(id,o){
  return Scene3D(id,{view:o.view||[.5,.38], label:o.label, caption:o.caption, now:true, build:function(s){
    /* every call is one drawing step; lines, points and marks stay above the see-through planes */
    function step(ms,f){ var n=s.items.length; s.step(ms,f); s.items.slice(n).forEach(function(t){ if(t.t!=="f"&&t.t!=="x") t.bias=5; }); return g; }
    var g=Object.assign({
      plane:function(p,c,name,at,a){ return step(500,function(){ s.face(p,c,a||.42).line(p.concat([p[0]]),c,1.6); if(name) s.text(at,name,c==="--mark"?"--mark-text":c,0,4); }); },
      seg:function(a,b,c,w){ return step(450,function(){ s.line([a,b],c||"--ink",w||2.6); }); },
      dash:function(a,b,c){ return step(450,function(){ s.dash(a,b,c||"--ink",2); }); },
      path:function(f,a,b,c){ return step(700,function(){ var p=[],i; for(i=0;i<=40;i++) p.push(f(a+(b-a)*i/40)); s.line(p,c,3); }); },
      pt:function(p,name,dx,dy,c){ return step(180,function(){ s.dot(p,c||"--mark-text",name,dx,dy); }); },
      text:function(p,t,c,dx,dy){ return step(180,function(){ s.text(p,t,c,dx==null?0:dx,dy==null?4:dy); }); },
      right:function(p,a,b,r){ return step(250,function(){ r=r||.17; var u=add(p,unit(sub(a,p)),r), v=add(p,unit(sub(b,p)),r); s.line([u,add(u,sub(v,p),1),v],"--accent-pink",2); }); },
      angle:function(p,a,b,name,c,r){ return step(400,function(){ r=r||.4; var u=unit(sub(a,p)), v=unit(sub(b,p)), w=Math.acos(dot(u,v)), q=[], i;
        function at(k,R){ return add(add(p,u,R*Math.sin((1-k)*w)/Math.sin(w)),v,R*Math.sin(k*w)/Math.sin(w)); }
        for(i=0;i<=16;i++) q.push(at(i/16,r));
        s.line(q,c||"--accent-pink",2.6); if(name) s.text(at(.5,r+.2),name,c||"--accent-pink",0,4); }); }
    },G);
    o.build(g);
  }});
};
})();
