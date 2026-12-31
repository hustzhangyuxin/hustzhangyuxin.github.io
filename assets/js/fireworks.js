// Coordinates follow the 200 x 254 hat illustration, even when the sidebar moves.
(() => {
  const hat = document.querySelector('.winter-hat');
  if (!hat) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, PI, random, exp} = Math;
  const clamp = n => Math.max(0,Math.min(1,n));
  const ease = n => clamp(n)**2*(3-2*clamp(n));
  let frame, sky;

  function stop() {
    cancelAnimationFrame(frame);
    if (sky) sky.remove();
    sky=null;
  }

  function play() {
    stop();
    if (motion.matches || document.hidden) return;
    sky=document.createElement('canvas');
    const c=sky.getContext('2d');
    if (!c) return;
    sky.setAttribute('aria-hidden','true');
    sky.width=236*3;
    sky.height=270*3;
    Object.assign(sky.style,{
      position:'absolute', left:'-9%', bottom:'0', width:'118%', height:'106.3%',
      pointerEvents:'none'
    });
    hat.after(sky);
    c.setTransform(3,0,0,3,54,48);
    c.lineCap='round';
    const night=c.createRadialGradient(100,97,16,100,97,130);
    night.addColorStop(0,'#1f1644');
    night.addColorStop(.66,'#192453');
    night.addColorStop(.87,'#44306580');
    night.addColorStop(1,'#58398800');
    const clear=c.createRadialGradient(100,116,47,100,116,108);
    clear.addColorStop(0,'#000');
    clear.addColorStop(.45,'#000e');
    clear.addColorStop(1,'#0000');
    // Feather the edge so the sky has no rectangular seam against the page.
    const border=c.createLinearGradient(0,-16,0,14);
    border.addColorStop(0,'#000');
    border.addColorStop(1,'#0000');
    const sides=c.createLinearGradient(-18,0,218,0);
    sides.addColorStop(0,'#000');
    sides.addColorStop(.065,'#0000');
    sides.addColorStop(.935,'#0000');
    sides.addColorStop(1,'#000');
    const stars=Array.from({length:56},()=>({
      x:random()*210-5,y:random()*122,phase:random()*6,size:random()*1.6+.55
    }));

    // Warm white cores with a soft amber fringe, reused for every glint.
    const ember=document.createElement('canvas');
    ember.width=ember.height=48;
    const lamp=ember.getContext('2d');
    const light=lamp.createRadialGradient(24,24,0,24,24,24);
    light.addColorStop(0,'#ffffff');
    light.addColorStop(.14,'#fffbd0');
    light.addColorStop(.35,'#ffbc53bb');
    light.addColorStop(1,'#ff8b2200');
    lamp.fillStyle=light;
    lamp.fillRect(0,0,48,48);
    function glow(x,y,r,a) {
      c.globalAlpha=clamp(a);
      c.drawImage(ember,x-r,y-r,r*2,r*2);
    }
    function twinkle(x,y,r,a) {
      glow(x,y,r*1.6,a);
      c.fillStyle='#fffce3';
      c.beginPath();
      c.moveTo(x,y-r);
      c.lineTo(x+r*.15,y-r*.13);
      c.lineTo(x+r*.72,y);
      c.lineTo(x+r*.15,y+r*.13);
      c.lineTo(x,y+r);
      c.lineTo(x-r*.15,y+r*.13);
      c.lineTo(x-r*.72,y);
      c.lineTo(x-r*.15,y-r*.13);
      c.closePath();
      c.fill();
    }

    // Each comet climbs outside the ear, then turns inward to meet its
    // partner just above the pom-pom. Older sparks fall off the arc.
    function comet(side,t) {
      if(t<0 || t>2.25) return;
      const front=clamp(t/.92);
      const fade=ease((2.25-t)/.72);
      for(let i=0;i<=100*front;i++) {
        const u=i/100, age=t-u*.92;
        const x=100+side*(88*cos(u*PI/2)+15*sin(PI*u));
        const y=13+177*(1-sin(u*PI/2));
        const alpha=fade*exp(-1.32*age);
        glow(x,y,3.6,alpha);
        const spread=age*(3+6*sin(i*13));
        glow(x+side*spread,y+18*age*age,1.8,alpha*(.7+.3*cos(i+t*12)));
      }
      const x=100+side*(88*cos(front*PI/2)+15*sin(PI*front));
      const y=13+177*(1-sin(front*PI/2));
      twinkle(x,y,9,clamp((1.14-t)/.22));
    }

    // Fans open from the shared apex and two lower side crowns. Horizontal
    // drag spreads the strands first, then gravity draws their tails down.
    const strands=[];
    function fan(cx,cy,delay,span,count) {
      for(let i=0;i<count;i++) {
        const lane=(i+.5+random()*.48)/count*2-1;
        const dx=lane*span;
        const edge=clamp((Math.abs(cx+dx-100)-40)/46);
        strands.push({
          cx,cy,dx, start:delay+random()*.32, rise:6+random()*12,
          fall:(113+edge*80)*(random()*.28+.79),
          duration:1.84+random()*.7, phase:random()*2*PI,
          color:['#ffc465','#fff2b4','#ffab57','#ffde91'][i%4]
        });
      }
    }
    fan(100,15,1.74,99,37);
    fan(32,48,2.10,37,15);
    fan(168,48,2.24,37,15);
    fan(100,17,2.66,82,25);

    function waterfall(s,t) {
      const p=(t-s.start)/s.duration;
      if(p<0 || p>=1) return;
      const strength=ease(p*12)*ease((1-p)*5.1);
      // Connected filaments taper into scattered, independently fading dust.
      const length=Math.min(p,.58);
      let lastX, lastY;
      for(let i=0;i<=15;i++) {
        const u=p-length*i/15;
        const x=s.cx+s.dx*(1-exp(-6*u))+1.6*u*sin(11*u+s.phase);
        const y=s.cy-s.rise*4*u*(1-u)+s.fall*u**1.72;
        const alpha=strength*(1-i/16)**1.12;
        if(i===0) {
          const glint=Math.max(0,cos(16*t+s.phase))**8;
          glow(x,y,2.6+glint*2.5,alpha);
          if (glint>.65) twinkle(x,y,4,glint*alpha);
        } else {
          c.globalAlpha=alpha;
          c.lineWidth=1.36-i*.055;
          c.strokeStyle=s.color;
          c.beginPath();
          c.moveTo(lastX,lastY);
          c.lineTo(x,y);
          c.stroke();
          if(i%2===0) {
            const flicker=sin(t*11+i+s.phase);
            glow(x+1.35*flicker,y,1.7,alpha*(.66+.34*flicker));
          }
        }
        lastX=x;
        lastY=y;
      }
    }

    const start=performance.now();
    function draw(now) {
      const t=Math.max(0,(now-start)/1000);
      if (t>=5.6 || document.hidden || motion.matches) return stop();
      c.clearRect(-18,-16,236,270);
      const opacity=ease(t/.44)*ease((5.6-t)/1.08);
      c.globalCompositeOperation='source-over';
      c.globalAlpha=opacity;
      c.fillStyle=night;
      c.fillRect(-18,-16,236,270);
      c.globalCompositeOperation='destination-out';
      c.globalAlpha=1;
      c.fillStyle=clear;
      c.fillRect(-18,-16,236,270);
      c.fillStyle=border;
      c.fillRect(-18,-16,236,30);
      c.fillStyle=sides;
      c.fillRect(-18,-16,236,270);
      c.globalCompositeOperation='lighter';
      for(const a of stars) glow(a.x,a.y,a.size,opacity*(.62+.3*sin(4*t+a.phase)));
      comet(-1,t);
      comet(1,t-.84);
      twinkle(100,13,8+10*exp(-Math.abs(t-1.76)*8),ease((t-.82)/.16)*ease((2.4-t)/.55));
      for(const strand of strands) waterfall(strand,t);
      if(t>3.6) {
        c.globalCompositeOperation='source-over';
        c.font='bold 16px Georgia, serif';
        c.textAlign='center';
        c.globalAlpha=opacity*ease((t-3.6)/.46);
        c.fillStyle='#fff4cf';
        c.fillText('2027',100,24);
      }
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  }
  hat.addEventListener('winter-sky-launch',play);
  hat.addEventListener('winter-sky-cancel',stop);
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',stop);
  motion.addEventListener('change',stop);
})();
