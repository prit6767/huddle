// Runs before React hydration. Only the event name leaves the browser.
export const earlyVisibility = String.raw`(() => {
  if (location.origin !== 'https://huddle-hq.com' ||
      /^\/(admin|demo|quote-demo)([/.]|$)/i.test(location.pathname) ||
      document.visibilityState !== 'visible' || document.prerendering ||
      navigator.webdriver || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  window.huddleVisible = fetch('/api/analytics/tool-use', {
    method:'POST', credentials:'same-origin', keepalive:true,
    headers:{'X-Huddle-Event':'entry_visible'}
  }).then(response => response.ok, () => false);
})();`;
