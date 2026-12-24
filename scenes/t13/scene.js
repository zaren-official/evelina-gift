// t13 • «причина это ты». The player is the only clock.
(() => {
  'use strict';
  const {sin, cos, PI, exp, max, min, abs} = Math;
  const tau = 2 * PI, end = 119.5;
  const clamp = x => min(1, max(0, x));
  const mix = (a,b,x) => a+(b-a)*x;
  const ease = x => (x=clamp(x), x*x*(3-2*x));
  const rise = (t,a,b) => ease((t-a)/(b-a));
  const band = (t,a,b,c,d) => rise(t,a,b)-rise(t,c,d);
  const frac = x => x-Math.floor(x);
  const rand = n => frac(sin(n*237.61+17.51)*13871.502);
  const kick = (x,k=5) => x<0 ? 0 : sin(x*10)*exp(-x*k);
  const pulse = (t,at,d=.7) => band(t,at-.14,at+.08,at+.12,at+d);
  const swing = (t,a,b) => {
    const x = rise(t,a,b);
    return x + .19*kick(t-b,4);
  };
  const amber = 0xffc566;
  const first = [28.26,32.06,32.65,33.18];
  const again = [96.83,100.63,101.22,101.75];
  const gusts = [74.32,77.16,82.88,85.73];
  const echoes = [62.70,64.78,66.22];

  // Positions, minimum framing height / width, azimuth and elevation, in radians.
  // The lens shifts upwards so subtitles never dictate a sideways camera pan.
  const shots = [
    [0,2.36,-.09,2.34,2.08,1.67,.67,.15],
    [3.66,-2.87,-.11,1.87,2.75,2.34,-.53,.2],
    [5.77,-3.05,.05,1.67,3.55,2.91,-.76,.23],
    [8.65,-2.68,1.16,-1.47,5.16,3.09,-.42,.09],
    [10.08,-2.53,1.29,-1.45,4.52,2.94,-.35,.04],
    [12.93,0,1.12,-.55,7.86,8.0,0,.26],
    [14.36,2.67,1.59,-1.51,4.97,3.17,.33,.13],
    [15.78,2.66,1.57,-1.50,4.65,3,.36,.17],
    [18.67,.05,.97,.18,6.35,4.55,.27,.39],
    [21.51,0,1.42,.08,7.52,5.06,.08,.19],
    [22.62,0,1.42,.08,7.52,5.06,.08,.19],
    [25.43,0,1.55,0,6.36,3.95,-.14,.11],
    [28.26,-.32,.67,.87,4.62,3.48,-.26,.34],
    [29.70,0,1.32,.32,6.16,4.16,-.17,.26],
    [31.82,0,1.3,.28,6.65,4.51,.06,.22],
    [33.98,0,1.22,.25,7.73,5.92,.17,.35],
    [37.50,0,1.45,.12,6.56,4.12,.03,.20],
    [39.64,-.91,1.57,.46,4.51,2.58,-.16,.04],
    [41.08,-.85,1.57,.41,4.68,2.66,-.13,.04],
    [43.20,0,1.58,.22,5.76,3.76,0,.08],
    [46.06,0,1.58,.22,5.76,3.76,0,.08],
    [48.25,0,1.15,-.65,5.95,4.57,.14,.36],
    [51.44,0,1.66,-.48,8.44,6.1,.19,.09],
    [53.42,-.27,1.36,.1,6.07,4.64,.44,.12],
    [54.67,-.29,1.01,.26,5.51,4.15,.42,.18],
    [57.56,0,1.45,.25,7.49,5.28,-.04,.05],
    [60.57,0,1.5,.18,6.22,4.15,-.16,.23],
    [62.60,-.51,1.21,.65,4.64,2.63,-.14,.30],
    [66.50,-.45,1.18,.56,4.61,2.68,.05,.30],
    [68.31,0,1.37,.1,6.15,3.91,.08,.19],
    [71.44,0,1.39,0,7.24,5.36,.11,.21],
    [74.30,-.3,1.63,.24,6.15,5.06,.25,.12],
    [79.74,0,1.59,.18,7.09,5.84,-.23,.11],
    [82.45,.24,1.56,.42,6.27,5.24,-.26,.19],
    [87.24,0,1.47,.26,7.06,5.67,.01,.23],
    [88.65,0,1.42,.2,7.08,5.49,.02,.22],
    [91.19,0,1.41,.03,7.83,5.85,.22,.21],
    [94.68,0,1.52,.1,6.36,4.02,.08,.16],
    [96.83,.41,.69,.76,5.25,3.84,.4,.42],
    [99.21,0,1.37,.2,6.51,4.19,.28,.18],
    [102.53,0,1.17,.19,7.64,6.18,-.18,.41],
    [106.39,0,1.54,.11,6.26,3.95,-.22,.18],
    [108.93,0,1.44,.36,6.53,3.86,0,.11],
    [111.78,0,1.44,.36,6.53,3.86,0,.11],
    [113.58,0,1.52,.25,5.72,3.72,0,.16],
    [118.35,0,.85,0,10.06,8.58,-.12,.39]
  ];
  function angle(t) {
    return .79 + .05*pulse(t,.17,.48) - 1.77*rise(t,.46,3.66) + .038*kick(t-3.66);
  }
  function frame(t) {
    const reprise=t>90, u=reprise?t-68.57:t;
    const wind=band(t,71.44,74.3,87.6,90.88);
    const wave=gusts.reduce((x,a)=>x+band(t,a-.2,a+.68,a+1.14,a+2.55),0);
    return {
      t,u,wind,wave, angle:angle(t),
      cold:band(u,22.62,24.32,25.76,26.64)+band(u,33.96,35.68,37.14,38.17),
      light:rise(t,16.51,18.67), dusk:band(t,46.06,48.06,56.29,59.55),
      gap: .91+.35*band(t,46.18,47.76,50.9,52.4)+.41*band(t,68.57,70.81,91.19,95.39)
           -.16*rise(t,102.55,106)-.067*rise(t,112.88,114.46),
      run:band(t,52.17,52.45,56.29,57.56),
      blush:band(u,37.83,39.73,45.68,47.32)+.81*rise(t,114.27,115.5),
      glow:rise(t,96.83,102.53), finale:rise(t,111.91,117.7)
    };
  }

  function pointCamera(camera,s,w,h) {
    let a=shots[0], b=a;
    for (const shot of shots) {
      b=shot;
      if(s.t<shot[0]) break;
      a=shot;
    }
    const f=a===b ? 0 : rise(s.t,a[0],b[0]);
    const read=i=>mix(a[i],b[i],f);
    let x=read(1),y=read(2),z=read(3),yaw=read(6);
    if(s.t<3.66) {
      x=sin(s.angle)*3.34; z=cos(s.angle)*3.34;
      yaw=.67-1.2*rise(s.t,.46,3.66);
    }
    const tilt=read(7), height=max(read(4),read(5)*h/w);
    const d=height/(2*Math.tan(camera.fov*PI/360));
    camera.position.set(x+d*cos(tilt)*sin(yaw),y+d*sin(tilt),z+d*cos(tilt)*cos(yaw));
    camera.lookAt(x,y,z);
    const anchor=(h<510&&w>h ? .303 : .343)+.064*(1-rise(s.t,14,21))+.041*s.finale;
    camera.setViewOffset(w,h,0,h*(.5-anchor),w,h);
  }

  function surface(w,h,paint) {
    const c=document.createElement('canvas');
    c.width=w; c.height=h;
    paint(c.getContext('2d'),w,h);
    return c;
  }
  function sky(ctx,w,h) {
    const grad=ctx.createLinearGradient(0,0,0,h);
    [[0,'#1b214b'],[.21,'#565886'],[.46,'#eaa4a1'],[.64,'#47395f'],[1,'#0e1128']]
      .forEach(([p,c])=>grad.addColorStop(p,c));
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    const u=min(w,h);
    function disc(x,y,r,c) {
      ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
    }
    const x=w*.73,y=h*.23,r=u*.069;
    const halo=ctx.createRadialGradient(x,y,0,x,y,4.7*r);
    halo.addColorStop(0,'#ffe6bdab');halo.addColorStop(1,'#ffd3c300');
    disc(x,y,4.7*r,halo); disc(x,y,r,'#ffe6c1');
    for(let i=0;i<164;i++) disc(w*rand(i),h*.42*rand(i+744),u*(.0007+.0013*rand(i+541)),'#fff1c995');
    for(let row=0;row<3;row++){
      const base=h*(.41+row*.069);
      const color=['#77648b','#544e7d','#37385d'][row];
      ctx.fillStyle=color;
      ctx.beginPath();ctx.moveTo(-2,h);
      for(let i=0;i<=100;i++) ctx.lineTo(i*w/100,base+h*(.032*sin(.114*i+row*2.7)+.018*cos(.25*i)));
      ctx.lineTo(w,h);ctx.fill();
      for(let i=0;i<50;i++){
        const a=i/49, b=a*w, d=base+h*(.032*sin(11.4*a+row*2.7)+.018*cos(25*a));
        const size=u*(.02+.063*rand(i+row*35));
        ctx.fillStyle=color;ctx.beginPath();
        ctx.moveTo(b-size*.19,d+3);ctx.lineTo(b,d-size);ctx.lineTo(b+size*.19,d+3);ctx.fill();
      }
    }
    for(let i=0;i<70;i++){
      const a=rand(i+240)*w,b=(.37+rand(i+405)*.19)*h;
      const s=(.0015+rand(i)*.005)*u;
      ctx.shadowColor='#ffad64';ctx.shadowBlur=u*.018;
      disc(a,b,s,'#ffe09f');ctx.shadowBlur=0;
    }
    // Defocus the far window once, never during playback.
    ctx.filter='blur('+max(2,u*.004)+'px)';ctx.drawImage(ctx.canvas,0,0);
    ctx.filter='none';
  }
  function timber(ctx,w,h) {
    const g=ctx.createLinearGradient(0,0,0,h);
    ['#422842','#85495a','#361e37','#171525'].forEach((c,i)=>g.addColorStop([0,.27,.56,1][i],c));
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    for(let i=0;i<750;i++) {
      const y=rand(i)*h;
      ctx.beginPath();ctx.moveTo(0,y);
      ctx.bezierCurveTo(w*.4,y+12*sin(i),w*.52,y-16*cos(i),w,y+9*cos(i*4));
      ctx.lineWidth=.4+rand(i+4)*2;
      ctx.strokeStyle=i%2?'#e7a57f15':'#1f0e2d26';ctx.stroke();
    }
  }

  function create({THREE:T,scene,camera,own,assets,layer}) {
    // Keep brass highlights below the contrast of the shared player's subtitles.
    const shade=document.createElement('div');
    shade.style.cssText='position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,transparent 46%,#17122952 55%,#140d25b8 64%,#140d25cf 73%,#140d2563 98%),radial-gradient(ellipse at 50% 35%,transparent 42%,#0d092051)';
    layer.append(shade);
    own(()=>shade.remove());
    const V=T.Vector3;
    const group=(parent,x=0,y=0,z=0)=>{
      const g=new T.Group(); g.position.set(x,y,z);parent.add(g);return g;
    };
    const solid=(color,shine=15,specular=0x251d2d)=>new T.MeshPhongMaterial({color,shininess:shine,specular});
    const flat=color=>new T.MeshBasicMaterial({color});
    const silk=(color,paint,w=256,h=w)=>{
      const map=new T.CanvasTexture(surface(w,h,paint));
      map.colorSpace=T.SRGBColorSpace;
      return new T.MeshBasicMaterial({color,map});
    };
    const sphere=new T.SphereGeometry(1,24,16), cube=new T.BoxGeometry(), plane=new T.PlaneGeometry();
    const cache=new Map();
    function shape(id,fn) { if(!cache.has(id)) cache.set(id,fn());return cache.get(id); }
    function mesh(p,geo,mat,x=0,y=0,z=0,sx=1,sy=sx,sz=sx) {
      const m=new T.Mesh(geo,mat);
      m.position.set(x,y,z); m.scale.set(sx,sy,sz);p.add(m);return m;
    }
    const oval=(p,mat,...v)=>mesh(p,sphere,mat,...v);
    const box=(p,mat,...v)=>mesh(p,cube,mat,...v);
    const cyl=(p,mat,x,y,z,r,h,ratio=1)=>mesh(p,
      shape('drum'+ratio,()=>new T.CylinderGeometry(ratio,1,1,64)),mat,x,y,z,r,h,r);
    function ring(p,mat,x,y,z,r,b,horizontal=false) {
      const g=shape([r,b].join('/'),()=>new T.TorusGeometry(r,b,9,64));
      const o=mesh(p,g,mat,x,y,z);
      if(horizontal)o.rotation.x=-PI/2; return o;
    }
    function cord(p,mat,points,r) {
      const path=new T.CatmullRomCurve3(points.map(q=>new V(...q)));
      return mesh(p,new T.TubeGeometry(path,points.length*5,r,7,false),mat);
    }
    const gold=solid(0xe59743,48,0xffd49e), trim=solid(0xffda86,37,0xf2bd88);
    const navy=solid(0x28213c), midnight=solid(0x162833), snow=solid(0xe4efff,24);
    const ice=flat(0xfff5c5), coal=solid(0x27172a,45,0x443336), coral=solid(0xc02e48);
    const glowMap=new T.CanvasTexture(surface(128,128,c=>{
      const g=c.createRadialGradient(64,64,1,64,64,64);
      g.addColorStop(0,'#ffffff');g.addColorStop(.21,'#ffffff68');
      g.addColorStop(.56,'#ffffff1d');g.addColorStop(1,'#ffffff00');
      c.fillStyle=g;c.fillRect(0,0,128,128);
    }));
    function halo(p,x,y,z,color,size,opacity) {
      const mat=new T.SpriteMaterial({map:glowMap,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
      const o=new T.Sprite(mat);o.position.set(x,y,z);o.scale.setScalar(size);p.add(o);return o;
    }
    const soft=new T.MeshBasicMaterial({color:0x170e2f,map:glowMap,transparent:true,opacity:.83,depthWrite:false});
    function shadow(p,x,y,z,w,d) {
      const o=mesh(p,plane,soft,x,y,z,w,d,1);o.rotation.x=-PI/2;return o;
    }
    const skyMaps=[.5,1.1,1.95].map(a=>{
      const tex=own(new T.CanvasTexture(surface(Math.round(856*a),856,sky)));
      tex.colorSpace=T.SRGBColorSpace;return tex;
    });
    const ambient=new T.HemisphereLight(0xffebfe,0xa18cae,1.58);
    const keyLight=new T.DirectionalLight(0xffdeb7,1.82);
    const winter=new T.Color(0xadcaff);
    const rim=new T.DirectionalLight(0xffa690,2.63);
    const spot=new T.PointLight(0xffad5b,0,6);
    keyLight.position.set(-5,7,5);rim.position.set(3,5,-4);
    scene.add(ambient,keyLight,rim,spot);
    const desk=mesh(scene,plane,silk(0xffffff,timber,1024,1024),0,-1.17,6.5,35,26,1);
    desk.rotation.x=-PI/2;
    shadow(scene,0,-1.155,.09,13,12);
    // Lacquered drum, turned brass lips and double rail.
    cyl(scene,navy,0,-.6,0,3.14,.87);
    cyl(scene,midnight,0,-1.04,0,3.04,.24,1.06);
    cyl(scene,solid(0x49577b),0,-.216,0,3.16,.23);
    for(const [r,y,b] of [[3.13,-.97,.052],[3.14,-.8,.019],[3.19,-.414,.032],
                          [3.45,-.414,.035],[3.17,-.28,.042],[3.14,-.13,.051]]) ring(scene,gold,0,y,0,r,b,true);
    cyl(scene,snow,0,-.08,0,3.12,.16,.98);
    ring(scene,snow,0,-.072,0,3.019,.08,true);
    const post=new T.Object3D();
    function batch(p,geo,mat,n) {
      const inst=new T.InstancedMesh(geo,mat,n);
      inst.frustumCulled=false;p.add(inst);return inst;
    }
    function stamp(inst,i,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0) {
      post.position.set(x,y,z);post.scale.set(sx,sy,sz);
      post.rotation.set(rx,ry,rz);post.updateMatrix();inst.setMatrixAt(i,post.matrix);
    }
    const star=new T.Shape();
    for(let i=0;i<10;i++) {
      const a=i*PI/5, r=i%2?.48:1;
      if(i)star.lineTo(sin(a)*r,cos(a)*r);
      else star.moveTo(0,1);
    }
    star.closePath();
    const starGeo=new T.ExtrudeGeometry(star,{depth:.13,bevelSegments:2,bevelSize:.06,bevelThickness:.054});
    const diamonds=batch(scene,new T.OctahedronGeometry(),trim,100);
    const lamps=batch(scene,sphere,ice,86);
    for(let i=0;i<100;i++) {
      const a=tau*i/100;
      stamp(diamonds,i,3.145*sin(a),-.614,3.145*cos(a),.058,i%2?.052:.123,.044,0,a);
    }
    for(let i=0;i<86;i++){
      const a=-1.05+i*.073;
      stamp(lamps,i,3.18*sin(a),-.266,3.18*cos(a),.047,.044,.047);
    }

    // One red bead transfers the first attack to the winding key.
    const ball=group(scene), spin=group(ball);
    const enamel=solid(0xc1072a,65,0xffcb97);
    oval(spin,enamel,0,0,0,.236);
    ring(spin,trim,0,0,0,.234,.012,true);
    ring(spin,gold,0,0,0,.234,.008);
    const gem=mesh(spin,starGeo,trim,0,.047,.236,.079);
    gem.rotation.z=.17;
    const ballGlow=halo(ball,0,0,.15,0xff6241,1.32,.45);
    const axle=group(scene);axle.rotation.y=-1.08;
    cyl(axle,gold,0,-.114,3.38,.115,.77).rotation.x=PI/2;
    const key=group(axle,0,-.108,3.74);
    for(const side of [-1,1]){
      ring(key,trim,0,.283*side,0,.224,.057);
      ring(key,gold,0,.283*side,0,.157,.013);
    }
    oval(key,gold,0,0,0,.144,.146,.1);
    oval(key,enamel,0,0,.072,.088,.088,.048);
    const photo=group(scene,-2.53,.016,-1.29);
    const paper=solid(0xffebc8);
    box(photo,paper,0,1.12,0,1.91,2.24,.071);
    const picture=flat(0xffffff);
    if(assets) {
      const tex=new T.Texture(assets);
      tex.colorSpace=T.SRGBColorSpace; tex.needsUpdate=true;
      picture.map=tex;
    } else picture.color.set(0x927c8a);
    mesh(photo,plane,picture,0,1.251,.04,1.69,1.69,1);
    box(photo,gold,0,.03,.038,1.04,.166,.14);
    ring(photo,trim,0,2.18,.062,.107,.026);
    mesh(photo,starGeo,gold,0,2.18,.08,.079);
    const flare=halo(photo,0,2.18,.14,amber,1.2,0);
    shadow(scene,-2.44,.012,-1.21,2.57,.92);
    const mirror=group(scene,2.55,.01,-1.31);
    cyl(mirror,gold,0,.07,0,.414,.135,.81);
    cyl(mirror,trim,0,.34,0,.056,.525);
    const glass=group(mirror,0,1.64,0);
    const silver=silk(0xffffff,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,w,h);
      ['#f9d1b3','#e5d7dc','#879bbc','#7a90b9','#c9edf9','#fff8dc','#93bcd5','#7375a4','#f2a599']
        .forEach((color,i)=>g.addColorStop([0,.22,.238,.43,.45,.5,.534,.75,1][i],color));
      c.fillStyle=g;c.fillRect(0,0,w,h);
    });
    mesh(glass,new T.CircleGeometry(1,60),silver,0,0,.012,.704,.977,1);
    ring(glass,gold,0,0,0,.74,.072).scale.y=1.36;
    ring(glass,trim,0,0,.025,.695,.018).scale.y=1.36;
    for(const i of [-1,1]) oval(glass,gold,0,i*1.092,0,.071,.11,.071);
    const flash=halo(glass,0,0,.15,0xffdfa1,2.75,0);
    const beam=(a,b)=>{
      const p=group(scene), start=new V(...a), diff=new V(...b).sub(start);
      p.position.copy(start);p.quaternion.setFromUnitVectors(new V(0,1,0),diff.clone().normalize());
      const set=[.013,.051,.121].map(r=>{
        const mat=flat(0xffdc86);mat.transparent=true;mat.depthWrite=false;mat.blending=T.AdditiveBlending;
        return cyl(p,mat,0,diff.length()/2,0,r,diff.length());
      });
      return (percent,power)=>{
        p.visible=power>.003 && percent>.001;p.scale.y=percent;
        set.forEach((v,i)=>v.material.opacity=power*[1,.18,.045][i]);
      };
    };
    const ray1=beam([-2.53,2.2,-1.43],[2.55,1.65,-1.27]);
    const ray2=beam([2.55,1.65,-1.27],[0,.05,.83]);

    // Bend strips in local space. The end lags behind the knot and the gust.
    function streamer(p, color, side, length, width, offset) {
      const n=28, geom=new T.PlaneGeometry(1,1,1,n);
      const mat=solid(color,9);
      mat.side=T.DoubleSide;
      const cloth=mesh(p,geom,mat);
      const attr=geom.attributes.position;
      return ({t,wind,wave,run})=>{
        const blow=wind*(.42+.58*wave), flow=blow+.54*run;
        const sign=side*(1-flow)+flow;
        for(let i=0;i<=n;i++) {
          const u=i/n, a=t*(run>0?7:3.85)-u*6+offset;
          const x=u*length*(sign*(.27+.79*flow)+.072*sin(a));
          const y=u*length*(-.66+.78*flow+.21*flow*sin(a)+.045*cos(a*.82));
          const z=.158*sin(u*PI)+.086*flow*sin(a);
          const edge=width*(.87+.13*cos(u*PI*2))*(1-.18*u);
          const dx=edge*side*(.95-.85*flow),dy=edge*(.16+.84*flow);
          attr.setXYZ(2*i,x-dx,y+dy,z+.023);
          attr.setXYZ(2*i+1,x+dx,y-dy,z-.023);
        }
        attr.needsUpdate=true;geom.computeVertexNormals();
      };
    }

    function hare(side) {
      const left=side<0;
      const fur=solid(left?0xffe6cb:0x9fafca,9);
      const lining=solid(left?0xff99a1:0xd78d9d);
      const jacket=solid(left?0xd54750:0x217577);
      const stripe=solid(left?0xffac69:0x83dbc5);
      const root=group(scene), body=group(root), head=group(body,0,1.66,0);
      const contact=shadow(scene,0,.015,0,2.77,1.82);
      oval(body,fur,0,.71,0,.52,.62,.433);
      oval(body,paper,0,.65,.234,.394,.43,.237);
      oval(body,fur,side*.468,.48,-.22,.21);
      const ears=[], eyes=[], cheeks=[], feet=[], arms=[];
      const ribbon=group(body,side*.364,1.075,.23);
      const scarf=streamer(ribbon,left?0xd92d43:0x169b96,side,1.3,.119,side);
      const tail=streamer(ribbon,left?0xff674e:0x4ab6af,side,.88,.084,side+1.6);
      oval(body,jacket,0,1.069,0,.572,.183,.532);
      const stitches=batch(body,sphere,stripe,48);
      for(let j=0;j<24;j++) {
        const a=tau*j/24;
        for(let k=0;k<2;k++) {
          const phi=a+.049*k;
          stamp(stitches,2*j+k,.572*sin(phi),1.061,.533*cos(phi),.012,.045,.009,0,phi,k?-.54:.54);
        }
      }
      oval(body,jacket,side*.354,1.046,.406,.147,.165,.113);
      mesh(body,starGeo,trim,side*.354,1.059,.52,.081);
      oval(head,fur,0,0,0,.683,.596,.587);
      oval(head,paper,0,-.139,.472,.292,.194,.121);
      const blush=solid(0xff9a87,6);
      for(const d of [-1,1]) {
        const ear=group(head,d*.263,.34,-.065);
        oval(ear,fur,0,.448,0,.185,.621,.166);
        oval(ear,lining,0,.492,.087,.113,.442,.093);
        ears.push(ear);
        const eye=group(head,d*.261,.01,.544);
        eye.rotation.y=d*.28;
        oval(eye,coal,0,0,0,.057,.086,.036);
        oval(eye,ice,-.014,.028,.031,.016);
        eyes.push(eye);
        const spot=oval(head,blush,d*.377,-.127,.474,.112,.058,.029);
        spot.rotation.y=d*.61;spot.rotation.x=.18;
        cheeks.push(spot);
        const foot=group(body,d*.283,.188,.161);
        oval(foot,fur,0,0,0,.232,.177,.308);
        oval(foot,lining,0,-.048,.247,.111,.084,.057);
        feet.push(foot);
        const arm=group(body,d*.431,.91,.095);
        oval(arm,fur,0,-.165,.096,.159,.319,.169);
        arms.push(arm);
        cord(head,coal,[[0,-.121,.6],[d*.039,-.172,.595],[d*.085,-.174,.589],[d*.109,-.15,.585]],.0095);
      }
      oval(head,coal,0,-.088,.602,.062,.041,.034);
      // A tiny forelock, matching the long sung notes about the wind.
      const locks=group(head,-.085,.531,.117);
      const honey=solid(left?0xeaab68:0x5c668d);
      if(left) {
        const pin=group(head,-.427,.389,.286);
        pin.rotation.y=-.45;
        mesh(pin,starGeo,trim,0,0,0,.108).rotation.z=.34;
        oval(pin,coral,.101,-.059,.031,.042);
      }
      for(let i=0;i<3;i++) {
        const tuft=oval(locks,honey,.079*i,.046,.048*i,.051,.172-i*.012,.065);
        tuft.rotation.z=-.49-i*.39;
      }
      const paw=arms[left?1:0];
      const blue=new T.Color(0xf69388),pink=new T.Color(0xff5969);
      return s=>{
        const {t,u,gap,run,wind,wave,cold}=s;
        const beat=t*tau*1.4;
        const step=2*beat+side*.77;
        const stumble=pulse(t,54.01,.67);
        const nod=left?pulse(u,44.29,.83):pulse(u,45.68,.78);
        const warm=rise(t,16.51+(left?0:.54),18.67+(left?0:.54));
        const down=band(u,26.35,27.23,28.28,29.28);
        const facing=band(u,29.03,29.71,31.42,32.36)+band(u,39.65,41.08,46.18,47.76);
        const catchIce=left?band(t,60.57,62.12,66.89,68.3):0;
        const meet=rise(t,111.91+(left?0:.88),113.58+(left?0:.78));
        const shake=band(t,57.78,58.17,59.92,60.57);
        const shiver=cold*(.048*sin(beat*1.95+side)+.096);
        const lift=.177*run*abs(sin(step*.5))+.135*nod+.077*shake*abs(sin(beat*.5));
        const hit=left?pulse(t,30.04)+pulse(t,98.58):pulse(t,31.46)+pulse(t,100);
        const look=band(t,46.43,48.25,51.44,52.4);
        const breath=.013*sin(beat*.25+side*.41);
        const blink=max(...[21.51,25.44,34.41,40.46,49.34,54.02,59.55,67.18,82.64,90.01,96.4,104.1,109.54]
          .map(a=>pulse(t,a+(left?0:.16),.2)));
        root.position.set(side*gap+run*.13*sin(step*.5),0,run*.36+stumble*.07+wind*.134*side);
        root.rotation.y=-side*(.18+.26*facing+.17*wind+.11*meet)+.25*run+side*look*.46;
        contact.position.x=root.position.x;contact.position.z=root.position.z;
        contact.scale.x=2.77-lift*2;
        body.position.y=lift;
        body.scale.y=.94+.06*warm+breath-.19*stumble+.048*hit-.043*pulse(u,left?44.05:45.47,.23)-.39*shiver;
        body.rotation.x=.11*run+.27*stumble;
        body.rotation.z=.052*shake*sin(beat*1.8)+.064*run*sin(step)+.032*wind*sin(beat*.38);
        head.rotation.x=(1-warm)*.34+down*.43+catchIce*.31-.12*hit-.19*look+.068*nod+shiver;
        head.rotation.z=side*(.048-.122*nod-.085*meet+.09*down+.097*hit)+.047*wave;
        head.rotation.y=-side*(.11*facing+.15*catchIce+.084*meet);
        locks.rotation.z=-wind*(.6+.44*wave)+.11*sin(t*4.4)*wind;
        blush.color.copy(blue).lerp(pink,clamp(s.blush));
        for(let i=0;i<2;i++) {
          const d=i*2-1;
          const lag=k=>kick(t-k-.06*i,3.8);
          ears[i].rotation.z=-d*(.208+.35*(1-warm)+.26*stumble+.053*nod-.14*cold)
            -wind*(.25+.29*wave+.095*sin(t*4-i))-.14*run+.085*lag(left?44.29:45.68)+.17*lag(18.67);
          ears[i].rotation.x=-.19*run+.096*down+.016*sin(beat*.25+i+side);
          eyes[i].scale.y=.09+.91*warm*(1-.94*blink)*(1-.91*rise(t,114.43,115.64));
          cheeks[i].scale.set(.116+.026*s.blush,.059+.021*s.blush,.025);
          feet[i].position.y=.188+run*(.154+.15*d*sin(step));
          feet[i].position.z=.161+run*.16*d*cos(step)+.117*stumble;
          feet[i].rotation.x=.51*run*d*sin(step);
          const inner=arms[i]===paw;
          arms[i].rotation.x=-.45-.53*run*d*cos(step)-.24*hit-1.08*cold-(inner ? .75*catchIce+.16*meet : 0);
          arms[i].rotation.z=d*(.13+.42*look+.47*hit+.42*shake-.81*cold+(inner ? .89*meet+.85*catchIce+.64*nod : 0));
        }
        ribbon.position.set(mix(side*.364,.434,wind),1.064,.264+.116*wind);
        scarf(s);tail(s);
      };
    }
    const animateHares=[hare(-1),hare(1)];

    // A satchel with a hinged flap. Shadows unfold from its mouth like a pop-up book.
    const bag=group(scene,0,0,-1.2), leather=solid(0x9e4c36);
    function panel(p,mat,w,h,d) {
      const s=new T.Shape(), x=w/2, z=.094;
      s.moveTo(-x+z,0);s.lineTo(x-z,0);s.quadraticCurveTo(x,0,x,z);
      s.lineTo(x,h-z);s.quadraticCurveTo(x,h,x-z,h);s.lineTo(-x+z,h);
      s.quadraticCurveTo(-x,h,-x,h-z);s.lineTo(-x,z);s.quadraticCurveTo(-x,0,-x+z,0);
      return mesh(p,new T.ExtrudeGeometry(s,{depth:d,bevelSegments:2,bevelSize:.034,bevelThickness:.03}),mat);
    }
    panel(bag,leather,1.32,.834,.56);
    const flap=group(bag,0,.87,-.013);
    box(flap,coral,0,0,.312,1.405,.077,.69);
    panel(flap,coral,1.325,.391,.046).position.set(0,-.374,.596);
    cord(flap,gold,[[-.25,0,.29],[-.21,.17,.29],[0,.21,.29],[.21,.17,.29],[.25,0,.29]],.036);
    box(flap,trim,0,-.33,.68,.204,.137,.056);
    for(const d of [-1,1])box(bag,navy,.445*d,.44,.592,.113,.813,.035);
    const ink=solid(0x211834,6,0x151128);
    const ghosts=[-1,0,1].map((side,i)=>{
      const p=group(bag,0,.8,.24);
      const head=group(p);
      const stalk=oval(p,ink,0,0,0,.36,1,.28);
      oval(head,ink,0,0,0,.513,.474,.415);
      for (const d of [-1,1]){
        const horn=cyl(head,ink,d*.326,.36,0,.173,.52,.03);
        horn.rotation.z=d*-.33;
        oval(head,ice,d*.164,.016,.39,.066,.094,.035);
        oval(head,coal,d*.16,-.003,.417,.023,.052,.017);
        cyl(head,paper,d*.097,-.186,.376,.052,.099,.01).rotation.x=PI;
      }
      return t=>{
        const up=band(t,47.32+.36*i,49.22+.25*i,56.84-.18*i,57.75-.1*i);
        const reach=band(t,49.1,51.45,55.93,57.56);
        const x=side*reach*(1.68+.21*sin(4*t+i));
        const y=up*(1.35+.14*sin(4.4*t+i)) +reach*(side?.83:1.55);
        head.position.set(x,y,.04);head.scale.setScalar(up);
        head.rotation.z=.13*sin(t*5+i)-side*.34;
        stalk.position.set(x/2,y/2,0);
        stalk.scale.set(.32*up,Math.hypot(x,y)*.56,.247*up);
        stalk.rotation.z=-Math.atan2(x,y);
        p.visible=up>.008;
      };
    });

    // Petals live on separate pivots. A full flower bed costs just four draw calls.
    const beds=[[-.42,1.08],[.38,1.21],[-1.42,.97],[1.44,.93],
                [-2.03,.22],[1.92,.17],[-1.96,1.25],[2,1.15],[-1.06,1.86],[1.19,1.89],
                [0,2.1],[-.59,2.27],[.56,2.29],[-2.48,.63],[2.5,.54],[-1.59,1.77],[1.57,1.74]];
    const count=beds.length, stemMat=solid(0x39857a);
    const stems=batch(scene,sphere,stemMat,count);
    const roots=batch(scene,plane,soft,count);
    const leaves=batch(scene,sphere,stemMat,count*2);
    const petals=batch(scene,sphere,solid(0xffffff),count*7);
    const centers=batch(scene,sphere,solid(0xffac20),count);
    const colors=[0xff6473,0xffc040,0xee7caf,0xff8261,0xbb84f0,0xff5366];
    for(let i=0;i<count*7;i++)petals.setColorAt(i,new T.Color(colors[Math.floor(i/7)%6]));
    function flowers(s) {
      for(let i=0;i<count;i++){
        const [x,z]=beds[i],a=first[i%4],b=again[i%4];
        const firstWave=i<4?swing(s.t,a-.08,a+.44)-rise(s.t,46.18,47.78):0;
        const secondWave=swing(s.t,b-.06+.046*Math.floor(i/4),b+.52+.062*Math.floor(i/4));
        const v=max(.0001,firstWave+secondWave);
        const size=v*(i===0?1.18:.82+.28*rand(i));
        const h=size*(.35+.23*rand(i+9));
        const bend=.1*sin(s.t*3.1+i)*v+.35*(kick(s.t-a)+kick(s.t-b))*(i%2?1:-1);
        const top=x+h*sin(bend);
        stamp(stems,i,(x+top)/2,h/2,z,.031*size,h*.542,.031*size,0,0,-bend);
        stamp(roots,i,x,.013,z,1.16*size,.99*size,1,-PI/2);
        for(let j=0;j<2;j++){
          const d=2*j-1;
          stamp(leaves,2*i+j,x+d*.115*size,h*.39,z,.142*size,.057*size,.067*size,0,0,d*.51);
        }
        stamp(centers,i,top,h,z,.112*size,.112*size,.113*size);
        for(let j=0;j<7;j++){
          const phi=j*tau/7+.24*sin(s.t*1.6+i)+i;
          const radial=size*(.09+.087*v);
          stamp(petals,i*7+j,top+cos(phi)*radial,h+sin(phi)*radial*.88,
            z-.056*size-sin(phi)*radial*.43,.157*size,.084*size,.069*size,-.46,0,phi);
        }
      }
      for(const m of [stems,leaves,petals,centers,roots]) m.instanceMatrix.needsUpdate=true;
    }
    function crystal() {
      const o=group(scene), arms=batch(o,cube,flat(0xfffaff),18);
      for(let i=0;i<6;i++) {
        const a=i*PI/3;
        stamp(arms,3*i,.47*sin(a),.47*cos(a),0,.087,1,.087,0,0,-a);
        for(let j=1;j<=2;j++){
          const b=a+(j===1?-.82:.82);
          stamp(arms,3*i+j,.52*sin(a)+.21*sin(b),.52*cos(a)+.21*cos(b),0,.072,.46,.072,0,0,-b);
        }
      }
      halo(o,0,0,.01,0x77edff,3.8,.74);
      return o;
    }
    const flakes=[crystal(),crystal()], melt=crystal();
    const water=ring(scene,flat(0xbdefff),0,1.046,.508,.149,.013,true);
    water.material.transparent=true;water.material.depthWrite=false;
    function snowStars(s) {
      flakes.forEach((f,i)=>{
        const d=2*i-1, a=29.03+1.39*i;
        const v=band(s.u,a-.18,a+.24,32.01+i*.45,32.61+i*.51);
        const q=rise(s.u,a,a+3.01);
        const turn=s.t>90?tau*q:0;
        f.position.set(d*(.42+1.19*sin(q*PI)+.37*q)*cos(turn),3.14-2.37*q,.69+.61*sin(turn));
        f.rotation.z=s.t*2.7*d;
        f.scale.setScalar(v*(.21+.093*sin(q*PI)));f.visible=v>.002;
      });
      const i=s.t<63.83?0:s.t<65.54?1:2;
      const dt=s.t-echoes[i], f=rise(dt,-.99,.04),drip=rise(dt,.04,.48);
      const v=band(dt,-1.03,-.69,.06,.47);
      melt.visible=v>.001;
      melt.scale.setScalar(v*.22);melt.scale.y*=1-.88*drip;
      melt.position.set(-.35-.155*(1-f),1.125+1.2*(1-f),.601);
      melt.rotation.z=s.t*2.83;
      water.visible=dt>0&&dt<.88;water.material.opacity=band(dt,.03,.19,.3,.86);
      water.position.set(-.35,1.097,.61);water.scale.setScalar(.23+2.18*rise(dt,.03,.88));
    }

    // Distant pines and small pools of light on the desk.
    const pine=solid(0x194250);
    const trees=[[-4.67,-1.84,4.76],[4.82,-2.62,5.24],[-3.72,-3.23,3.05],
      [3.51,-3.07,3.22],[-5.65,-.12,3.02],[5.74,-.45,3.49]];
    const branches=batch(scene,new T.ConeGeometry(1,1,16),pine,trees.length*4);
    const caps=batch(scene,branches.geometry,snow,trees.length*4);
    const bulbs=batch(scene,sphere,ice,trees.length*15);
    const ornaments=batch(scene,sphere,enamel,trees.length*8);
    const snowTips=batch(scene,sphere,snow,trees.length*4*12);
    trees.forEach(([x,z,h],i)=>{
      shadow(scene,x,-1.15,z,3.4,2.82);
      cyl(scene,navy,x,-.89,z,.17,.57);
      for(let j=0;j<4;j++) {
        const r=h*(.237-j*.039),y=-1.16+h*(.33+j*.157);
        stamp(branches,4*i+j,x,y,z,r,h*.42,r);
        stamp(caps,4*i+j,x,y+h*.055,z,r*.84,h*.349,r*.84);
        for(let k=0;k<12;k++) {
          const a=tau*k/12, u=r*.75, b=1+.44*cos(3*a+j);
          stamp(snowTips,i*48+j*12+k,x+u*sin(a),y-h*.111,z+u*cos(a),r*.232,r*.131*b,r*.126,0,a);
        }
        for(let k=0;k<2;k++) {
          const a=k*1.52-.82+.22*sin(j*4+i);
          stamp(ornaments,i*8+j*2+k,x+r*.952*sin(a),y-h*.182,z+r*.952*cos(a),.068,.081,.068);
        }
      }
      mesh(scene,starGeo,trim,x,h*1.018-1.16,z,h*.057);
      for(let j=0;j<15;j++){
        const a=j*2.4, d=j/17, r=h*(.235-.15*d);
        const px=x+r*sin(a),py=-1.16+h*(.15+.73*d),pz=z+r*cos(a);
        stamp(bulbs,15*i+j,px,py,pz,.043,.043,.043);
        if(cos(a)>.53)halo(scene,px,py,pz,amber,.67,.67);
      }
    });
    const dustCount=720, dustGeo=new T.BufferGeometry();
    const dustPos=new T.BufferAttribute(new Float32Array(dustCount*3),3);
    dustGeo.setAttribute('position',dustPos);
    const snowDot=new T.CanvasTexture(surface(48,48,c=>{
      const g=c.createRadialGradient(24,24,2,24,24,24);
      g.addColorStop(0,'#ffffffff');g.addColorStop(.24,'#ffffffcd');
      g.addColorStop(.54,'#ffffff44');g.addColorStop(1,'#ffffff00');
      c.fillStyle=g;c.fillRect(0,0,48,48);
    }));
    const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xfffbf4,map:snowDot,size:.159,depthWrite:false,transparent:true}));
    dust.frustumCulled=false;scene.add(dust);
    // Each vocal swell displaces a new curved trail of ice crystals through the gap.
    const drift=batch(scene,new T.OctahedronGeometry(),ice,48);
    function snowfall(s) {
      const sweep=gusts.reduce((x,a)=>x+rise(s.t,a-.26,a+2.68),0)*4.55+2.4*rise(s.t,71.44,74.3);
      for(let i=0;i<dustCount;i++){
        const n=rand(i+187), z=rand(i+371)*9.4-5.8;
        const y=frac(rand(i+99)-s.t*(.042+n*.046)) *9.58 -1.78;
        const x=frac(rand(i+91)+(.36*sin(s.t*1.4+n*43)+sweep*(1.1-.33*n)+s.t*.046)/15)*15-7.5;
        dustPos.setXYZ(i,x,y+sin(i+s.t*3.6)*s.wave*.22,z);
      }
      dustPos.needsUpdate=true;dust.material.opacity=.81-.46*s.dusk+.18*s.cold;
      dust.material.size=.159+.063*s.cold;
      drift.visible=s.wind>0;
      if(!drift.visible)return;
      let i=gusts.length-1;
      while(i>=0&&gusts[i]>s.t+.15)i--;
      drift.visible=i>=0;
      if(!drift.visible)return;
      const dt=s.t-gusts[i];
      for(let j=0;j<48;j++){
        const u=clamp((dt-rand(j)*.82+.14)/2.11), x=-3.27+6.54*u;
        const y=1.56+.58*sin(x*1.43+i)+.6*rand(j+64)+.14*sin(j*7+s.t*4.8);
        const z=1.23*cos(x*1.68+.21*i)+rand(j+43)*.27;
        const r=(.013+.033*rand(j+41))*sin(PI*u)*s.wind;
        stamp(drift,j,x,y,z,r,1.7*r,r,0,0,s.t*3+j);
      }
      drift.instanceMatrix.needsUpdate=true;
    }

    return ({time,aspect,cssWidth,cssHeight})=>{
      const t=min(time,end), s=frame(t);
      shade.style.opacity=String(.36+.64*band(t,19.41,22.62,114.89,117.02));
      scene.background=skyMaps[aspect<.76?0:aspect<1.38?1:2];
      ambient.intensity=1.48-.51*s.dusk+.16*s.glow;
      keyLight.intensity=1.47+.36*s.light-.72*s.dusk+.29*s.finale-.34*s.cold;
      keyLight.color.set(0xffdeb7).lerp(winter,s.cold);
      rim.intensity=2.44+.91*s.blush+1.61*s.finale;
      const transfer=band(t,10.03,10.46,19.41,21.5);
      const restart=band(t,112.62,113.32,115.91,118.18);
      ball.position.set(3.34*sin(s.angle),-.197+.066*pulse(t,.5,.5)+.046*pulse(t,3.66,.35),3.34*cos(s.angle));
      spin.rotation.x=(s.angle-.79)*14.1;spin.rotation.z=.29*sin(t*4)*pulse(t,.38);
      ballGlow.material.opacity=.42+.33*pulse(t,.11)+.54*pulse(t,3.66)+.37*s.finale;
      key.rotation.z=-.66+.145*pulse(t,3.56,.31)-tau*swing(t,3.66,6.50)-PI*swing(t,111.91,114.3);
      photo.rotation.order='YXZ';
      photo.rotation.y=.27;
      photo.rotation.x=1.53-1.6*swing(t,6.50,9.0)-.071*restart;
      flare.material.opacity=transfer+restart;
      glass.rotation.y=.38-1.11*swing(t,12.93,15.78)-.15*restart;
      flash.material.opacity=band(t,12.39,12.99,17.23,19.41)+restart;
      ray1(max(rise(t,10.03,12.93),restart),transfer+restart);
      ray2(max(rise(t,15.78,16.51),restart),band(t,15.61,15.91,18.64,20.18)+restart);
      if(t<6.51)spot.position.copy(ball.position).y+=.46;
      else spot.position.set(0,.71,1.08);
      spot.intensity=t<6.51?1.12*(1-rise(t,4.1,6.51)):2.04*band(t,16.22,16.82,18.67,21.45)
        +.72*s.blush+1.04*s.finale+.61*pulse(s.u,28.26);
      lamps.count=Math.floor(86*max(rise(t,3.66,6.5)-rise(t,16.51,20.91),
        .18*s.light+.82*rise(t,111.91,115.83)));
      for(const update of animateHares)update(s);
      bag.visible=t>46.09&&t<59.92;
      bag.scale.setScalar(max(.001,swing(t,46.09,47.41)-rise(t,57.78,59.92)));
      flap.rotation.x=-1.88*(swing(t,47.32,48.25)-swing(t,57.59,58.25));
      for(const move of ghosts) move(t);
      flowers(s);snowStars(s);snowfall(s);
      pointCamera(camera,s,cssWidth,cssHeight);
    };
  }

  // 2D poster and loss-of-context playback reuse the same cues and clock.
  function paint(c,w,h,time) {
    const s=frame(min(time,end)), {t,u,gap}=s;
    const k=min(w/5.38,h/7.04);
    const bg=c.createLinearGradient(0,0,0,h);
    ['#1a1b40','#694f79','#f7a887','#39325c','#120f24'].forEach((a,i)=>bg.addColorStop([0,.27,.46,.54,1][i],a));
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    function oval(x,y,rx,ry,color,a=0) {
      c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);c.fillStyle=color;c.fill();
    }
    oval(w*.77,h*.205,.41*k,.41*k,'#ffe7be');
    for(let i=0;i<136;i++)oval(w*frac(rand(i)+.016*t+.1*s.wind),h*frac(rand(i+34)+.05*t),1.6,1.6,'#fff9');
    c.save();c.translate(w/2,h*.368+1.24*k);c.scale(k,k);
    oval(0,.29,3.27,.68,'#301e3a');oval(0,.08,3.25,.586,'#deb073');oval(0,0,3.21,.534,'#dfecff');
    oval(3.11*sin(s.angle),.28+.3*cos(s.angle),.185,.185,'#fb384c');
    for(const d of [-1,0,1]) {
      if(!s.dusk)break;
      const x=d*1.52;
      oval(x,-2.36*s.dusk,.59*s.dusk,1.01*s.dusk,'#211832');
      for(const j of [-1,1])oval(x+.16*j,-2.68*s.dusk,.058,.094,'#fff3a7');
    }
    for(const d of [-1,1]) {
      c.save();c.translate(gap*d,-s.run*.23*abs(sin(t*8.796+d)));
      const fur=d<0?'#ffebd4':'#acbddc',coat=d<0?'#e24150':'#237678';
      oval(0,-.66,.47,.65,fur);oval(0,-1.06,.539,.175,coat);
      oval(.2+s.wind*.52,-.96,.29+.57*s.wind,.096,coat,.34*s.wave);
      for(const j of [-1,1]){
        oval(j*.27,-.11,.22,.168,fur);
        oval(j*.31,-2.34,.182,.66,fur,j*.18+s.wind*.36);
        oval(j*.31,-2.34,.096,.52,'#ffa0a1',j*.18+s.wind*.36);
      }
      oval(0,-1.64,.66,.57,fur);
      for(const j of [-1,1]){
        oval(j*.28,-1.6,.049,.016+.066*s.light,'#38243a');
        oval(j*.37,-1.46,.103+.053*s.blush,.051+.053*s.blush,'#ff7784');
      }
      oval(0,-1.52,.053,.035,'#38243a');c.restore();
    }
    for(let i=0;i<8;i++){
      const b=rise(u,first[i%4],first[i%4]+.51)*(1-rise(u,46.18,47.78));
      if(!b||i>3&&t<91.18)continue;
      const x=(i%2?1:-1)*(.34+.59*Math.floor(i/2));
      for(let j=0;j<6;j++)oval(x+.136*cos(j*PI/3),-.17+.136*sin(j*PI/3),.119*b,.084*b,i%3?'#eb5570':'#ffb75a',j*PI/3);
      oval(x,-.17,.085*b,.085*b,'#ffd899');
    }
    c.restore();
  }

  // Local files have opaque origins in Chrome. Give WebGL a same-origin copy
  // of the author's WebP for file://, while HTTP loads the original directly.
  const offlineCover = 'data:image/webp;base64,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';
  async function prepare({url,signal}) {
    const img=new Image();
    const src=url('Обложка/360x360bb (4).webp');
    img.src=src.startsWith('file:')?offlineCover:src;
    try { await img.decode(); } catch { return null; }
    return signal.aborted?null:img;
  }

  GiftScenes.register('t13',{lyricOffset:false,shade:false,stillTime:109.3,prepare,create,paint});
})();
