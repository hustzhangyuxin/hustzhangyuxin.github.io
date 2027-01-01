// A temporary sky across the top of the homepage, independent of the hat's size.
(() => {
  const hat = document.querySelector('.winter-hat');
  if (!hat) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, exp, PI, random, min, max} = Math;
  const clamp = n => max(0, min(1, n));
  const ease = n => clamp(n)**2 * (3 - 2*clamp(n));
  const gold = '#ffb132', rose = '#ff2368', lilac = '#a55bff', blue = '#368dff';
  const ice = '#22dcff', mint = '#23ffac', peach = '#ff6337', pearl = '#fff0b5';
  let frame, sky, stillTimer, launchScroll;

  function onScroll() {
    // Minor scroll shifts during a pull should not instantly dismiss the sky.
    if (Math.abs(window.scrollY-launchScroll)>64) stop();
  }

  function stop() {
    if (!sky) return;
    cancelAnimationFrame(frame);
    clearTimeout(stillTimer);
    sky.remove();
    sky = null;
    window.removeEventListener('scroll',onScroll);
    window.removeEventListener('keydown',dismiss);
  }

  function dismiss(event) {
    if (event.key==='Escape') stop();
  }

  // Share small pre-rendered light sprites across sparks and replays.
  const lights = new Map();
  function light(color) {
    if (!lights.has(color)) {
      const sprite = document.createElement('canvas');
      sprite.width = sprite.height = 64;
      const ctx = sprite.getContext('2d');
      const g = ctx.createRadialGradient(32,32,0,32,32,32);
      g.addColorStop(0,'#ffffff');
      g.addColorStop(.12,color);
      g.addColorStop(.31,color+'85');
      g.addColorStop(.65,color+'1c');
      g.addColorStop(1,color+'00');
      ctx.fillStyle = g;
      ctx.fillRect(0,0,64,64);
      lights.set(color,sprite);
    }
    return lights.get(color);
  }

  function play() {
    stop();
    if (document.hidden) return;
    const still = motion.matches;
    const w = window.innerWidth;
    const h = min(window.innerHeight*.72, w*1.05, 680);
    const scale = min(1.25, max(.58, min(w/940,h/500)));
    const ratio = min(2, window.devicePixelRatio || 1);
    sky = document.createElement('canvas');
    const c = sky.getContext('2d');
    if (!c) return stop();
    sky.width = Math.ceil(w*ratio);
    sky.height = Math.ceil(h*ratio);
    sky.setAttribute('aria-hidden','true');
    Object.assign(sky.style,{
      position:'fixed', left:'0', top:'0', width:'100%', height:'auto',
      zIndex:'100', pointerEvents:'none'
    });
    document.body.appendChild(sky);
    launchScroll = window.scrollY;
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('keydown',dismiss);
    c.scale(ratio,ratio);
    c.lineCap = 'round';
    const night = c.createLinearGradient(0,0,0,h);
    night.addColorStop(0,'#060b28');
    night.addColorStop(.42,'#101843');
    night.addColorStop(.72,'#281e53');
    night.addColorStop(.81,'#482b6cfa');
    night.addColorStop(.91,'#995d9666');
    night.addColorStop(1,'#b782ab00');
    const stars = Array.from({length:Math.ceil(w*h/2900)},()=>({
      x:random()*w, y:random()*h*.77, phase:random()*2*PI, r:random()**3*2.5+.7
    }));

    function glow(x,y,r,color,alpha) {
      if (alpha<=.005) return;
      c.globalAlpha = clamp(alpha);
      c.drawImage(light(color),x-r,y-r,r*2,r*2);
    }
    function flare(x,y,r,color,alpha) {
      glow(x,y,r*2,color,alpha);
      c.globalAlpha = clamp(alpha);
      c.fillStyle = '#fffce9';
      c.beginPath();
      for (let i=0; i<8; i++) {
        const length = i%2 ? .14*r : r;
        c.lineTo(x+cos(i*PI/4)*length*.75,y+sin(i*PI/4)*length);
      }
      c.fill();
    }

    // Trace two elliptical flights from outside the page edges. Sample the same
    // path for the moving tip, its fading trail and the point of ignition.
    const flight = 1.26, stagger = .55;
    function arc(side,u) {
      const angle = .17+2.31*u;
      const x = .38-.405*cos(angle);
      return {x:w*(side<0 ? x : 1-x), y:h*(.87-.758*sin(angle))};
    }
    const dust = Array.from({length:420},()=>({
      u:random(), dx:random()-.5, dy:random()-.5, phase:random()*2*PI
    }));
    function comet(side,t,color) {
      if (t<0 || t>flight+1.05) return;
      const p = clamp(t/flight);
      const head = arc(side,p);
      let last = head;
      for (let i=1; i<=160*p; i++) {
        const q = arc(side,p-i/160);
        const a = ease(1-(t-flight*p+i*flight/160)/1.05);
        if (!a) break;
        c.beginPath();
        c.moveTo(last.x,last.y);
        c.lineTo(q.x,q.y);
        c.strokeStyle = color;
        c.globalAlpha = a*.28;
        c.lineWidth = (3+7*a)*scale;
        c.stroke();
        c.strokeStyle = '#fff9ce';
        c.globalAlpha = a;
        c.lineWidth = (.4+2.1*a)*scale;
        c.stroke();
        glow(q.x,q.y,17*scale,color,a*.22);
        last = q;
      }
      for (const d of dust) {
        const age = t-d.u*flight;
        if (age<0 || age>1) continue;
        const q = arc(side,d.u);
        const spread = scale*(6+age*71);
        const x = q.x+d.dx*spread, y = q.y+d.dy*spread+scale*age*age*56;
        const a = (1-age)*(.68+.32*sin(18*age+d.phase));
        glow(x,y,scale*(2+3*a),d.phase<2 ? pearl : color,a);
        if (d.phase<.42) flare(x,y,scale*6,color,a);
      }
      if (t<=flight) {
        glow(head.x,head.y,45*scale,color,.8);
        flare(head.x,head.y,19*scale,color,1);
      }
    }

    // Each shell has an outer crown, a contrasting middle and a bright core.
    // Vary speed within each layer so the sparks fill a sphere in projection.
    const shells = [];
    function shell(at,{x,y},radius,colors) {
      const sparks = [];
      const density = min(1.4,max(.6,radius/160));
      for (const [count,reach,color] of [[94,1,colors[0]],[62,.77,colors[1]],[39,.48,colors[2]]]) {
        const n = Math.round(count*density);
        const phase = random()*PI;
        for (let i=0; i<n; i++) {
          const angle = phase+(i+random()*.64)*2*PI/n;
          const speed = radius*reach*(i%4 ? .86+random()*.18 : .32+random()*.56);
          sparks.push({
            dx:speed*cos(angle), dy:speed*sin(angle),
            color:Array.isArray(color) ? color[i%color.length] : color,
            size:scale*(.72+random()*.66), phase:random()*2*PI,
            life:.66+reach*.62+random()*.46, gravity:radius*(.065+.056*random())
          });
        }
      }
      shells.push({at,x,y,radius,sparks,tint:colors[1]});
    }
    const mainRadius = min(.4*h,.30*w);
    const wingRadius = min(.30*h,.175*w);
    shell(flight,arc(-1,1),mainRadius,[rose,gold,peach]);
    shell(flight+stagger,arc(1,1),mainRadius,[ice,blue,lilac]);
    shell(2.41,{x:.18*w,y:.49*h},wingRadius,[lilac,rose,gold]);
    shell(2.64,{x:.82*w,y:.46*h},wingRadius,[mint,ice,pearl]);
    shell(3.04,{x:.50*w,y:.36*h},mainRadius*.91,[gold,peach,rose]);
    shell(3.72,{x:.215*w,y:.41*h},wingRadius*1.15,[rose,lilac,ice]);
    shell(3.87,{x:.785*w,y:.42*h},wingRadius*1.15,[blue,ice,mint]);
    shell(4.12,{x:.50*w,y:.43*h},min(h*.44,w*.385),[[rose,ice,gold,mint,lilac],gold,rose]);

    function burst(s,t) {
      if (t<0 || t>1.75) return;
      glow(s.x,s.y,s.radius*1.45,s.tint,.32*exp(-t*2.4));
      glow(s.x,s.y,s.radius*.78,gold,exp(-t*8));
      flare(s.x,s.y,scale*36,pearl,exp(-t*9));
      // Drag rapidly slows the expanding sphere. Short, tapered trails
      // break up into isolated flickering points before gravity takes over.
      const distance = 1-exp(-3.25*t);
      const tailTime = max(0,t-.38);
      const tail = 1-exp(-3.25*tailTime);
      const trailAlpha = ease((1.1-t)/.6);
      for (const a of s.sparks) {
        if (t>=a.life) continue;
        const x = s.x+a.dx*distance, y = s.y+a.dy*distance+a.gravity*t*t;
        const dx = a.dx*(tail-distance);
        const dy = a.dy*(tail-distance)+a.gravity*(tailTime*tailTime-t*t);
        const fade = ease((a.life-t)/.48);
        const pulse = sin(18*t+a.phase);
        const brightness = fade*(.82+.18*pulse);
        if (trailAlpha>0) {
          c.strokeStyle = a.color;
          for (let j=0; j<3; j++) {
            c.globalAlpha = brightness*(.76-j*.29)*trailAlpha;
            c.lineWidth = (1.88-.52*j)*a.size;
            c.beginPath();
            c.moveTo(x+dx*j/3,y+dy*j/3);
            c.lineTo(x+dx*(j+1)/3,y+dy*(j+1)/3);
            c.stroke();
          }
        }
        glow(x,y,a.size*8,a.color,brightness);
        glow(x,y,a.size*3,pearl,brightness*.9);
        // Glowing embers detach from a few fast sparks as the shell expands.
        if (a.phase>3 && t>.22) {
          for (let i=1; i<=3; i++) {
            const u = i*.28;
            const flicker = .55+.45*sin(24*t+i*5+a.phase);
            glow(x+dx*u,y+dy*u+u*u*t*9*scale,a.size*3.3,
              i===2 ? pearl : a.color,brightness*flicker);
          }
        }
        if (a.phase<1.3) {
          const shine = fade*max(0,cos(14*t+5*a.phase))**6;
          if (shine>.1) flare(x,y,a.size*9,a.color,shine);
        }
      }
    }

    const start = performance.now();
    function draw(now) {
      // Reduced motion gets one static view of the finale on an explicit pull.
      const t = still ? 4.57 : max(0,(now-start)/1000);
      if (t>=6.1 || document.hidden) return stop();
      sky.style.opacity = ease(t/.32)*ease((6.1-t)/.84);
      c.clearRect(0,0,w,h);
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
      c.fillStyle = night;
      c.fillRect(0,0,w,h);
      c.globalCompositeOperation = 'lighter';
      for (const s of stars) glow(s.x,s.y,s.r,'#bbd8ff',.68+.32*sin(t*3+s.phase));
      comet(-1,t,gold);
      comet(1,t-stagger,ice);
      for (const s of shells) burst(s,t-s.at);
      if (!still && t>4.5) {
        const title = ease((t-4.5)/.48)*ease((5.77-t)/.51);
        c.globalAlpha = title;
        c.fillStyle = '#fff2c2';
        c.textAlign = 'center';
        c.font = 'bold '+Math.round(44*scale)+'px Georgia, serif';
        c.fillText('2027',w*.5,h*.43+14*scale);
        for (const side of [-1,1]) flare(w*.5+side*69*scale,h*.43,7*scale,gold,title);
      }
      if (still) stillTimer = setTimeout(stop,2400);
      else frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }

  hat.addEventListener('winter-sky-launch',play);
  hat.addEventListener('winter-sky-cancel',stop);
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',stop);
  motion.addEventListener('change',stop);
})();
