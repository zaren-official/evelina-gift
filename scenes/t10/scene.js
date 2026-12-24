// Вдыхаю · Стеклянный сад
(() => {
  const tau = 2 * Math.PI;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x));
  const mix = (a,b,f) => a + (b-a)*f;
  const keys = (t, points) => {
    for (let i=1; i<points.length; i++) {
      const [a,x] = points[i-1], [b,y] = points[i];
      if (t <= b) return mix(x,y,ease((t-a)/(b-a)));
    }
    return points.at(-1)[1];
  };

  // Пауза перед первым ударом, сгущение воздуха и два разных прохода через стекло.
  function score(t) {
    const ramp = (a,b) => ease((t-a)/(b-a));
    const gate = (a,b,c,d) => ramp(a,b)*(1-ramp(c,d));
    const pulse = (a,decay=.65) => t<a ? 0 : (1-Math.exp(-45*(t-a)))*Math.exp(-(t-a)/decay);
    const breath = gate(10.65,11.97,12.12,13.83) + gate(55.84,57.15,57.31,59);
    const ice = gate(16.52,18.05,19.18,20.72)+gate(61.7,63.23,64.36,66.45);
    const closed = gate(19.2,20.08,22.17,25.62)+gate(64.38,65.27,69.36,75.2);
    const frost = ramp(16.8,18.4)*.45 - ramp(28,38)*.33 + ramp(55.53,57.83)*.37 + ramp(61.55,63.34)*.51;
    const dark = gate(35.64,36.57,37.28,38.66) + gate(41.47,43.35,47.02,52.4);
    const sleep = gate(27.25,28.46,28.83,30.26) + gate(72.43,73.64,74.01,75.44);
    const flash = pulse(18.14)+pulse(55.55,.29)+pulse(63.32)+pulse(88.1,.09)+pulse(88.29,.09)+pulse(88.46,.12)+pulse(90.07,.42);
    const beat = [5.26,11.36,12.42,14.18,17,18.07,19.83,22.65,25.47,28.3,31.12,
      39.59,42.41,45.24,48.06,50.89,53.71,56.53,57.59,59.35,62.18,63.24,65,
      67.83,70.65,73.47,76.3,79.12,80.18,80.89,81.95,84.77,85.83,86.54,87.59]
      .reduce((v,a) => v+pulse(a,.24),0);
    const show = keys(t,[[0,.44],[5.3,.7],[9.9,.45],[10.85,.32],[11.74,.94],[13.74,.74],
      [16.5,.58],[18.18,1],[19.25,1],[20.26,.06],[22.08,.12],[24.38,.68],[27.2,.46],
      [30.55,.7],[32.82,.4],[35.55,.75],[36.61,.12],[39.66,.84],[43.64,.21],[49.3,.28],
      [52.6,.47],[55.49,.2],[56.91,1],[59.6,.68],[63.42,1],[64.4,.93],[65.39,.02],
      [69.55,.08],[72.12,.52],[73.8,.26],[76.1,.68],[79,.46],[84.78,.34],[90,.21],[93,.08]]);
    return {breath, ice, closed, frost, dark, sleep, flash, beat, show,
      spark: pulse(.08)+pulse(.78)+pulse(1.55)+pulse(2.58)+pulse(3.28)+pulse(4.61),
      lights:gate(21.9,22.78,24.8,27.23)+gate(67.08,67.96,69.98,72.41),
      pane: .68*gate(-1,0,11.59,13.77)+.6*gate(24.4,26.4,31.22,33.2)
          +.86*gate(34.85,36.48,37.38,40)+gate(49.76,55.55,56.96,59.51)+.74*ramp(85,92),
      drain: gate(12,13.63,14,15)+gate(24.9,27.24,31.3,33.5)+gate(37.8,39.95,40,41)
        +gate(57.18,59.36,60,61)+ramp(88,92.4),
      fade: ramp(90.11,94.5), end:ramp(78,90.16)};
  }

  // Бумажный запасной вид при недоступном WebGL.
  function paint(c,w,h,t) {
    const s = score(t), u = Math.min(w*.27,h*.17);
    const sky = c.createRadialGradient(w*.5,h*.31,0,w*.5,h*.37,h*.72);
    sky.addColorStop(0,'#548c7d'); sky.addColorStop(.52,'#103a3c'); sky.addColorStop(1,'#060d1b');
    c.fillStyle=sky; c.fillRect(0,0,w,h);
    c.translate(w*.5,h*.34); c.scale(u,u);
    c.lineWidth=.035; c.strokeStyle='#082227';
    for(let i=1;i<=5;i++){
      c.beginPath(); c.arc(0,.8,i*.75,Math.PI,tau); c.stroke();
    }
    c.fillStyle='#174435'; c.fillRect(-.04,0,.08,4);
    for(const side of [-1,1]){
      c.save(); c.scale(side,1); c.rotate(-.16*s.breath);
      c.beginPath(); c.moveTo(0,1.35); c.quadraticCurveTo(.6,.47,1.48,.78);
      c.quadraticCurveTo(.65,1.57,0,1.35); c.fill(); c.restore();
    }
    for(let i=18;i>=1;i--){
      c.save(); c.rotate(i*2.4+.12*Math.sin(.63*t));
      const len=(.4+i*.04)*(.48+s.show*.52);
      const g=c.createLinearGradient(0,0,0,-len);
      g.addColorStop(0,'#44132f'); g.addColorStop(1,s.frost>.7?'#b8ebfc':'#ff8295');
      c.fillStyle=g; c.beginPath(); c.ellipse(0,-len*.51,len*.35,len*.55,0,0,tau); c.fill();
      c.restore();
    }
    c.fillStyle='#aef5ff'; c.beginPath(); c.arc(0,0,.24*s.ice,0,tau); c.fill();
    c.fillStyle='rgba(5,13,26,'+s.fade*.8+')'; c.fillRect(-w/u,-h/u,2*w/u,2*h/u);
  }

  // Окно перед камерой. Один проход по пирамиде текстуры даёт преломление,
  // рассеяние на запотевшем стекле и мягкий ореол вокруг ярких деталей.
  const windowShader = `
    varying vec2 vUv;
    uniform sampler2D viewMap;
    uniform float aspect, time, pane, breath, drain, fade, dark, flash;
    float hash(vec2 p) {
      vec3 a = fract(p.xyx*vec3(.1031,.103,.0973));
      a += dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    vec4 drops(vec2 p,float count,float seed) {
      vec2 uv=p*count+seed;
      float column=floor(uv.x);
      float r=hash(vec2(column,seed));
      uv.y += r*20.+drain*(1.2+3.4*r)+.035*time*r;
      vec2 id=floor(uv);
      float h=hash(id);
      vec2 q=fract(uv)-.5;
      q.x+=.155*sin(14.*r+uv.y*.8)+.22*(h-.5)*(1.-drain);
      q.y+=.23*(h-.5);
      q.y*=.9-.33*drain;
      float size=.035+.17*h*h;
      float d=length(q)/size;
      float mask=1.-smoothstep(.82,1.,d);
      float trail=drain*(1.-smoothstep(.002,.021+.032*r,abs(q.x)))*(.39+.36*r+.22*sin(uv.y*8.));
      float glint=1.-smoothstep(.04,.31,length(q/size-vec2(-.34,.42)));
      return vec4(q/size*mask+vec2(trail*q.x*12.,0.),mask+trail,glint+.16*mask*pow(d,3.)+trail*.15);
    }
    void main() {
      vec2 uv=vUv, p=(uv-vec2(.5,.64))*vec2(aspect,1.);
      vec4 drop=vec4(0.);
      float fog=0.;
      if(pane>.001){
        vec2 glass=p*(1.+breath*.42-.47*drain);
        drop=(drops(glass,10.,3.1)+drops(glass,24.,1.4)*.65+drops(glass,51.,.7)*.32)*pane;
        fog=pane*(.24+.58*smoothstep(.04,.53,length(p)))*(1.-clamp(drop.z,0.,1.));
        fog*=.78+.22*sin(16.*p.x+sin(p.y*8.+time*.42));
      }
      vec2 sampleUv=uv-.038*drop.xy/vec2(aspect,1.);
      vec3 col=textureLod(viewMap,sampleUv,0.).rgb;
      vec3 diffuse=textureLod(viewMap,uv,4.).rgb;
      vec3 halo=textureLod(viewMap,uv,6.).rgb;
      col=mix(col,diffuse+.105*vec3(.64,.9,1.),fog);
      col+=.15*diffuse+.24*halo+drop.w*vec3(.48,.71,.76);
      col*=1.-.19*drop.z;
      col*=1.-.52*smoothstep(.3,.76,length(uv-vec2(.5,.56)));
      col*=.98-.5*dark+.34*flash;
      col*=1.-.84*(1.-smoothstep(.21,.56,uv.y));
      col=mix(col,vec3(.002,.006,.012),fade*.97);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(hash(gl_FragCoord.xy)-.5)*.021;
    }`;

  // Контур, тонкие прожилки и рифлёная кромка лепестка.
  const petalShader = `
    varying vec2 vUv;
    varying vec3 vNormal, vEye;
    uniform float frost, beat, glow;
    void main(){
      vec3 n=normalize(vNormal);
      vec3 e=normalize(vEye);
      vec2 uv=vUv;
      float x=uv.x*2.-1., y=uv.y;
      float v=x*(31.+8.*y)+sin(y*6.+x*3.)*.52;
      float ribs=.5+.5*cos(v*3.+sin(v*1.7));
      float silk=.5+.5*cos(v*9.+sin(y*5.));
      float rim=pow(1.-abs(dot(n,e)),2.);
      float light=.25+.75*abs(dot(n,normalize(vec3(-.6,.85,.58))));
      float edge=smoothstep(.91,1.,y)+.44*smoothstep(.91,1.,abs(x));
      float tint=clamp(.05+.92*y+.08*cos(v)+.07*ribs,0.,1.);
      vec3 rose=mix(vec3(.05,.001,.012),vec3(.94,.068,.19),pow(tint,1.7));
      rose=mix(rose,vec3(1.,.4,.36),smoothstep(.74,1.1,tint)*.63);
      vec3 glass=mix(vec3(.007,.026,.07),vec3(.26,.76,.98),tint*tint);
      float ice=smoothstep(.0,.36,frost*1.4-y+.09*cos(v)+.04*silk);
      vec3 base=mix(rose,glass,ice);
      vec3 c=base*light*(.67+.22*ribs+.08*silk+.11*beat);
      c+=mix(vec3(1.,.47,.36),vec3(.68,.95,1.),ice)*(.26*rim+.59*edge)*tint;
      c+=vec3(.04,.16,.29)*glow*pow(1.-y,2.);
      gl_FragColor=vec4(c,1.);
    }`;

  function create({THREE:T,scene,camera,renderer,own}) {
    let seed=3819;
    const random=()=> (seed=seed*16807%2147483647)/2147483647;
    const V=(...xyz)=>new T.Vector3(...xyz);
    const world=new T.Scene();
    world.background=new T.Color(0x10363e);
    world.fog=new T.FogExp2(0x12363e,.048);
    // Вложенная сцена остаётся доступной обходу ресурсов в GiftScenes.
    scene.add(world);
    const target=own(new T.WebGLRenderTarget(1,1,{
      minFilter:T.LinearMipmapLinearFilter, generateMipmaps:true
    }));
    target.texture.generateMipmaps=true;
    const uniforms={viewMap:{value:target.texture}};
    for(const k of ['aspect','time','pane','breath','drain','fade','dark','flash']) uniforms[k]={value:0};
    const screen=new T.Mesh(new T.PlaneGeometry(2,2), new T.ShaderMaterial({
      uniforms,depthTest:false,depthWrite:false,
      vertexShader:`varying vec2 vUv;
        void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:windowShader
    }));
    screen.frustumCulled=false;
    scene.add(screen);

    function add(parent,object,x=0,y=0,z=0){
      object.position.set(x,y,z); parent.add(object); return object;
    }
    const group=(parent,...pos)=>add(parent,new T.Group(),...pos);
    const mesh=(parent,geo,mat,...pos)=>add(parent,new T.Mesh(geo,mat),...pos);
    const basic=(color,opts={})=>new T.MeshBasicMaterial({color,...opts});
    const satin=(color,shine=28,spec=0x516269)=>new T.MeshPhongMaterial({
      color,side:T.DoubleSide,shininess:shine,specular:spec
    });
    const tube=(parent,path,r,mat,segments=24)=>mesh(parent,
      new T.TubeGeometry(new T.CatmullRomCurve3(path),segments,r,7),mat);
    const brass=satin(0xb07c49,65,0xffd995);
    const iron=satin(0x0b2228,62,0x596268);
    const stemMat=satin(0x23604a);
    const gold=basic(0xffcc88);
    const key=add(world,new T.DirectionalLight(0xffe6bd,2.1),-5,7,3);
    add(world,new T.HemisphereLight(0xc5fff7,0x354456,1.22));
    add(world,new T.DirectionalLight(0x6fffe3,2.6),2,3,-4);
    const cold=add(world,new T.PointLight(0x8cddff,0,5),0,1.4,1.2);

    // Высокие чугунные пролёты и медные переплёты.
    const sky=mesh(world,new T.SphereGeometry(58,32,18),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,
      uniforms:{cold:{value:0}},
      vertexShader:`varying vec3 dir; void main(){dir=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 dir; uniform float cold;
        void main(){
          vec3 d=normalize(dir);
          float haze=exp(-3.9*length(d.xy-vec2(-.14,.11)));
          vec3 c=mix(vec3(.006,.034,.05),vec3(.095,.41,.305),haze*1.65);
          c+=vec3(.68,.46,.18)*pow(haze,4.);
          gl_FragColor=vec4(mix(c,c.bgr*vec3(.34,.79,2.4)+vec3(.003,.015,.07),cold*.65),1.);
        }`
    }));
    sky.renderOrder=-10;
    const archPath=(r,z)=>Array.from({length:35},(_,i)=>{
      const a=i/34*Math.PI; return V(r*Math.cos(a),.25+r*Math.sin(a),z);
    });
    for(const z of [-2.7,-6.9,-11.1,-15.3]){
      tube(world,archPath(5,z),.106,iron,44);
      tube(world,archPath(4.85,z),.024,brass,44);
      for(const sign of [-1,1])tube(world,[V(sign*5,-5,z),V(sign*5,.25,z)],.1,iron,2);
    }
    for(let i=0;i<13;i++){
      const a=i*Math.PI/12,x=5*Math.cos(a),y=.25+5*Math.sin(a);
      tube(world,[V(x,y,-16),V(x,y,4)],.032,iron,2);
    }
    for(const x of [-9,-7,-5,-3,-1,1,3,5,7,9])
      tube(world,[V(x,-5,-9),V(x,8,-9)],.041,iron,2);
    for(const y of [-2,.45,3.8])tube(world,[V(-17,y,-9),V(17,y,-9)],.048,iron,2);
    for(const x of [-3.34,3.34]){
      const pillar=group(world,x,-2,-1.92);
      for(const dx of [-.09,.09])tube(pillar,[V(dx,-2,0),V(dx,5,0)],.046,iron,2);
      for(const y of [1,1.16,4.71,4.84])mesh(pillar,new T.CylinderGeometry(.17,.17,.07,12),brass,0,y,0);
      tube(pillar,[V(0,5,0),V(-x*.15,5.92,0),V(-x*.73,6.6,0),V(-x,6.6,0)],.054,iron);
    }

    // Размытые лампы, пыльца и отражения в глубине стеклянного зала.
    function texture(stops){
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=96;
      const ctx=canvas.getContext('2d');
      const g=ctx.createRadialGradient(48,48,0,48,48,48);
      stops.forEach(([p,a])=>g.addColorStop(p,'rgba(255,255,255,'+a+')'));
      ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
      return new T.CanvasTexture(canvas);
    }
    const glowMap=texture([[0,1],[.09,.73],[.24,.32],[.55,.085],[1,0]]);
    const orbMap=texture([[0,.37],[.66,.42],[.79,.65],[1,0]]);
    function sprite(parent,map,color,opacity,size,...p){
      const o=add(parent,new T.Sprite(new T.SpriteMaterial({
        map,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false
      })),...p);
      o.scale.setScalar(size);
      return o;
    }
    const lamps=[];
    for(let i=0;i<32;i++){
      const side=i%2?1:-1;
      const x=side*(1.55+random()*5), y=-1+random()*5.4,z=-2.68-random()*9;
      const lamp=group(world,x,y,z);
      if(i<14){
        tube(lamp,[V(),V(0,7,0)],.008,iron,2);
        mesh(lamp,new T.SphereGeometry(.052,10,7),gold);
      }
      lamps.push(sprite(lamp,glowMap,i%3?0xffb565:0x80fff1,.6,1+random()*.8));
      sprite(lamp,orbMap,0xffcf95,.55,.09+random()*.29);
    }
    const dial=group(world,0,1.48,-2.16);
    const rimLight=basic(0xffcd86,{transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending});
    for(const r of [1.84,1.895]) mesh(dial,new T.TorusGeometry(r,.008,5,148),rimLight);
    const ticks=new T.InstancedMesh(new T.OctahedronGeometry(1),rimLight,60);
    dial.add(ticks);
    const tick=new T.Object3D();
    for(let i=0;i<60;i++){
      const a=i/60*tau;
      tick.position.set(-1.78*Math.sin(a),1.78*Math.cos(a),0);
      tick.rotation.z=a;
      tick.scale.set(i%5?.011:.029,i%5?.028:.099,.01);
      tick.updateMatrix();ticks.setMatrixAt(i,tick.matrix);
    }
    const dustGeo=new T.BufferGeometry(), dust=[];
    for(let i=0;i<500;i++) dust.push(random()*16-8,random()*9-4,random()*8-6);
    dustGeo.setAttribute('position',new T.Float32BufferAttribute(dust,3));
    const motes=add(world,new T.Points(dustGeo,new T.PointsMaterial({
      map:orbMap,color:0xffe6af,size:.038,transparent:true,depthWrite:false,opacity:.62,blending:T.AdditiveBlending
    })));

    // Поверхность из продольных колец, с явно заданными UV для жилок.
    function patch(nx,ny,pos){
      const p=[],uv=[],index=[];
      for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){
        const a=j*(nx+1)+i;
        p.push(...pos(i/nx*2-1,j/ny)); uv.push(i/nx,j/ny);
        if(i<nx&&j<ny) index.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1);
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setIndex(index); g.computeVertexNormals(); return g;
    }
    const leafGeo=patch(8,18,(x,y)=>[
      x*.235*Math.pow(Math.sin(y*Math.PI),.75),
      y,
      .21*Math.sin(y*3.82)+.09*Math.abs(x)*Math.sin(Math.PI*y)+.03*x*y
    ]);
    const foliage=satin(0x0d493b,43,0x23665c);
    const border=satin(0x092e2c,22,0x0b282b);
    const undergrowth=new T.InstancedMesh(leafGeo,border,390);
    world.add(undergrowth);
    const dummy=new T.Object3D();
    for(let i=0;i<390;i++){
      const side=i%2?1:-1, z=.25-random()*10;
      dummy.position.set(side*(2.54+random()*5.85),-3.1+random()*2.9,z);
      dummy.rotation.set(random()*.86-.43,random()*2.5-1.25,random()*2.7-1.35);
      dummy.scale.setScalar(.72+random()*1.58);
      dummy.updateMatrix(); undergrowth.setMatrixAt(i,dummy.matrix);
    }

    // Круглый столик, ребристая ваза и маленькая пустая рамка с обложки.
    const table=group(world,0,-1.62,0);
    mesh(table,new T.CylinderGeometry(2.03,1.98,.14,80),satin(0x0e1920,86),0,-.07);
    mesh(table,new T.CylinderGeometry(2.04,2.04,.025,80),brass,0,-.08);
    mesh(table,new T.CylinderGeometry(.13,.085,3.8,20),iron,0,-2);
    const vaseProfile=[[.3,.01],[.35,.04],[.37,.15],[.39,.66],[.35,.84],[.2,1.06],[.18,1.23],[.22,1.26],[.22,1.31],[.17,1.31]];
    const vase=new T.LatheGeometry(vaseProfile.map(([x,y])=>new T.Vector2(x,y)),112);
    const vp=vase.attributes.position;
    for(let i=0;i<vp.count;i++){
      const k=1+.026*Math.cos(Math.atan2(vp.getX(i),vp.getZ(i))*28);
      vp.setXYZ(i,vp.getX(i)*k,vp.getY(i),vp.getZ(i)*k);
    }
    vase.computeVertexNormals();
    mesh(table,vase,satin(0x126455,90,0xafffee));
    for(const [r,y] of [[.22,1.295],[.19,1.17],[.35,.065]])
      mesh(table,new T.TorusGeometry(r,.013,6,56),brass,0,y,0).rotation.x=Math.PI/2;
    const frame=group(table,.95,.52,.06);
    frame.rotation.set(-.24,-.22,-.07);
    mesh(frame,new T.BoxGeometry(.78,1.04,.072),brass);
    mesh(frame,new T.BoxGeometry(.7,.96,.08),iron);
    mesh(frame,new T.BoxGeometry(.63,.89,.085),satin(0x101a2d,75));
    const echo=sprite(frame,glowMap,0x81efff,.1,.76,0,0,.07);
    const star=group(frame,0,0,.08);
    const reflectedLight=basic(0xffdfad,{fog:false});
    for(const angle of [0,Math.PI/2]){
      const ray=mesh(star,new T.OctahedronGeometry(1),reflectedLight);
      ray.scale.set(.018,.19,.018); ray.rotation.z=angle;
    }
    const petalGeo=patch(26,22,(x,y)=>{
      const w=.493*(.05+Math.pow(Math.sin(Math.PI*.98*y),.55))*(.5+.66*y);
      const ripples=Math.sin(14*x+2*y)+.42*Math.cos(23*x-y*3);
      return [x*w+.049*y*y,y*(1-.12*x*x)+.014*ripples*y**4,
        -.105*Math.sin(y*3.6)+.125*x*x*y+.022*ripples*y*y+.04*y**4];
    });
    const petals=new T.ShaderMaterial({
      side:T.DoubleSide,
      uniforms:{frost:{value:0},beat:{value:0},glow:{value:0}},
      vertexShader:`varying vec2 vUv; varying vec3 vNormal, vEye;
        void main(){
          vUv=uv; vNormal=normalMatrix*normal;
          vec4 p=modelViewMatrix*vec4(position,1.);
          vEye=-p.xyz; gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:petalShader
    });
    const filament=satin(0xffb76b,36,0xffe088);
    const bead=new T.SphereGeometry(.021,7,5);
    const thread=new T.CylinderGeometry(.004,.008,1,5);
    const up=V(0,1,0);
    function flower(x,y,z,scale,turn){
      const head=group(world,x,y,z);
      head.scale.setScalar(scale);
      tube(world,[V(x*.03,-.57,0),V(x*.14,-.12,.01),V(x*.8-.24*scale,y*.54,z-.12),V(x,y,z)],.045*scale,stemMat);
      const petalsList=[];
      for(const [row,n] of [10,8,6].entries())for(let j=0;j<n;j++){
        const hinge=group(head,0,0,.045*row);
        hinge.rotation.z=tau*j/n+row*1.73+random()*.1;
        const blade=mesh(hinge,petalGeo,petals,0,.173-.017*row,0);
        blade.scale.set(1.02-row*.095,1.02-row*.19+random()*.08,1);
        petalsList.push({blade,row,phase:j*2.39+row});
      }
      mesh(head,new T.SphereGeometry(.2,18,14),satin(0x7f3037)).scale.z=.65;
      const anthers=group(head);
      const tips=new T.InstancedMesh(bead,gold,34);
      const threads=new T.InstancedMesh(thread,filament,34);
      anthers.add(tips,threads);
      for(let i=0;i<34;i++){
        const a=i*2.4,r=.19+random()*.125;
        const tip=V(r*Math.sin(a),r*Math.cos(a),.2+random()*.17);
        tips.setMatrixAt(i,new T.Matrix4().makeTranslation(...tip.toArray()));
        dummy.position.copy(tip).multiplyScalar(.5);
        dummy.scale.set(1,tip.length(),1);
        dummy.quaternion.setFromUnitVectors(up,tip.normalize());
        dummy.updateMatrix();
        threads.setMatrixAt(i,dummy.matrix);
      }
      return {head,petalsList,turn,anthers};
    }
    const flowers=[flower(0,1.34,.08,1,.04),flower(-1.23,.81,-.31,.58,-.58),flower(1.13,1.79,-.62,.51,.59)];
    const leaves=[];
    for(let i=0;i<12;i++){
      const side=i%2?1:-1, y=-.35+(i%6)*.115;
      const g=group(world,side*(i<6?.04:.15),y,-.06);
      g.rotation.y=side*(i<6?.24:-.7)+random()*.48;
      const blade=mesh(g,leafGeo,foliage);
      blade.scale.set(.82,.87+random()*.64,1.07);
      tube(g,[V(0,0,.005),V(0,.35,.33),V(0,.65,.25),V(0,1,-.2)].map(v=>V(0,v.y*blade.scale.y,v.z)),.008,stemMat,10);
      leaves.push({g,side,angle:.86+random()*.89});
    }

    // Огранённый ледяной сердечник с двумя венцами граней.
    const heart=group(flowers[0].head);
    const facets=[];
    function point(i,r,z){
      const a=i*tau/24;
      return [r*Math.sin(a)**3,r*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2)/16,z];
    }
    for(let i=0;i<24;i++){
      const a=point(i,1,0),b=point(i+1,1,0),c=point(i,.63,.36),d=point(i+1,.63,.36);
      facets.push(...a,...b,...c,...b,...d,...c,...c,...d,0,0,.5,...a,...b,0,0,-.58);
    }
    const jewel=new T.BufferGeometry();
    jewel.setAttribute('position',new T.Float32BufferAttribute(facets,3)); jewel.computeVertexNormals();
    const gem=satin(0x198add,24,0x82b7da);
    gem.emissive.set(0x061536);
    mesh(heart,jewel,gem);
    const halo=sprite(heart,glowMap,0x62eeff,.72,5.2,0,0,.59);
    const glint=group(heart,-.47,.53,.45);
    for(let j=0;j<4;j++){
      const ray=mesh(glint,new T.OctahedronGeometry(1),basic(0xf1ffff));
      ray.scale.set(.035,j%2?.46:1,.015); ray.rotation.z=j*Math.PI/4;
    }
    const fallen=Array.from({length:12},(_,i)=>({
      blade:mesh(world,petalGeo,petals), start:[24.92,25.49,26.2,52.61,69.43,70.31,71.37,79.12,80.89,81.95,84.77,87.59][i],
      side:i%2?1:-1, phase:i*2.4
    }));

    const distance=[[0,8.75],[5.16,7.27],[8.93,6.51],[10.61,6.96],[13.71,4.7],
      [16.43,5.3],[18.54,3.54],[20.82,4.14],[22.08,4.16],[25.18,7.36],[29.9,6.88],
      [32.86,5.3],[35.52,4.2],[38.44,4.26],[41.12,5.88],[44,8.4],[47.1,8.52],[52.48,6.9],
      [55.49,7.22],[58.97,4.42],[61.51,4.9],[63.42,3.26],[65.4,3.91],[67.15,4.17],
      [70.62,6.05],[75.4,6.51],[78.05,7.6],[84.65,7.72],[90.05,8.6],[94.6,9.42]];
    const yaw=[[0,-.17],[9.1,.08],[13.9,.13],[18.08,.04],[21.98,-.36],[27.2,-.12],[32.8,.22],
      [37.58,.44],[43.99,.16],[47.2,.16],[55.49,-.31],[59,-.18],[63.2,.01],[67.1,.33],
      [72.35,.17],[78,-.16],[85,-.09],[91,0]];
    const pan=[[0,0],[13,0],[15.2,-.21],[17.7,0],[22.1,0],[25.8,.15],[30.4,0],[33.5,-.4],
      [35.64,.06],[38.22,.11],[40.84,.5],[44,0],[50,0],[52.57,-.27],[56.42,0],[64.2,0],
      [70.27,.34],[75,0],[79,0],[89,.2]];
    return ({time,aspect,width,height})=>{
      const t=Math.min(time,94.621), s=score(t);
      const {breath,show,ice,beat,frost,dark,flash,sleep,closed}=s;
      const narrow=clamp((1.01-aspect)/.55);
      const d=keys(t,distance)+narrow*1.67;
      const angle=keys(t,yaw), x=keys(t,pan)*(1-.55*narrow);
      const focus=1.34-.097*d-.24*s.end-.1*sleep;
      camera.position.set(x+Math.sin(angle)*d,focus+.116*d,Math.cos(angle)*d);
      camera.lookAt(x,focus,0);
      camera.updateProjectionMatrix();
      sky.position.copy(camera.position);
      sky.material.uniforms.cold.value=frost;
      world.fog.density=.039+.013*dark;
      key.intensity=2.28+.5*beat+.56*s.spark-1.42*dark;
      cold.intensity=ice*.45+flash*.65+frost*.26;
      for(const [k,v] of Object.entries(uniforms)){
        if(k!=='viewMap') v.value=k==='aspect'?aspect:k==='time'?t:s[k];
      }
      petals.uniforms.frost.value=frost;
      petals.uniforms.glow.value=ice+flash;
      petals.uniforms.beat.value=beat;
      flowers.forEach(({head,turn,petalsList,anthers},i)=>{
        const shiver=Math.sin(t*1.42+i)*.049;
        const open=i ? .38+.52*show+.14*Math.cos(i*3+t*.86)-.12*dark : show;
        head.rotation.set(-.225+sleep*.99+turn*.42+.21*closed-.17*breath+shiver,
          turn+Math.sin(.46*t+i)*.093+dark*.68,turn*.34+shiver+.07*beat);
        for(const {blade,row,phase} of petalsList){
          blade.rotation.x=1.46-open*(1.65-row*.3)+row*.016+.078*Math.sin(t*1.8+phase)-.084*beat;
          blade.rotation.y=.14+.046*Math.sin(phase+t*.7);
        }
        anthers.scale.setScalar(.29+.71*open);
      });
      leaves.forEach(({g,side,angle},i)=>{
        g.rotation.z=-side*(angle-.28*breath+.24*sleep-.08*beat+.052*Math.sin(1.41*t+i));
        g.rotation.x=.19*Math.sin(i*2.7)+.09*Math.cos(t*1.5-i)-.2*breath;
      });
      heart.scale.setScalar(.001+ice*(.285+.032*beat+.046*flash));
      heart.position.z=.16+.36*ice;
      heart.rotation.y=.38*Math.sin(2.4*t);
      glint.scale.setScalar(.23+flash*1.14);
      glint.rotation.z=.47*t;
      halo.material.opacity=.18+.25*flash;
      echo.material.opacity=.07+.65*closed+.37*s.end+.55*flash;
      star.scale.setScalar(.14+closed+s.end+flash);
      star.rotation.z=.12*t;
      lamps.forEach((lamp,i)=>{
        const wave=.5+.5*Math.sin(i*2+t*1.5);
        lamp.material.opacity=(.28+.33*wave+.2*beat+.35*s.spark+s.lights*wave*1.7)*(1-.82*dark);
        lamp.scale.setScalar(1+wave*.58+s.lights*1.24);
      });
      const clock=keys(t,[[0,.21],[26,.18],[30.06,1],[32.5,.04],[51,.09],[55.61,.71],[56.63,.32],[72.18,.18],[75.29,.89],[77.83,0]]);
      rimLight.opacity=(clock+.13*beat)*(1-.9*dark)*(1-s.end);
      dial.rotation.z=-keys(t,[[0,0],[27,.24],[29.88,2],[31.04,2.1],[32.65,2.08],[72,2.08],[75.53,4.27],[77.71,4.29]]);
      dial.scale.setScalar(1-.061*breath+.025*beat);
      motes.rotation.y=.054*t;
      motes.position.y=.2*Math.sin(.82*t)+.34*breath;
      motes.material.opacity=.42+.47*beat+.31*s.lights;
      fallen.forEach(({blade,start,side,phase})=>{
        const dt=t-start;
        blade.visible=dt>=0;
        if(!blade.visible) return;
        const p=clamp(dt/(2.14+.26*Math.cos(phase)));
        const f=1-(1-p)**3;
        blade.position.set(side*(.4+f*(.65+.37*Math.sin(phase))+.27*Math.sin(p*8)),
          1.28-2.85*p**1.25+.11*Math.sin(p*tau*2),.34+.5*f+.28*Math.cos(phase+p*6));
        blade.scale.setScalar(.11+.21*ease(p*6));
        blade.rotation.set(1.57+(1-p)*Math.sin(phase+p*8)*2,phase+f*3.1,p*5+phase);
      });
      if(target.width!==width||target.height!==height) target.setSize(width,height);
      world.visible=true;
      renderer.setRenderTarget(target);
      renderer.render(world,camera);
      renderer.setRenderTarget(null);
      world.visible=false;
    };
  }
  window.GiftScenes.register('t10',{create,paint,lyricOffset:false,stillTime:18.33,shade:false,antialias:false});
})();
