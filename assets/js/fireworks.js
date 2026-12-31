// A short, transparent, non-interactive overlay for the winter hat.
(() => {
  const hat = document.querySelector('.winter-hat');
  if (!hat) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, PI, random, exp} = Math;
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => clamp(n)**2 * (3 - 2*clamp(n));
  let sky, frame;

  function stop() {
    cancelAnimationFrame(frame);
    if (sky) sky.remove();
    sky = null;
  }

  function play() {
    stop();
    if (motion.matches || document.hidden) return;
    const box = hat.getBoundingClientRect();
    const width = window.innerWidth, height = window.innerHeight;
    const compact = width < 660;
    const radius = Math.min(width * (compact ? .16 : .103), height * .153, 165);
    const band = Math.min(height, Math.max(radius*3.45, 220));
    const originY = box.top + box.height * .73;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    sky = document.createElement('canvas');
    const pen = sky.getContext('2d');
    if (!pen) return;
    sky.setAttribute('aria-hidden','true');
    sky.width = width*ratio;
    sky.height = Math.min(height,Math.max(band,originY+12))*ratio;
    Object.assign(sky.style,{
      position:'fixed', top:'0', left:'0', zIndex:'100',
      pointerEvents:'none', width:'100%', height:'auto'
    });
    document.body.appendChild(sky);
    pen.scale(ratio,ratio);
    const night = pen.createLinearGradient(0,0,0,band);
    night.addColorStop(0,'#080e2b');
    night.addColorStop(.35,'#161b47');
    night.addColorStop(.6,'#392a59e8');
    night.addColorStop(.82,'#84588952');
    night.addColorStop(1,'#ac739300');
    // Cut a soft window around the avatar so the invitation remains visible.
    const windowMask = pen.createRadialGradient(
      box.left+box.width*.5,box.top+box.height*.49,box.height*.47,
      box.left+box.width*.5,box.top+box.height*.49,box.height*.98
    );
    windowMask.addColorStop(0,'#000');
    windowMask.addColorStop(1,'#0000');
    const stars = Array.from({length:Math.floor(width/7)},()=>({
      x:random()*width, y:random()*band*.66, size:.28+random()*.88, phase:random()*PI*2
    }));

    // Reuse a soft light sprite rather than blurring every individual spark.
    const lights = new Map();
    function glow(x,y,size,color,alpha) {
      if (alpha<=0) return;
      if (!lights.has(color)) {
        const sprite = document.createElement('canvas');
        sprite.width=sprite.height=48;
        const c=sprite.getContext('2d');
        const light=c.createRadialGradient(24,24,0,24,24,24);
        light.addColorStop(0,'#fff9ed');
        light.addColorStop(.16,color);
        light.addColorStop(.42,color+'66');
        light.addColorStop(1,color+'00');
        c.fillStyle=light;
        c.fillRect(0,0,48,48);
        lights.set(color,sprite);
      }
      pen.globalAlpha=clamp(alpha);
      pen.drawImage(lights.get(color),x-size,y-size,2*size,2*size);
    }

    const gold='#ffba53', peach='#ff765b', rose='#ff467c', ice='#58dcff', lilac='#af8aff';
    function shell(delay,x,y,scale,side,colors,willow=false) {
      const r=radius*scale;
      const particles=[];
      // A dense outer ring, staggered middle shell and a hot inner core.
      for (const [count,reach,color] of [[64,1,colors[0]],[39,.76,colors[1]],[22,.39,gold]]) {
        const phase=random()*PI;
        for(let i=0;i<count;i++) {
          const angle=phase+(i+random()*.48)*2*PI/count;
          const speed=r*reach*(i%5===0 ? .22+random()*.6 : .84+random()*.21);
          particles.push({
            dx:cos(angle)*speed, dy:sin(angle)*speed, color,
            gravity:r*(willow ? .42 : .28)*(.72+random()*.42),
            life:(willow ? 1.62 : 1.27)*(.75+random()*.5),
            flicker:random()*PI*2
          });
        }
      }
      return {delay, x:x*width, y:y*radius, r, particles, willow,
        origin:box.left+box.width*(side<0 ? .11 : .89),
        duration:.68+delay*.08, color:colors[0]};
    }
    const shells=[
      shell(0,compact ? .34 : .31,1.19,.76,-1,[rose,peach]),
      shell(.23,.81,1.32,.89,1,[ice,lilac]),
      shell(.66,.56,1.12,1.08,1,[gold,rose],true),
      shell(1.18,compact ? .26 : .32,1.57,.63,-1,[lilac,ice]),
      shell(1.43,.73,1.43,.76,1,[peach,gold],true)
    ];

    function rocket(s,p) {
      for(let n=0;n<30;n++) {
        const f=p-n*.009;
        if(f<0) break;
        const x=s.origin+(s.x-s.origin)*f;
        const y=s.y+(originY-s.y)*(1-f)**2;
        const jitter=sin(n*7.1+p*19)*n*.075;
        glow(x+jitter,y,n===0?8:3.4,gold,(1-n/30)**2);
      }
    }
    function burst(s,t) {
      if (t>2) return;
      glow(s.x,s.y,s.r*.9,s.color,.35*exp(-t*4));
      glow(s.x,s.y,s.r*.42,gold,exp(-t*10));
      for(const a of s.particles) {
        if(t>=a.life) continue;
        const fade=clamp((a.life-t)*3);
        const trail=Math.min(t,s.willow ? .45 : .26);
        pen.beginPath();
        for(let i=0;i<=5;i++) {
          const u=t-trail*i/5;
          const d=1-exp(-3.35*u);
          const x=s.x+a.dx*d, y=s.y+a.dy*d+a.gravity*u*u;
          if(i===0) {
            pen.moveTo(x,y);
            glow(x,y,compact?3.6:5.6,a.color,fade*(.78+.22*cos(21*t+a.flicker)));
            if (a.flicker<.85) {
              const shine=fade*Math.max(0,sin(13*t+6*a.flicker))**6;
              glow(x,y,compact?8:13,a.color,shine);
            }
          } else {
            pen.lineTo(x,y);
            if (i%2 && sin(17*u+a.flicker)>.35) glow(x,y,2.5,gold,fade*.86);
          }
        }
        pen.globalAlpha=fade*(s.willow ? .62 : .5);
        pen.strokeStyle=a.color;
        pen.stroke();
      }
    }

    const start=performance.now();
    function draw(now) {
      const t=(now-start)/1000;
      if (t>=4.35 || document.hidden || motion.matches) return stop();
      pen.clearRect(0,0,width,sky.height/ratio);
      pen.globalCompositeOperation='source-over';
      pen.globalAlpha=ease(t/.54)*ease((4.35-t)/.98);
      pen.fillStyle=night;
      pen.fillRect(0,0,width,band);
      pen.globalCompositeOperation='destination-out';
      pen.globalAlpha=1;
      pen.fillStyle=windowMask;
      pen.fillRect(0,0,width,band);
      pen.globalCompositeOperation='lighter';
      pen.lineCap='round';
      pen.lineWidth=compact?1:1.38;
      for(const a of stars) {
        glow(a.x,a.y,a.size*2.3,'#c7dfff',(.55+.35*sin(t*3+a.phase))*ease((4-t)/.8));
      }
      for(const s of shells) {
        const elapsed=t-s.delay;
        if(elapsed<0) continue;
        if(elapsed<s.duration) rocket(s,elapsed/s.duration);
        else burst(s,elapsed-s.duration);
      }
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  }

  hat.addEventListener('winter-sky',event=>event.detail ? play() : stop());

  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',stop);
  motion.addEventListener('change',stop);
})();
