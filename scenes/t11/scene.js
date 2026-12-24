// Ты лети • время локального альбомного MP3, включая гитарное вступление.
(() => {
  const {sin, cos, PI, exp, pow, min, max} = Math;
  const mix = (a,b,u) => a+(b-a)*u;
  const clamp = x => min(1,max(0,x));
  const ease = u => u*u*(3-2*u);
  const ramp = (t,a,b) => ease(clamp((t-a)/(b-a)));
  const bell = (t,c,w) => exp(-((t-c)**2)/(w*w));
  function seed(n) {
    return () => (n = (Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
  }

  // Marks for the camera: x in half-widths, y up from centre, scale,
  // roll about the nose, heading, pitch, and height of the roof line.
  const shots = [
    [0,    -.05,1.26,1.04,-.74, .29,-.08, .04],
    [7.99, -.02,1.28,1.09,-.78, .19,-.04, .09],
    [15.94, .01,1.36,1.21,-.85,-.06, .04, .20],
    [20.45, .02,1.27,1.15,-.67,-.17, .01, .12],
    [24.34, .01,1.23,1.06,-.57,-.24,-.05, .02],
    [31.59, .04,1.26,1.23,-.76,-.28, .02,-.08],
    [36.73, .00,1.13,1.12,-.49,-.41, .05,-.10],
    [40.02,-.03,1.09,1.03,-.43,-.35, .02,-.13],
    [44.34,-.08,1.22, .97,-.38,-.24, .12,-.20],
    [47.79,-.16,1.02, .87,-.37,-.29,-.05,-.27],
    [49.62, .15,1.95, .76,-.67,-.44, .27,-.84],
    [52.43, .30,2.13, .52,-.30,-.69,-.09,-1.03],
    [55.80, .08, .98, .81,-.99,-.67,-.39, .75],
    [58.35,-.10,1.28, .99,-.23,-.36, .12, .43],
    [60.77,-.08,1.53, .86, .28, .19, .16,-.02],
    [63.61,-.22,1.29, .72,-.38, .31,-.02, .39],
    [67.5,  .04,1.32, .78,-.60,-.04, .04, .63],
    [71.46, .19,1.17, .61,-.95,-.70,-.19, .53],
    [74.17, .08, .86, .78,-1.65,-.96,-.54, .91],
    [76.15,-.18, .90, .82,-3.70,-.65,-.22,1.15],
    [78.11,-.21, .94, .85,-6.59,-.34, .04,1.19],
    [80.07, .01,2.02, .94,-6.96,-.20, .48,-.64],
    [84.06, .21,2.46, .42,-6.89, .61, .15,-2.14],
    [88.00, .07,1.93, .26,-6.59, .82,-.15,-2.45],
    [91.87,-.23,1.55, .57,-6.68, .21, .02,-1.63],
    [94.98,-.04,1.59,1.23,-7.29,-.21, .11,-1.22],
    [99.52, .03,1.48,1.35,-7.45,-.15, .06,-1.34],
    [102.91,.11,1.40, .79,-6.82, .33,-.03,-.48],
    [107.71,.02,1.62, .61,-6.56, .96, .05, .18],
    [110.84,-.15,1.28,.72,-6.87, .43,-.16, .37],
    [115.62,-.03, .97,.83,-6.48,-.05,-.19, .94],
    [118.82,.15,1.04, .91,-6.62,-.19, .02,1.06],
    [123.46,.06,1.15, .86,-6.89,-.32,-.05, .91],
    [126.65,-.08, .99,.79,-6.73,-.28,-.04, .66],
    [131.34,.04,1.66, .63,-6.67, .30, .23,-1.11],
    [134.58,.02,1.65, .56,-6.98, .97, .03,-1.55],
    [139.33,.01,1.51, .65,-7.09, .47,-.03,-1.75],
    [142.58,-.06,1.39,.76,-6.82,-.19, .04,-1.91],
    [147.19,.18,1.86, .85,-6.65,-.42, .20,-2.09],
    [150.45,.12,1.72, .82,-6.92,-.27, .05,-1.93],
    [155.05,.08,1.56, .98,-6.78,-.05, .11,-1.44],
    [159.02,.16,1.68, .83,-6.97, .56,-.11,-.79],
    [162.89,.01,1.19, .67,-6.71, .31,-.13, .01],
    [165.84,-.14,1.32,.52,-6.75, .12, .06, .10],
    [170.56,.19,1.96, .32,-6.97, .47, .24,-.32],
    [174.6, .48,2.27, .16,-6.61, .42, .08,-.57]
  ];
  function pose(t) {
    let i=1;
    while(i<shots.length-1 && t>shots[i][0]) i++;
    const a=shots[i-1], b=shots[i], u=ramp(t,a[0],b[0]);
    const [x,y,size,roll,yaw,pitch,roof]=a.slice(1).map((v,j)=>mix(v,b[j+1],u));
    const fly=ramp(t,47.79,49.25), dream=ramp(t,126.65,134.58)-ramp(t,158,163.34);
    const breath=fly*(1-ramp(t,170,174.6));
    const flap=bell(t,40.34,.36)+.74*bell(t,42.66,.57)+bell(t,46.52,.42);
    const beat=[52.43,54.38,60.30,62.23,78.11,78.34,78.58,78.81,88,88.51,123.46,125.44]
      .reduce((v,k)=>v+bell(t,k+.11,.14),0);
    return {x,y:y+breath*.076*sin(2*t)+.06*beat,size,roll:roll+breath*.09*sin(1.63*t),
      yaw,pitch:pitch+flap*.075+.024*beat,roof,fly,dream,flap,beat};
  }

  function gradient(c,y,h,...colors) {
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
    return g;
  }
  function dot(c,x,y,r,color) {
    c.fillStyle=color; c.beginPath(); c.arc(x,y,r,0,2*PI); c.fill();
  }
  function glow(c,x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    dot(c,x,y,r,g);
  }
  function line(c,x,y,X,Y,color,w=1) {
    c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function poly(c,color,...points) {
    c.fillStyle=color;c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fill();
  }
  function sky(c,w,h) {
    const r=seed(75);
    c.fillStyle=gradient(c,0,h,'#101532','#47385e','#b76479','#ffad7c','#6a4568','#161936','#0f0d20');
    c.fillRect(0,0,w,h);
    for(let j=0;j<1100;j++){
      const x=r()*w, y=r()*.47*h;
      dot(c,x,y,r()*1.25,'#fff1c5aa');
      if(j%38===0) {
        line(c,x-4,y,x+4,y,'#ffded9aa');line(c,x,y-6,x,y+6,'#ffe0edaa');
        glow(c,x,y,13,'#fff1c355');
      }
    }
    for(let i=0;i<54;i++) {
      const x=w*r(), y=h*(.12+.40*r()), s=55+240*r();
      c.fillStyle=i%3?'#ffc09314':'#502a5719';
      c.beginPath();c.moveTo(x-s,y);
      for(let j=0;j<=32;j++) {
        const u=j/32;
        c.lineTo(x+s*(2*u-1),y-(r()*.02+.084+.044*sin(u*13+i))*s*sin(PI*u));
      }
      c.fill();
      line(c,x-s,y+2,x+s*.73,y+1,'#ffd3a322',1+r()*2);
    }
    // Grain is baked once and stays put, even when seeking.
    const d=c.getImageData(0,0,w,h);
    for(let i=0;i<d.data.length;i+=4) {
      const v=(r()-.5)*12;
      for(let k=0;k<3;k++) d.data[i+k]+=v;
    }
    c.putImageData(d,0,0);
  }

  // Continuous strips of zinc roofs. Each occupies a different depth.
  function street(c,w,h,n) {
    const r=seed(192+n), ink=['#664469','#352951','#1e1b38','#101327'][n];
    const edge=['#f29a85','#e69282','#c77874','#975969'][n];
    let x=-50;
    while(x<w) {
      const a=65+r()*130, y=88+r()*142, peak=26+r()*65, left=x+a*(.16+.42*r());
      c.fillStyle=gradient(c,y,380,['#975a72','#593458','#342347','#241935'][n],ink,'#111127');
      c.fillRect(x,y-1,a+2,h-y+1);
      const roof=y-peak;
      poly(c,ink,x-6,y,left,roof,x+a-14,roof,x+a+7,y);
      poly(c,'#f8999129',x-6,y,left,roof,left+14,y);
      line(c,left,roof,x+a-14,roof,edge,2);
      line(c,x-6,y,left,roof,edge,1.8);
      line(c,x-4,y,x+a+6,y,ink,8);
      line(c,x,y+8,x+a,y+8,edge+'88');
      for(let j=left+22;j<x+a-17;j+=11)line(c,j,roof,j+15,y,edge+'44');
      c.fillStyle=ink;
      c.fillRect(x+a*.65,roof-25,12,32);
      c.fillRect(x+a*.65-2,roof-28,16,6);
      if(r()>.58){
        const ax=left+4;
        line(c,ax,roof,ax,roof-55,ink,2);
        for(let i=1;i<=3;i++)line(c,ax-14,roof-50+i*6,ax+15,roof-54+i*6,ink,1.5);
      }
      for(let j=x+12;j<x+a-18;j+=29) {
        for(let k=y+22;k<min(h,y+286);k+=42) {
          const lit=r()<.23;
          c.fillStyle=lit?gradient(c,k,22,'#e4785a','#ffe2a0'):ink;
          c.fillRect(j,k,12,21);
          if(lit) glow(c,j+6,k+12,27,'#ff814936');
          line(c,j+6,k,j+6,k+22,ink,1.6);line(c,j,k+7,j+12,k+7,ink,2);
          line(c,j-2,k+22,j+14,k+22,edge+'77');
        }
      }
      x+=a;
    }
    if(n>=2) {
      for(let i=0;i<2;i++) {
        c.strokeStyle=ink;c.lineWidth=2;c.beginPath();c.moveTo(0,118+i*13);
        for(let j=0;j<4;j++) c.quadraticCurveTo(w*(j+.5)/4,248+i*27,w*(j+1)/4,118+i*13);
        c.stroke();
      }
    }
    c.fillStyle=gradient(c,195,325,'#120f2800','#100e22ee','#100e22');c.fillRect(0,195,w,h-195);
  }

  function moon(c,w) {
    const x=w/2;
    glow(c,x,x,x,'#ffb266cd');glow(c,x,x,x*.61,'#ffb674ff');
    dot(c,x,x,x*.369,gradient(c,x*.6,x*.8,'#fffade','#ffe5b6','#ffb691'));
    for(const k of [.41,.447,.64]) {
      c.strokeStyle='#ffeca677';c.lineWidth=1.3;c.beginPath();c.arc(x,x,x*k,0,2*PI);c.stroke();
    }
    for(let i=0;i<9;i++) {
      const y=x*(1.08+i*.036);
      line(c,x*.44,y,x*(1.17+.34*sin(i*7)),y-1,'#f99e8477',1+i*.36);
    }
  }

  function casement(c,w,h) {
    const x=w/2;
    poly(c,'#251935',0,235,x,0,w,235,w,h,0,h);
    poly(c,'#472644',0,235,x,0,x,26,12,249,12,h,0,h);
    line(c,0,234,x,0,'#f49c71',5);line(c,x,0,w,234,'#ac6373',4);
    for(let i=260;i<h;i+=24)line(c,0,i,w,i,'#9b536542',2);
    glow(c,x,300,x,'#ff883fa0');
    c.strokeStyle='#131328';c.lineWidth=54;
    c.beginPath();c.arc(x,230,149,PI,2*PI);c.lineTo(x+149,h);c.lineTo(x-149,h);c.closePath();
    c.fillStyle=gradient(c,80,h,'#fff3b9','#e87d53','#5d2947','#170f26');c.fill();c.stroke();
    c.lineWidth=4;c.strokeStyle='#ffbb7a';c.stroke();
    for(const d of [-1,0,1])line(c,x+d*76,110+Math.abs(d)*22,x+d*76,h,'#382039',d?7:15);
    for(const y of [228,394,570])line(c,x-150,y,x+150,y,'#2b1933',14);
    glow(c,x,250,240,'#ffae6466');
    c.fillStyle=gradient(c,442,h-442,'#100e2200','#100e22');
    c.fillRect(0,442,w,h-442);
  }

  function stationery(c,w,h) {
    const r=seed(76);
    c.fillStyle=gradient(c,0,h,'#ffdda5','#fff5dc','#ffdfbb','#fff9de');
    c.fillRect(0,0,w,h);
    for(let i=0;i<17000;i++) {
      c.fillStyle=i%2?'#80241913':'#fff9cfba';c.fillRect(w*r(),h*r(),r()*3,.95);
    }
    // Ink marks, no extra lyrics.
    for(let i=0;i<12;i++){
      const y=77+i*43;
      line(c,60,y,w-56,y,'#9b668c44',1.8);
      c.beginPath();c.moveTo(103,y-5);
      for(let j=0;j<21-i%4;j++) c.quadraticCurveTo(100+j*23,y-33*r(),115+j*23,y-4*r());
      c.lineWidth=2.3;c.strokeStyle='#5e476861';c.stroke();
    }
    for(const x of [18,43]) line(c,x,0,x,h,'#bd3343',x===18?23:4);
    for(const y of [80,h-80]) {
      dot(c,124,y,46,'#b52e42');dot(c,124,y,38,'#ffcc96');dot(c,124,y,34,'#c53745');
      poly(c,'#fff4c2',97,y+5,128,y-6,146,y-22,140,y+2,116,y+16);
    }
  }


  function create({THREE:T,scene,camera}) {
    const V=T.Vector3, r=seed(977);
    const distance=13;
    camera.fov=2*Math.atan(5/distance)*180/PI;
    function art(w,h,draw) {
      const canvas=document.createElement('canvas');
      canvas.width=w;canvas.height=h;
      draw(canvas.getContext('2d'),w,h);
      const map=new T.CanvasTexture(canvas);
      map.colorSpace=T.SRGBColorSpace;
      return map;
    }
    function mesh(geo,material,parent=scene) {
      const m=new T.Mesh(geo,material);parent.add(m);return m;
    }
    // Place painted scenery in a perspective frustum. One unit spans 10% of frame height.
    function layer(map,z,w,h,order,extra={}) {
      const ratio=1-z/distance;
      const m=mesh(new T.PlaneGeometry(w*ratio,h*ratio),new T.MeshBasicMaterial({
        map,transparent:true,depthWrite:false,...extra
      }));
      m.renderOrder=order;
      return (x,y,opacity=1,scale=1)=>{
        m.position.set(camera.position.x+x*ratio,camera.position.y+y*ratio,z);
        m.material.opacity=clamp(opacity);m.visible=opacity>.001;m.scale.setScalar(scale);
        return m;
      };
    }
    const backdrop=layer(art(2304,1152,sky),-60,26,13,-100);
    const sun=layer(art(640,640,moon),-54,5.9,5.9,-98);
    const dusk=layer(art(4,128,(c,w,h)=>{
      c.fillStyle=gradient(c,0,h,'#151946','#542c61','#120f34');c.fillRect(0,0,w,h);
    }),-50,32,14,-97);
    const town=[0,1,2,3].map(n=>{
      const map=art(2048,768,(c,w,h)=>street(c,w,h,n));
      map.wrapS=T.RepeatWrapping;
      const span=[9.4,14.4,21.6,32][n];
      map.repeat.x=32/span;
      return {map,span,move:layer(map,-35+9*n,32,span*.375,-93+n)};
    });
    const windowLight=layer(art(512,768,casement),-4,4.2,6.3,-86);
    // Close passes: real pitched roofs and chimneys hide the distant streets.
    const eaves=new T.Group();scene.add(eaves);
    const box=new T.BoxGeometry();
    const zinc=new T.MeshStandardMaterial({color:0x28213b});
    const lip=new T.MeshStandardMaterial({color:0x9a5964});
    const wall=new T.MeshStandardMaterial({color:0x24182c});
    function block(mat,x,y,z,w,h,d,angle=0) {
      const m=mesh(box,mat,eaves);
      m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=angle;
    }
    block(wall,0,-3.93,0,6.5,5.1,2.7);
    for(const s of [-1,1]) {
      block(zinc,1.66*s,-.79,0,3.91,.29,3.12,-s*.45);
      block(lip,1.66*s,-.65,1.55,3.91,.034,.04,-s*.45);
      block(wall,1.55*s,-1,0,1.2,1.05,2.7);
    }
    block(zinc,-.87,-.04,0,.49,1.65,.61);
    block(lip,-.87,.77,0,.59,.09,.71);
    block(wall,-.87,.67,0,.64,.16,.74);
    block(wall,.47,.59,0,.028,1.91,.028);
    for(let i=0;i<4;i++)block(zinc,.47,1.04+i*.12,0,.71-i*.09,.027,.02,-.11);
    eaves.rotation.y=-.32;
    const air=layer(art(1024,512,(c,w,h)=>{
      for(let j=0;j<4;j++) {
        const g=c.createLinearGradient(0,0,w,0);
        g.addColorStop(0,'#ffdea600');g.addColorStop(.52,'#ffe9b9');g.addColorStop(1,'#ffecb600');
        c.strokeStyle=g;c.lineWidth=j?1.3:3.2;
        c.beginPath();c.moveTo(0,412+j*10);
        c.bezierCurveTo(190,421,510,255-j*21,439,155-j*7);
        c.bezierCurveTo(350,48-j*9,284,390,630,236-j*14);
        c.quadraticCurveTo(738,190,1024,20+j*17);c.stroke();
      }
    }),-2.6,8,4,-78,{blending:T.AdditiveBlending});
    const shimmer=art(128,128,c=>glow(c,64,64,64,'#ffd978ff'));
    const flash=layer(shimmer,-3,7,6,-85,{blending:T.AdditiveBlending});
    const archMap=art(768,1024,(c,w,h)=>{
      const x=w/2;
      for(const rad of [280,295,312]) {
        c.beginPath();c.moveTo(x-rad,h);c.lineTo(x-rad,376);
        c.arc(x,376,rad,PI,2*PI);c.lineTo(x+rad,h);
        c.strokeStyle='#ffecbe';c.lineWidth=rad===295?6:2;c.stroke();
      }
      for(let j=0;j<=32;j++) {
        const a=PI*j/32, x1=x+295*cos(a), y1=376-295*sin(a);
        glow(c,x1,y1,33,'#fff5bebb');dot(c,x1,y1,j%4?4:9,'#fffce2');
      }
    });
    const arches=Array.from({length:5},(_,i)=>layer(archMap,-6+.24*i,6,8,-84+i,{blending:T.AdditiveBlending}));
    const sill=layer(art(1024,256,(c,w,h)=>{
      c.fillStyle=gradient(c,0,h,'#ffc386','#965259','#592e46','#28192e','#151228','#100f23');
      c.fillRect(0,0,w,h);
      for(let i=0;i<380;i++) {
        const y=r()*220,x=w*r();line(c,x,y,x+170*r(),y,'#ffc1911c',.4+r()*2);
      }
      for(const y of [6,33,90,97])line(c,0,y,w,y,'#331834bc',3);
      line(c,0,85,w,85,'#f19563',3);
    }),-2,28,5,-72);
    const shadow=layer(art(256,128,c=>{c.scale(2,1);glow(c,64,64,64,'#270e25ee');}),-1.9,5,.9,-71);
    const drape=art(384,1024,(c,w,h)=>{
      c.fillStyle='#160f24';c.fillRect(0,0,244,h);
      for(let j=0;j<4;j++) {
        const X=367-j*35;
        c.beginPath();c.moveTo(0,0);c.lineTo(X,0);
        c.bezierCurveTo(X-20,420,X-145,390,X-28,900);
        c.lineTo(0,938);c.closePath();
        c.fillStyle=['#a84f5b','#813953','#572840','#301c37'][j];c.fill();
        c.strokeStyle='#ef9674';c.lineWidth=2;c.stroke();
      }
      for(let j=0;j<7;j++)line(c,185+j*3,0,185+j*3,h,j%3?'#3e2137':'#ce765f',3);
    });
    const sides=[-1,1].map((s,i)=>layer(drape,-1.7,3.8,11,-68+i,{side:T.DoubleSide}));
    const letter=new T.Group();scene.add(letter);
    const paper=art(768,576,stationery);
    // Flat surfaces receive distinct light when the folds turn away.
    scene.add(new T.HemisphereLight(0xfff8ef,0xe68daa,1.67));
    const key=new T.DirectionalLight(0xfff0d7,2.25);scene.add(key);
    key.position.set(-4,7,3);
    const sheet=new T.MeshStandardMaterial({map:paper,side:T.DoubleSide,roughness:.92,flatShading:true});
    const faces=new T.BufferGeometry();
    const pos=new T.BufferAttribute(new Float32Array(2*5*9),3);
    faces.setAttribute('position',pos);
    const dart=mesh(faces,sheet,letter);dart.frustumCulled=false;
    const uv=[], creaseGeo=new T.BufferGeometry();
    const seams=new T.BufferAttribute(new Float32Array(2*5*6),3);
    creaseGeo.setAttribute('position',seams);
    const ink=new T.LineSegments(creaseGeo,new T.LineBasicMaterial({color:0xb56559,transparent:true,opacity:.66}));
    ink.frustumCulled=false;letter.add(ink);
    const N=new V(1.52,0,0), tail=new V(-1.52,0,0);
    const split=1-1.12/3.04, cut=.4+1.12*split;
    for(const s of [-1,1]) {
      for(const [x,z] of [[1.52,0],[-1.52,0],[-1.52,.24],[1.52,0],[-1.52,.24],[-1.52,1.12],
        [1.52,0],[-1.52,1.12],[.4,1.12],[1.52,0],[.4,1.12],[cut,1.12],
        [1.52,0],[cut,1.12],[1.52,1.12]])uv.push(x/3.04+.5,.5+s*z/2.24);
    }
    faces.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    function fold(t,p) {
      let i=0,j=0;
      const keel=ramp(t,24.34,31.59);
      tail.y=-.49*keel;
      for(const s of [-1,1]){
        const start=s<0?2.08:7.99;
        const tip=ramp(t,start,start+3.64);
        const wing=ramp(t,s<0?15.94:21.29,s<0?20.45:26.23);
        const gust=.19*bell(t,1.34,.27)+.14*bell(t,5.72,.34)+.17*bell(t,13.67,.35)
          +.28*p.flap+.12*p.beat+.12*bell(t,36.73,.46)+.11*bell(t,39.16,.41);
        const rise=gust+keel*(.12+.053*sin(t*3+s)*p.fly+.15*bell(t,95.82,3));
        const K=new V(-1.52,0,.24*s);
        const B=new V(-1.52,rise,1.12*s), C=new V(.4,rise*.46,1.12*s), D=new V(1.52,0,1.12*s);
        const bend=(v,axis,a)=>v.sub(N).applyAxisAngle(axis,a*s).add(N);
        // The second crease crosses the folded corner at M. NMD stays inside.
        bend(D,C.clone().sub(N).normalize(),tip*3.108);
        const M=C.clone().lerp(D,split);
        const axis=B.clone().sub(N).normalize();
        bend(C,axis,wing*(2.85-.14*gust));
        C.z=mix(C.z,.125*s,wing**4);
        M.lerp(N.clone().lerp(B,1.12/3.04),wing);
        D.y-=keel*.155;
        for(const v of [N,tail,K,N,K,B,N,B,C,N,C,M,N,M,D])pos.setXYZ(i++,v.x,v.y,v.z);
        for(const v of [N,K,N,B,B,K,C,M,M,D])seams.setXYZ(j++,v.x,v.y+.003,v.z);
      }
      pos.needsUpdate=seams.needsUpdate=true;
    }

    // One crimson thread, then multiple translucent folds of a bridal train.
    const trails=Array.from({length:10},(_,i)=>{
      const g=new T.PlaneGeometry(1,1,1,60);
      const m=mesh(g,new T.MeshBasicMaterial({color:i?i%2?0xfffdeb:0xffe6d6:0xf8414a,
        side:T.DoubleSide,depthWrite:false,transparent:true}));
      m.frustumCulled=false;m.renderOrder=i?i:12;
      return m;
    });
    const anchor=new V();
    function fabric(t,p,fit) {
      const train=ramp(t,142.58,145.47)-ramp(t,158.02,162.89);
      const thread=ramp(t,45.09,49.62)*(1-ramp(t,163.34,172.91));
      anchor.set(-1.46,0,.23).multiplyScalar(letter.scale.x).applyQuaternion(letter.quaternion).add(letter.position);
      trails.forEach((m,k)=>{
        const strength=k?train:thread;
        m.visible=strength>.001;
        if(!m.visible)return;
        m.material.opacity=k?train*(k%2?.54:.32):.93*thread;
        const a=m.geometry.attributes.position, l=(k?4.7:3.35)*strength*fit;
        for(let i=0;i<=60;i++) {
          const u=i/60, wave=sin(8*u-2.7*t), drift=sin(3.3*u-1.6*t);
          const x=anchor.x-u*l*(1+.035*sin(2*k))+train*.35*sin(PI*u);
          const y=anchor.y+u*(.44*wave+.39*drift-.53-.61*sin(p.pitch*3))
            -train*1.04*sin(PI*u);
          for(let e=0;e<=1;e++) {
            const offset=k?((k+e-5.5)*.24+.06*sin(k*2+u*5-t*2))*pow(u,.42):(.5-e)*(.04+.017*wave);
            a.setXYZ(2*i+e,x,y+offset,anchor.z-.09-u*(1.9+.32*cos(u*9+k-t*2)));
          }
        }
        a.needsUpdate=true;
      });
    }


    const sparks=new T.BufferGeometry();
    const points=new T.BufferAttribute(new Float32Array(150*3),3);
    sparks.setAttribute('position',points);
    const dust=new T.Points(sparks,new T.PointsMaterial({color:0xffdd9d,map:shimmer,
      size:.19,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    scene.add(dust);dust.frustumCulled=false;dust.renderOrder=14;
    const specks=Array.from({length:points.count},()=>[r(),r(),r()]);
    const birds=new T.BufferGeometry();
    const wings=new T.BufferAttribute(new Float32Array(7*4*3),3);
    birds.setAttribute('position',wings);
    const flock=new T.LineSegments(birds,new T.LineBasicMaterial({color:0x331937,transparent:true}));
    scene.add(flock);flock.renderOrder=-75;flock.frustumCulled=false;
    function wind(t,p,width) {
      const current=bell(t,80.07,2.1)+bell(t,49.62,1.42)+.55*bell(t,131,3);
      dust.material.opacity=.58+p.dream*.42;
      dust.material.size=.17+.1*p.dream;
      specks.forEach(([a,b,c],i)=>{
        const travel=.19*t+.76*max(0,t-47.79)+5*ramp(t,47.79,52.43)+4*ramp(t,78.11,82.09);
        const x=width*1.6*((a+20-travel*(.4+c)/width)%1-.5);
        const y=12*((b+.014*t+.24*ramp(t,78.11,82.09)+.12*ramp(t,47.79,52.43))%1)-6;
        points.setXYZ(i,x+.12*sin(2*t+b*16),y+.24*sin(t+a*24)+current*.21*sin(5*t+i),c*4-2);
      });
      points.needsUpdate=true;
      const flight=ramp(t,39.16,52.43)+ramp(t,81,94);
      flock.material.opacity=ramp(t,39.16,40.5)-ramp(t,49,52.43)+ramp(t,81,83)-ramp(t,91,94);
      flock.visible=flock.material.opacity>.001;
      for(let j=0;j<7;j++){
        const x=width*((flight%1)*1.6-.7)-.38*j, y=2.3+.68*sin(j*9)+.49*sin(.57*t+j*.1);
        const h=.14*sin(5*t+j*2), s=.155+.054*sin(j*9);
        wings.setXYZ(j*4,x-s,y+h,-3);wings.setXYZ(j*4+1,x,y,-3);
        wings.setXYZ(j*4+2,x,y,-3);wings.setXYZ(j*4+3,x+s,y+h*.63,-3);
      }
      wings.needsUpdate=true;
    }

    return ({time,aspect})=>{
      const t=min(time,175.125), p=pose(t);
      const half=5*aspect, fit=min(1.42,half/2.39);
      camera.position.set(0,0,distance);
      const x=p.x*min(half,5.6), y=p.y;
      letter.rotation.set(-p.roll,p.yaw,p.pitch,'ZYX');
      letter.position.set(x,y,0);
      letter.scale.setScalar(p.size*fit);
      fold(t,p);fabric(t,p,fit);wind(t,p,half*2);
      const night=ramp(t,51.58,76)-ramp(t,80.07,90)+ramp(t,106,119)-ramp(t,126.65,133);
      const gust=bell(t,40.5,1.1)+bell(t,48.55,1.2)+bell(t,79.7,1.7)+bell(t,128.8,1.7);
      air(x-1+.68*sin(t*1.1),y-.26+.51*cos(t*.85),.67*gust,min(1.37,fit));
      const crossing=t<66?55.8:t<96?76.15:115.62;
      const passTime=(t-crossing)/3.3;
      eaves.visible=Math.abs(passTime)<1;
      eaves.position.set(-(half+6)*passTime,-1.16-2.4*passTime*passTime+.14*p.roof,-2.62);
      eaves.rotation.y=-.18+.28*passTime;
      const glowUp=p.dream*.27+.15*bell(t,80.07,2);
      key.intensity=2.15+.72*p.dream-.59*night;
      backdrop(0,p.roof*.24,1,max(1,half/12));
      const lunarX=min(half*.56,3.54)*(1-ramp(t,127,136)+ramp(t,159,168));
      const lunarY=2.29+.12*p.roof+.21*sin(.052*t);
      sun(lunarX,lunarY,1,.76+.29*p.dream+.15*ramp(t,163,173));
      dusk(0,0,night*.67);
      const path=2.5*ramp(t,0,47.79)+max(0,t-47.79)*.94+6*ramp(t,47.79,52.43)
        +8*ramp(t,71.46,80.07)-6*ramp(t,110,126)-8*ramp(t,158,175);
      town.forEach(({map,move,span},n)=>{
        map.offset.x=(path*[.14,.36,.83,1.6][n]/span)%1;
        const top=[1.24,1.06,.93,.76][n]+p.roof*(.6+n*.27);
        move(0,top-span*.1875,1-.48*p.dream);
      });
      const pass=(start,end)=>ramp(t,start,start+2)-ramp(t,end-2,end);
      const pane=pass(59.15,73)+pass(101.48,126.65)+ramp(t,161,165.84);
      const wx=half*(t<90?mix(1.25,-1.3,ramp(t,59.15,73)):t<145?mix(1.21,-.97,ramp(t,101.48,126.65)):mix(.56,-.88,ramp(t,161,173)));
      const wy=.09+p.roof*.55;
      windowLight(wx,wy,pane*(1-.64*ramp(t,118.82,123.46)+.64*ramp(t,159,164)),min(.95,half*.29));
      flash(wx,wy+1,pane*(.35+.23*bell(t,64.26,1)+.26*bell(t,67.5,.9))*(1-night*.76));
      const vows=ramp(t,134.58,135.8)-ramp(t,151.12,158);
      arches.forEach((move,i)=>{
        const phase=(i*.2+(t-134.58)/9.97+3)%1;
        move(0,.37-.94*phase,sin(phase*PI)*vows*(.29+glowUp),(.33+1.55*phase*phase)*min(1.25,.36*half));
      });
      const room=1-ramp(t,47.79,50.48);
      const sillY=mix(y-.63*letter.scale.x,.34,ramp(t,36.73,44.34))-3*(1-room);
      sill(-6*(1-room),sillY-2.5,room);
      shadow(x,sillY-.21,room*.95,letter.scale.x);
      sides.forEach((move,i)=>{
        const s=i?1:-1;
        const side=move(s*(min(half,7)+.96+.12*sin(.88*t+i)+2.4*(1-room)),0,room);
        side.scale.x=-s*(aspect<.75?.89:1);
        side.rotation.z=.023*sin(t*.97+i)+s*.044*bell(t,47.79,1.1);
      });
    };
  }

  function paint(c,w,h,t) {
    const p=pose(t), unit=h/10, half=w/2;
    skyPoster(c,w,h);
    c.save();c.translate(half,h/2);c.scale(unit,unit);
    const mx=min(half/unit*.56,3.54);
    glow(c,mx,-2.36,2.6,'#ffb989bb');dot(c,mx,-2.36,.77,'#ffe5bf');
    const r=seed(171);
    for(let i=0;i<36;i++) {
      const x=i-18-(max(0,t-47.79)*.63)%1, y=r()-.29-p.roof*.63;
      poly(c,'#251935',x-1,y,x-.41,y-.53,x+.09,y,x+.09,6,x-1,6);
      for(let j=0;j<3;j++) {
        c.fillStyle=r()<.5?'#b16f5f':'#ffc186';c.fillRect(x-.79+j*.23,y+.17,.074,.15);
      }
    }
    c.translate(p.x*min(half/unit,5.6),-p.y);
    c.rotate(-p.pitch);
    const size=p.size*min(1.42,half/unit/2.4);c.scale(size,size);
    const u=ramp(t,2,31.59);
    poly(c,'#ffeed0',-1.6,-.84,1.56,-.84*(1-u),1.56,.84*(1-u),-1.36,.75);
    poly(c,'#d78479',-1.5,-.81,-1.38,-.79,-1.18,.73,-1.31,.73);
    poly(c,'#af6366',-1.43,.2,1.56,0,-1.05,.48*u);
    poly(c,'#ffe8b7',-1.36,.76,1.56,0,-.89,.38*u);
    c.restore();
  }
  function skyPoster(c,w,h) {
    c.fillStyle=gradient(c,0,h,'#252044','#d97878','#ffba7d','#221730','#0e0e23');c.fillRect(0,0,w,h);
  }
  GiftScenes.register('t11',{create,paint,lyricOffset:false,shade:false,stillTime:84.06});
})();

