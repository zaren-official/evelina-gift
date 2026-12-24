// t08 · Под глазурью. All poses, including secondary motion, come from audio time.
(() => {
  const TAU = Math.PI * 2;
  const {sin, cos, exp, pow, max, min} = Math;
  const clamp = x => max(0, min(1, x));
  function ramp(t, a, b) {
    const x = clamp((t - a) / (b - a));
    return x * x * (3 - 2 * x);
  }
  function randomSource(seed) {
    return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  }
  // Start of each refrain, turn of phrase, depth and direction of the recoil.
  const verses = [
    [42.10,44.63,1,1], [46.15,48.73,.79,-1], [50.07,52.98,.97,-1],
    [54.65,57.26,.65,1], [58.47,61.44,.88,1], [63.01,65.50,.72,-1],
    [67.17,69.83,1,1], [71.28,74.15,.42,-1]
  ];
  // Selected attacks measured in the local MP3. The last strums slow down.
  const accents = [
    .25,1.31,2.15,2.83,3.34,3.94,4.72,5.52,6.32,7.38,7.9,8.67,9.20,9.72,10.25,11.05,
    12.89,13.43,14.19,15,15.52,16.33,17.37,17.91,18.69,19.22,20,20.51,21.07,21.58,22.38,23.43,23.96,
    25.31,25.81,26.33,26.84,27.38,27.91,28.94,29.75,30.54,31.59,32.12,32.79,33.7,34.21,35.02,35.81,36.33,
    36.86,37.38,37.91,38.44,39.22,39.74,40.28,41.31,41.88,42.63,43.17,43.68,45.26,45.78,46.59,47.38,
    48.65,49.31,50.27,51.10,52.11,54.50,56.33,58.69,59.47,60.26,61.07,61.85,62.55,63.17,64.74,65.53,
    66.60,67.38,68.42,69.98,71.35,72.04,75.03,76.02,77.03,78.08,79.14,80.58,81.71,83.53,85.99,87.07,87.73
  ];
  function score(t) {
    const r = (a,b) => ramp(t,a,b);
    const bell = (at,w) => exp(-(((t-at)/w)**2));
    function strike(at) {
      const dt = t-at;
      return dt < 0 ? 0 : sin(dt*15)*exp(-dt*5);
    }
    const hush = 1 - r(24.08,24.36) + r(25.28,25.39);
    const attack = accents.findLast(at=>at<=t);
    const pluck = attack===undefined ? 0 : r(attack,attack+.052)*exp(-6*(t-attack));
    const open = r(35.48,36.64) - .88*r(82.18,84.83) - .12*r(87.11,87.7);
    const release = r(35.79,37.57) - r(80.55,83.5);
    let swallow = 0, sway = 0, jump = 0, throb = 0;
    for (const [at,reply,depth,side] of verses) {
      const down = r(at+.05,at+1.23)-r(reply-.11,reply+.66);
      swallow += depth*down;
      sway += side*depth*(bell(at+.13,.53)-bell(reply+.46,.67));
      jump += depth*strike(reply+.26);
      throb += depth*(bell(at+.23,.16)+bell(reply+.26,.21));
    }
    const fracture = strike(5.8)+strike(8.86)+.72*strike(15.29)+.73*strike(15.8)
      +1.4*strike(23.44)+1.55*strike(25.31)+1.75*strike(31.52);
    const pulse = bell(35.55,.105)+.78*bell(35.9,.13)+.58*bell(36.75,.15)
      +.45*bell(37.04,.10)+.67*bell(40.27,.28)+.7*throb+.8*bell(83.62,.28);
    const pressure = (r(5.45,11.51)*.034+r(11.51,23.44)*.057+r(25.3,34.72)*.12)
      * (1-r(34.73,35.42))*hush;
    const breath = r(75.16,77.46)-r(79.4,81.97);
    const decay = r(41,58)*.28+r(65.5,67.1)*.27+r(80.55,88.4)*.43;
    return {
      open, release, pulse, swallow, sway, decay, hush, breath, pluck,
      tilt: max(0,1.43*open+pressure+.092*fracture+.15*strike(36.60)
        -.32*swallow+.065*jump+.1*breath+.082*strike(84.81)+.054*strike(87.69)),
      slide: .048*fracture + .05*(r(8.86,9.25)-r(35.42,36.31)),
      light: (1-decay)*hush*(.28*pluck+.20*r(2.84,5.25)+.38*r(11.51,19.7)+.42*r(28.1,31.56))+.61*pulse,
      lift: release*(1.09-1.69*swallow+.14*jump+.32*breath+.22*bell(69.71,.4)
        +.038*sin(t*3.1)+.09*pulse)
    };
  }

  function sheet(w,h,draw) {
    const canvas = document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    draw(canvas.getContext('2d'),w,h);
    return canvas;
  }
  function glow(c,x,y,size,center,edge) {
    const g=c.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,center); g.addColorStop(1,edge);
    c.fillStyle=g;
    c.fillRect(x-size,y-size,size*2,size*2);
  }
  // Receding red doorways echo the cover. The painted distance is kept out of the lyric area.
  function corridor(c,w,h) {
    const rand=randomSource(1212);
    c.fillStyle='#120b14'; c.fillRect(0,0,w,h);
    c.translate(w*.5,h*.46);
    for(let i=0;i<8;i++){
      const a=720*pow(.706,i);
      c.fillStyle='#140910'; c.beginPath(); c.roundRect(-a,-a*1.03,2*a,2.4*a,[.6*a,.6*a,0,0]); c.fill();
      const g=c.createLinearGradient(-a,0,a,0);
      for(const [p,col] of [[0,'#2c1016'],[.065,'#bd6744'],[.072,'#662327'],[.22,'#1b0c13'],
          [.49,'#551822'],[.77,'#210c16'],[.94,'#9b412f'],[.955,'#ed9566'],[1,'#461720']]) g.addColorStop(p,col);
      c.strokeStyle=g; c.lineWidth=.11*a; c.stroke();
      c.strokeStyle='#ffaf755e'; c.lineWidth=2; c.stroke();
      for(const s of [-1,1]) {
        for(let j=0;j<90;j++){
          c.fillStyle=rand()<.52?'#ff814412':'#0503132e';
          c.fillRect(s*a*(.73+.32*rand()),a*(-.38+.27*rand()),a*.022,a*rand());
        }
        glow(c,s*a*.88,-a*.31,.37*a,'#ff815392','#f4321500');
        glow(c,s*a*.87,-a*.31,.064*a,'#fff6b8eb','#ff572300');
      }
    }
    glow(c,0,0,420,'#ff985ca6','#d6141300');
    for(let i=0;i<26000;i++){
      const x=(rand()-.5)*w,y=(rand()-.5)*h;
      c.fillStyle=rand()<.5?'#ffbd850e':'#07081521';
      c.fillRect(x,y,rand()*6,rand()*9);
    }
    const fade=c.createLinearGradient(0,-520,0,300);
    for(const [p,col] of [[0,'#090815e8'],[.41,'#0e06122e'],[.62,'#11081727'],[.92,'#100913fc'],[1,'#100913']]) fade.addColorStop(p,col);
    c.fillStyle=fade; c.fillRect(-w,-h,2*w,2*h);
  }

  // Painted sprays, gold fine lines and crazing, wrapped around the lathed porcelain.
  function glaze(c,w,h) {
    const rand=randomSource(808);
    c.fillStyle='#f6dfbd'; c.fillRect(0,0,w,h);
    for(let i=0;i<900;i++) glow(c,rand()*w,rand()*h,8+rand()*67,'#8b4b3512','#87402b00');
    for(let i=0;i<82;i++){
      c.beginPath();
      let x=rand()*w,y=rand()*h;
      c.moveTo(x,y);
      for(let j=0;j<6;j++) c.lineTo(x+=24*rand()-10,y+=rand()*26);
      c.strokeStyle='#71363142'; c.lineWidth=1.1; c.stroke();
    }
    for(const y of [59,67,86,418,438,449]) {
      c.fillStyle=y===86||y===418?'#ab752c':'#651229';
      c.fillRect(0,y,w,y===59||y===449?10:4);
    }
    function leaf(x,y,angle,l,d,col) {
      c.save(); c.translate(x,y); c.rotate(angle); c.beginPath(); c.moveTo(0,0);
      c.bezierCurveTo(-d,-.28*l,-d,-.66*l,0,-l);
      c.bezierCurveTo(d,-.66*l,d,-.28*l,0,0);
      c.fillStyle=col; c.fill(); c.restore();
    }
    for(let i=0;i<12;i++){
      c.save(); c.translate((i+.5)*w/12,247);
      for(const s of [-1,1]){
        c.save(); c.scale(s,1);
        c.strokeStyle='#894019'; c.lineWidth=4;
        c.beginPath(); c.moveTo(0,133); c.bezierCurveTo(180,46,46,-46,162,-125); c.stroke();
        for(let k=0;k<6;k++){
          const x=[37,70,94,105,110,130][k], y=105-k*39;
          leaf(x,y,k%2?1.12:-.54,58+rand()*18,12+rand()*6,k%2?'#561829':'#90323a');
        }
        c.restore();
      }
      for(let k=0;k<10;k++) leaf(0,-18,k*TAU/10,71,24,k%2?'#87152b':'#b0393a');
      for(let k=0;k<7;k++) leaf(0,-18,k*TAU/7+.2,44,18,'#5b0d23');
      c.fillStyle='#e2a04c'; c.beginPath(); c.arc(0,-18,14,0,TAU); c.fill();
      for(const y of [-125,85,109]) leaf(0,y,0,23,9,'#781629');
      c.restore();
    }
  }

  function create({THREE:T,scene,camera,own,layer}) {
    const rand=randomSource(108);
    const shade=document.createElement('div');
    shade.style.cssText='position:absolute;inset:0;z-index:1;background:linear-gradient(transparent 52%,#0e071398 64%,#0e0713db 80%)';
    layer.append(shade);
    own(()=>shade.remove());
    const group=(parent,x=0,y=0,z=0)=>{
      const g=new T.Group(); g.position.set(x,y,z); parent.add(g); return g;
    };
    function texture(canvas) {
      const tex=new T.CanvasTexture(canvas); tex.colorSpace=T.SRGBColorSpace; return tex;
    }
    function mesh(parent,geo,mat,x=0,y=0,z=0) {
      const m=new T.Mesh(geo,mat); m.position.set(x,y,z); parent.add(m); return m;
    }
    const background=texture(sheet(1792,1152,corridor));
    scene.background=own(background);
    const studio=new T.CubeTexture(Array.from({length:6},(_,i)=>sheet(128,128,c=>{
      c.fillStyle=['#482520','#46222a','#e4ab7f','#200e1a','#86241d','#391d28'][i];
      c.fillRect(0,0,128,128);
      c.fillStyle='#ffefc6'; c.fillRect(17+i*4,5,9,92); c.fillRect(34+i*4,5,3,92);
      c.fillStyle='#ffb878'; c.fillRect(84,0,28,44); c.fillRect(0,113,128,4);
    })));
    studio.colorSpace=T.SRGBColorSpace; studio.needsUpdate=true;
    function lacquer(color,reflectivity,options={}) {
      return new T.MeshPhongMaterial({color,specular:0xffe6c6,shininess:62,envMap:studio,
        combine:T.MixOperation,reflectivity,...options});
    }
    const gold=lacquer(0xb6752d,.44);
    const enamel=new T.MeshPhongMaterial({color:0x390e21,specular:0x643749,shininess:28});
    const porcelain=lacquer(0xffefd7,.12,{map:texture(sheet(2048,512,glaze))});
    const black=new T.MeshPhongMaterial({color:0x0e0611,specular:0x231122});
    const ruby=lacquer(0x91001e,.13,{flatShading:true,shininess:25,emissive:0x620011});
    const shine=new T.MeshBasicMaterial({color:0xffac55});
    const sphere=new T.SphereGeometry(1,24,16);
    function bead(p,mat,x,y,z,a,b=a,d=a) {
      const m=mesh(p,sphere,mat,x,y,z); m.scale.set(a,b,d); return m;
    }
    function lathe(p,mat,profile) {
      const g=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),112);
      const uv=g.attributes.uv, y0=profile[0][1], range=profile.at(-1)[1]-y0;
      if(range) for(let j=0;j<uv.count;j++) uv.setY(j,(g.attributes.position.getY(j)-y0)/range);
      return mesh(p,g,mat);
    }
    function ring(p,mat,y,r,tube) {
      const m=mesh(p,new T.TorusGeometry(r,tube,8,112),mat,0,y); m.rotation.x=Math.PI/2; return m;
    }
    function disk(p,mat,y,r,h) {
      return mesh(p,new T.CylinderGeometry(r,r,h,112),mat,0,y);
    }
    // A velvet plinth. The contact patch stays attached when the camera travels.
    const plinth=group(scene);
    disk(plinth,new T.MeshPhongMaterial({color:0x260d19,shininess:8,specular:0x401623}),-.23,2.9,.41);
    ring(plinth,enamel,-.083,2.895,.019);
    ring(plinth,enamel,-.19,2.9,.075);
    disk(plinth,black,-1.69,2.65,2.6);
    const shadow=texture(sheet(256,256,c=>glow(c,128,128,128,'#040108ff','#04010800')));
    const patch=mesh(plinth,new T.PlaneGeometry(4.5,4.5),new T.MeshBasicMaterial({transparent:true,map:shadow,depthWrite:false}),0,-.018);
    patch.rotation.x=-Math.PI/2;
    const box=group(scene);
    disk(box,gold,.04,1.02,.105); ring(box,black,.116,1.04,.056);
    const profile=[[.96,.11],[1.08,.14],[1.19,.20],[1.27,.31],[1.33,.46],[1.355,.64],[1.35,.8],[1.31,.96],[1.27,1.03]];
    lathe(box,porcelain,profile);
    ring(box,gold,.195,1.17,.036); ring(box,gold,.99,1.299,.047);
    disk(box,gold,1.03,1.319,.072);
    disk(box,black,1.077,1.24,.04); ring(box,gold,1.092,1.25,.025);
    const pool=disk(box,new T.MeshPhongMaterial({color:0x200415,specular:0x672132}),1.102,1.195,.021);
    const wave=ring(box,shine,1.117,1,.009);
    const hinge=group(box,0,1.113,-1.30);
    const lid=group(hinge,0,0,1.30);
    disk(lid,gold,.038,1.335,.076);
    ring(lid,gold,.099,1.317,.036);
    lathe(lid,porcelain,[[1.31,.095],[1.325,.15],[1.28,.222],[1.16,.291],[.94,.37],[.61,.438],[.24,.487],[0,.49]]);
    ring(lid,gold,.265,1.21,.021); ring(lid,gold,.436,.625,.018);
    bead(lid,gold,0,.49,0,.29,.069,.29);
    bead(lid,gold,0,.575,0,.142,.126,.142);
    bead(lid,ruby,0,.694,0,.185,.142,.185); ring(lid,gold,.65,.176,.022);
    const lock=group(lid,0,.025,1.34);
    bead(lock,gold,0,-.064,0,.157,.2,.06);
    bead(lock,ruby,0,-.063,.052,.095,.13,.048);
    for(const s of [-1,1]){
      const ear=mesh(box,new T.TorusGeometry(.23,.032,8,44),gold,s*1.363,.69,0);
      ear.scale.y=.74; ear.rotation.y=s*.34;
      bead(box,gold,s*1.325,.84,0,.083);
    }

    // The inside of the lid becomes a reliquary when the hinge opens.
    disk(lid,enamel,-.012,1.235,.028);
    for(const radius of [1.223,1.13,.77,.71]) ring(lid,gold,-.033,radius,.012);
    const rays=[];
    for(let i=0;i<80;i++){
      const a=i*TAU/80, n=i%4===0?.735:i%2?.87:.81;
      for(const [b,r] of [[a-.014,n],[a+.014,n],[a,1.095]]) rays.push(r*sin(b),-.033,r*cos(b));
    }
    const rayGeo=new T.BufferGeometry();
    rayGeo.setAttribute('position',new T.Float32BufferAttribute(rays,3));
    mesh(lid,rayGeo,new T.MeshBasicMaterial({color:0xd9a05f,side:T.DoubleSide}));
    // Hairline fractures follow the curved wall. Each branch has its own onset.
    const cracks=[];
    const crackMat=new T.MeshBasicMaterial({color:0x240716,side:T.DoubleSide});
    function fissure(start,angle,top,depth,dir,width,branch) {
      const strip=[], n=branch?11:21;
      let a=angle;
      for(let j=0;j<=n;j++){
        const f=j/n, y=top-depth*f;
        const k=profile.findIndex(p=>p[1]>=y);
        const [r0,y0]=profile[k-1], [r1,y1]=profile[k];
        const radius=r0+(r1-r0)*(y-y0)/(y1-y0)+.005;
        a+=dir/n+(rand()-.5)*.064;
        for(const s of [-1,1]){
          const b=a+s*width*(1.07-f);
          strip.push(radius*sin(b),y,radius*cos(b));
        }
        if(!branch && (j===6 || j===12)) fissure(start+.28*f,a,y,depth*.29,-dir*1.35,width*.53,true);
      }
      const g=new T.BufferGeometry(), indices=[];
      for(let j=0;j<n*2;j+=2) indices.push(j,j+1,j+2,j+2,j+1,j+3);
      g.setAttribute('position',new T.Float32BufferAttribute(strip,3)); g.setIndex(indices);
      mesh(box,g,crackMat);
      cracks.push({g,start,n});
    }
    for(const [i,t] of [5.8,8.86,15.29,15.8,19.83,23.44,25.31,28.61,31.56,35.55,65.5].entries()) {
      fissure(t,[-.39,.53,-.89,.91,1.6,.18,-.21,-1.34,.73,-.68,.37][i],.995,
        .58+rand()*.19,(i%2?.16:-.16),.014+.011*rand(),false);
    }

    // Cut a convex pavilion and a smaller table into the two lobes of the ruby.
    const stone=group(box);
    const vertices=[], facets=[], sides=36;
    for(const [f,z] of [[.01,-.33],[1,-.035],[1,.035],[.71,.222],[.4,.285]]){
      for(let j=0;j<sides;j++){
        const a=TAU*j/sides;
        vertices.push(f*.62*pow(sin(a),3),f*.039*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2),z);
        const p=vertices.length/3-1, q=j===sides-1?p-j:p+1;
        if(p>=sides) facets.push(p-sides,p,q,q,q-sides,p-sides);
      }
    }
    const center=vertices.length/3;
    vertices.push(0,.01,.337);
    for(let j=0;j<sides;j++) facets.push(center,4*sides+(j+1)%sides,4*sides+j);
    const cut=new T.BufferGeometry();
    cut.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    cut.setIndex(facets); cut.computeVertexNormals();
    ruby.side=T.DoubleSide;
    mesh(stone,cut,ruby);
    const outline=[];
    for(let j=0;j<sides;j++) outline.push(new T.Vector3().fromArray(vertices,(2*sides+j)*3));
    mesh(stone,new T.TubeGeometry(new T.CatmullRomCurve3(outline,true),100,.012,5,true),gold);
    // Warm halo behind the ruby and glint on the near facet.
    const aura=texture(sheet(128,128,c=>glow(c,64,64,64,'#ffd3a6ee','#ff430000')));
    const mist=new T.Sprite(new T.SpriteMaterial({map:aura,transparent:true,opacity:.35,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}));
    mist.scale.set(3.9,3.9,1); box.add(mist);
    const glint=new T.Sprite(new T.SpriteMaterial({map:aura,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    stone.add(glint); glint.position.set(-.31,.31,.215);
    // Small droplets are thrown off only as the jewel breaks through the surface.
    const drops=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),gold,44);
    drops.frustumCulled=false; box.add(drops);
    const spray=Array.from({length:drops.count},()=>[rand()*TAU,.4+rand()*.7,.42+rand(),.015+rand()*.024]);
    const dummy=new T.Object3D();
    const dustGeo=new T.BufferGeometry(), motes=[];
    for(let i=0;i<172;i++) motes.push(14*rand()-7,7*rand(),6*rand()-4);
    dustGeo.setAttribute('position',new T.Float32BufferAttribute(motes,3));
    const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xffc887,transparent:true,opacity:.51,size:.057,map:aura,depthWrite:false}));
    scene.add(dust);
    scene.add(new T.HemisphereLight(0xffdfd1,0x52253e,1.08));
    const key=new T.DirectionalLight(0xffead5,2.1);
    const edge=new T.DirectionalLight(0xff8c5a,3.0); edge.position.set(3,3,-4);
    const lamp=new T.PointLight(0xff320d,1,6,1.6);
    scene.add(key,edge,lamp);
    camera.fov=30;
    return ({time,aspect,cssWidth:w,cssHeight:h})=>{
      const t=min(time,88.465), s=score(t);
      const r=(a,b)=>ramp(t,a,b);
      const {light,decay,pulse,swallow,release}=s;
      hinge.rotation.x=-s.tilt; hinge.position.x=s.slide;
      hinge.rotation.z=s.slide*.39;
      for(const {g,start,n} of cracks) g.setDrawRange(0,6*Math.floor(n*r(start,start+.31)));
      crackMat.color.setRGB(.026+light*.31,.002+light*.014,.008);
      ruby.emissiveIntensity=.20+.38*light+.43*pulse;
      enamel.color.setRGB(.048-.035*decay,.004,.014);
      const shrink=1-.31*swallow+.105*pulse-.11*r(65.5,67.1);
      stone.scale.setScalar(shrink*release);
      stone.visible=release>.008;
      const drift=r(68.9,69.92)-r(69.92,71.25);
      stone.position.set(.26*s.sway+.91*drift,1.12+s.lift,.048+.13*sin(t*.71)+.26*drift);
      stone.rotation.set(.16+.13*sin(t*1.5),.44*sin(t*.88)+.75*s.sway,.29*s.sway-.09*cos(t*1.41));
      mist.position.set(0,1.19+s.lift*.62,-.54);
      mist.material.opacity=(.042+.14*light)*s.open;
      glint.material.opacity=.3+.68*pulse; glint.scale.setScalar(.24+.27*pulse);
      lamp.position.set(.15,1.24+.17*release,.74);
      lamp.intensity=(1.03+light*2.7)*(.34+s.open)+pulse*.8;
      key.position.set(-3+2.7*sin(t*.21),4.6,4.7);
      key.intensity=(1.18+1.06*s.hush+.24*s.pluck)*(1-.45*decay);
      edge.intensity=1.37+1.26*s.hush+1.42*light;
      pool.material.shininess=48+light*48;
      const splash=max(35.98,...verses.map(v=>v[1]).filter(x=>x<=t));
      const age=t-splash;
      wave.visible=age>=0 && age<.91 && release>0;
      wave.scale.setScalar(.21+.98*clamp(age/.91));
      shine.color.setRGB(.85,.45,.17).multiplyScalar(1-clamp(age/.91));
      drops.visible=age>=0 && age<1.38 && release>0;
      if(drops.visible) {
        spray.forEach(([a,d,v,size],i)=>{
          const u=age/v, radius=.25+d*u;
          const y=4*u*(1-u)*v*(1-.64*decay);
          dummy.position.set(radius*cos(a),1.116+y,radius*sin(a));
          dummy.scale.setScalar(size*clamp(y*14)); dummy.scale.y*=1+Math.abs(1-2*u);
          dummy.updateMatrix(); drops.setMatrixAt(i,dummy.matrix);
        });
        drops.instanceMatrix.needsUpdate=true;
      }
      dust.rotation.y=.021*t; dust.position.y=.27*sin(.64*t);
      dust.material.opacity=(.31+light*.37)*(1-decay);
      // A low tracking shot on the crack, then a frontal reveal. Pull back on the last breath.
      const close=r(1.63,7.98)-r(9.9,12.42);
      const detail=r(17.76,23.42)-r(25.31,28.45);
      const reveal=r(32.56,36.46)-r(82,85.46);
      const refrain=r(47.33,52.95)-r(56.7,60.87);
      const lost=r(65.5,69.72)-r(71.3,75.2);
      const az=-.47+.66*r(0,11.51)-.56*r(11.5,23.42)+.72*r(25.31,32.6)
        -.47*r(32.6,38.1)+.52*refrain-.38*lost+.29*r(75.16,84.83);
      const elevation=.31+.23*close-.21*detail+.12*r(25.32,31.58)-.23*reveal
        +.28*refrain-.09*lost+.21*s.breath;
      const short=h<501 && aspect>1;
      const framing=4.96+3.26*reveal-1.04*close-1.43*detail-1.24*refrain-.97*lost+1.4*r(81.35,88.46);
      const span=max(framing*(short?1.26:1), (3.97-.42*close-.63*detail-.29*lost+.43*r(81,88))/aspect);
      const distance=span/(2*Math.tan(camera.fov*Math.PI/360));
      const target=.84+.94*reveal+.17*refrain+.11*lost+.07*close+.13*detail;
      camera.position.set(distance*sin(az)*cos(elevation),target+distance*sin(elevation),distance*cos(az)*cos(elevation));
      camera.lookAt(0,target,0);
      camera.setViewOffset(w,h,0,h*(short?.194:.151),w,h);
      const scale=max(1,aspect/1.556);
      background.repeat.set(.92*min(1,aspect/1.556),.92/scale);
      background.offset.set((1-background.repeat.x)/2+.042*az,(1-background.repeat.y)/2+.075/scale);
    };
  }


  // 2D context-loss version uses the same hinge, breath and refrain timing.
  function paint(c,w,h,t) {
    const s=score(t);
    c.fillStyle='#130b15'; c.fillRect(0,0,w,h);
    glow(c,w/2,h*.33,h*.43,'#a54531','#8f192600');
    const unit=min(w/3.95,h/(5.8+2.6*s.open));
    c.translate(w*.5,h*.36+unit*(.6+.86*s.open)); c.scale(unit,unit);
    function oval(y,rx,ry,col,line) {
      c.beginPath(); c.ellipse(0,y,rx,ry,0,0,TAU); c.fillStyle=col; c.fill();
      if(line){c.lineWidth=.035;c.strokeStyle=line;c.stroke();}
    }
    const gold='#efb766',dark='#33101b';
    const china=c.createLinearGradient(-1.32,0,1.32,0);
    for(const [x,col] of [[0,'#924339'],[.27,'#ffe9bd'],[.75,'#daa279'],[1,'#6f2522']]) china.addColorStop(x,col);
    oval(0,1.67,.33,'#0e0713');
    oval(-.13,1.09,.29,dark,gold); oval(-.67,1.34,.72,china,gold);
    for(let i=-5;i<=5;i++) {
      c.save(); c.translate(1.265*sin(i*.27),-.48-.23*(1-cos(i*.27))); c.rotate(.28*i);
      oval(0,.068,.115,'#8e1733'); c.restore();
    }
    oval(-1.03,1.34,.337,'#170915',gold);
    c.save(); c.translate(s.slide,-1.09-1.24*sin(s.tilt));
    const radius=.37+.88*sin(s.tilt);
    oval(-radius,.16,.18,dark,gold);
    oval(0,1.34,radius,china,gold);
    oval(0,1.22,radius*s.open,dark,gold);
    c.restore();
    if(s.release>.01) {
      c.translate(s.sway*.3,-1.1-s.lift);
      const size=s.release*(1+.14*s.pulse-.5*s.swallow);
      c.scale(size,size);
      glow(c,0,0,1.17,'#ff401e','#fa004100');
      c.beginPath(); c.moveTo(0,.55); c.bezierCurveTo(-1.32,-.39,-.37,-.81,0,-.31);
      c.bezierCurveTo(.37,-.81,1.32,-.39,0,.55); c.fillStyle='#ce0d31'; c.fill();
      c.strokeStyle=gold;c.lineWidth=.025;c.stroke();
    }
  }
  GiftScenes.register('t08',{lyricOffset:false,shade:false,stillTime:39.5,create,paint});
})();
