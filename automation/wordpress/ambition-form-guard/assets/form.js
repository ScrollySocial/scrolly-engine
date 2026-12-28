/* Ambition Form Guard: gets a Turnstile token when someone starts using a contact form, and holds the submit until it is ready. */
(function () {
  'use strict';
  var cfg = window.agfgConfig || {};
  var FORM = 'form.jetpack-contact-form__form';
  var API = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  var WAIT_MS = 20000;
  var states = new WeakMap();
  var apiPromise = null;

  function loadApi() {
    if (window.turnstile) return Promise.resolve();
    if (!apiPromise) {
      apiPromise = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = API;
        s.onload = resolve;
        s.onerror = function () { apiPromise = null; s.remove(); reject(new Error('blocked')); };
        document.head.appendChild(s);
      });
    }
    return apiPromise;
  }

  function stateOf(form) {
    var st = states.get(form);
    if (!st) {
      st = { token: '', widget: null, starting: false, waiting: false, timer: 0, passedAt: 0, box: form.querySelector('.agfg-turnstile'), status: form.querySelector('.agfg-status') };
      states.set(form, st);
    }
    return st;
  }

  function say(st, text, isError) {
    if (!st.status) return;
    st.status.className = 'agfg-status' + (isError ? ' contact-form__error show-errors' : '');
    st.status.textContent = text;
  }

  function stopWaiting(st) {
    st.waiting = false;
    clearTimeout(st.timer);
  }

  function giveUp(st) {
    if (!st.waiting) return;
    stopWaiting(st);
    say(st, 'The security check could not finish, so your message was not sent. Please try again, or email us at ' + cfg.email + '.', true);
  }

  // Safe to call often: starts the check once, or asks for a fresh token when the last one was used or expired.
  function prepare(form) {
    var st = stateOf(form);
    if (!st.box || st.token || st.starting) return;
    st.starting = true;
    loadApi().then(function () {
      if (st.widget !== null) {
        window.turnstile.reset(st.widget);
        return;
      }
      st.widget = window.turnstile.render(st.box, {
        sitekey: cfg.siteKey,
        action: cfg.action,
        appearance: 'interaction-only',
        size: 'flexible',
        theme: 'light',
        'refresh-expired': 'manual',
        callback: function (token) {
          st.token = token;
          st.starting = false;
          if (st.waiting) {
            stopWaiting(st);
            say(st, '');
            form.requestSubmit();
          }
        },
        'expired-callback': function () { st.token = ''; st.starting = false; },
        'timeout-callback': function () { st.token = ''; st.starting = false; giveUp(st); },
        'before-interactive-callback': function () {
          clearTimeout(st.timer); // They need time to answer it: no countdown.
          if (st.waiting) say(st, 'Please complete the security check above the Send button.');
        },
        'error-callback': function () { st.token = ''; st.starting = false; giveUp(st); return true; }
      });
    }).catch(function () { st.starting = false; giveUp(st); });
  }

  function onSubmit(event) {
    var form = event.target;
    if (!form.matches || !form.matches(FORM)) return;
    var st = stateOf(form);
    function hold() { event.preventDefault(); event.stopImmediatePropagation(); }

    if (Date.now() - st.passedAt < 1000) return hold(); // Double click: the first one is already on its way.
    if (st.waiting) return hold();
    say(st, '');
    if (cfg.siteKey && st.box && !st.token) {
      hold();
      st.waiting = true;
      say(st, 'Checking security, one moment…');
      st.timer = setTimeout(function () { st.starting = false; giveUp(st); }, WAIT_MS);
      prepare(form);
      return;
    }
    st.passedAt = Date.now();
    if (st.token) {
      // A token works once. Jetpack has read it by the time this runs; the next send gets a new one.
      setTimeout(function () { st.token = ''; }, 0);
    }
  }

  // Jetpack removes its error after 5 seconds, too fast for many people to read. Keep the text once it goes.
  function keepErrors(form) {
    var theirs = form.querySelector('[data-wp-text="context.submissionError"]');
    if (!theirs) return;
    var last = '';
    new MutationObserver(function () {
      var now = theirs.textContent.trim();
      var st = stateOf(form);
      if (now) last = now;
      else if (last) {
        if (!st.waiting && Date.now() - st.passedAt > 4000) say(st, last, true);
        last = '';
      }
    }).observe(theirs, { childList: true, characterData: true, subtree: true });
  }

  document.addEventListener('submit', onSubmit, true);
  document.addEventListener('focusin', function (event) {
    var form = event.target.closest ? event.target.closest(FORM) : null;
    if (form && cfg.siteKey) prepare(form);
  });
  document.querySelectorAll(FORM).forEach(keepErrors);
})();
