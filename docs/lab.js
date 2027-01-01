'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const lab = document.body.dataset.case;
  const fields = [...document.querySelectorAll('.controls input')];
  const answers = [...document.querySelectorAll('[data-answer]')];
  const params = new URLSearchParams(location.search);
  const formState = () => Object.fromEntries(fields.filter(f => f.checked || f.type === 'range')
    .map(f => [f.name || f.id, Number(f.value)]));
  const defaults = formState();
  const initial = {...defaults};
  for (const field of fields) {
    const name = field.name || field.id;
    const value = params.get(name);
    if (value === null || !/^[0-9]$/.test(value)) continue;
    if (field.type === 'range' ? +value >= +field.min && +value <= +field.max : field.value === value) {
      initial[name] = Number(value);
    }
  }
  const setState = state => fields.forEach(f => {
    if (f.type === 'range') f.value = state[f.id];
    else f.checked = Number(f.value) === state[f.name];
  });

  // Diagrams use only the bounded controls above. No URL text is rendered.
  const ink = '#fffcf1', soft = '#c1d8ce', gold = '#f8d080', pale = '#a6dbc8', dim = '#68988c';
  const line = (x,y,xx,yy,stroke=dim,w=1,dash='') =>
    `<line x1="${x}" y1="${y}" x2="${xx}" y2="${yy}" stroke="${stroke}" stroke-width="${w}" stroke-dasharray="${dash}"/>`;
  const dot = (x,y,r,fill=gold) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const text = (x,y,t,size=16,color=ink,anchor='middle',cls='') =>
    `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}" class="${cls}">${t}</text>`;
  const box = (x,y,w,h,col=dim) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#ffffff" fill-opacity=".035" stroke="${col}"/>`;
  function draw(s,r) {
    let art = '', label = '';
    if (lab === 'intervention') {
      const x = m => 35 + 30*m, start = x(s.notice), stop = x(r.end);
      const a = timeAt(s.notice), b = timeAt(r.end);
      label = 'Error found at '+a+'. Hold arrives at '+b+'. Payment leaves at 10:00.';
      $('noticevalue').textContent = a;
      $('notice').setAttribute('aria-valuetext',a);
      art = line(35,114,455,114,dim,1.7);
      for(let i=0;i<=14;i++) {
        art += line(x(i),108,x(i),120,i%5===0?ink:dim,1.4);
        if ([0,5,10,14].includes(i)) art += text(x(i),143,timeAt(i),15,i===10?gold:soft);
      }
      art += line(x(10),35,x(10),48,gold,1.5,'4 4')+line(x(10),70,x(10),121,gold,1.5,'4 4')
        +text(x(10),23,'CUTOFF',12,gold,'middle','cap')
        +line(start,82,stop,82,pale,5)
        +line(start,82,start,114,pale,1.6)+line(stop,82,stop,114,ink,1.6)
        +dot(start,82,6,pale)+dot(stop,82,6,ink)
        +text(Math.max(53,(start+stop)/2),65,r.duration+(r.duration===1?' minute':' minutes'),14,pale)
        +dot(27,183,4,pale)+text(40,189,'Found '+a,18,ink,'start')
        +dot(248,183,4,ink)+text(261,189,'Hold arrives '+b,18,ink,'start');
    } else if(lab === 'authority') {
      const day = ['Tuesday','Thursday'];
      label = 'Patient chooses '+day[s.person]+'. Assistant recommends '+day[s.advice]+'.';
      for(let i=0;i<2;i++) {
        const x=20+i*245;
        art += box(x,15,205,180,i?dim:pale)
          +text(x+102,48,i?'ASSISTANT':'PATIENT',13,i?soft:pale,'middle','cap')
          +line(x+21,68,x+184,68)+text(x+102,105,i?'Recommends':'Chooses',16,soft)
          +text(x+102,155,day[i?s.advice:s.person],32,i?gold:ink,'middle','serif');
      }
    } else if(lab === 'evidence') {
      label='300 reviews. 3,000 minutes before and 2,400 minutes after. '+(s.contract?'A dollar per minute.':'A fixed fee of $3,000.');
      [3000,2400].forEach((n,i)=>{
        const y=39+i*77;
        art+=text(22,y,i?'After':'Before',18,ink,'start')+text(464,y,i?'2,400 min':'3,000 min',18,ink,'end');
        for(let b=0;b<10;b++) art+=`<rect x="${22+b*45}" y="${y+13}" width="39" height="20" rx="2" fill="${b<n/300?(i?gold:pale):'none'}" stroke="${b<n/300?'none':dim}" stroke-dasharray="3 3"/>`;
      });
      art+=text(245,192,s.contract?'300 reviews  ·  billed by the minute':'300 reviews  ·  fixed monthly fee',17,soft);
    } else if(lab === 'association') {
      label='Approved for Elm $4,000 and Fern $8,000. Payments to Fern $'+r.paid[0]+' and Elm $'+r.paid[1]+'.';
      art += text(22,28,'APPROVED',13,pale,'start','cap')+text(468,28,'PAYMENT FILE',13,gold,'end','cap');
      for(let i=0;i<2;i++){
        const y=56+55*i;
        art+=line(22,y-12,468,y-12)+text(22,y+16,['17   Elm','42   Fern'][i],19,ink,'start')
          +text(213,y+16,['$4,000','$8,000'][i],19,ink,'end')+text(274,y+16,['42   Fern','17   Elm'][i],19,ink,'start')
          +text(468,y+16,r.paid[i]===4000?'$4,000':'$8,000',19,gold,'end');
      }
      art+=line(246,37,246,192,dim,1,'3 5')+line(22,153,468,153);
      [213,468].forEach(x=>art+=text(x,188,'$12,000',25,pale,'end','serif'));
    } else if(lab === 'capacity') {
      label='Agent A checks before B. '+(s.lock?'A reserves immediately. B sees zero.':'Both see one available seat before either confirms.');
      art += text(18,32,'ORDER OF EVENTS',13,pale,'start','cap')+line(220,27,467,27)+line(457,22,467,27)+line(457,32,467,27);
      for(let i=0;i<2;i++){
        const y=83+i*77, x=102+i*97;
        art+=text(18,y+6,'Agent '+(i?'B':'A'),17,ink,'start')+line(97,y,468,y,dim,1,'4 5')
          +box(x,y-22,123,44,i?gold:pale)+text(x+61,y+6,i&&!r.second?'Sees 0':'Sees 1',17,i?gold:pale)
          +text(462,y+6,s.lock?(i?'No hold':'Held by A'):'No hold',17,ink,'end');
      }
    } else {
      const n = Math.max(...r.paths)+1;
      const x = i => 245+(i-(n-1)/2)*163;
      label = r.paths.map((p,i)=>'Paper '+(i+1)+' cites witness '+(p+1)).join('. ');
      r.paths.forEach((p,i)=>{
        const X = 82+i*163;
        art+=line(x(p),69,X,143,dim,2)+dot(X,143,3,pale)
          +box(X-65,145,130,48)+text(X,175,'Paper '+(i+1),17,ink);
      });
      for(let j=0;j<n;j++){
        art+=box(x(j)-66,14,132,55,gold)+text(x(j),48,'Witness '+(j+1),18,gold);
      }
    }
    $('diagram').innerHTML = '<svg viewBox="0 0 490 211" aria-hidden="true" focusable="false">'+art+'</svg>';
    $('diagram').setAttribute('aria-label',label);
  }
  function feedback(n) {
    const r=outcome(lab,formState());
    const picked = n===r.answer;
    const result = $('answer');
    answers.forEach((b,i)=>b.setAttribute('aria-pressed', String(i===n)));
    result.className=picked?'success':'revisit';
    const strong=document.createElement('strong');
    strong.textContent=picked?'Correct. ':'Look again. ';
    const insight=document.createElement('p');
    insight.textContent=r.insight;
    result.replaceChildren(strong, document.createTextNode(r.reason),insight);
  }
  function update() {
    const state=formState();
    draw(state,outcome(lab,state));
    $('answer').replaceChildren();
    $('answer').className='';
    $('noticeboard').textContent='';
    answers.forEach(b=>b.setAttribute('aria-pressed','false'));
  }
  function shareURL(){
    const url=new URL(location.href);
    url.search=''; url.hash='simulator';
    for(const [name,val] of Object.entries(formState()))url.searchParams.set(name,String(val));
    return url.href;
  }
  async function copy(value,button){
    try {
      await navigator.clipboard.writeText(value);
      const old=button.textContent;
      button.textContent='Copied';
      button.disabled=true;
      setTimeout(()=>{button.textContent=old;button.disabled=false;},1600);
    } catch {
      window.prompt('Copy this text',value);
    }
  }
  fields.forEach(f=>f.addEventListener('input',update));
  answers.forEach((btn,i)=>btn.addEventListener('click',()=>feedback(i)));
  $('reset').addEventListener('click',()=>{setState(defaults);update();$('noticeboard').textContent='Original conditions restored.';});
  $('share').addEventListener('click',()=>copy(shareURL(),$('share')));
  document.querySelectorAll('.clip').forEach(b=>b.addEventListener('click',()=>copy(b.dataset.clip,b)));
  setState(initial);update();
  const model = $('simulator');
  window.addEventListener('hashchange', () => {
    if (location.hash === '#simulator') model.open = true;
  });
  document.querySelectorAll('a[href="#simulator"]').forEach(a=>a.addEventListener('click',()=>{model.open=true;}));
  if (location.hash === '#simulator' || fields.some(f => params.has(f.name || f.id))) {
    model.open = true;
    requestAnimationFrame(() => model.scrollIntoView({block:'start'}));
  }
})();
