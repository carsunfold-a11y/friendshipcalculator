(() => {
  'use strict';
  const id = key => document.getElementById(key);
  const paths = ['Love marriage', 'Love-cum-arranged', 'Arranged marriage'];
  const ideas = [
    'You leaned towards getting to know someone independently, with the two of you choosing when to involve others.',
    'You chose a mix of private time together and help from people you trust.',
    'You welcomed introductions and practical help from family or trusted people. The decision still belongs to you and your partner.'
  ];
  // Each option contributes one vote. Rotate their order so the first choice varies.
  const questions = [
    ['An aunt asks if she can introduce you to someone. What would you prefer?',
      'I’d rather meet someone on my own.', 'Ask us both first, then let us chat privately.', 'I’d like her to arrange a first meeting with us.'],
    ['A friend knows you’re open to meeting someone. What would help most?',
      'Leave the search to me and listen when I have news.', 'Suggest people who share my interests and let me follow up.', 'Help my family put together a few introductions.'],
    ['You have a free Sunday for a first meeting. What sounds comfortable?',
      'We pick a café and meet on our own.', 'A mutual friend says hello, then leaves us to talk.', 'Our families meet for lunch and give us some time together.'],
    ['When would you like your family to meet a potential partner?',
      'After we’ve decided we want a relationship.', 'Once we’ve had a few good conversations.', 'At the beginning, so we all get to know each other.'],
    ['You’re thinking about moving cities. How would you bring it up with a match?',
      'We’d discuss it between ourselves first.', 'We’d talk, then ask both families for ideas.', 'I’d welcome a family discussion about our plans from the start.'],
    ['A relative asks for a list of things you want in a partner. What feels right?',
      'I’d rather discover what works as I get to know someone.', 'I’d share a few essentials and leave room for surprises.', 'I’d make a detailed list to guide introductions.'],
    ['You both want to meet again. Who plans the next step?',
      'We set it up ourselves.', 'We make plans and ask a friend for suggestions.', 'We ask our families to plan another get-together.'],
    ['You both feel ready to discuss marriage. How would you start?',
      'Agree on a plan as a couple, then tell our families.', 'Share our ideas with both families and shape the plan together.', 'Invite our families to help organise the first conversation.']
  ];
  const modes = ['dob','quiz'];
  const answers = [];
  const form = id('dob-form'), fields = ['m-day','m-month','m-year'].map(id);
  const results = {dob:null,quiz:null};
  let mode = 'dob', step = 0;
  const el = (tag, text) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function focusBox(target) {
    target.focus({preventScroll:true});
    const box = id('marriage-game');
    const r = box.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) box.scrollIntoView({block:'start'});
  }
  function show(next, focus=true) {
    mode = next;
    const done = !!results[mode];
    modes.forEach(key => {
      id(key+'-mode').setAttribute('aria-pressed', String(key === mode));
      id(key+'-play').hidden = key !== mode || done;
    });
    id('m-result').hidden = !done;
    id('m-clear').hidden = !results.dob && !results.quiz && !answers.length && !fields.some(f=>f.value) && !id('m-name').value && !id('m-gender').value;
    if (done) {
      render();
      if (focus) focusBox(id('m-title'));
    } else if (mode === 'quiz') {
      ask();
    } else if (focus) focusBox(fields[0]);
  }
  modes.forEach(key => { id(key+'-mode').onclick = () => show(key); });
  id('other-mode').onclick = () => show(mode === 'dob' ? 'quiz' : 'dob');
  function clearError() {
    fields.forEach(f=>f.removeAttribute('aria-invalid'));
    id('m-error').textContent = '';
  }
  form.oninput = () => {
    clearError();
    id('m-clear').hidden = false;
  };
  function invalid(i, message) {
    id('m-error').textContent = message;
    fields[i].setAttribute('aria-invalid','true');
    fields[i].focus();
  }
  form.onsubmit = event => {
    event.preventDefault();
    clearError();
    const raw = fields.map(f=>f.value.trim());
    const [d,m,y] = raw.map(Number);
    if (!/^\d{1,2}$/.test(raw[0]) || d<1 || d>31) return invalid(0,'Enter a day from 1 to 31.');
    if (!m) return invalid(1,'Choose the month.');
    if (!/^\d{4}$/.test(raw[2]) || y<1000) return invalid(2,'Enter a four-digit year.');
    const date = new Date(y,m-1,d);
    if (date.getMonth() !== m-1) return invalid(0,'That date doesn’t exist. Check the day and month.');
    if (date > new Date()) return invalid(2,'Use today’s date or an earlier date.');
    let digits = [String(d).padStart(2,'0'),String(m).padStart(2,'0'),String(y)].join('');
    const steps = [];
    while (digits.length > 1) {
      const sum = [...digits].reduce((n,c)=>n+Number(c),0);
      steps.push([...digits].join(' + ') + ' = ' + sum);
      digits = String(sum);
    }
    results.dob = {number:digits, steps, winners:[(Number(digits)-1)%3]};
    show('dob');
  };
  id('demo').onclick = () => {
    fields.forEach((f,i)=>{f.value = ['14','2','1998'][i];});
    form.requestSubmit();
  };
  function ask() {
    const q = questions[step];
    id('progress').textContent = 'Question ' + (step+1) + ' of ' + questions.length;
    const track = document.querySelector('.q-track');
    track.replaceChildren();
    questions.forEach((item,i)=>{
      const bit = el('span');
      if (i <= step) bit.className = 'filled';
      track.append(bit);
    });
    const options = id('options');
    options.replaceChildren();
    id('q-title').textContent = q[0];
    id('next').textContent = step === questions.length-1 ? 'See my results' : 'Next';
    id('prev').hidden = !step;
    id('next').disabled = answers[step] === undefined;
    for (let i=0;i<3;i++) {
      const vote = (i+step)%3;
      const button = el('button',q[vote+1]);
      button.type='button';
      button.setAttribute('aria-pressed',String(answers[step]===vote));
      button.onclick = () => {
        answers[step] = vote;
        for (const other of options.children) other.setAttribute('aria-pressed',String(button === other));
        id('next').disabled = false;
        id('m-clear').hidden = false;
      };
      options.append(button);
    }
    focusBox(id('q-title'));
  }
  id('prev').onclick = () => { if (step>0) {step--;ask();} };
  id('next').onclick = () => {
    if (answers[step] === undefined) return;
    if (step < questions.length-1) {step++;ask();return;}
    const counts = paths.map((_,i)=>answers.filter(a=>a===i).length);
    const winners = [0,1,2].filter(i=>counts[i]===Math.max(...counts));
    results.quiz = {counts,winners};
    show('quiz');
  };
  const label = game => game.winners.map(i=>paths[i]).join(' + ');
  function render() {
    const game = results[mode], isDate = mode === 'dob';
    const stats = id('m-stats'), work = id('m-work');
    stats.replaceChildren();
    work.replaceChildren();
    id('m-review').open = false;
    id('m-title').textContent = label(game);
    id('m-review').querySelector('summary').textContent = isDate ? 'See the calculation' : 'Review my answers';
    id('m-edit').textContent = isDate ? 'Edit date' : 'Edit answers';
    if (isDate) {
      id('m-caption').textContent = ['Birth date game',id('m-name').value.trim(),id('m-gender').value].filter(Boolean).join(' · ');
      id('m-desc').textContent = [
        'In your birthday story, two people meet on their own and tell their families later.',
        'In your birthday story, a relative makes the introduction and the couple takes it from there.',
        'In your birthday story, two families plan a meeting and the pair decides whether to meet again.'
      ][game.winners[0]];
      const tile = el('strong',game.number);
      tile.className='digit';
      stats.append('Your final digit',tile);
      game.steps.forEach(line=>work.append(el('p',line)));
      work.append(el('p','Our game puts '+game.number+' in the '+[1,4,7].map(n=>n+game.winners[0]).join(', ')+' group.'));
    } else {
      const tie = game.winners.length>1;
      id('m-caption').textContent = tie ? 'Two paths tied' : 'Your quiz preferences';
      id('m-desc').textContent = tie ? 'You chose both of these paths equally often. See which situations made you lean each way.' : ideas[game.winners[0]];
      game.counts.forEach((count,i)=>{
        const percent = 100*count/questions.length;
        const bar=el('div'), row=el('div'), rail=el('span'), ink=el('i');
        bar.className='m-bar';
        row.append(el('span',paths[i]),el('strong',count+'/8 · '+percent+'%'));
        ink.style.width=percent+'%';
        rail.append(ink);
        bar.append(row,rail);
        stats.append(bar);
      });
      const list = el('ol');
      answers.forEach((choice,i)=>{
        const li=el('li',questions[i][0]);
        li.append(el('p',questions[i][choice+1]),el('strong',paths[choice]));
        list.append(li);
      });
      work.append(list);
      stats.append(el('p','Percentages show the share of your eight answers.'));
      stats.lastChild.className='quiet';
    }
    const other = isDate ? 'quiz' : 'dob';
    id('other-mode').textContent = results[other] ? (isDate ? 'View quiz result' : 'View birth date result') : (isDate ? 'Take the 8-question quiz' : 'Try the birth date game');
    const comparison = id('m-compare');
    comparison.replaceChildren();
    comparison.hidden = !results[other];
    if (results[other]) {
      const overlap = results.quiz.winners.includes(results.dob.winners[0]);
      comparison.append(el('strong','Your two results'),el('p','Birth date · '+label(results.dob)),el('p','Quiz · '+label(results.quiz)),
        el('p',overlap ? 'The birthday label also came out on top in your quiz. Only the quiz used your preferences.' :
        'Different answers make sense. The date uses a number rule. Only the quiz reflects your choices.'));
    }
    id('m-note').textContent = 'Only the game and result go on the card. You can preview the message before sharing.';
  }
  id('m-edit').onclick=()=>{
    results[mode]=null;
    if (mode==='quiz') step=0;
    show(mode);
  };
  id('m-clear').onclick=()=>{
    form.reset();
    clearError();
    id('extras').open=false;
    results.dob=results.quiz=null;
    answers.length=0;
    step=0;
    ['m-work','m-stats','m-compare','m-caption','m-title','m-desc','options','q-title','progress'].forEach(k=>id(k).replaceChildren());
    id('m-review').open=false;
    if (id('share-dialog').open) id('share-dialog').close();
    show('dob');
  };
  function gameTitle(key) { return key === 'dob' ? 'Birth date game' : 'Marriage preferences quiz'; }
  id('m-share').onclick=()=>{
    const dialog=id('share-dialog');
    id('shareTitle').textContent='Share your result';
    id('preview').value=gameTitle(mode)+' · '+label(results[mode])+'\nJust for fun! Try it yourself.\n'+dialog.dataset.gameUrl;
    id('feedback').textContent='';
    id('native').hidden=!navigator.share;
    dialog.showModal();
  };
  id('m-save').onclick=async()=>{
    const key=mode, result=results[key];
    const button=id('m-save');
    button.disabled=true;
    try {
      await document.fonts.ready;
      if (key!==mode || result!==results[key]) return;
      const c=el('canvas');
      c.width=c.height=1080;
      const ctx=c.getContext('2d'), ink='#211c29';
      ctx.lineWidth=8;
      ctx.strokeStyle=ink;
      function box(x,y,w,h,r,color) {
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x,y,w,h,r); else ctx.rect(x,y,w,h);
        ctx.fillStyle=color;ctx.fill();ctx.stroke();
      }
      function text(line,y,size,color=ink) {
        ctx.font='700 '+size+'px DM, sans-serif';ctx.fillStyle=color;
        ctx.textAlign='center';ctx.fillText(line,540,y,835);
      }
      ctx.fillStyle='#eee7ff';ctx.fillRect(0,0,1080,1080);
      for(let x=20;x<1080;x+=40) for(let y=20;y<1080;y+=40) {
        ctx.fillStyle='#c8b6f0';ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill();
      }
      box(77,98,948,920,50,ink);
      box(62,80,948,920,50,'#fffbf0');
      const art=el('img');
      const svg=document.querySelector('.ring-art').cloneNode(true);
      svg.prepend(document.querySelector('.defs').cloneNode(true));
      svg.setAttribute('width','400');svg.setAttribute('height','190');
      art.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
      await art.decode();
      if (key!==mode || result!==results[key]) return;
      ctx.drawImage(art,255,112,570,271);
      text(gameTitle(key),454,53);
      box(106,515,862,222,34,'#ffdc51');
      if (result.winners.length>1) {
        text(paths[result.winners[0]],604,65);
        text('& '+paths[result.winners[1]],688,65);
      } else text(label(result),650,78);
      text('For fun and reflection only',833,39);
      text('FriendshipCalculator.in',926,46,'#5631b6');
      const link=el('a');
      link.download='marriage-game.png';
      link.href=c.toDataURL('image/png');link.click();
    } catch {
      id('m-note').textContent='Could not save the card. Try sharing the result instead.';
    } finally { button.disabled=false; }
  };
  id('demo').hidden=false;
  form.querySelector('[type=submit]').disabled=false;
})();
