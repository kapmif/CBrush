// CBrush shared JS: RFQ forms post to Web3Forms -> sales@cbrush.us
// (2026-11-07: replaced the old mailto hand-off, which silently lost
//  submissions from visitors without a configured mail client.)
document.addEventListener('DOMContentLoaded', function () {
  var KEY = '292a15e2-050c-4e09-8b69-157b2625bd11';
  document.querySelectorAll('form.rfq').forEach(function (form) {
    var note = document.createElement('p');
    note.className = 'rfq-status';
    note.style.display = 'none';
    form.appendChild(note);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var prefix = form.getAttribute('data-subject') || 'CBrush RFQ';
      var data = { access_key: KEY, from_name: 'cbrush.us', page_url: location.href, botcheck: '' };
      var subjectBits = [];
      var emailVal = '';
      form.querySelectorAll('[name]').forEach(function (field) {
        var v = (field.value || '').trim();
        if (!v) return;
        var label = field.getAttribute('data-label') || field.name;
        data[label] = v;
        if (field.name === 'company' || field.name === 'name') subjectBits.push(v);
        if (field.name === 'email') emailVal = v;
      });
      data.subject = prefix + (subjectBits.length ? ' — ' + subjectBits.join(' / ') : '');
      if (emailVal) data.replyto = emailVal;
      var btn = form.querySelector('button[type="submit"]');
      var old = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      note.style.display = 'none';
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (btn) { btn.disabled = false; btn.textContent = old; }
          if (res && res.success) {
            if (window.gtag) gtag('event', 'form_submit', { event_label: prefix });
            note.textContent = '✓ Request received — we will reply by email shortly. For anything urgent, WhatsApp +1 (775) 203-1030.';
            note.style.display = 'block';
            form.reset();
          } else { throw new Error('send failed'); }
        })
        .catch(function () {
          if (btn) { btn.disabled = false; btn.textContent = old; }
          note.innerHTML = 'Sorry — sending failed. Please email us at <a href="mailto:sales@cbrush.us">sales@cbrush.us</a> or WhatsApp +1 (775) 203-1030.';
          note.style.display = 'block';
        });
    });
  });
});
