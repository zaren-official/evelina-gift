(() => {
  'use strict';
  const turn = 2 * Math.PI, step = turn / 5;
  const {sin, cos, exp, min, max} = Math;
  const clamp = x => max(0, min(1, x));
  const mix = (a,b,f) => a+(b-a)*f;
  function ease(t,a,b) {
    const x = clamp((t-a)/(b-a));
    return x*x*(3-2*x);
  }
  const span = (t,a,b,c,d) => ease(t,a,b)*(1-ease(t,c,d));
  const hit = (t,start,decay=.33) => t<start ? 0 : exp((start-t)/decay);
  const end = 119.576;
  const pulls = [[7.21,7.72,8.24,8.76,9.28],[75.94,76.45,76.97,77.49,78.03]];
  const bass = [[4.12,33.12],[35.64,42.92],[43.92,51.2],[52.2,56.08],
                [56.32,59.6],[60.44,68.24],[68.72,83.24],[85.24,101.84]];
  const accents = [4.1,5.16,7.21,9.28,11.35,13.41,15.48,17.55,19.62,21.69,23.75,
    25.82,27.89,29.96,32.02,36.67,38.74,40.81,43.91,44.94,47.01,49.08,51.14,52.18,
    53.12,54.61,57.35,59.42,61.48,63.55,65.62,67.69,68.72,70.25,71.82,72.84,74.87,
    75.94,76.97,79.06,81.14,83.19,85.24,86.29,88.36,90.42,92.49,94.56,96.63,98.69,100.76];
  const echoes = [105.94,108,110.07,112.14,114.21,116.27,117.31];
  const pulses = (t,list,tau) => list.reduce((v,s)=>max(v,hit(t,s,tau)),0);

  // The keyframes direct the lens independently of the mechanics of the pendant.
  // time, projected radius, camera azimuth, elevation, horizontal framing
  const shots = [
    [0,.148,-.32,.08,0],[3.96,.21,-.12,-.06,0],[5.3,.17,.05,-.13,0],
    [9.58,.196,.24,.05,0],[11.35,.307,.69,.14,-.07],[13.62,.195,.43,.16,-.05],[17.55,.168,.15,.07,0],
    [21.64,.204,-.2,-.08,0],[25.82,.152,-.38,-.16,.025],[29.96,.222,-.08,.04,0],
    [33.12,.182,.13,.06,0],[35.64,.12,.29,.12,0],[42.85,.137,.61,.03,-.11],
    [46.7,.166,.34,-.13,-.04],[51.14,.206,-.25,-.04,0],[53.3,.162,-.39,.02,0],
    [57.35,.22,-.62,.16,.07],[61.25,.182,-.22,.13,0],[65.4,.15,.09,0,0],
    [69.84,.216,.35,-.1,0],[71.82,.166,.06,-.13,0],[78.24,.189,-.23,-.04,0],
    [81.14,.305,-.71,.12,.08],[82.54,.207,-.5,.1,.04],[85.24,.141,-.26,.15,0],[90.42,.178,.21,.03,0],
    [94.55,.154,.44,-.15,0],[98.69,.211,.12,-.04,0],[101.84,.186,-.08,.08,0],
    [104.61,.156,-.16,.11,0],[113,.139,-.04,.03,0],[end,.118,0,0,0]
  ];
  function frame(t,aspect) {
    t=min(t,end);
    const j=shots.findIndex(row=>row[0]>=t), a=shots[max(0,j-1)], b=shots[j];
    const f=j===0?0:ease(t,a[0],b[0]), key=i=>mix(a[i],b[i],f);
    const narrow=clamp((1.1-aspect)/.65);
    const pressure=bass.reduce((v,[s,e])=>v+span(t,s-.06,s+.1,e-.03,e+.23),0);
    const beat=pulses(t,accents,.24), echo=pulses(t,echoes,.58);
    const second=ease(t,68.72,70.25), settle=ease(t,101.84,110.07);
    const ice=span(t,59.6,61.48,65.62,70.25);
    const lock=span(t,51.14,53.39,65.22,68.72);
    const flare=pulses(t,[49.08,51.14,52.18],.49);
    const city=span(t,32.02,35.64,44.94,49.08);
    const red=span(t,17.55,18.3,30.32,33.12)+span(t,86.29,87.05,98.98,102.2);
    const heart=span(t,25.82,26.6,29.96,31)+span(t,94.56,95.3,98.69,101);
    const diary=span(t,13.66,15.48,16.9,17.84)+span(t,30.32,32.02,33,34.36)
      +span(t,82.55,83.7,85.24,86.66)+ease(t,98.98,101.84);
    const wing=span(t,3.8,4.76,11.35,14)+span(t,17.3,19.62,30.3,33.12)
      +span(t,35.64,40.81,42.9,45)+span(t,46.68,49.12,51.14,53.2)
      +span(t,67.7,70.25,82.55,83.6)+span(t,85.24,86.8,98.98,104.61);
    const radius=min(key(1)*(1-.29*narrow),aspect*.45);
    return {t,pressure,beat,echo,second,settle,ice,lock,flare,city,red,heart,diary,wing,
      radius,az:key(2),el:key(3),x:key(4)*(1-narrow),y:.342+.018*narrow-.052*ease(radius,.225,.3),
      opening:.012+.028*ease(t,4.12,9.57)+.036*red+.083*heart+.09*flare
        +.038*second+.018*beat-.023*settle,
      swing:(.08*sin(t*1.52)+.042*sin(t*3.04)*pressure+.13*flare)*(1-settle),
      lift:(.08*sin(t*1.25)+.045*beat+.13*wing-.08*lock)*(1-settle)-.08*settle};
  }
  function pull(t,i) {
    // Preload, sharp displacement and a decaying wave along the other four strings.
    let x=0;
    for(const times of pulls) for(let k=0;k<5;k++) {
      const d=(i-k+5)%5, u=t-times[k]-.067*d;
      if(u<-.2 || u>1.55) continue;
      const amp=(d===0?1:.27)*(times===pulls[0]?1:1.45);
      x+=amp*(u<0?-.2*ease(u,-.2,0):exp(-3.8*u)*(1.12*sin(15*u)-.2*cos(15*u)));
    }
    return x;
  }
  function rng(seed) {
    return () => (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  }

  // A backlit city on a separate depth plane. Noise, shafts of light and masonry
  // are baked once so a still frame does not depend on the previous render.
  function skyline() {
    const c=document.createElement('canvas'), w=c.width=1536,h=c.height=1024;
    const g=c.getContext('2d'), rand=rng(731);
    const sky=g.createRadialGradient(765,394,26,768,406,650);
    ['#fff0c1','#d09868','#705361','#302943','#121323','#080915'].forEach((col,i)=>sky.addColorStop([0,.17,.36,.57,.82,1][i],col));
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    for(let i=0;i<76;i++){
      const x=rand()*w, width=rand()*64;
      g.fillStyle='rgba(255,215,155,'+rand()*.044+')';
      g.beginPath();g.moveTo(x,0);g.lineTo(x+width,0);g.lineTo(x-178,720);g.lineTo(x-205,720);g.fill();
    }
    const noise=document.createElement('canvas'), ng=noise.getContext('2d');
    for(let n=8;n<=1024;n*=2) {
      noise.width=n*1.5;noise.height=n;
      const im=ng.createImageData(noise.width,n);
      for(let i=0;i<im.data.length;i+=4){
        const q=rand()*255;
        im.data.set([q,q,q,255],i);
      }
      ng.putImageData(im,0,0);
      g.globalCompositeOperation='overlay';g.globalAlpha=.4*(8/n)**.22;
      g.drawImage(noise,0,0,w,h);
    }
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
    function spire(x,y,s,color) {
      g.save();g.translate(x,y);g.scale(s,s);
      g.fillStyle=color;
      g.fillRect(-18,0,36,350);
      for(const k of [-1,0,1]){
        const v=k*16;
        g.fillRect(v-4,-6,8,340);
        g.beginPath();g.moveTo(v-6,0);g.lineTo(v,k?-52:-113);g.lineTo(v+6,0);g.fill();
        g.fillRect(v-1,k?-54:-134,2,70);if(!k) g.fillRect(-7,-126,14,2);
      }
      for(let k=-1;k<=1;k++) {
        g.fillStyle='#ffcb8599';g.fillRect(k*7-1,12,2,25);
      }
      g.restore();
    }
    for(let l=0;l<3;l++) {
      const col=['#513b4b99','#302539cf','#161627'][l];
      for(let x=0;x<w;) {
        const y=514+46*l+rand()*74-min(90,Math.abs(x-760)*.29), sw=11+rand()*39;
        g.fillStyle=col;g.fillRect(x,y,sw,650);
        if(rand()<.4)g.fillRect(x+sw*.3,y-10,sw*.3,12);
        for(let v=y+6;v<676;v+=8)for(let u=x+3;u<x+sw-2;u+=6)if(rand()<.18) {
          g.fillStyle='rgba(255,195,118,'+rand()*.84+')';g.fillRect(u,v,2,3);
        }
        x+=sw;
      }
      if(l===0)for(const side of [-1,1]) {
        spire(768+side*217,416,1.26,col);spire(768+side*166,445,.78,col);
        spire(768+side*355,371,1.64,col);
      }
    }
    const shade=g.createLinearGradient(0,508,0,736);
    shade.addColorStop(0,'#0b0a1900');shade.addColorStop(1,'#090a18');
    g.fillStyle=shade;g.fillRect(0,508,w,600);
    return c;
  }

  // Individual vanes share geometry. Each is cupped across the shaft, with
  // barbs cut into the edges and a narrow, reflective centre ridge.
  function feather(T) {
    const pos=[],rgb=[],idx=[];
    const shades=[0x30293b,0x141525,0x292639,0x96847a,0x252436,0x121320,0x534551].map(c=>new T.Color(c));
    for(let j=0;j<=32;j++) {
      const u=j/32, width=.116*(.06+.94*sin(Math.PI*u**.84)**.72)*(1-u**6);
      [-1,-.86,-.05,0,.06,.88,1].forEach((v,k)=>{
        const cut=Math.abs(v)===1 && (j%7===2 || j===27)?.26:0;
        pos.push(u+.032*Math.abs(v)*sin(u*Math.PI),.14*sin(u*Math.PI)+v*width*(1-cut),
          .075*sin(u*Math.PI)+width*(1-Math.abs(v))*.36-.05*u*u);
        const color=shades[k],light=.64+.5*u;
        rgb.push(color.r*light,color.g*light,color.b*light);
        const q=j*7+k;
        if(j && k) idx.push(q-8,q-1,q,q-8,q,q-7);
      });
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
    return geo;
  }

  // One jagged radial fracture is shared by the two neighbouring shards.
  const fault=[[0,0],[.052,.085],[.137,.134],[.121,.192],[.219,.244],[.20,.31],
    [.47*sin(step/2),.47*cos(step/2)]];
  const rim=[...fault,[0,1.07],...fault.slice(1).reverse().map(([x,y])=>[-x,y])];

  function create({THREE:T,scene,camera}) {
    const rand=rng(404), V=T.Vector3;
    function put(parent,obj,x=0,y=0,z=0){
      parent.add(obj);obj.position.set(x,y,z);return obj;
    }
    const group=(parent,...xyz)=>put(parent,new T.Group(),...xyz);
    const mesh=(parent,geo,mat,...xyz)=>put(parent,new T.Mesh(geo,mat),...xyz);
    const solid=(color,opts={})=>new T.MeshStandardMaterial({color,...opts});
    const basic=color=>new T.MeshBasicMaterial({color});
    const brass=solid(0xe5ac65,{metalness:.58,roughness:.27,emissive:0x472107});
    const thread=solid(0xd4212c,{emissive:0x5c060a,roughness:.36});
    const bright=basic(0xffda87), seam=basic(0xffb240);
    const pearl=solid(0xfff0d7,{roughness:.32,metalness:.1});
    const garnet=solid(0x940a18,{emissive:0x740009,roughness:.21,flatShading:true});
    put(scene,new T.HemisphereLight(0xfff4ef,0x9489c2,1.43));
    put(scene,new T.DirectionalLight(0xffdec0,2.4),-4,6,4);
    put(scene,new T.DirectionalLight(0xffb25d,4),2,3,-4);
    put(scene,new T.DirectionalLight(0xacd8ff,1.3),4,-1,1);
    const pendant=group(scene),wingRoot=group(pendant,0,0,-.31);
    const jewelLight=put(pendant,new T.PointLight(0xff4933,1,2),0,0,.49);

    const skyMap=new T.CanvasTexture(skyline());skyMap.colorSpace=T.SRGBColorSpace;
    const back=mesh(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:skyMap}));
    const glowCanvas=document.createElement('canvas');
    glowCanvas.width=glowCanvas.height=128;
    const g=glowCanvas.getContext('2d'), grad=g.createRadialGradient(64,64,0,64,64,64);
    [.95,.48,.15,.046,0].forEach((a,i)=>grad.addColorStop([0,.09,.28,.6,1][i],'rgba(255,255,255,'+a+')'));
    g.fillStyle=grad;g.fillRect(0,0,128,128);
    const haze=new T.CanvasTexture(glowCanvas);
    function glow(parent,color,size,x,y,z) {
      const obj=put(parent,new T.Sprite(new T.SpriteMaterial({map:haze,color,transparent:true,
        blending:T.AdditiveBlending,depthWrite:false})),x,y,z);
      obj.scale.setScalar(size);
      return obj;
    }
    const sun=glow(scene,0xffd692,7,0,0,-2.1);
    const spark=glow(pendant,0xff5d30,1.56,0,0,.55);
    const ring=(p,r,width,mat,z)=>mesh(p,new T.TorusGeometry(r,width,6,Math.max(28,Math.round(r*120))),mat,0,0,z);
    const sphere=new T.SphereGeometry(1,12,10);
    const bead=(p,mat,r,...xyz)=>{
      const b=mesh(p,sphere,mat,...xyz);b.scale.setScalar(r);return b;
    };
    const halo=group(scene,0,.03,-.94);
    ring(halo,1.42,.013,brass,0);ring(halo,1.465,.004,bright,0);
    ring(halo,1.28,.006,brass,0);
    const ticks=new T.InstancedMesh(new T.BoxGeometry(1,1,1),brass,120);
    const temp=new T.Object3D();
    for(let i=0;i<120;i++){
      const a=i*turn/120;
      temp.position.set(-sin(a)*1.354,cos(a)*1.354,0);
      temp.rotation.set(0,0,a);
      temp.scale.set(i%6?.008:.017,i%6?.042:.126,.012);temp.updateMatrix();
      ticks.setMatrixAt(i,temp.matrix);
    }
    halo.add(ticks);

    // Mirror the parent instead of using negative scales in instance matrices.
    const vane=feather(T), plumage=solid(0xffffff,{vertexColors:true,
      roughness:.49,metalness:.16,side:T.DoubleSide});
    const feathers=[-1,1].map(side=>{
      const bank=put(wingRoot,new T.InstancedMesh(vane,plumage,36));
      bank.scale.x=side;bank.frustumCulled=false;
      return bank;
    });
    const vaneData=[];
    for(const side of [-1,1]) for(let row=0;row<3;row++) for(let i=0;i<12;i++){
      const u=i/11;
      vaneData.push({side,row,u,len:(1-.24*row)*(1.26+1.25*u+.36*sin(u*3.1))+.08*rand(),phase:rand()});
    }
    function wings(s){
      vaneData.forEach(({side,row,u,len,phase},i)=>{
        const delayed=s.wing+.035*sin(s.t*3-u*3+phase)*(1-s.settle);
        const angle=-1.05+u*1.41+(.35*delayed-.34*s.lock-.25*s.settle)*(.36+.64*u)
          +.045*row+.035*s.beat;
        const yaw=(.13+.75*s.lock+.24*s.city+.28*s.settle-.22*delayed)*u;
        temp.position.set(.21+u*.36,.08+u*.32-.09*row,-.27+.11*row-u*.19);
        temp.rotation.set(.16*sin(phase*5)+row*.06,yaw,angle,'ZYX');
        temp.scale.set(len,1.44-.23*row+.32*u,1);
        temp.updateMatrix();feathers[side<0?0:1].setMatrixAt(i%36,temp.matrix);
      });
      for(const bank of feathers)bank.instanceMatrix.needsUpdate=true;
    }

    const shape=new T.Shape(rim.map(([x,y])=>new T.Vector2(x,y)));
    const shard=new T.ExtrudeGeometry(shape,{depth:.115,bevelSegments:3,bevelSize:.014,bevelThickness:.028});
    shard.translate(0,0,-.064);
    const coreGeo=new T.ExtrudeGeometry(shape,{depth:.117,bevelEnabled:false});
    coreGeo.translate(0,0,-.073);
    const faces=[],colors=[];
    for(let i=0;i<rim.length;i++){
      const [x,y]=rim[i], [u,v]=rim[(i+1)%rim.length];
      faces.push(x,y,.081,u,v,.081,0,.365,.216);
      for(const col of [i<7?0xc0ad9c:0xeddfcf,i<7?0xc7b7b0:0xfff6e1,0xffffff]){
        const c=new T.Color(col);colors.push(c.r,c.g,c.b);
      }
    }
    const facetGeo=new T.BufferGeometry();
    facetGeo.setAttribute('position',new T.Float32BufferAttribute(faces,3));
    facetGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));facetGeo.computeVertexNormals();
    const glaze=solid(0xffffff,{side:T.DoubleSide,vertexColors:true,roughness:.25,metalness:.09});
    function wire(p,points,r,mat) {
      const curve=new T.CatmullRomCurve3(points.map(pos=>new V(...pos)));
      return mesh(p,new T.TubeGeometry(curve,points.length*5,r,5,false),mat);
    }
    const eye=new T.TorusGeometry(.051,.014,7,24);
    const rays=[];
    for(let i=0;i<5;i++){
      const guide=group(pendant);guide.rotation.z=-i*step;
      const arm=group(guide);
      mesh(guide,coreGeo,seam).scale.set(.86,.82,1);
      mesh(arm,shard,pearl);mesh(arm,facetGeo,glaze);
      for(const d of [-1,1]) {
        wire(arm,[[d*.264,.385,.092],[d*.167,.61,.094],[0,1.06,.094]],.009,brass);
        wire(arm,[[0,.356,.226],[d*.077,.47,.168],[0,.79,.146]],.006,brass);
      }
      const eyelet=mesh(arm,eye,brass,0,1.033,.099);
      const thought=bead(arm,garnet,.032,0,.461,.203);
      const trace=glow(thought,0xff9634,12,0,0,0);
      const cable=mesh(scene,new T.CylinderGeometry(.013,.019,1,7,40,true),thread);
      cable.frustumCulled=false;
      // Preserve the tube's circular cross section while bending its spine.
      const base=cable.geometry.attributes.position.array.slice();
      const mote=bead(scene,bright,.032);
      rays.push({arm,thought,trace,eyelet,cable,base,mote,light:glow(mote,0xff6419,13,0,0,0)});
    }
    const socket=group(pendant,0,0,.249);
    ring(socket,.258,.021,brass,0);ring(socket,.215,.008,bright,.014);
    mesh(socket,new T.CylinderGeometry(.25,.25,.07,40),solid(0x280e23),0,0,-.046).rotation.x=Math.PI/2;
    const heartShape=new T.Shape();
    heartShape.moveTo(0,.085);
    heartShape.bezierCurveTo(-.108,.254,-.303,.071,0,-.179);
    heartShape.bezierCurveTo(.303,.071,.108,.254,0,.085);
    const gem=mesh(socket,new T.ExtrudeGeometry(heartShape,{depth:.045,bevelSize:.026,bevelThickness:.05,
      bevelSegments:3,curveSegments:10}),garnet,0,.008,.033);
    bead(gem,bright,.016,-.089,.094,.1);

    const start=new V(),dest=new V(),delta=new V(),axis=new V(0,1,0);
    function tension(s) {
      const t=s.t;
      rays.forEach(({arm,thought,trace,eyelet,cable,base,mote,light},i)=>{
        const p=pull(t,i);
        const stretched=span(t,5.45,7.21,9.28,10.64)+span(t,74.12,75.94,78.03,79.8)
          +span(t,22.09,23.75,25.82,27.2)+span(t,90.66,92.49,94.56,95.5);
        arm.position.y=s.opening+.16*p+.037*stretched+.012*sin(3*t+i)*(1-s.settle);
        arm.rotation.y=(.07*s.beat+.29*s.heart+.2*s.flare)*sin(i*4+t*2);
        arm.rotation.x=-.11*p-.18*s.heart;
        // The small rubies leave their settings at the two mentions of thoughts.
        // On the return they circle the heart in the opposite direction.
        const phase=ease(t-.13*i,s.second?78.24:9.57,s.second?82.02:13.14);
        const flight=sin(Math.PI*phase), angle=phase*turn*(s.second?-1:1);
        thought.position.set(.51*sin(angle),.461*cos(angle),.203+.61*flight);
        thought.scale.setScalar(.032+.032*flight);
        trace.material.opacity=flight;
        eyelet.getWorldPosition(start);
        const a=i*step;
        dest.set(sin(a)*14,cos(a)*14,1.3+1.1*sin(2*a));
        delta.subVectors(dest,start);
        cable.position.copy(start);
        const length=delta.length(), attr=cable.geometry.attributes.position;
        cable.quaternion.setFromUnitVectors(axis,delta.normalize());
        const slack=.44-.29*stretched+1.22*s.settle+.21*(1-s.pressure)-.38*p;
        const bend=u=>sin(u*Math.PI)*slack*sin(min(t,104)*1.75+i)
          +sin(2*Math.PI*u)*(.4*s.lock+.19*s.diary)+p*.24*sin(19*u)*exp(-6*u);
        for(let j=0;j<attr.count;j++){
          const k=3*j, u=base[k+1]+.5;
          attr.setXYZ(j,base[k]+bend(u),u*length,base[k+2]-.36*slack*sin(u*Math.PI));
        }
        attr.needsUpdate=true;
        const u=((t*.58+i/5)%1)*.36;
        mote.position.set(bend(u),length*u,-.36*slack*sin(u*Math.PI)).applyQuaternion(cable.quaternion).add(start);
        mote.visible=!s.settle && (s.pressure>0 || s.diary>.1);
        light.material.opacity=.6+.35*s.beat;
      });
    }

    const ties=group(pendant,0,0,-.17);
    const binding=thread.clone();binding.transparent=true;
    for(let i=0;i<3;i++){
      const path=Array.from({length:65},(_,j)=>{
        const a=j*turn/64;
        return [1.73*cos(a),.25*(i-1)+.47*cos(a)*(i===1?-1:1)+.13*sin(2*a),.84*sin(a)];
      });
      wire(ties,path,.022,binding);
    }
    const ink=group(halo,0,0,.026);
    const marks=[];
    for(let i=0;i<5;i++){
      const a=i*step;
      const arc=new T.TorusGeometry(1.355,.018,6,40,step-.04);
      // Draw complete cross-sections as the golden trail advances.
      const indices=[];
      for(let j=0;j<40;j++) for(let k=0;k<6;k++){
        const a=k*41+j;
        indices.push(a+41,a,a+42,a,a+1,a+42);
      }
      arc.setIndex(indices);
      const mark=mesh(ink,arc,bright);mark.rotation.z=Math.PI/2-a-step+.02;
      marks.push(mark);
    }
    const drop=bead(pendant,solid(0xc5efff,{roughness:.08,metalness:.35,emissive:0x719fcd}),.08);
    const glint=glow(drop,0xffffff,5,0,0,.6);
    const streaks=new T.BufferGeometry(),lines=new T.BufferAttribute(new Float32Array(400*6),3);
    streaks.setAttribute('position',lines);
    const rain=put(scene,new T.LineSegments(streaks,new T.LineBasicMaterial({
      color:0xffe6c6,transparent:true,opacity:.26,depthWrite:false})));
    rain.frustumCulled=false;
    const drops=Array.from({length:400},()=>[rand()*16-8,rand(),rand()*7-5,rand()]);
    const cinders=new T.InstancedMesh(new T.OctahedronGeometry(1),bright,145);
    cinders.frustumCulled=false;scene.add(cinders);
    const flecks=Array.from({length:145},()=>[rand()*turn,rand(),rand(),rand()]);
    function air(s){
      const t=s.t;
      rain.material.opacity=(.18+.16*s.pressure+.16*s.ice)*(1-s.settle);
      drops.forEach(([x,phase,z,v],i)=>{
        const y=5-12*((phase+t*(.49+.42*v))%1),d=(.07+.18*v)*(1-.84*s.ice);
        lines.setXYZ(2*i,x,y,z);lines.setXYZ(2*i+1,x+d*.19,y+d,z);
      });
      lines.needsUpdate=true;
      const age=t>=52.18?t-52.18:t>=51.14?t-51.14:t-49.08;
      flecks.forEach(([a,u,v,q],i)=>{
        const burst=age>=0 && age<1.46 && i<96;
        const r=.26+age*(1+4*v), size=burst?.042*(1-age/1.46):.006+.012*q;
        if(burst)temp.position.set(sin(a)*r,cos(a)*r-1.6*age*age,(u-.5)*r);
        else temp.position.set((u-.5)*12+.32*sin(a+t*.51),-5+9*((v+t*(.018+q*.029))%1),4*q-2.8);
        temp.scale.setScalar(size);temp.rotation.set(a,t*q,2*a);
        temp.updateMatrix();cinders.setMatrixAt(i,temp.matrix);
      });
      cinders.instanceMatrix.needsUpdate=true;
      // The second drop falls past a heart already split by the first refrain.
      const dt=t<69?t-1.18:t-70.05;
      drop.visible=dt>=0 && dt<3.65;
      if(drop.visible){
        const fall=max(0,dt-1.9);
        drop.position.set(0,-.25-.18*min(1,dt/1.9)-1.9*fall*fall,.38);
        const r=.086*ease(dt,0,1.52);
        drop.scale.set(r,r*(1.12+.6*fall),r);glint.material.opacity=.55;
      }
    }

    // Keep the lyric area quiet, including during the bright bursts.
    const veil=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      transparent:true,depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 p; void main(){p=uv; gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`varying vec2 p;
        void main(){
          float edge=smoothstep(.33,.75,length((p-vec2(.5,.63))*vec2(1.18,.92)));
          float shade=1.-smoothstep(.26,.51,p.y);
          gl_FragColor=vec4(.029,.026,.067,1.-(1.-.72*edge)*(1.-.88*shade));
        }`
    }));
    veil.frustumCulled=false;veil.renderOrder=99;
    const warm=new T.Color(0xffdfb4),cold=new T.Color(0x779ce6);
    const amber=new T.Color(0xffbd66),crimson=new T.Color(0xde5d27);
    return ({time,aspect,cssWidth:w,cssHeight:h})=>{
      const s=frame(time,aspect), t=s.t;
      const distance=7.6, height=1/s.radius;
      camera.fov=360/Math.PI*Math.atan(height/(2*distance));
      camera.position.set(sin(s.az)*cos(s.el),sin(s.el),cos(s.az)*cos(s.el)).multiplyScalar(distance);
      camera.lookAt(0,0,0);
      camera.setViewOffset(w,h,-s.x*w,(.5-s.y)*h,w,h);
      const bh=max(1.75,aspect*.87)*height*(distance+6)/distance;
      back.scale.set(bh*1.5,bh,1);
      back.quaternion.copy(camera.quaternion);
      back.position.set(-s.az*.13*bh,-.118*bh,-distance-6).applyQuaternion(camera.quaternion).add(camera.position);
      back.material.color.copy(warm).lerp(cold,s.ice+.46*s.city)
        .multiplyScalar(.69+.19*s.pressure+.18*s.beat+.56*s.flare+.22*s.echo-.16*s.settle);
      sun.material.opacity=.58+.16*s.beat+.37*s.flare+.2*s.echo;
      sun.material.color.copy(amber).lerp(cold,s.ice).lerp(crimson,.78*s.red);
      pendant.position.set(.085*sin(1.16*t)*(1-s.settle),s.lift,0);
      pendant.rotation.set(.08*cos(.86*t)*(1-s.settle),.17*sin(.96*t)*(1-s.settle),s.swing);
      halo.rotation.z=-.31*ease(t,1.18,33.12)-.7*ease(t,34.36,69.9)-.31*ease(t,70.05,101.84);
      halo.scale.setScalar(1+.2*s.city+.06*s.flare+.02*s.beat);
      marks.forEach((m,i)=>m.geometry.setDrawRange(0,36*Math.floor(40*clamp(s.diary*5-i))));
      binding.opacity=ease(s.lock,.07,.5);ties.visible=s.lock>.07;ties.scale.set(1+.7*(1-s.lock),1,1);
      ties.rotation.z=.12*sin(t*2);ties.position.y=3.1*(1-s.lock);
      gem.scale.setScalar(1+.19*s.beat+.82*s.heart+.09*s.echo);
      gem.position.z=.033+.47*s.heart;
      spark.position.z=.55+.47*s.heart;spark.material.opacity=.26+.43*s.heart+.23*s.beat+.3*s.flare+.16*s.echo;
      jewelLight.intensity=.09+.46*s.red+.24*s.beat+.36*s.flare+.12*s.echo;
      seam.color.copy(amber).lerp(crimson,s.red).lerp(cold,s.ice);
      pearl.color.setHex(0xfff0d7).lerp(cold,s.ice*.66);
      wings(s);tension(s);air(s);
    };
  }

  // Canvas poster and context-loss fallback use the same timeline.
  function paint(ctx,w,h,time) {
    const s=frame(time,w/h),r=h*s.radius;
    ctx.translate(w*(.5+s.x),s.y*h);ctx.scale(r,r);
    const sky=ctx.createRadialGradient(0,0,0,0,0,4.8);
    sky.addColorStop(0,s.ice?'#c3daff':'#ffe6ad');sky.addColorStop(.38,s.red?'#7b3440':'#735263');sky.addColorStop(1,'#0b0b1c');
    ctx.fillStyle=sky;ctx.fillRect(-w/r,-h/r,2*w/r,2*h/r);
    ctx.strokeStyle='#ffcd82';ctx.lineWidth=.014;
    for(const rad of [1.28,1.43]){
      ctx.beginPath();ctx.arc(0,0,rad,0,turn);ctx.stroke();
    }
    ctx.translate(0,-s.lift);ctx.rotate(-s.swing);
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);ctx.translate(.22,-.1);
      for(let i=0;i<14;i++){
        const u=i/13,l=(1.34+u*1.38)*(1-.25*s.lock);
        ctx.save();ctx.rotate(.91-u*(1.44+.32*s.wing-.33*s.lock));
        ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(l*.43,-.65,l,0);ctx.quadraticCurveTo(l*.55,.21,0,0);
        ctx.fillStyle='#191626';ctx.fill();ctx.strokeStyle='#625365';ctx.stroke();ctx.restore();
      }
      ctx.restore();
    }
    for(let i=0;i<5;i++){
      ctx.save();ctx.rotate(step*i);ctx.translate(0,-s.opening-.115*pull(s.t,i));
      ctx.beginPath();ctx.moveTo(0,-1);ctx.lineTo(0,-14);ctx.strokeStyle='#b42231';ctx.lineWidth=.024;ctx.stroke();
      ctx.beginPath();rim.forEach(([x,y])=>ctx.lineTo(x,-y));ctx.closePath();
      ctx.fillStyle=s.ice?'#b4d2ec':'#fff2dc';ctx.fill();ctx.strokeStyle='#db963d';ctx.lineWidth=.016;ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();ctx.arc(0,0,.22+.08*s.heart+.025*s.beat,0,turn);
    ctx.fillStyle='#9e0a1a';ctx.fill();ctx.strokeStyle='#ffc674';ctx.stroke();
  }
  GiftScenes.register('t04',{lyricOffset:false,shade:false,stillTime:20.3,create,paint});
})();
