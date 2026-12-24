(() => {
  'use strict';
  const {sin, cos, PI, exp, max, min} = Math;
  const tau = 2 * PI;
  const mix = (a,b,f) => a+(b-a)*f;
  function fade(t,a,b) {
    const u = min(1,max(0,(t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  const swell = (t,a,b,c,d) => fade(t,a,b)*(1-fade(t,c,d));

  // One continuous flight. Keys are seconds, world coordinates, wingspan factor.
  const path = [
    [0,0,1.56,0,0], [2.53,0,1.96,0,0], [3.1,0,2.24,.23,.17],
    [3.9,.26,2.65,.43,.84], [4.78,.86,2.47,.65,1],
    [6.32,2.4,1.25,1.2,1], [7.94,3.8,1.85,.56,1],
    [8.76,4.36,2.17,.65,1], [9.57,4.72,2.06,.53,1],
    [10.78,4.3,1.68,.64,.97], [11.77,3.94,1.34,.92,1],
    [12.73,3.24,.34,1.8,.89], [14.28,2.1,1.24,2.2,1],
    [15.1,1.66,1.43,2.5,1], [16.49,1.03,1.12,2.5,1],
    [17.79,.65,2.25,2.2,1], [18.79,-.08,3.8,1,1],
    [20.38,-1.47,3.31,.2,1], [21.22,-1.9,2.74,.35,1],
    [22.78,-2.8,2.02,.52,1], [23.71,-3.45,2.53,.61,1],
    [25.16,-4.5,1.6,.6,1], [26.71,-4.12,1.86,.9,1],
    [27.48,-3.8,1.48,1.27,1], [29.09,-2.6,.82,1.84,.93],
    [30.5,-1.3,1.44,2.25,1], [31.34,-.6,.6,2.68,.9],
    [32.64,0,.24,3.25,.04], [33.89,0,.16,3.25,0],
    [36.36,.18,.17,2.14,0], [37.83,-.18,.27,1.54,.18],
    [39.34,0,1.96,.81,.72], [39.92,.1,2.32,.37,.77],
    [41.09,-.66,2.8,.61,.92], [42.62,-1.55,2.2,.53,.9],
    [44.2,-2.43,1.25,.72,1], [45.8,-3.02,1.86,.64,1],
    [47.37,-3.4,1.48,.5,.92], [48.59,-2.8,1.84,.72,.94],
    [49.56,-2,1.53,1,1], [50.53,-1.3,.28,1.6,.92],
    [51.83,-.53,1.22,1.3,.83], [52.71,0,2.17,.5,.68],
    [53.61,.42,2.96,.64,.8], [55.19,1.38,2.51,.64,.92],
    [56.72,1.85,1.75,.52,.9], [58.31,.78,2.46,.85,.85],
    [59.92,0,2.87,.6,1], [61.06,-.34,2.44,.85,.84],
    [61.98,0,2.21,.45,.52], [62.38,0,1.96,.02,.22],
    [62.91,0,.98,0,.72], [64.54,0,1.06,0,.77], [66.7,0,1,0,.77]
  ];
  function flight(t,out) {
    let i=1;
    while (i<path.length-1 && path[i][0]<t) i++;
    const a=path[i-1], b=path[i], l=path[max(0,i-2)], r=path[min(path.length-1,i+1)];
    const u=max(0,min(1,(t-a[0])/(b[0]-a[0])));
    for (let j=1;j<=4;j++) {
      out[j-1]=mix(a[j],b[j],u*u*(3-2*u))+
        .5*u*(1-u)*((1-u)*(b[j]-l[j])-u*(r[j]-a[j]));
    }
    out[3]=max(0,out[3]);
  }

  // Drawn directly in UV space. The four membranes hinge independently.
  function wingTexture(T,lower) {
    const c=document.createElement('canvas');
    c.width=c.height=512;
    const g=c.getContext('2d');
    const outline=new Path2D(lower ?
      'M 7 28 C 92 -6 410 0 442 122 Q 480 185 404 221 Q 421 304 345 307 Q 340 384 264 365 Q 166 480 160 500 Q 170 359 149 322 C 65 295 27 195 7 28 Z' :
      'M 6 485 Q 34 172 458 12 C 532 -14 481 126 470 163 Q 507 228 456 264 Q 458 333 405 349 Q 392 416 334 410 Q 270 490 6 485 Z');
    const y=lower?28:485;
    const ink=g.createRadialGradient(8,y,0,8,y,lower?465:620);
    ['#fffde0','#ffcf7e','#ff668a','#ba3478','#57194d','#281537'].forEach((col,i)=>ink.addColorStop(i/5,col));
    g.fillStyle=ink; g.fill(outline);
    g.strokeStyle='#ffda89'; g.lineWidth=7; g.stroke(outline);
    g.clip(outline);
    const cells=lower?[[454,107],[407,210],[349,292],[259,345],[171,345],[135,326]]:
      [[456,28],[470,151],[453,252],[405,337],[334,399],[225,469]];
    g.lineCap='round';
    for (const [x,v] of cells) {
      g.beginPath(); g.moveTo(6,y); g.quadraticCurveTo(x*.48,mix(y,v,.64),x,v);
      g.strokeStyle='#632049a6'; g.lineWidth=9; g.stroke();
      g.lineWidth=2; g.strokeStyle='#ffd994'; g.stroke();
      for (let k=0;k<3;k++) {
        const f=.89-.065*k;
        g.beginPath(); g.ellipse(x*f,mix(y,v,f),10-k*3,14-k*4,.42,0,tau);
        g.fillStyle='#ffefd2'; g.fill();
      }
    }
    const cx=lower?236:309, cy=lower?178:227;
    for(const [r,col] of [[63,'#ffc775'],[57,'#702556'],[43,'#261640'],[24,'#ffb759'],[15,'#fff5cd']]) {
      g.beginPath();g.ellipse(cx,cy,r*.78,r,lower?-.65:.77,0,tau);g.fillStyle=col;g.fill();
    }
    const texture=new T.CanvasTexture(c);
    texture.colorSpace=T.SRGBColorSpace;
    return texture;
  }

  function create({THREE:T,scene,camera,layer}) {
    let seed=604;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const V=(...p)=>new T.Vector3(...p);
    function add(parent,obj,x=0,y=0,z=0) {
      obj.position.set(x,y,z);parent.add(obj);return obj;
    }
    const group=(parent,...xyz)=>add(parent,new T.Group(),...xyz);
    const mesh=(parent,geo,mat,...xyz)=>add(parent,new T.Mesh(geo,mat),...xyz);
    const plain=color=>new T.MeshBasicMaterial({color});
    const gold=new T.MeshPhongMaterial({color:0xffbb5b,emissive:0x8e421c,specular:0xfff0ac,shininess:35});
    const pearl=plain(0xffedb5);
    const ball=new T.SphereGeometry(1,16,12);
    function bead(parent,mat,x,y,z,w,h=w,d=w) {
      const o=mesh(parent,ball,mat,x,y,z);o.scale.set(w,h,d);return o;
    }
    function wire(parent,pts,r,mat=gold) {
      const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)));
      return mesh(parent,new T.TubeGeometry(curve,24,r,6,false),mat);
    }
    const clock={value:0}, night={value:0}, blush={value:0}, aspect={value:1};
    const uniforms={t:clock,dark:night,flush:blush,ratio:aspect};
    add(scene,new T.HemisphereLight(0xffded8,0x793274,1.65));
    const key=add(scene,new T.DirectionalLight(0xffedc4,2.05),4,7,3);
    add(scene,new T.DirectionalLight(0xff85c4,2.4),-4,2,-4);
    // A soft matte protects the player's own lyrics and controls.
    const shade=document.createElement('div');
    shade.style.cssText='position:absolute;inset:0;z-index:1;background:linear-gradient(transparent 41%,rgba(12,5,36,.57) 62%,rgba(12,5,36,.32) 82%,transparent),radial-gradient(ellipse at 50% 36%,transparent 35%,#13072271)';
    layer.append(shade);

    const sky=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      depthTest:false,depthWrite:false,uniforms,
      vertexShader:`varying vec2 v;
        void main(){v=uv; gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader:`varying vec2 v;
        uniform float ratio,t,dark,flush;
        float hash(vec2 p){return fract(sin(dot(p,vec2(23.41,77.75)))*32175.71);}
        void main(){
          vec2 p=vec2((v.x-.5)*ratio,v.y);
          float x=p.x+.026*sin(t*.21);
          float h=v.y+.065*sin(4.*x+t*.11)+.017*sin(11.*x-t*.15);
          vec3 a=mix(vec3(.99,.48,.48),vec3(.29,.48,.72),dark);
          vec3 b=mix(vec3(.31,.14,.405),vec3(.08,.14,.31),dark);
          vec3 col=mix(a,b,smoothstep(.35,.8,h));
          col=mix(col,vec3(.052,.031,.18),smoothstep(.59,1.01,h));
          col+=vec3(.23,.095,.03)*flush*exp(-8.*abs(h-.64));
          for(int i=0;i<3;i++){
            float s=float(i);
            float ridge=.537-.049*s+.056*sin(x*5.+s*7.)+.026*sin(14.*x+s*3.)+.005*sin(48.*x);
            col=mix(col,b*(.94-.25*s),1.-smoothstep(ridge,ridge+.004,v.y));
          }
          vec2 m=p-vec2(-min(.25,ratio*.267)+.018*sin(t*.18),.768+.023*sin(t*.1));
          float r=length(m);
          col+=vec3(1.,.51,.21)*(.23*exp(-8.*r)+.32*exp(-26.*r));
          float crescent=(1.-smoothstep(.065,.067,r))*smoothstep(.058,.060,length(m-vec2(.024,.017)));
          col=mix(col,vec3(1.,.94,.76),crescent);
          vec2 q=p*56.;
          float k=hash(floor(q));
          vec2 d=abs(fract(q)-.5);
          float star=.02/(.012+dot(d,d)*12.)+.3*exp(-70.*min(d.x,d.y)-9.*max(d.x,d.y));
          col+=step(.88,k)*smoothstep(.43,.69,v.y)*star*(.64+.35*sin(t*1.6+k*216.));
          col+=(hash(gl_FragCoord.xy)-.5)*.021;
          gl_FragColor=vec4(col,1.);
        }`
    }));
    sky.frustumCulled=false;sky.renderOrder=-100;

    const pool=mesh(scene,new T.PlaneGeometry(160,160),new T.ShaderMaterial({
      uniforms,transparent:true,
      vertexShader:`varying vec3 world;
        void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
      fragmentShader:`varying vec3 world;
        uniform float t,dark,flush;
        void main(){
          vec2 p=world.xz;
          float d=distance(world,cameraPosition);
          float w=sin(21.*p.y+t+sin(7.*p.x+t*.7))+sin(43.*p.y-t+cos(p.x*3.+t));
          float shine=exp(-abs(p.x+1.4+w*.29)*1.6);
          float ring=sin(17.*length(p)-t*3.+w*.16);
          vec3 c=mix(vec3(.079,.045,.18),vec3(.365,.18,.4),smoothstep(2.,11.,d));
          c+=vec3(.42,.14,.17)*exp(-abs(p.x)*2.1)*(.5+.5*ring)*exp(-abs(p.y)*.37);
          c+=vec3(.95,.50,.29)*shine*(.13+.48*smoothstep(1.,2.,w));
          c+=vec3(.13,.08,.134)*smoothstep(1.42,1.95,w);
          c=mix(c,vec3(.72,.33,.53),smoothstep(7.,15.,d));
          c=mix(c,c.bgr*vec3(.6,.81,1.1),dark*.8);
          gl_FragColor=vec4(c,1.-smoothstep(8.,17.,d));
        }`
    }));
    pool.rotation.x=-PI/2;pool.renderOrder=-5;

    // Faceted perfume flacon. The front shell stays transparent for the last shot.
    const bottle=group(scene);
    function glass(alpha) {
      return new T.ShaderMaterial({
        transparent:true,depthWrite:false,uniforms:{...uniforms,alpha:{value:alpha}},
        vertexShader:`varying vec3 n,eye; varying float h;
          void main(){
            n=normalMatrix*normal; h=position.y;
            vec4 p=modelViewMatrix*vec4(position,1.);eye=-p.xyz;
            gl_Position=projectionMatrix*p;
          }`,
        fragmentShader:`varying vec3 n,eye; varying float h;
          uniform float alpha,t;
          void main(){
            vec3 N=normalize(n),E=normalize(eye),R=reflect(-E,N);
            float rim=pow(1.-abs(dot(N,E)),2.);
            float bars=pow(abs(cos(5.*atan(R.x,R.z)+.4)),22.)*.64;
            float gleam=pow(max(0.,dot(R,normalize(vec3(-.6,.6,.44)))),18.);
            float liquid=1.-smoothstep(.72,.74,h+.035*sin(8.*N.x+t*2.));
            vec3 col=mix(vec3(.735,.28,.59),vec3(.99,.16,.32),liquid);
            col+=vec3(.45,.24,.13)*pow(abs(N.y),1.6)+vec3(.87,.75,.49)*(bars+gleam+rim);
            gl_FragColor=vec4(col,min(1.,alpha+.39*liquid+bars*.4+rim+.42*gleam));
          }`
      });
    }
    const profile=[[.01,.04],[.52,.04],[.67,.11],[.87,.35],[.96,.79],[.91,1.13],
      [.76,1.42],[.46,1.64],[.245,1.72],[.205,1.92],[.156,1.92],[.156,1.7]];
    const shell=mesh(bottle,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),20),glass(.31));
    shell.scale.z=.72; shell.renderOrder=4;
    function hoop(parent,r,tube,y,flat=1,mat=gold) {
      const o=mesh(parent,new T.TorusGeometry(r,tube,8,64),mat,0,y,0);
      o.rotation.x=PI/2;o.scale.y=flat;return o;
    }
    for(const [r,y,w] of [[.56,.075,.05],[.665,.134,.015],[.24,1.76,.045],[.235,1.84,.032],[.23,1.93,.035]]) {
      hoop(bottle,r,w,y,y<1?.72:1);
    }
    const stopper=group(bottle);
    const jewel=mesh(stopper,new T.OctahedronGeometry(.34,0),glass(.87),0,.31,0);
    jewel.scale.set(1,1.15,.85);
    hoop(stopper,.315,.018,.31,.85);hoop(stopper,.13,.025,.052);
    bead(stopper,gold,0,.68,0,.056);
    for(const s of [-1,1]){
      wire(bottle,[[0,1.74,.19],[s*.38,1.53,.39],[s*.65,1.37,.308],[s*.83,1.19,.224],
        [s*.903,.91,.2],[s*.82,.51,.24],[s*.53,.23,.33],[0,.13,.465]],.016);
      wire(bottle,[[0,.16,.47],[s*.17,.32,.58],[s*.45,.45,.54],[s*.48,.6,.565],
        [s*.394,.657,.63],[s*.328,.59,.65],[s*.376,.55,.64]],.012);
      for(let j=0;j<6;j++) bead(bottle,pearl,s*(.235+j*.079),1.575-j*.049,.39-j*.008,.021);
    }
    const charm=group(bottle,0,1.34,.554);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      bead(charm,gold,.12*sin(a),.12*cos(a),0,.041,.108,.031).rotation.z=-a;
    }
    bead(charm,pearl,0,0,.04,.067);
    // Paired upper and lower wings, antennae and articulated body.
    const wingMats=[false,true].map(lower=>new T.MeshBasicMaterial({
      map:wingTexture(T,lower),side:T.DoubleSide,alphaTest:.32
    }));
    const wingGeo=new T.PlaneGeometry(1,1,16,12);
    const attr=wingGeo.attributes.position;
    for(let i=0;i<attr.count;i++){
      const x=attr.getX(i)+.5,y=attr.getY(i);
      attr.setXYZ(i,x,y,.13*sin(PI*x)*cos(y*2.4)-.065*x*x);
    }
    wingGeo.computeBoundingSphere();
    function moth() {
      const root=group(scene), wings=[];
      for(const s of [-1,1]){
        for(let j=0;j<2;j++){
          const pivot=group(root,0,j?-.024:.04,j?-.02:0);
          const wing=mesh(pivot,wingGeo,wingMats[j],0,j?-.213:.227,0);
          wing.scale.set(s*(j?.497:.66),j?.48:.565,.63);
          wings.push({pivot,s,j});
        }
        wire(root,[[0,.142,0],[.041*s,.23,0],[.144*s,.295,.042],[.171*s,.33,.06]],.006,pearl);
        bead(root,pearl,.171*s,.33,.06,.014);
      }
      bead(root,gold,0,0,.02,.042,.235,.04);
      bead(root,pearl,0,.162,.04,.048);
      return {root,wings};
    }
    const hero=moth(),echo=moth();
    const pos=[],other=[];
    function pose({root,wings},p,t,scale,bank) {
      root.visible=scale>.005;
      root.scale.setScalar(scale);
      root.position.set(p[0],p[1],p[2]);
      root.rotation.set(-.18+.1*sin(t*3),.38*sin(t*1.6)+bank*.55,bank,'YXZ');
      const rest=swell(t,9.3,9.9,10.6,11.4)+swell(t,46.6,47.35,48.2,49)+fade(t,62.38,64.5);
      for(const {pivot,s,j} of wings) {
        const beat=sin(t*12.05-j*.47+.6*sin(3*t));
        pivot.rotation.y=s*(.22+(.76*beat-.24)*(1-.85*rest));
        pivot.rotation.z=s*(.058*beat-.09*j);
      }
    }

    // One petal surface for every flower. Petals open about their own base.
    function blade(isLeaf) {
      const geo=new T.PlaneGeometry(1,1,isLeaf?3:6,isLeaf?6:9),p=geo.attributes.position,colors=[];
      for(let i=0;i<p.count;i++){
        const u=p.getX(i)*2, v=p.getY(i)+.5;
        const width=(isLeaf?.145:.336)*Math.pow(max(0,sin(PI*v)),isLeaf?.79:.46)*(.64+.62*v);
        const fold=.07*u*u+.018*cos(11*u)*v+.032*sin(4*u)*v*v;
        p.setXYZ(i,u*width,v-.047*v*v*cos(u*5),fold+(isLeaf?.42:.155)*v*v-.13*sin(PI*v));
        const light=.64+.31*v+.044*cos(u*31)+.032*sin(u*15);
        colors.push(light,light*(.28+.7*v),light*(.5+.49*v));
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
      return geo;
    }
    const petal=blade(false),leaf=blade(true);
    function batch(geo,mat,n) {
      const o=add(scene,new T.InstancedMesh(geo,mat,n));o.frustumCulled=false;return o;
    }
    const plants=[
      [4.52,1.27,.1,.76,0xff85b3,8.76],[-3.4,1.03,.08,.72,0xff9958,45.8],
      [-1.23,1.3,-.24,.67,0xff6694,40.36],[1.33,1.04,-.16,.65,0xffbd83,52.71],
      [1.92,1.51,-.28,.72,0xff7bb7,53.61],[-2.2,1.61,-.37,.83,0xbc8bff,53.61],
      [0,2.38,-1.34,.96,0xff6184,52.92]
    ];
    const palette=[0xff839c,0xffbe83,0xff7299,0xcda1ff,0xffd9ba];
    for(let i=0;i<86;i++){
      const side=i%2?1:-1;
      const x=side*(.83+rand()*11),z=-1.42-rand()*6.2;
      plants.push([x,.32+rand()*1.97,z,.15+rand()*.46,palette[i%5],-4]);
    }
    for(let i=0;i<16;i++){
      const s=i%2?1:-1;
      plants.push([s*(1.55+rand()*4.1),.23+rand()*.54,3.8+rand()*1.2,.26+rand()*.42,palette[i%5],-4]);
    }
    const n=plants.length;
    const petals=batch(petal,new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,
      specular:0x43222b,shininess:12,emissive:0x240618}),16*n);
    const stems=batch(new T.CylinderGeometry(.013,.023,1,6),new T.MeshLambertMaterial({color:0x376464}),n);
    const centres=batch(ball,gold,n),seeds=batch(new T.OctahedronGeometry(1),pearl,n*13);
    const leaves=batch(leaf,new T.MeshLambertMaterial({side:T.DoubleSide}),n*3+480);
    const tmp=new T.Object3D(),head=new T.Object3D(),mat=new T.Matrix4(),up=V(0,1,0),dir=V();
    function put(obj,index,parent) {
      tmp.updateMatrix();
      obj.setMatrixAt(index,parent?mat.multiplyMatrices(parent.matrix,tmp.matrix):tmp.matrix);
    }
    plants.forEach(([x,y,z,r,col],i)=>{
      for(let j=0;j<16;j++) petals.setColorAt(i*16+j,new T.Color(col).multiplyScalar(j<8?1:.78));
      for(let j=0;j<3;j++) leaves.setColorAt(i*3+j,new T.Color(j===1?0x59ac8f:0x246673));
    });
    for(let i=0;i<480;i++){
      const x=(i%2?1:-1)*(.87+rand()*9),z=rand()*-5+.23;
      tmp.position.set(x,-.06,z);tmp.rotation.set(.16+rand()*.97,rand()*tau,rand()-.5);
      tmp.scale.set(.4+rand()*.8,.5+rand()*1.52,.64);
      put(leaves,n*3+i);
      leaves.setColorAt(n*3+i,new T.Color([0x306476,0x317967,0x469881,0x1d445a][i%4]));
    }
    function garden(t) {
      const gust=swell(t,4.78,6.32,6.65,7.94)+swell(t,42.62,44.2,44.65,45.8)+swell(t,55.19,56.72,57.2,58.31);
      plants.forEach(([x,y,z,r,,cue],i)=>{
        const local=t-cue;
        const grow=cue<0?1:fade(local,-1,.49);
        const open=fade(local,0,1.1)+.09*swell(local,.78,1.23,1.25,1.77);
        const wave=swell(t-.17*Math.abs(x),58.31,59.92,60.57,61.98);
        const lean=(.052+.185*gust)*sin(t*1.84+x*1.35+z);
        const height=y,dx=lean*height*grow;
        const lift=cue<0?1:grow*(1-fade(t,61.06,62.8)*.72);
        head.position.set(x+dx,height*lift,z);
        head.rotation.set(-.84+.24*cos(x+t*.67),.4*sin(x*2),-lean,'YXZ');
        head.scale.setScalar(r*lift);head.updateMatrix();
        dir.set(dx,height*lift,0);
        tmp.position.set(x+dx*.5,height*lift*.5,z);
        tmp.scale.set(1,dir.length(),1);
        tmp.quaternion.setFromUnitVectors(up,dir.normalize());put(stems,i);
        for(let k=0;k<3;k++){
          tmp.position.set(x+dx*k*.22,height*lift*k*.22,z);
          tmp.rotation.set(.85+lean,k*2.7+x,-lean,'YXZ');
          tmp.scale.setScalar(lift*r*(1.3-.16*k));put(leaves,i*3+k);
        }
        for(let j=0;j<16;j++){
          const phi=j*PI/4+(j<8?0:.39);
          tmp.position.set(0,0,0);
          tmp.rotation.set(mix(1.37,j<8?.01:.29,open)+.07*sin(j*4+x)+.19*wave*cos(j*.8+t*4),0,phi,'ZXY');
          tmp.scale.setScalar(j<8?1:.78);put(petals,i*16+j,head);
        }
        tmp.position.set(0,0,.11);tmp.scale.set(.24,.24,.16);put(centres,i,head);
        for(let k=0;k<13;k++){
          const a=k*2.4,rr=.056*Math.sqrt(k);
          tmp.position.set(rr*cos(a),rr*sin(a),.29-.006*k);tmp.scale.setScalar(.038);put(seeds,i*13+k,head);
        }
      });
      petals.material.color.setRGB(1+.36*blush.value,1-.28*blush.value,1+.38*blush.value);
      for(const obj of [leaves,stems,centres,petals,seeds]) obj.instanceMatrix.needsUpdate=true;
    }

    // Light stored in the scent. Every point samples the flight at a past time.
    const count=920,history=320,points=new T.BufferGeometry();
    const xyz=new T.BufferAttribute(new Float32Array(count*3),3);
    const sizes=new T.BufferAttribute(new Float32Array(count),1),tint=[];
    const dust=Array.from({length:count},(_,i)=>{
      const c=new T.Color(i%3===0?0xff7689:0xffdc86);
      tint.push(c.r,c.g,c.b);
      return [rand(),rand(),rand(),rand()];
    });
    points.setAttribute('position',xyz);points.setAttribute('size',sizes);
    points.setAttribute('hue',new T.Float32BufferAttribute(tint,3));
    const sparks=add(scene,new T.Points(points,new T.ShaderMaterial({
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      vertexShader:`attribute float size; attribute vec3 hue; varying vec3 col;
        void main(){
          col=hue;
          vec4 p=modelViewMatrix*vec4(position,1.);
          gl_PointSize=clamp(size*270./max(.7,-p.z),0.,48.);
          gl_Position=projectionMatrix*p;
          if(size<.001)gl_Position.x=2.*gl_Position.w;
        }`,
      fragmentShader:`varying vec3 col;
        void main(){
          vec2 uv=gl_PointCoord*2.-1.;
          float v=max(0.,1.-length(uv));
          gl_FragColor=vec4(col,v*v*.52+pow(v,10.)*1.7);
        }`
    })));
    sparks.frustumCulled=false;sparks.renderOrder=6;
    const past=[];
    function air(t) {
      for(let i=0;i<count;i++){
        const [u,v,w,q]=dust[i];
        if(i<history){
          const age=u*1.51;
          flight(t-age,past);
          const f=age*.32;
          xyz.setXYZ(i,past[0]+f*sin(14*w+age*7),past[1]+f*cos(10*v+age*7)-.16*age,past[2]+f*q);
          sizes.setX(i,(.09+.37*v)*(1-u)*past[3]*(1-fade(t,62.38,63)));
        }else{
          xyz.setXYZ(i,(u-.5)*18+.25*sin(t+w*19),.08+v*5+.17*sin(w*14+t*.84),w*9-6);
          sizes.setX(i,(.03+.23*q*q)*(.64+.3*sin(t*2+u*50))*(1-night.value*.78));
        }
      }
      xyz.needsUpdate=sizes.needsUpdate=true;
    }
    const ripples=[[12.73,3.24,1.8],[32.64,0,3.25],[50.53,-1.3,1.6],[62.91,0,0]].map(([cue,x,z])=>{
      const rings=[];
      for(let i=0;i<3;i++){
        const m=plain(0xffbf94);m.transparent=true;m.depthWrite=false;
        const ring=hoop(scene,1,.009,.014,1,m);ring.position.set(x,.017,z);rings.push(ring);
      }
      return {cue,rings};
    });
    const lightMap=document.createElement('canvas');
    lightMap.width=lightMap.height=128;
    const g=lightMap.getContext('2d');
    const light=g.createRadialGradient(64,64,0,64,64,64);
    light.addColorStop(0,'#ffb964');light.addColorStop(.38,'#ff6e454d');light.addColorStop(1,'#ed586500');
    g.fillStyle=light;g.fillRect(0,0,128,128);
    const haloMap=new T.CanvasTexture(lightMap);
    haloMap.colorSpace=T.SRGBColorSpace;
    const tracks=[33.89,34.33,34.88,35.55,36.36,36.98,37.83,38.65,39.34].map((at,i)=>{
      const s=i%2?1:-1;
      const root=group(scene,s*.137+.12*sin(i*.91),.02,3.94-i*.352);
      root.rotation.y=-s*.18;
      const m=plain(0xffcf84);m.transparent=true;
      bead(root,m,0,0,-.045,.076,.012,.116);
      bead(root,m,-s*.01,0,.112,.053,.011,.058);
      for(let j=0;j<5;j++){
        const size=.023-j*.0023;
        bead(root,m,s*(j*.036-.072),0,-.179+.004*j*j,size,.01,size*1.14);
      }
      const halo=mesh(root,new T.PlaneGeometry(.74,.97),new T.MeshBasicMaterial({
        transparent:true,blending:T.AdditiveBlending,depthWrite:false,map:haloMap
      }),0,-.009,0);
      halo.rotation.x=-PI/2;
      return {at,root,m,halo};
    });
    function water(t){
      for(const {cue,rings} of ripples) rings.forEach((o,j)=>{
        const u=t-cue-j*.23;
        o.visible=u>=0&&u<2.8;
        o.scale.setScalar(.04+max(0,u)*.82);
        o.material.opacity=.86*(1-fade(u,.1,2.7));
      });
      for(const {at,root,m,halo} of tracks){
        const u=t-at;
        root.visible=u>=0&&u<3.52;
        root.scale.setScalar(.34+.82*fade(u,0,.24)-.16*fade(u,.24,.5));
        m.opacity=1-fade(u,1.12,3.1);
        halo.material.opacity=m.opacity*.83;
        root.position.y=.024+.45*fade(t,37.83,39.34)*fade(u,.2,2);
        root.rotation.x=-.8*fade(t,37.83,39.34);
      }
    }

    // Reframe a shot in portrait by dollying back and shifting the optical centre.
    const focus=V();
    function frame(t,a,w,h) {
      let [x,y,z]=pos;
      let distance=4, angle=0, tilt=.12, margin=.15;
      if(t<4.78){
        const u=fade(t,0,3.1), f=fade(t,2.19,4.78);
        x*=f;y=mix(1.38,2.5,f);z=0;
        distance=7.6-2.67*u;angle=mix(-.27,.13,u);
        tilt=.073+.09*u;margin=.12;
      }else if(t<7.94){
        distance=3.72;angle=-.48+.38*fade(t,4.78,7.94);tilt=.04;
      }else if(t<10.78){
        const f=fade(t,7.94,10.78);
        y-=.12;distance=3.98-.68*f;angle=.4-.5*f;tilt=.23;
      }else if(t<15.1){
        const f=fade(t,10.78,12.73);
        distance=4.55-.93*f;angle=.24;tilt=.29+.38*f;
      }else if(t<21.22){
        const f=fade(t,16.49,18.79);
        distance=3.22+2.35*f;angle=.22-.57*f;tilt=.17-.23*f;
      }else if(t<27.48){
        const f=swell(t,21.22,22.78,25.16,27.48);
        x+=.46*f;y+=.14*f;distance=4.03+1.74*f;angle=.27;tilt=.14;
      }else if(t<33.89){
        const f=fade(t,27.48,32.64);
        distance=3.34+1.38*f;tilt=.23+.91*f;angle=-.41+.5*f;
      }else if(t<39.92){
        const u=fade(t,33.89,39.34), f=fade(t,37.83,39.92);
        x=0;y=mix(.05,y,f);z=mix(4.14,.55,u)+.43*swell(t,34,36.36,37.83,39.92);
        distance=3.85+.65*u;angle=.15*(1-u);tilt=1.19-1.06*f;
      }else if(t<42.62){
        y-=.52;distance=6.57-1.8*fade(t,39.92,42.62);angle=-.13;tilt=.105;
      }else if(t<45.8){
        distance=3.73;angle=.51-.55*fade(t,42.62,45.8);tilt=.065;
      }else if(t<48.59){
        y-=.12;distance=3.54-.37*fade(t,45.8,47.37);tilt=.26;angle=-.37;
      }else if(t<52.71){
        const f=fade(t,48.59,50.53);
        distance=4.86;tilt=.24+.69*f-.67*fade(t,50.53,52.71);angle=-.19;
      }else if(t<58.31){
        const f=fade(t,52.71,56.72);
        x*=.77;y-=.34;distance=7.15-2.55*f;angle=.31-.58*f;tilt=.16;
      }else if(t<61.06){
        y-=.42;distance=3.88+1.56*fade(t,58.31,61.06);angle=-.32+.54*fade(t,58.31,61.06);
      }else{
        const f=fade(t,61.06,62.91),end=fade(t,62.91,66.55);
        x*=1-f;y=mix(y,1.04+.28*end,f);z*=1-f;
        distance=4.81-1.04*f+3.13*end;angle=.16-.25*f+.22*end;tilt=.04+.08*end;
      }
      const portrait=1-fade(a,.48,1.16);
      distance*=1+.43*portrait;
      camera.fov=42;
      camera.setViewOffset(w,h,0,h*(margin+.011*portrait),w,h);
      focus.set(x,y,z);
      camera.position.set(x+sin(angle)*cos(tilt)*distance,y+sin(tilt)*distance,z+cos(angle)*cos(tilt)*distance);
      camera.lookAt(focus);
    }
    return ({time,aspect:a,cssWidth:w,cssHeight:h})=>{
      const t=min(66.7,time);
      clock.value=t;aspect.value=a;
      night.value=swell(t,26.71,30.5,36.36,39.92);
      blush.value=swell(t,7.94,9.57,10.78,12)+swell(t,45.8,47.37,48.59,49.56)+swell(t,58.31,59.92,61.06,62.91);
      key.intensity=2.05-1.67*night.value+blush.value*.54;
      const open=swell(t,2.53,3.42,62.91,64.54);
      stopper.position.set(-1.36*open,1.94+.87*open+.12*sin(3*t)*open-.09*swell(t,2.19,2.53,2.55,2.72),-.38*open);
      stopper.rotation.z=open*.92;
      stopper.scale.setScalar(1-.999*fade(open,.55,1));
      stopper.visible=open<1;
      bottle.rotation.y=.097*sin(t*.71);
      const dream=fade(t,61.98,62.91);
      shell.material.uniforms.alpha.value=.32-.23*dream;
      charm.position.set(0,1.34+.23*dream,.554-.16*dream);
      charm.scale.setScalar(1-.39*dream);
      flight(t,pos);
      pose(hero,pos,t,pos[3],-.26*sin(t*2.39)*(1-fade(t,61.98,62.91)));
      const pair=swell(t,21.36,22.17,25.16,26.71);
      flight(t-.35,other);
      other[0]=pos[0]+1.02*pair;other[1]=pos[1]+.5*pair*sin(3*t);
      other[2]-=.42;
      pose(echo,other,t+.23,pair*.78,.31*sin(t*2.39));
      garden(t);air(t);water(t);frame(t,a,w,h);
    };
  }

  GiftScenes.register('t06',{
    lyricOffset:false,shade:false,stillTime:54.85,
    prepare({layer,url}){
      // Use the clean artwork already shown on the t06 card, including offline.
      const cover=url('../../images/flowers-cover.jpg');
      layer.style.background='center 35% / min(46vw, 36vh) auto no-repeat url("'+cover+'"), radial-gradient(ellipse at 50% 30%, #803965, #120e27 68%)';
    },
    create
  });
})();
