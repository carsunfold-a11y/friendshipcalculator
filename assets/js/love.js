(() => {
  'use strict';
  const id = key => document.getElementById(key);
  const form = id('love-form'), result = id('love-result');
  const fields = [id('person-1'), id('person-2')];
  const sample = form.querySelector('.sample-love');
  const fill = result.querySelector('.love-meter div');
  const questions = [
    'If we could take a train anywhere tomorrow, where would we get off?',
    'What would you order for me at a café if I left my phone at home?',
    'Which song would you put on a playlist with our names on it?',
    'If we ran a tiny shop together, what would we sell?',
    'Which of us would get lost on the way to a surprise date?',
    'If we had ₹200 and an hour together, what would we do?',
    'Which photo of us deserves a place on the fridge?',
    'What would we cook together without looking up a recipe?'
  ];
  let current;

  // One base letter plus its marks makes a matching unit in either name.
  const letters = text => text.toLowerCase().normalize('NFC').match(/\p{L}\p{M}*/gu) || [];
  const value = letter => /^[a-z]/.test(letter) ? letter.charCodeAt(0) - 96 : letter.codePointAt(0) % 26 + 1;
  const sum = list => list.reduce((n, letter) => n + value(letter), 0);

  function nickname(names) {
    const segments = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null;
    const [a, b] = names.map(name => {
      const clean = name.replace(/[^\p{L}\p{M}]/gu, '');
      if (!segments) return clean.match(/\p{L}\p{M}*/gu);
      return Array.from(segments.segment(clean), item => item.segment);
    });
    const first = a.slice(0, Math.max(1, Math.floor(a.length / 2))).join('');
    const last = b.slice(-Math.max(1, Math.floor(b.length / 2))).join('');
    return first.slice(0, 1).toUpperCase() + first.slice(1).toLowerCase() + last.toLowerCase();
  }

  function calculate(names) {
    const groups = names.map(letters);
    const remaining = groups[1].slice();
    const paired = [];
    for (const letter of groups[0]) {
      const index = remaining.indexOf(letter);
      if (index === -1) continue;
      remaining.splice(index, 1);
      paired.push(letter);
    }
    const totals = groups.map(sum);
    const bonus = paired.length * 5;
    const total = totals[0] + totals[1] + bonus;
    const score = total % 101;
    return {names, groups, paired, totals, bonus, total, score, blend:nickname(names), question:questions[score % questions.length]};
  }

  function explain(game) {
    const box = id('maths');
    function line(text) {
      const p = document.createElement('p');
      p.textContent = text;
      box.append(p);
    }
    box.replaceChildren();
    game.groups.forEach((letters, i) => {
      line(game.names[i] + ' → ' + letters.map(value).join(' + ') + ' = ' + game.totals[i]);
    });
    const pairs = game.paired.length;
    line(pairs ? game.paired.join(', ').toUpperCase() + ' → ' + pairs + ' × 5 = ' + game.bonus + ' bonus points' : 'No paired letters. The bonus is zero.');
    line(game.totals.join(' + ') + ' + ' + game.bonus + ' = ' + game.total);
    if (game.total > 100) line(game.total + ' − (' + Math.floor(game.total / 101) + ' × 101) = ' + game.score);
  }

  function show(game) {
    current = game;
    ['a', 'b'].forEach((side, i) => {
      id('name-' + side).textContent = game.names[i];
      id('choice-' + side).textContent = form.elements.namedItem('choice-' + (i + 1)).value;
    });
    id('love-score').textContent = game.score + '%';
    id('blend').textContent = game.blend;
    id('date-idea').textContent = game.question;
    id('breakdown').open = false;
    explain(game);
    form.hidden = true;
    result.hidden = false;
    id('score-heading').focus({preventScroll:true});
    id('love-game').scrollIntoView({block:'nearest'});
    fill.style.width = game.score + '%';
  }

  function mark(field, i, message) {
    id('hint-' + (i + 1)).textContent = message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }
  fields.forEach((field, i) => field.addEventListener('input', () => mark(field, i, '')));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const names = fields.map(field => field.value.trim().normalize('NFC').replace(/\s+/g, ' '));
    names.forEach((name, i) => {
      const valid = /^\p{L}[\p{L}\p{M} .’'\u200c\u200d-]*$/u.test(name);
      mark(fields[i], i, !name ? 'Enter a name or nickname.' :
        !valid ? 'Start with a letter. Leave out numbers and emoji.' :
        letters(name).length > 28 ? 'Use a shorter name, up to 28 letters.' : '');
    });
    const invalid = fields.find(field => field.hasAttribute('aria-invalid'));
    if (invalid) return invalid.focus();
    show(calculate(names));
  });
  sample.onclick = () => {
    fields[0].value = 'Aarav';
    fields[1].value = 'Mira';
    form.requestSubmit();
  };

  const defaultNote = id('save-note').textContent;
  function edit(reset) {
    if (reset) form.reset();
    current = null;
    result.hidden = true;
    form.hidden = false;
    fill.style.width = '0%';
    id('save-note').textContent = defaultNote;
    for (const key of ['name-a','name-b','choice-a','choice-b','blend','maths','love-score','date-idea']) id(key).replaceChildren();
    fields[0].focus({preventScroll:true});
    id('love-game').scrollIntoView({block:'nearest'});
  }
  id('edit-love').onclick = () => edit(false);
  id('clear-love').onclick = () => edit(true);
  id('swap-love').onclick = () => {
    const [first, second] = fields;
    [first.value, second.value] = [second.value, first.value];
    const a = form.elements.namedItem('choice-1');
    const b = form.elements.namedItem('choice-2');
    [a.value, b.value] = [b.value, a.value];
    show(calculate([current.names[1], current.names[0]]));
  };
  id('share-love').onclick = () => {
    const dialog = id('share-dialog');
    id('preview').value = 'We got ' + current.score + '% on the Love Calculator!\n' + current.question + '\n' + dialog.dataset.gameUrl;
    id('shareTitle').textContent = 'Share your love score';
    id('feedback').textContent = '';
    id('native').hidden = !navigator.share;
    dialog.showModal();
  };

  // Render the keepsake entirely on the device, without remote images or names in URLs.
  function makeCard(game) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    const ink = '#211c29', gold = '#ffdc51', pink = '#ff91bc', violet = '#6940d7';
    ctx.lineWidth = 7;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    function paint(color, outline = true) {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.fill();
      if (outline) ctx.stroke();
    }
    function rect(x,y,w,h,r,color) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x,y,w,h,r);
      else ctx.rect(x,y,w,h);
      paint(color);
    }
    function text(label,y,size,color=ink,width=840) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      ctx.font = 'bold ' + size + 'px DM, sans-serif';
      const fit = Math.min(1, width / ctx.measureText(label).width);
      ctx.font = 'bold ' + Math.floor(size * fit) + 'px DM, sans-serif';
      ctx.fillText(label,540,y,width);
    }
    function heart(x,y,angle,color) {
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0,62);
      ctx.bezierCurveTo(-143,-26,-36,-99,0,-38);
      ctx.bezierCurveTo(36,-99,143,-26,0,62);
      paint(color);
      ctx.beginPath();
      ctx.moveTo(-19,-20);ctx.lineTo(-19,-12);
      ctx.moveTo(19,-20);ctx.lineTo(19,-12);
      ctx.moveTo(-15,2);ctx.quadraticCurveTo(0,25,15,2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#eee7ff';
    ctx.fillRect(0,0,1080,1080);
    for (let x=0;x<1080;x+=36) for (let y=0;y<1080;y+=36) {
      ctx.beginPath();ctx.arc(x,y,2.6,0,Math.PI*2);paint('#baaae9',false);
    }
    rect(77,98,942,931,52,ink);
    rect(63,81,942,931,52,'#fffbf0');
    heart(462,131,-0.24,gold);
    heart(588,147,0.24,pink);
    text('Love Calculator',256,52);
    text(game.score+'%',412,210,violet);
    rect(225,547,630,34,17,'#eee7ff');
    const distance = 590 * game.score / 100;
    rect(225,547,40+distance,34,17,pink);
    ctx.beginPath();ctx.arc(245+distance,564,28,0,Math.PI*2);paint(gold);
    text(game.names.join(' & '),667,64);
    text('Our couple nickname',756,35);
    rect(165,800,750,96,26,gold);
    text(game.blend,852,54,ink,684);
    text('FriendshipCalculator.in',953,35,violet);
    const link = document.createElement('a');
    link.download = 'love-percentage.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }
  const save = id('save-love');
  save.onclick = async () => {
    const game = current;
    save.disabled = true;
    try {
      await document.fonts.ready;
      if (current === game) makeCard(game);
    } catch {
      id('save-note').textContent = 'The card could not be saved. Try a screenshot instead.';
    } finally {
      save.disabled = false;
    }
  };
  sample.hidden = false;
  form.querySelector('[type=submit]').disabled = false;
})();
