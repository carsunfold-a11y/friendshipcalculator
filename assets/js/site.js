(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const menu = document.getElementById('menu');
  const nav = document.getElementById('main-nav');
  function setOpen(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.querySelector('path').setAttribute('d', open ? 'M5 5L19 19M19 5L5 19' : 'M3 5H21M3 12H21M3 19H21');
  }
  menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      menu.focus();
    }
  });
  nav.addEventListener('focusout', e => {
    if (e.relatedTarget && !nav.contains(e.relatedTarget)) setOpen(false);
  });
  document.getElementById('year').textContent = new Date().getFullYear();

  matchMedia('(max-width: 970px)').addEventListener?.('change', () => setOpen(false));
  // Only a deliberate share action passes a message to another app.
  const dialog = byId('share-dialog'), preview = byId('preview'), feedback = byId('feedback');
  const url = dialog.dataset.gameUrl;
  function share(pair) {
    const text = pair
      ? pair.names.join(' & ') + ' scored ' + pair.score + '% on the Friendship Calculator! Our duo nickname is “' + pair.title + '”.\n' + pair.question + '\nTry yours at ' + url
      : (dialog.dataset.invitation || 'What’s our friendship score? Try our names and send me the result!') + '\n' + url;
    preview.value = text;
    feedback.textContent = '';
    byId('shareTitle').textContent = pair ? 'Share your result' : 'Share with friends';
    byId('native').hidden = !navigator.share;
    dialog.showModal();
  }
  byId('invite').onclick = () => share(null);
  dialog.addEventListener('show-score', event => share(event.detail));
  byId('close').onclick = () => dialog.close();
  dialog.onclose = () => {
    preview.value = '';
  };
  // Keep the message out of link URLs collected by outbound click analytics.
  byId('wa').onclick = () => {
    window.open('https://wa.me/?text=' + encodeURIComponent(preview.value), '_blank', 'noopener,noreferrer');
  };
  byId('copyMessage').onclick = async () => {
    try {
      await navigator.clipboard.writeText(preview.value);
      feedback.textContent = 'Message copied!';
    } catch {
      preview.focus();
      preview.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      feedback.textContent = copied ? 'Message copied!' : 'Select and copy the message above.';
    }
  };
  byId('native').onclick = async () => {
    try { await navigator.share({text:preview.value}); }
    catch (e) { if (e.name !== 'AbortError') feedback.textContent = 'Try copying the message instead.'; }
  };
})();
