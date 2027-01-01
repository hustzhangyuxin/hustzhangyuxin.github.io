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

  // Draw matte, overlapping locks at portrait scale, with a few loose
  // fibres along each edge. The same texture follows the ear as it bends.
  function lock(c,x,y,r) {
    dot(c,x,y+r*.13,r,'#d8bfb5');
    dot(c,x,y,r,'#f7ebde');
    dot(c,x-r*.09,y-r*.15,r*.86,'#fffaf1');
    for (let i=0; i<26; i++) {
      const a=random()*PI*2, d=Math.sqrt(random())*r;
      const u=x+cos(a)*d, v=y+sin(a)*d;
      const curl=new Path2D();
      curl.arc(u,v,.6+random()*1.3,a,a+3.8);
      stroke(c,curl,i%3?'#ffffffbf':'#c299862e',.65);
    }
  }
  const horn=layer(44,54,c=>{
    c.translate(20,47);
    const outline=new Path2D('M-12 1 Q-14 -12 2 -37 Q8 -44 10 -36 Q9 -17 14 -4 Q10 7 -12 1');
    c.fillStyle='#b09a90';
    c.fill(outline);
    c.save();
    c.clip(outline);
    c.fillStyle='#87736e';
    c.fill(new Path2D('M7 -41 Q2 -18 5 -13 Q6 -7 -5 4 L18 5 L15 -42Z'));
    for (const ridge of ['M-11 -13 Q-1 -9 12 -14','M-6 -23 Q2 -20 11 -24']) {
      stroke(c,new Path2D(ridge),'#715c5699',2.1);
    }
    c.restore();
    stroke(c,outline,'#725d57',1.4);
  });
  function horns(lift) {
    for (const side of [-1,1]) {
      ctx.save();
      ctx.translate(100+side*43,82);
      ctx.scale(side,1);
      ctx.rotate(.17-.32*lift);
      ctx.drawImage(horn,-20,-47,44,54);
      ctx.restore();
    }
  }

  const tufts = layer(200,146,c => {
    for (const side of [-1,1]) {
      for (const [dx,y,r] of [[53,79,8],[34,80,7],[43,77,9],[61,88,8],
                               [49,86,10],[39,91,7],[54,96,9],[45,98,6]]) {
        lock(c,100+side*dx,y,r);
      }
    }
    // A small lamb embroidered on the white cuff.
    for (let i=0;i<12;i++) {
      const a=2*PI*i/12;
      lock(c,100+cos(a)*17,117+sin(a)*13,7);
    }
    c.fillStyle='#f3d6bc';
    c.beginPath();
    c.ellipse(100,118,16,13,0,0,2*PI);
    c.fill();
    for(const side of [-1,1]) {
      dot(c,100+side*10,122,2.7,'#edac9c');
      dot(c,100+side*7,117,2.25,'#513e38');
      dot(c,99.5+side*7,116.3,.67,'white');
    }
    stroke(c,new Path2D('M98.5 121 L100 122 L101.5 121 M100 122 V123 Q98 126 96.5 123 M100 123 Q102 126 103.5 123'),'#5e453f',1.35);
    for(const [x,y,r] of [[87,109,5],[113,109,5],[92,106,6],[107,106,6],[99,106,7]]) lock(c,x,y,r);
  });

  // Flexible, rounded ears with a soft felt inset and scalloped wool edges.
  // Keep a small cache of poses to avoid redrawing thousands of fibres.
  const poses=new Map();
  function woolEar(bend) {
    if (poses.has(bend)) return poses.get(bend);
    const image=layer(74,74,c=>{
      seed=274;
      c.translate(9,37);
      const outer=new Path2D();
      outer.moveTo(0,-7);
      outer.bezierCurveTo(19,-21,53,-25+bend,54,0+bend);
      outer.bezierCurveTo(53,26+bend,23,22,0,7);
      outer.closePath();
      c.fillStyle='#f6e7dc';
      c.fill(outer);
      stroke(c,outer,'#ddc8bf',2);
      for(const side of [-1,1]) {
        for(let i=0;i<12;i++) {
          const t=i/11;
          const x=5+t*44;
          const y=side*(7+7*sin(t*PI*.96))+bend*t*t;
          lock(c,x,y,4+random()*2.5);
        }
      }
      lock(c,52,bend,5);
      const inset=new Path2D();
      inset.moveTo(6,0);
      inset.bezierCurveTo(25,-13,45,-14+bend,45,bend);
      inset.bezierCurveTo(44,14+bend,24,12,6,0);
      c.fillStyle='#efb7af';
      c.fill(inset);
      c.save();
      c.clip(inset);
      stroke(c,inset,'#db9e9c',3);
      for (let i=0;i<440;i++) {
        const x=7+40*random(), y=24*(random()-.5)+bend*x/46;
        dot(c,x,y,.4+random()*.65,i%3?'#fff0de50':'#a64a5b28');
      }
      c.restore();
    });
    poses.set(bend,image);
    return image;
  }
  function ear(c,side,lift,tip) {
    const bend=Math.round(Math.max(-6,Math.min(6,12*(lift-tip))));
    c.save();
    c.translate(100+side*51,94);
    c.scale(side,1);
    c.rotate(.91-1.38*lift+side*.035);
    c.drawImage(woolEar(bend),-9,-37,74,74);
    c.restore();
  }
  function tassel(side, pull, sway, pose) {
    const x=100+side*78;
    const end=100+side*(88+sway+pose.dx), y=185+pull+pose.dy;
    const cord = new Path2D();
    cord.moveTo(x,129);
    cord.quadraticCurveTo(100+side*88,154+pose.bend,end,y);
    stroke(ctx,cord,'#9b273e',6);
    ctx.setLineDash([2,4]);
    stroke(ctx,cord,'#ffe2c0',4);
    ctx.setLineDash([]);
    ctx.save();
    ctx.translate(end,y);
    ctx.rotate(side*pose.turn);
    ctx.drawImage(paw,-22,-22,44,44);
    ctx.restore();
    return {x:end,y};
  }
  function winterSky(time) {
    for(let i=0;i<16;i++) {
      const x=4+(i*53)%196+4*sin(time/970+i);
      const y=(i*37+time*(.009+.002*(i%4)))%130;
      ctx.globalAlpha=.85*clamp(y/14)*clamp((130-y)/22);
      if (i%3===0) snowflake(ctx,x,y,5+i%4,'#83b9db',time/2500+i);
      else dot(ctx,x,y,1.2+i%2,'#b2d6eb');
    }
    ctx.globalAlpha=1;
  }

  const sayHi=parent.parentElement.querySelector('.say-hi');
  const reply=parent.querySelector('.hi-reply');
  const greetings = [
    ['Hi there!', 'wave'], ['你好呀！', 'flowers'],
    ['Baa~', 'notes'], ['咩～', 'bleat'],
    ['High five!', 'clap'], ['很高兴见到你！', 'hearts'],
    ['Let it snow!', 'snow'], ['接住小雪花！', 'catch'],
    ['Stay cozy!', 'cocoa'], ['借你一团羊毛', 'yarn'],
    ['Guess what?', 'puzzle'], ['You rock!', 'comet'],
    ['今天也加油！', 'confetti'], ['拉动毛球试试！', 'pull']
  ];
  let effect='';
  const heart=new Path2D('M0 7 C-16 -3 -5 -12 0 -5 C5 -12 16 -3 0 7');
  let lastHi=-Infinity, greetingIndex=0, replyTimer;
  function hearts(age) {
    if (age<0 || age>2100 || reduced.matches) return;
    for(let i=0;i<8;i++) {
      const p=(age-i*92)/1450;
      if (p<0 || p>1) continue;
      const side=i%2 ? -1 : 1;
      const x=100+side*(69+19*sin(PI*p)+6*sin(i+8*p));
      const y=230-212*p;
      const size=(.65+.22*(i%3))*clamp(p*8);
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(side*.28*sin(i+5*p));
      ctx.scale(size,size);
      ctx.globalAlpha=clamp((1-p)*5);
      ctx.fillStyle=['#da4161','#ff93a6','#f5627a'][i%3];
      ctx.fill(heart);
      ctx.restore();
    }
  }
  const smooth = x => clamp(x)**2*(3-2*clamp(x));
  function pawPose(side,t) {
    const pose={dx:0,dy:0,bend:0,turn:0};
    if (!effect || reduced.matches || t<0 || t>2.4) return pose;
    const strength=smooth(t/.3)*smooth((2.2-t)/.4);
    if (effect==='wave' && side===1) {
      pose.dx=strength*(-8+8*sin(11*t));
      pose.dy=-28*strength;
      pose.turn=.65*strength*sin(11*t);
    } else if (effect==='clap') {
      // Swing below the face before bringing the paws together.
      const meet=smooth((t-.18)/.42)*smooth((1.45-t)/.5);
      pose.dx=-71*meet;
      pose.dy=45*smooth(t/.36)*smooth((1.75-t)/.46);
      pose.bend=80*meet;
      pose.turn=-1.15*meet;
    } else if (effect==='catch' && side===-1) {
      pose.dx=-16*strength;
      pose.dy=strength*(-8+9*sin(PI*clamp((t-1.05)/.38)));
    } else if (effect==='pull' && !heldPaw) {
      pose.dy=26*strength*(.5-.5*cos(7*t));
    } else if (effect==='confetti') {
      pose.dy=-22*strength*Math.abs(sin(t*7));
    }
    return pose;
  }
  const star=new Path2D('M0 -10 L3 -3 L10 -2 L5 3 L6 10 L0 6 L-6 10 L-5 3 L-10 -2 L-3 -3Z');
  const palette=['#ed5477','#ffaf34','#53b4b3','#9169d3'];
  function greetingArt(t,left,right) {
    if (!effect || reduced.matches || t<0 || t>=2.4) return;
    ctx.save();
    ctx.globalAlpha=smooth(t/.16)*smooth((2.4-t)/.4);
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    switch (effect) {
      case 'wave':
        for (let i=0;i<3;i++) {
          const ray=new Path2D();
          ray.moveTo(right.x-21,right.y-7+i*9);
          ray.lineTo(right.x-31,right.y-13+i*15);
          stroke(ctx,ray,'#f49f28',3);
        }
        break;
      case 'flowers':
        for(let i=0;i<6;i++) {
          const s=smooth((t-i*.17)/.4), x=i%2 ? 177 : 23, y=217-33*i;
          for(let k=0;k<5;k++) {
            const a=k*2*PI/5+t;
            dot(ctx,x+7*s*cos(a),y+7*s*sin(a),5*s,i%3?'#ff91ae':'#ac9bea');
          }
          dot(ctx,x,y,4*s,'#ffe08b');
        }
        break;
      case 'notes':
        for(let i=0;i<6;i++) {
          const p=(t-i*.23)/1.26;
          if (p<0 || p>1) continue;
          ctx.fillStyle=palette[i%4];
          ctx.font='bold '+(14+16*sin(PI*p))+'px Georgia, serif';
          ctx.fillText(i%2?'♪':'♫',100+(i%2?1:-1)*(60+25*sin(PI*p)),159-136*p);
        }
        break;
      case 'puzzle': {
        const open=smooth((t-.83)/.4);
        ctx.translate(48,225);
        ctx.rotate(.14*sin(t*20)*(1-open));
        ctx.fillStyle='#e34c67';
        ctx.fillRect(-17,-8,34,23);
        ctx.fillStyle='#ffdc82';
        ctx.fillRect(-3,-8,6,23);
        ctx.fillStyle='#ba2857';
        ctx.font='bold 24px Georgia, serif';
        ctx.fillText(open>.5?'!':'?',0,-29-5*sin(t*6));
        ctx.translate(-27*open,-11-7*open);
        ctx.rotate(-open);
        ctx.fillStyle='#ff8693';
        ctx.fillRect(-19,-4,38,8);
        stroke(ctx,new Path2D('M0 0 C-27 -12 -5 -19 0 -2 C5 -19 27 -12 0 0'),'#ffcf60',3);
        break;
      }
      case 'bleat':
        for(const side of [-1,1]) {
          for(let i=0;i<3;i++) {
            const p=(t+i*.31)%1;
            const arc=new Path2D();
            const a=side===1?0:PI;
            arc.arc(100+side*18,119,9+52*p,a-.44,a+.44);
            stroke(ctx,arc,'rgba(208,62,98,'+(1-p)+')',3);
          }
        }
        break;
      case 'clap': {
        const p=clamp((t-.55)/.65);
        if (p>0 && p<1) {
          ctx.globalAlpha=1-p;
          for(let i=0;i<7;i++) {
            const a=PI*(1+i/6);
            const ray=new Path2D();
            ray.moveTo(100+cos(a)*(8+32*p),213+sin(a)*(8+16*p));
            ray.lineTo(100+cos(a)*(16+48*p),213+sin(a)*(19+20*p));
            stroke(ctx,ray,palette[i%4],3);
          }
        }
        break;
      }
      case 'hearts':
        hearts(t*1000);
        break;
      case 'snow':
        for(let i=0;i<20;i++) {
          const y=((t*.55+i*.31)%1)*240;
          const x=100+(i%2?1:-1)*(46+i*17%44+10*sin(i+t*4));
          snowflake(ctx,x,y,5+i%6,i%3?'#65b3e5':'#bbdcff',t+i);
        }
        break;
      case 'catch': {
        const p=clamp(t/1.05);
        snowflake(ctx,left.x+39*(1-p)+9*sin(PI*2*p),18+(left.y-48)*p*p,13,'#46a6de',p*PI);
        break;
      }
      case 'cocoa':
        ctx.translate(33,221);
        stroke(ctx,new Path2D('M12 -10 C31 -16 28 6 11 4'),'#be5561',5);
        ctx.fillStyle='#cb5061';
        ctx.fill(new Path2D('M-15 -12 H15 V0 Q15 13 0 13 Q-15 13 -15 0Z'));
        stroke(ctx,new Path2D('M-14 -12 H14'),'#fff1d8',4);
        ctx.fillStyle='#fff1d8';
        ctx.fill(heart);
        for(let i=0;i<3;i++) {
          const d=4*sin(5*t+i);
          const steam=new Path2D();
          steam.moveTo(i*8-8,-18);
          steam.bezierCurveTo(i*8-8+d,-24,i*8-8-d,-28,i*8-8,-36);
          stroke(ctx,steam,'#ad7777',2);
        }
        break;
      case 'yarn': {
        const p=smooth(t/1.85);
        const x=18+160*p, y=231-17*Math.abs(sin(3*PI*p));
        const thread=new Path2D();
        thread.moveTo(8,245);
        thread.quadraticCurveTo(x*.55,236,x,y+12);
        stroke(ctx,thread,'#c97490',2);
        ctx.translate(x,y);
        ctx.rotate(p*10);
        dot(ctx,0,0,16,'#e989a3');
        stroke(ctx,new Path2D('M-13 -7 Q0 -5 8 12 M-9 -12 Q4 -10 12 7 M-4 -14 Q7 -12 15 1 M-14 -3 Q-4 0 -3 14 M-13 6 Q-8 8 -8 12'),'#ffcfdb',2);
        break;
      }
      case 'pull':
        for (const paw of [left,right]) {
          const arrow=new Path2D();
          arrow.moveTo(paw.x-7,paw.y+24);
          arrow.lineTo(paw.x,paw.y+31);
          arrow.lineTo(paw.x+7,paw.y+24);
          stroke(ctx,arrow,'#cb3559',3);
        }
        break;
      case 'comet':
        for(let i=0;i<3;i++) {
          const p=(t-i*.48)/1.25;
          if (p<0 || p>1) continue;
          ctx.save();
          ctx.translate(200*p,130-87*sin(PI*p)+10*i);
          ctx.rotate(.7*(2*p-1));
          stroke(ctx,new Path2D('M-33 0 H-7 M-24 6 H-10'),'#fac04e',2.8);
          ctx.fillStyle='#ffb525';
          ctx.fill(star);
          ctx.restore();
        }
        break;
      case 'confetti':
        for(let i=0;i<32;i++) {
          const p=clamp((t-(i%4)*.14)/1.72);
          if (p===0 || p===1) continue;
          ctx.save();
          ctx.translate(100+(i%2?1:-1)*(85-(i*13%64)*p),175-(440+i%7*34)*p*(1-p)+50*p);
          ctx.rotate(i+t*7);
          ctx.fillStyle=palette[i%4];
          ctx.fillRect(-2,-5,4,10);
          ctx.restore();
        }
        break;
    }
    ctx.restore();
  }
  function clearGreeting() {
    clearTimeout(replyTimer);
    effect='';
    reply.textContent='';
    sayHi.classList.remove('is-waving');
    lastHi=-Infinity;
  }
  sayHi.addEventListener('click',()=>{
    clearGreeting();
    lastPop=-Infinity;
    lastHi=performance.now();
    const [message, animation]=greetings[greetingIndex++ % greetings.length];
    effect=animation;
    canvas.dispatchEvent(new CustomEvent('winter-sky-cancel'));
    reply.textContent=message;
    sayHi.classList.add('is-waving');
    replyTimer=setTimeout(clearGreeting,2600);
    refresh();
  });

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
  const pullDistance=5; // CSS pixels, independent of the illustration's scale.
  let pointer=null, start=0, drag=0, fired=false, lastPop=-Infinity;
  let heldPaw=false;
  const paws=[];
  let previous=0, raf=0, visible=true;
  function render(now) {
    raf=0;
    if (!visible || document.hidden) return;
    const age=now-lastPop;
    const hiAge=now-lastHi;
    const t=hiAge/1000;
    const up=(pointer!==null && fired) || age<1000 || hiAge<1100;
    const pulling=pointer!==null;
    const goal=up ? 1 : drag*.02;
    const offset=pulling ? drag : age<300 ? 22 : 0;
    const dt=Math.min(.055,(now-previous)/1000);
    if (dt<.03 && !pulling && age>2100 && hiAge>2100 && !reduced.matches) {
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
    winterSky(time);
    const drawPaw=side=>tassel(side,cord.value+idle*4,1.3*sin(time*.003+side),pawPose(side,t));
    const left=drawPaw(-1), right=drawPaw(1);
    paws[0]=left;
    paws[1]=right;
    ctx.drawImage(hat,0,0,200,150);
    horns(root.value);
    const wave=!reduced.matches && t<1.1 ? .21*sin(t*16)*clamp(t/.25)*clamp((1.1-t)/.22) : 0;
    const bleat=effect==='bleat' ? wave : 0;
    const flick=effect==='wave' || effect==='notes' ? wave : bleat;
    ear(ctx,-1,root.value+idle*.10+bleat,tip.value+idle*.11+bleat*.6);
    ear(ctx,1,root.value+idle*.065+flick,tip.value+idle*.08+flick*.6);
    ctx.drawImage(tufts,0,0,200,146);
    greetingArt(t,left,right);
    if (!reduced.matches) raf=requestAnimationFrame(render);
    else if (hiAge<1100) setTimeout(refresh,1101-hiAge);
    else if (age<1800) setTimeout(refresh,age<1000 ? 1001-age : 1801-age);
  }
  function refresh() {
    if (!raf) raf=requestAnimationFrame(render);
  }
  function pop(pulled=false) {
    clearGreeting();
    lastPop=performance.now();
    if (pulled) canvas.dispatchEvent(new CustomEvent('winter-sky-launch'));
    fired=true;
    refresh();
  }
  button.addEventListener('pointerdown',e=>{
    if (pointer!==null || e.button!==0) return;
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)*224/box.width-12;
    const y=(e.clientY-box.top)*254/box.height;
    // Keep the whole sweep of each bouncing paw and its down arrow grabbable.
    // A visitor may aim at its previous position while the greeting plays.
    const padding=Math.max(34,22*224/box.width);
    const onTassel=Math.abs(Math.abs(x-100)-88)<=padding &&
      y>=185-padding && y<=215+padding;
    heldPaw=onTassel || paws.some(paw=>Math.hypot(paw.x-x,paw.y-y)<=padding);
    pointer=e.pointerId;
    button.setPointerCapture(pointer);
    start=e.clientY;
    fired=false;
    refresh();
  });
  button.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer || !heldPaw) return;
    const distance=e.clientY-start;
    drag=34*clamp(distance*6/canvas.getBoundingClientRect().width);
    if(distance>=pullDistance && !fired) pop(true);
    refresh();
  });
  function release(e) {
    if(e.pointerId!==pointer) return;
    if(e.type==='pointerup' && !fired) pop(heldPaw && e.clientY-start>=pullDistance);
    pointer=null;
    heldPaw=false;
    drag=0;
    refresh();
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>button.addEventListener(type,release));
  button.addEventListener('click',e=>{ if(e.detail===0) pop(); });
  button.addEventListener('keydown',e=>{
    if (e.key!=='ArrowDown') return;
    e.preventDefault();
    if (!e.repeat) pop(true);
  });
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible) refresh();
  }).observe(parent);
  parent.classList.add('winter-ready');
  button.hidden=false;
  sayHi.hidden=false;
  refresh();
})();
