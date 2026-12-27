/* Cookies: τίποτα από Google (Analytics / Ads / Χάρτης) ή Meta Pixel δεν φορτώνει πριν πατήσει ο επισκέπτης «Αποδοχή».
   Η επιλογή μένει στο localStorage («vbm_consent» = granted | denied). Ρυθμίσεις ξανά: link «Cookies» στο footer. */
(() => {
  const GA = 'G-BZWX01YLWP', ADS = 'AW-17942909098', FB_PIXEL = '1161893722848867', KEY = 'vbm_consent';
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const set = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };
  // αληθινές μετρήσεις μόνο στο live· στο δοκιμαστικό γράφονται στην κονσόλα (να μη μολύνουν τη Meta)
  const LIVE = /^(www\.)?viralbizmedia\.com$/.test(location.hostname);
  let loaded = false;
  const queue = [];   // ό,τι έγινε πριν την «Αποδοχή»· φεύγει μόνο αν πατηθεί, αλλιώς χάνεται με τη σελίδα

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };

  function loadGoogle() {
    if (loaded) return; loaded = true;
    if (!LIVE) { flush(); document.dispatchEvent(new Event('vbm:consent')); return; }
    gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA);
    gtag('config', ADS);
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
    document.head.appendChild(s);
    loadMeta();
    flush();
    document.dispatchEvent(new Event('vbm:consent'));
  }

  function loadMeta() {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script',
    'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', FB_PIXEL);
    fbq('track', 'PageView');
  }

  function send(e) {
    if (!LIVE) { console.info('[vbm δοκιμή]', JSON.stringify(e)); return; }
    gtag('event', e.ga, e.gaData);
    fbq('track', e.fb, e.fbData, e.id ? { eventID: e.id } : undefined);
    e.done && e.done();
  }
  function flush() { while (queue.length) send(queue.shift()); }
  const track = e => { loaded ? send(e) : get() !== 'denied' && queue.push(e); };

  // επαφές: φόρμα = Lead, τηλέφωνο/Viber/WhatsApp/Instagram/email = Contact
  window.vbmTrack = method => track({ ga: 'generate_lead', gaData: { method }, fb: method === 'form' ? 'Lead' : 'Contact', fbData: { method } });

  // πακέτα DIY. value = μηνιαία τιμή χωρίς ΦΠΑ
  const PRICES = { diy10: 150, diy10e: 250, diy15: 200, diy15e: 300, diy30: 350, diy30e: 500 };
  const item = (key, value) => ({
    fb: { content_ids: [key], content_name: key, content_type: 'product', value, currency: 'EUR' },
    ga: { value, currency: 'EUR', items: [{ item_id: key, item_name: key, price: value, quantity: 1 }] },
  });
  window.vbmShop = {
    view() { track({ ga: 'view_item_list', gaData: { item_list_name: 'DIY' }, fb: 'ViewContent', fbData: { content_name: 'Πακέτα DIY', content_category: 'DIY' } }); },
    checkout(key, value) {
      try { localStorage.setItem('vbm_price_' + key, value); } catch (e) {}   // η τιμή που είδε (αλλάζει 1/2/2027)
      const i = item(key, value); track({ ga: 'begin_checkout', gaData: i.ga, fb: 'InitiateCheckout', fbData: i.fb });
    },
  };

  // /start ανοίγει μόνο μετά την πληρωμή στο Stripe (?p=<πακέτο>&s=<checkout session>) → Purchase, μία φορά ανά πληρωμή
  const q = new URLSearchParams(location.search), plan = q.get('p'), sess = q.get('s') || '';
  if (/\/start(\.html)?\/?$/.test(location.pathname) && PRICES[plan] && (LIVE ? /^cs_live_\w+$/ : /^cs_\w+$/).test(sess)) {
    let sent = null, saved = 0;
    try { sent = localStorage.getItem('vbm_bought'); saved = +localStorage.getItem('vbm_price_' + plan); } catch (e) {}
    if (sent !== sess) {
      const i = item(plan, saved || PRICES[plan]);
      track({ ga: 'purchase', gaData: { transaction_id: sess, ...i.ga }, fb: 'Purchase', fbData: i.fb, id: sess,
        done() { try { localStorage.setItem('vbm_bought', sess); } catch (e) {} } });
    }
  }

  function banner() {
    if (document.getElementById('cookieBar')) return;
    const d = document.createElement('div');
    d.id = 'cookieBar'; d.className = 'cookie'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookies');
    d.innerHTML = `<p>🍪 Χρησιμοποιούμε cookies για να μετράμε την επισκεψιμότητα και τις διαφημίσεις μας.
      <a href="privacy.html">Πολιτική απορρήτου</a></p>
      <div class="cookie-btns"><button class="btn btn-ghost btn-sm" data-c="denied">Μόνο τα απαραίτητα</button>
      <button class="btn btn-sm" data-c="granted">Αποδοχή</button></div>`;
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-c]'); if (!b) return;
      set(b.dataset.c); d.remove();
      if (b.dataset.c === 'denied') queue.length = 0;
      if (b.dataset.c === 'granted') loadGoogle();
    });
    document.body.appendChild(d);
  }

  window.vbmConsent = { granted: () => get() === 'granted', open: banner };
  if (get() === 'granted') loadGoogle();
  else if (!get()) document.addEventListener('DOMContentLoaded', banner);
})();
