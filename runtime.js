/* Minimal runtime for the Nirikshan Investor 360 prototype.
   Renders the page template with the component's values and patches the DOM on every state change. */
(function () {
  var EVT = {onclick:'click',onmousedown:'mousedown',onmousemove:'mousemove',onmouseup:'mouseup',onmouseenter:'mouseenter',onmouseleave:'mouseleave',onchange:'change',oninput:'input',onfocus:'focus',onblur:'blur',onkeydown:'keydown'};
  var HOLE = /\{\{\s*([^}]*?)\s*\}\}/g;
  var ONE = /^\{\{\s*([^}]*?)\s*\}\}$/;
  function lookup(expr, scopes) {
    if (expr === 'true') return true; if (expr === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return +expr;
    var parts = expr.split('.'), head = parts[0], v;
    for (var i = scopes.length - 1; i >= 0; i--) { if (scopes[i] && head in Object(scopes[i])) { v = scopes[i][head]; break; } }
    for (var j = 1; j < parts.length && v != null; j++) v = v[parts[j]];
    return v;
  }
  function interp(str, scopes) {
    return str.replace(HOLE, function (_, e) { var v = lookup(e, scopes); return v == null || v === false && false ? '' : String(v); });
  }
  function build(tnode, scopes, out, refs) {
    if (tnode.nodeType === 3) { out.appendChild(document.createTextNode(tnode.nodeValue.indexOf('{{') < 0 ? tnode.nodeValue : interp(tnode.nodeValue, scopes))); return; }
    if (tnode.nodeType !== 1) return;
    if (tnode.tagName === 'TEMPLATE' && tnode.hasAttribute('data-sc')) {
      var kind = tnode.getAttribute('data-sc'), kids = tnode.content.childNodes, i, k;
      if (kind === 'if') {
        var m = ONE.exec(tnode.getAttribute('value') || '');
        if (m && lookup(m[1], scopes)) for (i = 0; i < kids.length; i++) build(kids[i], scopes, out, refs);
      } else {
        var ml = ONE.exec(tnode.getAttribute('list') || ''), list = ml ? lookup(ml[1], scopes) : null, as = tnode.getAttribute('as');
        if (Array.isArray(list)) for (k = 0; k < list.length; k++) { var sc = {}; sc[as] = list[k]; var ns = scopes.concat([sc]); for (i = 0; i < kids.length; i++) build(kids[i], ns, out, refs); }
      }
      return;
    }
    var el = tnode.cloneNode(false), attrs = Array.prototype.slice.call(tnode.attributes);
    for (var a = 0; a < attrs.length; a++) {
      var name = attrs[a].name, val = attrs[a].value;
      if (name.indexOf('hint-') === 0) { el.removeAttribute(name); continue; }
      if (val.indexOf('{{') < 0) continue;
      var one = ONE.exec(val);
      if (one) {
        var raw = lookup(one[1], scopes);
        if (EVT[name]) { el.removeAttribute(name); if (typeof raw === 'function') (el.__h = el.__h || {})[EVT[name]] = raw; continue; }
        if (name === 'ref') { el.removeAttribute(name); if (typeof raw === 'function') refs.push([el, raw]); continue; }
        if (raw === true) el.setAttribute(name, name.indexOf('aria-') === 0 ? 'true' : (name === 'value' ? 'true' : ''));
        else if (raw === false || raw == null) { if (name.indexOf('aria-') === 0) el.setAttribute(name, 'false'); else el.removeAttribute(name); }
        else el.setAttribute(name, String(raw));
      } else el.setAttribute(name, interp(val, scopes));
    }
    var src = tnode.tagName === 'TEMPLATE' ? tnode.content : tnode;
    for (var c = 0; c < src.childNodes.length; c++) build(src.childNodes[c], scopes, el, refs);
    out.appendChild(el);
  }
  function listen(el) {
    if (!el.__h) return;
    el.__l = el.__l || {};
    for (var t in el.__h) if (!el.__l[t]) { el.__l[t] = true; el.addEventListener(t, (function (node, type) { return function (e) { var f = node.__h && node.__h[type]; if (f) f(e); }; })(el, t)); }
  }
  function listenAll(root) { if (root.nodeType !== 1) return; listen(root); var all = root.querySelectorAll('*'); for (var i = 0; i < all.length; i++) listen(all[i]); }
  function morphChildren(oldP, newP) {
    var on = oldP.childNodes, nn = Array.prototype.slice.call(newP.childNodes), i;
    for (i = 0; i < nn.length; i++) {
      var o = on[i], n = nn[i];
      if (!o) { oldP.appendChild(n); listenAll(n); continue; }
      if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName || (o.namespaceURI !== n.namespaceURI)) { oldP.replaceChild(n, o); listenAll(n); continue; }
      morph(o, n);
    }
    while (on.length > nn.length) oldP.removeChild(oldP.lastChild);
  }
  function morph(o, n) {
    if (o.nodeType === 3) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
    n.__live = o;
    var oa = o.attributes, na = n.attributes, i;
    for (i = oa.length - 1; i >= 0; i--) if (!n.hasAttribute(oa[i].name)) o.removeAttribute(oa[i].name);
    for (i = 0; i < na.length; i++) if (o.getAttribute(na[i].name) !== na[i].value) o.setAttribute(na[i].name, na[i].value);
    if (o.tagName === 'INPUT' && n.hasAttribute('value') && o.value !== n.getAttribute('value') && document.activeElement !== o) o.value = n.getAttribute('value');
    o.__h = n.__h; listen(o);
    morphChildren(o, n);
    // keep refs pointing at the live node
    var q = n.querySelectorAll ? null : null;
  }
  window.DCLogic = function DCLogic(props) { this.props = props || {}; this.state = {}; };
  DCLogic.prototype.setState = function (o) { if (typeof o === 'function') o = o(this.state, this.props); this.state = Object.assign({}, this.state, o); this.__schedule && this.__schedule(); };
  DCLogic.prototype.forceUpdate = function () { this.__schedule && this.__schedule(); };
  window.mountDC = function (Comp, tpl, root) {
    var c = new Comp({}), pending = false, mounted = false;
    function render() {
      pending = false;
      var vals = c.renderVals(), frag = document.createElement('div'), refs = [];
      var kids = tpl.content.childNodes;
      for (var i = 0; i < kids.length; i++) build(kids[i], [vals], frag, refs);
      morphChildren(root, frag);
      for (var r = 0; r < refs.length; r++) refs[r][1](refs[r][0].__live || refs[r][0]);
      if (!mounted) { mounted = true; if (c.componentDidMount) c.componentDidMount(); }
    }
    c.__schedule = function () { if (!pending) { pending = true; requestAnimationFrame(render); } };
    render();
    return c;
  };
})();
