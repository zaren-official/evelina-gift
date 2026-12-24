(() => {
  'use strict';
  const PI = Math.PI, TAU = 2*PI, beat = .48;
  const {sin, cos, exp, max, min, abs} = Math;
  const clamp = x => max(0, min(1,x));
  function ramp(t,a,b) {
    const x = clamp((t-a)/(b-a));
    return x*x*(3-2*x);
  }
  function hit(t,at,decay=.18) {
    const d = t-at;
    return d < 0 ? 0 : (1-exp(-80*d))*exp(-d/decay);
  }
  // The spring is a response to a cue, never integrated from the previous frame.
  function release(t,at,duration) {
    const d = max(0,(t-at)/duration);
    return 1-exp(-6*d)*cos(10*d);
  }
  // The last syllable of the verse line stops even the camera and the airborne dust.
  function filmTime(time) {
    if (time<=37.5) return time;
    if (time<38.07) return 37.5;
    return min(time,99.84)-.57*(1-ramp(time,38.07,38.24));
  }
  const cuts = [68.88,69.36,70.32,70.56,70.80,71.72,72.24,73.24,73.48,73.72,
    74.16,74.4,74.64,75.12,75.6,76.08,77.04,77.28,77.52,78,78.24,78.48,
    78.96,79.44,79.92,80.88,81.12,81.36,81.84,82.08,82.32,82.8,83.04,83.28];
  function score(t) {
    const chorus = t>=84.48 ? 84.48 : t>=53.76 ? 53.76 : 7.68;
    const c = t-chorus;
    const s = (a,b) => ramp(t,a,b);
    const gate = (a,b,c,d) => s(a,b)-s(c,d);
    const accents = times => times.reduce((v,a)=>v+hit(t,a),0);
    const clicks = accents([0,.36,.72,1.2,1.44,1.68,1.92,2.28,2.64,3.12,3.6,
      3.84,4.2,4.56,5.04,5.28,5.52,5.76,6.71,7.19]);
    const kick = hit(t%beat,0,.135)*(1-gate(37.25,37.48,38.21,38.36))*s(7.59,7.68)*(1-gate(53.22,53.7,69.06,69.12));
    const triple = hit(c,6.2)+hit(c,6.68)+hit(c,7.16);
    const warning = accents([38.26,39.81,40.18,40.66]);
    const skip = cuts.reduce((v,a)=>v+ramp(t,a,a+.12),0);
    const bridge = gate(68.62,69.18,83.84,84.48);
    const stutter = accents(cuts);
    const drop = ramp(c,8.35,11.2)-ramp(c,11.28,13.3);
    const flutter = (ramp(c,1.8,2.16)-ramp(c,3.44,3.77))*sin(36*c);
    const freeze = gate(37.25,37.48,38.21,38.36);
    const breath = (1-freeze)*(sin(t*2.35)*.072+.095*kick);
    const end = s(98.72,99.79);
    const horn = clamp(drop+gate(45.44,48,52.8,54.1)+gate(61.5,64,69.1,70)+gate(91.9,94,97.7,99));
    const blink = max(...[.72,3.6,6.71,11.41,19.1,26.59,30.39,34.24,38.19,
      41.66,49.51,53.67,61.29,65.19,68.79,76.95,84.33,92.03,95.91].map(a=>gate(a-.12,a,a+.025,a+.18)));
    const lid = max(.018, (1-blink*.97)*(1-.98*s(99.25,99.68))*(.62+.38*s(.08,1.9)));
    const gaze = (1-freeze)*(.22*sin(t*1.6)+.52*(ramp(c,13.8,14.22)-ramp(c,14.76,15.28))
      +.53*sin(skip*PI/2)*bridge+.25*warning);
    const open = release(t,7.68,1.35)-s(22.8,25.9)+.45*gate(26.56,27.2,28.96,30.33)
      +.79*gate(30.47,31.61,35.81,37.4)+.94*gate(38.26,39.19,42.19,45.55)
      +release(t,49.55,2.2)-s(65.24,68.77)+.62*bridge+release(t,84.48,1.1)-s(97.78,99.73);
    const wing = clamp(.15+.083*clicks+.73*open+.2*triple+.28*warning+.085*flutter+.3*s(84.48,84.88)-end);
    return {kick,clicks,triple,warning,skip,bridge,stutter,drop,flutter,freeze,breath,end,
      horn,lid,gaze,open,wing,c,flight:s(15.36,19.17),back:gate(49.5,53.75,83.66,84.48)};
  }

  function create({THREE:T,scene,camera,layer}) {
    const {batchScenery,softLight} = GiftSceneTools;
    const vec = (x,y,z)=>new T.Vector3(x,y,z);
    function put(parent,obj,x=0,y=0,z=0) {
      parent.add(obj); obj.position.set(x,y,z); return obj;
    }
    const group = (parent,...p)=>put(parent,new T.Group(),...p);
    const mesh = (parent,geo,mat,...p)=>put(parent,new T.Mesh(geo,mat),...p);
    const solid = color => new T.MeshBasicMaterial({color});
    const polished = (color,specular=0xffdb9c,shininess=38) =>
      new T.MeshPhongMaterial({color,specular,shininess,side:T.DoubleSide});
    const gold = polished(0xc38336), brass = polished(0x714029), ruby = polished(0x9a062a,0xff7970),
      ivory = polished(0xffefd7,0xffffff), night = polished(0x190f21,0x966583),
      flame = solid(0xffdaa1), white = solid(0xfff6dc);
    const boxGeo = new T.BoxGeometry(), ballGeo = new T.SphereGeometry(1,16,10);
    const ringGeo = new Map();
    function box(p,m,x,y,z,w,h,d) {
      const o=mesh(p,boxGeo,m,x,y,z);o.scale.set(w,h,d);return o;
    }
    function ball(p,m,x,y,z,r) {
      const o=mesh(p,ballGeo,m,x,y,z);o.scale.setScalar(r);return o;
    }
    function ring(p,m,r,tube,x=0,y=0,z=0) {
      const key=r+'/'+tube;
      if(!ringGeo.has(key)) ringGeo.set(key,new T.TorusGeometry(r,tube,8,96));
      return mesh(p,ringGeo.get(key),m,x,y,z);
    }
    function cable(p,m,r,...points) {
      const path = new T.CatmullRomCurve3(points.map(a=>vec(...a)));
      return mesh(p,new T.TubeGeometry(path,42,r,6,false),m);
    }
    function canvasTexture(size,paint) {
      const c=document.createElement('canvas'); c.width=c.height=size;
      paint(c.getContext('2d'),size);
      const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
      return tex;
    }
    scene.background=new T.Color(0x0b0512);
    scene.fog=new T.FogExp2(0x180b20,.042);
    scene.add(new T.HemisphereLight(0xffede1,0x713155,1.15));
    const key=put(scene,new T.DirectionalLight(0xffe6c6,2.05),4,6,5);
    put(scene,new T.DirectionalLight(0xbfbaff,1.6),-4,2,-2);
    const foot=put(scene,new T.PointLight(0xff1741,18,9),0,-2,1.7);
    const bounce=put(scene,new T.PointLight(0xffc478,16,10),-2,2,2);
    // Specular stripes, the footlights and canopy reflected in a smoked mirror.
    const environment=canvasTexture(512,(ctx,n)=>{
      const g=ctx.createLinearGradient(0,0,0,n);
      ['#0f0617','#642038','#ed6173','#210921','#090819','#614974','#fff0ba','#120e23','#250c21']
        .forEach((col,i)=>g.addColorStop([0,.24,.31,.35,.48,.61,.66,.68,1][i],col));
      ctx.fillStyle=g;ctx.fillRect(0,0,n,n);
      for(let i=0;i<64;i++){
        const x=i*8; ctx.fillStyle=i%8 ? '#0706234d':'#fff4cf77';
        ctx.fillRect(x,0,i%8?4:1,n);
        ctx.fillStyle='#ffdea7';ctx.fillRect(x,212+16*sin(i*PI/8),2.6,6);
        ctx.fillStyle=i%8===0?'#ffe9b8':'#dd849b';
        ctx.fillRect(x,271+19*cos(i*PI/8),3.1,4.5);
        if(i%8===0) {
          ctx.strokeStyle='#ffcb9c99';ctx.lineWidth=1.5;
          ctx.beginPath();ctx.arc(x,273,38,0,TAU);ctx.stroke();
        }
      }
    });
    environment.mapping=T.EquirectangularReflectionMapping;
    const mirror=new T.MeshBasicMaterial({color:0xffe6ff,envMap:environment,reflectivity:1});
    const shade=document.createElement('div');
    shade.style.cssText='position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,transparent 46%,#0b041442 56%,#0b0414a6 66%,#0b041454 84%)';
    layer.append(shade);
    const velvet = polished(0x6a0320,0x890f23,9);
    const auditorium = group(scene);
    function theatre(distance) {
      const hall=group(auditorium,0,0,-distance);
      for(const side of [-1,1]) {
        // Pleats curve out towards the lower hem and recede at the tiebacks.
        const cloth=new T.PlaneGeometry(1,1,160,20);
        const pos=cloth.attributes.position;
        for(let i=0;i<pos.count;i++) {
          const u=pos.getX(i)+.5, y=pos.getY(i)*17;
          const fold=cos(u*89+.16*y);
          pos.setXYZ(i,side*(3.52+u*9-.17*abs(y+.7)-.32*max(0,y-1)),y,
            .31*fold-.078*cos(u*178+.32*y)-.7+u*1.8);
        }
        cloth.computeVertexNormals();mesh(hall,cloth,velvet);
        for(let i=0;i<3;i++) {
          const x=side*(3.06+i*.25);
          box(hall,i===1?flame:brass,x,0,-1.7,.062,16,.12);
          for(let j=0;j<21;j++) ball(hall,flame,x,-2.62+j*.33,-1.59,.044);
        }
        for(let i=0;i<3;i++){
          const y=3.14+i*.21;
          cable(hall,i===1?flame:gold,.024,[0,y+.87,-1.6],[side*1.6,y-.24,-1.3],[side*3.86,y+1,-1.03]);
        }
        softLight(T,hall,0xff1839,side*3.2,.3,-1.11,4.7,9,.42);
      }
      for(const r of [2.67,2.77,3.08,3.14])ring(hall,r===2.77?flame:gold,r,r===3.08?.055:.018,0,0,-2.3);
      for(let j=0;j<84;j++) {
        const a=j*TAU/84;
        ball(hall,j%3?flame:white,2.914*cos(a),2.914*sin(a),-2.27,j%3?.04:.066);
      }
      for(let i=0;i<4;i++){
        const z=1.6-i*.48;
        box(hall,night,0,-2.84,z,13,.4,.48);
        box(hall,brass,0,-2.636,z+.2,13,.013,.028);
      }
      batchScenery(T,hall);
      return hall;
    }
    const frontHall=theatre(0);
    theatre(9.6);
    box(scene,night,0,-2.95,-6,38,.44,40);
    softLight(T,scene,0xce264c,0,.6,-13.6,16,17,.67);
    const tunnel=group(scene);
    for(let i=0;i<6;i++)ring(tunnel,i%2?gold:brass,2.68,.028,0,0,-3.3-i*1.05);
    const rig=group(scene);
    const aura=softLight(T,rig,0xff3458,0,.1,-1.84,7.8,7.8,.72);
    const pool=softLight(T,rig,0xff103a,0,-2.61,0,5.6,4,.65,true);

    // Eight panels. The two leaves on each end split down the centre.
    const cube=group(rig), panels=[];
    function panel(x,y,z,ry,rx,w) {
      const panel=group(cube,x,y,z);
      box(panel,mirror,0,0,0,w,2,.054);
      for(const side of [-1,1]){
        box(panel,gold,side*(w/2-.022),0,0,.045,2,.098);
        box(panel,gold,0,side*.977,0,w,.045,.098);
        box(panel,flame,side*(w/2-.067),0,.032,.009,1.86,.014);
        box(panel,flame,0,side*.93,.032,w-.13,.011,.014);
        for(const sy of [-1,1]) box(panel,flame,side*(w/2-.128),.861*sy,.056,.079,.079,.036).rotation.z=PI/4;
      }
      batchScenery(T,panel);
      panels.push({panel,x,y,z,ry,rx});
    }
    for(const i of [-1,1]){
      for(const j of [-1,1]) panel(i*.5,0,j,0,0,1);
      panel(i,0,0,i*PI/2,0,2);
      panel(0,i,0,0,-i*PI/2,2);
    }
    const secondCube=cube.clone();
    rig.add(secondCube);
    const inner=group(rig);
    const dial=group(inner);
    for(const r of [1.32,1.37,1.58]) ring(dial,r===1.37?flame:gold,r,.017);
    for(let i=0;i<64;i++) {
      const a=i*TAU/64;
      box(dial,i%4?gold:flame,1.47*cos(a),1.47*sin(a),0,i%4?.062:.17,.022,.021).rotation.z=a;
    }
    batchScenery(T,dial);
    const cogSet=[];
    function cog(parent,x,y,z,r,count) {
      const wheel=group(parent,x,y,z);
      wheel.scale.setScalar(r);
      ring(wheel,brass,.86,.102); ring(wheel,gold,.82,.018,0,0,.1);
      ring(wheel,gold,.3,.063); ball(wheel,ruby,0,0,.06,.15);
      for(let i=0;i<count;i++){
        const a=TAU*i/count;
        box(wheel,gold,.96*cos(a),.96*sin(a),0,.22,2.9/count,.146).rotation.z=a;
        if(i%4===0) box(wheel,brass,.54*cos(a),.54*sin(a),0,.61,.085,.102).rotation.z=a;
      }
      batchScenery(T,wheel);cogSet.push({wheel,x,r});
    }
    const works=group(inner);
    for(const side of [-1,1]) {
      cog(works,side*1.37,.11,.06,.78,24);
      cog(works,side*.83,.99,-.01,.36,12);
      for(let i=0;i<2;i++)box(works,i?gold:brass,side*(1.37+i*.67),2.5,-.05,.018,5,.018);
      ball(works,gold,side*2.04,-.11,-.05,.105);
    }
    batchScenery(T,works);
    const irisMap=canvasTexture(512,(g,n)=>{
      const r=n/2;g.translate(r,r);
      const grad=g.createRadialGradient(0,0,0,0,0,r);
      ['#02000a','#140518','#ffce63','#ef4520','#9e0228','#300020','#060214'].forEach(
        (col,i)=>grad.addColorStop([0,.36,.4,.52,.78,.92,1][i],col));
      g.fillStyle=grad;g.fillRect(-r,-r,n,n);
      for(let i=0;i<430;i++){
        g.rotate(2.4);g.strokeStyle=i%2?'#ffde8d88':'#1f000998';
        g.lineWidth=1.5+sin(i*3.1);g.beginPath();g.moveTo(98+24*(1+sin(i)),0);
        g.lineTo(198+43*cos(i*12.7),7*sin(i));g.stroke();
      }
      g.fillStyle='#080211';g.beginPath();g.ellipse(0,0,45,165,0,0,TAU);g.fill();
      g.fillStyle='#fffdec';g.beginPath();g.arc(-74,-104,40,0,TAU);g.fill();
      g.beginPath();g.arc(82,91,14,0,TAU);g.fill();
      g.strokeStyle='#ffecb7';g.lineWidth=8;g.beginPath();g.arc(0,0,205,-1.34,-.32);g.stroke();
    });
    const irisMat=new T.MeshBasicMaterial({map:irisMap});
    const disc=new T.CircleGeometry(.377,72);
    const almond=new T.Shape();
    almond.moveTo(-1,0); almond.bezierCurveTo(-.36,.63,.36,.63,1,0);
    almond.bezierCurveTo(.36,-.63,-.36,-.63,-1,0);
    const socket=new T.ExtrudeGeometry(almond,{depth:.038,bevelSize:.038,bevelThickness:.044,bevelSegments:3});
    function eye(p) {
      const pupil=group(p);
      mesh(pupil,socket,gold).scale.set(1.09,1.15,1);
      mesh(pupil,socket,night,0,0,.046).scale.set(1.045,1.075,1);
      mesh(pupil,socket,white,0,0,.088).scale.set(.955,.93,1);
      const lens=mesh(pupil,disc,irisMat,0,0,.18);
      return {pupil,lens};
    }
    const idol=group(rig), main=eye(idol);
    const crown=group(idol,0,.89,0);
    ring(crown,flame,.59,.041);ring(crown,gold,.67,.015);
    crown.rotation.x=1.28;
    const feathers=[],horns=[],choir=[];
    // A row of overlapping, bevelled pinions with a gold rachis.
    const plume=new T.Shape();
    plume.moveTo(0,0);plume.bezierCurveTo(.17,.21,.6,.16,1,.41);
    plume.bezierCurveTo(.91,.18,.61,-.19,0,0);
    const quill=new T.ExtrudeGeometry(plume,{depth:.026,bevelSize:.014,bevelThickness:.025,bevelSegments:3});
    const hornPath=new T.CatmullRomCurve3([vec(0,0,0),vec(.177,.19,.015),vec(.29,.43,0),vec(.252,.72,-.12)]);
    const hornGeo=new T.TubeGeometry(hornPath,24,.175,12,false);
    const hp=hornGeo.attributes.position;
    for(let i=0;i<hp.count;i++){
      const u=hornGeo.attributes.uv.getX(i),v=hornPath.getPointAt(u);
      const q=vec().fromBufferAttribute(hp,i).sub(v).multiplyScalar((1-u)**.9).add(v);
      hp.setXYZ(i,q.x,q.y,q.z);
    }
    hornGeo.computeVertexNormals();
    for(const side of [-1,1]){
      const fan=group(idol,side*.73,.024,-.1);fan.scale.x=side;
      for(let i=0;i<7;i++) {
        const f=group(fan,0,0,.012*i);
        const length=1.56-i*.113;
        mesh(f,quill,i%2?ivory:white).scale.x=length;
        cable(f,gold,.011,[0,0,.055],[.45*length,.088,.055],[.9*length,.31,.055]);
        feathers.push({f,i});
      }
      const horn=mesh(idol,hornGeo,ruby,.61*side,.235,-.032);
      horns.push({horn,side});
      for(let i=0;i<3;i++) {
        const socket=group(rig);
        const iris=eye(socket);
        ring(socket,gold,1.18,.026,0,0,-.045);
        choir.push({socket,...iris,side,i});
      }
    }
    const glow=softLight(T,idol,0xff8840,0,0,-.16,3,2,.47);
    const sparks=new Float32Array(420*3);
    for(let i=0;i<sparks.length;i++) sparks[i]=sin(i*72.17+1.23)*4134.8%1;
    const dustGeo=new T.BufferGeometry();
    dustGeo.setAttribute('position',new T.BufferAttribute(sparks,3));
    const clock={value:0},gust={value:0};
    const dust=put(rig,new T.Points(dustGeo,new T.ShaderMaterial({
      uniforms:{clock,gust},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        uniform float clock,gust; varying float lum;
        void main(){
          vec3 p=position*vec3(7.,4.,4.);
          p.y=mod(p.y+clock*(.12+.05*position.x)+4.,8.)-4.;
          p.x+=.32*sin(clock*.63+p.z)+gust*position.x;
          vec4 v=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*v;
          gl_PointSize=clamp(23./max(1.,-v.z),1.,7.);
          lum=(.58+.42*sin(clock*1.7+p.x*4.))*smoothstep(-2.,-.3,p.y);
        }`,
      fragmentShader:`
        varying float lum;
        void main(){
          vec2 uv=abs(gl_PointCoord-.5);
          gl_FragColor=vec4(1.,.73,.42,lum*max(0.,1.-2.*(uv.x+uv.y)));
        }`
    })));
    dust.frustumCulled=false;
    // The camera and travelling rig share the same vanishing point between halls.
    return ({time,aspect,cssWidth:w,cssHeight:h})=>{
      const t=filmTime(time);
      const {kick,clicks,triple,warning,skip,bridge,stutter,drop,flutter,freeze,breath,end,
        horn,lid,gaze,open,wing,c,flight,back}=score(t);
      const s=(a,b)=>ramp(t,a,b);
      const gate=(a,b,c,d)=>s(a,b)-s(c,d);
      const start=s(0,7.36), phase=t*(1-freeze)+37.5*freeze;
      const transit=s(14.98,18.55);
      const closeUp=gate(23.05,24.5,26.49,26.94)+gate(35.9,37.39,38.2,38.88);
      const spark=kick*.38+clicks*.32+triple*.58+warning*.62+stutter*.34;
      const wind=gate(7.14,7.65,7.68,8.05)+gate(83.76,84.43,84.48,84.8);
      const z=-9.6*transit;
      rig.position.z=z;
      const pass=s(17.25,19.1);
      frontHall.scale.set(1+pass*4,1+pass*4,1);
      frontHall.visible=pass<1;
      tunnel.scale.set(1+pass*2.7,1+pass*2.7,1);
      tunnel.visible=pass<1;
      cube.position.set(0,breath-.43*drop,9.6*transit-.67*clamp(open)-.23*back);
      cube.visible=flight<1;
      secondCube.visible=transit>0;
      cube.rotation.set(.16*sin(phase*.91)*(1-open)+.056*flutter,
        (.64-.48*start+.19*sin(phase*1.34)+.18*clicks)*(1-open)
          +.25*open*sin(phase*.71)+PI*gate(49.55,53.71,80.8,84.44)
          +.23*stutter,.05*cos(phase)+.32*triple-.08*warning);
      const span=.94-.14*wind+.032*clicks+.07*warning;
      cube.scale.setScalar(span);
      for(const {panel,x,y,z:side,ry,rx} of panels) {
        const door=abs(x)===.5;
        const split=open*(1-.23*back)+.1*triple+.11*flutter+.12*stutter;
        panel.position.set(x*(1+(door?4.7:1.55)*split),y*(1+1.63*split),
          side*(1-.76*split));
        panel.rotation.set(rx-y*split*.81,ry+x*split*(door?1.85:-.88),x*split*.29);
      }
      if(secondCube.visible) {
        secondCube.position.copy(cube.position);
        secondCube.position.z-=9.6;
        secondCube.rotation.copy(cube.rotation);
        secondCube.scale.copy(cube.scale);
        panels.forEach(({panel},i)=>{
          secondCube.children[i].position.copy(panel.position);
          secondCube.children[i].rotation.copy(panel.rotation);
        });
      }
      inner.position.set(0,breath,1.28-.95*clamp(open));
      dial.rotation.z=.21*phase+.21*triple-.19*skip;
      dial.scale.setScalar(.91+.14*open+.1*triple+.065*warning);
      works.scale.setScalar(.01+back*1.04+.56*gate(37.97,39.13,42.23,45.21));
      works.visible=works.scale.x>.02;
      works.position.z=back*.38;
      for(const {wheel,x,r} of cogSet) {
        wheel.rotation.z=Math.sign(x)*(r>.5?1:-1)*(.46*phase+.52*triple-.52*skip+.19*warning)/r;
      }
      const reach=gate(30.42,32,34.3,36.3);
      const echo=hit(t,26.64)-hit(t,26.88)+hit(t,30.47)-hit(t,30.71)
        +hit(t,34.31)-hit(t,34.55);
      idol.position.set(.033*flutter+.32*echo,breath-.46*drop+.145*triple+.1*warning,
        1.73-.88*clamp(open)+.46*reach);
      idol.rotation.set(.04*sin(phase*1.2),.12*sin(phase*.92)+.14*gaze+.45*echo,-.06*sin(phase*.8)+.068*flutter+.08*stutter);
      idol.scale.setScalar(.84+.18*wing+.04*kick-.14*wind-.16*bridge-.2*end);
      main.pupil.scale.y=lid;
      main.pupil.scale.x=1-s(99.59,99.81);
      main.pupil.visible=t<99.81;
      main.lens.position.x=.364*gaze;
      main.lens.scale.setScalar(.94+.05*kick+.09*warning+.064*triple);
      crown.position.y=.79+.23*wing+.1*spark+.063*sin(phase*3.3)+.17*horn;
      crown.rotation.z=phase*.62;
      main.lens.rotation.z=.84*PI/2-.16*skip;
      crown.rotation.y=.23*sin(phase*1.3)+horn*1.24;
      crown.scale.setScalar((1-.97*horn+.085*triple)*(1-end));
      for(const {horn:spike,side} of horns) {
        spike.scale.set(side*(.24+.84*horn)*(1-end),(.24+.89*horn)*(1-end),1);
        spike.rotation.z=-side*(.42-.4*horn);
      }
      for(const {f,i} of feathers) {
        const spread=wing*(1-.83*back)+.045*sin(phase*3-i*.36)+.046*flutter;
        f.rotation.z=-1.42+spread*1.79-i*(.051+.143*spread)+.085*kick;
        f.rotation.y=(1-spread)*1.12-.13;
        f.scale.setScalar((.46+.56*spread)*(1-.68*back)*(1-end));
      }
      const crowd=max(bridge, .58*gate(19.2,21.5,23,26),.65*gate(65.24,67.59,68.72,69.4),
        .86*gate(95.95,97.72,98.71,99.52));
      for(const {socket,pupil,lens,side,i} of choir) {
        const a=(i-1)*.84+bridge*(.19*sin(skip*.86)-.15);
        const r=1.76+.15*cos(phase*2+i)+.18*stutter;
        socket.position.set(side*r*cos(a),r*sin(a)+.21,1.46+.33*sin(phase+i));
        socket.scale.setScalar(.39*clamp(crowd*1.6-.26*i));
        socket.visible=socket.scale.x>.005;
        socket.rotation.z=side*a*.46;
        pupil.scale.y=.2+.8*abs(cos(skip*.68+i*1.02+side*.31));
        lens.position.x=.26*sin(skip*PI/2+i*.74)-side*.068;
      }
      clock.value=phase;gust.value=.5*drop+open*.39;
      foot.position.z=z+1.7;bounce.position.z=z+2.6;
      foot.intensity=10+23*horn+spark*8+9*back;
      bounce.intensity=13+spark*9+3*sin(phase*2);
      key.intensity=1.9-.76*horn-.8*end+.32*back;
      flame.color.setRGB(1,.63-.38*horn+.25*spark,.28-.16*horn+.26*spark);
      velvet.color.setRGB(.145+.15*horn+.051*spark-.13*back,.003+.041*back,.018+.14*back);
      aura.material.color.setRGB(1-.93*back,.034+.31*back,.09+.87*back);
      aura.material.opacity=.6+spark*.27-.25*end+.16*back;
      brass.color.setRGB(.16-.1*back,.052+.16*back,.023+.31*back);
      glow.material.opacity=.37+.22*triple+.13*warning;
      pool.material.opacity=.55+.23*kick;
      const detail=gate(9.1,11.48,14.24,15.48)+gate(22.84,25.75,28.21,30.5)
        +gate(34.15,37.4,38.38,40.31)+gate(47.43,49.5,50.09,53.74)
        +gate(57.55,60.87,61.37,63.98)+gate(73.18,75.74,77.04,79.18)
        +gate(87.27,89.88,90.13,92.24);
      const angle=(1-gate(14.98,16.9,18.99,20.15))*.29*sin(t*.4)*(1-bridge)*(.5+.5*detail)
        +.85*gate(26.56,28.66,30.27,33.96)-.94*gate(49.22,51.25,52.4,54.29)+.48*gate(55.84,57.66,59.31,61.12);
      const dist=8.86-2.02*detail-2.25*closeUp-.56*start+.85*wind+.78*end+.52*back;
      const aimZ=1.08-9.6*flight;
      camera.position.set(dist*sin(angle),.27+.54*cos(t*.46)-.76*drop,aimZ+dist*cos(angle));
      camera.lookAt(0,-.17*drop,aimZ);
      camera.fov=360/PI*Math.atan(max(.35,.312/aspect));
      camera.setViewOffset(w,h,0,h*(aspect<.8?.136:.158),w,h);
    };
  }

  function paint(g,w,h,t) {
    t=filmTime(t);
    const {open,lid,gaze,horn,breath,skip,wing,end}=score(t);
    const r=min(w*.17,h*.126);
    const bg=g.createRadialGradient(w/2,h*.35,0,w/2,h*.35,r*4.2);
    bg.addColorStop(0,'#a01239');bg.addColorStop(.64,'#3b0c24');bg.addColorStop(1,'#0e0716');
    g.fillStyle=bg;g.fillRect(0,0,w,h);
    g.translate(w/2,h*.35);g.scale(r,r);
    function oval(x,y,a,b,color,stroke=false) {
      g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.lineWidth=.024;
      if(stroke){g.strokeStyle=color;g.stroke()}else{g.fillStyle=color;g.fill()}
    }
    for(const a of [2.41,2.68]) oval(0,0,a,a,'#ae6643',true);
    for(let i=0;i<60;i++){
      const a=i*TAU/60+t*.1-skip*.1;
      oval(2.54*cos(a),2.54*sin(a),.04,.04,'#ffdea4');
    }
    g.translate(0,breath);
    for(const side of [-1,1]){
      g.save();g.scale(side,1);g.translate(open*1.35,0);g.rotate(-open*.19);
      const glass=g.createLinearGradient(0,-1,.3,1);
      ['#b98891','#190d25','#543952','#ffd2a9','#270f29'].forEach((col,i)=>glass.addColorStop(i*.25,col));
      g.fillStyle=glass;g.fillRect(.02,-1,1,2);g.strokeStyle='#e7ae76';g.strokeRect(.02,-1,1,2);
      g.restore();
      g.save();g.scale(side,1);g.translate(.74,.04);
      for(let i=0;i<6;i++) {
        g.save();g.rotate(i*.18+.83-wing*1.19);g.beginPath();g.moveTo(0,0);
        g.quadraticCurveTo(.83,-.32,1.35-i*.11,-.26);g.quadraticCurveTo(.6,.24,0,0);
        g.fillStyle=i%2?'#fce2bc':'#fff9e6';g.fill();g.restore();
      }
      g.restore();
    }
    oval(0,-.96+horn*.29,.54-.22*end,.14,'#ffd768',true);
    g.scale(1,lid);
    g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(0,-.96,1,0);g.quadraticCurveTo(0,.96,-1,0);
    g.fillStyle='#ffefd5';g.fill();g.strokeStyle='#331120';g.lineWidth=.07;g.stroke();
    oval(gaze*.34,0,.39,.39,'#ad1325');oval(gaze*.34,0,.16,.34,'#130d1c');
    oval(gaze*.34-.1,-.13,.062,.062,'white');
  }
  GiftScenes.register('t05',{lyricOffset:false,shade:false,stillTime:8.64,paint,create});
})();

