/* Preview-safe hash links: in embedded previews (srcdoc/sandboxed frames) a plain
   <a href="#/..."> resolves against the parent page and reloads it inside the frame.
   This only activates when the page's base URL differs from its own address, so it
   does nothing on the live site. */
(function(){
  try {
    if (document.baseURI.split('#')[0] === location.href.split('#')[0]) return;
    document.addEventListener('click', function(e){
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var h = a.getAttribute('href');
      e.preventDefault();
      if (h.length > 1 && h.charAt(1) !== '/') {
        var el = document.getElementById(h.slice(1));
        if (location.hash !== h) location.hash = h;
        if (el && el.scrollIntoView) el.scrollIntoView({behavior:'smooth', block:'start'});
      } else if (location.hash !== h) {
        location.hash = h;
      }
    });
  } catch (e) {}
})();
