/* Progressive enhancement. The research archive itself lives in index.html. */
(() => {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
  const icon = name => '<svg class="icon '+ name +'" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  const page = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const theme = $('#theme'), meta = $('meta[name=theme-color]');
  const eLink = $('.email a').textContent.trim();
  function colorMode() {
    let night = page.dataset.theme === 'dark';
    theme.setAttribute('aria-label',night ? 'Switch to light mode' : 'Switch to dark mode');
    theme.title = theme.getAttribute('aria-label');
    meta.content = night ? '#111a2a' : '#ffffff';
  }
  colorMode();
  theme.addEventListener('click', () => {
    const change = () => {
      const next = page.dataset.theme === 'dark' ? 'light' : 'dark';
      page.dataset.theme = next;
      try {localStorage.setItem('yl-theme', next);} catch {}
      colorMode(); window.dispatchEvent(new Event('themechange'));
    };
    change();
  });
  const clock = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function tick(){ $('.local-time').textContent=clock.format(new Date()); }
  tick();setInterval(tick,10000);
  let toastTimer;
  function toast(message){
    clearTimeout(toastTimer);
    const box = $('.toast');
    box.textContent = message;
    box.classList.add('show');
    toastTimer = setTimeout(()=>box.classList.remove('show'),2300);
  }
  async function copyValue(value) {
    try { await navigator.clipboard.writeText(value); return true; }
    catch {
      const tmp=document.createElement('textarea');
      tmp.value=value;tmp.style.cssText='position:fixed;top:0;opacity:0;pointer-events:none;';
      const old=document.activeElement;
      ($('dialog[open]') || document.body).append(tmp);tmp.select();
      let ok = false;
      try {ok=document.execCommand('copy');} catch {}
      tmp.remove();old?.focus({preventScroll:true});return ok;
    }
  }
  const copyEmail = $('.copy-email');
  let emailTimer;
  copyEmail.onclick=async()=>{
    if(await copyValue(eLink)) {
      clearTimeout(emailTimer);
      copyEmail.innerHTML=icon('check');copyEmail.dataset.tip='Copied';toast('Email address copied');
      emailTimer=setTimeout(()=>{copyEmail.innerHTML=icon('copy');copyEmail.dataset.tip='Copy email';},1800);
    } else {
      const r=document.createRange();r.selectNodeContents($('.email a'));
      const selection=getSelection();selection.removeAllRanges();selection.addRange(r);
      toast('Email selected. Copy it with your device’s copy command.');
    }
  };
  const nav = $('nav'), menu = $('.mobile-nav'), track = $('.track');
  const navs = $$('nav a'), sections = $$('main>section');
  function menuOpen(open) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  }
  menu.onclick=event=>{
    const opening=!nav.classList.contains('open');
    menuOpen(opening);
    if(opening && event.detail===0)navs[0].focus({preventScroll:true});
  };
  function underline(link){
    if(!link)return;
    track.style.width = link.offsetWidth+'px';
    track.style.transform='translateX('+link.offsetLeft+'px)';
  }
  function spy(){
    const threshold = $('.topbar').offsetHeight+Math.min(innerHeight*.18,135);
    const now=sections.filter(s=>s.getBoundingClientRect().top<=threshold).pop()||sections[0];
    let section=now.id;
    if(scrollY+innerHeight >= page.scrollHeight-4) {
      const target=document.getElementById(location.hash.slice(1));
      section=target?.closest('#experience') && $('#experience').getBoundingClientRect().top>=30 ? 'experience' : 'service';
    }
    navs.forEach(a=>{
      if(a.hash==='#'+section) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    underline($('a[aria-current]',nav));
  }
  let updating=false;
  function requestSpy(){
    if(!updating)requestAnimationFrame(()=>{spy();updating=false;});
    updating=true;
  }
  window.addEventListener('scroll',requestSpy,{passive:true});
  window.addEventListener('resize',()=>{if(innerWidth>800)menuOpen(false);requestSpy();});
  document.fonts.ready.then(requestSpy);
  spy();
  const moreNews = $('#more-news');
  function expandNews(show){
    $('#events').classList.toggle('open',show);
    moreNews.setAttribute('aria-expanded',String(show));
    $('span',moreNews).textContent=show?'Show less':'View all news';
    requestSpy();
  }
  moreNews.onclick=()=>expandNews(moreNews.getAttribute('aria-expanded')==='false');
  const papers=$$('#papers article'), filters=$('#filters'), trigger=$('.filter-button');
  const buttons=$$('[data-view]'), allBtn=$('#all-pubs'), results=$('.filter-results');
  let view='picks', selection={};
  const total=papers.length;
  $('span',buttons[1]).textContent=String(total);
  const applies=(a,q)=>(!q.year||q.year===a.dataset.year)&&(!q.area||q.area===a.dataset.topic)&&(!q.code||!!$('.paper-actions .github',a));
  const state=()=>Object.fromEntries(new FormData(filters));
  function countResults(){
    let n=papers.filter(a=>applies(a,state())).length, submit=$('button[type=submit]',filters);
    submit.disabled=!n;
    submit.textContent=!n?'No matching publications':'Show '+n+(n===1?' publication':' publications');
  }
  function filterOpen(open,focus=false){
    filters.hidden=!open;trigger.setAttribute('aria-expanded',String(open));
    if(!open)return;
    filters.elements.area.value=selection.area||'';
    filters.elements.year.value=selection.year||'';
    filters.elements.code.checked=!!selection.code;
    countResults();
    if(focus) filters.elements.area.focus({preventScroll:true});
    if(filters.getBoundingClientRect().bottom>innerHeight-10) {
      $('#publications').scrollIntoView({block:'start'});
    }
  }
  trigger.onclick=e=>filterOpen(filters.hidden,e.detail===0);
  filters.oninput=countResults;
  filters.onreset=()=>requestAnimationFrame(countResults);
  filters.onsubmit=e=>{
    e.preventDefault();
    const q=state();
    setView('all',q);trigger.focus({preventScroll:true});
  };
  function setView(next,q={},animate=true){
    view=next;selection=q;filterOpen(false);
    const all=next==='all', active=!!(q.area||q.year||q.code);
    $('#papers').classList.toggle('all',all);
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===next)));
    let n=0;
    papers.forEach((a)=>{
      a.hidden = !applies(a,q);
      if(!a.hidden && (all||a.dataset.pick==='1')){
        if(animate&&!motion.matches) a.animate([{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:210,delay:Math.min(5,n)*22,easing:'ease-out'});
        n++;
      }
    });
    $('.end-pubs span').hidden=!papers.some(a=>a.getClientRects().length&&$('sup',a));
    $('#count').textContent=n+(n===1?' publication shown':' publications shown');
    results.hidden=!active;trigger.classList.toggle('active',active);
    $('span',results).textContent=[n+(n===1?' paper':' papers'),q.area,q.year,q.code?'code available':''].filter(Boolean).join(', ');
    allBtn.innerHTML=(!all||active?'View all '+papers.length+' publications':'Show selected publications')+icon('down');
    allBtn.classList.toggle('collapse',all&&!active);
    requestSpy();
  }
  setView('picks',{},false);
  buttons.forEach(b=>b.onclick=()=>setView(b.dataset.view));
  $('button',results).onclick=()=>{setView('all');trigger.focus({preventScroll:true});};
  allBtn.onclick=()=>{
    const goToAll=view!=='all'||!results.hidden;
    setView(goToAll?'all':'picks');
    $('#publications').scrollIntoView({block:'start'});
    $(goToAll?'[data-view=all]':'[data-view=picks]').focus({preventScroll:true});
  };
  function exp(type,animate=true) {
    for(const el of $$('[data-exp]')) {
      const active=el.dataset.exp===type;
      el.setAttribute('aria-pressed',String(active));
      const box=$('#'+el.dataset.exp);box.hidden=!active;
      box.classList.toggle('shown',active);
      if(active&&animate&&!motion.matches)box.animate([{opacity:.15,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:240});
    }
    requestSpy();
  }
  $$('[data-exp]').forEach(b=>b.onclick=()=>exp(b.dataset.exp));
  exp('industry',false);
  $$('.segments').forEach(group=>group.addEventListener('keydown',e=>{
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
    e.preventDefault();const other=$$('button',group).find(b=>b!==document.activeElement);
    other.focus({preventScroll:true});other.click();
  }));
  function summary(pub,show){
    $('.summary',pub).setAttribute('aria-expanded',String(show));
    $('.summary-text',pub).inert=!show;
  }
  for(const a of papers){
    // Compact a long byline on small screens, keeping a single source for full citation data.
    const authors=$('.authors',a);
    const names=authors.textContent.split(', ');
    const authorIndex=names.findIndex(n=>n.includes('Yangfu Li'));
    function writeAuthors(target,count){
      target.replaceChildren();
      names.slice(0,count).forEach((name,i)=>{
        if(i)target.append(', ');
        const author=document.createElement(i===authorIndex?'strong':'span');
        author.className='author-name';
        author.textContent=name.replace('*','');
        if(name.includes('*')){
          const star=document.createElement('sup');star.textContent='*';author.append(star);
        }
        target.append(author);
      });
    }
    writeAuthors(authors,names.length);
    if(names.length>6){
      const preview=document.createElement('div'), displayed=document.createElement('span'), toggle=document.createElement('button');
      preview.className='author-preview';
      displayed.id='byline-'+a.id;
      toggle.type='button'; toggle.setAttribute('aria-controls',displayed.id);
      function renderNames(all){
        const n=all?names.length:Math.max(2,authorIndex+1);
        writeAuthors(displayed,n);
        toggle.innerHTML=(all?'Show fewer':'+'+(names.length-n)+' more')+icon('down');
        toggle.setAttribute('aria-label',all?'Show fewer authors':'Show all '+names.length+' authors');
        toggle.setAttribute('aria-expanded',String(all));
      }
      toggle.onclick=()=>renderNames(toggle.getAttribute('aria-expanded')==='false');
      renderNames(false);preview.append(displayed,' ',toggle);authors.before(preview);
    }
    summary(a,false);
    $('.summary',a).onclick=()=>summary(a,$('.summary',a).getAttribute('aria-expanded')!=='true');
    $('.cite',a).onclick=()=>cite(a);
  }
  function navigate(id,{detail=false,push=true,focus=true}={}) {
    const el=document.getElementById(id);
    if(!el)return;
    menuOpen(false);filterOpen(false);
    if(el.matches('.pub')){
      if(!el.getClientRects().length)setView('all',{},false);
      if(detail)summary(el,true);
    }
    if(el.closest('#education'))exp('education');
    if(el.closest('#industry'))exp('industry');
    if(id==='service')$('.awards').open=true;
    if(detail&&id==='news')expandNews(true);
    if(push&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
    if(focus){
      const dest=el.querySelector('h2,h3,h1')||el;
      dest.tabIndex=-1;dest.focus({preventScroll:true});
    }
    el.scrollIntoView({block:'start',behavior:!push||motion.matches?'instant':'smooth'});
    if(el.matches('.pub,.exp')){
      el.classList.remove('spotlight');
      requestAnimationFrame(()=>el.classList.add('spotlight'));
    }
    requestSpy();
  }
  document.addEventListener('click',e=>{
    if(!e.target.closest('.filter-wrap'))filterOpen(false);
    if(!e.target.closest('nav,.mobile-nav'))menuOpen(false);
    const link=e.target.closest('a[href^="#"]');
    if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
    e.preventDefault();navigate(link.hash.slice(1));
  });
  document.addEventListener('focusin',e=>{
    if(!e.target.closest('.filter-wrap'))filterOpen(false);
    if(!e.target.closest('nav,.mobile-nav'))menuOpen(false);
  });
  window.addEventListener('popstate',()=>navigate(location.hash.slice(1)||'about',{push:false,focus:false}));
  if(location.hash)navigate(location.hash.slice(1),{push:false,focus:false});
  const citeDialog=$('#citation');let bibFile,copyTimer;
  function cite(a){
    const year=a.dataset.year, venue=a.dataset.venue, slug=a.id, title=$('h3',a).textContent;
    const url=$('.paper-actions a',a).getAttribute('href');
    const authors=$('.authors',a).textContent.replaceAll('*','').split(', ');
    const surname=authors[0].split(' ').pop().toLowerCase();
    const preprint=venue==='arXiv';
    const journal=venue.includes('Transactions')||preprint;
    const texTitle=title.replaceAll('²','$^2$').replace('1 + 1 < 1', '$1 + 1 < 1$');
    const fields={
      title:'{'+texTitle+'}',author:authors.join(' and '),
      [journal?'journal':'booktitle']:preprint?'arXiv preprint arXiv:'+url.split('/').pop():venue,
      year,url
    };
    const bib='@'+(journal?'article':'inproceedings')+'{'+surname+year+slug+',\n'+
       Object.entries(fields).map(([k,v])=>'  '+k+' = {'+v+'}').join(',\n')+'\n}';
    $('.reference-title',citeDialog).textContent=title;
    $('pre',citeDialog).textContent=bib;
    const save=$('a',citeDialog);
    bibFile=URL.createObjectURL(new Blob([bib+'\n'],{type:'application/x-bibtex'}));
    save.href=bibFile;save.download=slug+'.bib';
    const copy=$('.primary',citeDialog);const initial=()=>copy.innerHTML=icon('copy')+'Copy BibTeX';
    clearTimeout(copyTimer);initial();
    copy.onclick=async()=>{
      if(await copyValue(bib)){
        copy.innerHTML=icon('check')+'Copied';clearTimeout(copyTimer);copyTimer=setTimeout(initial,2000);
      } else {
        const r=document.createRange();r.selectNodeContents($('pre',citeDialog));
        getSelection().removeAllRanges();getSelection().addRange(r);copy.textContent='Text selected';
      }
    };
    citeDialog.showModal();$('pre',citeDialog).scrollTop=0;
  }
  citeDialog.onclose=()=>URL.revokeObjectURL(bibFile);
  $('.portrait').onclick=e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();$('#photo').showModal();}};
  $$('dialog').forEach(d=>{
    $('.dismiss',d).onclick=()=>d.close();
    d.onclick=e=>{
      const b=d.getBoundingClientRect();
      if(e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close();
    };
  });
  // The same index drives keyboard search, mobile search and fragment links.
  const finder=$('#finder'), query=$('input',finder), list=$('#suggestions');
  const items=[
    ...navs.map(a=>({target:a.hash.slice(1),label:a.textContent,kind:'Section',icon:'list',terms:a.hash==='#about'?'contact email Shanghai Yangfu Li 李杨福':a.hash==='#service'?$('#service').textContent+' review awards services':a.hash==='#news'?$('#events').textContent:'section'})),
    ...papers.map(a=>({target:a.id,label:$('h3',a).textContent,kind:$('.venue',a).textContent,icon:'paper',terms:[a.dataset.name,a.dataset.topic,a.dataset.venue,$('.authors',a).textContent,$('.summary-text',a).textContent].join(' ')})),
    ...$$('.exp').map(a=>({target:a.id,kind:a.closest('#industry')?'Industry':'Education',label:$('h3',a).innerText.replace(/\s+/g,' ').trim(),icon:'cap',terms:a.textContent})),
    {target:'city',kind:'Game',label:'Star Catch on the Bund',icon:'game',terms:'shanghai pixel cat play jump'}
  ];
  const clean=value=>value.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const index=items.map(item=>({...item,keywords:clean([item.label,item.kind,item.terms,item.target].join(' '))}));
  let match=[],cursor=0;
  function choose(i,scroll){
    if(!match.length)return;
    cursor=(i+match.length)%match.length;
    Array.from(list.children).forEach((btn,n)=>btn.setAttribute('aria-selected',String(n===cursor)));
    const active=list.children[cursor];
    query.setAttribute('aria-activedescendant',active.id);
    if(scroll)active.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function visit(i){
    if(!match[i])return;
    finder.close();
    const target=match[i].target;
    navigate(target,{detail:true});
    if(target==='city')$('.play').focus({preventScroll:true});
  }
  function search(){
    const q=clean(query.value), words=q.split(' ');
    match=q?index.filter(it=>words.every(w=>it.keywords.includes(w))).sort((a,b)=>{
      const rank=x=>Number(clean(x.label).includes(q))*3+Number(x.target.includes(q))*2+Number(clean(x.kind).includes(q));
      return rank(b)-rank(a);
    }):index.slice(0,5);
    list.replaceChildren();query.removeAttribute('aria-activedescendant');
    $('.results-label').textContent=q?match.length+(match.length===1?' result':' results'):'Jump to a section';
    $('#found').textContent=$('.results-label').textContent;
    match.forEach((item,i)=>{
      const btn=document.createElement('button');
      btn.type='button';btn.id='result-'+i;btn.tabIndex=-1;btn.setAttribute('role','option');
      btn.innerHTML=icon(item.icon)+'<span></span><small></small>';
      $('span',btn).textContent=item.label;$('small',btn).textContent=item.kind;
      btn.onclick=()=>visit(i);btn.onpointermove=()=>choose(i,false);
      list.append(btn);
    });
    if(!match.length){const p=document.createElement('p');p.textContent='Try a title, author, venue or year.';list.append(p);}
    list.scrollTop=0;choose(0,false);
  }
  function openSearch(){
    if($('dialog[open]'))return;
    menuOpen(false);filterOpen(false);query.value='';search();finder.showModal();query.focus();
  }
  if(!/Mac|iPhone|iPad/.test(navigator.platform))$('.find-trigger kbd').textContent='Ctrl K';
  $('.find-trigger').onclick=openSearch;query.oninput=search;
  query.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Enter'){e.preventDefault();visit(cursor);}
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();choose(cursor+(e.key==='ArrowUp'?-1:1),true);}
  };
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.isComposing)return;
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault();finder.open?finder.close():openSearch();return;
    }
    if(e.key==='Escape'&&!$('dialog[open]')){
      if(!filters.hidden){filterOpen(false);trigger.focus();}
      else if(nav.classList.contains('open')){menuOpen(false);menu.focus();}
    }
  });
})();
