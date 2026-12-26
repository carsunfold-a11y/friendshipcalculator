(() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const canvas=get('memory'), ctx=canvas.getContext('2d');
  if(!ctx)return;
  const count=get('day-count'), mode=get('occasion'), save=get('download-card');
  const lines=['start-line','joke-line','plan-line'].map(get);
  const examples=lines.map(field=>field.placeholder);
  const headings=['Where it started','Still makes us laugh','Next on our list'];
  const ink='#211c29', violet='#5934bf';
  const studio=get('card-studio');
  let art;
  const round=(x,y,w,h,r,fill,border=6)=>{
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(x,y,w,h,r);
    else ctx.rect(x,y,w,h);
    ctx.fillStyle=fill;ctx.fill();
    if(border){ctx.lineWidth=border;ctx.strokeStyle=ink;ctx.stroke();}
  };
  const label=(str,x,y,size,colour=ink,align='center',width=880)=>{
    ctx.fillStyle=colour;ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.font='700 '+size+'px DM, sans-serif';
    ctx.fillText(str,x,y,width);
  };
  function drawLine(s,y){
    ctx.font='700 46px DM, sans-serif';
    if(ctx.measureText(s).width<=790){label(s,540,y,46,ink,'center',790);return;}
    const words=s.split(' ');
    let split=1,min=Infinity;
    for(let k=1;k<words.length;k++){
      const left=words.slice(0,k).join(' '),right=words.slice(k).join(' ');
      const max=Math.max(ctx.measureText(left).width,ctx.measureText(right).width);
      if(max<min){min=max;split=k;}
    }
    let pair=[words.slice(0,split).join(' '),words.slice(split).join(' ')];
    if(min>1110){
      const units=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter().segment(s),v=>v.segment):Array.from(s);
      const mid=Math.ceil(units.length/2);
      pair=[units.slice(0,mid).join(''),units.slice(mid).join('')];
    }
    pair.forEach((line,i)=>label(line,540,y-25+i*51,42,ink,'center',800));
  }
  function data(){
    const valid=/^[0-9]{1,7}$/.test(count.value)&&Number(count.value)>0;
    const title=mode.value==='birthday'?'Happy birthday!':mode.value==='any'?'Remember when?':
      valid?Number(count.value).toLocaleString('en-US')+(Number(count.value)===1?' day':' days'):'Our days';
    return {valid:valid||mode.value!=='days',title,notes:lines.map(el=>el.value.trim().replace(/\s+/g,' '))};
  }
  function render(){
    get('day-field').hidden=mode.value!=='days';
    get('card-warning').textContent='';
    get('card-status').textContent='';
    for(const el of [...lines,count])el.removeAttribute('aria-invalid');
    const {title,notes}=data();
    const demo=!notes.some(Boolean);
    const entries=demo?examples:notes;
    const heading=mode.value==='days'?'OF FRIENDSHIP':'A LITTLE NOTE FOR YOU';
    ctx.fillStyle='#dfd4ff';ctx.fillRect(0,0,1080,1350);
    for(let x=12;x<1080;x+=36)for(let y=12;y<1350;y+=36){
      ctx.beginPath();ctx.arc(x,y,3.2,0,Math.PI*2);ctx.fillStyle='#ad98dc';ctx.fill();
    }
    round(68,70,968,1232,42,ink);
    round(52,52,968,1232,42,'#fffbf0',8);
    if(art)ctx.drawImage(art,369,76,342,198);
    label(title,540,342,103,violet);
    label(heading,540,437,34);
    entries.forEach((entry,i)=>{
      const y=500+i*225;
      round(109,y,862,187,24,'#fff',5);
      ctx.save();ctx.translate(540,y+4);ctx.rotate(i%2?.019:-.018);
      round(-202,-29,404,60,13,['#ffdc51','#ffb8d4','#afe8d5'][i],4);
      label(headings[i],0,1,33,ink,'center',380);
      ctx.restore();
      drawLine(entry||'…',y+103);
    });
    label('FriendshipCalculator.in',540,1216,31,violet);
    canvas.setAttribute('aria-label',[title,heading,...entries.map((v,i)=>headings[i]+' — '+v)].join('. '));
    get('preview-hint').textContent=demo?'Example card':notes.every(Boolean)?'Your card':'Fill in all three lines to save';
  }
  function fill(items){
    lines.forEach((el,i)=>el.value=items[i]);
    render();
  }
  get('example-card').onclick=()=>{
    if(lines.some((field,i)=>field.value.trim()&&field.value!==examples[i])&&!confirm('Replace your three lines with the example?'))return;
    fill(examples);
  };
  get('clear-card').onclick=()=>{
    count.value='1000';mode.value='days';fill(['','','']);lines[0].focus();
  };
  function warn(field,message){
    get('card-warning').textContent=message;
    field.setAttribute('aria-invalid','true');
    field.setAttribute('aria-describedby','card-warning');
    field.focus();
  }
  save.onclick=async()=>{
    const {valid,notes}=data();
    if(!valid)return warn(count,'Enter a whole number of days from 1 to 9,999,999.');
    const empty=notes.indexOf('');
    if(empty!==-1)return warn(lines[empty],'Complete all three lines or choose “Try an example”.');
    save.disabled=true;
    try{
      render();
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(!blob)throw new Error('missing PNG');
      const a=document.createElement('a');
      a.href=URL.createObjectURL(blob);a.download='friendship-memories.png';
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      get('card-status').textContent='Card ready. Check your downloads.';
    }catch{get('card-status').textContent='Couldn’t save the image. Take a screenshot of the preview instead.';}
    finally{save.disabled=false;}
  };
  studio.addEventListener('input',render);
  mode.addEventListener('change',render);
  studio.hidden=false;
  render();
  document.fonts.ready.then(render);
  const svg=document.querySelector('.art svg').cloneNode(true);
  svg.prepend(document.querySelector('.defs').cloneNode(true));
  svg.setAttribute('width','684');svg.setAttribute('height','396');
  const img=new Image();
  img.onload=()=>{art=img;render();};
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
})();
