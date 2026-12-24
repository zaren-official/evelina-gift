// lightprey · нравишься — two pendants, one unfinished drawing.
(() => {
  const TAU = Math.PI * 2, beat = 60 / 130, floor = .42;
  const { sin, cos, exp, min, max } = Math;
  const clamp = x => min(1, max(0, x));
  const mix = (x, y, u) => x + (y - x) * u;
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const ramp = (t, a, b) => ease((t-a)/(b-a));
  const windowed = (t,a,b,d=.35) => ramp(t,a-d,a)*(1-ramp(t,b,b+d));
  const hit = (t, start, decay=.25) => t < start ? 0 : exp((start-t)/decay);
  const tick = t => t - Math.floor(t);
  const step = n => Math.floor(n) + ease(tick(n)*2.1);
  function rhythm(t) {
    const n = (t-.03)/beat;
    return exp(-tick(n)*6) * (windowed(t,3.72,10.75,.06) + windowed(t,18.48,32.2,.06)
      + windowed(t,33.25,61.64,.06) + windowed(t,62.79,76.45,.06) + windowed(t,77.57,84.6,.06));
  }

  // Floor depth and wall height share one unfolded path coordinate.
  // Interpolation gives each lunge a little backswing and a damped landing.
  function path(keys,t) {
    let i = 0;
    while (i+2 < keys.length && keys[i+1][0] <= t) i++;
    const [a,x,y] = keys[i], [b,X,Y,arc=0] = keys[i+1];
    const u = clamp((t-a)/(b-a));
    const k = ease(u) - .095*sin(TAU*u)*sin(Math.PI*u);
    return [mix(x,X,k), mix(y,Y,k) + arc*sin(Math.PI*u)**2];
  }
  function heart(s,u) {
    // Cubic lobes meet at a cusp so the last two notes close a visible gap.
    const top=u<.5, v=top?u*2:2*u-1, a=1-v;
    const cubic=(x,y,z,w)=>a*a*a*x+3*a*a*v*y+3*a*v*v*z+v*v*v*w;
    return top ? [s*cubic(0,.52,1.42,1.42), cubic(2,2.95,2.68,1.97)]
      : [s*cubic(1.42,1.42,.51,0), cubic(1.97,1.38,1.04,.63)];
  }
  function blend(a,b,f) { return [mix(a[0],b[0],f),mix(a[1],b[1],f)]; }
  function duo(t,s,pass) {
    const wait = pass===1 && s===-1;
    const together = pass===2;
    const offset = s===1 ? .21 : 0;
    const u = t-offset*(1-ramp(t,6.65,8.13));
    if (t < 10.36) {
      const pair = together ? .19 : .25;
      const p = path([
        [3.02,s*2.15,1.58],[3.72,s*1.08,1.24,.46],
        [4.67,s*.31,1.68,-.11],[5.53,s*1.72,1.95,.32],
        [6.45,s*2.04,.97],[7.38,s*.82,1.22,-.28],
        [8.14,s*pair,1.65,.24],[8.95,-s*pair,1.75,s*.39],
        [9.58,-s*(together ? .24 : 1.04),2.02,.16],[10.36,-s*1.45,1.32]
      ],u);
      if (pass===1 && t<8.14) {
        const early = wait ? path([[3.03,-1.92,1.43],[3.72,-.92,1.95],[4.67,-.25,1.65]],t)
          : path([[3.03,1.95,1.25],[3.72,1.57,.96],[5.53,2.1,2.24,.2],[6.92,1.48,1.25],[8.14,.25,1.65,-.32]],t);
        return early;
      }
      if (together) {
        const v = ramp(t,3.03,4.12)*(1-ramp(t,9.42,10.36));
        return blend(p,[.95*sin((t-4.1)*1.77)+s*.165,1.57+.42*cos((t-4.1)*2.1)+s*.09],v);
      }
      return p;
    }
    const ride = path([[10.36,-s*1.45,1.32],[11.16,-s*.44,.65,.14],
      [12.13,s*.39,-.44],[13.17,1.52+s*.36,-1.46],[14.19,-1.52+s*.36,-1.74],
      [15.01,s*.22,-.53],[15.9,s*.19,1.13],[16.65,s*.74,1.67,.24],
      [17.71,s*2.21,1.25,-.28],[18.1,s*2.21,1.25]],t);
    if (!pass) return ride;
    if (t>16.65) return blend(ride,[s*2.15,1.58],ramp(t,16.65,17.8));
    const lead = (pass===1?.92:.68)*sin((t-11.4)*2.24);
    return blend(ride,[lead+s*.31,ride[1]+.14*s],ramp(t,10.36,11.46)*(1-ramp(t,14.4,15.92)));
  }
  function position(t,s) {
    if (t<3.02) return path([[0,2.35*s,2.02],[.47,2.04*s,1.16],[.93,1.55*s,1.42],
      [1.4,1.12*s,1.68],[1.86,.68*s,1.95],[2.65,s*.18,2.34],[3.02,s*2.15,1.58,.08]],t);
    if (t<17.71) return duo(t,s,0);
    if (t<32.8) {
      const u=t-(s===1?.16:0);
      return path([[17.71,2.21*s,1.25],[18.49,-2.16*s,2.19,.44],[19.4,-1.38*s,1.41],
        [20.32,s*.38,1.78,-.44],[21.69,2.15*s,1.09,.55],[22.61,1.47*s,.62],
        [23.53,.32*s,2.18],[24.46,1.27*s,1.54,.48],[25.85,2.08*s,.86],
        [26.77,1.52*s,1.76],[27.69,.53*s,1.38,-.3],[28.17,1.73*s,1.38],
        [28.63,1.73*s,2.13],[29.09,1.01*s,2.13],[29.55,.29*s,2.13],
        [30.01,.29*s,1.28],[30.47,1.28*s,1.28],[30.93,1.28*s,.67],
        [31.39,2.17*s,.67],[31.85,2.17*s,1.72],[32.31,1.28*s,1.72],[32.8,1.36*s,1.44]],u);
    }
    if (t<40.32) {
      const q = (t-32.8)*TAU/(8*beat);
      return blend([s*(1.36+sin(q)*.87),1.44+.68*sin(q*2+s*.28)*ramp(t,32.8,33.1)], [s*1.54,1.69],ramp(t,40.06,40.32));
    }
    if (t<47.66) {
      const n=(t-40.32)/beat;
      const q=(s===1?1:-1)*Math.PI/2 + TAU/12*step(n*(s===1?1:.5));
      const dial=blend([s*1.54,1.69],[1.22*sin(q),1.71+1.07*cos(q)],ramp(t,40.32,40.96));
      return blend(dial,[-s*1.82,1.54],ramp(t,47.23,47.66));
    }
    if (t<55.02) {
      const q=(t-47.66)/1.84;
      const n=tick(q);
      const side=-cos(Math.PI*q);
      return [s*(1.82*side+.28*sin(TAU*n)),1.54+s*.67*sin(Math.PI*q)+.25*sin(n*TAU*2)];
    }
    if (t<62.13) {
      const p=heart(s,.8*ramp(t,56.82,61.94));
      return blend([-s*1.82,1.54],p,ramp(t,55.02,56.82));
    }
    if (t<76.88) return blend(heart(s,.8),duo(t-59.08,s,1),ramp(t,62.13,62.68));
    if (t<88.48) return duo(t-73.85,s,2);
    return blend(duo(14.63,s,2),heart(s,ramp(t,89.48,92.16)),ramp(t,88.48,89.48));
  }
  function brightness(t,s) {
    const intro = s<0 ? 1 : .16+.84*ramp(t,.42,.56);
    const wink = hit(t,s<0?91.64:92.1,.19);
    return intro*(1-.94*windowed(t,61.99,62.33,.115))*(1+.2*rhythm(t)+.88*wink
      +.47*hit(t,s<0? .94:1.4)+.48*hit(t,1.86,.44));
  }
  function scaling(t,k) {
    const dial=windowed(t,40.5,47.4,.4);
    const drawing=windowed(t,56.81,62,.7)+ramp(t,88.48,89.48);
    const narrow=(1-k)*max(dial,drawing);
    return [k+.53*narrow,1-.42*narrow];
  }
  function world(t,s,k) {
    const [x,y] = position(max(0,t),s);
    const [sx,sy]=scaling(t,k);
    return [x*sx,max(floor,1.71+(y-1.71)*sy),max(0,floor-y)];
  }

  const vertex = `
    varying vec3 wp;
    varying vec2 uv0;
    void main() {
      uv0=uv;
      wp=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }`;
  const common = `
    varying vec3 wp;
    varying vec2 uv0;
    uniform vec3 amber, rose;
    uniform float t,k,bass,sun,flashA,flashB,clockFace,erase;
    const vec3 honey=vec3(1.,.51,.125);
    const vec3 cherry=vec3(1.,.115,.38);
    float hash(vec2 p){
      vec3 a=fract(vec3(p.xyx)*.1031);
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),u=fract(p);
      u=u*u*(3.-2.*u);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
    }
    float stripe(float a,float b,float w){return 1.-smoothstep(w,w*1.6,abs(a-b));}
    float weave(vec3 p){
      float a=p.x+.61*p.y-.42*p.z+.053*sin(1.7*t+p.y)+.08*cos(t*.76);
      float b=abs(fract(a*.32)-.5);
      float f=smoothstep(.04,.11,b)*(1.-smoothstep(.405,.50,b));
      return f*(.54+.14*sin(16.*a)+.15*sin(8.*a)+.13*sin(30.*a));
    }
    vec3 gleam(vec3 delta,vec3 tint,float power){
      vec2 v=vec2(delta.x,delta.y-delta.z);
      float r=length(vec3(delta.x,delta.y*.92,delta.z*.75))/(.72+.28*k);
      float d=r/(1.+.09*bass);
      float ring=1.-smoothstep(.006,.029,abs(d-.228));
      float a=atan(v.y+.0001,v.x);
      float edge=.169+.008*sin(a*5.+t*3.)+.005*cos(a*7.-t);
      float core=1.-smoothstep(edge-.047,edge+.042,d);
      float star=exp(-19.*abs(v.x)-2.5*abs(v.y))+exp(-33.*abs(v.y)-2.3*abs(v.x));
      return power*(tint*(.52*exp(-2.2*d)+.84*exp(-5.*d)+ring*.29+star*.23)
        +mix(tint,vec3(1.),.66)*core*1.12);
    }
    vec3 spots(){return gleam(wp-amber,honey,flashA)+gleam(wp-rose,cherry,flashB);}
  `;
  const room = common + `
    uniform bool isFloor;
    void main(){
      float y=wp.y-wp.z;
      float edge=abs(wp.x/k);
      float paper=noise(wp.xy*4.+wp.z)*.034+noise(wp.xy*30.+wp.z)*.026;
      vec3 col=mix(vec3(.092,.047,.146),vec3(.39,.14,.245),.56+.42*sin(.73*wp.x+.39*y));
      float light=weave(wp);
      col+=vec3(.39,.18,.11)*light*(.6+.4*sun);
      col+=vec3(.26,.065,.037)*exp(-1.4*abs(edge-3.68));
      col+=vec3(.18,.045,.02)*sun;
      col+=paper;
      if(isFloor){
        vec2 p=wp.xz*vec2(1.65,.23);
        float plank=floor(p.x);
        p.y+=hash(vec2(plank,1.));
        float seams=min(abs(fract(p.x)-.5)*-1.+.5,.5-abs(fract(p.y)-.5));
        float grain=noise(vec2(p.x*52.,p.y*6.));
        col=mix(col*.46,vec3(.095,.035,.121),.24);
        col+=vec3(.135,.052,.044)*(grain+hash(vec2(plank,0.)));
        col*=.47+.53*smoothstep(.0,.018,seams);
        col+=vec3(.72,.235,.12)*smoothstep(2.85,4.2,edge)*(.3+grain*.36)*exp(-.29*wp.z);
        col+=.3*exp(-wp.z*1.7)*(
          honey*exp(-3.*abs(wp.x-amber.x))*flashA+cherry*exp(-3.*abs(wp.x-rose.x))*flashB);
        // The last rays of daylight continue across the varnished boards.
        float shaft=wp.x/k+.92*wp.z-.92;
        float blinds=1.-smoothstep(.77,1.02,abs(mod(shaft,2.14)-1.07));
        float spill=smoothstep(2.9,4.1,abs(shaft))*(.33+.67*blinds)*exp(-.23*wp.z);
        col+=vec3(.61,.19,.096)*spill*(.48+.38*grain);
        col*=exp(-.18*wp.z);
      }else{
        float panel=max(edge/3.05,abs(y-1.96)/1.40);
        col+=vec3(.52,.27,.12)*(.29*stripe(panel,1.,.004)+.22*stripe(panel,.977,.003));
        col*=.55+.45*smoothstep(0.,.49,y-.42);
        vec2 v=(wp.xy-vec2(0.,1.71))/vec2(1.22*mix(k,1.,.53),1.07*mix(1.,k,.42));
        float r=length(v);
        float angle=atan(v.y,v.x+.00001)*1.909859;
        float mark=abs(fract(angle+.5)-.5);
        float dial=.56*stripe(r,1.14,.005)+.34*stripe(r,1.18,.0025)
          +stripe(r,1.,.064)*(1.-smoothstep(.009,.027,mark));
        col+=clockFace*vec3(1.,.67,.32)*(dial+.18*exp(-4.*abs(r-1.)));
        // A rotary dial loses its ten lights as the contacts disappear.
        if(erase>0.){
          vec2 dialUV=(wp.xy-vec2(0.,1.64))/vec2(mix(k,1.,.52),mix(1.,k,.44));
          float index=mod(atan(dialUV.x,dialUV.y+.00001)*1.59155+10.,10.);
          float id=floor(index+.5);
          float angle=id*.62831853;
          float d=distance(dialUV,vec2(sin(angle),cos(angle))*.92);
          float on=smoothstep(.0,.13,erase)*(1.-smoothstep(mod(id,10.),mod(id,10.)+1.,(erase-.2)*12.5));
          col+=vec3(.99,.52,.33)*on*(.83*stripe(d,.07,.009)+.33*exp(-12.*d));
        }
      }
      col+=spots();
      col+=(hash(floor(gl_FragCoord.xy))-.5)*.032;
      gl_FragColor=vec4(col,1.);
    }`;
  const fabric = common + `
    void main(){
      float f=uv0.x*31.416+.42*sin(uv0.y*4.+t);
      float pleat=.5+.38*sin(f)+.12*sin(2.*f+.84);
      vec3 c=mix(vec3(.17,.042,.137),vec3(.97,.371,.36),pleat*pleat);
      c+=vec3(.28,.158,.09)*pow(max(0.,sin(f+.42)),8.);
      c+=vec3(.87,.41,.13)*(stripe(uv0.x,.021,.006)+stripe(uv0.x,.046,.002));
      c+=.16*spots();
      gl_FragColor=vec4(c,.68+.23*(1.-pleat));
    }`;
  const glass = common + `
    uniform float side;
    void main(){
      vec2 p=uv0*2.-1.;
      vec2 view=normalize(cameraPosition-wp).xy;
      float r=length(p);
      float shine=side<0.?flashA:flashB;
      float a=.68*p.x+.79*p.y+.6*view.x+.32*sin(2.4*t+side);
      vec3 c=mix(vec3(.22,.094,.28),vec3(1.,.64,.52),smoothstep(-.82,.76,a));
      c+=vec3(.84,.72,.56)*(.63*stripe(a,.23,.09)+.53*stripe(a,.46,.024)+.34*stripe(a,-.52,.012));
      c+=vec3(.74,.37,.31)*smoothstep(.73,1.,r);
      c+=(side<0.?honey:cherry)*(.33+.56*exp(-5.*r))*shine;
      c+=.67*exp(-15.*abs(p.x)-2.*abs(p.y))+.76*exp(-17.*abs(p.y)-2.*abs(p.x));
      gl_FragColor=vec4(c,1.);
    }`;
  const beam = common + `
    uniform float side;
    void main(){
      float v=abs(uv0.x-.5)*2.;
      float fade=pow(1.-v,2.)*(.44+.56*uv0.y);
      float dust=.76+.13*sin(39.*v+1.6*t)+.11*sin(26.*v-t);
      float power=side<0.?flashA:flashB;
      gl_FragColor=vec4(side<0.?honey:cherry, power*dust*fade*.54);
    }`;

  function create({THREE:T,scene,camera}) {
    const vec = (x,y,z) => new T.Vector3(x,y,z);
    const val = value => ({value});
    const uniforms = {t:val(0), k:val(1), bass:val(0), sun:val(0), clockFace:val(0),erase:val(0),
      amber:val(vec()), rose:val(vec()), flashA:val(1), flashB:val(1)};
    const additive = {transparent:true, blending:T.AdditiveBlending, depthWrite:false};
    function material(fragmentShader,params={},options={}) {
      return new T.ShaderMaterial({vertexShader:vertex,fragmentShader,uniforms:{...uniforms,...params},
        side:T.DoubleSide,...options});
    }
    function put(parent,obj,x=0,y=0,z=0){
      obj.position.set(x,y,z);parent.add(obj);return obj;
    }
    const mesh=(parent,geo,mat,...p)=>put(parent,new T.Mesh(geo,mat),...p);
    const plane=(parent,w,h,mat,...p)=>mesh(parent,new T.PlaneGeometry(w,h),mat,...p);
    const solid=color=>new T.MeshBasicMaterial({color});
    const brass=new T.MeshStandardMaterial({color:0xffb257,roughness:.27,metalness:.55});
    const ivory=new T.MeshStandardMaterial({color:0xffefd7,roughness:.21,metalness:.29});
    const dark=solid(0x331627), trim=solid(0xb96745);
    const cube=new T.BoxGeometry();
    function box(root,mat,x,y,z,w,h,d){
      const o=mesh(root,cube,mat,x,y,z);
      o.scale.set(w,h,d);return o;
    }
    scene.background=new T.Color(0x1d1029);
    scene.add(new T.HemisphereLight(0xffe6ef,0xcb5d84,2.1));
    put(scene,new T.DirectionalLight(0xffecb2,3.8),-3,6,5);
    put(scene,new T.DirectionalLight(0xff7091,2.5),4,2,1);
    const wall=plane(scene,7.44,12,material(room,{isFloor:val(false)}),0,6+floor,0);
    plane(scene,60,24,material(room,{isFloor:val(true)}),0,floor,10).rotation.x=-Math.PI/2;
    const sill=box(scene,dark,0,.45,.035,7.4,.065,.07);
    const lip=box(scene,trim,0,.49,.06,7.4,.015,.022);

    // High apartment windows. A single painted texture for the distant skyline.
    let seed=414;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const canvas=document.createElement('canvas');
    canvas.width=2048;canvas.height=768;
    const ctx=canvas.getContext('2d');
    const sky=ctx.createLinearGradient(0,40,0,700);
    ['#42265f','#a54c81','#fa7c87','#ffbe82','#ffc686'].forEach((c,i)=>sky.addColorStop(i/4,c));
    ctx.fillStyle=sky;ctx.fillRect(0,0,2048,768);
    for(let i=0;i<140;i++){
      const x=random()*2048, y=150+random()*404;
      ctx.fillStyle=i%2?'#ffdfab27':'#c3325c1f';
      ctx.beginPath();ctx.ellipse(x,y,15+random()*154,1+random()*7,-.018,0,TAU);ctx.fill();
    }
    for(let layer=0;layer<3;layer++){
      for(let x=0;x<2048;){
        const w=17+random()*66,y=442+layer*66+136*random();
        ctx.fillStyle=['#d26877','#934462','#552a52'][layer];
        ctx.fillRect(x,y,w,768-y);ctx.fillRect(x+5,y-7,w*.52,9);
        if(random()>.58)ctx.fillRect(x+10,y-49,1.4,49);
        for(let j=x+5;j<x+w-6;j+=9) for(let l=y+9;l<767;l+=12) {
          ctx.fillStyle=random()>.79?'#ffe1a3b8':'#44124530';
          ctx.fillRect(j,l,4,6);
        }
        x+=w+2;
      }
    }
    ctx.lineWidth=2;ctx.strokeStyle='#461b41a8';
    for(let i=0;i<2;i++){
      ctx.beginPath();ctx.moveTo(0,220+i*37);
      ctx.quadraticCurveTo(1024,840-i*37,2048,232+i*64);ctx.stroke();
    }
    const skyline=new T.CanvasTexture(canvas);skyline.colorSpace=T.SRGBColorSpace;
    plane(scene,30,11.25,new T.MeshBasicMaterial({map:skyline}),0,3.75,-1.84);

    function windowFrame(s){
      const frame=put(scene,new T.Group());
      for(const x of [0,2.17,4.34,6.51]){
        box(frame,dark,s*x,4,0,.124,7.2,.19);
        box(frame,trim,s*x+.045,4,.098,.014,7.2,.012);
      }
      box(frame,dark,5*s,2.9,-.08,10,.088,.085);
      box(frame,dark,5*s,.68,0,10,.18,.4);
      box(frame,trim,5*s,.74,.214,10,.027,.02);
      const cloth=new T.PlaneGeometry(1,1,65,21);
      const curtain=mesh(frame,cloth,material(fabric,{}, {transparent:true,depthWrite:false}));
      curtain.frustumCulled=false;
      const pos=cloth.attributes.position,uv=cloth.attributes.uv;
      return function draw(t,k){
        frame.position.x=3.68*s*k;
        const draft=.17*sin(t*1.61+s)+.14*sin(t*.71)
          +.44*hit(t,18.48,1.6)+.28*hit(t,62.79,1.25);
        for(let i=0;i<pos.count;i++){
          const u=uv.getX(i),v=uv.getY(i),f=31.416*u+.42*sin(v*4+t);
          const fold=cos(f);
          const x=-.36+1.23*u+.55*sin(v*4.5+.23)+draft*(1-v)*sin(5*v+1);
          pos.setXYZ(i,s*x*(.54+.46*k),.52+6.6*v+.046*fold,
            .31+.16*fold+.21*sin(v*4+t*.6)+.21*(1-v));
        }
        pos.needsUpdate=true;
      };
    }

    // One articulated chain, bezel and cut-glass drop per mirror.
    const ball=new T.SphereGeometry(1,12,8), gem=new T.OctahedronGeometry(1);
    function pendant(s){
      const mat=s<0?brass:ivory;
      const arm=put(scene,new T.Group());
      const head=put(arm,new T.Group(),0,-3.35,0);
      box(arm,mat,0,-1.68,0,.011,3.36,.011);
      for(let i=0;i<11;i++)mesh(arm,ball,mat,0,-2.84+i*.243,0).scale.setScalar(i%3?.022:.039);
      mesh(head,new T.CylinderGeometry(.42,.42,.071,64),dark).rotation.x=Math.PI/2;
      mesh(head,new T.CircleGeometry(.399,64),material(glass,{side:val(s)}),0,0,.038);
      for(const [r,d,z] of [[.408,.023,.043],[.445,.007,.029],[.384,.005,.046]]){
        mesh(head,new T.TorusGeometry(r,d,8,64),mat,0,0,z);
      }
      for(let i=0;i<12;i++){
        const a=i/12*TAU;
        mesh(head,ball,mat,.447*sin(a),.447*cos(a),.033).scale.setScalar(i%3?.014:.029);
      }
      mesh(head,new T.TorusGeometry(.064,.013,6,20),mat,0,.483,.01);
      const jewel=put(head,new T.Group(),0,-.441,0);
      box(jewel,mat,0,-.088,0,.009,.176,.009);
      mesh(jewel,gem,mat,0,-.236,0).scale.set(.066,.14,.066);
      const ray=plane(scene,1,1,material(beam,{side:val(s)},additive));
      ray.frustumCulled=false;
      const origin=vec(),width=vec(),eye=vec(),axis=vec(),p=vec();
      return function draw(t,k,b,goal){
        const q=sin(t*2.6+s)*.043 + s*(hit(t,18.49,.86)*sin(8*(t-18.49))*.16 + .036*b);
        arm.position.set(s*(2.47-.43*(1-k))*k,6.05+.19*s,1.45);
        arm.rotation.z=k*(q+.052*sin(1.05*t+s));
        head.scale.setScalar(.41+.59*k);
        head.rotation.y=-s*.44+goal.x*.08+.14*sin(t*2.7);
        head.rotation.x=.22+.14*(goal.y-1.6);
        jewel.rotation.z=-q*2+.16*sin(4*t+s);
        head.localToWorld(origin.set(0,0,.061));
        width.crossVectors(axis.subVectors(goal,origin),eye.subVectors(camera.position,origin)).normalize();
        const pos=ray.geometry.attributes.position;
        for(let i=0;i<4;i++){
          p.copy(i<2?origin:goal).addScaledVector(width,(i%2?1:-1)*(i<2?.085:.25));
          pos.setXYZ(i,p.x,p.y,p.z+.014);
        }
        pos.needsUpdate=true;
      };
    }

    // Ribbons are reconstructed on seek, including the unfinished first outline.
    function ribbon(s,outline){
      const count=outline?90:22;
      const geometry=new T.PlaneGeometry(1,1,1,count);
      const mat=material(common+`
        uniform float side,opacity;
        void main(){
          float r=2.*abs(uv0.x-.5);
          float power=(.68*exp(-4.*r)+.77*exp(-22.*r))*opacity;
          vec3 color=side<0.?honey:cherry;
          gl_FragColor=vec4(color+.28*exp(-15.*r),power*${outline?'1.':'uv0.y'});
        }`,{side:val(s),opacity:val(1)},additive);
      const strip=mesh(scene,geometry,mat);
      strip.frustumCulled=false;
      const pos=geometry.attributes.position;
      return function draw(t,k){
        const ending=t>88;
        const amount=ending?ramp(t,89.48,92.16):.8*ramp(t,56.82,61.94);
        const drive=windowed(t,11,15.77)+windowed(t,70.08,74.85)+windowed(t,84.85,89.62);
        const opacity=outline?(ending?1:1-ramp(t,61.97,62.27))*ramp(amount,0,.14)
          :brightness(t,s)*(.56+.49*drive);
        strip.visible=opacity>.001;
        if(!strip.visible)return;
        mat.uniforms.opacity.value=opacity;
        let x0=0,y0=0;
        const [sx,sy]=scaling(t,k);
        for(let i=-1;i<=count;i++){
          const u=i/count;
          const [x,y]=outline?heart(s,amount*(1-u)):position(max(0,t-u*(.36+.32*drive)),s);
          const dx=sx*x-x0,dy=1.71+(y-1.71)*sy-y0;
          x0=x*sx;y0=1.71+(y-1.71)*sy;
          if(i<0)continue;
          const w=(outline?.115:.095*(1-u))/max(.0001,Math.hypot(dx,dy));
          for(let j=0;j<2;j++){
            const l=j?w:-w, h=y0+dx*l;
            pos.setXYZ(2*i+j,x0-dy*l,max(floor,h)+.008,max(0,floor-h)+.009);
          }
        }
        pos.needsUpdate=true;
      };
    }

    const dust=new T.BufferGeometry(),seeds=[];
    for(let i=0;i<640;i++)seeds.push((random()-.5)*17,random()*7-.5,random()*6);
    dust.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
    const glitter=new T.Points(dust,new T.ShaderMaterial({
      uniforms,...additive,
      vertexShader:`
        uniform float t;
        uniform vec3 amber,rose;
        varying float glow;
        void main(){
          vec3 p=position;
          p.x+=.23*sin(.7*t+p.z*12.);
          p.y+=.21*cos(.86*t+p.x*4.);
          float nearSpot=min(length(p-amber),length(p-rose));
          glow=(.2+.65*exp(-nearSpot))*(.55+.45*sin(t*1.7+p.z*70.));
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
          gl_PointSize=1.6+glow*7.+.11*p.z*p.z;
        }`,
      fragmentShader:`
        varying float glow;
        void main(){
          vec2 uv=gl_PointCoord-.5;
          gl_FragColor=vec4(1.,.73,.47,glow*exp(-dot(uv,uv)*16.));
        }`
    }));
    scene.add(glitter);
    const frames=[windowFrame(-1),windowFrame(1)],pendants=[pendant(-1),pendant(1)];
    const trails=[ribbon(-1,false),ribbon(1,false),ribbon(-1,true),ribbon(1,true)];

    return ({time,aspect})=>{
      const t=min(time,92.369),k=min(1,aspect/.9),b=rhythm(t);
      const a=uniforms.amber.value.fromArray(world(t,-1,k));
      const r=uniforms.rose.value.fromArray(world(t,1,k));
      const portrait=clamp((1-aspect)*1.8);
      const drive=windowed(t,11.93,15.56,1.08)+windowed(t,71,74.64,1.08)+windowed(t,85.78,88.59,.98);
      const clock=windowed(t,40.5,47.41,.4);
      const detail=windowed(t,7.83,9.12,1.43)+windowed(t,28.28,31.9,1.25)
        +windowed(t,55.8,62.02,.91)+windowed(t,65.35,68.18,1.37)+windowed(t,89.88,93,1.24);
      const follow=windowed(t,18.64,25.55,.84)+windowed(t,33.2,39.6,.65)+windowed(t,48.07,54.64,.72);
      const focus=(a.x+r.x)*.5;
      const angle=k*(1.72*sin(t*.31)+1.15*sin(t*.72))*follow + drive*1.52*k;
      const aim=drive*.64*focus + follow*(a.x*.18+focus*.36);
      const close=(detail*.93+clock*.79+follow*.52+drive*.61)*(1-.55*portrait);
      // The first falling then rising notes rack from each source into the room.
      const inspect=(1-ramp(t,1.47,3.01))+windowed(t,25.53,26.77,.94);
      const side=t<3.01?2*ramp(t,.37,1.18)-1:-1;
      camera.position.set(angle+aim,3.54+2.42*drive+.33*follow,12.18-2.33*close);
      camera.fov=42-5.3*close;
      const target=vec(aim,.02+.45*close-.72*drive,drive*1.18);
      if(inspect>0){
        camera.position.lerp(vec(side*4.76*k,3.31,7.23+portrait*1.56),inspect);
        camera.fov-=inspect*6;
        target.lerp(vec(side*2.23*k,2.2+.19*side,1.38),inspect);
      }
      camera.lookAt(target);
      uniforms.t.value=t;uniforms.k.value=k;uniforms.bass.value=b;
      uniforms.sun.value=ramp(t,7,10)*(1-ramp(t,11,16))+.62*clock+.83*ramp(t,77,92);
      uniforms.flashA.value=brightness(t,-1);uniforms.flashB.value=brightness(t,1);
      uniforms.clockFace.value=clock;
      const deletion=t<18?15.92:t<77?75:89.77;
      uniforms.erase.value=ramp(t,deletion-.51,deletion+1.54);
      wall.scale.x=k;sill.scale.x=lip.scale.x=7.4*k;
      frames.forEach(f=>f(t,k));
      pendants[0](t,k,b,a);pendants[1](t,k,b,r);
      trails.forEach(f=>f(t,k));
    };
  }

  function paint(c,w,h,t){
    const W=min(w*.16,h*.112),H=h*.108;
    const bg=c.createLinearGradient(0,0,0,h);
    ['#25102d','#84314a','#431834','#180e22'].forEach((v,i)=>bg.addColorStop(i/3,v));
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    c.fillStyle='#ffae7720';
    for(let j=-5;j<6;j++){
      const x=w/2+W*(j*1.8+.11*sin(t*1.2));
      c.beginPath();c.moveTo(x,0);c.lineTo(x+W,0);c.lineTo(x-W,h*.55);c.lineTo(x-2*W,h*.55);c.fill();
    }
    const point=([x,y])=>[w/2+x*W,h*.51-(y>=floor?y:floor+(y-floor)*.36)*H];
    for(const s of [-1,1]){
      const [x,y]=point(position(t,s));
      const X=w/2+s*2.35*W+W*.13*sin(t*2.4+s),Y=h*.19+s*H*.21;
      const color=s<0?'#ffb03d':'#ff4575';
      c.strokeStyle='#ffdfab';c.lineWidth=1.4;
      c.beginPath();c.moveTo(X,0);c.lineTo(X,Y);c.stroke();
      c.fillStyle=color;c.beginPath();c.arc(X,Y,W*.36,0,TAU);c.fill();c.stroke();
      c.globalAlpha=min(1,brightness(t,s));c.strokeStyle=color+'63';
      c.beginPath();c.moveTo(X,Y);c.lineTo(x,y);c.stroke();
      if(windowed(t,56.82,62.15,.04)||t>89.48){
        const n=t>89?ramp(t,89.48,92.16):.8*ramp(t,56.82,61.94);
        c.strokeStyle=color;c.lineWidth=2.5;c.beginPath();
        for(let i=0;i<=80;i++)c.lineTo(...point(heart(s,n*i/80)));
        c.stroke();
      }
      const g=c.createRadialGradient(x,y,0,x,y,W*1.34);
      g.addColorStop(0,'#fff');g.addColorStop(.14,'#fff9ce');g.addColorStop(.24,color);
      g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-2*W,y-2*W,4*W,4*W);
      c.globalAlpha=1;
    }
  }
  GiftScenes.register('t14',{lyricOffset:false,shade:false,stillTime:91.55,create,paint});
})();
