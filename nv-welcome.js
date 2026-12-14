  // Greets people who come back to the site after being away for a while (30+ minutes),
  // styled for the time of day. Add ?welcome=1 to the address to preview it any time.
  function dismissWelcome(){
    var b = document.getElementById('welcome-back');
    if (b) b.classList.remove('show');
  }
  (function(){
    var AWAY_MS = 30 * 60 * 1000;
    var preview = /[?&]welcome=1/.test(location.search);
    var now = Date.now(), last = 0;
    try {
      last = Number(localStorage.getItem('nv-last-seen') || localStorage.getItem('nv-last-visit') || 0);
      localStorage.setItem('nv-last-seen', String(now));
    } catch(e){ if (!preview) return; }
    // Keep "last seen" fresh while they browse, so leaving and coming back is measured correctly.
    function touch(){ try { localStorage.setItem('nv-last-seen', String(Date.now())); } catch(e){} }
    document.addEventListener('visibilitychange', touch);
    window.addEventListener('pagehide', touch);
    setInterval(touch, 60000);
    if (!preview && (!last || now - last < AWAY_MS)) return;
    var h = new Date().getHours();
    var tone = (h < 5 || h >= 21) ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
    var head = { morning:'Good morning', afternoon:'Good afternoon', evening:'Good evening', night: h < 5 ? 'Studying late?' : 'Good evening' }[tone];
    try {
      if (typeof nvDisplayName === 'function') {
        var nm = nvDisplayName();
        if (nm) head = head + ', ' + nm;
      }
    } catch (e) {}
    var sub = { morning:'A fresh start. Pick up where you left off.', afternoon:'Keep the momentum going with a few more questions.',
                evening:'Wind down with a quick revision session.', night:'Welcome back to NurseVault. One more topic before bed?' }[tone];
    var days = last ? Math.floor((now - last) / 86400000) : 0;
    if (days >= 2) sub = 'It has been ' + days + ' days. Pick up where you left off.';
    var icons = {
      morning:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
      afternoon:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
      evening:'<path d="M17 18a5 5 0 00-10 0"/><path d="M12 9V2M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1M8 6l4-4 4 4"/>',
      night:'<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>' };
    // Emoji for the greeting (kept as \u escapes so the file stays plain ASCII). The owl is for the small hours.
    var headEmoji = (tone === 'night' && h < 5) ? '\uD83E\uDD89'
      : { morning:'\uD83C\uDF05', afternoon:'\u2600\uFE0F', evening:'\uD83C\uDF06', night:'\uD83C\uDF19' }[tone];
    var subEmoji = { morning:'\u2615', afternoon:'\uD83D\uDCAA', evening:'\uD83D\uDCDA', night:'\u2728' }[tone];
    function setWithEmoji(id, text, emoji){
      var el = document.getElementById(id);
      el.textContent = text + ' ';
      var s = document.createElement('span');
      s.className = 'wb-emo';
      s.setAttribute('aria-hidden', 'true'); // screen readers read the words, not the emoji
      s.textContent = emoji;
      el.appendChild(s);
    }
    var b = document.getElementById('welcome-back');
    if (!b) return;
    b.setAttribute('data-tone', tone);
    document.getElementById('wbIcon').innerHTML = '<svg viewBox="0 0 24 24">' + icons[tone] + '</svg>';
    setWithEmoji('wbHead', head, headEmoji);
    setWithEmoji('wbText', sub, subEmoji);
    b.classList.add('show');
  })();
