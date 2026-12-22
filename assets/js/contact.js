(() => {
  const email = document.getElementById('address');
  const write = document.getElementById('write');
  const copy = document.getElementById('copy');
  const status = document.getElementById('status');
  const topic = document.getElementById('topic');
  const hint = document.getElementById('hint');
  const suggestions = {
    question:hint.textContent,
    idea:'Tell us your idea and how you’d use it with a friend. For a nickname suggestion, include a short example of the kind of duo it fits.',
    bug:'Mention the game, your browser and device, what you tapped and what happened. Try to recreate the issue with invented names.',
    privacy:'Tell us what you’d like us to review. For a previous email, include the subject or approximate date. Leave out ID documents.'
  };
  const initial = new URLSearchParams(location.search).get('topic');
  if (Object.prototype.hasOwnProperty.call(suggestions,initial)) topic.value=initial;
  function update() {
    hint.textContent=suggestions[topic.value];
    const subject='FriendshipCalculator.in — '+topic.options[topic.selectedIndex].textContent;
    write.href='mailto:'+email.textContent+'?subject='+encodeURIComponent(subject);
  }
  topic.addEventListener('change',update);
  update();
  document.getElementById('topic-box').hidden=false;
  copy.hidden=false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email.textContent);
      status.textContent='Email address copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      let ok=false;
      try { ok=document.execCommand('copy'); } catch {}
      status.textContent=ok ? 'Email address copied.' : 'Select and copy the address above.';
    }
  });
})();
