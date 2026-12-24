// Последний ночной рейс • Автоспорт
(() => {
  const TAU = Math.PI * 2, {sin, cos} = Math;
  const unit = x => Math.max(0, Math.min(1, x));
  const ease = (a,b,t) => {const u=unit((t-a)/(b-a)); return u*u*(3-2*u)};
  const mix = (a,b,p) => a+(b-a)*p;
  const cycle = (x,n) => ((x%n)+n)%n;
  const hour = t => 3.38 + .47*ease(18,70,t) + 1.15*ease(74,85,t) + .21*ease(94,187,t);
  const refrain = [148.98,151.16,153.50,155.37,158.05,160.38,162.64,164.52,
                   167.12,169.58,171.77,173.54,176.36,178.65,180.84,182.70];

  function paint(c,w,h,t) {
    const u=Math.min(w/440,h/400), day=ease(90,188,t);
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,day>.5?'#506688':'#14223e');
    sky.addColorStop(.42,day>.5?'#ffbf93':'#6aa6a6');
    sky.addColorStop(.61,'#183043'); sky.addColorStop(1,'#080e20');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    c.translate(w*.5,h*.45);c.scale(u,u);
    function rect(x,y,a,b,color) {c.fillStyle=color;c.fillRect(x,y,a,b)}
    function circle(x,y,r,color) {c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
    for(let i=-12;i<=12;i++) {
      const x=i*63-35,y=-80-68*sin(i*12.23);
      rect(x,y,62,165-y,'#233447');
      for(let j=0;j<20;j++)rect(x+5+(j%4)*14,y+10+Math.floor(j/4)*19,8,11,
        sin(i*8+j*36)>.55?'#f7b380':'#192637');
    }
    rect(-600,51,1200,155,'#122031');
    const x=-62+33*sin(t*.4)*(1-ease(170,186,t));
    c.save();c.translate(x,0);
    rect(-115,-57,230,110,'#132436');rect(-110,-50,220,89,'#ffb476');
    rect(-115,0,230,49,'#247071');rect(-115,5,230,9,'#f17557');
    for(let j=-112;j<106;j+=36)rect(j,-56,6,56,'#122335');
    for(const i of [-74,74]){circle(i,47,19,'#101528');circle(i,47,9,'#566076')}
    circle(104,24,7,'#fff2bb');c.restore();
    rect(136,-108,6,174,'#0c182b');circle(139,-104,40,'#122335');circle(139,-104,35,'#fff0c1');
    for (const [a,r] of [[hour(t)/12,22],[hour(t),30]]) {
      c.save();c.translate(139,-104);c.rotate(a*TAU);rect(-2,-r,4,r,'#172436');c.restore();
    }
    for(let i=0;i<120;i++)rect((i*71)%480-242,68+cycle(i*31+t*20,94),16,1,'#ffbe9229');
  }

  function create({THREE:T,scene,camera,own}) {
    let seed=903;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const group=(parent,x=0,y=0,z=0)=>{
      const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
    };
    const cube=new T.BoxGeometry(), plane=new T.PlaneGeometry();
    const ball=new T.SphereGeometry(1,16,12), tube=new T.CylinderGeometry(1,1,1,28);
    const surface=new T.MeshStandardMaterial({roughness:.72});
    const basic=new T.MeshBasicMaterial();
    const flat=(color,props={})=>new T.MeshBasicMaterial({color,...props});
    const batches=new Map(), dummy=new T.Object3D();
    // Batch static details in each moving part. Nothing is rebuilt during a seek.
    function shape(g,geo,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
      if(mat.isMaterial) {
        const m=new T.Mesh(geo,mat);g.add(m);m.position.set(x,y,z);
        m.rotation.set(rx,ry,rz);m.scale.set(w,h,d);return m;
      }
      const glowing=mat[0]==='!';
      if(!batches.has(g))batches.set(g,new Map());
      const set=batches.get(g),key=geo.uuid+glowing;
      if(!set.has(key))set.set(key,{geo,material:glowing?basic:surface,items:[]});
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
      set.get(key).items.push([dummy.matrix.clone(),new T.Color(glowing?mat.slice(1):mat)]);
    }
    const box=(g,...args)=>shape(g,cube,...args);
    const oval=(g,...args)=>shape(g,ball,...args);
    const cyl=(g,col,x,y,z,r,h,rx=0,rz=0)=>shape(g,tube,col,x,y,z,r,h,r,rx,0,rz);
    const panel=(g,mat,x,y,z,w,h,ry=0,rx=0)=>shape(g,plane,mat,x,y,z,w,h,1,rx,ry);
    function texture(w,h,draw) {
      const el=document.createElement('canvas');el.width=w;el.height=h;
      const c=el.getContext('2d');draw(c,w,h);
      const map=own(new T.CanvasTexture(el));map.colorSpace=T.SRGBColorSpace;
      return map;
    }
    function gradient(c,h,...colors) {
      const g=c.createLinearGradient(0,0,0,h);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    }
    const bloom=texture(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,64);
      ['#ffffffff','#ffffff55','#ffffff16','#ffffff00'].forEach((col,i)=>g.addColorStop([0,.14,.45,1][i],col));
      c.fillStyle=g;c.fillRect(0,0,128,128);
    });
    function halo(g,x,y,z,size,color,opacity=.55) {
      const light=new T.Sprite(new T.SpriteMaterial({map:bloom,color,opacity,transparent:true,
        blending:T.AdditiveBlending,depthWrite:false,fog:false}));
      light.position.set(x,y,z);light.scale.set(size,size,1);g.add(light);return light;
    }
    const smear=texture(128,512,c=>{
      for(let i=0;i<380;i++) {
        c.fillStyle='rgba(255,255,255,'+random()*.4+')';
        const k=random(),w=3+random()*34;
        c.fillRect(64-w/2+(random()-.5)*k*76,k*510,w,random()*4);
      }
    });
    function reflection(g,x,z,width,length,color) {
      return panel(g,flat(color,{map:smear,transparent:true,opacity:.6,depthWrite:false,
        blending:T.AdditiveBlending}),x,.025,z,width,length,0,-Math.PI/2);
    }
    const shade=texture(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,64);
      g.addColorStop(0,'#090d1bf5');g.addColorStop(.58,'#090b1ebc');g.addColorStop(1,'#06091200');
      c.fillStyle=g;c.fillRect(0,0,128,128);
    });
    function shadow(parent,x,y,z,w,d) {
      panel(parent,flat('#ffffff',{map:shade,transparent:true,depthWrite:false,fog:false}),x,y,z,w,d,0,-Math.PI/2);
    }
    const ink='#101c2c',steel='#476078',brass='#d08a54',cream='#ead2a3',red='#cc4c38';
    const sun=new T.DirectionalLight('#ffcca3',2.2);sun.position.set(6,9,7);scene.add(sun);
    const hemi=new T.HemisphereLight('#a4dfff','#937c98',1.45);scene.add(hemi);
    const night=new T.Color('#243659'),morning=new T.Color('#e69c8d');
    scene.background=new T.Color();scene.fog=new T.FogExp2('#314667',.024);
    const inside=group(scene), street=group(scene), room=group(scene);
    function skyline(parent,day,z) {
      const map=texture(2048,768,(c,w,h)=>{
        c.fillStyle=day?gradient(c,h,'#4e6796','#e08790','#ffca90','#8997a2'):
          gradient(c,h,'#101a37','#264063','#508fa0','#596777');
        c.fillRect(0,0,w,h);
        for(let i=0;i<1200;i++) {
          c.fillStyle='rgba(255,217,193,'+random()*.045+')';
          c.fillRect(random()*w,random()*490,random()*210,random()*3);
        }
        c.fillStyle=day?'#fff5cd':'#fff3d4';
        c.beginPath();c.arc(1170,day?428:320,day?52:32,0,TAU);c.fill();
        for(let j=0;j<3;j++)for(let x=0;x<w;) {
          const bw=35+random()*85,y=562+j*55-random()*137;
          c.fillStyle=day?['#aa838a','#7f7486','#4c5369'][j]:['#365e77','#2b495f','#1e334e'][j];
          c.fillRect(x,y,bw,400);c.fillRect(x+11,y-6,13,7);c.fillRect(x+18,y-28,2,28);
          for(let a=x+6;a<x+bw-6;a+=11)for(let b=y+7;b<h;b+=15){
            c.fillStyle=random()>.78?'#ffd69f99':'#080f212b';c.fillRect(a,b,5,8);
          }
          x+=bw+3;
        }
      });
      return panel(parent,flat('#ffffff',{map,fog:false,transparent:day,depthWrite:!day}),0,11,z,116,43.5);
    }
    const skies=[inside,street].map(g=>{skyline(g,false,-41);return skyline(g,true,-40.95)});
    const facade=texture(512,512,c=>{
      c.fillStyle=gradient(c,512,'#35445c','#222e45','#182237');c.fillRect(0,0,512,512);
      for(let j=0;j<8;j++)for(let i=0;i<8;i++){
        const x=i*64+13,y=j*64+9;
        c.fillStyle='#10192b';c.fillRect(x-2,y-2,39,42);
        c.fillStyle=random()>.72?(random()>.6?'#ebaf7c':'#f9d79b'):(random()>.4?'#38536b':'#1c2a43');
        c.fillRect(x,y,35,38);c.fillStyle='#1b2940bf';c.fillRect(x+21,y,3,40);
        c.fillRect(x,y+9,35,2);c.fillRect(x,y,35,random()*14);
        c.fillStyle='#546077';c.fillRect(x-5,y+40,46,3);
        c.fillStyle='#10162588';c.fillRect(x-5,y+43,47,6);
      }
    });
    const blocks=flat('#fff',{map:facade});
    function building(g,x,y,z,w,ry) {
      const b=group(g,x,Math.min(y,w/2-.15),z);b.rotation.y=ry;
      box(b,'#24324b',0,0,-1.05,w,w,2);
      panel(b,blocks,0,0,0,w,w);
      box(b,ink,0,w/2,.01,w+.14,.22,.38);
      box(b,steel,w*.36,0,.03,.095,w,.1);
      box(b,ink,-2,w/2+.63,0,.06,1.3,.06);
    }
    function lamp(g,x,z,side=1) {
      const b=group(g,x,0,z);b.scale.x=side;
      cyl(b,steel,0,2.7,0,.058,5.4);cyl(b,ink,0,.53,0,.12,1.06);
      box(b,steel,.49,5.52,0,1.25,.075,.08,0,0,.32);
      box(b,ink,1.28,5.71,0,.86,.16,.34);
      box(b,'!#fff0c6',1.3,5.61,0,.72,.07,.29);
      halo(b,1.3,5.53,.1,3.8,'#ffab60',.85);
      reflection(g,x+side*1.3,z+2,1.7,6,'#ffb978');
    }

    // Looking down the aisle. Road sections recycle behind the front bulkhead.
    box(inside,'#202e43',0,-.12,-16,26,.22,50);
    const road=[];
    for(let i=0;i<5;i++){
      const segment=group(inside);road.push(segment);
      for(const s of [-1,1]) {
        building(segment,s*7.9,3+random()*2,0,9.95,-s*Math.PI/2);
        lamp(segment,s*4.8,0,-s);
        box(segment,steel,s*6.7,.07,0,3.8,.14,10);
        box(segment,'#b3b0a0',s*4.35,.007,0,.09,.01,9.99);
      }
      for(let j=-1;j<2;j++)box(segment,'#e1cf9e',.25,0,j*3.33,.16,.012,1.68);
    }
    const cabin=group(inside);
    box(cabin,ink,0,-.021,5,5.8,.16,10.4);
    box(cabin,'#1c3445',0,3.92,5,5.8,.22,10.4);
    box(cabin,'#243348',0,1.02,.04,5.7,.8,.42);
    box(cabin,ink,0,.52,.52,5.7,1,1.56);
    box(cabin,ink,0,1.37,.38,5.7,.12,.92);
    box(cabin,ink,0,3.7,0,5.7,.46,.36);
    for(let j=0;j<7;j++)box(cabin,j===2?'!#ff8667':steel,-1.7+j*.14,1.449,.53,.085,.04,.14);
    for(const s of [-1,1]){
      box(cabin,ink,2.77*s,1.8,0,.22,4,.34);
      box(cabin,'#24364d',2.8*s,.65,5,.25,1.3,10);
      box(cabin,steel,2.8*s,3.5,5,.25,.6,10);
      cyl(cabin,brass,s*1.04,3.52,5,.044,10,Math.PI/2);
      for(let j=0;j<5;j++) {
        const z=1.84+j*1.86;
        box(cabin,ink,s*2.8,2.3,z,.2,2,.19);
        box(cabin,'!#ffdfa3',s*1.72,3.78,z,.24,.055,1.4);
        cyl(cabin,brass,s*1.06,1.76,z,.043,3.55);
        const seat=group(cabin,s*1.86,0,z);
        box(seat,steel,0,.43,0,.12,.86,.54);
        box(seat,ink,0,.86,-.25,1.45,.29,1.12);
        box(seat,'#286168',0,1.49,.18,1.49,1.45,.26,.1);
        box(seat,'#153e51',0,1.51,.33,1.34,1.28,.075,.1);
        box(seat,brass,0,2.27,.28,1.38,.06,.105);
        for(const a of [-1,1])box(seat,brass,a*.64,2.16,.27,.055,.2,.08);
      }
    }
    const straps=[];
    const handle=new T.TorusGeometry(.129,.032,8,24);
    for(let j=0;j<5;j++)for(const s of [-1,1]){
      const strap=group(cabin,s*1.04,3.52,.88+j*1.86);straps.push(strap);
      box(strap,red,0,-.19,0,.068,.37,.025);
      shape(strap,handle,cream,0,-.46,0,1,1.15,1);
    }
    const passing=new T.PointLight('#ff9b4c',17,6,1.65);inside.add(passing);
    const glow=new T.PointLight('#ffbf8a',7,5);glow.position.set(0,3.32,2.5);inside.add(glow);
    // A mirrored row of seats in the windscreen, with a cleared arc sharing the blade angle.
    const film=texture(1024,512,(c,w,h)=>{
      c.fillStyle='#192e503b';c.fillRect(0,0,w,h);
      for(const side of [-1,1])for(let i=0;i<5;i++){
        const s=1-i*.15,x=512+side*410*s,y=225+s*165;
        c.fillStyle='#131b37a0';c.fillRect(x-120*s,y-80*s,240*s,180*s);
        c.strokeStyle='#ffcb99b0';c.lineWidth=4*s;
        c.strokeRect(x-90*s,y-95*s,180*s,15*s);
        c.fillStyle='#ffe0b890';c.fillRect(512+side*370*s-69*s,186-159*s,138*s,8*s);
        c.fillStyle='#fac37460';c.fillRect(512+side*265*s,195-179*s,4*s,170*s);
      }
    });
    const mirror=panel(cabin,flat('#ffffff',{map:film,transparent:true,opacity:.45,depthWrite:false}),0,2.42,.01,5.49,2.19);
    const drops=texture(1024,512,c=>{
      for(let i=0;i<1950;i++){
        const x=random()*1024,y=random()*512,r=.45+random()**3*3.45;
        c.fillStyle='#0c203599';c.beginPath();c.ellipse(x,y,r,1.4*r,0,0,TAU);c.fill();
        c.fillStyle='#d5efffbb';c.fillRect(x-r*.5,y+r*.6,r*1.04,r*.55);
        if(i%11===0){c.fillStyle='#d8f6ff42';c.fillRect(x,y-r*7,.9,r*7)}
      }
    });
    const rain=new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{droplets:{value:drops},angle:{value:0},wet:{value:1},drift:{value:0}},
      vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 v;uniform sampler2D droplets;uniform float angle,wet,drift;
      void main(){
        vec2 p=(v-vec2(.5,0.))*vec2(5.5,2.2);
        float a=atan(p.x,p.y),r=length(p);
        float swept=smoothstep(.35,.39,r)*(1.-smoothstep(2.06,2.09,r))*(1.-smoothstep(1.05,1.15,abs(a)));
        vec4 drop=texture2D(droplets,fract(v+vec2(0.,drift)));
        float haze=.15+.18*v.y;
        gl_FragColor=vec4(mix(vec3(.29,.48,.64),drop.rgb,drop.a),wet*(haze+drop.a)*mix(1.,.04+.26*abs(a-angle),swept));
      }`
    });
    panel(cabin,rain,0,2.46,.025,5.5,2.2);
    const wiper=group(cabin,0,1.36,.063);
    box(wiper,ink,0,.63,0,.044,1.35,.04);
    box(wiper,ink,0,1.23,.04,.066,1.69,.062);
    box(wiper,steel,.027,1.23,.078,.01,1.65,.01);
    cyl(cabin,steel,0,1.41,.2,.09,.22,Math.PI/2);
    const rear=group(cabin,0,3.36,.4);
    box(rear,ink,0,0,0,1.17,.4,.14);
    panel(rear,flat('#b2a1ad',{map:film}),0,0,.075,1.09,.32);
    // The street and the shelter share the same clock in both returns.
    box(street,'#233047',0,-.12,0,124,.22,52);
    for(let i=-5;i<=5;i++){
      const height=3+random()*3,depth=10+random()*2;
      if(i!==-1)building(street,11*i,height,-depth,10.9,0);
      else {
        building(street,-11,-1,-19,10.9,0);
        // The break between apartment blocks opens to the horizon as the bus stops.
        for(let j=0;j<5;j++){
          box(street,ink,-15+j*2.15,1.3,-9.6,.049,2.6,.044);
          box(street,steel,-14+j*2.15,2.18,-9.6,2.16,.045,.055);
        }
      }
      lamp(street,i*11-1.6,-3.15);
      box(street,'#a39682',11*i,.005,3.9,4,.01,.095);
      for(let j=0;j<5;j++)reflection(street,i*11-5+j*2,-2+random()*4,2,13,j%2?'#477188':'#a67769');
    }
    box(street,'#354159',0,.055,-5.7,120,.11,7);
    box(street,steel,0,.135,-2.16,120,.17,.22);
    for(let j=0;j<3;j++)for(let i=-60;i<60;i++){
      const h=x=>6.7+j*.39+.58*sin(x*.32+j);
      box(street,ink,i+.5,h(i+.5),-5-j*1.4,1.03,.026,.03,0,0,h(i+1)-h(i));
    }
    const stop=group(street,5.55,0,2.02);
    box(stop,'#1b3343',1.72,3.12,0,5.05,.17,1.62);
    box(stop,'!#ffcd89',1.72,3.01,.71,4.82,.044,.055);
    box(stop,'#3b4e59',1.72,.079,1.1,5.84,.158,3.95);
    for(let x of [-.54,3.95])cyl(stop,ink,x,1.54,0,.087,3.02);
    for(let j=0;j<4;j++)box(stop,brass,1.65,.74+j*.173,.41,.01+3.1,.13,.12);
    box(stop,brass,1.65,.71,.64,3.12,.1,.51);
    for(let x of [.36,2.92])box(stop,ink,x,.43,.58,.14,.56,.37);
    cyl(stop,ink,0,3.69,0,.08,1.19);
    const face=group(stop,0,4.35,.1);face.rotation.y=.17;
    cyl(face,ink,0,0,0,.92,.3,Math.PI/2);
    cyl(face,brass,0,0,.17,.84,.063,Math.PI/2);
    cyl(face,'!#ffe4b2',0,0,.209,.791,.028,Math.PI/2);
    for(let i=0;i<60;i++){
      const a=i/60*TAU;
      box(face,ink,.693*sin(a),.693*cos(a),.234,i%5?.011:.041,i%5?.039:.123,.01,0,0,-a);
    }
    const hours=group(face), minutes=group(face), seconds=group(face);
    box(hours,ink,0,.175,.26,.069,.439,.018);
    box(minutes,ink,0,.263,.28,.044,.67,.018);
    box(seconds,red,0,.25,.304,.019,.828,.012);
    cyl(face,red,0,0,.33,.06,.033,Math.PI/2);
    halo(face,0,0,.36,3.1,'#ffb678',.13);

    const chassis=group(street), bus=group(chassis);
    const teal='#1c686f';
    box(bus,ink,0,1.56,0,8.36,2.38,2.53);
    box(bus,teal,0,.91,0,8.49,1.05,2.65);
    box(bus,cream,0,1.45,0,8.53,.39,2.66);
    box(bus,red,0,1.2,0,8.53,.12,2.67);
    box(bus,cream,0,2.91,0,8.44,.32,2.65);
    box(bus,'#e1b583',0,3.09,0,8.29,.1,2.58);
    box(bus,steel,-1.3,3.22,0,2.18,.19,1.7);
    box(bus,ink,0,.49,0,8.72,.19,2.71);
    for(let i=0;i<5;i++)box(bus,ink,4.255,.71+i*.073,0,.05,.038,1.23);
    const glass=texture(256,256,(c,w,h)=>{
      c.fillStyle=gradient(c,h,'#ffb869','#ffd695','#b76a58','#384155');c.fillRect(0,0,w,h);
      c.fillStyle='#ffefd5';c.fillRect(11,10,212,7);
      c.fillStyle='#4b3744';c.fillRect(0,59,256,7);c.fillRect(186,0,7,256);
      c.fillStyle='#382d40';c.beginPath();c.roundRect(45,159,100,142,14);c.fill();
      c.strokeStyle='#5e4044';c.lineWidth=7;c.strokeRect(56,147,78,33);
      c.fillStyle='#ffedcd30';c.rotate(.35);c.fillRect(159,-140,40,432);
      c.fillRect(209,-140,13,432);
    });
    const windowMat=flat('#ffffff',{map:glass});
    // A rivulet under the upper trim. Return to this same seat on the second chorus.
    const pane=group(bus,-.5,2.19,1.291);
    panel(pane,flat('#ffffff',{map:drops,transparent:true,opacity:.38,depthWrite:false}),0,0,0,.92,1.03);
    const streaks=[-.25,-.11,.18].map(x=>{
      const g=group(pane,x,0,.015);
      oval(g,'#416c83',0,0,0,.023,.042,.016);
      oval(g,'!#fff5cd',-.006,.012,.014,.007,.011,.003);
      const trail=box(pane,flat('#baccd7',{transparent:true,opacity:.4}),x,.31,.012,.009,.1,.004);
      return {g,trail};
    });
    const front=flat('#ffffff',{map:texture(512,256,(c,w,h)=>{
      c.fillStyle=gradient(c,h,'#eab681','#735356','#2c4055');c.fillRect(0,0,w,h);
      for(let i=0;i<7;i++){
        c.fillStyle='#3f3941';c.fillRect(i*78+21,0,6,h);
        c.fillStyle='#fff4c9';c.fillRect(i*78+29,15,54,6);
      }
      c.fillStyle='#eddac02c';c.rotate(.39);c.fillRect(145,-256,53,600);c.fillRect(218,-256,17,600);
    })});
    panel(bus,front,4.195,2.19,0,2.38,1.065,Math.PI/2);
    box(bus,ink,4.21,2.19,0,.051,1.09,.044);
    for(const s of [-1,1]){
      for(let j=0;j<6;j++){
        const x=-3.56+j*1.02;
        panel(bus,windowMat,x,2.19,s*1.279,.934,1.04,s===1?0:Math.PI);
        box(bus,cream,x-.509,2.18,s*1.28,.046,1.21,.06);
      }
      panel(bus,windowMat,3.71,2.19,s*1.28,.76,1.04,s===1?0:Math.PI);
      box(bus,ink,4,2.61,s*1.52,.087,.07,.55);
      box(bus,ink,4,2.48,s*1.78,.154,.35,.144);
      box(bus,'!#ffc066',s*3.93,2.93,1.34,.14,.08,.063);
      box(bus,'!#ff5d43',-4.268,.96,s*1.1,.04,.35,.18);
      cyl(bus,ink,4.27,.9,s*.99,.213,.13,0,Math.PI/2);
      cyl(bus,'!#fff5cf',4.35,.9,s*.99,.152,.04,0,Math.PI/2);
      halo(bus,4.43,.93,s*.99,2.23,'#ffd191',.9);
      reflection(chassis,4.53,s*.99+2.85,1.62,6.1,'#ffbb7a');
      reflection(chassis,-4.18,s*.99+1.6,.89,4.4,'#db3d3a');
    }
    const sign=flat('#fff',{map:texture(192,96,c=>{
      c.fillStyle='#192330';c.fillRect(0,0,192,96);
      c.font='bold 99px monospace';c.textAlign='center';c.fillStyle='#ffce85';c.fillText('09',96,83);
    })});
    panel(bus,sign,4.231,2.91,0,.67,.304,Math.PI/2);
    panel(bus,sign,-3.47,2.911,1.332,.64,.291);
    shadow(chassis,0,.033,0,11.8,4.7);
    shadow(stop,1.7,.161,.56,4.6,1.55);
    const wheels=[];
    for(const x of [-2.7,1.45])for(const s of [-1,1]){
      shadow(chassis,x,.04,s*1.3,1.75,.93);
      const wheel=group(chassis,x,.575,s*1.3);wheels.push(wheel);
      cyl(wheel,'#111424',0,0,0,.575,.27,Math.PI/2);
      cyl(wheel,steel,0,0,s*.14,.364,.02,Math.PI/2);
      cyl(wheel,ink,0,0,s*.16,.268,.03,Math.PI/2);
      cyl(wheel,cream,0,0,s*.19,.164,.038,Math.PI/2);
      for(let i=0;i<6;i++)cyl(wheel,ink,.11*sin(i*TAU/6),.11*cos(i*TAU/6),s*.22,.027,.02,Math.PI/2);
    }
    const doors=[];
    const entry=texture(256,512,c=>{
      c.fillStyle=gradient(c,512,'#ffb56a','#ffda91','#c9805a','#583842');c.fillRect(0,0,256,512);
      c.fillStyle='#ffedb5';c.fillRect(55,23,146,11);
      c.fillStyle='#453644';c.fillRect(22,105,212,172);
      c.fillStyle='#776576';c.fillRect(26,110,204,161);
      c.fillStyle='#f9b36b';c.fillRect(76,0,6,467);c.fillRect(183,0,6,467);
      c.fillStyle='#53313b';c.fillRect(0,304,58,150);c.fillRect(197,304,59,150);
    });
    panel(bus,flat('#fff',{map:entry}),2.76,1.594,1.375,1.06,2.29);
    for(let j=0;j<3;j++)box(bus,ink,2.76,.51+j*.17,1.38,1.06,.07,.07);
    for(const s of [-1,1]){
      const door=group(bus,2.76+s*.54,1.6,1.425);doors.push(door);
      box(door,ink,-s*.269,0,0,.55,2.34,.079);
      box(door,teal,-s*.266,-.64,.045,.45,.93,.022);
      panel(door,front,-s*.266,.45,.048,.42,1.19);
      box(door,brass,-s*.46,-.08,.067,.03,.48,.03);
    }
    const doorway=halo(bus,2.77,1.66,1.62,3.4,'#ffb768');
    const spill=reflection(chassis,2.76,3.14,3,4,'#ffba61');

    // The still life borrows the table, frame and tulips from the sleeve.
    box(room,'#305453',0,1,-1.84,55,27,.2);
    for(let j=-18;j<=18;j++)box(room,'#345e58',j*.38,1,-1.71,.033,13,.025);
    cyl(room,'#532c32',0,-.045,0,2.68,.125);
    cyl(room,brass,0,.023,0,2.63,.023);
    cyl(room,'#402332',0,-1.36,0,.193,2.59);
    shadow(room,.56,.042,0,3.98,2.04);
    shadow(room,-1.23,.047,.39,1.16,.67);
    shadow(room,-.6,.05,1.09,.84,.29);
    const tv=group(room,.56,.11,0);tv.rotation.y=-.12;
    box(tv,'#65372c',0,.76,0,2.46,1.56,1.16);
    box(tv,'#bb8963',0,.76,.596,2.38,1.48,.06);
    box(tv,ink,-.183,.76,.637,1.91,1.377,.08);
    for(const y of [.88,1.19]){
      cyl(tv,ink,.96,y,.661,.121,.09,Math.PI/2);
      box(tv,cream,.96,y,.72,.025,.166,.03,0,0,-y*4);
    }
    for(let j=0;j<11;j++)box(tv,ink,.96,.15+j*.047,.64,.258,.022,.021);
    for(const s of [-1,1])box(tv,steel,.31*s,1.83,-.25,.017,.89,.018,0,0,-s*.79);
    const field=texture(512,360,(c,w,h)=>{
      for(let j=0;j<12;j++){c.fillStyle=j%2?'#408b72':'#499778';c.fillRect(j*43,0,43,h)}
      c.strokeStyle='#cfebba';c.lineWidth=4;c.strokeRect(15,14,482,332);c.strokeRect(256,14,0,332);
      c.beginPath();c.arc(256,180,59,0,TAU);c.stroke();c.strokeRect(15,81,77,198);c.strokeRect(420,81,77,198);
      for(let j=0;j<20;j++){
        c.fillStyle=j<10?'#ffd9a8':'#c8424a';c.fillRect((j<10?40:265)+random()*195,22+random()*304,10,14);
      }
      c.fillStyle='#09233866';for(let i=0;i<h;i+=4)c.fillRect(0,i,w,2);
    });
    const screen=flat('#fff',{map:field});
    panel(tv,screen,-.184,.76,.68,1.766,1.22);
    const football=oval(tv,flat('#ffffda'),0,.8,.713,.029,.029,.029);
    const tvLight=new T.PointLight('#86fdf6',2,5);tvLight.position.set(-.64,1.22,1.12);room.add(tvLight);
    const vase=group(room,-1.23,0,.39);
    cyl(vase,'#488180',0,.386,0,.208,.72);
    cyl(vase,'#a6ccab',0,.76,0,.221,.057);
    for(let j=0;j<22;j++)cyl(vase,'#629790',.207*sin(j*TAU/22),.39,.207*cos(j*TAU/22),.012,.66);
    const flowers=[];
    for(let j=0;j<4;j++){
      const stem=group(vase,(j-1.5)*.045,.72,sin(j*2.7)*.11);flowers.push(stem);
      const h=[.81,1.14,.91,.72][j];
      cyl(stem,'#75a160',0,h*.5,0,.017,h);
      oval(stem,'#51874c',.098,.305,.04,.076,.39,.044,.2,0,-.43);
      for(let k=0;k<6;k++){
        const a=TAU*k/6;
        oval(stem,k%2?'#ff8b89':'#ce3755',.088*sin(a),h,.088*cos(a),.089,.154,.066,.36*cos(a),a,-.32*sin(a));
      }
    }
    const frame=group(room,-.61,0,1.09);frame.rotation.y=.23;frame.rotation.x=-.14;
    box(frame,'#b55c38',0,.29,0,.47,.56,.055);
    box(frame,cream,0,.29,.03,.41,.5,.013);
    panel(frame,blocks,0,.29,.044,.352,.44);
    const warm=new T.PointLight('#ffa264',8,7);warm.position.set(-2.2,2.3,.8);room.add(warm);
    const edge=group(room,0,0,2.6);
    for(let s of [-1,1])box(edge,ink,s*2.47,1,0,.18,12,.21);
    box(edge,ink,0,-.52,0,15,.41,.32);
    box(edge,ink,0,2.71,0,15,.22,.21);

    for(const [g,set] of batches)for(const {geo,material,items} of set.values()){
      const mesh=new T.InstancedMesh(geo,material,items.length);
      items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
      g.add(mesh);
    }
    batches.clear();

    // All cuts, including the hinge rebound, use the audio position as their only clock.
    return ({time:t,aspect})=>{
      const portrait=unit((1.22-aspect)/.76);
      const dawn=.23*ease(18,30,t)+.25*ease(75,90,t)+.52*ease(131,187,t);
      const clockShot=t>=22.96&&t<27.82;
      room.visible=(t>=41.16&&t<46.09)||(t>=75.86&&t<112.23);
      inside.visible=!room.visible&&!clockShot&&(t<54.92||(t>=131.33&&t<148.98));
      street.visible=!(room.visible||inside.visible);
      scene.background.copy(night).lerp(morning,dawn);
      scene.fog.color.copy(scene.background);
      scene.fog.density=room.visible?.026:inside.visible?.036:.024;
      skies.forEach(m=>m.material.opacity=dawn);
      sun.intensity=room.visible?.55:inside.visible?.92:1.75+1.6*dawn;
      hemi.intensity=room.visible?.75:inside.visible?1.09:1.57+dawn*.76;
      const look=(x,y,z,tx,ty,tz,fov)=>{
        camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.fov=fov;
      };
      if(inside.visible) {
        const solo=t>130, brakes=ease(143,148.98,t);
        const speedTime=solo?Math.min(14,(t-131.33)*.84):t;
        const distance=solo?0:speedTime*4.375;
        road.forEach((g,i)=>g.position.z=cycle(distance+i*10+5,50)-45);
        const pass=cycle(distance,10);
        passing.position.set(-1.5,2.4,pass-.5);
        passing.intensity=solo?4+2*sin(speedTime*TAU/2.286):21*sin(Math.PI*pass/10)**2;
        const lean=solo?.21*Math.exp(-speedTime*.23)*cos(speedTime*3.1):sin(speedTime*TAU/4.571-.65)*.094;
        straps.forEach((g,i)=>{
          g.rotation.z=lean*(i%2?.83:1);
          g.rotation.x=(1-brakes)*.093*cos(speedTime*TAU/2.286-i*.09);
        });
        const phase=cycle(speedTime-.18,4.5714);
        const stroke=ease(.03,1.08,phase)-ease(1.34,2.55,phase);
        const angle=-1.108+2.214*stroke+.035*sin(phase*7)*(1-ease(2.56,3,phase))*ease(0,.12,phase);
        wiper.rotation.z=-angle;
        rain.uniforms.angle.value=angle;
        rain.uniforms.wet.value=.92-.62*dawn;
        rain.uniforms.drift.value=cycle(t*.027,1);
        const exit=ease(50.22,54.92,t)*(1-ease(55,56,t));
        mirror.material.opacity=.32+.14*sin(phase*1.38)+.54*exit;
        if(solo){
          const dolly=ease(131.33,148.98,t);
          look(.18-.38*dolly,2.65-.36*dolly,9.79-6.02*dolly,0,1.33+.65*dolly,0,53+portrait*14);
        }else if(t<18.68){
          const p=ease(0,18.68,t);
          look(.39-.56*p,2.62-.42*p,6.91-3.54*p,.03,1.49+.32*p,0,49+portrait*18);
        }else if(t<27.82){
          const p=ease(18.68,22.96,t);
          look(-.17+.63*p,2.2,3.37-.68*p,.03+.36*p,1.81+.22*p,0,49+portrait*18);
        }else if(t<41.16) {
          const p=ease(27.82,41.16,t);
          look(.51-.93*p,2.47,3.44+3.99*p,0,1.89-.51*p,0,48+portrait*17);
        }else{
          const p=ease(46.09,54.92,t);
          look(-.37+.66*p,2.39,5.71-4.1*p,.48*p,1.58+.64*p,0,49+portrait*18);
        }
        return;
      }
      if(room.visible){
        const wake=ease(86.96,87.49,t)*(1-ease(101.3,103.57,t));
        const flicker=wake*(.94+.05*sin(11*t));
        screen.color.setRGB(.008+flicker,.009+flicker,.014+flicker);
        tvLight.intensity=flicker*2.7;
        football.visible=wake>.5;
        football.position.x=-.19+.695*sin((t-87.37)*1.38);
        football.position.y=.78+.38*cos((t-87.37)*2.75);
        flowers.forEach((g,i)=>g.rotation.z=(1.5-i)*.3+.059*sin(t*2.75+i)*(.2+wake));
        const memory=ease(75.86,84.92,t), close=ease(84.92,89.18,t)-ease(94.04,100.26,t);
        const withdraw=ease(103.57,112.23,t);
        const d=portrait*5.26;
        if(t<50){
          const p=ease(41.16,46.09,t);
          look(1.67-1.6*p,1.27,8.6+d-1.04*p,0,.1,0,42);
        }else{
          look(.9-1.2*memory+.85*close-1.34*withdraw,1.63-.48*close,
            7.12+d-2.49*memory-(.83+portrait*1.85)*close+6.46*withdraw,
            -.32*memory+.69*close+.3*withdraw,.12+.28*close-.28*withdraw,.34,40);
        }
        return;
      }

      const first=t<75,final=t>=148.98;
      const dropStart=first?57.33:114.30;
      const focus=ease(dropStart-.65,dropStart,t)-ease(dropStart+2.32,dropStart+3.83,t);
      streaks.forEach(({g,trail},i)=>{
        const u=ease(dropStart+i*.31,dropStart+1.6+i*.31,t);
        const length=.12+.76*u*u;
        g.position.y=.43-length;
        g.scale.setScalar((.6+.44*ease(dropStart-.31,dropStart+.7,t))*(1-ease(.91,1,u)));
        trail.position.y=.43-length*.5;
        trail.scale.y=length;
        trail.material.opacity=.53*(1-ease(.64,1,u));
      });
      const hr=hour(t);
      hours.rotation.z=-TAU*hr/12;minutes.rotation.z=-TAU*hr;
      seconds.rotation.z=-TAU*(Math.floor(t)+ease(.02,.2,t%1))/60;

      const brake=ease(121.44,127.76,t);
      const busX=first?1.88*(Math.min(t,74.38)-66.42):t<121.44?-5.75+(t-121.44)*1.82:
        -5.75*(1-unit((t-121.44)/6.32))**2;
      chassis.visible=!clockShot;
      chassis.position.x=busX;
      wheels.forEach(m=>m.rotation.z=-busX/.575);
      const settle=Math.max(0,t-127.76);
      bus.rotation.z=first?0:-.021*brake*(1-ease(127.76,128.22,t))+.012*sin(8*settle)*Math.exp(-2.2*settle);
      const open=ease(163.98,165.45,t)+.036*sin(Math.max(0,t-165.45)*7)*Math.exp(-Math.max(0,t-165.45)*3);
      const taps=refrain.reduce((sum,at)=>{
        const dt=t-at;
        return sum+(dt<0?0:Math.exp(-dt*3.1)*sin(dt*6.2));
      },0);
      doors.forEach((g,i)=>g.rotation.y=(i?1:-1)*(open*1.47+.14*taps));
      doorway.material.opacity=.035+open*.39+.21*taps;
      spill.material.opacity=.06+open*.44+.21*taps;
      windowMat.color.setRGB(.78+.14*dawn+.2*taps,.73+.16*dawn+.13*taps,.84+.1*dawn);
      const detail=(p)=>look(6.39+.65*p,4.37-.42*p,5.51+portrait*3.4+.88*p,5.55,3.99-.41*portrait,2.17,43);
      const full=(x,p)=>look(x+8.8-2.3*p,2.92+1.1*p,11.8+portrait*13.9+1.21*p,
        x+.55,.32-portrait*1.54,0,44);
      if(clockShot)detail(ease(22.96,27.82,t));
      else if(first){
        if(t<64.39)full(busX,ease(54.92,64.39,t));
        else{
          const p=ease(64.39,74.38,t);
          look(8.7,3.62,13.4+portrait*9.4-3.6*p,2.75+2.85*p,.53+1.64*p-portrait*.93,1,44);
        }
      }else if(!final){
        if(t<121.44) {
          const p=ease(112.23,121.44,t);
          look(busX+7.61-p*2.11,1.73+.82*p,6.83+portrait*9.55+p*2,busX+1.27,.55-portrait,0,46);
        }else{
          const p=ease(121.44,131.33,t);
          look(7.23,3.52,13.86+portrait*12.7-1.77*p,1.76+p,.62-portrait*1.39,1,42);
        }
      }else if(t<158.05)detail(ease(148.98,158.05,t)+.12*taps);
      else if(t<167.12) {
        const p=ease(158.05,167.12,t);
        look(4.04-.81*p,2.22,8.73-2.8*p+portrait*3.91,2.77,.99-.41*portrait,1.31,44);
      }else{
        const p=ease(167.12,192.4,t);
        look(6.36+3.65*p,2.28+3.26*p,10.36+portrait*8.6+(6.75+portrait*3.8)*p,
          2.92-1.82*p,.68-portrait*1.44+.32*p,.72,43+portrait*6);
      }
      if(focus>0){
        const x=busX-.49, y=2.04-portrait*.22, z=3.63+portrait*1.63;
        const target=new T.Quaternion().setFromRotationMatrix(
          new T.Matrix4().lookAt(new T.Vector3(x+.25,2.17,z),new T.Vector3(x,y,1.3),camera.up));
        camera.position.lerp(new T.Vector3(x+.25,2.17,z),focus);
        camera.quaternion.slerp(target,focus);
      }
    };
  }
  window.GiftScenes.register('t09',{lyricOffset:false,shade:false,stillTime:180.84,create,paint});
})();

