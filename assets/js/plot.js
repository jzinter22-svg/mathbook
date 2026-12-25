/* Tiny reusable SVG function-plotting helper used by interactive examples across lessons. */
(function(){
  "use strict";
  function drawAxes(svg, opts){
    var W = opts.w||520, H = opts.h||360;
    var xmin=opts.xmin, xmax=opts.xmax, ymin=opts.ymin, ymax=opts.ymax;
    var pad = opts.pad||36;
    function toPx(x,y){
      return [ pad + (x-xmin)/(xmax-xmin)*(W-2*pad), H-pad - (y-ymin)/(ymax-ymin)*(H-2*pad) ];
    }
    var ns = "http://www.w3.org/2000/svg";
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox","0 0 "+W+" "+H);

    var gridColor = opts.gridColor || "#c3cbd8";
    var step = opts.step || 1;
    for(var gx=Math.ceil(xmin/step)*step; gx<=xmax; gx+=step){
      var p1=toPx(gx,ymin), p2=toPx(gx,ymax);
      var l=document.createElementNS(ns,"line");
      l.setAttribute("x1",p1[0]);l.setAttribute("y1",p1[1]);l.setAttribute("x2",p2[0]);l.setAttribute("y2",p2[1]);
      l.setAttribute("stroke",gridColor);l.setAttribute("stroke-width", Math.abs(gx)<1e-6?1.4:0.6);
      l.setAttribute("opacity", Math.abs(gx)<1e-6?0.9:0.35);
      svg.appendChild(l);
    }
    for(var gy=Math.ceil(ymin/step)*step; gy<=ymax; gy+=step){
      var q1=toPx(xmin,gy), q2=toPx(xmax,gy);
      var l2=document.createElementNS(ns,"line");
      l2.setAttribute("x1",q1[0]);l2.setAttribute("y1",q1[1]);l2.setAttribute("x2",q2[0]);l2.setAttribute("y2",q2[1]);
      l2.setAttribute("stroke",gridColor);l2.setAttribute("stroke-width", Math.abs(gy)<1e-6?1.4:0.6);
      l2.setAttribute("opacity", Math.abs(gy)<1e-6?0.9:0.35);
      svg.appendChild(l2);
    }
    return { toPx:toPx, W:W, H:H };
  }

  function pathD(fn, xmin, xmax, mapper, steps){
    steps = steps || 240;
    var d = "";
    for(var i=0;i<=steps;i++){
      var x = xmin + (xmax-xmin)*i/steps;
      var y = fn(x);
      if(typeof y !== "number" || !isFinite(y)){ d += ""; continue; }
      var p = mapper.toPx(x,y);
      d += (d===""||d.slice(-1)===" M "?"M ":i===0?"M ":"L ") + p[0].toFixed(2)+" "+p[1].toFixed(2)+" ";
    }
    return d.trim();
  }

  function areaD(fn, x1, x2, mapper, steps){
    steps = steps || 120;
    var d = "";
    var p0 = mapper.toPx(x1, 0);
    d += "M "+p0[0].toFixed(2)+" "+p0[1].toFixed(2)+" ";
    for(var i=0;i<=steps;i++){
      var x = x1 + (x2-x1)*i/steps;
      var y = fn(x);
      var p = mapper.toPx(x,y);
      d += "L "+p[0].toFixed(2)+" "+p[1].toFixed(2)+" ";
    }
    var p1 = mapper.toPx(x2,0);
    d += "L "+p1[0].toFixed(2)+" "+p1[1].toFixed(2)+" Z";
    return d;
  }

  /* Parabola with vertex O: focus, directrix, a sample point P and the equal segments PF, PM.
     opts: {axis:"x"|"y", a:signed focal length, F, dir, eq} — the last three are label strings. */
  function parabola(id, opts){
    var svg = document.getElementById(id);
    if(!svg) return;
    var ns = "http://www.w3.org/2000/svg";
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    var W = 420, H = 320, f = 45, s = opts.a > 0 ? 1 : -1, onY = opts.axis === "y";
    /* along = signed pixels on the axis of symmetry, across = pixels perpendicular to it */
    function px(along, across){
      return onY ? [W/2 + across, H/2 - s*along] : [W/2 + s*along, H/2 - across];
    }
    function el(tag, attrs, text){
      var e = document.createElementNS(ns, tag);
      for(var k in attrs) e.setAttribute(k, attrs[k]);
      if(text) e.textContent = text;
      svg.appendChild(e);
    }
    function seg(p, q, color, width, dash){
      var o = {x1:p[0], y1:p[1], x2:q[0], y2:q[1], stroke:color, "stroke-width":width};
      if(dash) o["stroke-dasharray"] = dash;
      el("line", o);
    }
    function text(x, y, s, color, anchor){
      el("text", {x:x, y:y, fill:color, "font-size":13, "font-weight":700, "font-family":"Cairo,sans-serif", direction:"ltr", "text-anchor":anchor||"start"}, s);
    }
    function dot(p, color){ el("circle", {cx:p[0], cy:p[1], r:4.5, fill:color}); }

    seg([8, H/2], [W-8, H/2], "var(--text-faint)", 1.2);
    seg([W/2, 8], [W/2, H-8], "var(--text-faint)", 1.2);
    text(W-20, H/2-8, "X", "var(--text-faint)");
    text(W/2+8, 20, "Y", "var(--text-faint)");

    var reach = onY ? 158 : 142, d = "";
    for(var u = -reach; u <= reach; u += 2){
      var q = px(u*u/(4*f), u);
      d += (d ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1);
    }
    el("path", {d:d, fill:"none", stroke:"#7c6fee", "stroke-width":3});

    var span = onY ? 190 : 140;
    seg(px(-f, -span), px(-f, span), "#ff6b9d", 2, "6 4");

    var F = px(f, 0), P = px(120*120/(4*f), 120), M = px(-f, 120);
    seg(P, F, "#3fa9f5", 2, "4 3");
    seg(P, M, "#ffab5e", 2, "4 3");
    dot(px(0, 0), "#2fd18f"); dot(F, "#ff6b9d"); dot(P, "#3fa9f5"); dot(M, "#ffab5e");

    text(W/2 + (onY || s > 0 ? -8 : 8), H/2 + (onY && s < 0 ? -8 : 18), "O", "#2fd18f", onY || s > 0 ? "end" : "start");
    if(onY) text(F[0]-10, F[1]+4, opts.F, "#ff6b9d", "end");
    else text(F[0]+6*s, F[1]+20, opts.F, "#ff6b9d", s > 0 ? "start" : "end");
    text(P[0] + (onY || s > 0 ? 10 : -10), P[1] + 4, "P(x,y)", "#3fa9f5", onY || s > 0 ? "start" : "end");
    if(onY) text(M[0]+10, M[1] + (s > 0 ? 18 : -8), "M", "#ffab5e");
    else text(M[0]-10*s, M[1]+4, "M", "#ffab5e", s > 0 ? "end" : "start");
    var D = px(-f, -span);
    if(onY) text(D[0], D[1] + (s > 0 ? 20 : -10), opts.dir, "#ff6b9d");
    else text(D[0]-8*s, D[1], opts.dir, "#ff6b9d", s > 0 ? "end" : "start");
    if(opts.eq) text(onY ? 14 : (s > 0 ? W-14 : 14), onY && s < 0 ? 24 : H-14, opts.eq, "var(--accent-purple)", !onY && s > 0 ? "end" : "start");
  }

  window.Ch4Plot = { drawAxes:drawAxes, pathD:pathD, areaD:areaD, parabola:parabola };
})();
