(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const board = el('quiz');
  const url = document.querySelector('link[rel=canonical]').href;
  // Use only fixed event names and the public URL, never quiz codes, guesses or scores.
  function track(eventName){
    if(typeof window.gtag==='function')window.gtag('event',eventName,{page_location:url});
  }
  const pitch = el('pitch').textContent;

  // Keep the order of these rows and choices stable for v1 links.
  // Each slot has four variations and each variation has three options.
  const deck = [
    [
      ['We’re at the cinema. What am I getting?', 'Chips', 'Popcorn', 'Just a drink'],
      ['My toast is a little burnt. What do I do?', 'Scrape it off', 'Make more', 'Eat it anyway'],
      ['We’re splitting a pizza. Which slice is mine?', 'The biggest one', 'The crispiest one', 'Whatever’s left'],
      ['I’ve got one free hour. Where am I going?', 'Back to bed', 'Out for a snack', 'For a walk']
    ], [
      ['I see a dog wearing shoes. What happens first?', 'I send you a photo', 'I say hello to the dog', 'I look for the fourth shoe'],
      ['A song we love comes on in a shop. What do I do?', 'Sing under my breath', 'Dance in the aisle', 'Wait to hear the end'],
      ['We get lost on a walk. What do I do first?', 'Ask someone', 'Open the map', 'Keep exploring'],
      ['The waiter brings the wrong order. What do I do?', 'Speak up', 'Give you a look', 'Try the new dish']
    ], [
      ['You send me a three-minute voice note. How do I listen?', 'At double speed', 'Every second at normal speed', 'In little pieces'],
      ['Which message am I most likely to leave unread?', 'A long group chat', 'A delivery update', 'A plan for next month'],
      ['Which photo would I send you for no reason?', 'A very good sunset', 'An awful parking job', 'A childhood snack'],
      ['Which reply do you get when I’m nearly there?', 'A map pin', '“Two minutes”', 'A call from outside']
    ], [
      ['Someone hands me the aux cable. What plays first?', 'An old favourite', 'My latest discovery', 'Whatever you ask for'],
      ['It starts raining on our picnic. What’s my move?', 'Save the food', 'Find a café', 'Stay in the rain'],
      ['What would I rescue from an old school bag?', 'A scribbled note', 'A lucky pen', 'A forgotten coin'],
      ['I’ve finished a great film. What do I do next?', 'Read about the ending', 'Send you the trailer', 'Replay the best scene']
    ], [
      ['We have a photo booth for one last shot. What’s my pose?', 'A serious face', 'A ridiculous grin', 'Copy whatever you do'],
      ['Our plan gets cancelled. What do I suggest?', 'Meet for tea anyway', 'A call from home', 'Try again next week'],
      ['We win a tiny trophy together. Where do I put it?', 'On my desk', 'In the group photo', 'In your bag'],
      ['It’s time to say goodbye. What am I still doing?', 'Telling one more story', 'Checking the route home', 'Planning next time']
    ]
  ];
  const symbols = 'ABCDEFGHJKLM';
  const selectVariant = () => Math.floor(Math.random()*4);
  const variants = deck.map(selectVariant);
  const answers = Array(deck.length).fill(null);
  let key = null, editing = false;
  const current = i => deck[i][variants[i]];
  const answer = (i,n) => current(i)[n+1];
  const link = () => url+'#play1-'+answers.map((a,i)=>symbols[variants[i]*3+a]).join('');
  const action = (text, cls, fn) => {
    const b=document.createElement('button');
    b.type='button'; b.className=cls; b.textContent=text; b.onclick=fn;
    return b;
  };
  function screen(html,initial=false){
    board.innerHTML=html;
    board.closest('.challenge-grid').classList.toggle('started',!initial);
    if(initial)return;
    const title=board.querySelector('h2');
    title.tabIndex=-1;
    title.focus({preventScroll:true});
    const r=board.getBoundingClientRect();
    if(r.top<0 || r.bottom>innerHeight)board.scrollIntoView({block:'start',behavior:'instant'});
  }
  function share(title,message){
    el('shareTitle').textContent=title;
    el('preview').value=message;
    el('feedback').textContent='';
    el('native').hidden=!navigator.share;
    el('share-dialog').showModal();
  }
  function question(i,initial=false){
    const q=current(i);
    const guest=!!key;
    screen(`<p class="step"><span>${guest?'Guess their pick':'Your answer'}</span><span>${i+1} of 5</span></p>
      <div class="meter" aria-hidden="true">${deck.map((_,n)=>'<span class="'+(n===i?'here':answers[n]!==null?'past':'')+'"></span>').join('')}</div>
      <h2 id="question">${q[0]}</h2>
      <div class="answers" role="group" aria-labelledby="question"></div>
      <div class="tools"></div>
      <p class="footnote">${guest?'Guess what the person who sent the link chose.':'No sign-up. Review all five picks before sharing.'}</p>`,initial);
    const list=board.querySelector('.answers');
    q.slice(1).forEach((label,n)=>{
      const button=action(label,'',()=>{
        answers[i]=n;
        if(editing||i===deck.length-1) {
          editing=false;
          review();
        }else question(i+1);
      });
      button.setAttribute('aria-pressed',String(n===answers[i]));
      const badge=document.createElement('b');
      badge.textContent='ABC'[n];badge.setAttribute('aria-hidden','true');
      button.prepend(badge);
      list.append(button);
    });
    const tools=board.querySelector('.tools');
    if(i>0 && !editing)tools.append(action('← Back','text',()=>question(i-1)));
    if(!guest)tools.append(action('Swap question','text',()=>{
      variants[i]=(variants[i]+1)%deck[i].length;
      answers[i]=null;
      question(i);
    }));
  }
  function review(){
    screen(`<h2>${key?'Ready to see your score?':'Your five picks'}</h2>
      <p>Tap a row to change your ${key?'guess':'answer'}.</p>
      <div class="edit-list"></div>`);
    const list=board.querySelector('.edit-list');
    answers.forEach((a,i)=>{
      const b=action('','',()=>{editing=true;question(i);});
      const pair=document.createElement('span'), caption=document.createElement('small');
      caption.textContent=current(i)[0];
      pair.append(caption,answer(i,a));
      const edit=document.createElement('u');edit.textContent='Edit';
      b.append(pair,edit);list.append(b);
    });
    if(!key){
      const notice=document.createElement('p');
      notice.textContent='Anyone with the link can finish the quiz and see these answers.';
      board.append(notice);
    }
    board.append(action(key?'Check my score':'Create quiz link','btn primary',key?result:ready));
  }
  function fresh(){
    if(location.hash)history.replaceState(null,'',location.pathname+location.search);
    key=null;editing=false;
    answers.fill(null);
    variants.forEach((_,i)=>variants[i]=selectVariant());
    el('pitch').textContent=pitch;
    question(0,true);
    board.closest('.challenge-grid').scrollIntoView({block:'start',behavior:'instant'});
    const h=el('question');h.tabIndex=-1;h.focus({preventScroll:true});
  }
  function ready(){
    const invite=link();
    track('challenge_link_created');
    screen(`<span class="ticket">Ready to play</span><h2>Will they get all five?</h2>
     <p>Share the same link with each friend. They can send their score back in your chat.</p>
     <label for="quiz-url">Your quiz link</label>
     <input id="quiz-url" type="text" readonly>
     <div id="actions"></div><p role="status" id="copied"></p>
     <p class="footnote">Keep the link to play again. Anyone with a copy can see your answers after playing.</p>
     <div class="tools"></div>`);
    const input=el('quiz-url');
    input.value=invite;
    input.onclick=()=>input.select();
    el('actions').append(action('Share quiz','btn primary',()=>share('Share your quiz','How well do you know me? Guess my five answers and send me your score!\n'+invite)),
      action('Copy link','btn alt',async()=>{
        const info=el('copied');
        try{await navigator.clipboard.writeText(invite);info.textContent='Link copied. Paste it into a chat.';}
        catch{input.focus();input.select();info.textContent='Use Copy on the selected link.';}
      }));
    board.querySelector('.tools').append(action('Edit my picks','text',review),action('New quiz','text',fresh));
  }
  function result(){
    track('challenge_completed');
    const score=answers.filter((a,i)=>a===key[i]).length;
    const first=answers.findIndex((a,i)=>a!==key[i]);
    screen(`<div class="center"><span class="ticket">Your guesses</span>
       <h2><span class="big-score">${score}/5</span>${score===5?'Five for five!':score===1?'One match':score+' matches'}</h2>
       <p id="nudge"></p></div>
       <details><summary>Compare all five answers</summary><ol></ol></details>
       <div id="actions"></div><p class="footnote">Only your score and a link to make a new quiz go in the message. Nothing is sent automatically.</p>`);
    el('nudge').textContent=first<0?'Which one did you have to think twice about?':
      'On question '+(first+1)+' you picked “'+answer(first,answers[first])+'”. They picked “'+answer(first,key[first])+'”. What made you guess differently?';
    const list=board.querySelector('ol');
    answers.forEach((a,i)=>{
      const row=document.createElement('li');
      const title=document.createElement('strong');
      title.textContent=current(i)[0];row.append(title);
      const reply=document.createElement(a===key[i]?'b':'span');
      reply.textContent=a===key[i]?'Both chose “'+answer(i,a)+'”':'You guessed “'+answer(i,a)+'”. They chose “'+answer(i,key[i])+'”.';
      row.append(reply);list.append(row);
    });
    el('actions').append(action('Share my score','btn primary',()=>share('Send your score','I got '+score+'/5 on your friendship challenge!\nMake another quiz: '+url)),action('Make my own quiz','btn alt',fresh));
  }
  function start(){
    if(!location.hash || location.hash==='#content'){question(0,true);return;}
    const match=/^#play1-([A-HJ-M]{5})$/.exec(location.hash);
    if(!match){
      screen('<h2>This quiz link looks incomplete</h2><p>Ask your friend to copy the full link, including the code after the #.</p>',true);
      board.append(action('Make a new quiz','btn primary',fresh));
      return;
    }
    key=Array.from(match[1],(letter,i)=>{
      const code=symbols.indexOf(letter);
      variants[i]=Math.floor(code/3);
      return code%3;
    });
    track('challenge_opened');
    el('pitch').textContent='Your friend picked five answers. Read each question in their voice and guess what they chose.';
    question(0,true);
  }
  // Reset when a second invite is opened in the same tab. Leave skip links alone.
  window.addEventListener('hashchange',()=>{
    if(location.hash==='#content')return;
    key=null;editing=false;answers.fill(null);el('pitch').textContent=pitch;
    start();
  });
  start();
})();
