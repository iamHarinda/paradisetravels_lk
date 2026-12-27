// Basic consent mode: no analytics loader or app event is released before acceptance.
export interface AnalyticsConfig {
  ga4: string;
  clarity: string;
  ahrefs: string;
}
type VendorCall = (...args: unknown[]) => void;
type ConsentWindow = Window &
  typeof globalThis & {
    dataLayer?: IArguments[];
    gtag?: VendorCall;
    clarity?: VendorCall & { q?: IArguments[] };
    ptConsent?: (value: string) => void;
    ptConsentOpen?: () => void;
  };

export function installConsent(config: AnalyticsConfig, win: ConsentWindow = window) {
  if (win.ptConsent) return;
  const key = 'pt-consent';
  const root = win.document.documentElement;
  const valid = (value: string | null) => (value === 'granted' || value === 'denied' ? value : 'unset');
  let decision = 'unset';
  try {
    decision = valid(win.localStorage.getItem(key));
  } catch {
    /* default to no tracking */
  }
  let started = false;
  let ready = win.document.readyState === 'complete';
  let timer: number | undefined;
  win.dataLayer = [];
  win.gtag = function () {
    // gtag consumes Arguments objects, not a rest-parameter array.
    // eslint-disable-next-line prefer-rest-params
    win.dataLayer!.push(arguments);
  };
  const denied = {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  };
  win.gtag('consent', 'default', denied);
  const setState = () => {
    root.dataset.consent = decision;
    root.dataset.analyticsConsent = decision;
  };
  setState();
  const add = (src: string, attrs: Record<string, string> = {}) => {
    const script = win.document.createElement('script');
    script.async = true;
    script.src = src;
    script.dataset.analytics = '';
    for (const [name, value] of Object.entries(attrs)) script.setAttribute(name, value);
    win.document.head.append(script);
  };
  const clearCookies = () => {
    const host = win.location.hostname;
    const domains = ['', host, `.${host}`];
    if (host.endsWith('.paradisetravels.lk')) domains.push('paradisetravels.lk', '.paradisetravels.lk');
    const parts = win.location.pathname.split('/').filter(Boolean);
    const paths = new Set(['/']);
    for (let i = 1; i <= parts.length; i++) {
      const path = '/' + parts.slice(0, i).join('/');
      paths.add(path);
      paths.add(path + '/');
    }
    for (const item of win.document.cookie.split(';')) {
      const name = item.split('=')[0]!.trim();
      if (!/^(_ga(?:_|$)|_gid$|_gat(?:_|$)|_clck$|_clsk$)/.test(name)) continue;
      for (const domain of domains)
        for (const path of paths)
          win.document.cookie = `${name}=; Max-Age=0; Path=${path}${domain ? `; Domain=${domain}` : ''}; SameSite=Lax`;
    }
  };
  const start = () => {
    timer = undefined;
    if (decision !== 'granted' || started || !ready) return;
    started = true;
    (win as unknown as Record<string, unknown>)[`ga-disable-${config.ga4}`] = false;
    win.gtag!('consent', 'update', { ...denied, analytics_storage: 'granted' });
    win.gtag!('js', new Date());
    win.gtag!('config', config.ga4);
    win.clarity = function () {
      // Match the vendor's documented queue contract.
      // eslint-disable-next-line prefer-rest-params
      (win.clarity!.q ??= []).push(arguments);
    };
    win.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    add(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.ga4)}`);
    add(`https://www.clarity.ms/tag/${encodeURIComponent(config.clarity)}`);
    add('https://analytics.ahrefs.com/analytics.js', { 'data-key': config.ahrefs });
  };
  const schedule = () => {
    if (decision === 'granted' && ready && !started && timer === undefined) timer = win.setTimeout(start, 1500);
  };
  const choose = (value: string, persist: boolean) => {
    if (value !== 'granted' && value !== 'denied') return;
    decision = value;
    setState();
    if (persist)
      try {
        win.localStorage.setItem(key, value);
      } catch {
        /* applies for this page only */
      }
    if (value === 'granted') {
      schedule();
      return;
    }
    if (timer !== undefined) {
      win.clearTimeout(timer);
      timer = undefined;
    }
    (win as unknown as Record<string, unknown>)[`ga-disable-${config.ga4}`] = true;
    win.gtag!('consent', 'update', denied);
    win.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
    clearCookies();
    // Reload unloads already-running third-party scripts, including cookieless Ahrefs.
    // Saved denial prevents any of them loading on the next page.
    if (started) {
      win.document.querySelectorAll('script[data-analytics]').forEach((script) => script.remove());
      win.location.reload();
    }
  };
  win.ptConsent = (value) => choose(value, true);
  win.ptConsentOpen = () => {
    root.dataset.consent = 'unset';
  };
  win.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return;
    const value = valid(event.newValue);
    if (value === 'granted') choose(value, false);
    else {
      choose('denied', false);
      if (value === 'unset') {
        decision = 'unset';
        setState();
      }
    }
  });
  if (decision !== 'granted') clearCookies();
  win.addEventListener(
    'load',
    () => {
      ready = true;
      schedule();
    },
    { once: true },
  );
  schedule();
}
