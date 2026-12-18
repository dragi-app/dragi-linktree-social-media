/* TikTok Pixel starts on the production hostname after marketing consent. */
(() => {
  'use strict';

  // TikTok on iOS may reject Apple navigation inside its web view.
  const ua = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  const fromTikTok = new URLSearchParams(location.search).get('utm_source') === 'tiktok';
  const embedded = /TikTok|musical_ly|BytedanceWebview|trill|Aweme/i.test(ua)
    || (fromTikTok && /AppleWebKit/i.test(ua) && !/Safari|CriOS|FxiOS|EdgiOS/i.test(ua));
  if (ios && embedded) {
    const apple = document.getElementById('app-store');
    const words = {
      uk: ['Як завантажити Dragi', 'Натисни ••• вгорі праворуч у TikTok.', 'Обери «Відкрити в браузері», а потім натисни App Store.', 'Або скопіюй посилання й встав його в Safari.', 'Скопіювати посилання App Store', 'Скопійовано! Встав у Safari', 'Затисни адресу та скопіюй її', 'Закрити'],
      en: ['Get Dragi on iPhone', 'Tap ••• at the top right in TikTok.', 'Choose “Open in browser”, then tap App Store.', 'Or copy the link and paste it into Safari.', 'Copy App Store link', 'Copied! Paste in Safari', 'Press and hold the link to copy it', 'Close'],
      es: ['Descarga Dragi', 'Pulsa ••• arriba a la derecha en TikTok.', 'Elige «Abrir en el navegador» y pulsa App Store.', 'O copia el enlace y pégalo en Safari.', 'Copiar enlace del App Store', 'Copiado. Pégalo en Safari', 'Mantén pulsado el enlace para copiarlo', 'Cerrar'],
      de: ['Dragi herunterladen', 'Tippe in TikTok oben rechts auf •••.', 'Wähle „Im Browser öffnen“ und tippe dann auf App Store.', 'Oder kopiere den Link und füge ihn in Safari ein.', 'App Store-Link kopieren', 'Kopiert! In Safari einfügen', 'Zum Kopieren den Link gedrückt halten', 'Schließen']
    };
    const log = name => {
      if (!window.dataLayer) return;
      function tag() { window.dataLayer.push(arguments); }
      tag('event', name, {store:'ios', page_language:document.documentElement.lang});
    };
    apple.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const t = words[document.documentElement.lang] || words.en;
      const box = document.createElement('dialog');
      if (!box.showModal) return;
      box.style.cssText = 'background:#321762;color:white;border:1px solid #977bbd;border-radius:22px;width:min(92vw,410px);padding:24px;max-height:88vh;overflow:auto;text-align:left;line-height:1.45;font:500 16px/1.45 Manrope,sans-serif;box-shadow:0 0 0 150vmax #130525bd';
      box.setAttribute('aria-label',t[0]);
      const add = (kind, label, style) => {
        const el = document.createElement(kind);
        el.textContent = label;
        el.style.cssText = style;
        box.append(el);
        return el;
      };
      add('div','•••  ↗','text-align:right;color:#ffd69e;font-size:26px;font-weight:800');
      add('strong',t[0],'display:block;font-size:23px;margin-bottom:16px');
      add('p','1. '+t[1],'margin:10px 0');
      add('p','2. '+t[2],'margin:10px 0 18px');
      add('p',t[3],'border-top:1px solid #ffffff44;padding-top:16px;margin:0 0 12px;color:#edddff;font-size:14px');
      const btn = add('button',t[4],'background:#ffd293;color:#29143e;font:inherit;font-weight:800;border:0;border-radius:12px;width:100%;padding:14px 8px;cursor:pointer');
      btn.setAttribute('aria-live','polite');
      const field = add('input','','width:100%;font-size:16px;padding:8px;margin-top:8px;color:#271842;background:white');
      field.hidden = field.readOnly = true;
      field.setAttribute('aria-label',t[4]);
      field.value = apple.href;
      btn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(field.value);
          btn.textContent = t[5];
          log('store_link_copied');
        } catch {
          field.hidden = false;
          field.focus();
          field.select();
          field.setSelectionRange(0,field.value.length);
          btn.textContent = t[6];
          log('store_link_manual_copy');
        }
      };
      const close = add('button',t[7],'display:block;background:transparent;color:white;font:inherit;border:0;padding:14px 16px 4px;margin:auto;cursor:pointer');
      close.onclick = () => box.close();
      box.onclose = () => box.remove();
      document.body.append(box);
      box.showModal();
      event.preventDefault();
      event.stopImmediatePropagation();
      log('tiktok_store_help');
    }, true);
  }

  // Keep the native anchor action inside the user's tap in embedded browsers.
  const helpCopy = {
    en: ['Store didn’t open? Open this page in Safari or Chrome, or copy the store link.', 'Copy link', 'Copied'],
    uk: ['Магазин не відкрився? Відкрий цю сторінку в Safari або Chrome чи скопіюй посилання на магазин.', 'Копіювати посилання', 'Скопійовано'],
    es: ['¿No se abrió la tienda? Abre esta página en Safari o Chrome o copia el enlace de la tienda.', 'Copiar enlace', 'Copiado'],
    de: ['Öffnet sich der Store nicht? Öffne diese Seite in Safari oder Chrome oder kopiere den Store-Link.', 'Link kopieren', 'Kopiert']
  };
  const help = document.createElement('div');
  help.className = 'download-note';
  help.hidden = true;
  help.setAttribute('role', 'status');
  const message = document.createElement('span');
  const copyLink = document.createElement('button');
  copyLink.type = 'button';
  copyLink.style.cssText = 'background:transparent;color:inherit;text-decoration:underline;border:0;padding:10px;font:inherit;cursor:pointer';
  const address = document.createElement('input');
  address.readOnly = true;
  address.hidden = true;
  address.style.width = '100%';
  help.append(message, copyLink, address);
  const stores = document.querySelector('.store-links');
  let selectedStore;
  const labels = () => helpCopy[document.documentElement.lang] || helpCopy.en;
  function resetHelp() {
    help.hidden = true;
    help.remove();
    address.hidden = true;
  }
  window.addEventListener('pageshow', resetHelp);
  document.getElementById('language')?.addEventListener('change', resetHelp);
  copyLink.addEventListener('click', async () => {
    const url = selectedStore.href;
    try {
      await navigator.clipboard.writeText(url);
      if (selectedStore.href === url) copyLink.textContent = labels()[2];
    } catch {
      address.value = url;
      address.setAttribute('aria-label', labels()[1]);
      address.hidden = false;
      address.focus();
      address.select();
    }
  });
  for (const id of ['app-store', 'google-play']) {
    const link = document.getElementById(id);
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      selectedStore = link;
      message.textContent = labels()[0];
      copyLink.textContent = labels()[1];
      address.hidden = true;
      stores.after(help);
      help.hidden = false;
    });
  }

  const PIXEL_ID = 'DBVD6IBC77U7CBT6A5I0';
  if (!PIXEL_ID || location.hostname !== 'social.links.dragi.app') return;

  const CONSENT_KEY = 'dragi-social.tiktok-marketing';
  const COPY = {
    en: {
      title: 'Marketing cookies',
      description: 'Allow TikTok marketing cookies to measure ad visits and clicks on the store links.',
      privacy: 'Privacy policy', accept: 'Allow', reject: 'Decline'
    },
    uk: {
      title: 'Маркетингові cookie',
      description: 'Дозволь маркетингові cookie TikTok для вимірювання переходів із реклами й натискань на кнопки магазинів.',
      privacy: 'Політика конфіденційності', accept: 'Дозволити', reject: 'Відхилити'
    },
    de: {
      title: 'Marketing-Cookies',
      description: 'Erlaube Marketing-Cookies von TikTok, um Besuche über Anzeigen und Klicks auf die Store-Links zu messen.',
      privacy: 'Datenschutzerklärung', accept: 'Zulassen', reject: 'Ablehnen'
    },
    es: {
      title: 'Cookies de marketing',
      description: 'Permite las cookies de marketing de TikTok para medir las visitas desde anuncios y los clics en los enlaces a las tiendas.',
      privacy: 'Política de privacidad', accept: 'Permitir', reject: 'Rechazar'
    }
  };

  const panel = document.createElement('section');
  panel.id = 'marketing-consent';
  panel.className = 'marketing-consent';
  panel.hidden = true;
  panel.innerHTML = `
    <p class="marketing-consent-copy"><span></span> <a href="https://dragi.app/privacy-policy" target="_blank" rel="noopener noreferrer"></a></p>
    <div class="marketing-consent-actions"><button type="button"></button><button type="button"></button></div>`;
  document.querySelector('.site-footer').after(panel);
  const description = panel.querySelector('span');
  const privacy = panel.querySelector('a');
  const [reject, accept] = panel.querySelectorAll('button');

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'marketing-consent-settings';
  settings.setAttribute('aria-controls', panel.id);
  settings.setAttribute('aria-expanded', 'false');
  document.querySelector('.footer-legal').append(settings);

  let consent = null;
  let pixelStarted = false;
  let pixelFailed = false;

  function renderCopy() {
    const copy = COPY[document.documentElement.lang] || COPY.en;
    panel.setAttribute('aria-label', copy.title);
    settings.textContent = copy.title;
    description.textContent = copy.description;
    privacy.textContent = copy.privacy;
    reject.textContent = copy.reject;
    accept.textContent = copy.accept;
  }

  function startPixel() {
    // Queue the standard TikTok base-code calls while its SDK loads.
    window.TiktokAnalyticsObject = 'ttq';
    const ttq = window.ttq = window.ttq || [];
    ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent'];
    ttq.setAndDefer = (queue, method) => {
      queue[method] = (...args) => queue.push([method, ...args]);
    };
    ttq.methods.forEach(method => ttq.setAndDefer(ttq, method));
    ttq.instance = id => {
      const queue = ttq._i[id] || [];
      ttq.methods.forEach(method => ttq.setAndDefer(queue, method));
      return queue;
    };
    ttq.load = (id, options = {}) => {
      const sdkUrl = 'https://analytics.tiktok.com/i18n/pixel/events.js';
      (ttq._i ||= {})[id] = Object.assign([], { _u: sdkUrl });
      (ttq._t ||= {})[id] = Date.now();
      (ttq._o ||= {})[id] = options;
      const script = document.createElement('script');
      script.async = true;
      script.src = `${sdkUrl}?${new URLSearchParams({ sdkid: id, lib: 'ttq' })}`;
      script.addEventListener('error', () => { pixelFailed = true; }, { once: true });
      document.head.append(script);
    };
    ttq.load(PIXEL_ID);
    ttq.grantConsent();
    ttq.page();
    pixelStarted = true;
  }

  function applyConsent(choice) {
    if (choice === consent) return;
    consent = choice;
    if (pixelStarted) {
      if (choice === 'granted') window.ttq.grantConsent();
      else window.ttq.revokeConsent();
    } else if (choice === 'granted') {
      startPixel();
    }
  }

  function toggleSettings(open) {
    panel.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
  }

  function saveConsent(choice) {
    try { localStorage.setItem(CONSENT_KEY, choice); } catch { /* The choice still applies to this page. */ }
    applyConsent(choice);
    toggleSettings(false);
    settings.focus();
  }

  settings.addEventListener('click', () => {
    toggleSettings(panel.hidden);
    if (!panel.hidden) reject.focus();
  });
  reject.addEventListener('click', () => saveConsent('denied'));
  accept.addEventListener('click', () => saveConsent('granted'));
  document.getElementById('language')?.addEventListener('change', renderCopy);
  window.addEventListener('storage', event => {
    if (event.storageArea === localStorage && (event.key === CONSENT_KEY || event.key === null)) {
      applyConsent(event.newValue);
    }
  });

  renderCopy();
  let savedConsent = null;
  try { savedConsent = localStorage.getItem(CONSENT_KEY); } catch { /* The settings still work without storage. */ }
  applyConsent(savedConsent);

  for (const [id, name] of [['google-play', 'google_play'], ['app-store', 'app_store']]) {
    const link = document.getElementById(id);
    const handleClick = event => {
      if (event.defaultPrevented || consent !== 'granted' || pixelFailed) return;
      try { window.ttq.track('Download', { content_name: name, content_type: 'product' }); }
      catch { return; }
    };
    link.addEventListener('click', handleClick);
    link.addEventListener('auxclick', event => {
      if (event.button === 1) handleClick(event);
    });
  }
})();
