// The two calculators and the side-by-side guide use the same rules.
window.FCNames = (() => {
  'use strict';
  // One base letter plus its marks makes a matching unit in either name.
  const letters = text => text.toLowerCase().normalize('NFC').match(/\p{L}\p{M}*/gu) || [];
  const value = letter => /^[a-z]/.test(letter) ? letter.charCodeAt(0) - 96 : letter.codePointAt(0) % 26 + 1;
  const sum = list => list.reduce((n, letter) => n + value(letter), 0);

  function loveScore(names) {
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
    return {names, groups, paired, totals, bonus, total, score};
  }

 function flameLetters(s){
   const clean=s.normalize('NFC').toLowerCase().normalize('NFC');
   const units=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(clean),v=>v.segment):clean.match(/\p{L}\p{M}*/gu)||[];
   return units.filter(s=>/\p{L}/u.test(s));
 }

  function flameRounds(words) {
     const used=[new Set(),new Set()];
     words[0].forEach((c,i)=>{
       const j=words[1].findIndex((k,j)=>k===c&&!used[1].has(j));
       if(j>=0){used[0].add(i);used[1].add(j);}
     });
     const count=words[0].length+words[1].length-2*used[0].size;
     const ring=Array.from('FLAMES'), steps=[];
     let cursor=0;
     while(count && ring.length>1){
       const first=ring[cursor%ring.length];
       cursor=(cursor+count-1)%ring.length;
       const deleted=ring.splice(cursor,1)[0];
       steps.push('Start at '+first+'. Cross out '+deleted+'. Left: '+ring.join(' ')+'.');
     }
     return {used,count,steps,last:count?ring[0]:null};
  }

  return Object.freeze({letters,value,loveScore,flameLetters,flameRounds});
})();
