/* start.html: φόρμα νέου συνδρομητή, ανοίγει μετά την πληρωμή στο Stripe (?p=<πακέτο>&s=<checkout session>) */
(() => {
  const $ = s => document.querySelector(s), q = new URLSearchParams(location.search);
  const m = /^diy(10|15|30)(e?)$/.exec(q.get('p') || '');
  const plan = m ? `${m[1]} βίντεο τον μήνα${m[2] ? ' + μοντάζ' : ''}` : '';
  const pay = /^cs_[A-Za-z0-9_]+$/.test(q.get('s') || '') ? q.get('s') : '';
  if (plan) $('#planTxt').textContent = ' · ' + plan;
  const live = /(^|\.)viralbizmedia\.com$/.test(location.hostname);
  const form = $('#startForm'), status = form.querySelector('.form-status');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(form), v = n => String(f.get(n) || '').trim(), all = n => f.getAll(n).join(', ');
    const bad = {
      business: !v('business'), name: !v('name'), phone: v('phone').replace(/\D/g, '').length < 10,
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email')), about: !v('about'),
    };
    Object.keys(bad).forEach(n => { form.elements[n].classList.toggle('bad', bad[n]); form.elements[n].setAttribute('aria-invalid', bad[n]); });
    const first = Object.keys(bad).find(n => bad[n]);
    if (first) { status.className = 'form-status err'; status.textContent = 'Λείπει κάτι ή δεν είναι σωστό. Δες το πεδίο με το κόκκινο.'; form.elements[first].focus(); return; }
    if (v('_honey')) return;
    const btn = form.querySelector('button'); btn.disabled = true; btn.textContent = 'Στέλνεται…'; status.textContent = '';
    const body = {
      _subject: `${live ? '' : '[ΔΟΚΙΜΗ] '}🎉 Φόρμα νέου πελάτη DIY: ${v('business')}`, _template: 'table', _captcha: 'false',
      'Πακέτο': plan || 'άγνωστο (άνοιξε τη φόρμα χωρίς link πληρωμής)', 'Κωδικός πληρωμής Stripe': pay || 'δεν υπάρχει, έλεγξε στο Stripe',
      'Επιχείρηση': v('business'), 'Όνομα': v('name'), 'Τηλέφωνο': v('phone'), 'Email (για την εφαρμογή)': v('email'), 'Πόλη': v('city') || '-',
      'Instagram': v('instagram') || '-', 'Facebook': v('facebook') || '-', 'TikTok': v('tiktok') || '-', 'YouTube': v('youtube') || '-', 'Site': v('site') || '-',
      'Τι κάνει': v('about'), 'Στόχος': all('goal') || '-', 'Στην κάμερα': v('camera') || '-',
      'Ραντεβού': [all('day'), v('time'), v('how')].filter(Boolean).join(' · ') || '-',
    };
    try {
      const r = await fetch('https://formsubmit.co/ajax/viralbizmedia@gmail.com', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) === 'false') throw new Error(j.message || r.status);
      $('#doneMail').textContent = v('email'); form.hidden = $('#intro').hidden = true; $('#done').hidden = false; scrollTo(0, 0); $('#done').focus();
    } catch (err) {
      status.className = 'form-status err';
      status.innerHTML = 'Δεν στάλθηκε. Δοκίμασε ξανά ή πάρε μας στο <a href="tel:+306987120074">698 712 0074</a>.';
    } finally { btn.disabled = false; btn.textContent = 'Στείλε και ξεκινάμε'; }
  });
})();
