(() => {
// Batch only rigid siblings. Animated transforms stay on their parent groups.
function batchScenery(T,parent,exclude=[]) {
  const batches=new Map();
  for(const mesh of parent.children){
    if(!mesh.isMesh || exclude.includes(mesh)) continue;
    const key=mesh.geometry.id+':'+mesh.material.id;
    if(!batches.has(key)) batches.set(key,[]);
    batches.get(key).push(mesh);
  }
  for(const list of batches.values()){
    if(list.length<3) continue;
    const batch=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
    list.forEach((m,i)=>{m.updateMatrix();batch.setMatrixAt(i,m.matrix);parent.remove(m);});
    parent.add(batch);
  }
}

function softLight(T,parent,color,x,y,z,width,height=width,opacity=.55,ground=false) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d'), gradient=ctx.createRadialGradient(48,48,0,48,48,48);
  for(const [r,a] of [[0,1],[.22,.62],[.55,.18],[1,0]]) gradient.addColorStop(r,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96);
  const props={map:new T.CanvasTexture(canvas),color,opacity,transparent:true,depthWrite:false,
    blending:color===0?T.NormalBlending:T.AdditiveBlending};
  const item=ground ? new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial(props)) : new T.Sprite(new T.SpriteMaterial(props));
  if(ground)item.rotation.x=-Math.PI/2;
  item.position.set(x,y,z);item.scale.set(width,height,1);parent.add(item);
  return item;
}

function atmosphere(T,scene,[top,low,tint,y,travel,speed=.13]){
  // A single dusk-to-night progression, independent of the smaller oscillations.
  const clock={value:0}, evening={value:0};
  const key=scene.children.find(o=>o.isDirectionalLight);
  const initial=key.color.clone(), late=new T.Color(tint).lerp(new T.Color(0xffede1),.42);
  const night=new T.Color(top), fogStart=scene.fog.color.clone();
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{clock,evening,high:{value:new T.Color(top)},low:{value:new T.Color(low)}},
    depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 p;
      void main(){p=uv; gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:`varying vec2 p;uniform vec3 high,low;uniform float clock,evening;
      void main(){
        float x=p.x+clock*.009;
        float mist=sin(21.*p.y+3.*x+sin(x*7.))+.4*sin(49.*p.y+9.*x);
        float dusk=.55+.23*cos(clock*.043)+.16*sin(clock*.077);
        float v=smoothstep(.22,1.,p.y+.024*mist);
        vec3 col=mix(low*(.34+.85*dusk)*(1.-.6*evening),high,v);
        col=mix(high,col,smoothstep(.03,.41,p.y));
        col+=low*.12*exp(-abs(p.y-.65-.07*sin(5.*x))*23.);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);
  const rim=new T.PointLight(tint,18,11,2);scene.add(rim);
  const seeds=[];
  for(let i=1;i<=210;i++) seeds.push(Math.sin(i*53.49)*7,(i*.618034%1)*8-1,Math.cos(i*13.91)*5);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
  const flecks=new T.Points(geo,new T.ShaderMaterial({
    uniforms:{clock,hue:{value:new T.Color(tint)},speed:{value:speed}},
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`uniform float clock,speed; varying float alpha;
      void main(){
        vec3 p=position;
        p.x=mod(p.x+7.-speed*clock,14.)-7.;
        p.y+=.36*sin(clock*.53+p.z)+.18*cos(p.x*1.7+clock*.22);
        vec4 v=modelViewMatrix*vec4(p,1.);
        float blur=1.-smoothstep(1.,5.,-v.z);
        alpha=(.51+.4*sin(clock*.89+position.x*5.))*(1.-blur*.77)*smoothstep(0.,1.,-v.z);
        gl_PointSize=2.+2.*abs(sin(position.y))+blur*27.;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`uniform vec3 hue; varying float alpha;
      void main(){float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(mix(hue,vec3(1.),.43),alpha*(1.-smoothstep(.15,1.,r)));
      }`
  }));
  flecks.frustumCulled=false;scene.add(flecks);
  return (t,camera,aspect)=>{
    clock.value=t;
    evening.value=1-Math.exp(-t/85);
    key.color.copy(initial).lerp(late,evening.value);
    scene.fog.color.copy(fogStart).lerp(night,evening.value*.72);
    scene.fog.density=.019+.011*evening.value+.004*Math.sin(t*.067);
    camera.translateX(.18*travel*evening.value);
    const arc=.5-.5*Math.cos(t*.052+.6*Math.sin(t*.029));
    rim.position.set(3.2*Math.cos(t*.112),y+1.35,-1.7+2.3*Math.sin(t*.072));
    rim.intensity=9+22*arc;
    camera.translateZ(travel*(arc-.32));
    camera.fov=42+2.1*Math.sin(t*.069)+Math.max(0,.62-aspect)*31;
  };
}

const nightWorlds = (() => {
  const TAU = Math.PI * 2;
  const mod = (x,p) => ((x%p)+p)%p;

  function atelier(T, scene, sky, haze) {
    scene.background = new T.Color(sky);
    scene.fog = new T.FogExp2(haze, .025);
    scene.add(new T.HemisphereLight(0xffe6da,0x51436a,1.9));
    const key = new T.DirectionalLight(0xffd0a6,2.1);
    key.position.set(-5,9,7);
    scene.add(key);
    const rim = new T.DirectionalLight(0xc3b9ff,1.7);
    rim.position.set(6,4,-5);
    scene.add(rim);
    const materials = new Map(), geometries = new Map();
    function part(parent,kind,color,x,y,z,sx,sy,sz,glow=false) {
      const code=color+':'+glow;
      if(!materials.has(code)) materials.set(code,glow
        ? new T.MeshBasicMaterial({color}) : new T.MeshStandardMaterial({color,roughness:.39,metalness:.18}));
      if(!geometries.has(kind)) {
        const shapes={box:()=>new T.BoxGeometry(),ball:()=>new T.SphereGeometry(.5,24,16),
          tube:()=>new T.CylinderGeometry(.5,.5,1,24),cone:()=>new T.ConeGeometry(.5,1,24)};
        geometries.set(kind,shapes[kind]());
      }
      const mesh=new T.Mesh(geometries.get(kind),materials.get(code));
      mesh.position.set(x,y,z); mesh.scale.set(sx,sy,sz);
      parent.add(mesh);
      return mesh;
    }
    function group(parent,x,y,z) {
      const g=new T.Group(); g.position.set(x,y,z);parent.add(g);return g;
    }
    function stars() {
      const vertices=[];
      for(let i=1;i<220;i++) vertices.push(75*Math.sin(i*798.7),2+25*Math.abs(Math.sin(i*24.1)),-12-30*Math.abs(Math.cos(i*13.39)));
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      scene.add(new T.Points(geometry,new T.PointsMaterial({color:0xffe9cf,size:.065})));
    }
    function buildings() {
      for(let i=-10;i<=10;i++) {
        const height=2.8+3.1*Math.abs(Math.sin(i*16.43));
        const x=i*2.7;
        part(scene,'box',i%2?0x55435b:0x493f55,x,height/2-2,-9,2.5,height,3);
        for(let row=1;row<5;row++) for(let j=0;j<4;j++) {
          if(Math.sin(i*17+row*4+j*9)>.15 && height>row*.65+.6)
            part(scene,'box',row%2?0xefa48c:0xaba7dc,x-1+j*.53,height-2.7-row*.65,-7.48,.21,.26,.04,true);
        }
        for(let j=0;j<4;j++) part(scene,'box',0xffd19f,x-1+j*.53,height-2.7,-7.48,.21,.36,.04,true);
      }
    }
    return {part,group,stars,buildings};
  }

  return Object.freeze({TAU, mod, atelier});
})();
const nightStages = (() => {
  const TAU = Math.PI * 2;
  const wave = Math.sin;
  const mod = (x, period) => (x % period + period) % period;

  function ellipse(c,x,y,rx,ry,color,angle=0) {
    c.fillStyle=color;
    c.beginPath();
    c.ellipse(x,y,rx,ry,angle,0,TAU);
    c.fill();
  }
  function polygon(c,points,color) {
    c.beginPath();
    points.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
    c.closePath();
    c.fillStyle=color;
    c.fill();
  }
  function background(c,w,h,top,middle,bottom) {
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,top);
    sky.addColorStop(.64,middle);
    sky.addColorStop(1,bottom);
    c.fillStyle=sky;
    c.fillRect(0,0,w,h);
  }
  function halo(c,x,y,r,color) {
    const light=c.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);
    light.addColorStop(1,'transparent');
    c.fillStyle=light;
    c.fillRect(x-r,y-r,2*r,2*r);
  }
  function stars(c,w,h,t) {
    for(let i=1;i<=53;i++) {
      const x=mod(i*71.715,1)*w;
      const y=mod(i*i*.073163,1)*h;
      const radius=.5+mod(i*.347,1);
      const alpha=.52+.19*wave(t*.5+i);
      ellipse(c,x,y,radius,radius,'rgba(251,230,218,'+alpha+')');
    }
  }
  function skyline(c,w,h,t,base,unit,speed,wall,lit) {
    const travel=t*speed;
    const first=Math.floor(travel/unit);
    for(let n=first-1;n<first+2+w/unit;n++) {
      const x=n*unit-travel;
      const roof=h*base-unit*(.7+mod(n*1.3961,2.4));
      c.fillStyle=wall;
      c.fillRect(x,roof,unit+1,h-roof);
      for(let j=1;j<=4;j++) {
        for(let row=1;row<=3;row++) {
          if(mod(n+j*j+row*2,5)<2) {
            c.fillStyle=lit;
            c.fillRect(x+j*unit*.17,roof+row*unit*.24,unit*.065,unit*.085);
          }
        }
      }
    }
  }

  return Object.freeze({TAU, wave, mod, ellipse, polygon, background, halo, stars, skyline});
})();
const lightWorlds = (() => {
  const TAU = Math.PI * 2;
  const wrap = (n, period) => ((n % period) + period) % period;

  function atelier(T, scene, background) {
    scene.background = new T.Color(background);
    scene.fog = new T.FogExp2(background, .027);
    scene.add(new T.HemisphereLight(0xffe6d9, 0x624f8c, 1.65));
    const key = new T.DirectionalLight(0xffdbb6, 2.45);
    key.position.set(-5, 9, 6);
    scene.add(key);
    const materials = new Map();
    function paint(color, lit) {
      const id = color + ':' + lit;
      if (!materials.has(id)) {
        const mat = lit ? new T.MeshBasicMaterial({color}) : new T.MeshStandardMaterial({color, roughness:.32, metalness:.28});
        materials.set(id,mat);
      }
      return materials.get(id);
    }
    const boxGeometry = new T.BoxGeometry();
    const ballGeometry = new T.SphereGeometry(1,16,12);
    const rings = new Map();
    function mesh(parent, geo, color, x, y, z, lit = false) {
      const m = new T.Mesh(geo,paint(color,lit));
      m.position.set(x,y,z);
      parent.add(m);
      return m;
    }
    function box(parent,color,x,y,z,w,h,d,lit=false) {
      const m=mesh(parent,boxGeometry,color,x,y,z,lit);m.scale.set(w,h,d);return m;
    }
    function ball(parent,color,x,y,z,r,lit=false) {
      const m=mesh(parent,ballGeometry,color,x,y,z,lit);m.scale.setScalar(r);return m;
    }
    function ring(parent,color,x,y,z,r,tube,lit=false) {
      const id=r+':'+tube;
      if(!rings.has(id)) rings.set(id,new T.TorusGeometry(r,tube,7,72));
      return mesh(parent,rings.get(id),color,x,y,z,lit);
    }
    function strut(parent,color,x,y,z,X,Y,Z,width) {
      const axis=new T.Vector3(X-x,Y-y,Z-z);
      const m=box(parent,color,(x+X)/2,(y+Y)/2,(z+Z)/2,width,axis.length(),width);
      m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
      return m;
    }
    function group(parent,x,y,z){
      const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
    }
    function stars(count) {
      const points=[];
      for(let i=0;i<count;i++) points.push(Math.sin(i*12.7)*24,3+wrap(i*3.47,12),-10-wrap(i*4.25,15));
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
      scene.add(new T.Points(geo,new T.PointsMaterial({color:0xffe4c4,size:.07})));
    }
    return {box,ball,ring,strut,group,stars};
  }

  return Object.freeze({TAU, wrap, atelier});
})();
const lightStages = (() => {
  const TAU = Math.PI * 2;
  const wrap = (n, span) => ((n % span) + span) % span;

  function sky(ctx, w, h, colors) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    colors.forEach(([at, color]) => grad.addColorStop(at, color));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  function line(ctx, x, y, X, Y, color, width = 1) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.moveTo(x, y);
    ctx.lineTo(X, Y);
    ctx.stroke();
  }

  function disc(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  function shape(ctx, pts, fill, stroke) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.2; ctx.stroke(); }
  }

  function glow(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x-r, y-r, r*2, r*2);
  }

  function stage(paint) {
    return (ctx, width, height, time) => {
      if (!width || !height) return;
      const scale = Math.min(width / 430, height / 550);
      ctx.save();
      ctx.scale(scale, scale);
      paint(ctx, width / scale, height / scale, time);
      ctx.restore();
    };
  }

  return Object.freeze({TAU, wrap, sky, line, disc, shape, glow, stage});
})();
window.GiftSceneTools = Object.freeze({
  batchScenery, softLight, atmosphere, nightWorlds, nightStages, lightWorlds, lightStages
});
})();
