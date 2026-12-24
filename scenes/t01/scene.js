(() => {
  // «Первое свидание».
  const {sin, cos, PI, exp} = Math;
  const clamp = x => Math.max(0, Math.min(1, x));
  function ramp(t, a, b) {
    const x = clamp((t-a)/(b-a));
    return x*x*(3-2*x);
  }
  // Strong low-frequency attacks measured in the player's MP3 (seconds).
  const attacks = [15.74,17.2,17.7,18.3,19.16,20.26,21.62,23.58,25.04,25.54,26.14,27.5,29.46,30.44,30.94,31.42,34.86,38.78,40.74,41.24,41.84,42.7,45.16,53.04,53.98,56.94,58.9,60.88,62.86,63.42,66.74,69.68,70.7,76.58,78.5,81.08,81.94,85.86,87.82,88.32,88.92,89.78,92.24,94.2,95.66,96.16,96.76,100.08,101.56,102.04,104.62,105.48,117.74,118.72,119.7,120.68,121.3,121.66,122.28,122.64,123.26,123.62,124.24,124.6,125.22,125.58,127.56,129.52,137.36,138.82,157.02,157.94,158.94,160.9,162.86,164.32,164.82,166.78,168.26,168.74,170.2,170.7,171.68,172.18,172.66,176.1,180.02,181.48,182.48,184.44,186.4,187.86,188.36,188.96,190.32,190.94,191.8,192.28,193.74,194.24,195.22,195.72,196.2,199.64,203.56];
  // Two actors in a miniature night café. All cues are in media seconds.
  function score(t) {
    const r=(a,b)=>ramp(t,a,b);
    const hold=(a,b,c,d)=>r(a,b)-r(c,d);
    let impact=0;
    for(const a of attacks){
      if(a>t) break;
      const dt=t-a;
      if(dt<.52) impact=Math.max(impact,(1-exp(-72*dt))*exp(-8*dt));
    }
    const breakUp=hold(46.16,47.48,74.28,78.5);
    const echo=hold(108.94,110.3,116.8,117.74);
    const floor=hold(90.12,93.85,109.0,113.8)+hold(156.8,160.7,204.1,214);
    const turn=PI*(r(94.2,101.95)+r(105.82,109.1)+2*r(161,172.5)
      +r(176.4,184.26)+r(188.36,193.8)+2*r(194,203.56));
    const finale=r(204.1,219.3);
    const close=hold(17.8,19.5,22.3,23.58)+hold(52.6,55,58.74,62.63)
      +hold(127.56,133.4,137.4,141.24);
    const chorus=hold(15.74,16.18,46.16,46.48)+hold(78.5,79,108.94,109.7)
      +hold(157.02,157.5,203.97,205);
    const pulse=sin((t-15.74)*PI/0.9805);
    const together=hold(43.2,44.55,46.16,46.56)+hold(89.78,90.68,108.94,109.6)
      +hold(157.02,158.4,203.97,205.2);
    const radius=1.17+.28*breakUp-.31*floor-.037*finale;
    const glow=.15+.35*r(0,14)+.37*chorus-.32*breakUp-.28*echo+.18*finale;
    return {r,hold,impact,breakUp,echo,floor,turn,finale,close,chorus,pulse,together,radius,glow};
  }

  function acting(t,s,side) {
    const {r,hold,breakUp,echo,finale,floor,impact,chorus,together}=s;
    const left=side===1;
    const signal=left?23.58:25.04;
    const cue=left?27.5:29.46;
    const first=hold(cue,cue+.52,cue+.91,cue+1.79);
    const sign=hold(signal,signal+.27,signal+.62,signal+1.12);
    const recoil=hold(46.16,46.38,46.48,47.32);
    const answer=left?hold(62.63,63.4,65,66.55):hold(66.55,67.18,69,70.54);
    const verse=left?hold(47.12,48.6,54,55.06):hold(55.06,56.6,61,62.6);
    const solo=left?hold(141.24,144.1,151.6,156.8):hold(117.74,121.3,136,141.24);
    const step=floor*sin((t-94.2)*PI/.9805+side*PI/2);
    const lean=first*.33+.14*sign+.12*answer+.13*together-.18*recoil
      -.09*breakUp+.12*finale+.08*solo;
    const reach=clamp(.15*r(5,12)+.44*sign+.67*first+.85*together+.69*answer
      +.44*solo+.49*finale-.15*breakUp);
    const raise=hold(15.74,16.05,16.38,17.2)+hold(78.5,78.86,79.7,81.08)
      +hold(184.26,186.4,188.36,190.32);
    const turnAway=(left?.29:1.55)*breakUp+.37*verse+.59*echo
      +(left?0:2*PI*(r(101.95,105.82)+r(184.26,188.36)));
    const nod=.37*first-.17*sign+.18*verse+.21*echo+.22*finale
      +.15*impact+.08*solo*sin(6*t)+.07*chorus*s.pulse;
    return {lean,reach,raise,turnAway,nod,step,sign,solo,first,recoil,verse,
      lift:.094*Math.abs(step)+.055*impact-.065*hold(15.12,15.7,15.74,16.08)};
  }

  // Flat theatre silhouettes if WebGL is unavailable.
  function paint(c,w,h,t){
    const s=score(t),scale=Math.min(w/5.5,h/5.8);
    c.save();c.translate(w/2,h*.33);c.scale(scale,scale);
    const bg=c.createRadialGradient(0,-1,0,0,0,5);
    bg.addColorStop(0,s.breakUp>.5?'#244262':'#933e56');bg.addColorStop(1,'#100d24');
    c.fillStyle=bg;c.fillRect(-60,-60,120,120);
    const oval=(x,y,a,b,color)=>{
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);c.fill();
    };
    oval(0,1.36,3,.44,'#432639');
    for(const side of [1,-1]){
      const a=acting(t,s,side);
      c.save();c.translate(-side*s.radius*cos(s.turn),.25*side*sin(s.turn)-a.lift);
      c.scale(side*(cos(s.turn)>=0?1:-1),1);c.rotate(a.lean);
      const suit=side>0?'#377980':'#dd4766';
      oval(0,.35,.37,.9,suit);oval(0,-.8,.56,.58,'#29182c');
      oval(.07,-.69,.45,.43,'#ffcb9c');oval(.31,-.71,.04,.07,'#20162e');
      oval(.33+a.reach*.64,-.03-a.raise*.48-a.sign*.32,.12,.12,'#ffcb9c');
      c.restore();
    }
    c.globalAlpha=1-s.floor;oval(0,.24,.84,.15,'#ffe9c9');
    oval(0,-.14,.055,.12,'#ffb346');c.restore();
  }

  function create({THREE:T,scene,camera}){
    const V=T.Vector3;
    function put(parent,obj,x=0,y=0,z=0){
      parent.add(obj);obj.position.set(x,y,z);return obj;
    }
    const group=(p,...v)=>put(p,new T.Group(),...v);
    const mesh=(p,g,m,...v)=>put(p,new T.Mesh(g,m),...v);
    const matte=(color,shine=13)=>new T.MeshPhongMaterial({color,shininess:shine,specular:0x312631});
    const flat=color=>new T.MeshBasicMaterial({color});
    const sphere=new T.SphereGeometry(1,20,14),box=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,12);
    function sized(p,g,m,x,y,z,w,h,d){
      const o=mesh(p,g,m,x,y,z);o.scale.set(w,h,d);return o;
    }
    const oval=(p,m,...a)=>sized(p,sphere,m,...a);
    const block=(p,m,...a)=>sized(p,box,m,...a);
    const cone=(p,m,x,y,z,a,b,h)=>mesh(p,new T.CylinderGeometry(a,b,h,36),m,x,y,z);
    const ring=(p,m,r,y,d=.012)=>{
      const o=mesh(p,new T.TorusGeometry(r,d,6,96),m,0,y);o.rotation.x=PI/2;return o;
    };
    const gold=matte(0xe9a64a,60),brass=flat(0xffcd86),milk=matte(0xffedcd);
    const night=matte(0x17142c),velvet=matte(0x741d3e),black=flat(0x241527);
    const rose=matte(0xe4385c),green=matte(0x136071),skin=matte(0xffbd91);
    const hair=matte(0x241a2d),auburn=matte(0x8e2935),blush=matte(0xf07f76);
    const lamp=flat(0xffedaf);
    scene.background=new T.Color(0x110e21);
    scene.fog=new T.FogExp2(0x201129,.038);
    put(scene,new T.HemisphereLight(0xffe6ec,0xb492df,1.36));
    const key=put(scene,new T.DirectionalLight(0xffe2b2,1.75),3,6,4);
    const back=put(scene,new T.PointLight(0xff6e79,39,14),0,3,-2);
    const stage=group(scene);
    cone(stage,night,0,-.13,0,5,5,.24);
    for(const r of [2.26,2.38,3.8,3.85])ring(stage,gold,r,0);
    const ripples=[ring(stage,brass,1,.006),ring(stage,brass,1,.007)];
    // Dark blue city through three illuminated brass windows.
    const windows=group(scene,0,0,-4.2);
    const glass=flat(0x253253),city=flat(0x13182d);
    for(const x of [-3.35,0,3.35]){
      const frame=group(windows,x,0,0);
      block(frame,glass,0,1.7,0,3.04,3.4,.05);
      mesh(frame,new T.CircleGeometry(1.52,48),glass,0,3.4);
      mesh(frame,new T.TorusGeometry(1.53,.036,8,48,PI),gold,0,3.4,.05);
      for(const sign of [-1,1])block(frame,gold,sign*1.53,1.7,.06,.065,3.4,.07);
      for(let j=0;j<7;j++){
        const h=.76+.65*(1+sin(7*x+14*j));
        block(frame,city,(j-3)*.43,h/2,.08,.438,h,.05);
        block(frame,brass,(j-3)*.43,h-.24,.12,.065,.114,.03);
      }
      block(frame,gold,0,2.45,.16,.032,4.9,.04);
      block(frame,gold,0,3.4,.16,3.05,.032,.04);
    }
    const moon=mesh(windows,new T.CircleGeometry(.51,48),lamp,.78,3.67,.04);
    for(const side of [-1,1]){
      for(let i=0;i<8;i++)oval(windows,velvet,side*(4.57+.32*i),3,.25,.29,5,.4);
    }
    const strand=group(scene,0,0,-2.7);
    for(let i=-12;i<=12;i++){
      const x=i*.41,y=3.63+.59*(1-cos(x*1.38));
      block(strand,gold,x,y+.94,0,.012,1.88,.012);
      oval(strand,lamp,x,y,0,.068,.094,.068);
    }
    const table=group(stage);
    cone(table,gold,0,.5,0,.058,.105,1);
    cone(table,gold,0,.06,0,.24,.46,.12);
    cone(table,milk,0,1.05,0,.77,.85,.23);
    ring(table,gold,.846,.95);
    for(const side of [1,-1]){
      cone(table,gold,.47*side,1.17,.07,.217,.198,.021);
      cone(table,milk,.47*side,1.19,.07,.195,.16,.027);
      const napkin=mesh(table,new T.ConeGeometry(.12,.2,4),side>0?green:rose,.47*side,1.302,.07);
      napkin.rotation.z=side*.29;
    }
    cone(table,gold,0,1.2,-.18,.107,.116,.07);
    cone(table,milk,0,1.36,-.18,.052,.061,.29);
    const flame=oval(table,lamp,0,1.59,-.18,.05,.106,.05);
    const candle=put(table,new T.PointLight(0xff9a41,1.8,3),0,1.66,-.13);
    const axis=new V(0,1,0),dir=new V();
    function link(parent,material,radius){
      const o=mesh(parent,rod,material);
      return (a,b)=>{
        o.position.lerpVectors(a,b,.5);
        o.scale.set(radius,dir.subVectors(b,a).length()+.022,radius);
        o.quaternion.setFromUnitVectors(axis,dir.normalize());
      };
    }
    function actor(side){
      const girl=side<0;
      const suit=girl?rose:green,locks=girl?auburn:hair;
      const root=group(stage),body=group(root,0,.81),head=group(body,0,1.12);
      cone(body,suit,0,.36,0,.33,.28,.75);
      cone(body,milk,0,.74,0,.158,.295,.13);
      if(girl){
        cone(body,rose,0,-.071,0,.26,.56,.58);
        ring(body,gold,.542,-.33);
        oval(body,gold,0,.64,.29,.059,.069,.035);
      }else{
        for(const side of [-1,1]){
          const lapel=block(body,night,side*.155,.481,.255,.105,.465,.06);
          lapel.rotation.z=-side*.38;
          oval(body,velvet,side*.073,.696,.299,.09,.061,.041);
        }
        for(const y of [.14,.28])oval(body,gold,0,y,.31,.024,.024,.02);
      }
      oval(head,locks,0,.077,-.089,.565,.596,.526);
      oval(head,skin,0,-.037,.04,.513,.518,.487);
      const eyes=[],tails=[];
      for(const d of [-1,1]){
        oval(head,skin,d*.492,-.067,.014,.101,.135,.075);
        oval(head,blush,d*.313,-.157,.421,.084,.043,.022).rotation.y=d*.55;
        const eye=group(head,d*.196,-.057,.487);
        eyes.push(eye);
        oval(eye,black,0,0,0,.045,.072,.036);
        oval(eye,lamp,-.009,.023,.032,.013,.017,.01);
        oval(head,black,d*.199,.082,.475,.078,.016,.018).rotation.z=d*.12;
        if(girl){
          oval(head,gold,d*.517,-.203,.082,.04,.068,.04);
          const tail=group(head,d*.358,.27,-.23);tails.push(tail);
          for(let i=0;i<4;i++){
            const tuft=oval(tail,i===3?hair:locks,d*i*.033,-.18-i*.213,0,.22-i*.021,.32,.25);
            tuft.rotation.z=d*(.37-.21*i);
          }
        }
      }
      for(let i=-3;i<=3;i++){
        const tuft=oval(head,locks,i*.132,.392-.014*i*i,.272-.017*i*i,.168,.261,.219);
        tuft.rotation.z=girl?i*.27:-.58;
      }
      if(girl){
        for(const d of [-1,1]) oval(head,rose,-.397+d*.071,.395,.235,.12,.083,.061).rotation.z=d*.54;
        oval(head,gold,-.397,.395,.29,.045,.045,.032);
      }
      oval(head,skin,0,-.122,.524,.048,.045,.046);
      const mouth=mesh(head,new T.TorusGeometry(.079,.012,6,16,1.84),velvet,0,-.172,.484);
      mouth.rotation.z=PI*1.5-.92;
      const limbs=[-1,1].map(d=>{
        const elbow=oval(body,suit,0,0,0,.1,.1,.1);
        const palm=oval(body,skin,0,0,0,.102,.107,.116);
        const shoe=oval(root,night,0,0,0,.139,.093,.227);
        return {d,elbow,palm,shoe,upper:link(body,suit,.107),lower:link(body,suit,.091),
          thigh:link(root,night,.106),shin:link(root,girl?milk:night,.085)};
      });
      const shadow=oval(stage,black,0,.005,0,.55,.013,.32);
      return (t,s)=>{
        const a=acting(t,s,side),{r,hold,floor,turn,radius,impact}=s;
        const theta=turn+side*.12*s.breakUp;
        root.position.set(-side*radius*cos(theta),0,side*radius*sin(theta)+.19*s.breakUp);
        root.rotation.y=turn+side*(.91+.48*floor-a.turnAway+.13*a.sign);
        shadow.position.set(root.position.x,.005,root.position.z);
        body.position.y=.81+a.lift;
        body.rotation.set(a.lean,side*.09*a.solo,side*(.1*a.step-.12*a.recoil));
        head.rotation.x=a.nod-.09*a.raise;
        head.rotation.y=side*(.39*(1-floor)-.57*a.verse+.18*s.breakUp-.31*a.solo);
        head.rotation.z=side*(.13*a.sign-.18*a.recoil+.11*a.solo-.11*s.finale);
        const blink=hold(14.98,15.1,15.18,15.34)+hold(46.16,46.24,46.48,46.63)
          +hold(109.12,109.28,110,110.43)+r(215,217);
        for(const eye of eyes)eye.scale.y=1-.91*blink;
        mouth.scale.y=1-.84*s.breakUp-.47*s.echo;
        for(const [i,tail] of tails.entries()){
          const u=t-.11*(i+1);
          tail.rotation.x=-.17-.33*floor-.21*impact-.36*hold(46.28,46.5,46.67,47.36);
          tail.rotation.z=(i?1:-1)*(.11+.13*floor*sin(u*5)+.2*a.sign);
        }
        for(const {d,palm,elbow,upper,lower,shoe,thigh,shin} of limbs){
          const front=d===-side;
          const reach=front?a.reach:.12+.5*floor;
          const wave=front?a.sign+.65*a.raise:.67*a.raise;
          const swing=front?0:.46*floor;
          const shoulder=new V(d*.271,.604,0);
          const hand=palm.position.set(d*(.383+swing-.211*reach),
            -.012+.72*reach+.62*wave+.15*a.solo+.22*s.together,
            .117+.79*reach+.16*wave);
          const touch=front&&girl?s.close*(t<52||t>115?1:0):0;
          hand.lerp(new V(d*.515,.972,.057),touch);
          const meet=front?(s.together*(1-floor)+s.finale):0;
          hand.lerp(new V(d*.29,.786,1.115),meet);
          const joint=elbow.position.lerpVectors(shoulder,hand,.51);
          joint.x+=d*(.102+.13*wave);joint.y-=.162*reach+.05*wave;
          joint.z-=.105*(1-reach);
          upper(shoulder,joint);lower(joint,hand);
          const stride=d*a.step;
          shoe.position.set(d*.159,.093+.154*Math.max(0,stride),.058+.23*stride);
          const hip=new V(.139*d,body.position.y,0);
          const knee=new V(d*.15,.437+Math.max(0,stride)*.152,.06+.14*stride+.08*impact);
          thigh(hip,knee);shin(knee,shoe.position);
        }
      };
    }
    const actors=[actor(1),actor(-1)];
    return ({time:t,aspect})=>{
      const s=score(t),{hold,r,close,echo,floor,turn,impact,breakUp,finale}=s;
      for(const act of actors)act(t,s);
      // The table moves upstage as the two leave it, still visible behind the dance.
      table.position.z=-3.37*floor;
      table.position.x=-1.85*floor;
      const breeze=hold(23.58,23.85,24.07,24.9)-hold(25.04,25.32,25.65,26.33)
        +hold(46.16,46.33,46.57,47.22);
      flame.rotation.z=-.69*breeze+.09*sin(t*4.6)*(1-finale);
      flame.scale.y=.103*(1+.32*impact-.68*hold(46.16,46.36,47.2,49));
      candle.intensity=1.5+impact+.6*s.glow-.96*breakUp;
      for(let i=0;i<2;i++){
        const dt=t-signalTime(t,i);
        const wave=clamp(dt/1.83);
        ripples[i].visible=dt>0&&wave<1;
        ripples[i].scale.setScalar(.68+wave*2.88);
        ripples[i].position.y=.007-.029*wave**5;
      }
      strand.position.y=.91*(1-s.glow)+.94*breakUp-.46*floor;
      strand.rotation.z=.074*breeze+.05*floor*sin(turn);
      moon.position.x=.83-1.6*r(0,219);
      glass.color.setRGB(.025+.086*s.glow,.036+.032*floor,.125+.08*breakUp);
      key.intensity=1.05+1.23*s.glow+.16*impact;
      back.position.x=2.7*sin(turn*.5)-1.4*breakUp;
      back.color.setRGB(1-.8*breakUp,.22+.26*floor,.25+.75*breakUp);
      back.intensity=18+26*s.glow+5*impact;
      // Framed shots: push to the dark tips of her hair, reverse to his reply.
      const portrait=aspect<1;
      const focus=close*(t<52||t>115?1:-1);
      const angle=-.49+.54*r(0,15.74)+.33*hold(27.5,31.42,39,43.2)
        -.47*hold(46.16,52,70.54,78.5)+.31*hold(90.12,98,105.82,109)
        -.26*hold(117.74,125.58,141.24,157.02)+.52*hold(157,171,184.26,204);
      const high=hold(100,102,105.82,109)+hold(188.36,193.8,197,204);
      const elevation=.135+.26*(1-r(0,15.74))+.42*high+.08*breakUp-.084*close;
      const distance=Math.max(7.69,6.32/aspect)*(1-.33*close-.11*echo+.14*floor-.13*finale);
      const tx=focus*(portrait?1.03:.78),ty=1.3+.45*close+.12*echo+.21*finale;
      camera.position.set(tx+distance*sin(angle)*cos(elevation),ty+distance*sin(elevation),distance*cos(angle)*cos(elevation));
      camera.lookAt(tx,ty,0);
      camera.setViewOffset(1000*aspect,1000,0,portrait?154:145,1000*aspect,1000);
    };
  }
  function signalTime(t,i){
    const events=i?[25.04,29.46,45.16,87.82,105.82,123.62,172.66,188.36]:
      [15.74,23.58,27.5,43.2,78.5,90.12,117.74,157.02,184.26,203.56];
    let last=-10;
    for(const a of events)if(t>=a)last=a;
    return last;
  }

  // Local line cues for the supplied recording. Prefer a future catalog edition.
  const lines=[];
  function stanza(times, phrases) {
    phrases.forEach((text,i)=>lines.push({start:times[i],end:times[i+1],text}));
  }
  function refrain(times,ball) {
    stanza(times,[
      'От тебя прёт сигаретой, но я люблю',
      'Твои жжённые волосы — мне так похую',
      'Наше первое свидание и наш ресторан',
      ball?'Приглашаю тебя выйти со мной на бал':'Приглашаю тебя выпить со мной бокал'
    ]);
  }
  refrain([15.56,19.48,23.36,27.32,31.25],false);
  refrain([31.25,35.18,39.06,43.02,47.12],false);
  stanza([47.12,51.25,55.06,58.74,62.63,66.55,70.54,74.28,78.32],[
    'А-а, ты любила нюхать больше чем меня',
    'От тя отказалась вся твоя семья',
    'Ты обошла в городе всю нашу табачку',
    'Тебе не повезло, я спрячу твою заначку',
    'Зипка за зипкой, ты тянешься ко мне с улыбкой',
    'Зипка за зипкой, возьми мне 0.5 пива (Сука)',
    'Ты еще та шлюха, но не понимаю я',
    'Что я в тебе нашел, но ты привлекательная'
  ]);
  refrain([78.32,82.25,86.14,90.1,94.02],true);
  refrain([94.02,97.94,101.84,105.8,109.96],true);
  for(const start of [110.04,113.96]) stanza([start,start+1.84],['Выйти со мной на бал']);
  refrain([156.8,160.7,164.59,168.57,172.5],false);
  refrain([172.5,176.4,180.29,184.26,188.4],true);

  function prepare({layer}) {
    const player=layer.closest('[data-player]');
    const lyrics=player?.querySelector('[data-lyrics]');
    const track=window.giftTracks?.find(item=>item.id==='t01');
    if(!lyrics || !track) return;
    if(!track.lyrics?.lines?.length) track.lyrics={lines};
    if(lyrics.classList.contains('lyrics--empty')){
      lyrics.replaceChildren();
      lyrics.classList.remove('lyrics--empty');
    }
  }
  GiftScenes.register('t01',{stillTime:31.7,lyricOffset:false,shade:false,prepare,paint,create});
})();



