// Progressive enhancement for lead forms ([data-form]). Without JS the forms post normally and the server
// redirects to /thank-you; with JS we submit via fetch, show inline errors and keep the page.

const ko = document.documentElement.lang === 'ko';

// Remember the landing page + UTM parameters for the session (docs/10 §7 reporting).
const TRACK = ['utm_source', 'utm_medium', 'utm_campaign'] as const;
function tracking() {
  let stored: Record<string, string> = {};
  try {
    stored = JSON.parse(sessionStorage.getItem('pt-tracking') ?? '{}');
  } catch {
    /* storage unavailable */
  }
  const params = new URLSearchParams(location.search);
  if (!stored.landing) stored.landing = location.pathname;
  for (const k of TRACK) if (params.get(k)) stored[k] = params.get(k)!;
  try {
    sessionStorage.setItem('pt-tracking', JSON.stringify(stored));
  } catch {
    /* ignore */
  }
  return stored;
}

let turnstileLoading = false;
function loadTurnstile() {
  if (turnstileLoading || !document.querySelector('.cf-turnstile')) return;
  turnstileLoading = true;
  const s = document.createElement('script');
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
  s.async = true;
  document.head.append(s);
}

export function enhanceForm(form: HTMLFormElement) {
  const t = tracking();
  const set = (name: string, value?: string) => {
    const input = form.elements.namedItem(name) as HTMLInputElement | null;
    if (input && value) input.value = value;
  };
  set('page', `${location.pathname} (landing: ${t.landing})`);
  for (const k of TRACK) set(k, t[k]);

  // Load Turnstile only once the visitor starts using a form (facade — no third-party script on page load).
  form.addEventListener('focusin', loadTurnstile, { once: true });

  const message = form.querySelector<HTMLElement>('[data-form-message]');
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]');

  const baseDescriptions = new Map(
    [...form.querySelectorAll<HTMLElement>('[name]')].map((field) => [field, field.getAttribute('aria-describedby')]),
  );
  let sending = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;
    sending = true;
    form.setAttribute('aria-busy', 'true');
    for (const [field, description] of baseDescriptions) {
      if (description) field.setAttribute('aria-describedby', description);
      else field.removeAttribute('aria-describedby');
    }
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    form.querySelectorAll('.field-error').forEach((el) => el.remove());
    if (message) message.textContent = '';
    if (submit) {
      submit.disabled = true;
      submit.dataset.label = submit.textContent ?? '';
      submit.textContent = ko ? '보내는 중…' : 'Sending…';
    }
    let confirmed = false;
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      const data = (await res.json()) as {
        ok: boolean;
        redirect?: string;
        message?: string;
        fieldErrors?: Record<string, string>;
      };
      if (res.ok && data.ok && data.redirect) {
        const destination = new URL(data.redirect, location.origin);
        if (destination.origin !== location.origin || !/^\/(ko\/)?thank-you$/.test(destination.pathname))
          throw new Error('Invalid response destination');
        confirmed = true;
        location.assign(destination.href);
        return;
      }
      if (message)
        message.textContent =
          data.message ?? (ko ? '오류가 발생했습니다. 다시 시도해 주세요.' : 'Something went wrong. Please try again.');
      let first: HTMLElement | null = null;
      for (const [name, err] of Object.entries(data.fieldErrors ?? {})) {
        const field =
          form.querySelector<HTMLElement>(`[name="${CSS.escape(name)}"]`) ??
          form.querySelector<HTMLElement>(`[name="${CSS.escape(name + '[]')}"]`);
        if (!field) continue;
        field.setAttribute('aria-invalid', 'true');
        const p = document.createElement('p');
        p.className = 'field-error';
        p.id = `${field.id || name}-error`;
        p.textContent = err;
        field.setAttribute('aria-describedby', [baseDescriptions.get(field), p.id].filter(Boolean).join(' '));
        (field.closest('div') ?? field).append(p);
        first ??= field;
      }
      if (first) form.dispatchEvent(new CustomEvent('pt:form-error', { detail: { field: first } }));
      first?.focus();
    } catch {
      if (message)
        message.textContent = ko
          ? '네트워크 오류입니다. 연결을 확인하시거나 왓츠앱/카카오톡으로 연락해 주세요.'
          : 'Network error — please check your connection, or message us on WhatsApp.';
    } finally {
      if (!confirmed) (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset();
      sending = false;
      form.removeAttribute('aria-busy');
      if (submit) {
        submit.disabled = false;
        submit.textContent = submit.dataset.label ?? 'Send';
      }
    }
  });
}

document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach(enhanceForm);
