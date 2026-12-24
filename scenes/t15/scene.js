// KSB muzic · Ослепительна. Projection, glass and its reflection share one score.
(() => {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI, {sin, cos, exp} = Math;
  const mix = (a,b,f) => a+(b-a)*f;
  function ease(t,a,b) {
    const f = Math.max(0, Math.min(1, (t-a)/(b-a)));
    return f*f*(3-2*f);
  }
  function keys(t,list) {
    for (let i=2; i<list.length; i+=2) {
      if (t <= list[i]) return mix(list[i-1],list[i+1],ease(t,list[i-2],list[i]));
    }
    return list[list.length-1];
  }
  const spectrum = ['#ff5577','#ff9055','#ffe794','#75ffd7','#53caff','#8075ff','#ed65ff'];
  // Onset spacing in the MP3 is ~504 ms. The stop, laugh and pickup are off this grid.
  function score(t,w,h) {
    const s = (a,b) => ease(t,a,b);
    const span = (a,b,c,d) => s(a,b)-s(c,d);
    const k = list => keys(t,list);
    // The instrumental coda tracks back along the strands to the seven lights.
    const close = span(162.82,171.9,173.92,179.5);
    const unit = Math.min(w/710,h/1000)*(1+.44*close);
    const phase = (t-64.03)*119/60;
    const d = phase-2*Math.round(phase/2);
    const kick = d<0 ? (d>-.4 ? -.18*sin(PI*d/.4)**2 : 0) : sin(10*d)*exp(-6*d);
    const power = k([0,.12,15,.2,16,.55,24,.84,32,1,47.8,.4,55.8,1,63.9,1,64.5,.34,
      79.9,.36,80.4,.78,96,.86,96.8,.3,98.8,1,115,1,116,.38,130,.4,130.7,0,138.9,0,
      139.6,.68,146.8,1,163,1,177,.55,179.5,0]);
    const beat = power*kick;
    const face = s(146.29,151.13);
    const still = s(175.95,179.42);
    const block = span(80.35,83.24,84.73,87.8)+span(115.36,116.33,125.39,128.75);
    const pond = span(129.4,131.65,149,154);
    const star = span(89.25,91.85,107,114.6);
    let laugh = 0;
    for (const a of [118.36,121.35,123.51,125.39,126.19,127.13]) {
      const dt=t-a;
      if (dt>=0 && dt<2.1) laugh+=sin(13*dt)*exp(-2.7*dt);
    }
    const blind = span(12.25,14.93,15.52,16.18)*.96+span(16.18,19.37,19.96,21.69)*.88;
    const flare = k([0,.12,6.6,.42,11.74,.65,14.3,.96,14.96,.04,15.52,.04,16.18,.74,
      19.37,.15,20.5,.24,24.09,.86,30,.63,32.28,.9,34.34,1,47.7,.76,48,.26,50.29,.94,
      56,.72,62,1,64.5,.18,77,.53,80,.11,89,.1,92,.42,96,.14,98.87,.88,100.64,1,
      114,.68,115.71,.11,129,.08,131,.18,138,.12,146.29,.68,148.75,1,155,.45,164,.23,179,.07]);
    const orbit = k([0,-.52,11.74,.42,15,.74,20.5,.3,28.17,-.98,34.34,-.16,47.86,1.31,
      55.94,.76,64,-.43,72,-1.23,80,-.12,87.8,.65,92,0,98.87,-.57,108,1.12,115.71,.36,
      119,-.4,125.39,.08,130.62,-.48,139.7,.53,146.29,-.16,151.13,.14,164,-.41,179,.01]);
    const radius = k([0,105,11.74,148,15.3,178,16.18,120,19.37,156,22,121,26.14,143,31.8,105,
      34.34,161,39,119,46,141,48,107,50.29,134,56.51,115,63.9,172,66,215,73.84,260,79.8,109,
      83.24,132,88,96,92,73,96.76,92,98.5,80,100.64,139,112,101,115,133,117,101,127,99,131,84,
      139,74,142,68,146.29,81,147,122,151.13,52,162.8,58,170,54,179.5,43])*(1+.056*beat);
    const swing = (1-still)*(.068*sin(2.07*t)+.028*sin(3.13*t)+.39*laugh+.11*beat);
    const x = w/2+unit*mix(66*sin(.42*t)*(1-block)-orbit*45+110*swing
      -114*star-85*pond, -56+radius*swing, face);
    const y = h*.337+unit*mix(10*sin(t*1.6)-12*beat-34*Math.abs(laugh)
      +k([0,-35,7,0,64,0,72,48,80,0,84.73,-71,86.02,65,86.46,33,87.8,-12,
        92,21,98,0,131,0,138,-32,139.7,58,140.25,32,142,0,146,0]),14+radius*1.26,face);
    return {t,w,h,x,y,unit,orbit,face,block,pond,star,blind,flare,beat,swing,power,phase,still,
      r:radius*unit,spin:t*.59+TAU*(s(31.95,36.32)+s(56,62)+s(98.77,103)+s(146,150))
        +.35*sin(t*1.19)+.13*beat+.46*laugh, clock:span(142.61,143.52,145.48,146.8)};
  }

  function gradient(c,...stops) {
    stops.forEach((v,i)=>c.addColorStop(i/(stops.length-1),v));
    return c;
  }
  function glow(c,x,y,r,color) {
    c.fillStyle = gradient(c.createRadialGradient(x,y,0,x,y,r),color,color+'00');
    c.fillRect(x-r,y-r,2*r,2*r);
  }
  function trace(c,d,color,width=1) {
    c.strokeStyle=color; c.lineWidth=width; c.stroke(new Path2D(d));
  }
  function ring(c,x,y,r,color,lw=1,f=1) {
    c.beginPath(); c.ellipse(x,y,r,r*f,0,0,TAU);
    c.strokeStyle=color; c.lineWidth=lw; c.stroke();
  }
  function glint(c,x,y,r,col) {
    c.save(); c.translate(x,y); c.scale(r,r);
    c.fillStyle=col;
    c.fill(new Path2D('M0 -1 Q.06 -.09 .76 0 Q.06 .09 0 1 Q-.06 .09 -.76 0 Q-.06 -.09 0 -1'));
    c.restore();
  }
  function canvas(w,h) {
    const el=document.createElement('canvas');
    el.width=w; el.height=h;
    return el.getContext('2d');
  }
  function noise(i) {
    const x=sin(i*65.321+4.4)*3664.913;
    return x-Math.floor(x);
  }

  // Painted scenery behind the moving pools of light. Logical coordinates, origin at the jewel.
  function landscape() {
    const c=canvas(2560,1160);
    c.translate(1280,410);
    c.fillStyle=gradient(c.createLinearGradient(0,-400,0,565),'#0a0a23','#241747','#704072','#ff896f','#331d48','#120f29','#090821');
    c.fillRect(-1280,-410,2560,1160);
    glow(c,-250,45,470,'#6342af');
    glow(c,155,42,340,'#ffb485');
    for(let i=0;i<1050;i++) {
      const x=noise(i)*2450-1225,y=noise(i+3500)*505-385;
      c.globalAlpha=noise(i+150)*.8+.16;
      const r=noise(i+79)**4*1.45+.42;
      c.fillStyle=i%3?'#fff5cd':'#8deaff'; c.fillRect(x,y,r,r);
      if (i%28===0) glint(c,x,y,r*6,'#ffeac9');
    }
    c.globalAlpha=1;
    // Layered basalt ridges at the far bank.
    for(let j=0;j<4;j++) {
      c.beginPath(); c.moveTo(-1280,240);
      for(let x=-1280;x<=1280;x+=5) {
        const y=160+j*19-Math.min(132,Math.abs(x)*.32)*(1-.18*j)
          +(22*sin(.026*x+j*7)+9*cos(x*.068-j)+noise(x+j*493)*11)*(1-.21*j);
        c.lineTo(x,y);
      }
      c.lineTo(1280,240); c.closePath();
      c.fillStyle=['#7b477f','#533263','#35214f','#181333'][j]; c.fill();
    }
    c.fillStyle=gradient(c.createLinearGradient(-560,0,560,0),'#1b1434','#74467b','#ef927c','#784980','#1b1434');
    c.fillRect(-1280,236,2560,14);
    for(let i=0;i<1200;i++) {
      const y=noise(i+129)*415;
      c.globalAlpha=noise(i+4857)*.34*(1-y/415);
      c.fillStyle=i%3?'#c793ca':'#ffb588';
      c.fillRect((noise(i)-.5)*1840,249+y,noise(i+531)*96,1.3);
    }
    c.globalAlpha=1;
    // Gilt ribs of the vaulted window on both sides.
    for(const dir of [-1,1]) {
      c.save(); c.scale(dir,1);
      for(let j=0;j<4;j++) {
        const x=305+j*198;
        c.fillStyle=j%2?'#110f29cb':'#1a123589';
        c.fillRect(x,-410,196,1160);
        const arch='M'+x+' 410 V -61 q0 -214 -259 -350';
        trace(c,arch,'#130d2b',38);
        trace(c,arch,'#80476b',21);
        trace(c,arch,'#241739',19);
        trace(c,arch,'#dc897b',1.8);
        for(let a=0;a<5;a++) {
          c.fillStyle=a%2?'#342044':'#a35b73';
          c.fillRect(x-25+a*3,-68+a*4,50-a*6,4);
        }
        ring(c,x+96,-126,49,'#84557a',1);
        glint(c,x+96,-126,24,'#ae7587');
      }
      c.restore();
    }
    return c.canvas;
  }
  function portrait(c,q) {
    const {t,face,still}=q;
    c.save();
    c.globalAlpha=face;
    const profile='M-126 -144 C-52 -239 106 -209 127 -119 Q139 -87 133 -72 C129 -58 164 -39 161 -29 Q160 -22 145 -20 C136 -17 154 -6 141 -1 Q153 5 140 11 C132 18 153 38 126 43 C95 49 69 30 66 64 Q58 109 155 140 Q221 167 250 287 Q0 390 -276 301 Q-265 174 -181 123 Q-89 84 -116 -14Z';
    c.fillStyle=gradient(c.createLinearGradient(-115,5,131,-47),'#170e29','#301533','#753353','#fd956a');
    c.fill(new Path2D(profile));
    trace(c,profile,'#ffecb2',2);
    const hair='M96 -137 Q44 -58 -31 -52 C-58 -24 19 24 -7 116 C-18 159 0 195 80 239 Q-195 254 -423 176 C-284 146 -304 77 -228 20 C-213 6 -223 -107 -162 -166 C-98 -229 42 -246 102 -168 Q124 -146 128 -112 Q117 -133 96 -137Z';
    c.fillStyle=gradient(c.createLinearGradient(-200,-198,-122,252),'#5a2651','#1c1033','#0e1028','#15112b');
    c.fill(new Path2D(hair));
    trace(c,hair,'#ff9b72',2);
    trace(c,'M105 -144 Q43 -73 -34 -64 M-71 -18 C-105 -72 -127 1 -61 14 M-87 -20 Q-101 -35 -83 -37 M85 -78 Q97 -90 120 -81','#f3948e',3);
    trace(c,'M86 -60 Q109 -43 127 -60 Q114 -38 86 -60 M135 -3 L144 -1 M68 50 Q36 39 19 25','#43152e',3);
    trace(c,'M15 64 Q65 144 162 150 M14 76 Q64 158 155 156','#ffd486',1.8);
    const collar='M-119 34 Q-4 148 157 141 Q260 164 280 329 L-280 379 L-244 174Z';
    c.fillStyle=gradient(c.createLinearGradient(0,104,0,320),'#542255','#221633','#110e29');
    c.fill(new Path2D(collar));
    trace(c,'M-21 101 Q68 148 157 141 Q260 164 280 329','#ffca90',2.2);
    trace(c,'M-26 116 Q66 161 159 149 Q195 149 212 169','#f89d84',1.3);
    for(let i=0;i<16;i++) {
      const d=11*sin(.98*t+i*.38)*(1-still);
      c.beginPath(); c.moveTo(98-i*8,-153-i*3);
      c.bezierCurveTo(-150-i*3,-122+d,-112-7*i,138-i*5,-416-i*12,107+6*i+d);
      c.lineWidth=i%4===0?2:1;
      c.strokeStyle=spectrum[i%7]+(i%4?'63':'de'); c.stroke();
    }
    for(let i=0;i<28;i++) {
      const x=-185+noise(41+i)*135, y=noise(65+i)*275-130;
      glint(c,x,y,noise(i+31)*9+1.6,'#ffd7af');
    }
    // The Little Dipper reappears in her hair, this time ending at the stud.
    if(t>163.3) {
      const stars=[[-180,-25],[-178,-71],[-136,-83],[-124,-48],[-180,-25],
        [-124,-48],[-92,-43],[-68,-21],[-56,14]];
      for(let i=0;i<stars.length;i++) {
        const [x,y]=stars[i];
        const a=163.8+i*1.008;
        const f=ease(t,a-.21,a+.32);
        if(!f || i===5) continue;
        c.save(); c.globalAlpha=f*(1-.45*still);
        if(i) {
          const [px,py]=stars[i-1];
          trace(c,'M'+px+' '+py+' L'+x+' '+y,'#ffc794',1.25);
        }
        if(i!==4) {
          glow(c,x,y,15,'#ff815e');
          glint(c,x,y,8+9*exp(-Math.max(0,t-a)*3),'#fff4c4');
        }
        c.restore();
      }
    }
    glint(c,-56,14,13,'#fff2cd');
    c.restore();
  }

  function projection(c,q) {
    const {t,r,unit,phase,star,flare,beat,face,orbit,clock,blind}=q;
    const radius=r/unit;
    const intro=ease(t,11,12)-ease(t,24,28);
    // Gold aperture and eyelids close at the clipped pickup; then the facets let light through.
    c.save();
    c.globalCompositeOperation='screen';
    c.globalAlpha=.52+.17*flare;
    glow(c,0,0,radius*2.35,'#db406f');
    ring(c,0,0,radius*1.35,'#ffd7a3',1.6);
    ring(c,0,0,radius*1.39,'#ffaf92',.85);
    c.rotate(.064*t+.3*orbit);
    for(let j=0;j<60;j++) {
      const l=radius*1.45;
      c.fillStyle=j%5?'#ffcd9677':'#ffeeb9';
      c.fillRect(-.9,l,1.8,(j%5?3:12)*(1+clock));
      if(j%15===0) glint(c,0,l+21,13,'#ffe8b1');
      c.rotate(TAU/60);
    }
    if(clock>0) {
      c.rotate(TAU*ease(t,143.52,145.48)-.064*t-.3*orbit);
      c.fillStyle='#ffeca7';
      c.fillRect(-2,-radius*1.49*clock,4,radius*1.49*clock);
      c.rotate(PI*.57);
      c.fillRect(-2,-radius*1.24*clock,4,radius*1.24*clock);
    }
    c.restore();
    c.save();
    c.globalCompositeOperation='screen';
    c.rotate(.14*sin(.42*t)-orbit*.19);
    const spread=(.148+.037*sin(t*.71)+beat*.04)*(.25+.75*flare)*(1-.69*face);
    const echo=ease(t,47.86,48.35)-ease(t,63.1,64.4)+ease(t,98.77,100)-ease(t,114,115.71);
    for(const [dir,n,strength] of [[1,7,1],[-1,1,.6*(1-echo)],[-1,7,.6*echo]]) {
      if(strength<=0) continue;
      c.save(); c.scale(dir,1);
      for(let j=0;j<n;j++) {
        const col=n===1?'#ffdaa0':spectrum[j];
        const offset=n===1?-.22:(j-3)*spread;
        c.save(); c.rotate(offset);
        const width=n===1?44:40+430*spread;
        c.globalAlpha=flare*(dir===1?.79:strength);
        c.fillStyle=gradient(c.createLinearGradient(0,-width,0,width),col+'00',col+'25',col+'ab',col+'27',col+'00');
        c.beginPath(); c.moveTo(0,-6); c.lineTo(1200,-width*1.8); c.lineTo(1200,width*1.8); c.lineTo(0,6); c.fill();
        c.fillStyle=gradient(c.createLinearGradient(0,0,1060,0),col,col+'7a',col+'00');
        c.fillRect(0,-1.9,1050,3.8);
        c.fillRect(0,6,705,1.2);
        for(let i=0;i<3;i++) {
          const x=(t*107+173*i+91*j)%620;
          glint(c,x,0,(3+7*sin(PI*x/620))*ease(x,24,160),col);
        }
        c.restore();
      }
      c.restore();
    }
    c.restore();
    for(const a of [47.86,49.92]) {
      const age=t-a;
      if(age<=0 || age>=2) continue;
      c.save();
      c.globalAlpha=ease(age,0,.18)*(1-ease(age,.25,2));
      ring(c,0,0,radius*(.65+age*1.6),'#ffdfb6',2.2);
      ring(c,0,0,radius*(.71+age*1.6),'#ffbdcc',1.1);
      c.restore();
    }
    if(intro>0) {
      c.save(); c.scale(radius/160,radius/160);
      c.globalAlpha=intro;
      for(const sign of [-1,1]) {
        c.save(); c.scale(1,(1-blind)*sign);
        trace(c,'M-329 0 Q0 -303 329 0 Q0 -354 -329 0','#ffe9b7',3.3);
        c.restore();
      }
      c.restore();
    }
    if (star>0) {
      c.save(); c.globalAlpha=Math.min(1,star*3);
      const points=[[81,7],[135,-40],[180,-62],[226,-65],[254,-127],[326,-117],[310,-53],[226,-65]];
      points.forEach(([x,y],i)=>{
        const f=ease(star*7.4,i-.65,i+.34);
        if(f===0) return;
        if(i) {
          const [a,b]=points[i-1];
          c.beginPath(); c.moveTo(a,b); c.lineTo(mix(a,x,f),mix(b,y,f));
          c.lineWidth=2; c.strokeStyle='#ffecb9'; c.stroke();
        }
        if(i===7) return;
        glow(c,x,y,24*f,'#ff996a');
        glint(c,x,y,(i?15:23)*f*(1+.19*sin(phase*PI-i)),'#fffbdc');
      });
      c.restore();
    }
  }

  function water(c,q,x,y) {
    const {t,pond,phase}=q;
    c.save(); c.globalAlpha=pond;
    c.fillStyle=gradient(c.createLinearGradient(0,80,0,400),'#19244200','#123358','#201638');
    c.fillRect(-1500,80,3000,350);
    for (const dir of [-1,1]) {
      c.save(); c.translate(dir*85,134);
      c.globalAlpha=pond*(dir===1?ease(t,133.55,135.36):1);
      c.fillStyle=gradient(c.createLinearGradient(0,12,0,176),'#ffe3bd','#ff746c00');
      for(let i=0;i<36;i++) {
        const l=(6+noise(i)*28)*(1+.18*sin(phase+i));
        c.fillRect(-l+12*sin(i+t*2),i*4,l*2,2);
      }
      for(const a of [130.99,131.65,133.55,135.9,137.24,139.7,140.38,143.52,145.48]) {
        const dt=t-a-(dir===1?.22:0);
        if(dt<=0 || dt>=4.2) continue;
        const f=dt/4.2;
        c.save(); c.globalAlpha*=1-f;
        ring(c,0,0,320*f**.7,dir===1?'#ffa1bc':'#89edff',2.4,.21);
        ring(c,0,0,284*f**.7,'#fff8cb',1,.21);
        c.restore();
      }
      c.restore();
    }
    const a=ease(t,134.25,137.24);
    if(a>0) {
      c.globalAlpha=pond*a;
      const yy=y-4*sin(phase);
      glow(c,-x,yy,58,'#ff8667');
      glint(c,-x,yy,42,'#fff4c4');
      ring(c,-x,yy,24+3*sin(phase),'#ffbb90',1.4);
    }
    c.restore();
  }

  function backdrop(c,q,bg) {
    const {w,h,t,unit,orbit,face,pond,still,swing,r}=q;
    const x=(q.x-w/2)/unit,y=(q.y-h*.337)/unit;
    c.save();
    c.fillStyle='#0c0a23'; c.fillRect(0,0,w,h);
    c.translate(w/2,h*.337); c.scale(unit,unit);
    c.drawImage(bg,-1280-72*orbit,-410);
    c.save();
    c.globalAlpha=.26+.36*q.star+.12*q.block;
    c.fillStyle='#080725'; c.fillRect(-1500,-450,3000,1350); c.restore();
    if(pond>0) water(c,q,x,y);
    if(face>0) {
      c.save(); c.globalAlpha=face; glow(c,41,-11,310,'#ffad66');
      ring(c,7,0,217,'#ffe8a3',1.6); ring(c,7,0,221,'#ffe8a3',.75);
      c.restore();
    }
    c.save(); c.translate(x,y);
    projection(c,q);
    c.restore();
    if(face>0) portrait(c,q);
    c.save(); c.translate(x,y); c.rotate(swing);
    const l=r/unit;
    c.globalAlpha=1-face;
    c.strokeStyle='#f8c58d'; c.lineWidth=1.5;
    c.beginPath(); c.moveTo(0,-l*1.06); c.lineTo(0,-740); c.stroke();
    for(let i=1.29*l;i<565;i+=13) ring(c,0,-i,2.4,'#ffdcac',1.35,2.38);
    c.restore();
    for(let i=0;i<91;i++) {
      const X=(noise(i+812)-.5)*1730+24*sin(.52*t+i)-orbit*(i%72);
      const Y=((noise(i+351)*830-t*(9+14*noise(i))+9000)%830)-410;
      c.globalAlpha=(.46+.33*sin(i+1.87*t))*(1-still*.62);
      glint(c,X,Y,noise(i+133)*9+1,'#ffdfaf');
    }
    c.restore();
    if(face>0) {
      c.save(); c.globalAlpha=face;
      c.fillStyle=gradient(c.createLinearGradient(0,h*.337+150*unit,0,h*.337+322*unit),'#110e2900','#110e29c0','#110e29');
      c.fillRect(0,h*.337+150*unit,w,h);
      c.restore();
    }
    c.fillStyle=gradient(c.createLinearGradient(0,h*.45,0,h*.83),'#0c092300','#100927a8','#0c0923ed');
    c.fillRect(0,h*.45,w,h*.55);
  }
  // Four octagonal courses, cut into alternating kite facets. A second set of vertex
  // positions folds the very same stone into the black slab in the spoken callback.
  function crystal(T) {
    const pos=[],slab=[],edges=[];
    const cuts=[[.96,.102,.94,.265],[.37,.54,.87,.348],[-.07,.59,-.71,.348],
      [-.62,.31,-.87,.348],[-1,.001,-.94,.27]];
    function vertex(i,j,k) {
      const [y,r,by,br]=cuts[i];
      const a=TAU*(j+.5*(i%2))/8;
      pos.push(r*cos(a),y,r*sin(a));
      const b=TAU*j/8;
      slab.push(Math.round(cos(b))*br,by,Math.round(sin(b))*br*.59);
      edges.push(+(k===0),+(k===1),+(k===2));
    }
    for(let i=0;i<cuts.length-1;i++) {
      for(let j=0;j<8;j++) {
        vertex(i,j,0); vertex(i,j+1,1); vertex(i+1,j+(i%2),2);
        vertex(i+1,j,0); vertex(i+1,j+1,1); vertex(i,j+1-(i%2),2);
      }
    }
    const geo=new T.BufferGeometry();
    for(const [name,data] of [['position',pos],['slab',slab],['edge',edges]]) {
      geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
    }
    return geo;
  }

  const vertexShader=`
    attribute vec3 slab, edge;
    uniform float fold;
    varying vec3 vEye, vEdge;
    void main() {
      vec4 p=modelViewMatrix*vec4(mix(position,slab,fold),1.);
      vEye=-p.xyz;
      vEdge=edge;
      gl_Position=projectionMatrix*p;
    }`;
  const fragmentShader=`
    varying vec3 vEye, vEdge;
    uniform sampler2D projection;
    uniform vec2 size;
    uniform float fold, light;
    vec3 studio(vec3 v) {
      float a=3.8*v.x-2.7*v.y+v.z;
      float b=12.*(v.z+.36*v.y);
      vec3 base=mix(vec3(.13,.045,.30),vec3(.23,.94,1.),smoothstep(.15,.95,sin(a)));
      base=mix(base,vec3(1.,.28,.65),.74*smoothstep(-.4,.8,cos(a*1.52)));
      base+=vec3(1.,.66,.25)*pow(max(0.,cos(b*.68)),9.)*.8;
      return base+vec3(.85,.89,1.)*pow(max(0.,sin(b+a)),17.);
    }
    void main() {
      vec3 e=normalize(vEye);
      vec3 n=normalize(cross(dFdx(vEye),dFdy(vEye)));
      n=faceforward(n,-e,n);
      vec3 r=reflect(-e,n);
      vec3 ray=refract(-e,n,0.64);
      vec2 uv=gl_FragCoord.xy/size;
      vec2 shift=ray.xy*size.y/size;
      vec3 scene=vec3(texture2D(projection,uv+shift*.36).r,
                      texture2D(projection,uv+shift*.42).g,
                      texture2D(projection,uv+shift*.48).b);
      float rim=pow(1.-abs(dot(e,n)),2.);
      vec3 color=studio(r)*(.56+.36*light)+scene*(.39+.29*light);
      color+=rim*vec3(.46,.79,.99);
      color=mix(color,vec3(.019,.013,.067)+studio(r)*.138,fold);
      vec3 d=vEdge/max(fwidth(vEdge),vec3(.0001));
      float dist=min(d.x,min(d.y,d.z));
      color+=vec3(.44,.34,.23)*(1.-smoothstep(.0,1.05,dist))*(1.-fold);
      color+=vec3(.12,.08,.17)*(1.-smoothstep(.0,4.,dist))*(1.-fold);
      vec3 bright=max(color-.62,vec3(0.));
      color=min(color,vec3(.62))+.38*(1.-exp(-bright*2.35));
      gl_FragColor=vec4(color,1.);
    }`;

  function create({THREE:T,scene,camera,own}) {
    const screen=canvas(2,2);
    const bg=landscape();
    const tex=own(new T.CanvasTexture(screen.canvas));
    tex.generateMipmaps=false;
    tex.minFilter=T.LinearFilter;
    // Texture contains display-referred colors. Both shaders read identical RGB values.
    const wall=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms:{projection:{value:tex}}, depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader:'varying vec2 v; uniform sampler2D projection; void main(){gl_FragColor=texture2D(projection,v);}'
    }));
    wall.frustumCulled=false; wall.renderOrder=-5;
    const mount=new T.Group();
    scene.add(wall,mount);
    const uniforms={projection:{value:tex},fold:{value:0},light:{value:0},size:{value:new T.Vector2()}};
    const gem=new T.Mesh(crystal(T),new T.ShaderMaterial({
      vertexShader,fragmentShader,uniforms,side:T.DoubleSide
    }));
    mount.add(gem);
    const gold=new T.MeshStandardMaterial({color:0xffba57,metalness:.48,roughness:.27});
    function detail(geo,y) {
      const m=new T.Mesh(geo,gold);
      m.position.y=y; mount.add(m); return m;
    }
    const cap=detail(new T.CylinderGeometry(.074,.158,.13,12),.956);
    const hoop=detail(new T.TorusGeometry(.117,.025,9,36),1.121);
    const bezel=detail(new T.TorusGeometry(.15,.017,8,24),.901);
    bezel.rotation.x=PI/2;
    const key=new T.DirectionalLight(0xffe6be,3.8);
    key.position.set(1,2.1,2);
    const rim=new T.DirectionalLight(0xff8bab,3.2);
    rim.position.set(-1,-1,-1);
    scene.add(key,rim,new T.HemisphereLight(0xffeece,0xa05279,1.35));
    return ({time,width,height})=>{
      const q=score(time,width,height);
      if(screen.canvas.width!==width || screen.canvas.height!==height) {
        if(tex.version>1) tex.dispose();
        screen.canvas.width=width; screen.canvas.height=height;
      }
      backdrop(screen,q,bg); tex.needsUpdate=true;
      uniforms.size.value.set(width,height);
      uniforms.fold.value=q.block;
      uniforms.light.value=q.flare+.18*q.beat;
      const d=height*.5/(q.r*Math.tan(camera.fov*PI/360));
      const pitch=.115*sin(time*.45)+.083*q.pond;
      camera.position.set(d*sin(q.orbit)*cos(pitch),d*sin(pitch),d*cos(q.orbit)*cos(pitch));
      camera.lookAt(0,0,0);
      camera.setViewOffset(width,height,width/2-q.x,height/2-q.y,width,height);
      mount.quaternion.copy(camera.quaternion);
      mount.rotateZ(-q.swing);
      mount.rotateX(.13*sin(.68*time)-pitch);
      hoop.rotation.y=.48*sin(time*.58);
      cap.rotation.y=q.spin;
      const slabAngle=(time<105?10:14)*TAU+.36+.14*sin(time*3);
      gem.rotation.y=mix(q.spin-q.orbit,slabAngle,q.block);
    };
  }

  // Canvas-only fallback after WebGL loss. Keep the score, including the final earring.
  const scenery=new WeakMap();
  function paint(c,w,h,t) {
    if(!scenery.has(c)) scenery.set(c,landscape());
    const q=score(t,w,h);
    backdrop(c,q,scenery.get(c));
    c.save(); c.translate(q.x,q.y); c.rotate(q.swing); c.scale(q.r,q.r);
    ring(c,0,-1.1,.12,'#ffc678',.032);
    const b=q.block, a=.56-.2*b;
    const p=[[0,-1],[a,-.32-.59*b],[a*.9,.14+.77*b],[0,1],[-a*.9,.14+.77*b],[-a,-.32-.59*b]];
    for(let i=0;i<6;i++) {
      c.beginPath(); c.moveTo(...p[i]); c.lineTo(...p[(i+1)%6]); c.lineTo(.18*sin(q.spin),-.14); c.closePath();
      c.fillStyle=gradient(c.createLinearGradient(-a,0,a,.16),spectrum[i],spectrum[(i+4)%7],'#ffeec7');
      c.fill(); c.fillStyle='rgba(12,9,40,'+(.14+b*.78)+')'; c.fill();
      c.lineWidth=.009; c.strokeStyle='#ffddb7'; c.stroke();
    }
    c.restore();
  }
  GiftScenes.register('t15',{lyricOffset:false,shade:false,stillTime:153.75,paint,create});
})();
