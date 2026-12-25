// For each starting year compare the two paths around the calendar.
// UTC represents calendar dates, never elapsed local hours.
function birthdayMidpoint(first, second, today) {
  const dayMS = 86400000;
  function observe(birthday, y) {
    const m=birthday.getUTCMonth();
    const last=new Date(Date.UTC(y,m+1,0)).getUTCDate();
    return Date.UTC(y,m,Math.min(birthday.getUTCDate(),last));
  }
  const [early,late]=[first,second].sort((a,b)=>observe(a,2000)-observe(b,2000));
  for(let year=today.getUTCFullYear()-1;year<=today.getUTCFullYear()+1;year++){
    const a=observe(early,year), b=observe(late,year), c=observe(early,year+1);
    const [start,finish]=b-a<=c-b ? [a,b] : [b,c];
    const span=(finish-start)/dayMS;
    const lower=start+Math.floor(span/2)*dayMS;
    const upper=start+Math.ceil(span/2)*dayMS;
    if(upper<+today) continue;
    const format=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
    const dates=lower===upper ? format(lower) : format(lower)+' or '+format(upper);
    const half=Math.floor(span/2);
    const gap=half===1?'1 day':half+' days';
    let note='Both birthdays fall on this date.';
    if(span) {
      note=format(start)+' to '+format(finish)+'. ';
      note+=span%2 ? 'The gap is '+span+' day'+(span===1?'':'s')+', so the middle falls between two dates.' :
        'That leaves '+gap+' on each side.';
      if(lower<+today)note+=' The second date is today.';
    }
    return {dates,note};
  }
}
