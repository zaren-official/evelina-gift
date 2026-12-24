// «мило материшься» · Volhey. Вся механика приводится в движение позицией MP3.
(() => {
  'use strict';
  const { PI, sin, cos, exp, min, max, abs, floor, pow } = Math;
  const TAU = 2 * PI;
  const clamp = x => min(1, max(0, x));
  const mix = (a,b,u) => a+(b-a)*u;
  function ramp(t,a,b) {
    const u = clamp((t-a)/(b-a));
    return u*u*(3-2*u);
  }
  const span = (t,a,b,c,d) => ramp(t,a,b)*(1-ramp(t,c,d));
  const echo = 59.98;
  const duration = 120.397333;
  const mod = (x,r) => x-r*floor(x/r);
  function seed(n) {
    return () => (n = (Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
  }

  // Attacks selected from spectral flux. A returning carriage leaves a gap.
  const riff = [.03,.33,.82,1.27,1.58,2.26,2.54,3.03,3.33,3.79,4.09,4.71,
    5.03,5.36,5.98,6.26,6.58,7.55,7.85,8.33,8.78,9.08];
  const waiting = [9.54,9.91,10.34,10.93,11.23,11.71,12.05,12.26,12.85,13.16,13.6,13.78,
    14.43,14.72,15.04,15.78,16.25,16.59,17,17.39,18.02,18.78,19.09,19.8,20.19,20.35,
    20.62,21.11,21.47,21.82,22.34,22.68,23,23.39,23.95,24.26,24.71,25.01,25.46,25.97,
    26.14,26.59,27.49,27.94,28.33,28.59,29.13,29.68];
  const hook = [30.02,30.33,30.65,30.96,31.24,31.59,31.9,32.21,32.53,32.76,33.14,33.31,
    33.46,34.08,34.4,34.71,35.33,35.65,35.96,36.27,36.58,37.04,37.48,37.83,38.14,38.46,
    38.62,39.08,39.23,39.5,39.94,40.34,40.65,40.8,41.19,41.58,41.9,42.21,42.53,42.84,
    43.15,43.46,43.62,44.09,44.4,44.71,45.03,45.33,45.65,45.95,46.27,46.58,46.9,47.21,
    47.53,48,48.31,48.56,49.09,49.48];
  const middle = [49.94,50.34,50.81,50.96,51.28,51.58,51.99,52.38,52.84,53.31,53.62,54.09,
    54.39,54.71,54.87,55.34,55.65,55.96,56.43,56.9,57.21,57.65,58.14,58.46,58.77,59.08,
    59.4,59.86,60.33,60.96,61.28,61.59,61.9,62.21,62.53,62.96,63.26,63.62,64.09,64.4,
    64.87,65.33,65.96,66.28,66.59,66.9,67.21,67.52,67.98,68.46,69.08,69.4];
  const outro = [109.94,110.33,110.64,110.96,111.27,111.58,111.9,112.21,112.53,112.83,
    113.15,113.46,114.08,114.61,115.08,115.7,116.49,117.58,118.82,119.46];
  const turns = [0,2.44,4.94,7.37,9.42,12,14.52,16.93,19.51,22.16,24.56,27.27,29.55,
    32.1,34.59,37.32,39.8,42.1,44.59,47.09,49.73,52.2,54.57,57.11,59.72,62.11,64.71,67.09,
    69.42,71.98,74.5,76.91,79.49,82.14,84.54,87.25,89.53,92.08,94.57,97.3,99.78,
    102.08,104.57,107.07,109.68,112.69,115.9,119.78];
  const hits = [...riff,...waiting,...hook,...middle,...waiting.concat(hook).map(v=>v+echo),...outro];
  const rows = turns.map((start,i) => {
    const next = turns[i+1] ?? duration+1;
    return hits.filter(v => v>=start && v<next);
  });
  function score(time) {
    const t = min(duration,time);
    const line = turns.findLastIndex(v=>v<=t);
    const n = hits.findLastIndex(v=>v<=t);
    const dt = t-(hits[n] ?? -1);
    const next = (hits[n+1] ?? Infinity)-t;
    const push = ramp(dt,-.06,0)*(1-ramp(dt,.014,.15));
    const lift = ramp(-next,-.095,-.018);
    const recoil = dt<.28 ? sin(dt*31)*exp(-dt*13) : 0;
    const play = ramp(dt,.012,.09);
    const count = rows[line].filter(v=>v<=t).length;
    const jump = t-turns[line];
    const returnX = (line && jump<.24) ? 1-ramp(jump,-.025,.11)+.09*sin(jump*36)*sin(PI*jump/.24) : 0;
    const step = (count-(count ? 1-play : 0))/max(1,rows[line].length);
    const local = t>=69.45 ? t-echo : t;
    const lamp = span(local,9.89,10.38,24.7,27.5);
    const warm = span(local,14.55,17,22,25)+span(local,39.61,42,46.85,49.5);
    const hush = span(local,27.18,27.55,29.65,30.04);
    const voice = span(t,59.68,59.91,60.54,60.98)+span(t,64.68,64.9,65.31,65.91);
    const end = ramp(t,112.6,119.95);
    const accent = (.56+.44*span(local,29.69,30,69.35,69.65))*(1-.63*hush)*(1-end);
    return {t,local,n,dt,count,line,jump,returnX,step,push,lift,recoil,play,lamp,warm,hush,voice,end,accent};
  }

  // The lens moves during the return stroke. Each key sets azimuth, elevation,
  // frame height, minimum width on phones, focus height and lateral focus.
  const shots = [
    [0,-.34,.38,11.4,8.6,2.08,0], [4.88,-.15,.42,10.4,8.1,2.1,0],
    [5.18,.18,.48,8.3,6.15,1.55,.18], [9.32,.37,.45,8.05,5.6,1.68,.64],
    [9.77,.23,.26,11.7,8.8,2.23,-.05], [14.44,.05,.22,10.75,8,2.23,0],
    [14.89,-.21,.27,8.35,5.5,2.66,-.48], [19.42,-.34,.28,7.35,4.95,2.83,-.68],
    [19.84,-.23,.37,10.4,8,2.03,0], [24.42,.09,.43,10.8,8.25,2.09,0],
    [24.88,.18,.29,9.3,6.75,2.24,0], [27.22,.19,.28,9.18,6.7,2.24,0],
    [27.63,.02,.22,7.5,4.8,2.42,0], [29.56,.02,.22,7.5,4.8,2.42,0],
    [30.08,-.32,.43,11.1,8.5,2.2,0], [34.5,-.13,.37,10.3,7.8,2.34,0],
    [34.9,.26,.45,8.25,5.9,1.68,.32], [37.24,.17,.42,8,5.5,1.8,.15],
    [37.86,.04,.29,12.45,8.4,2.75,0], [42.02,-.09,.24,12.1,8.35,2.75,0],
    [42.51,-.22,.2,9.4,6.8,3.49,0], [46.98,.07,.17,9.75,6.9,3.48,0],
    [47.42,.23,.33,12.7,8.75,2.69,0], [49.65,.26,.34,12.75,8.8,2.69,0],
    [50.22,.42,.49,9.5,6.55,2.08,.72], [54.5,.27,.54,8.1,5.6,1.6,.24],
    [54.95,-.31,.53,8.55,5.7,1.65,-.6], [59.63,-.43,.44,8.25,5.5,1.68,-.54],
    [59.95,-.04,.18,9.4,6.25,3,0], [62.01,-.04,.18,9.4,6.25,3,0],
    [62.4,.28,.35,10.5,8,2.24,0], [64.56,.33,.34,10.6,8.25,2.27,0],
    [64.96,.04,.15,8.45,5.7,3.1,0], [66.99,.04,.15,8.45,5.7,3.1,0],
    [67.44,-.16,.39,10.6,8.25,2,0], [69.31,-.23,.4,10.95,8.4,2,0],
    [69.87,-.33,.21,12.5,8.95,2.5,0], [74.32,-.13,.22,11.2,8.55,2.35,0],
    [74.91,.24,.25,8.3,5.8,2.75,-.53], [79.43,.07,.2,7.5,4.9,2.9,-.85],
    [79.92,.34,.45,10,7.85,2.05,.17], [84.46,.13,.42,10.52,8.2,2.11,0],
    [84.83,-.18,.32,9.32,6.74,2.47,0], [87.19,-.22,.27,9.18,6.7,2.44,0],
    [87.65,-.02,.16,7.35,4.72,2.6,0], [89.52,-.02,.16,7.35,4.72,2.6,0],
    [90.04,.3,.38,11.65,8.6,2.54,0], [94.45,.16,.3,11.6,8.4,2.66,0],
    [94.95,-.16,.21,9.86,6.9,3.28,0], [97.19,-.21,.19,9.5,6.8,3.47,0],
    [97.78,.08,.28,12.6,8.6,2.87,0], [101.97,-.06,.21,12.3,8.55,2.87,0],
    [102.52,-.26,.19,9.64,6.98,3.67,0], [106.9,-.07,.2,9.55,6.78,3.63,0],
    [107.57,.14,.3,12.45,8.6,2.82,0], [109.6,.17,.32,12.54,8.64,2.79,0],
    [112.8,.08,.36,11.8,8.35,2.68,0], [119.88,-.07,.29,13.65,9.52,2.85,0]
  ];
  function shot(t) {
    const i = shots.findLastIndex(k => k[0]<=t);
    const a=shots[i], b=shots[i+1]||a;
    const f = b===a ? 0 : ramp(t,a[0],b[0]);
    return a.map((v,j)=>mix(v,b[j],f));
  }

  function surface(w,h,draw) {
    const c=document.createElement('canvas');
    c.width=w; c.height=h;
    draw(c.getContext('2d'),w,h);
    return c;
  }
  function grad(g,x,y,w,h,colors) {
    const fill=g.createLinearGradient(x,y,w,h);
    colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));
    return fill;
  }
  function glow(g,x,y,r,color) {
    const f=g.createRadialGradient(x,y,0,x,y,r);
    f.addColorStop(0,color);
    f.addColorStop(1,color.slice(0,7)+'00');
    g.fillStyle=f; g.fillRect(x-r,y-r,2*r,2*r);
  }
  function dot(g,x,y,r,col) {
    g.beginPath(); g.arc(x,y,r,0,TAU); g.fillStyle=col; g.fill();
  }
  function star(g,x,y,r,col) {
    g.beginPath();
    for(let i=0;i<8;i++) {
      const k=i%2 ? .22 : 1;
      g.lineTo(x+k*r*sin(i*PI/4),y+k*r*cos(i*PI/4));
    }
    g.closePath(); g.fillStyle=col; g.fill();
  }

  // Three planes of rooftops seen through the glass. Leave the desk dark.
  function city(g,w,h) {
    const random=seed(881);
    g.fillStyle=grad(g,0,0,0,h*.65,['#16254e','#525789','#aa799f','#fcab9a','#42304f']);
    g.fillRect(0,0,w,h);
    glow(g,w*.56,h*.36,h*.34,'#ffd7afbd');
    for(let i=0;i<180;i++) {
      const x=random()*w,y=random()*.38*h;
      if(i%11===0) star(g,x,y,2+random()*5,'#fff6dcc9');
      else dot(g,x,y,.6+random()*1.7,'#ede6ffac');
    }
    const moon=w*.319, top=.187*h;
    glow(g,moon,top,115,'#ffe8df4d');
    g.fillStyle='#ffefd6'; g.beginPath();
    g.arc(moon,top,35,.23*PI,1.64*PI);
    g.arc(moon+14,top-5,33,1.48*PI,.32*PI,true); g.fill();
    for(let j=0;j<3;j++) {
      const fog=['#79678c','#474568','#242543'][j];
      for(let x=-70;x<w;) {
        const d=(.5+random()*.91)*(80+j*49);
        const y=h*(.321+j*.026+random()*.133);
        g.fillStyle=fog; g.fillRect(x,y,d+1,h-y);
        const slant=random()*53+14;
        g.beginPath(); g.moveTo(x,y); g.lineTo(x+d*.23,y-slant);
        g.lineTo(x+d*.8,y-slant); g.lineTo(x+d,y); g.fill();
        g.fillRect(x+d*.73,y-slant-17,d*.08,24);
        g.fillStyle=['#a696ba','#7f749d','#635e88'][j];
        g.fillRect(x+d*.22,y-slant-3,d*.59,5);
        g.fillRect(x-2,y,d+4,5);
        g.fillRect(x+d*.72,y-slant-20,d*.1,5);
        const cols=max(2,floor(d/(16+j*11)));
        const dx=d/cols;
        for(let l=0;l<cols;l++) for(let k=0;k<6;k++) {
          const X=x+dx*(l+.31),Y=y+13+k*dx*1.12;
          const lit=random()<.36;
          if(lit) glow(g,X+dx*.2,Y+dx*.3,dx*.96,'#ffb07864');
          g.fillStyle=lit ? ['#ffda93','#ffcfae','#fa9369','#ffe0c4'][floor(4*random())] : '#141c444e';
          g.fillRect(X,Y,dx*.4,dx*.58);
          if(j===2) {
            g.fillStyle=fog; g.fillRect(X,Y+.21*dx,dx*.4,2);
            g.fillRect(X+dx*.18,Y,2,dx*.61);
          }
        }
        x+=d;
      }
    }
    // A snow-covered dormer directly across the street.
    const X=w*.637, Y=h*.265;
    g.save(); g.translate(X,Y);
    g.fillStyle='#333458'; g.fillRect(-94,-29,188,270);
    g.fillRect(47,-130,24,80);
    g.fillStyle='#b9b4d5'; g.fillRect(44,-135,30,8);
    g.fillStyle='#282943'; g.beginPath(); g.moveTo(-109,-27);g.lineTo(0,-118);g.lineTo(109,-27);g.fill();
    g.strokeStyle='#c9bfd7'; g.lineWidth=9; g.lineJoin='round';
    g.stroke(); g.fillStyle='#1c244b'; g.fillRect(-43,-30,86,94);
    g.fillStyle='#9e91b8'; g.fillRect(-49,63,98,8);
    g.restore();
    // Two distant strings with soft, out-of-focus bulbs.
    for(const side of [-1,1]) {
      g.save(); g.translate(w*.5,0); g.scale(side,1);
      const arc=u=>-42+sin(u*PI*.88)*h*.238;
      g.strokeStyle='#211930bd'; g.lineWidth=4;g.beginPath();
      for(let i=0;i<=60;i++) g.lineTo(.18*w+.36*w*i/60,arc(i/60));
      g.stroke();
      for(let i=1;i<=13;i++) {
        const u=(i+random()*.37)/13;
        const x=w*(.18+.36*u), y=arc(u)+11;
        g.fillStyle='#3f3046';g.fillRect(x-4,y-15,8,14);
        const r=6+random()*7;
        glow(g,x,y,r*5,'#ffa35da8'); dot(g,x,y,r,'#ffd097ad');dot(g,x,y,r*.54,'#fff4d1');
      }
      g.restore();
    }
    for(let i=0;i<175;i++) {
      const x=random()*w,y=h*(.28+random()*.28),r=2+15*random();
      const c=random()>.36?'#ffbf90':'#96cfff';
      glow(g,x,y,r*3.6,c+'35'); dot(g,x,y,r,c+'47');
    }
    g.fillStyle=grad(g,0,h*.39,0,h*.63,['#221d3c00','#25203ee0','#19172e']);g.fillRect(0,h*.39,w,h*.62);
  }

  function illuminated(g,w,h) {
    g.translate(w*.637,h*.265);
    glow(g,0,10,194,'#ff956583'); glow(g,0,15,113,'#ffb35ea8');
    g.fillStyle=grad(g,0,-25,0,60,['#ffe8b1','#ffb96a']);
    g.fillRect(-39,-26,78,85);
    g.fillStyle='#754050';g.fillRect(-3,-26,6,85);g.fillRect(-39,-2,78,5);
    glow(g,1,13,91,'#ffc3866e');
  }

  function stationery(g,w,h,photo) {
    g.fillStyle=grad(g,0,0,0,h,['#fff3dc','#fff7e7','#f7d8cb','#98607a']);
    g.fillRect(0,0,w,h);
    g.strokeStyle='#8c8aaf55';g.lineWidth=2;
    for(let i=72;i<h;i+=44) {g.beginPath();g.moveTo(21,i);g.lineTo(w-21,i);g.stroke();}
    g.fillStyle='#ed869583';g.fillRect(115,0,3,h);
    g.save();g.translate(w-118,100);g.rotate(.15);
    g.strokeStyle='#b6416988';g.lineWidth=4;
    for(const k of [51,60]) {g.beginPath();g.arc(0,0,k,0,TAU);g.stroke();}
    g.textAlign='center';g.fillStyle='#bd446bba';g.font='62px Georgia';g.fillText('♥',0,22);
    for(let i=0;i<3;i++) {
      g.beginPath();g.moveTo(-168,i*13);
      g.bezierCurveTo(-120,i*13-34,-100,i*13+28,-45,i*13);g.stroke();
    }
    g.restore();
    g.save();g.translate(231,175);g.rotate(-.128);
    g.shadowColor='#4925449c';g.shadowBlur=14;g.shadowOffsetY=9;
    g.fillStyle='#fffaf1';g.fillRect(-151,-150,302,332);
    g.shadowColor='transparent';
    if(photo) g.drawImage(photo,-137,-136,274,274);
    else star(g,0,0,94,'#ce5572');
    g.restore();
  }

  function texture(T,c) {
    const tex=new T.CanvasTexture(c);
    tex.colorSpace=T.SRGBColorSpace;
    return tex;
  }

  function stageSet(T,scene,camera) {
    const plane=new T.PlaneGeometry(1,1);
    const layer=(map,z,opacity=1)=>{
      const part=new T.Mesh(plane,new T.MeshBasicMaterial({
        map,transparent:true,opacity,depthWrite:false,depthTest:false
      }));
      camera.add(part);part.position.z=-z;part.renderOrder=-60+(100-z);
      return part;
    };
    // Opaque sky precedes the 3D subjects. The window uses the same projection.
    const town=surface(2048,1152,city);
    const light=surface(2048,1152,illuminated);
    const sky=surface(2048,1152,(g,w,h)=>{
      g.filter='blur(3px)'; g.drawImage(town,0,0,w,h);
    });
    const map=texture(T,sky);
    map.generateMipmaps=false;map.minFilter=T.LinearFilter;
    const skyline=layer(map,98);
    skyline.material.transparent=false;
    const pane=layer(texture(T,light),97);
    // Keep the windows behind the objects even during a camera push.
    pane.material.depthTest=true;
    const shade=layer(texture(T,surface(4,256,(g,w,h)=>{
      g.fillStyle=grad(g,0,0,0,h*.37,['#18162d00','#18162d08','#18162d57','#18162dea','#18162dff','#18162dff']);
      g.fillRect(0,0,w,h);
    })),1);
    shade.renderOrder=10;
    const flakes=surface(64,64,g=>{
      glow(g,32,32,31,'#eef5ffab');dot(g,32,32,10,'#fffaffef');
    });
    const flake=new T.InstancedMesh(plane,new T.MeshBasicMaterial({
      map:texture(T,flakes),transparent:true,depthWrite:false,opacity:.85
    }),360);
    camera.add(flake); flake.frustumCulled=false;flake.renderOrder=-4;
    const random=seed(472);
    const snow=Array.from({length:flake.count},()=>[random(),random(),random(),random()]);
    const dummy=new T.Object3D();
    // Soft pool of reflected enamel and contact darkening on the tabletop.
    const desk=surface(1024,768,(g,w,h)=>{
      g.translate(w/2,h/2); g.scale(1,.76);
      glow(g,0,0,507,'#f089937d'); glow(g,0,70,335,'#f987a69b');
      glow(g,0,10,260,'#28102be8'); glow(g,0,7,210,'#0c0b21ff');
      g.filter='blur(14px)';g.fillStyle='#0c0b21db';g.fillRect(-140,-75,280,164);
      g.fillStyle='#ff80894a'; g.fillRect(-94,107,188,28);
    });
    const pad=new T.Mesh(plane,new T.MeshBasicMaterial({map:texture(T,desk),transparent:true,depthWrite:false}));
    pad.rotation.x=-PI/2;pad.scale.set(23,17,1);pad.position.y=-.018;
    pad.renderOrder=-3;scene.add(pad);
    return (s,aspect,offset,az,small)=>{
      const slope=2*Math.tan(camera.fov*PI/360);
      const ratio=max(1.81,aspect*1.14);
      const shift=clamp((1.1-aspect)*1.5);
      const cx=-.052*shift+az*.042;
      const cy=offset;
      for(const panel of [skyline,pane]) {
        const h=-panel.position.z*slope;
        panel.scale.set(h*ratio,h*1.04,1);
        panel.position.x=h*ratio*cx;
        panel.position.y=-h*cy;
      }
      const {t,lamp,warm,voice,hush,end,local}=s;
      const shadeY=small ? .31 : .476-.047*ramp(aspect,.55,1.24);
      shade.scale.set(slope*aspect,slope*.72,1);
      shade.position.y=slope*(.5-offset-shadeY-.36);
      shade.material.opacity=span(t,9.12,9.53,109.7,110.18);
      const dawn=warm*.14+lamp*.08;
      skyline.material.color.setRGB(.75+dawn+.16*warm,.79+dawn,.97-.125*warm)
        .multiplyScalar(1-.55*voice-.36*end-.27*hush);
      pane.material.opacity=(.95*lamp+.56*span(local,39.6,42,48,50)+.66*ramp(t,99,102))*(1-.5*end);
      const winter=span(local,23.95,25.1,26.9,27.56)+span(local,32,33.05,35.8,37.14);
      flake.material.opacity=(.7+.3*winter)*(1-.88*hush)*(1-end*.91);
      const elapsed=t-pow(max(0,t-114),2)/12.8;
      for(let i=0;i<snow.length;i++) {
        const [u,v,z,a]=snow[i];
        const d=46+z*36,h=d*slope;
        const x=mod(u+elapsed*(a-.4)*.012+.019*sin(elapsed*.67+41*a),1)-.5;
        const y=mod(v-elapsed*(.018+.056*a),1)-.5;
        const size=h*(.004+.013*a*a)*(1+winter*.64);
        dummy.position.set(h*(x*aspect*1.1+az*.057*(z-.5)),h*(y*.68+.21-cy),-d);
        dummy.scale.setScalar(size*clamp((y+.5)*7));dummy.updateMatrix();
        flake.setMatrixAt(i,dummy.matrix);
      }
      flake.instanceMatrix.needsUpdate=true;
    };
  }

  // Rounded solid, built from a box whose edges follow a quarter circle.
  function rounded(T,w,h,d,r) {
    const geom=new T.BoxGeometry(w,h,d,6,6,6);
    const p=geom.attributes.position, n=geom.attributes.normal;
    const a=new T.Vector3(), b=new T.Vector3(), v=new T.Vector3();
    const half=new T.Vector3(w,h,d).multiplyScalar(.5);
    const core=half.clone().addScalar(-r), low=core.clone().negate();
    for(let i=0;i<p.count;i++) {
      a.fromBufferAttribute(p,i).divide(half);
      b.copy(a).multiplyScalar(3).clampScalar(-1,1).multiply(core);
      v.copy(a).multiplyScalar(1.5).sub(b.clone().divide(core).multiplyScalar(.5)).normalize();
      b.clamp(low,core).addScaledVector(v,r);
      p.setXYZ(i,b.x,b.y,b.z);n.setXYZ(i,v.x,v.y,v.z);
    }
    return geom;
  }
  function workshop(T) {
    const vector=(x,y,z)=>new T.Vector3(x,y,z);
    const put=(parent,obj,x=0,y=0,z=0)=>{
      parent.add(obj);obj.position.set(x,y,z);return obj;
    };
    const group=(parent,...pos)=>put(parent,new T.Group(),...pos);
    const mesh=(parent,geo,mat,...pos)=>put(parent,new T.Mesh(geo,mat),...pos);
    const cube=new T.BoxGeometry(), drum=new T.CylinderGeometry(1,1,1,32);
    const quad=new T.PlaneGeometry();
    function box(parent,mat,w,h,d,x,y,z,r=0) {
      if(r) return mesh(parent,rounded(T,w,h,d,min(r,.495*min(w,h,d))),mat,x,y,z);
      const o=mesh(parent,cube,mat,x,y,z); o.scale.set(w,h,d);return o;
    }
    function cylinder(parent,mat,r,len,x,y,z,axis='y') {
      const o=mesh(parent,drum,mat,x,y,z);o.scale.set(r,len,r);
      if(axis==='x')o.rotation.z=PI/2;
      if(axis==='z')o.rotation.x=PI/2;
      return o;
    }
    function pipe(parent,mat,r,path,closed=false) {
      const c=new T.CatmullRomCurve3(path.map(p=>vector(...p)),closed);
      return mesh(parent,new T.TubeGeometry(c,path.length*5,r,8,closed),mat);
    }
    function batch(parent,geometry,mat,count) {
      const set=new T.InstancedMesh(geometry,mat,count);
      set.frustumCulled=false; parent.add(set);return set;
    }
    const studio=texture(T,surface(512,256,(g,w,h)=>{
      g.fillStyle=grad(g,0,0,0,h,['#503151','#ffdbc2','#fff9ec','#9c586c','#392139','#ffb77a','#633047']);
      g.fillRect(0,0,w,h);
      g.fillStyle='#fff7e2';g.fillRect(5,35,135,63);g.fillRect(338,59,109,61);
      g.fillStyle='#3e2439';g.fillRect(154,0,29,148);g.fillRect(277,60,27,84);
    }));
    studio.mapping=T.EquirectangularReflectionMapping;
    const surfaceMat=(color,reflectivity=0,shine=45,specular=0x664451)=>new T.MeshPhongMaterial({
      color,specular,shininess:shine,envMap:reflectivity?studio:null,
      combine:T.MixOperation,reflectivity
    });
    const brass=surfaceMat(0xffb05c,.32,64,0xffddb5);
    const lightGold=surfaceMat(0xffdb94,.28,80,0xffe6a3);
    const ink=surfaceMat(0x261731,.07,54);
    const ruby=surfaceMat(0xa41f51,.1,90);
    const rose=surfaceMat(0xf86592,.12,80,0xffc7cf);
    const blush=surfaceMat(0xff98ae,.095,60,0xeeb7c5);
    const wine=surfaceMat(0x551e3d,.07);
    const cream=surfaceMat(0xffeac3,.055,42);
    const steel=surfaceMat(0x9384a3,.38,67,0xd4ddff);
    const red=surfaceMat(0xe32655,.065,36,0xc45e76);
    const hearth=surfaceMat(0xff395b,.18,95,0xffe6db);
    const heartShape=new T.Shape();
    heartShape.moveTo(0,-.94);
    heartShape.bezierCurveTo(-.36,-.59,-1,.0,-1,.47);
    heartShape.bezierCurveTo(-1,1.08,-.28,1.16,0,.61);
    heartShape.bezierCurveTo(.28,1.16,1,1.08,1,.47);
    heartShape.bezierCurveTo(1,0,.36,-.59,0,-.94);
    const heartGeo=new T.ExtrudeGeometry(heartShape,{depth:.23,bevelSegments:4,steps:1,bevelSize:.082,bevelThickness:.1,curveSegments:12});
    function heart(parent,mat,r,x,y,z) {
      const o=mesh(parent,heartGeo,mat,x,y,z); o.scale.setScalar(r);return o;
    }
    return {vector,put,group,mesh,quad,box,cylinder,pipe,batch,cube,drum,heart,
      brass,lightGold,ink,ruby,rose,blush,wine,cream,steel,red,hearth};
  }

  function keyboard(T,parent,kit) {
    const {box,brass,ink,ruby,cream,drum,batch}=kit;
    const glyphs='ЙЦУКЕНГШЩЗХФЫВАПРОЛДЖЯЧСМИТЬБЮ♥';
    const atlas=texture(T,surface(1024,512,(g,w,h)=>{
      g.textAlign='center';g.textBaseline='middle';
      for(let i=0;i<glyphs.length;i++) {
        g.fillStyle=i===30?'#fff5cd':'#452039';g.font='bold 80px Georgia, serif';
        g.fillText(glyphs[i],64+128*(i%8),70+128*floor(i/8));
      }
    }));
    const keys=[];
    for(let row=0;row<3;row++) {
      const count=row?10:11;
      for(let j=0;j<count;j++) keys.push([(j-(count-1)/2)*.478+(row===1?-.113:0),
        1.148-row*.134,.48+row*.457]);
    }
    // Per-key UVs are baked into the plane instead of one material per letter.
    const pos=[],uv=[],faces=[];
    keys.forEach((_,i)=>{
      for(let j=0;j<4;j++) {
        pos.push(0,0,0);uv.push((i%8+j%2)/8,1-(floor(i/8)+floor(j/2))/4);
      }
      faces.push(i*4,i*4+2,i*4+1,i*4+2,i*4+3,i*4+1);
    });
    const textGeo=new T.BufferGeometry();
    textGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    textGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    textGeo.setIndex(faces);
    const caps=new T.Mesh(textGeo,new T.MeshBasicMaterial({map:atlas,transparent:true,depthWrite:false}));
    caps.frustumCulled=false;parent.add(caps);
    const stems=batch(parent,drum,ink,keys.length),rims=batch(parent,drum,brass,keys.length);
    const tops=batch(parent,drum,cream,keys.length);
    tops.setColorAt(30,new T.Color(0xd82059));
    const dummy=new T.Object3D();
    const bar=box(parent,ruby,3.54,.18,.33,0,.706,1.91,.083);
    const barTop=box(parent,cream,3.52,.149,.322,0,.766,1.915,.067);
    for(const dir of [-1,1]) {
      box(parent,brass,.58,.21,.34,dir*2.15,.706,1.91,.08);
      box(parent,ink,.56,.14,.33,dir*2.15,.78,1.91,.065);
    }
    const index=n=>mod(n*13+3*floor(n/4),31);
    return s=>{
      const {n,dt,lift,push,recoil,accent}=s;
      const active=index(n),next=index(n+1);
      const points=textGeo.attributes.position;
      keys.forEach(([x,home,z],i)=>{
        const travel=i===active?push+recoil*.35:i===next?lift*.56:0;
        const y=home-.199*accent*travel;
        dummy.rotation.x=.175;
        const place=(set,r,h,dy)=>{
          dummy.position.set(x,y+dy,z);dummy.scale.set(r,h,r);dummy.updateMatrix();
          set.setMatrixAt(i,dummy.matrix);
        };
        place(stems,.068,.51,-.246);place(rims,.214,.134,0);place(tops,.184,.073,.06);
        for(let j=0;j<4;j++) {
          const forward=(floor(j/2)-.5)*.338;
          points.setXYZ(i*4+j,x+(j%2-.5)*.338,y+.102-forward*.174,z+.018+forward*.985);
        }
      });
      points.needsUpdate=true;
      for(const set of [stems,rims,tops])set.instanceMatrix.needsUpdate=true;
      const drop=mod(n,4)===0 ? push*.102*accent:0;
      bar.position.y=.706-drop;barTop.position.y=.766-drop;
    };
  }

  function basket(T,parent,kit) {
    const {batch,cube,ink,steel,brass,lightGold,pipe,box,group,cylinder,ruby,red,heart,hearth}=kit;
    const count=21;
    const arms=batch(parent,cube,steel,count);
    const tips=batch(parent,cube,lightGold,count);
    const rollers=[];
    for(const side of [-1,1]) {
      const spindle=group(parent,side*2,1.49,-.588);
      cylinder(spindle,ink,.572,.096,0,0,0);
      cylinder(spindle,red,.51,.08,0,.059,0);
      cylinder(spindle,ink,.483,.051,0,.116,0);
      cylinder(spindle,brass,.154,.109,0,.16,0);
      for(let i=0;i<5;i++) {
        const a=i/5*TAU;
        cylinder(spindle,ruby,.092,.017,.32*cos(a),.143,.32*sin(a));
      }
      rollers.push(spindle);
      pipe(parent,ink,.056,[[side*2,1.581,-.12],[side*1.5,1.65,-.26],[side*.48,1.923,-.961],[0,1.98,-.96]]);
      pipe(parent,red,.033,[[side*2,1.635,-.12],[side*1.5,1.707,-.26],[side*.48,1.97,-.961],[0,2.025,-.96]]);
      box(parent,brass,.083,.46,.113,.36*side,1.88,-.922,.03);
    }
    const dummy=new T.Object3D(), base=new T.Vector3(),tip=new T.Vector3(),up=new T.Vector3(0,1,0);
    const axis=new T.Vector3();
    return s=>{
      const {push,lift,n,dt,play,recoil,accent}=s;
      const spin=(n+play)*.225;
      rollers[0].rotation.y=spin;rollers[1].rotation.y=-spin;
      for(let i=0;i<count;i++) {
        const theta=(i-10)*.132;
        const active=mod(n*8,21)===i?push:mod((n+1)*8,21)===i?lift*.85:0;
        const tap=clamp(active*min(1,accent*1.66));
        base.set(1.38*sin(theta),1.392,-.816+.935*cos(theta));
        tip.set(.891*sin(theta)*(1-tap),1.63-.052*cos(theta)+tap*.454+.21*sin(PI*tap),
          -1.32+.41*tap+.33*sin(PI*tap));
        axis.subVectors(tip,base);dummy.scale.set(.062,axis.length(),.082);
        dummy.position.addVectors(tip,base).multiplyScalar(.5);
        dummy.quaternion.setFromUnitVectors(up,axis.normalize());
        dummy.updateMatrix();arms.setMatrixAt(i,dummy.matrix);
        dummy.position.copy(tip);dummy.scale.set(.122,.17,.138);
        dummy.updateMatrix();tips.setMatrixAt(i,dummy.matrix);
      }
      tips.instanceMatrix.needsUpdate=arms.instanceMatrix.needsUpdate=true;
    };
  }

  function carriage(T,parent,kit,photo) {
    const {group,mesh,quad,box,cylinder,pipe,brass,lightGold,cream,ink,ruby,steel,rose,blush}=kit;
    const frame=group(parent,0,1.836,-1.37);
    cylinder(frame,ink,.315,5.97,0,0,0,'x');
    cylinder(frame,steel,.087,7.15,0,0,0,'x');
    for(const side of [-1,1]) {
      cylinder(frame,brass,.328,.13,side*2.88,0,0,'x');
      cylinder(frame,ruby,.28,.31,side*3.35,0,0,'x');
      cylinder(frame,lightGold,.294,.062,side*3.46,0,0,'x');
      cylinder(frame,ink,.213,.093,side*3.529,0,0,'x');
      box(frame,blush,.29,.58,.86,side*2.68,-.182,-.056,.13);
      box(frame,brass,.081,.33,.13,side*2.5,.161,.294,.035);
      cylinder(frame,ink,.105,.23,side*1.927,.304,.35,'x');
    }
    const lever=group(frame,-2.94,-.117,.02);
    pipe(lever,lightGold,.061,[[0,0,0],[0,.48,0],[-.12,.62,.18],[-.67,.67,.67],[-.73,.67,1]]);
    cylinder(lever,ink,.111,.51,-.738,.67,.981,'z');
    cylinder(lever,brass,.114,.05,-.738,.67,1.24,'z');
    const page=group(frame,0,.038,.313);
    page.rotation.x=-.19;
    const paper=texture(T,surface(1024,532,(g,w,h)=>stationery(g,w,h,photo)));
    paper.anisotropy=4;
    const sheet=new T.PlaneGeometry(4.65,2.435,24,24);
    const attr=sheet.attributes.position;
    for(let i=0;i<attr.count;i++) {
      const y=attr.getY(i)+1.2175;
      attr.setY(i,y);attr.setZ(i,-.285*pow(y/2.435,4));
    }
    sheet.computeVertexNormals();
    mesh(page,sheet,new T.MeshBasicMaterial({map:paper,side:T.DoubleSide}));
    // Clip the supplied cover onto the upper left of the sheet.
    pipe(page,brass,.029,[[-1.331,2.35,-.3],[-1.365,2.45,-.241],[-1.349,2.45,-.148],
      [-1.305,2.17,-.027],[-1.244,2.035,-.007],[-1.118,2.052,-.014],
      [-1.128,2.289,-.139],[-1.202,2.403,-.191],[-1.24,2.226,-.093]]);
    const print=surface(512,128,()=>{});
    const stamp=texture(T,print);
    const impression=mesh(page,quad,new T.MeshBasicMaterial({map:stamp,transparent:true,depthWrite:false}),.13,.478,.02);
    impression.scale.set(2.4,.606,1);
    let last='';
    cylinder(frame,lightGold,.041,5.14,0,.302,.35,'x');
    return s=>{
      const {step,line,jump,count,t,returnX,play,recoil,n,hush}=s;
      const width=1.36;
      const pos=width*(.5-step-returnX);
      frame.position.x=pos;
      frame.position.y=1.836+.032*recoil;
      lever.rotation.x=-.35*returnX+.04*recoil;
      page.rotation.x=-.19-.11*returnX-.015*recoil+.03*sin(t*.97)*(1-s.end);
      const visible=count-(play<.3 && count>0 ? 1:0);
      const key=line*100+visible;
      if(last===key)return;
      last=key;
      const g=print.getContext('2d'); g.clearRect(0,0,512,128);
      g.textAlign='center'; g.font='bold 51px Georgia, serif';
      for(let row=-1;row<=0;row++) {
        if(!rows[line+row])continue;
        const len=rows[line+row].length;
        for(let j=0;j<(row===0?visible:len);j++) {
          const glyph='!*?♥#!%&?*!'[mod(3*line+row+j,11)];
          g.fillStyle=glyph==='♥'||j%3===0?'#be3259':'#442039';
          g.fillText(glyph,81+width*j/max(1,len)*213,111+row*57);
        }
      }
      stamp.needsUpdate=true;
    };
  }

  function machine(T,scene,kit,photo) {
    const {group,box,pipe,heart,cylinder,brass,lightGold,rose,blush,wine,ruby,ink,cream,hearth}=kit;
    const body=group(scene);
    for(const side of [-1,1]) {
      for(const z of [-1.39,1.8])cylinder(body,ink,.25,.23,side*2.47,.12,z);
    }
    box(body,wine,6.1,.37,4.35,0,.344,.086,.165);
    box(body,brass,6.17,.145,4.388,0,.43,.086,.071);
    box(body,rose,6.26,.242,4.42,0,.495,.086,.115);
    box(body,ink,5.61,.263,2.44,0,.721,.94,.129).rotation.x=.179;
    box(body,rose,6.24,.879,2.12,0,.84,-1.082,.34);
    box(body,wine,5.57,.362,1.77,0,1.24,-.772,.17);
    box(body,ink,2.91,.392,1.54,0,1.271,-.607,.13);
    for(const side of [-1,1]) {
      box(body,blush,.498,.62,3.97,side*2.847,.899,.079,.22).rotation.x=.171;
      box(body,rose,.67,.66,1.988,side*2.747,1.213,-.97,.298);
      pipe(body,lightGold,.025,[[side*2.606,1.43,-.93],[side*2.61,1.264,-.058],
        [side*2.636,.974,1.53],[side*2.621,.862,1.961]]);
      cylinder(body,brass,.067,.039,side*2.837,1.097,.857);
    }
    // A winged heart, repeated on the space bar and the final knot.
    box(body,blush,5.539,.308,.379,0,1.253,.137,.116);
    for(const x of [-1,1]) {
      for(let i=0;i<3;i++) {
        box(body,lightGold,1.27-i*.18,.026,.031,x*(.912-i*.09),1.337-i*.066,.326,.012);
      }
    }
    heart(body,brass,.184,0,1.275,.352);heart(body,hearth,.129,0,1.275,.41);
    box(body,blush,5.985,.39,.293,0,.516,2.163,.14);
    box(body,lightGold,1.74,.043,.029,0,.55,2.319,.013);
    heart(body,brass,.145,0,.54,2.325);heart(body,hearth,.105,0,.54,2.363);
    const keys=keyboard(T,body,kit);
    const bars=basket(T,body,kit);
    const platen=carriage(T,body,kit,photo);
    return s=>{
      body.rotation.z=-s.returnX*.009;
      keys(s);bars(s);platen(s);
    };
  }

  // On «снежная царица», snow from the window gathers at the platen.
  function frost(T,scene,kit) {
    const pane=kit.group(scene,.52,3.04,-.48);
    const ice=new T.MeshPhongMaterial({color:0x9fe5ff,specular:0xffffff,
      emissive:0x324670,shininess:60});
    const crystal=texture(T,surface(192,192,(g,w,h)=>{
      g.translate(w/2,h/2);
      g.lineJoin=g.lineCap='round';
      for(const [color,width] of [['#345081',11],['#bdeeff',7],['#ffffff',3]]) {
        g.strokeStyle=color;g.lineWidth=width;
        g.beginPath();
        for(let i=0;i<6;i++) {
          g.moveTo(0,0);g.lineTo(0,-82);
          for(const j of [28,53]) {g.moveTo(-21,-j-18);g.lineTo(0,-j);g.lineTo(21,-j-18);}
          g.rotate(PI/3);
        }
        g.stroke();
      }
      star(g,0,0,27,'#fff');
    }));
    const material=new T.MeshBasicMaterial({map:crystal,alphaTest:.32,side:T.DoubleSide});
    const shards=[];
    const mount=kit.group(pane);
    const jewel=new T.OctahedronGeometry(.144);
    const line=[];
    for(let i=-2;i<=2;i++) {
      const top=.9-.17*abs(i);
      line.push([i*.443,top-.24,0]);
      if(i<2)line.push([i*.443+.22,.014,.032]);
      kit.mesh(mount,jewel,ice,i*.419,-.13+i*i*.018,.047);
      shards.push({i,top,flake:kit.mesh(pane,kit.quad,material)});
    }
    kit.pipe(mount,ice,.052,line);
    kit.pipe(mount,kit.lightGold,.045,[[-.905,.33,0],[-.806,-.134,0],[0,-.243,0],[.806,-.134,0],[.905,.33,0]]);
    return ({t,local})=>{
      const fall=span(local,32.14,33.79,34.49,35.38);
      pane.visible=fall>0;
      if(!pane.visible)return;
      const rise=span(local,33.04,33.91,34.51,35.11);
      mount.scale.setScalar(rise);
      mount.visible=rise>0;
      pane.rotation.set(-.13,.14*sin(3*local),.052*sin(4*local));
      for(const {i,top,flake} of shards) {
        const onset=32.14+.14*(2-abs(i));
        const u=ramp(local,onset,33.74+abs(i)*.08);
        const v=ramp(local,34.52,35.33);
        const side=t>70?-1:1;
        flake.position.set(i*.443+(1-u)*(i*.75-side*1.14)+i*v,
          top-.172+(1-u)*(1.56-.234*i)-1.4*v,.079+.29*sin(u*PI));
        flake.rotation.z=side*PI*(1-u+v)+.174*i;
        flake.scale.setScalar((.67-.112*abs(i))*ramp(local,onset,onset+.31)*(1-v));
      }
    };
  }

  function satin(g,w,h) {
    g.fillStyle=grad(g,0,0,0,h,['#ffe598','#ef3766','#c51a50','#ff7b96','#ffbec6','#fa6480','#c1174b','#9e1d49','#ffe7a2']);
    g.fillRect(0,0,w,h);
    g.strokeStyle='#ffddb7';g.lineWidth=4;
    for(const dir of [-1,1]) {
      g.save(); if(dir<0){g.translate(0,h);g.scale(1,-1);}
      g.fillStyle='#ffe2a5';g.fillRect(0,2,w,6);g.fillRect(0,39,w,3);
      for(let x=0;x<w;x+=32) {
        g.beginPath();g.arc(x+16,10,14,0,PI);g.stroke();
        g.globalCompositeOperation='destination-out';dot(g,x+16,15,7,'#000');g.globalCompositeOperation='source-over';
        dot(g,x+1,30,4,'#ffeabd');
      }
      g.restore();
    }
    for(let i=0;i<8;i++) star(g,32+64*i,h/2,10,'#fff5b4');
  }

  function ribbon(T,kit,root,side,tail,cloth) {
    const data=tail ? [[0,0,-.08],[.43,-.38,-.01],[.85,-1.02,.16],[1.44,-1.38,.46],
      [1.71,-1.28,.6],[2.07,-1.52,.62],[2.22,-1.89,.77]] :
      [[.014,.06,.02],[.89,.78,-.13],[1.91,1.22,-.41],[2.56,1.2,-.33],[2.84,.77,-.15],
        [2.78,.09,.07],[2.39,-.329,.219],[1.81,-.402,.29],[.96,-.12,.238],[0,-.08,.12]];
    const path=new T.CatmullRomCurve3(data.map(([x,y,z])=>kit.vector(x*side,y,z)));
    const segments=tail?54:100, steps=8, pts=[],uv=[],faces=[];
    const p=new T.Vector3(),v=new T.Vector3(),across=new T.Vector3();
    for(let i=0;i<=segments;i++) {
      const u=i/segments;
      path.getPointAt(u,p);path.getTangentAt(u,v);
      const turn=tail?.62*sin(u*8.6):.5*cos(u*TAU*1.72);
      across.set(-v.y*side,v.x*side,0).normalize().applyAxisAngle(v,turn);
      const width=tail?mix(.13,.33,u):.117+.169*pow(sin(u*PI),.64);
      for(let j=0;j<=steps;j++) {
        const f=2*j/steps-1;
        const cut=tail ? .255*ramp(u,.8,1)*(1-abs(f)):0;
        pts.push(p.x+f*width*across.x-v.x*cut,p.y+f*width*across.y-v.y*cut,
          p.z+f*width*across.z+.076*(1-f*f)+.018*cos(f*PI*2));
        uv.push(u*(tail?1.5:3.5),j/steps);
        if(i<segments && j<steps) {
          const k=i*(steps+1)+j;
          faces.push(k,k+1,k+steps+1,k+1,k+steps+2,k+steps+1);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(faces);geo.computeVertexNormals();
    const part=kit.mesh(root,geo,cloth);
    return {path,part,side,tail,draw(u,t,amp) {
      geo.setDrawRange(0,6*steps*Math.round(segments*u));
      part.rotation.z=side*(tail?.063:.025)*sin(t*2.7+.3*side)*amp;
      part.rotation.y=side*(tail?.17:.044)*sin(t*2+.45*side)*amp;
    }};
  }

  function bowState(t) {
    const first=t<69.45, u=first?t:t-echo;
    const ring=first ? span(u,37.46,40.86,49.57,54.7) : ramp(u,30.01,38.52);
    const tails=first ? .55*span(u,42.15,45.75,48.9,51.58) : ramp(u,37.46,42.24);
    const knot=first ? span(u,38.56,39.6,49.48,51.9) : ramp(u,38.58,39.56);
    const snap=first ? 38.62 : 98.6;
    const tension=span(t,snap-.5,snap-.02,snap+.04,snap+.43);
    return {ring,tails,knot,tension,first};
  }

  function knotwork(T,scene,kit) {
    const {mesh,group,heart,hearth,lightGold,brass,ruby,box,quad}=kit;
    const center=group(scene,0,4.267,-.078);
    const map=texture(T,surface(512,256,satin));
    map.wrapS=T.RepeatWrapping;map.anisotropy=4;
    const cloth=new T.MeshPhongMaterial({map,side:T.DoubleSide,alphaTest:.5,
      specular:0x9a5164,shininess:27,emissive:0x380719});
    const loops=[];
    for(const side of [-1,1]) for(const tail of [false,true])loops.push(ribbon(T,kit,center,side,tail,cloth));
    const lock=group(center,0,0,.371);
    box(lock,ruby,.87,.786,.523,0,0,0,.25).rotation.z=-.064;
    heart(lock,lightGold,.437,0,.013,.211);heart(lock,hearth,.344,0,.031,.331);
    const glint=mesh(lock,quad,new T.MeshBasicMaterial({
      map:texture(T,surface(128,128,g=>{glow(g,64,64,63,'#fff3b688');star(g,64,64,62,'#fff7dd');})),
      transparent:true,depthWrite:false
    }),-.176,.242,.55);
    // Each index is a stamp on the film. First loose type, then part of the lace.
    const symbols=['!','?','#','♥','*','&'];
    const marks=symbols.map((symbol,i)=>{
      const tex=texture(T,surface(128,128,g=>{
        g.font='bold '+(symbol==='♥'?98:115)+'px Georgia, serif';
        g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
        g.strokeStyle='#791439';g.lineWidth=12;
        g.strokeText(symbol,64,symbol==='*'?88:68);
        g.fillStyle=i%3===0?'#fff1c8':'#ffce78';g.fillText(symbol,64,symbol==='*'?88:68);
      }));
      return new T.MeshBasicMaterial({map:tex,alphaTest:.38,side:T.DoubleSide});
    });
    const stars=[];
    loops.forEach((loop,index)=>{
      const len=loop.tail?9:19;
      for(let j=0;j<len;j++) {
        const u=(j+.5)/len;
        const end=loop.path.getPointAt(u);
        const dir=loop.path.getTangentAt(u);
        const a=Math.atan2(dir.y,dir.x);
        const tilt=mod(a+PI/2,PI)-PI/2;
        const obj=mesh(center,quad,marks[mod(5*j+index,marks.length)]);
        stars.push({obj,loop,u,end,tilt});
      }
    });
    const loose=Array.from({length:18},(_,i)=>mesh(scene,quad,marks[mod(i*5,marks.length)]));
    const questions=[];
    for(const side of [-1,1]) {
      const question=group(scene);
      const arch=[[-.527,.35,0],[-.508,.65,0],[-.248,.902,0],[.28,.9,0],[.549,.58,0],
        [.493,.244,0],[.082,-.071,0],[0,-.32,0]];
      kit.pipe(question,ruby,.173,arch);kit.pipe(question,lightGold,.103,arch.map(([x,y])=>[x,y,.129]));
      heart(question,brass,.222,0,-.788,0);heart(question,hearth,.158,0,-.776,.073);
      questions.push(question);
    }
    const tmp=new T.Vector3();
    return s=>{
      const {t,local,n,dt,end,accent,recoil,hush}=s;
      const {ring,tails,knot,tension,first}=bowState(t);
      const amp=(1-end)*(1-hush);
      const spring=.024*recoil*accent;
      const slip=span(t,49.57,52.6,54.68,56);
      center.position.y=4.267+.122*sin(t*1.83)*amp-.65*slip-.37*ramp(t,111.58,119.7);
      center.rotation.z=.047*sin(t*1.38)*amp-.49*slip;
      center.rotation.y=.108*sin(t*.915)*amp;
      center.scale.set((first?.908:1)*(1+tension*.081+spring),1-.18*tension+spring,1);
      lock.visible=knot>0;
      lock.scale.setScalar(knot*(1+.135*tension+.09*sin(knot*PI)));
      lock.rotation.z=(1-knot)*PI*.43+.038*sin(2*t)*amp;
      glint.scale.setScalar(.25+.226*span(local,39.05,39.35,39.46,40.13));
      for(const loop of loops) loop.draw(loop.tail?tails:ring,t,amp);
      for(const {obj,loop,u,end:dest,tilt} of stars) {
        const filled=loop.tail?tails:ring;
        const flight=ramp(filled,max(0,u-.22),u);
        obj.visible=flight>.001;
        if(!obj.visible)continue;
        const v=1-flight, arc=sin(PI*flight);
        tmp.copy(dest).applyEuler(loop.part.rotation);
        obj.position.set(tmp.x*flight+loop.side*arc*(.4+u),mix(-2.24,tmp.y,flight)+arc*(.75+u),
          tmp.z*flight+.135+.82*arc);
        obj.rotation.z=tilt*flight+v*loop.side*3.86;
        obj.rotation.y=loop.side*v*2.34;
        obj.scale.setScalar((.321+.19*arc)*ramp(flight,0,.19));
      }
      for(let i=0;i<loose.length;i++) {
        const j=n-i, obj=loose[i],start=hits[j],age=t-start;
        const chorus=span(local,29.52,30.02,47.02,49.4), poem=span(t,49.6,50.4,58.4,59.68);
        const strength=max(chorus,poem,.62*span(local,17,19.65,26.8,27.28),.75*span(t,109.7,110.3,112.3,114.3));
        obj.visible=!!(strength && age>=0 && age<2 && (j%2===0 || chorus>.5 || poem));
        if(!obj.visible)continue;
        const f=age/2,side=j%2===0?(j%4===0?-1:1):(j%4===1?1:-1);
        const r=sin(PI*f);
        const spread=1.86+mod(j*1.732,1)*2.69;
        obj.position.set(side*(f*spread+.56*r),2.057+r*(1.16+mod(j*1.414,1)*1.59)+f*1.38,
          -.901+1.18*r+sin(j*3.1)*f*1.74);
        obj.rotation.set(.45*sin(f*TAU),.55*sin(f*PI*3),side*(r*.69+f*(j%3===0?TAU:-1)));
        obj.scale.setScalar((.38+.18*sin(j*4))*strength*ramp(f,0,.109)*(1-ramp(f,.7,1)));
      }
      questions.forEach((q,i)=>{
        const a=i?64.71:59.78;
        const f=span(t,a,a+.275,a+.805,a+1.29),k=i?1:-1;
        q.visible=f>0;
        q.position.set(k*.37*f,2.1+1.453*f+.164*sin(f*PI),-.71+.87*f);
        q.rotation.set(0,k*(1-f)*PI*.71,k*(.108+(1-f)*.46));
        q.scale.setScalar(f*(1+.08*sin(f*PI)));
      });
    };
  }

  // file:// pages can display a WebP but Chrome doesn't allow an external file
  // as a WebGL texture there. This is the byte-identical local WebP for that case.
  const diskPhoto='data:image/webp;base64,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';
  let cover;
  async function prepare({url,signal}) {
    const img=new Image();
    const src=url('Обложка/volhey-milo-materishsya.webp');
    img.src=src.startsWith('file:') ? diskPhoto : src;
    try { await img.decode(); }
    catch {
      if(signal.aborted)return;
      img.src=diskPhoto;
      await img.decode();
    }
    if(!signal.aborted) { cover=img;return img; }
  }

  // Canvas 2D poster also follows the transport after context loss.
  function paint(g,w,h,time) {
    const s=score(time);
    const {t,step,returnX,end,push,n,lamp}=s;
    const {ring,tails,knot}=bowState(t);
    const k=min(w/8.5,h/12.3);
    const random=seed(422);
    g.fillStyle=grad(g,0,0,0,h*.72,['#1e2544','#646190','#e79495','#3f294e','#16162c']);
    g.fillRect(0,0,w,h);
    for(let i=0;i<24;i++) {
      const x=w*i/24,y=h*(.3+random()*.18);
      g.fillStyle='#353353';g.fillRect(x,y,w/24+1,h*.55-y);
      for(let j=0;j<4;j++) if(random()>.42) {
        dot(g,x+w/49,y+12+j*16,3,'#ffb986');glow(g,x+w/49,y+12+j*16,17,'#ffbe8677');
      }
    }
    glow(g,w*.75,h*.32,h*.135,'#ffd082'+(lamp>.5?'a0':'30'));
    for(let i=0;i<105;i++)dot(g,random()*w,mod(random()+t*.049,1)*h*.52,random()*1.9,'#fff8edbb');
    g.translate(w*.5,h*.36);g.scale(k,k);
    function rect(x,y,a,b,r,c) {
      g.fillStyle=c;g.beginPath();g.roundRect(x,y,a,b,r);g.fill();
    }
    g.save();g.translate(.95*(.5-step-returnX),0);
    rect(-2.39,-2.62,4.78,2.77,.048,'#fff0de');
    if(cover)g.drawImage(cover,-2.19,-2.44,1.35,1.35);
    rect(-3.59,-.34,7.18,.56,.19,'#241d37');rect(-3.06,-.37,6.12,.071,.036,'#ffd882');
    g.restore();
    rect(-3,.048,6,2.37,.39,grad(g,0,0,0,2.45,['#ffc1b8','#ed6283','#962454']));
    rect(-2.71,.557,5.42,1.498,.159,'#401e37');
    for(let i=0;i<30;i++) {
      const x=(i%10-4.5)*.505,y=.804+.421*floor(i/10)+(i===mod(n*7,30)?push*.11:0);
      dot(g,x,y,.196,'#c67b4e');dot(g,x,y-.051,.167,'#ffe7c0');dot(g,x,y-.046,.043,'#55253b');
    }
    rect(-1.54,1.881,3.08,.165,.075,'#fff0cb');
    for(const dir of [-1,1]) {
      g.save();g.translate(0,-2.76);g.scale(dir,1);
      g.strokeStyle='#ff5579';g.lineCap='round';
      if(ring>0) {
        g.lineWidth=.347*ring;
        g.beginPath();g.moveTo(0,0);g.bezierCurveTo(3.84*ring,-3.22*ring,3.75*ring,1.96*ring,0,0);g.stroke();
      }
      if(tails>0) {
        g.lineWidth=.391*tails;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.83,.56,.72,1.46*tails,2.02*tails,1.83*tails);g.stroke();
      }
      g.restore();
    }
    dot(g,0,-2.76,.428*knot,'#ffda88');dot(g,0,-2.76,.319*knot,'#cd214b');
  }

  function create({THREE:T,scene,camera,assets}) {
    scene.add(camera);
    const kit=workshop(T);
    const background=stageSet(T,scene,camera);
    const type=machine(T,scene,kit,assets);
    const crown=frost(T,scene,kit);
    const bow=knotwork(T,scene,kit);
    scene.add(new T.HemisphereLight(0xffebfe,0xd584bb,1.56));
    const keyLight=kit.put(scene,new T.DirectionalLight(0xffe6d5,2.02),-5,8,4);
    kit.put(scene,new T.DirectionalLight(0xb3dbff,1.66),4,3,-4);
    const rim=kit.put(scene,new T.PointLight(0xff904d,10,12),2.72,4.29,-3.13);
    const warm=kit.put(scene,new T.PointLight(0xff7694,3,7),-2,2.8,2.54);
    return ({time,aspect,cssHeight,cssWidth})=>{
      const s=score(time);
      const [,az,pitch,height,width,y,x]=shot(s.t);
      const vocals=span(s.t,9,9.53,109.7,111);
      const landscape=ramp(aspect,.47,.86);
      const small=cssHeight<501;
      const detail=span(s.t,49.71,50.2,59.58,59.97)+span(s.t,34.52,34.89,37.24,37.8);
      const closeBow=span(s.t,42,42.57,46.94,47.55)+span(s.t,101.95,102.5,106.98,107.59);
      const framing=max(height*(1+.095*vocals*landscape+.121*closeBow*landscape),width/aspect)*(1+.093*detail*(1-landscape));
      const offset=small ? .232 : .152+vocals*(.019+.026*landscape);
      camera.fov=34;
      const d=framing/(2*Math.tan(PI*camera.fov/360));
      const focus=y-.36*closeBow*landscape;
      camera.position.set(x+sin(az)*cos(pitch)*d,focus+sin(pitch)*d,cos(az)*cos(pitch)*d);
      camera.lookAt(x,focus,0);
      camera.setViewOffset(cssWidth,cssHeight,0,cssHeight*offset,cssWidth,cssHeight);
      background(s,aspect,offset,az,small);
      keyLight.intensity=1.86+.25*s.warm-.54*s.end-.3*s.hush;
      rim.intensity=6+14*s.lamp+9*s.warm;
      warm.intensity=2.3+5*s.warm;
      type(s);crown(s);bow(s);
    };
  }
  GiftScenes.register('t12',{lyricOffset:false,shade:false,stillTime:101.3,prepare,create,paint});
})();
