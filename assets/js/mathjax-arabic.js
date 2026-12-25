/* Arabic inside equations.
   MathJax's CHTML output wraps every character that is missing from its TeX font
   in its own inline-block, which breaks Arabic letter joining and reverses the
   word. Here a text run containing Arabic is rendered as one right-to-left
   element, so the browser shapes and orders it.
   Load after the page's MathJax config and before tex-mml-chtml.js (MathJax 3.2). */
(function(){
  "use strict";
  var config = window.MathJax = window.MathJax || {};
  var startup = config.startup = config.startup || {};
  var previousReady = startup.ready;

  startup.ready = function(){
    var TextNode = MathJax._.output.chtml.Wrappers.TextNode.CHTMLTextNode;
    var render = TextNode.prototype.toCHTML;

    TextNode.prototype.toCHTML = function(parent){
      var text = this.node.getText();
      if(!/[\u0600-\u06FF]/.test(text)) return render.call(this, parent);
      this.markUsed();
      /* A space before or after the run is a left/right position inside the
         left-to-right equation; in a right-to-left element the two ends swap. */
      var ends = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
      text = ends[3] + ends[2] + ends[1];
      var node = this.jax.unknownText(text, this.parent.variant);
      this.adaptor.setAttribute(node, "dir", "rtl");
      this.adaptor.setStyle(node, "font-family", "inherit");
      this.adaptor.setStyle(node, "white-space", "pre");
      this.adaptor.append(parent, node);
    };

    if(previousReady) previousReady();
    else MathJax.startup.defaultReady();
  };
})();
