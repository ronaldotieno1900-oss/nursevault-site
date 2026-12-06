  // Swaps the emoji icons in the NCK Prep area for line icons that match the rest of the site.
  (function(){
    var P = {
      '\uD83D\uDD01':'<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 014-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 01-4 4H3"/>',
      '\uD83E\uDDED':'<circle cx="12" cy="12" r="10"/><path d="M16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3z"/>',
      '\uD83C\uDFAF':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
      '\u23F1':'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
      '\uD83D\uDCA1':'<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 00-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0012 2z"/>',
      '\uD83D\uDCC5':'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
      '\uD83D\uDCDA':'<path d="M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5z"/><path d="M4 19.5A2.5 2.5 0 006.5 22H20v-5"/>',
      '\u2705':'<path d="M20 6L9 17l-5-5"/>'
    };
    var busy = false;
    function run(){
      if (busy) return; busy = true;
      document.querySelectorAll('.nck-banner-ic,.nck-stat-ic,.nck-empty-ic').forEach(function(el){
        if (el.querySelector('svg')) return;
        var k = (el.textContent || '').replace(/\uFE0F/g, '').trim();
        if (P[k]) el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + P[k] + '</svg>';
      });
      busy = false;
    }
    new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
    run();
  })();
