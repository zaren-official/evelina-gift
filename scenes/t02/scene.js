(() => {
  const tau = 2 * Math.PI;
  const {sin, cos, exp} = Math;
  const cuts = [38.26,54.14,77.82,93.95];
  const echoes = [94.92,99.02,103.08,106.99,110.31,114.34,118.47,122.37];
  const beats = [7.94,9.42,10.42,11.9,13.38,14.38,15.86,17.36,18.34,19.82,21.34,22.32,23.78,25.3,26.28,27.76,
    29.24,30.22,31.72,33.2,34.2,35.68,37.16,38.14,39.64,41.12,42.12,43.6,45.1,46.08,47.58,
    49.08,50.06,51.52,53.02,54,55.3,57,58.32,59.46,60.94,61.94,63.42,64.9,65.9,67.38,68.88,
    69.9,71.34,72.96,73.82,75.32,76.82,77.78,79.32,80.82,81.74,83.24,84.72,85.72,87.2,
    88.72,89.68,91.2,92.66,93.64,95.12,97.62,99.08,100.58,101.56,103.06,104.54,105.54,
    107.02,108.5,109.48,110.98,112.48,113.46,114.94,116.46,117.42,118.9,120.42,121.38,
    122.86,124.36,125.34];

  // Starts of the lines live in tracks.js. These are animation cues inside them.
  // [preparation, launch, catch, side, pair]. Blue answers from the right, rose from the left.
  const exchanges = [
    [26.22,26.46,30.02, 1,0], [30.40,30.72,33.98,-1,0],
    [42.44,42.72,45.80, 1,1], [46.23,46.52,50.08,-1,1],
    [66.02,66.30,69.84, 1,2], [69.94,70.22,73.92,-1,2],
    [82.10,82.38,85.74, 1,3], [85.94,86.22,89.42,-1,3]
  ];
  const pickup = [1,2.98,4.96,6.94];
  const delay = .9912;
  const clamp = x => Math.max(0, Math.min(1,x));
  const mix = (a,b,k) => a+(b-a)*k;
  function smooth(x) {
    const v=clamp(x);
    return v*v*(3-2*v);
  }
  function score(time) {
    const t=Math.min(time,126.9);
    const ramp=(start,length)=>smooth((t-start)/length);
    const span=(a,b,c,d)=>ramp(a,b-a)-ramp(c,d-c);
    const hit=(times,decay)=>times.reduce((sum,start)=>{
      const dt=t-start;
      return dt<0 || dt>decay*8 ? sum : sum+smooth(dt/.048)*exp(-dt/decay);
    },0);
    const recoil=start=>{
      const dt=t-start;
      return dt<0 ? 0 : sin(9*dt)*exp(-3.4*dt);
    };
    const knot=t>=39.64, end=ramp(124.36,2.54), echo=ramp(94.92,.76);
    const wall=ramp(39.64,.42)-ramp(94.76,.46);
    const beat=hit(beats,.22), snap=hit(pickup,.28);
    let lead=0, turn=0, tension=0, catchLight=0;
    const heads=[];
    for(const [prep,launch,catchAt,sign,pair] of exchanges) {
      const dt=t-launch, p=clamp(dt/(catchAt-launch));
      const fly=.42*p+.58*smooth(p);
      const hand=span(prep,launch+.18,catchAt,catchAt+.45);
      lead+=sign*hand;
      turn+=sign*(ramp(launch,.88)+.16*recoil(launch+.54));
      tension+=hand*(.36+.64*sin(Math.PI*p))+.28*recoil(catchAt);
      catchLight+=span(catchAt-.12,catchAt+.02,catchAt+.06,catchAt+.54);
      // The second and third replies take different paths around the double knot.
      const distance=[.5,.25,.375,.75][pair];
      const origin=[0,0,.5,0][pair];
      if(t>=prep && t<catchAt+.45)
        heads.push({sign,u:origin+(knot?1:-1)*sign*distance*(fly-.5),power:hand});
    }
    // Clipped phrases have their own quieter copy almost one second later.
    let answer=0;
    echoes.forEach((start,i)=>{
      const reverse=i>=4?-1:1;
      for(let j=0;j<4;j++) {
        const dt=t-start-delay*j;
        if(dt<0 || dt>=1.12 || start+delay*j>=124.49) continue;
        const sign=(j%2?-1:1)*reverse;
        const power=smooth(dt/.085)*(1-smooth((dt-.54)/.58))*(j%2?.64:1);
        heads.push({sign,u:i/3+sign*(dt*.305-.15),power});
        answer+=sign*power;
      }
    });
    const spark=.76*beat+snap+.9*hit(cuts,.34)+.65*catchLight+.54*Math.abs(answer);
    const pitch=-ramp(1.47,.24)+1.4*ramp(1.97,.23)-.4*ramp(3.45,.22)-ramp(3.95,.28);
    const pickupVoice=ramp(6.38,1.22), pull=ramp(7.94,.39);
    const swap=ramp(11.8,1.77)+.12*recoil(13.55);
    const stutter=span(14.56,16.12,16.52,17.92)-span(18.36,19.5,20.78,21.5);
    const confusion=ramp(18.36,2.62)+.26*recoil(20.78);
    const tunnel=span(34.53,35.86,38.62,39.62);
    const loose=span(55.2,57.96,58.29,61.94);
    const third=ramp(60.36,2.96), last=ramp(79.39,2.25);
    const mirror=ramp(110.31,2.74);
    const detail=span(50.43,52.32,53.35,55.2)+span(74.33,76.32,77.35,79.39);
    const drift=span(90.27,92.3,93.62,94.92);
    const breathe=sin(t*1.53);
    const waver=sin(4.5*t)*(.12*detail+.1*drift);
    const draw=.19*recoil(7.94)+.16*recoil(39.64)+.16*recoil(60.36)
      +.22*recoil(79.39)+.15*recoil(124.36)+.12*recoil(125.34);
    const apart=.238-.006*tension+.029*loose+.046*echo-.112*end;
    const radius=.092+.027*pull+.026*wall+.009*beat-.014*echo+.007*end;
    return {t,knot,echo,end,wall,spark,beat,heads,detail,drift,answer,apart,radius,
      lead:lead+.52*answer, tunnel, tension, loose, last, third,
      // Before the cut the two loops occupy disjoint depth bands.
      dx:(.94+.06*snap-.18*pickupVoice-.17*pull+.13*stutter-.27*confusion)*(1-tunnel),
      dz:.46+.14*confusion+.055*tension,
      ring:Math.PI*swap+.41*stutter+.58*turn+.14*sin(.85*t),
      bend:.07+.14*pull+.1*confusion+.044*beat,
      height:1.04+.095*pitch+.16*pull+.31*confusion-.14*tension+.034*breathe,
      width:1.06+.11*pull+.24*tension+.08*snap+.15*tunnel,
      // Wind two parallel cords around the torus. Hand-offs rotate the pair by half a turn.
      twist:.42+.22*sin(t*.92)+Math.PI*(turn+third+last+mirror)+.5*answer+.7*loose,
      lobe:.575+.045*third+.086*last+.07*loose-.08*echo+.08*end,
      bias:.19*(1-last)+.085*lead+.085*loose,
      stretch:.05*breathe+.16*tension-.19*loose+draw+.045*beat+.08*answer,
      yaw:(.25*sin(.44*t)+.34*turn+.54*loose+.82*drift+.37*mirror)*(1-end),
      tilt:(.13*cos(.54*t)+.32*detail-.22*third+.18*last)*(1-end),
      roll:.17*sin(.63*t)+.17*stutter+.4*turn+.35*confusion
        +1.25*ramp(50.43,3.71)-.81*loose+.84*ramp(74.33,3.49)
        +1.02*ramp(90.27,3.68)+Math.PI*mirror+waver,
      zoom:1+.08*pull+.055*tension+.14*confusion-.075*loose+.09*drift-.11*echo+.115*end,
      flash:hit([39.64,79.39],.43)+.55*hit(cuts,.36)+.4*hit([125.34],.49)};
  }

  function point(u,sign,s,out) {
    const a=tau*u;
    let x,y,z;
    if(!s.knot) {
      const inset=1-.29*s.bend*cos(2*a);
      x=sign*s.dx*cos(s.ring)+s.width*sin(a)*inset;
      y=sign*.71*s.dx*sin(s.ring)+s.height*cos(a)+.11*sin(2*a+s.ring);
      z=sign*s.dz+s.bend*sin(2*a+s.ring)+.034*sin(3*a-s.t*2);
    } else {
      const q=2*a+s.twist;
      // Offset along the normal plane, never along the tangent at the tight inner bends.
      // Even bias shifts both passes together, keeping the over/under clearance.
      const r=1.56+s.lobe*cos(3*a)+s.bias*cos(2*a+.7);
      const dr=-3*s.lobe*sin(3*a)-2*s.bias*sin(2*a+.7);
      const dz=2.52*cos(3*a);
      const xy=Math.hypot(dr,2*r), len=Math.hypot(xy,dz);
      const along=sign*s.apart*cos(q), lift=sign*s.apart*sin(q);
      const radial=r+(along*2*r-lift*dr*dz/len)/xy;
      const angular=(-along*dr-lift*2*r*dz/len)/xy;
      x=radial*sin(2*a)+angular*cos(2*a);
      y=radial*cos(2*a)-angular*sin(2*a);
      z=.84*sin(3*a)+lift*xy/len;
    }
    // Volume-preserving pull followed by a rigid roll.
    const stretch=1+s.stretch;
    const c=cos(s.roll), d=sin(s.roll);
    out.x=c*x*stretch-d*y/stretch;
    out.y=d*x*stretch+c*y/stretch;
    out.z=z;
    return out;
  }

  function thickness(u,sign,s) {
    let swell=0;
    for(const head of s.heads) if(head.sign===sign) {
      const d=u-head.u-Math.round(u-head.u);
      swell+=head.power*exp(-d*d*520);
    }
    return s.radius*(1+.085*s.lead*sign+.15*swell+.045*sin(tau*u*6-sign*s.t*3));
  }

  // Also used for the depth-sorted canvas projection after a lost WebGL context.
  function framing(s,aspect,short) {
    const distance=s.knot
      ? Math.max(short ? 21 : 17.4,(9.74+.55*s.last-.55*s.echo)/aspect)/s.zoom
      : Math.max(short ? 16.8 : 12.9,(6.64+1.35*smooth((s.t-15)/9))/aspect)/s.zoom;
    const rear=s.knot?-1:1;
    const yaw=s.yaw, tilt=s.tilt;
    let x=distance*sin(yaw)*cos(tilt), y=distance*sin(tilt), z=rear*distance*cos(yaw)*cos(tilt);
    let tx=0,ty=0,tz=0;
    const t=s.t;
    if(t>=34.53 && !s.knot) {
      // Travel down the shared opening. Pan towards the right rim while passing it.
      const enter=smooth((t-34.53)/1.68), exit=smooth((t-37.39)/1.9);
      const through=smooth((t-36.21)/1.18);
      const focus=enter-exit;
      const rim=point(.29,1,s,{});
      const approach=Math.pow(1.62/distance,focus);
      x=x*(1-focus)*approach;
      y=y*(1-focus)*approach;
      z=mix(z,distance,enter)*approach*(1-2*through)*(1-.11*exit);
      tx=rim.x*focus;
      ty=rim.y*focus;
      tz=rim.z*focus;
    } else if(s.knot) {
      const p=point(.045+.14*smooth((t-50.43)/3.71)+.31*smooth((t-74.33)/3.49),1,s,{});
      const near=s.detail;
      tx=p.x*near; ty=p.y*near; tz=p.z*near;
      x=mix(x,tx+.78,near); y=mix(y,ty+.38,near); z=mix(z,tz-3.98,near);
    }
    return {x,y,z,tx,ty,tz,center:short ? .68 : .67};
  }
  function paint(ctx,w,h,time) {
    const s=score(time), camera=framing(s,w/h,h<=500), cy=h*(1-camera.center);
    const sky=ctx.createRadialGradient(w/2,cy,0,w/2,cy,h*.57);
    sky.addColorStop(0,s.wall>.5?'#692843':'#412554'); sky.addColorStop(1,'#09091c');
    ctx.fillStyle=sky; ctx.fillRect(0,0,w,h);
    const {x,y,z,tx,ty,tz}=camera;
    const yaw=Math.atan2(x-tx,z-tz), pitch=Math.atan2(y-ty,Math.hypot(x-tx,z-tz));
    function project(u,sign) {
      const p=point(u,sign,s,{});
      const dz=(p.x-x)*sin(yaw)+(p.z-z)*cos(yaw);
      const depth=-dz*cos(pitch)-(p.y-y)*sin(pitch);
      const scale=h/(.768*Math.max(depth,.1));
      return {x:w/2+scale*((p.x-x)*cos(yaw)-(p.z-z)*sin(yaw)),
        y:cy-scale*((p.y-y)*cos(pitch)-dz*sin(pitch)),depth,r:scale*thickness(u,sign,s)};
    }
    const strokes=[];
    for(const sign of [-1,1]) {
      let a=project(0,sign);
      for(let j=1;j<=256;j++) {
        const b=project(j/256,sign);
        if(Math.min(a.depth,b.depth)>.1) strokes.push({a,b,sign});
        a=b;
      }
    }
    ctx.lineCap='round';
    for(const {a,b,sign} of strokes.sort((a,b)=>b.a.depth-a.a.depth)) {
      ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
      ctx.lineWidth=a.r*2; ctx.strokeStyle=sign<0?'#ab2c59':'#2161a5';ctx.stroke();
      ctx.lineWidth=a.r*1.52;ctx.strokeStyle=sign<0?'#f78790':'#78ceff';ctx.stroke();
      ctx.lineWidth=a.r*.36;ctx.strokeStyle='#ffedcd';ctx.stroke();
    }
    for(const head of s.heads) {
      const p=project(head.u,head.sign);
      ctx.beginPath();ctx.arc(p.x,p.y,p.r*1.5*head.power,0,tau);
      ctx.fillStyle='#fffae5';ctx.shadowColor='#ffbf86';ctx.shadowBlur=24;ctx.fill();
    }
    ctx.shadowBlur=0;
    const shade=ctx.createLinearGradient(0,h*.44,0,h*.59);
    shade.addColorStop(0,'#09091c00'); shade.addColorStop(1,'#09091cf5');
    ctx.fillStyle=shade; ctx.fillRect(0,0,w,h);
  }

  GiftScenes.register('t02',{lyricOffset:false, shade:false, stillTime:83.7, paint,
    create({THREE:T,scene,camera}) {
      const rig=new T.Group();
      scene.add(rig);
      const clock={value:0}, pulse={value:0}, ratio={value:1}, center={value:.66};
      const glow={value:0}, wall={value:0}, lead={value:0}, edge={value:.43}, pixels={value:1};
      const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
        depthWrite:false, depthTest:false,
        uniforms:{clock,pulse,ratio,center,wall,glow,lead},
        vertexShader:`varying vec2 v;
          void main(){v=uv; gl_Position=vec4(position.xy,1.,1.);}`,
        fragmentShader:`varying vec2 v;
          uniform float clock,pulse,ratio,center,wall,glow,lead;
          float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
            a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
          float noise(vec2 p){
            vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
            return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
          }
          void main(){
            vec2 p=(v-vec2(.5,center))*vec2(ratio,1.);
            float r=length(p);
            vec3 c=vec3(.024,.019,.066);
            float mist=noise(p*5.+clock*.047)+.43*noise(p*13.-clock*.063)+.16*noise(p*29.);
            float lane=p.y-.12*sin(5.*p.x+clock*.12)-.12*(mist-.8);
            vec3 tint=mix(vec3(.48,.108,.226),vec3(.062,.27,.54),smoothstep(-.4,.4,p.x+lead*.31));
            c+=(tint+vec3(.17,.015,.022)*wall)*(.57*mist+.24*pulse+.65*glow)*exp(-r*3.2);
            c+=tint*exp(-abs(lane)*11.-abs(p.x)*2.1)*mist*.48;
            for(int i=0;i<2;i++){
              float k=float(i);
              vec2 grid=p*(22.+13.*k)+vec2(.11*clock,.17*clock)*(1.+k);
              vec2 id=floor(grid);
              float seed=hash(id);
              vec2 q=fract(grid)-.16-.68*vec2(seed,hash(id+7.));
              float star=exp(-length(q)*45.)+.32*exp(-abs(q.x*q.y)*1700.-length(q)*9.);
              c+=vec3(.96,.75,.67)*step(.78,seed)*star*(.68+.32*sin(clock+seed*20.));
            }
            c+=vec3(.85,.42,.13)*glow*exp(-5.*r);
            c*=.43+.57*smoothstep(.33,.56,v.y);
            gl_FragColor=vec4(c+.021*(hash(gl_FragCoord.xy)-.5),1.);
          }`
      }));
      sky.frustumCulled=false; sky.renderOrder=-10; scene.add(sky);

      // Continuous silk highlights and an independently travelling front of light.
      const segments=320, sides=16;
      const angles=Array.from({length:sides+1},(_,j)=>[cos(tau*j/sides),sin(tau*j/sides)]);
      function cord(sign) {
        const geo=new T.PlaneGeometry(1,1,segments,sides);
        const pos=geo.attributes.position, norm=geo.attributes.normal;
        const head={value:new T.Vector2()}, trail={value:new T.Vector2()};
        const mat=new T.ShaderMaterial({
          side:T.DoubleSide,
          uniforms:{clock,pulse,signum:{value:sign},head,trail,lead,glow,edge,pixels},
          vertexShader:`varying vec3 n,eye; varying vec2 st;
            void main(){
              st=uv; n=normalMatrix*normal;
              vec4 p=modelViewMatrix*vec4(position,1.);
              eye=-p.xyz; gl_Position=projectionMatrix*p;
            }`,
          fragmentShader:`varying vec3 n,eye; varying vec2 st;
            uniform float clock,pulse,signum,lead,glow,edge,pixels;
            uniform vec2 head,trail;
            float wave(vec2 source) {
              float d=fract(st.x-source.x+.5)-.5;
              return source.y*(.38*exp(-d*d*195.)+.89*exp(-d*d*4000.));
            }
            void main(){
              vec3 N=normalize(n), V=normalize(eye);
              float u=st.x*6.2831853;
              float phase=u*8.+st.y*18.84956-clock*1.3;
              float thread=.5+.5*cos(phase);
              float fine=.5+.5*cos(phase*7.+1.2*sin(phase))*(1.-smoothstep(.15,.55,fwidth(phase)));
              float fiber=pow(.5+.5*sin(phase*17.+sin(u*9.+phase*3.)),5.)
                *(1.-smoothstep(.054,.19,fwidth(phase)));
              float facing=clamp(abs(dot(N,V)),0.,1.);
              float light=.48+.52*dot(N,normalize(vec3(-.5,.9,.42)));
              float rim=pow(1.-facing,2.);
              float glint=pow(max(0.,dot(N,normalize(V+vec3(-.5,.86,.27)))),22.);
              float beam=wave(head)+wave(trail);
              float on=signum*lead;
              vec3 base=signum<0.?vec3(.92,.115,.245):vec3(.06,.43,.98);
              vec3 pearl=signum<0.?vec3(1.,.8,.47):vec3(.52,1.,1.);
              vec3 c=mix(base,pearl,.36*thread+.11*fine);
              c*=.27+.79*light+.16*fine+.12*thread;
              c+=pearl*(.63*rim+.77*glint+.1*pulse+.23*glow);
              c+=vec3(.54,.36,.15)*(smoothstep(.95,1.,thread)+.45*fiber);
              c=c*(.96+.22*on)+beam*mix(pearl,vec3(1.),.36);
              float shade=smoothstep(edge,edge+.08,gl_FragCoord.y/pixels);
              gl_FragColor=vec4(mix(vec3(.046,.036,.105),c,shade),1.);
            }`
        });
        const mesh=new T.Mesh(geo,mat);
        mesh.frustumCulled=false; rig.add(mesh);
        const p=new T.Vector3(), tangent=p.clone(), b=p.clone(), n=p.clone();
        const axis=new T.Vector3(0,0,1);
        return s=>{
          head.value.set(0,0); trail.value.set(0,0);
          for(const h of s.heads) if(h.sign===sign) {
            trail.value.copy(head.value); head.value.set(h.u,h.power);
          }
          for(let i=0;i<=segments;i++){
            const u=i/segments;
            point(u,sign,s,p);
            point(u+.0001,sign,s,tangent).sub(p).normalize();
            b.crossVectors(tangent,axis).normalize(); n.crossVectors(tangent,b);
            const radius=thickness(u,sign,s);
            for(let j=0;j<=sides;j++){
              const idx=j*(segments+1)+i, [c,d]=angles[j];
              const x=b.x*c+n.x*d,y=b.y*c+n.y*d,z=b.z*c+n.z*d;
              norm.setXYZ(idx,x,y,z);
              pos.setXYZ(idx,p.x+radius*x,p.y+radius*y,p.z+radius*z);
            }
          }
          pos.needsUpdate=norm.needsUpdate=true;
        };
      }
      const cords=[cord(-1),cord(1)];
      const beads=new T.InstancedMesh(new T.SphereGeometry(1,12,8),new T.MeshPhongMaterial({
        color:0xffd69a,emissive:0xb16937,specular:0xffffff,shininess:25
      }),72);
      beads.frustumCulled=false; rig.add(beads);
      const key=new T.DirectionalLight(0xffeed9,3);
      key.position.set(-2,4,3);
      scene.add(key,new T.HemisphereLight(0xffddfe,0x76569a,1.3));
      const bead=new T.Object3D();
      // Soft halos and four-point glints follow the beads without external textures.
      const dust=new T.BufferGeometry();
      const count=76;
      const coords=new T.BufferAttribute(new Float32Array(count*3),3);
      const sizes=new T.BufferAttribute(new Float32Array(count),1);
      dust.setAttribute('position',coords); dust.setAttribute('size',sizes);
      const stars=new T.Points(dust,new T.ShaderMaterial({
        uniforms:{pixels,edge},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
        vertexShader:`attribute float size;
          uniform float pixels;
          varying float bright;
          void main(){
            vec4 p=modelViewMatrix*vec4(position,1.);
            gl_Position=projectionMatrix*p;
            gl_PointSize=clamp(size*pixels/max(.1,-p.z),1.,pixels*.36);
            bright=min(1.,size*2.);
          }`,
        fragmentShader:`uniform float edge,pixels; varying float bright;
          void main(){
            vec2 d=abs(gl_PointCoord-.5)*2.;
            float r=length(d);
            float a=exp(-r*5.)+.72*exp(-r*15.)+exp(-d.x*d.y*260.-r*4.5);
            gl_FragColor=vec4(vec3(1.,.79,.48)*a,bright*smoothstep(edge,edge+.11,gl_FragCoord.y/pixels));
          }`
      }));
      stars.frustumCulled=false; rig.add(stars);
      const axis=new T.Vector3(), beacon=new T.Vector3();
      return ({time,aspect,cssHeight,height})=>{
        const s=score(time), short=cssHeight<=500;
        const frame=framing(s,aspect,short);
        wall.value=s.wall; lead.value=s.lead; glow.value=s.flash;
        clock.value=s.t; pulse.value=s.spark; ratio.value=aspect;
        pixels.value=height; edge.value=short ? .46 : .405;
        center.value=frame.center;
        camera.position.set(frame.x,frame.y,frame.z);
        camera.lookAt(frame.tx,frame.ty,frame.tz);
        camera.setViewOffset(aspect,1,0,center.value-.5,aspect,1);
        camera.updateMatrixWorld(); camera.updateProjectionMatrix();
        for(const update of cords) update(s);
        for(let i=0;i<72;i++){
          const side=i<36?-1:1;
          const u=i/36+side*s.t*.024;
          point(u,side,s,bead.position);
          const orbit=s.radius+.064+s.echo*(1-s.end)*(.31+.21*sin(i*9+s.t*2));
          bead.position.x+=orbit*cos(9*u*tau);
          bead.position.y+=orbit*sin(9*u*tau);
          bead.position.z+=orbit*sin(6*u*tau+s.t);
          const size=(i%3?.016:.036)*(1+s.spark*.45+s.echo*.22);
          const visible=axis.copy(bead.position).project(camera).y;
          bead.scale.setScalar(size*smooth((visible+.19)/.23));
          bead.updateMatrix(); beads.setMatrixAt(i,bead.matrix);
          coords.setXYZ(i,bead.position.x,bead.position.y,bead.position.z);
          sizes.setX(i,size*12);
        }
        let index=72;
        for(const h of s.heads) {
          point(h.u,h.sign,s,beacon);
          axis.subVectors(camera.position,beacon).normalize();
          beacon.addScaledVector(axis,thickness(h.u,h.sign,s)+.04);
          coords.setXYZ(index,beacon.x,beacon.y,beacon.z);
          sizes.setX(index++,1.95*h.power);
        }
        dust.setDrawRange(0,index);
        coords.needsUpdate=sizes.needsUpdate=beads.instanceMatrix.needsUpdate=true;
      };
    }
  });
})();

