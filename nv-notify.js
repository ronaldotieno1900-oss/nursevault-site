  function setNf(t, bad){ var m=document.getElementById('nfMsg'); m.textContent=t; m.style.color = bad ? 'var(--coral)' : 'var(--green-dark)'; }
  function openNotify(id, name){
    var d = document.getElementById('notify-modal');
    d.dataset.item = id; d.dataset.name = decodeURIComponent(name || '');
    document.getElementById('nfTitle').textContent = 'Get notified: ' + d.dataset.name;
    document.getElementById('nfEmail').value = (typeof sessionInfo !== 'undefined' && sessionInfo.email) || '';
    document.getElementById('nfSubmit').disabled = false;
    setNf('');
    d.showModal();
  }
  async function submitNotify(e){
    e.preventDefault();
    var d = document.getElementById('notify-modal'), btn = document.getElementById('nfSubmit');
    var email = document.getElementById('nfEmail').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setNf('Please enter a valid email address.', true); return; }
    btn.disabled = true; setNf('Saving...');
    try {
      var r = await fetch(AUTH_URL + '/notify', { method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ email: email, itemId: d.dataset.item, itemName: d.dataset.name, website: document.getElementById('nfHp').value }), credentials: 'include' });
      var j = await r.json().catch(function(){ return {}; });
      if (r.ok && j.ok) { setNf(j.status === 'confirm_email_sent' ? "Almost done. Check your email and click the link to confirm." : "You're on the list. We'll email you once when it's ready."); setTimeout(function(){ d.close(); }, 4000); }
      else { setNf(j.error || 'Something went wrong. Please try again.', true); btn.disabled = false; }
    } catch(err) { setNf('Could not connect. Please check your internet and try again.', true); btn.disabled = false; }
  }
