(() => {
  'use strict';
  const {value,letters,loveScore,flameLetters,flameRounds} = window.FCNames;
  const id = k => document.getElementById(k);
  const form = id('both-games');
  const inputs = [id('left-name'),id('right-name')];
  const output = id('compare-result');
  const trace = id('explanation');
  const labels = {F:'Friends',L:'Love',A:'Affection',M:'Marriage',E:'Enemies',S:'Siblings'};
  function clear(){
    output.hidden=true;
    trace.replaceChildren();
    id('notes').open=false;
    for(const input of inputs)input.setCustomValidity('');
  }
  form.oninput=clear;
  form.onreset=e=>{
    e.preventDefault();
    clear();
    for(const input of inputs)input.value='';
    inputs[0].focus();
  };
  function compare(){
    clear();
    const names=inputs.map(field=>field.value.trim().normalize('NFC').replace(/\s+/g,' '));
    for(const [i,n] of names.entries()){
      if(!/^\p{L}[\p{L}\p{M} .’'\u200c\u200d-]*$/u.test(n)||letters(n).length>28){
        inputs[i].setCustomValidity('Enter up to 28 letters. Start with a letter and leave out digits and emoji.');
        inputs[i].reportValidity();
        return;
      }
    }
    const love=loveScore(names);
    const f=flameRounds(names.map(flameLetters));
    id('percent').textContent=love.score+'%';
    id('points').textContent=love.totals.join(' + ')+' + '+love.bonus+' = '+love.total+' points';
    id('ending').textContent=f.last?labels[f.last]:'No count';
    id('count').textContent=f.count?f.count+' unmatched letter'+(f.count===1?'':'s'):'Every letter paired up';
    const line=s=>{const p=document.createElement('p');p.textContent=s;trace.append(p);};
    love.groups.forEach((g,i)=>line(names[i]+' → '+g.map(value).join(' + ')+' = '+love.totals[i]));
    line(love.paired.length?love.paired.join(', ').toUpperCase()+' → '+love.paired.length+' × 5 = '+love.bonus+' bonus points.':'No pairs, so there’s no bonus.');
    if(love.total>100)line(love.total+' − ('+Math.floor(love.total/101)+' × 101) = '+love.score+'.');
    if(f.last){
      const list=document.createElement('ol');
      f.steps.forEach(step=>{const li=document.createElement('li');li.textContent=step;list.append(li);});
      trace.append(list);
    }else line('No letters remain, so FLAMES stops before the first round.');
    output.hidden=false;
  }
  form.onsubmit=e=>{e.preventDefault();compare();};
  for(const button of form.querySelectorAll('.presets button')){
    button.onclick=()=>{
      const pair=button.textContent.split(' & ');
      inputs.forEach((el,i)=>el.value=pair[i]);
      compare();
    };
  }
  form.hidden=false;
  compare();
})();
