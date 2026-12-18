/* The Bund at 31°14′N. Draw at logical pixel resolution, including depth layers. */
(() => {
  'use strict';
  const root = document.getElementById('city');
  const canvas = document.getElementById('skyline');
  if (!canvas || !canvas.getContext('2d')) return;
  const W = 292, H = 168, floor = 149, pos = 65;
  const screen = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let ink, s, night, seed, layers, active = true, frame = 0, time = 0, last = 0, mx = 0, gaze = 0;
  const rand = n => Math.floor(((seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*n);
  const r = Math.round, min = Math.min, max = Math.max;
  const col = (light, dark) => night ? dark : light;
  const box = (x,y,w,h,c) => {s.fillStyle = c; s.fillRect(r(x), r(y), r(w), r(h));};
  const dot = (x,y,c) => box(x,y,1,1,c);
  const line = (a,b,x,y,c,w=1) => {
    let d = max(1,Math.abs(x-a),Math.abs(y-b));
    for(let j=0; j<=d; j++) box(a+(x-a)*j/d,b+(y-b)*j/d,w,w,c);
  };
  function oval(x,y,w,h,c) {
    for(let i=-h;i<=h;i++){
      let a=r(w*Math.sqrt(1-(i*i)/((h+.1)*(h+.1)))); box(x-a,y+i,a*2+1,1,c);
    }
  }
  function layer(draw) {
    const obj = document.createElement('canvas');
    obj.width = W; obj.height = H;
    s = obj.getContext('2d'); draw(); return obj;
  }
  function cloud(x,y,scale) {
    const shade = col('#dceafe','#293855'), base=col('#edf5ff','#222f48'), light=col('#f6fbff','#2c3c59');
    const rect = (a,b,w,h,c)=>box(x+a*scale,y+b*scale,w*scale,h*scale,c);
    [[0,0,75,2],[7,-3,59,4],[12,-5,14,3],[19,-8,19,5],[25,-12,20,10],[27,-14,16,2],[31,-16,8,2],[42,-9,10,7],[46,-6,13,4],[50,-8,6,2],[60,-3,10,3]].forEach(d=>rect(...d,base));
    [[6,0,28,1],[41,0,29,1],[14,-3,9,1],[25,-9,3,3],[29,-12,7,1],[28,-2,9,1],[53,-4,6,1],[62,4,13,1],[-6,3,8,1],[21,3,7,1]].forEach(d=>rect(...d,shade));
    [[30,-13,10,3],[28,-11,14,2],[24,-7,6,3],[15,-2,6,2],[44,-4,7,3]].forEach(d=>rect(...d,light));
  }
  function sun() {
    const x=89,y=70;
    if(night){
      oval(x,y,19,19,'#ffe8b0');oval(x+7,y-5,17,17,'#111a2a');
      for(let i=0;i<78;i++) dot(23+rand(244),8+rand(76),rand(6)?'#53668b':'#eddda8');
    } else {
      oval(x,y,25,25,'#ffdd8e');
      for(let j=0;j<26;j++){
        const w=r(Math.sqrt(629-j*j));
        box(x-w,y+j,2*w+1,1,j<7?'#ffda87':j<14?'#ffd27c':'#ffca75');
      }
      box(x-21,80,44,1,'#ffdf98');box(x-16,86,34,2,'#ffe9b3');
    }
  }
  function sky() {
    sun();cloud(11,75,.85);cloud(112,47,.62);cloud(209,59,.9);cloud(103,76,1.12);
    const air=col('#ddebfb','#293a56');
    for(const [x,y,w] of [[104,62,17],[229,34,20],[23,82,22],[71,30,7],[57,31,10],[42,47,12],[36,49,9],[256,91,22],[179,24,7],[51,78,32],[63,76,14],[43,86,45],[91,91,25],[250,86,12],[260,84,15],[222,36,19]]) box(x,y,w,1,air);
  }
  function block(x,y,w,t,style=0) {
    let h=118-y, a=ink[t], b=ink[t+1], c=ink[t-1], side=max(2,r(w*.33));
    box(x,y,w,h,a);box(x+w-side,y,side,h,b);box(x,y,w-side,1,c);
    if(style%2===1){ box(x+2,y-2,w-4,2,a); box(x+3,y-3,2,1,b); }
    if(style===3 || style===4) {
      box(x+2,y-6,1,6,b);
      box(x+4,y-4,1,4,b);
    }
    if(style===4||style===2){
      for(let i=1;i<w;i+=3) box(x+i,y+1,1,h-1,(i<w-side?c:a));
    } else {
      for(let k=y+3;k<118;k+=3){
        box(x,k,w-side,1,c);
        if(style===3) box(x+w-side,k,side,1,a);
      }
      if(w>9) box(x+3,y+1,1,h-1,a);
    }
    if(night) for(let i=0;i<w*h*.04;i++) box(x+1+rand(w-2),y+1+rand(h-1),1,1,rand(4)?'#91c6f0':'#ffda8d');
  }
  function pearl(x){
    const red=col('#b9525f','#b14469'),coral=col('#ea7d78','#e57483'),light=col('#ffb8a0','#ffbd9f'), shadow=ink[8], steel=ink[6], bright=ink[1];
    function sphere(y,w,h) {
      oval(x,y,w,h,shadow);oval(x,y-1,w,h-1,red);oval(x-1,y-2,w-1,h-2,coral);
      oval(x-r(w*.38),y-r(h*.46),r(w*.32),r(h*.21),light);
      box(x-w,y,2*w+1,1,shadow);box(x-w+1,y+1,w*2-2,1,bright);
      for(let k=-w+2;k<w-1;k+=3) dot(x+k,y+1,steel);
      box(x-w+1,y-2,w+1,1,light);
    }
    for(let side of [-1,1]) {
      line(x+side*3,97,x+side*15,119,shadow,3);
      line(x+side*3,97,x+side*15,119,ink[3],2);
    }
    for(let i of [-4,0,4]){box(x+i,57,3,60,shadow);box(x+i,57,1,58,bright);box(x+i+1,58,1,57,ink[5]);}
    for(let y=73;y<91;y+=5) {box(x-5,y,11,2,steel);box(x-5,y,6,1,ink[3]);}
    box(x,13,1,24,shadow);box(x-1,26,3,12,steel);box(x-1,25,1,11,bright);
    for(let j=15;j<34;j+=5)box(x,j,1,2,coral);
    dot(x,12,red);box(x-2,35,5,19,shadow);box(x-2,35,2,19,ink[3]);
    oval(x,37,3,3,red);box(x-3,36,6,1,light);box(x-3,38,7,1,shadow);
    sphere(59,9,9);sphere(98,13,12);
  }
  function tower(){
    // Shanghai Tower: vary both glass faces along the rotating contour.
    for(let y=10;y<115;y++){
      let t=(y-10)/105;
      let l=r(195-10*t+1.8*Math.sin(t*5)), w=r(11+15*t),
          seam=r(w*(.71-.43*Math.sin(t*4.3)));
      box(l,y,w,1,ink[6]);box(l+1,y,seam,1,ink[3]);box(l+seam,y,w-seam,1,ink[5]);
      box(l+1,y,1,1,ink[1]);box(l+w-2,y,2,1,ink[7]);box(l+seam,y,1,1,ink[1]);
      for(let i=3;i<w-1;i+=3)dot(l+i,y,ink[i<seam?4:6]);
      if(y%3===0) box(l+2,y,seam-1,1,ink[2]);
      if(y%11===5)box(l,y,w,1,ink[5]);
      if(night && rand(3))dot(l+1+rand(w-2),y,'#ffdfa0');
    }
    box(196,9,9,1,ink[5]);box(198,8,6,1,ink[5]);box(198,10,6,1,ink[1]);
    // World Financial Center with trapezoid aperture.
    for(let j=0;j<83;j++) {
      let x=217-r(j*.064), w=13+r(j*.118), y=j+32, l=r(2+j*.14);
      box(x,y,w,1,ink[7]);box(x+1,y,l,1,ink[4]);box(x+l+1,y,1,1,ink[2]);box(x+w-2,y,1,1,ink[5]);
      if(y%3===0)box(x+l+2,y,w-l-4,1,ink[6]);
      if(j>=3&&j<12) { let a=r((j-3)/5);box(219+a,y,9-a*2,1,col('#fcfdff','#152139')); }
    }
    box(217,32,13,2,ink[5]);box(217,32,9,1,ink[3]);
    // Jin Mao Tower.
    let x=169;
    box(x,35,1,39,ink[8]);box(x-1,42,3,12,ink[6]);box(x-2,47,5,5,ink[5]);
    for(let j=0;j<12;j++){
      let w=3+Math.floor(j*.71),y=50+j*5;
      box(x-w,y,2*w+1,6,ink[7]);box(x-w,y,w,5,ink[4]);
      for(let k=-w+1;k<w;k+=3)box(x+k,y+1,1,5,ink[k<0?2:5]);
      box(x-w,y,w*2+1,1,ink[8]);box(x-w,y+1,w*2+1,1,ink[2]);
    }
  }
  function city(){
    for(let i=14;i<280;){
      let h=r(Math.sin((i-14)*Math.PI/266)*(13+rand(26)))+2,w=5+rand(9);
      box(i,119-h,w,h,ink[1]);box(i+w-3,119-h,3,h,ink[2]);
      if(rand(2)) box(i+1,117-h,w-3,3,ink[1]);
      if(rand(3)==1)box(i+w-2,114-h,1,7,ink[2]);i+=w+rand(3);
    }
    [[33,107,8,2],[42,96,11,3,2],[57,102,9,4],[70,89,10,2,3],[81,91,12,3],[98,79,9,3,2],[106,91,10,4,1],[136,84,9,3,3],[147,71,13,4,2],[178,80,11,5],[227,81,11,4,1],[240,89,11,3],[252,92,9,2,2],[268,106,9,2]].forEach(a=>block(...a));
    tower();
    block(134,93,14,5,2);block(146,88,9,5,1);block(178,85,9,6,1);block(203,75,12,6,2);
    block(232,95,13,5,3); block(224,101,10,6,2);
    pearl(121);
    for(let x=29;x<266;){
      let w=6+rand(10);
      if(x<107||x>131)block(x,104+rand(10),w,4+rand(3),rand(4));x+=w+1;
    }
    for(let x=12;x<283;x+=2){
      let h=2+rand(4);box(x,121-h,3,h,ink[7]);box(x,121-h,2,1,ink[5]);
      if(rand(3)===1) dot(x,119,col('#eef7ff','#ffe69c'));
    }
    box(13,121,266,1,ink[5]);
    box(17,122,262,1,ink[1]);
    box(18,123,258,27,ink[2]);
    for(let x=20;x<276;x+=3) {
      let c=x>73&&x<109?col('#ffe8b2','#5d6a84'):ink[2+rand(3)];
      for(let j=0;j<10;j++){
        let y=rand(21);box(x+rand(6)-3,123+y,1+rand(5),1,c);
      }
    }
    for(let i=0;i<200;i++)box(24+rand(238),124+rand(24),rand(10)+1,1,rand(3)?ink[1]:ink[0]);
  }
  function garden(){
    const greens=night?['#223d52','#225064','#276371','#3e8480','#64a492','#8fc0ab']:['#2d585d','#3b7771','#519579','#72ae80','#9ccb80','#c3dd8f'];
    function bush(x,y,w,h) {
      for(let j=0;j<h;j++) {
        const a = Math.sqrt(1-(j/h)**2)*w;
        box(x-a,y-j,a*2,1,greens[j<h*.4?0:1]);
      }
      for(let j=0;j<w*h*.15;j++) {
        let dx=rand(w*2)-w, dy=r((.4+rand(62)/100)*Math.sqrt(1-(dx/w)**2)*h),
            k=min(4,r(dy/h*3)+(dx<0?1:0)+rand(2)-1);
        box(x+dx,y-dy,rand(4)+1,2,greens[k]); if(rand(2)) box(x+dx-1,y-dy+1,3,1,greens[k-1]||greens[0]);
      }
    }
    for(let q of [[21,149,13,26],[30,149,15,17],[12,148,8,12],[45,149,11,13],[86,150,14,9],[101,150,10,6],[237,150,12,8],[253,149,15,20],[271,149,15,30],[278,150,10,17],[260,149,14,14],[231,150,14,6],[36,149,8,7],[15,148,9,8]]) bush(...q);
    // Short riverside fence with stone piers.
    const metal=col('#5c777f','#466178'), edge=col('#375466','#253c56');
    for(let i=104;i<228;i+=6) box(i,140,1,9,metal);
    box(92,138,149,1,metal);box(93,139,150,1,edge);
    for(let i=90;i<246;i+=48){box(i,136,3,13,edge);box(i,136,1,12,metal);box(i-1,135,5,2,metal);}
    for(let x=9;x<283;x++){
      let y=148-rand(2);
      if((x<51||x>78)&&rand(3))box(x,y-rand(4),1,6,greens[2+rand(3)]);
      box(x,y,1,6,greens[1+rand(3)]);
      if(rand(4)===1)box(x,y-1,3,2,greens[4]);
    }
    for(let x of [12,24,29,37,47,80,87,94,101,111,129,167,188,205,221,234,242,250,257,270,278]){
      const h=rand(8)+3, y=148-h;
      box(x,y,1,h,greens[2]); box(x-2,y+3,2,1,greens[4]);
      box(x-1,y,3,1,rand(2)?'#fff9d6':'#ffca52');box(x,y-1,1,3,'#ffd35b');dot(x,y,'#f5963f');
    }
    for(let x=5;x<287;x++){
      const h=r(5*Math.sin(x*Math.PI/292))+rand(4);
      box(x,150,1,h,greens[1]);box(x,150,1,rand(3),greens[3]);
    }
    for(let i=0;i<216;i++){
      let x=14+rand(258),d=rand(6);
      box(x,152+d,rand(5)+1,rand(2)+1,greens[d>3?0:rand(3)]);
    }
    for(let x of [18,34,49,62,94,97,132,155,182,208,211,233,252,258,266]){
      let h=3+rand(6);
      box(x,153,2,h,greens[1]);box(x+1,152+h,2,2,greens[2]);dot(x+1,155+h,greens[3]);
    }
  }
  function cat(x,y,t){
    const tick = Math.floor(t*3)%16, ear=tick===4?1:0, blink=tick===0&&t!==0,
      navy=col('#172339','#070d19'),fur=col('#25344a','#152342'),light=col('#405373','#445376'), white='#fff8da';
    const p=(a,b,w,h,c=navy)=>box(x+a,y+b,w,h,c);
    const tail=r(Math.sin(t*2)*2);
    p(-16,-4,16,4);p(-19,-5,5,4);p(-21,-10,4,7);p(-22,-12+tail,4,5-tail);p(-21,-13+tail,4,3);p(-19,-14+tail,4,3);p(-20,-11+tail,1,3,light);
    p(-9,-10,17,10);p(-8,-14,15,12);p(-10,-8,3,6);p(-7,-9,5,5,fur);
    p(0,-9,5,7,fur);p(1,-2,3,2,white);p(6,-2,3,2,white);
    // Ears and cheeks
    p(-9,-24+ear,3,8);p(-8,-23+ear,3,6);p(-7,-22+ear,3,4);
    p(8,-24,3,8);p(7,-23,3,7);p(6,-22,3,4);p(-8,-21+ear,1,3,light);p(9,-21,1,3,light);
    p(-8,-19,18,8);p(-10,-17,22,5);p(-7,-20,15,2);p(-7,-11,16,1);p(-9,-12,20,1);
    p(-6,-19,12,2,fur);p(-8,-18,4,3,fur);p(-9,-16,1,2,light);
    for(let a of [-3,6]){p(a+gaze,-16+(blink?2:0),3,blink?1:3,white);if(!blink)p(a+gaze+1,-16,1,2,navy);}
    p(3+gaze,-13,1,1,'#ef9e76');
    // Blue scarf.
    p(-7,-11,15,2,'#366cf4');p(-3,-11,9,1,'#719ffc');p(-12,-10,6,2,'#346bf8');p(-15,-11,5,2,'#78a7fa');
    p(-9,-9,3,3,'#3357cc');
  }
  function star(x,y,c,large=false) {
    const a=large?5:3;
    if(large){box(x-3,y-3,7,7,'#db8524');box(x-1,y-a-1,3,2*a+3,'#db8524');box(x-a-1,y-1,2*a+3,3,'#db8524');}
    box(x-a,y,2*a+1,1,c);box(x,y-a,1,2*a+1,c);box(x-1,y-1,3,3,c);
    if(large){box(x-2,y-2,5,5,c);box(x-1,y-1,3,3,'#fff9bb');}
  }
  function ferry(x,y) {
    const c=ink[8], white=col('#fffefa','#a5bcce');
    box(x-10,y,20,2,c);box(x-8,y+2,16,1,c);
    box(x-8,y-4,15,4,white);box(x-6,y-6,7,2,white);
    box(x-3,y-8,1,3,c);box(x-2,y-8,3,2,'#ea7667');
    for(let i=-6;i<7;i+=3)box(x+i,y-3,2,2,ink[6]);
    box(x-6,y-1,13,1,'#e98068');box(x-13,y+3,25,1,white);
  }
  function build(){
    seed=7351;night=document.documentElement.dataset.theme==='dark';
    ink=night?['#a1c4d7','#53698e','#243856','#283f65','#325788','#39699a','#4b7eb1','#255081','#152d53']:['#f3f9ff','#d5e6fa','#bad7f3','#99c0e6','#77a5d9','#5f90cb','#4676b2','#385c93','#244776'];
    layers=[layer(sky),layer(city),layer(garden)];
    draw();
  }
  const play=root.querySelector('.play'),hud=root.querySelector('.hud'),prompt=root.querySelector('.game-prompt'),
        live=root.querySelector('[role=status]'),stop=root.querySelector('.stop'),scoreDisplay=root.querySelector('.score');
  let mode='idle',count=0,points=0,best=0,starX=263,starY=101,jump=0,burst=0,hit=false,elapsed=0;
  try { best=Number(localStorage.getItem('yl-river-best'))||0; } catch {}
  function updateHUD(){
    scoreDisplay.textContent='★ '+points+' / 8';
  }
  function state(next){
    mode=next; root.dataset.state=mode;
    const idle=mode==='idle';
    hud.hidden=idle;
    prompt.hidden=idle;
    play.setAttribute('aria-label',({idle:'Play Star Catch on the Bund',running:'Jump to catch the stars',paused:'Resume Star Catch',end:'Play again'})[mode]);
    prompt.textContent=({idle:'',running:'Tap or press Space to jump',paused:'Tap to resume',end:'Play again'})[mode];
    if(next==='end'){
      best=max(best,points);
      try {localStorage.setItem('yl-river-best',String(best));}catch{}
      prompt.textContent=points===8?'Perfect! Play again':'Play again';
      scoreDisplay.textContent=points+'/8, best '+best;
    }
    live.textContent=({idle:'Game closed',running:'Catch eight stars. Tap or press Space to jump. Escape to exit.',paused:'Game paused',end:'Round complete, '+points+' out of 8 stars. Best score '+best})[mode];
    draw();
  }
  function action(){
    if(mode==='running'){if(!jump) jump=.001;return;}
    if(mode!=='paused'){
      count=points=elapsed=burst=jump=0;starX=258;starY=105;hit=false;updateHUD();
    }
    state('running');startLoop();
  }
  function reset(){state('idle');play.focus({preventScroll:true});}
  function pause(){if(mode==='running')state('paused');}
  play.addEventListener('click',action);
  stop.addEventListener('click',reset);
  play.addEventListener('keydown',e=>{
    if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();if(!e.repeat)action();}
  });
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&mode!=='idle'){e.preventDefault();reset();}
    if(e.key.toLowerCase()==='p'&&mode!=='idle'&&mode!=='end') mode==='running'?pause():action();
  });
  root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))pause();});
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else startLoop();});
  function height(){return jump ? r(42*Math.sin(Math.PI*jump/.76)):0;}
  function update(dt){
    time+=dt;
    if(mode!=='running')return;
    if(jump){jump+=dt;if(jump>=.76)jump=0;}
    if(burst)burst=max(0,burst-dt);
    elapsed+=dt;
    starX-=dt*(87+count*6);
    if(!hit&&Math.abs(starX-pos)<15&&Math.abs(floor-height()-14-starY)<19){
      hit=true;points++;updateHUD();burst=.45;live.textContent=points+' stars collected';
    }
    if(starX<-6){
      if(++count===8){state('end');return;}
      starX=272;starY=[104,96,105,89,97,94,105,91][count];hit=false;
    }
  }
  function draw(){
    if(!layers)return;
    s=screen;
    const t=reduced.matches?0:time;
    s.clearRect(0,0,W,H);s.drawImage(layers[0],r(mx),0);
    let birds=[[57,48],[68,40],[76,45],[150,28],[159,21],[248,70]];
    for(let j=0;j<birds.length;j++){
      let [x,y]=birds[j];x+=r(3*Math.sin(t*.3+j));y+=r(1.6*Math.cos(t*.8+j));let slope=r(Math.sin(t*2+j));
      const c=ink[7];box(x-1,y,2,1,c);box(x-3,y-1,2,1,c);box(x+1,y-1,2,1,c);dot(x-4,y-2+slope,c);dot(x+3,y-2+slope,c);
    }
    s.drawImage(layers[1],0,0);
    ferry(146+r(39*Math.sin(t*.09)),130);
    for(let j=0;j<12;j++){
      let x=50+j*16+r(3*Math.sin(t+j)), y=126+(j*7)%12;
      box(x,y,2+r(2*Math.sin(t+j)),1,ink[0]);
    }
    s.drawImage(layers[2],0,0);
    cat(pos,floor-(mode==='running'||mode==='paused'?height():0),t);
    if(mode==='idle'){
      for(const [i,x,y] of [[1,38,99],[2,87,120],[3,242,47]]) {
        if((r(t*2)+i)%6!==0)star(x,y,col('#f2b342','#ffde8f'));
      }
    } else if(mode!=='end'){
      if(!hit)star(r(starX),starY+r(1.7*Math.sin(elapsed*4)),'#ffd64f',true);
      if(burst>0) for(let i=0;i<8;i++){
        let d=24*(1-burst/.45);
        star(r(pos+d*Math.cos(i*.785)),r(starY+d*Math.sin(i*.785)),'#ffcf4b');
      }
    }
  }
  function tick(now){
    frame=0;
    if(document.hidden||!active||(reduced.matches&&mode!=='running')){draw();return;}
    if(now-last>(mode==='running'?12:78)){
      update(min((now-last)/1000,.1));last=now;draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function startLoop(){ if(!frame){last=performance.now();frame=requestAnimationFrame(tick);} }
  if('IntersectionObserver' in window) new IntersectionObserver(entries=>{
    active=entries[0].isIntersecting;
    if(!active) pause(); else startLoop();
  }).observe(root);
  root.addEventListener('pointermove',e=>{
    if(reduced.matches||mode!=='idle'||e.pointerType!=='mouse')return;
    let rect=play.getBoundingClientRect(), p=(e.clientX-rect.left)/rect.width;
    mx=4*(p-.5);gaze=p<.2?-1:p>.3?1:0;
  });
  root.addEventListener('pointerleave',()=>{mx=gaze=0;});
  window.addEventListener('themechange',build);
  window.addEventListener('beforeprint',draw);
  reduced.addEventListener('change',()=>{mx=gaze=0;startLoop();});
  build();startLoop();
})();
