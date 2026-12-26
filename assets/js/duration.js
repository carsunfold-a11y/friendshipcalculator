(() => {
 'use strict';
 const id=k=>document.getElementById(k), board=id('playboard');
 const pageURL=document.querySelector('link[rel=canonical]').href;
 let clock;
 const draw=(markup,focus=true)=>{
   clearInterval(clock);clock=null;
   board.innerHTML=markup;
   if(focus){
     const h=board.querySelector('h2')||board;
     h.tabIndex=-1;h.focus({preventScroll:true});
     const r=board.getBoundingClientRect();
     if(r.top<0||r.bottom>innerHeight)board.scrollIntoView({block:'start'});
   }
 };
 function share(text){
   id('shareTitle').textContent='Share with a friend';
   id('preview').value=text;
   id('feedback').textContent='';
   id('native').hidden=!navigator.share;
   id('share-dialog').showModal();
 }
 id('invite').onclick=()=>share(document.querySelector('h1').innerText.replace(/\s+/g,' ')+'\n'+pageURL);
 const text=(key,value)=>id(key).textContent=value;
 const again=(label='Play again')=>'<button type="button" id="again" class="link">'+label+'</button>';
 const btn=(label,key='go')=>'<button type="button" class="btn primary" id="'+key+'">'+label+'</button>';
 const plain=(label,key)=>'<button type="button" class="link" id="'+key+'">'+label+'</button>';
 const initial=board.innerHTML;
 const days=86400000, at=(y,m,d)=>new Date(Date.UTC(y,m,d)), show=d=>d.toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});
 const iso=d=>d.toISOString().split('T')[0];
 const today=()=>{const t=new Date();return at(t.getFullYear(),t.getMonth(),t.getDate());};
 function init(begin='',until=''){
   if(begin){draw(initial,false);id('met').value=begin;id('met').focus();}
   const submit=id('dates').querySelector('button[type=submit]');
   submit.disabled=false;
   board.querySelector('.date-mode').hidden=false;
   let approximate=false;
   function mode(monthOnly){
     approximate=monthOnly;
     id('exact-fields').hidden=monthOnly;
     id('met').disabled=monthOnly;
     id('month-fields').hidden=!monthOnly;
     id('sample').hidden=monthOnly;
     id('exact').setAttribute('aria-pressed',String(!monthOnly));
     id('approx').setAttribute('aria-pressed',String(monthOnly));
     submit.textContent=monthOnly?'Estimate our days →':'Count our days →';
     text('error','');
     if(monthOnly&&id('met').value&&!id('since-year').value){
       const [y,m]=id('met').value.split('-');
       id('since-month').value=String(+m);
       id('since-year').value=y;
     }
   }
   id('exact').onclick=()=>mode(false);
   id('approx').onclick=()=>mode(true);
   id('dates').oninput=()=>text('error','');
   id('until').value=until||iso(today());
   id('today').onclick=()=>{id('until').value=iso(today());text('error','');};
   id('sample').onclick=()=>{id('met').value='2020-02-29';id('until').value='2023-02-28';id('dates').requestSubmit();};
   id('dates').onsubmit=e=>{
     e.preventDefault();
     const a=id('met').valueAsDate,b=id('until').valueAsDate;
     if(approximate){
       const m=+id('since-month').value,year=id('since-year').value;
       if(!m||!/^\d{4}$/.test(year)||+year<1000||+year>9998){
         text('error','Choose a month and enter a four-digit year from 1000 to 9998.');
         id(m?'since-year':'since-month').focus();return;
       }
       const first=at(+year,m-1,1);
       if(!b||b<first||b.getUTCFullYear()>9998){
         text('error','Choose an end date within or after that month, up to year 9998.');
         id('until').focus();return;
       }
       const last=new Date(Math.min(+at(+year,m,0),+b));
       const low=(b-last)/days,high=(b-first)/days;
       const fmt=n=>n.toLocaleString('en-US');
       const range=(low===high?fmt(high):fmt(low)+' to '+fmt(high))+(high===1?' day':' days');
       draw(`<div class="result"><span class="eyebrow">Estimated time as friends</span>
         <h2>${range}</h2><p>Counting up to ${show(b)}</p>
         <div class="breakdown"><div>Earliest possible start<strong>${show(first)}</strong></div>
         <div>Latest possible start<strong>${show(last)}</strong></div></div>
         <p>The earlier you met, the longer you’ve been friends. We count completed days, so the day you met counts as zero.</p>
         <p class="fine">Use an exact date for the anniversary countdown and certificate.</p>
         ${btn('Change dates','range-edit')}<div class="date-edits">${plain('Clear dates','range-clear')}</div></div>`);
       id('range-edit').onclick=()=>{
         draw(initial,false);init('',iso(b));id('approx').click();
         id('since-year').value=year;id('since-month').value=String(m);id('since-month').focus();
       };
       id('range-clear').onclick=()=>{draw(initial,false);init();id('met').focus();};
       return;
     }
     if(!a||!b||a>b||a.getUTCFullYear()<1000||b.getUTCFullYear()>9998){
       text('error','Enter two valid dates from year 1000 to 9998. The end date must be on or after the day you met.');return;
     }
     const y=a.getUTCFullYear(),m=a.getUTCMonth(),d=a.getUTCDate();
     const plus=n=>at(y,m+n,Math.min(d,at(y,m+n+1,0).getUTCDate()));
     let months=(b.getUTCFullYear()-y)*12+b.getUTCMonth()-m;
     if(plus(months)>b) months--;
     const elapsed=(b-a)/days, years=Math.floor(months/12);
     const span=[years,months%12,(b-plus(months))/days].map((n,i)=>n?n+' '+['year','month','day'][i]+(n===1?'':'s'):'').filter(Boolean).join(', ')||'You met on this date';
     const milestone=(Math.floor(elapsed/100)+1)*100;
     const anniversary=plus(12*(years+1)), left=(anniversary-b)/days;
     const isAnniversary=years>0 && +plus(12*years)===+b;
     const weeks=Math.floor(elapsed/7),rest=elapsed%7;
     const count = n=>n.toLocaleString('en-US')+(n===1?' day':' days');
     const after = n=>new Date(+a+n*days);
     const live = +b===+today();
     const remaining = count(left)+' to go';
     draw(`<div class="result">
       <span class="eyebrow">${isAnniversary?'Happy friendiversary!':'Time as friends'}</span>
       <h2>${count(elapsed)}</h2>
       <p><b>${span}</b></p>
       <p>${show(a)} → ${show(b)}</p>
       <div class="breakdown">
         <div>Weeks + days<strong>${weeks} + ${rest}d</strong></div>
         <div>Next anniversary<strong>${show(anniversary)}</strong></div>
         <div>Countdown<strong id="remaining">${remaining}</strong></div>
         <div>${count(milestone)} together<strong>${show(after(milestone))}</strong></div>
         ${live?'<button type="button" id="tick">Start live countdown</button>':''}
         <button type="button" class="calendar" id="event">Save anniversary to calendar</button>
       </div>
       <div class="duration-actions">${btn('Share day count','send')}<button type="button" class="btn" id="award">Certificate ↓</button></div>
       <p class="fine">The message and PNG show your day count without the dates. Upcoming dates are relative to the end date.</p>
       <details id="planner">
        <summary>Plan a milestone</summary>
        <div class="planner-picks">${[100,500,1000].map(n=>'<button type="button" data-days="'+n+'">'+n.toLocaleString('en-US')+'</button>').join('')}</div>
        <label for="custom-days">Number of days</label>
        <input type="text" id="custom-days" maxlength="7" inputmode="numeric" autocomplete="off" aria-describedby="custom-error">
        <p class="warn" role="alert" id="custom-error"></p>
        <ol id="timeline" aria-live="polite"></ol>
        <p class="fine">The first date counts the day you met as day one. The second counts full days since then. Calendar files include the event date.</p>
       </details>
       <p class="fine"><a href="/1000-days-of-friendship.html#make-card">Make a card with three memories</a></p>
       <p id="download-info" role="status"></p>
       <div class="date-edits">${again('Change dates')}${plain('Clear dates','clearDays')}</div>
     </div>`);
     if(live){
       const end=new Date(anniversary.getUTCFullYear(),anniversary.getUTCMonth(),anniversary.getUTCDate());
       const tick=()=>{
         const seconds=Math.ceil((end-Date.now())/1000);
         if(seconds<=0){
           clearInterval(clock);clock=null;
           id('tick').hidden=true;
           text('remaining','Anniversary reached!');
           return;
         }
         const pad=n=>String(n).padStart(2,'0');
         text('remaining',count(Math.floor(seconds/86400))+' '+[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(pad).join(':'));
       };
       id('tick').onclick=()=>{
         if(clock){
           clearInterval(clock);clock=null;
           text('tick','Start live countdown');text('remaining',remaining);
         }else{
           clock=setInterval(tick,1000);tick();text('tick','Stop live countdown');
         }
       };
     }
     id('event').onclick=()=>calendar(anniversary,'Friendship anniversary');
     const custom=id('custom-days');
     // Dates remain calendar days even where local clocks change for daylight saving.
     const max=Math.min(9999999,(at(9999,11,31)-a)/days);
     function plan(){
       const n=Number(custom.value);
       const ok=/^\d+$/.test(custom.value)&&n>=1&&n<=max;
       const list=id('timeline');
       list.replaceChildren();
       text('custom-error',ok?'':'Enter a whole number from 1 to '+max.toLocaleString('en-US')+'.');
       custom.setAttribute('aria-invalid',String(!ok));
       board.querySelectorAll('[data-days]').forEach(option=>{
         option.disabled=+option.dataset.days>max;
         option.setAttribute('aria-pressed',String(ok&&+option.dataset.days===n));
       });
       if(!ok)return;
       [n-1,n].forEach((offset,i)=>{
         const date=after(offset), gap=offset-elapsed;
         const suffix=n%100>=11&&n%100<=13?'th':({1:'st',2:'nd',3:'rd'}[n%10]||'th');
         const label=i?count(n)+' complete':n.toLocaleString('en-US')+suffix+' day';
         const note=gap===0?'On your end date':count(Math.abs(gap))+(gap>0?' after':' before')+' your end date';
         const row=document.createElement('li');
         row.innerHTML='<span><b>'+label+'</b>'+show(date)+'<small>'+note+'</small></span><button type="button">Calendar ↓</button>';
         const save=row.querySelector('button');
         save.setAttribute('aria-label','Download calendar event for '+label);
         save.onclick=()=>calendar(date,i?n+' full days of friendship':'Day '+n+' of friendship');
         list.append(row);
       });
     }
     custom.oninput=plan;
     board.querySelectorAll('[data-days]').forEach(option=>{
       option.onclick=()=>{custom.value=option.dataset.days;plan();};
     });
     custom.value=String(milestone<=max?milestone:100);
     plan();
     id('award').onclick=()=>certificate(count(elapsed));
     id('send').onclick=()=>share('Friends for '+count(elapsed)+(live?' and counting!':'!')+' How long have you known your best friend?\n'+pageURL);
     id('again').onclick=()=>init(iso(a),iso(b));
     id('clearDays').onclick=()=>{draw(initial,false);init();id('met').focus();};
   };
 }
 function download(file,name){
   const link=document.createElement('a');
   const url=URL.createObjectURL(file);
   link.href=url;link.download=name;
   document.body.append(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 function calendar(date,title){
   const start=iso(date).replace(/-/g,'');
   const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
   const uid='friendship-'+start+'-'+title.split(' ')[0]+'@friendshipcalculator.in';
   const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//FriendshipCalculator.in//Friendship dates//EN',
     'BEGIN:VEVENT','UID:'+uid,'DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+start,
     'DURATION:P1D','SUMMARY:'+title,'TRANSP:TRANSPARENT','END:VEVENT','END:VCALENDAR',''];
   download(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}),'friendship-event.ics');
   text('download-info','Open the .ics file in your calendar to add '+show(date)+'.');
 }
 async function certificate(total){
   const button=id('award');
   button.disabled=true;
   try{
     await document.fonts.ready;
     const canvas=document.createElement('canvas');
     canvas.width=canvas.height=1080;
     const ctx=canvas.getContext('2d'), ink='#211c29';
     const art=document.querySelector('.play-art').cloneNode(true);
     art.prepend(document.querySelector('.defs').cloneNode(true));
     art.setAttribute('width','380');art.setAttribute('height','173');
     const picture=new Image();
     picture.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(art));
     await picture.decode();
     if(!button.isConnected)return;
     ctx.fillStyle='#eee7ff';ctx.fillRect(0,0,1080,1080);
     for(let x=15;x<1080;x+=36)for(let y=15;y<1080;y+=36){
       ctx.fillStyle='#c7b3ef';ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill();
     }
     ctx.lineWidth=8;ctx.strokeStyle=ink;
     function panel(x,y,w,h,r,color){
       ctx.fillStyle=color;ctx.beginPath();
       if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);
       ctx.fill();ctx.stroke();
     }
     function label(line,y,size,color=ink){
       ctx.fillStyle=color;ctx.font='700 '+size+'px DM, sans-serif';
       ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(line,540,y,820);
     }
     panel(74,88,950,930,52,ink);panel(65,73,950,930,52,'#fffbf0');
     ctx.drawImage(picture,264,120,552,251);
     label('Certificate of friendship',444,70);
     label('Celebrating',548,45);
     panel(115,612,850,175,38,'#ffdc51');label(total,706,111);
     label('of being friends',849,47);
     label('FriendshipCalculator.in',946,36,'#5631b6');
     const file=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
     if(!file)throw new Error();
     if(button.isConnected)download(file,'friendship-certificate.png');
   }catch{
     if(button.isConnected)text('download-info','The certificate could not be saved. Please try a different browser.');
   }finally{button.disabled=false;}
 }
 init();
})();
