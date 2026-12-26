(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const form = byId('calculator'), result = byId('result');
  const fields = [byId('first'), byId('second')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current;
  const duos = [
    ['Plot Twisters', 'Nobody saw this friendship coming. That’s the best part.'],
    ['Chai & Chaos', 'A quick tea break somehow turns into a two-hour conversation.'],
    ['Opposite Magnets', 'One makes a plan. The other changes it. Somehow you both have fun.'],
    ['Meme Merchants', 'Half your conversations start with “This is so you.”'],
    ['Snack Bandits', 'One orders fries. Both of you finish them.'],
    ['Inside Joke Club', 'One look across the room and you’re both trying not to laugh.'],
    ['Partners in Crime', 'One of you says “I have an idea” and the other is already putting on shoes.'],
    ['Midnight Hotline', 'A five-minute call turns into watching the sun come up.'],
    ['Soul Siblings', 'You can go weeks without talking and pick up halfway through a joke.'],
    ['Telepathic Twins', 'You send each other the same reel at exactly the same time.'],
    ['Legendary Duo', 'A perfect score! Every story you tell starts with “Remember when…”']
  ];
  const prompts = [
    "What did you think of me the first time we met?",
    "Where would we go for chai if we had an hour to spare?",
    "What’s one thing we’ll never agree on?",
    "Which reel have we sent each other at least twice?",
    "What would you order for me without asking?",
    "Which single word would make us both laugh in a quiet room?",
    "Which of our last-minute plans worked out best?",
    "What’s the longest call we’ve ever had?",
    "What habit have you picked up from me?",
    "What am I about to send you right now?",
    "Which day of our friendship would you live all over again?"
];
  // Stable, order-independent, non-scientific score for a pair of names.
  function calculate(names) {
    const key = JSON.stringify(names.map(s => s.toLowerCase().normalize('NFC')).sort());
    let n = 7;
    for (const ch of key) n = (Math.imul(n, 31) + ch.codePointAt(0)) >>> 0;
    n ^= n >>> 16;
    const score = (n >>> 0) % 101;
    const [title, message] = duos[Math.floor(score / 10)];
    return {names, score, title, message, question:prompts[Math.floor(score / 10)]};
  }
  function cleanName(text) {
    return text.replace(/[\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069]/g,'').trim().replace(/\s+/gu, ' ').normalize('NFC');
  }
  function clearError(field) {
    field.removeAttribute('aria-invalid');
    byId(field.id + 'Error').textContent = '';
  }
  fields.forEach(field => field.addEventListener('input', () => clearError(field)));
  fields[0].addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing && !fields[1].value.trim()) {
      e.preventDefault();
      fields[1].focus();
    }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const names = fields.map(input => cleanName(input.value));
    fields.forEach((input, i) => {
      clearError(input);
      if (!/\p{L}/u.test(names[i])) {
        input.setAttribute('aria-invalid', 'true');
        byId(input.id + 'Error').textContent = names[i] ? 'Include at least one letter.' : (i ? 'Enter your friend’s name.' : 'Enter your name.');
      }
    });
    const invalid = fields.find(field => field.hasAttribute('aria-invalid'));
    if (invalid) return invalid.focus();
    current = calculate(names);
    byId('hero-lead').textContent = 'Your friendship score and a question for you both.';
    const labels = names.map(name => {
      const label = document.createElement('bdi');
      label.textContent = name;
      return label;
    });
    byId('pair').replaceChildren(labels[0], ' & ', labels[1]);
    byId('duo').textContent = current.title;
    byId('message').textContent = current.message;
    byId('promptText').textContent = current.question;
    document.querySelectorAll('.bands tbody tr').forEach((tr,i) => tr.classList.toggle('active',i === Math.floor(current.score/10)));
    byId('score').textContent = current.score + '%';
    form.hidden = true;
    result.hidden = false;
    byId('pair').focus({preventScroll:true});
    if (result.getBoundingClientRect().bottom > innerHeight || result.getBoundingClientRect().top < 0)
      result.scrollIntoView({block:'center'});
    if (!reduced.matches) celebrate();
  });
  function celebrate() {
    const colors = ['#ff91bc', '#ffda48', '#997cff', '#68dec6'];
    for (let i=0; i<24; i++) {
      const dot = document.createElement('i');
      dot.className = 'confetti';
      dot.setAttribute('aria-hidden', 'true');
      const angle = Math.PI * 2 * i / 24;
      dot.style.setProperty('--color', colors[i%4]);
      dot.style.setProperty('--x', Math.sin(angle) * (165 + Math.random()*160) + 'px');
      dot.style.setProperty('--y', Math.cos(angle) * (150 + Math.random()*130) + 'px');
      result.appendChild(dot);
      setTimeout(() => dot.remove(), 1200);
    }
  }
  function showForm(reset) {
    if (reset) {
      form.reset();
      if (customPair && current && customPair.every((n,i)=>current.names[i]===n)) resetSheet();
    }
    byId('hero-lead').textContent = 'Enter two names to see your friendship percentage.';
    document.querySelectorAll('.bands tbody tr').forEach(tr=>tr.classList.remove('active'));
    result.hidden = true;
    form.hidden = false;
    current = null;
    byId('pair').replaceChildren();
    byId('cardError').textContent = '';
    result.querySelectorAll('.confetti').forEach(el => el.remove());
    fields[0].focus();
    if (!reset) fields[0].select();
  }
  byId('reset').onclick = () => showForm(true);
  byId('edit').onclick = () => showForm(false);
  // The spelling example always uses the same rule as the main calculator.
  const sampleButtons = document.querySelectorAll('.toggle button');
  sampleButtons.forEach(button => button.addEventListener('click', () => {
    sampleButtons.forEach(b => b.setAttribute('aria-pressed',String(b === button)));
    const sample = calculate([button.textContent,'Zoya']);
    byId('sampleNames').textContent = sample.names.join(' & ');
    byId('sampleScore').textContent = sample.score + '%';
    byId('sampleDuo').textContent = sample.title;
    byId('sampleLine').textContent = sample.message;
  }));

  // Independent paper game. Match each written letter at most once.
  const paperForm = byId('paper-form');
  const paperFields = [byId('paperFirst'),byId('paperSecond')];
  const letterSplitter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, {granularity:'grapheme'}) : null;
  function letters(name) {
    const text = name.normalize('NFC');
    const parts = letterSplitter
      ? Array.from(letterSplitter.segment(text), group => group.segment)
      : text.match(/\p{L}\p{M}*/gu) || [];
    return parts.filter(s => /\p{L}/u.test(s));
  }
  function renderPaper(names) {
    const words = names.map(letters);
    const keys = words.map(word => word.map(s => s.toLowerCase().normalize('NFC')));
    const matched = words.map(() => new Set());
    keys[0].forEach((letter,i) => {
      const index = keys[1].findIndex((l,j) => letter === l && !matched[1].has(j));
      if (index !== -1) {
        matched[0].add(i);
        matched[1].add(index);
      }
    });
    [byId('wordA'),byId('wordB')].forEach((row,i) => {
      row.replaceChildren();
      row.dir = 'auto';
      words[i].forEach((letter,j) => {
        const el = document.createElement('span');
        el.textContent = /^[A-Za-z]$/.test(letter) ? letter.toUpperCase() : letter;
        if (matched[i].has(j)) el.className = 'circled';
        row.appendChild(el);
      });
    });
    const count = matched[0].size * 2;
    const total = words[0].length + words[1].length;
    byId('paperDescription').textContent = names.join(' and ') + '. ' + count + ' of ' + total + ' letters circled.';
    byId('math').textContent = count + ' ÷ ' + total + ' × 100 ' + ((count*100) % total ? '≈ ' : '= ');
    byId('percent').textContent = Math.round(count * 100 / total) + '%';
    const contrast=byId('scoreContrast');
    contrast.hidden=!customPair;
    contrast.textContent=customPair ? 'Name score '+calculate(names).score+'% · Letter Match' : '';
  }
  function paperMode(editing) {
    byId('worksheet').hidden = editing;
    byId('paper-actions').hidden = editing;
    paperForm.hidden = !editing;
    byId('paperError').textContent = '';
    paperFields.forEach(el=>el.removeAttribute('aria-invalid'));
  }
  let customPair = null;
  byId('editPaper').onclick = () => {
    paperMode(true);
    const inputs = customPair || (current && current.names) || ['', ''];
    paperFields.forEach((el,i) => el.value = inputs[i]);
    paperFields[0].focus();
    paperFields[0].select();
  };
  byId('cancel').onclick = () => {
    paperForm.reset();
    paperMode(false);
    byId('editPaper').focus();
  };
  function resetSheet() {
    paperMode(false);
    customPair = null;
    paperForm.reset();
    renderPaper(['Tara','Arya']);
    byId('editPaper').textContent = 'Try your names';
    byId('paperReset').hidden=true;
  }
  byId('paperReset').onclick = () => {
    resetSheet();
    byId('editPaper').focus();
  };
  paperForm.addEventListener('submit', e => {
    e.preventDefault();
    const names = paperFields.map(el => cleanName(el.value));
    const bad = names.findIndex(n => !letters(n).length);
    paperFields.forEach(el => el.removeAttribute('aria-invalid'));
    if (bad !== -1) {
      byId('paperError').textContent = 'Include at least one letter in each name.';
      paperFields[bad].setAttribute('aria-invalid','true');
      paperFields[bad].focus();
      return;
    }
    compareSheet(names);
  });
  byId('comparePaper').onclick=()=>compareSheet(current.names);
  function compareSheet(names) {
    customPair = names;
    renderPaper(names);
    paperMode(false);
    byId('editPaper').textContent = 'Edit names';
    byId('paperReset').hidden=false;
    byId('worksheet').focus({preventScroll:true});
    const bounds = byId('worksheet').getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > innerHeight)
      byId('worksheet').scrollIntoView({block:'center'});
  }

  byId('shareResult').onclick = () => {
    byId('share-dialog').dispatchEvent(new CustomEvent('show-score', { detail: current }));
  };

  // Reuse the inline illustrations in a high-resolution, offline PNG.
  async function mascot(selector) {
    const svg = document.querySelector(selector).cloneNode(true);
    svg.setAttribute('width',640);
    svg.setAttribute('height',646);
    const image = new Image();
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    await image.decode();
    return image;
  }
  async function saveCard(pair) {
    const [star, heart] = await Promise.all([mascot('.star'), mascot('.heart'), document.fonts.ready]);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const c = canvas.getContext('2d'), ink = '#211c29', purple = '#7041ea';
    c.fillStyle = '#fffbf0';
    c.fillRect(0,0,1080,1350);
    c.fillStyle = '#ded8cc';
    for (let x=20;x<1080;x+=40) for (let y=15;y<1350;y+=40) {
      c.beginPath(); c.arc(x,y,2.4,0,Math.PI*2); c.fill();
    }
    function box(x,y,w,h,r,color) {
      c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=color; c.fill();
      c.lineWidth=7; c.strokeStyle=ink; c.stroke();
    }
    function line(text,y,size,color=ink,width=850) {
      c.fillStyle=color;
      c.textAlign='center'; c.textBaseline='middle';
      c.font = '700 ' + size + 'px DM, sans-serif';
      const fit = Math.min(size, size*width/Math.max(1,c.measureText(text).width));
      c.font = '700 ' + fit + 'px DM, sans-serif';
      c.fillText(text,540,y,width);
    }
    box(68,70,962,1216,58,ink);
    box(56,56,962,1216,58,'#ffffff');
    line('FRIENDSHIP SCORE',157,44,purple);
    line(pair.names[0],282,86);
    line('&',366,50,purple);
    line(pair.names[1],450,86);
    line(pair.score+'%',644,224,purple);
    box(190,769,700,109,26,'#ffdc51');
    line(pair.title,825,59,ink,650);
    line(pair.question,945,35,ink,851);
    c.drawImage(star,247,969,230,232);
    c.drawImage(heart,603,969,230,232);
    line('friendshipcalculator.in',1221,34);
    const a = document.createElement('a');
    a.download='friendship-score.png';
    a.href=canvas.toDataURL('image/png');
    document.body.append(a); a.click(); a.remove();
  }
  byId('save').onclick = async function() {
    this.disabled = true;
    byId('cardError').textContent = '';
    try { await saveCard(current); }
    catch { byId('cardError').textContent = 'Couldn’t save the image here. Try Share result.'; }
    finally { this.disabled = false; }
  };
})();
