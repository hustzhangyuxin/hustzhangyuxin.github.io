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

  // Bend the ear from its base to its tip. The tip follows the base with a small lag.
  function ear(ctx, side, lift, tip) {
    ctx.save();
    ctx.translate(100+side*40,83);
    ctx.scale(side,1);
    let x=0, y=0;
    const curve = new Path2D(), pink = new Path2D();
    curve.moveTo(0,0);
    const points = [];
    for (let i=1; i<=36; i++) {
      const t=i/36, bend=lift+(tip-lift)*t;
      const angle=(1-bend)*(.85+2.51*Math.sin(t*1.95)) + bend*(.11+.24*t);
      const length=2.04-.27*bend;
      x+=length*sin(angle);
      y-=length*cos(angle);
      points.push([x,y,angle]);
      curve.lineTo(x,y);
      if (i===6) pink.moveTo(x,y);
      if (i>6 && i<=33) pink.lineTo(x,y);
    }
    stroke(ctx,curve,'#91465638',36);
    stroke(ctx,curve,'#dfbec0',34);
    stroke(ctx,curve,'#fff4e9',31);
    stroke(ctx,pink,'#ffd3ce',20);
    stroke(ctx,pink,'#ff98a8',16);
    stroke(ctx,pink,'#ffb9bf',12);
    // Fixed strand positions avoid flicker while the fabric moves.
    seed=91;
    for(const [u,v,a] of points) {
      for(let j=0;j<15;j++) {
        const d=(8+random()*8)*(j%2?1:-1);
        const fibre=new Path2D();
        const fx=u+cos(a)*d, fy=v+sin(a)*d;
        fibre.moveTo(fx,fy);
        fibre.lineTo(fx+cos(a)*d*.13+sin(a)*3,fy+sin(a)*d*.13-cos(a)*3);
        stroke(ctx,fibre,random()>.25?'#ffffffa1':'#bf827c36',.8);
      }
    }
    ctx.restore();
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
    if (Math.abs(root.value)+Math.abs(tip.value)+idle<.001) {
      ctx.drawImage(resting,-12,0,224,160);
    } else {
      ear(ctx,-1,root.value+idle*.10,tip.value+idle*.11);
      ear(ctx,1,root.value+idle*.065,tip.value+idle*.08);
    }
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
