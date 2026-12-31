// Canvas coordinates are relative to a 200-unit portrait, with room for both tassels.
(() => {
  const canvas = document.querySelector('.winter-hat');
  if (!canvas) return;
  const parent = canvas.parentElement;
  const button = parent.querySelector('.winter-pull');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, PI} = Math;
  const clamp = n => Math.max(0, Math.min(1, n));
  let seed = 77;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function stroke(c, path, color, width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = c.lineJoin = 'round';
    c.stroke(path);
  }
  function dot(c, x, y, radius, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, radius, 0, PI*2);
    c.fill();
  }
  function layer(w, h, draw) {
    const image = document.createElement('canvas');
    image.width = w*3;
    image.height = h*3;
    const c = image.getContext('2d');
    c.scale(3,3);
    draw(c);
    return image;
  }
  // Cache the knitted cap and the individual strands of the fleece.
  function fluff(c, x, y, r) {
    const light = c.createRadialGradient(x-r*.25, y-r*.35, 0, x, y, r);
    light.addColorStop(0, '#fff');
    light.addColorStop(.65, '#fff5eb');
    light.addColorStop(1, '#cfafb4');
    dot(c, x, y, r, light);
    for (let i=0; i<420; i++) {
      const angle = random()*PI*2, d = Math.sqrt(random())*r;
      const u = x+cos(angle)*d, v = y+sin(angle)*d;
      const strand = new Path2D();
      strand.moveTo(u,v);
      strand.lineTo(u+cos(angle)*3, v+sin(angle)*3);
      stroke(c, strand, random()>.36 ? '#ffffffac' : '#b183811f', .55);
    }
  }
  function snowflake(c, x, y, r, color, angle) {
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    c.scale(r/8,r/8);
    const branch = new Path2D('M0 0V-8 M-2 -6L0 -4L2 -6');
    for(let i=0;i<6;i++) {
      stroke(c,branch,color,1.35);
      c.rotate(PI/3);
    }
    c.restore();
  }
  const hat = layer(200,150,c => {
    const dome = new Path2D('M21 126 Q28 57 98 57 Q166 58 179 126 Q100 92 21 126');
    const wool = c.createLinearGradient(22,0,178,0);
    ['#871a37','#ce2447','#f4515b','#d62646','#901435'].forEach((s,i)=>wool.addColorStop(i/4,s));
    c.fillStyle = wool;
    c.fill(dome);
    c.save();
    c.clip(dome);
    for(let x=15;x<190;x+=6) {
      for(let y=59;y<135;y+=4) {
        const u = 100+(x-100)*(1-.009*(110-y));
        stroke(c,new Path2D('M'+u+' '+y+'l2 2.8 2 -2.8'),'#ffb5a648',1.35);
      }
    }
    c.restore();
    fluff(c,99,53,15);
    const band = new Path2D('M22 130 Q100 93 178 130');
    stroke(c,band,'#b27f833d',26);
    stroke(c,band,'#fffbf3',23);
    for(let i=0;i<38;i++) {
      const t=i/37;
      fluff(c,22+156*t,130-74*t*(1-t),10+random()*1.4);
    }
    snowflake(c,100,86,12,'#fff6d7',0);
    for (const side of [-1,1]) {
      for (let i=0; i<3; i++) {
        dot(c,100+side*(19+i*7),87+i*1.6,1.7,'#ffe2b1');
      }
    }
  });
  const paw = layer(44,44,c => {
    fluff(c,22,22,17);
    const pad = new Path2D('M15 27 C15 24 19 20 22 20 C26 20 32 28 27 29 Q22 28 17 29 Q15 29 15 27');
    c.fillStyle='#ed8894';
    c.fill(pad);
    for(let i=-1;i<2;i++) dot(c,22+6*i,14+Math.abs(i)*2,2.5,'#fa9ca8');
  });

  // The small spiral horns sit behind the hinged ears. Shade along each
  // spiral, so the ridges follow its curve even at the mobile portrait size.
  const curls = layer(200,120,c => {
    for (const side of [-1,1]) {
      c.save();
      c.translate(100+side*48,74);
      c.scale(side,1);
      const spiral = new Path2D('M-10 12 C-23 -10 1 -25 14 -11 C26 2 12 16 4 9 Q-2 4 5 0');
      stroke(c,spiral,'#915136',14);
      const honey=c.createLinearGradient(0,-22,0,16);
      ['#ffe5a4','#f4b760','#c57a40'].forEach((color,i)=>honey.addColorStop(i/2,color));
      stroke(c,spiral,honey,11);
      for (const path of ['M-16 -2 Q-11 -4 -6 -1','M-7 -17 Q-1 -14 -1 -9',
                         'M9 -19 Q12 -15 8 -10','M22 -6 Q19 -3 13 -3','M17 12 Q13 10 12 5']) {
        stroke(c,new Path2D(path),'#ae5e32aa',1.8);
      }
      stroke(c,new Path2D('M-13 -7 Q-10 -16 -2 -17 M2 -18 L5 -18'),'#fff2ca',2.6);
      const coil = new Path2D('M-7 8 C-11 -4 0 -14 9 -7 C17 0 9 9 5 5');
      stroke(c,coil,'#97532e',2.4);
      stroke(c,new Path2D('M-5 5 Q-4 -6 4 -6'),'#ffebad',2);
      c.restore();
    }
  });
  const tufts = layer(200,120,c => {
    for (const side of [-1,1]) {
      for (const [dx,y,r] of [[57,93,9],[39,95,8],[48,89,10],[49,99,8]]) {
        fluff(c,100+side*dx,y,r);
      }
    }
  });
  function ear(c, side, lift, tip) {
    c.save();
    c.translate(100+side*54,96);
    c.scale(side,1);
    c.rotate(.68-1.32*lift);
    // The upper rim rolls over the inner fold. Tip inertia gently bends
    // the whole silhouette instead of rotating a rigid cutout.
    const flex=24*(lift-tip);
    const outer=new Path2D();
    outer.moveTo(-4,-4);
    outer.bezierCurveTo(13,-21,33,-21+flex*.6,53,-10+flex);
    outer.bezierCurveTo(63,-5+flex,58,9+flex,46,15+flex);
    outer.bezierCurveTo(27,24+flex*.6,7,12,-4,4);
    outer.closePath();
    const milk=c.createLinearGradient(0,-17,0,19);
    milk.addColorStop(0,'#fffefa');
    milk.addColorStop(.6,'#fff1dc');
    milk.addColorStop(1,'#e4b59e');
    c.fillStyle=milk;
    c.shadowColor='#682b3544';
    c.shadowBlur=7;
    c.shadowOffsetY=5;
    c.fill(outer);
    c.shadowColor='transparent';
    stroke(c,outer,'#b9816d',1.6);
    const inner=new Path2D();
    inner.moveTo(5,0);
    inner.bezierCurveTo(22,-11,36,-10+flex,49,-4+flex);
    inner.bezierCurveTo(53,2+flex,43,12+flex,30,11+flex*.6);
    inner.quadraticCurveTo(15,10,5,0);
    const rose=c.createLinearGradient(20,-9,20,11);
    rose.addColorStop(0,'#c86573');
    rose.addColorStop(.5,'#f59a9b');
    rose.addColorStop(1,'#ffd0bb');
    c.fillStyle=rose;
    c.fill(inner);
    const fold=new Path2D();
    fold.moveTo(5,0);
    fold.quadraticCurveTo(21,-4,34,4+flex*.7);
    fold.quadraticCurveTo(18,3,5,0);
    c.fillStyle='#ffe5dacc';
    c.fill(fold);
    const rim=new Path2D();
    rim.moveTo(10,-9);
    rim.quadraticCurveTo(27,-18+flex*.6,44,-10+flex);
    stroke(c,rim,'#ffffffea',3);
    c.restore();
  }
  const resting = layer(224,160,c=>{
    c.translate(12,0);
    ear(c,-1,0,0);
    ear(c,1,0,0);
  });
  function tassel(side, pull, sway) {
    const x=100+side*78, end=100+side*(88+sway), y=185+pull;
    const cord = new Path2D('M'+x+' 129 Q'+end+' 154 '+end+' '+y);
    stroke(ctx,cord,'#9b273e',6);
    ctx.setLineDash([2,4]);
    stroke(ctx,cord,'#ffe2c0',4);
    ctx.setLineDash([]);
    ctx.drawImage(paw,end-22,y-22,44,44);
  }
  function winterSky(time, burst) {
    for(let i=0;i<16;i++) {
      const x=4+(i*53)%196+4*sin(time/970+i);
      const y=(i*37+time*(.009+.002*(i%4)))%130;
      ctx.globalAlpha=.85*clamp(y/14)*clamp((130-y)/22);
      if (i%3===0) snowflake(ctx,x,y,5+i%4,'#83b9db',time/2500+i);
      else dot(ctx,x,y,1.2+i%2,'#b2d6eb');
    }
    ctx.globalAlpha=1;
    if (burst<0 || burst>1800) return;
    const p=clamp(burst/1150);
    ctx.globalAlpha=clamp((1800-burst)/450);
    ctx.fillStyle='#b52040';
    ctx.font='bold 16px Georgia, serif';
    ctx.textAlign='center';
    ctx.fillText('2027',100,26-4*p);
    if (!reduced.matches) {
      for(let i=0;i<22;i++) {
        const a=i*2.4, r=(1-(1-p)**3)*(40+i%5*16);
        const x=100+cos(a)*r, y=33+sin(a)*r*.56+p*p*47;
        ctx.globalAlpha=1-p;
        ctx.fillStyle=i%3 ? '#f8b33c' : '#ff6a68';
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(a+p*3);
        ctx.fill(new Path2D('M0 -5L1 -1L4 0L1 1L0 5L-1 1L-4 0L-1 -1Z'));
        ctx.restore();
      }
    }
    ctx.globalAlpha=1;
  }

  const spring = () => ({value:0,speed:0});
  const root=spring(), tip=spring(), cord=spring();
  function step(part, target, dt, frequency, damping) {
    if (reduced.matches) {
      part.value=target;
      part.speed=0;
      return;
    }
    part.speed+=dt*(frequency*frequency*(target-part.value)-damping*part.speed);
    part.value+=part.speed*dt;
  }
  let pointer=null, start=0, drag=0, fired=false, lastPop=-Infinity;
  let previous=0, raf=0, visible=true;
  function render(now) {
    raf=0;
    if (!visible || document.hidden) return;
    const age=now-lastPop;
    const up=(pointer!==null && fired) || age<1000;
    const pulling=pointer!==null;
    const goal=up ? 1 : drag*.02;
    const offset=pulling ? drag : age<300 ? 22 : 0;
    const dt=Math.min(.055,(now-previous)/1000);
    if (dt<.03 && !pulling && age>2100 && !reduced.matches) {
      raf=requestAnimationFrame(render);
      return;
    }
    previous=now;
    for(let i=0;i<6;i++) {
      step(root,goal,dt/6,up?20:11,up?28:15);
      step(tip,root.value,dt/6,26,34);
      step(cord,offset,dt/6,22,26);
    }
    const time=reduced.matches ? 0 : now;
    const idle=Math.pow(Math.max(0,cos(time*.00125+PI)),32)*(1-clamp(root.value));
    ctx.setTransform(3,0,0,3,36,0);
    ctx.clearRect(-12,0,224,254);
    winterSky(time,age);
    for(const side of [-1,1]) tassel(side,cord.value+idle*4,1.3*sin(time*.003+side));
    ctx.drawImage(hat,0,0,200,150);
    ctx.drawImage(curls,0,0,200,120);
    if (Math.abs(root.value)+Math.abs(tip.value)+idle<.001) {
      ctx.drawImage(resting,-12,0,224,160);
    } else {
      ear(ctx,-1,root.value+idle*.10,tip.value+idle*.11);
      ear(ctx,1,root.value+idle*.065,tip.value+idle*.08);
    }
    ctx.drawImage(tufts,0,0,200,120);
    if (!reduced.matches) raf=requestAnimationFrame(render);
    else if (age<1800) setTimeout(refresh,age<1000 ? 1001-age : 1801-age);
  }
  function refresh() {
    if (!raf) raf=requestAnimationFrame(render);
  }
  function pop() {
    lastPop=performance.now();
    fired=true;
    refresh();
  }
  button.addEventListener('pointerdown',e=>{
    if (pointer!==null || e.button!==0) return;
    pointer=e.pointerId;
    button.setPointerCapture(pointer);
    start=e.clientY;
    fired=false;
    refresh();
  });
  button.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer) return;
    drag=34*clamp((e.clientY-start)/canvas.getBoundingClientRect().width*6);
    if(drag>13 && !fired) pop();
    refresh();
  });
  function release(e) {
    if(e.pointerId!==pointer) return;
    if(e.type==='pointerup' && !fired) pop();
    pointer=null;
    drag=0;
    refresh();
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>button.addEventListener(type,release));
  button.addEventListener('click',e=>{ if(e.detail===0) pop(); });
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible) refresh();
  }).observe(parent);
  parent.classList.add('winter-ready');
  button.hidden=false;
  refresh();
})();
