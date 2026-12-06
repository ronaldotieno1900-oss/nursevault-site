  (function(){
    window.__splashStart = Date.now(); // marks when the splash screen appeared, so it's shown for a decent minimum even on a fast/cached load
    try{
      var saved = localStorage.getItem('nv-theme');
      if (saved === 'light' || saved === 'dark') {
        document.documentElement.setAttribute('data-theme', saved);
      }
    }catch(e){ /* private mode / storage blocked — fall back to System */ }
  })();
