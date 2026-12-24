/* Кошачьи тайны · автономная сцена для Эвелины */
(() => {
  'use strict';
  const cats = [
    { name:'Бусинка', wish:'Пусть рядом всегда будут те, с кем можно смеяться до слёз.',
      fur:['#504859','#322e40','#1c1928','#100f1b','#9c8193','#e6bbbe'], eye:['#d49558','#ffdb95'] },
    { name:'Ириска', wish:'Пусть у тебя почаще случаются дни, которые хочется прожить ещё раз.',
      fur:['#fff7e6','#ffe0c3','#e9a978','#a5675f','#fff3de','#764558'], eye:['#67948e','#c5f7c4'] },
    { name:'Луна', wish:'Пусть у тебя всегда хватает смелости мечтать по-крупному.',
      fur:['#d4cce1','#a49ab7','#786782','#514263','#ede4f6','#523551'], eye:['#7896d2','#cbebff'] }
  ];
  let serial = 0;
  const star = '<path d="M12 1Q13 11 21 12Q13 13 12 23Q11 13 3 12Q11 11 12 1Z" fill="currentColor"/>';
  const icons = {
    star, pause:'<path d="M8 5V19M16 5V19" stroke-width="2.6"/>',
    play:'<path d="M7 4L20 12L7 20Z"/>',
    hint:'<path d="M9 17C9 14 5.5 13.5 5.5 9A6.5 6.5 0 0 1 18.5 9C18.5 13.5 15 14 15 17ZM10 21H14M12 16V12L10 10M12 12L14 10"/>',
    close:'<path d="M5 5L19 19M19 5L5 19"/>',
    paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.3" ry="3.1" transform="rotate(-25 4 10)"/><ellipse cx="9" cy="6" rx="2.25" ry="3.25"/><ellipse cx="15.3" cy="6" rx="2.25" ry="3.25"/><ellipse cx="20" cy="10" rx="2.3" ry="3.1" transform="rotate(25 20 10)"/><path d="M12 11C8 11 3 18 6 20C8 22 10 20 12 20S16 22 18 20C21 18 16 11 12 11Z"/></g>'
  };
  const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
  const heart = 'M0 -5C-11 -20 -27 -1 0 15C27 -1 11 -20 0 -5Z';

  // Каждый портрет имеет собственные градиенты даже при нескольких копиях на странице.
  function portrait(index) {
    const {fur:[a,b,c,d,light,ink],eye} = cats[index];
    const id = 'ee' + ++serial;
    const url = key => 'url(#' + id + key + ')';
    const mirror = part => part + '<g transform="translate(360 0) scale(-1 1)">' + part + '</g>';
    const side = i => `translate(${i ? 360 : 0} 0) scale(${i ? -1 : 1} 1)`;
    const ear = `<path fill="${url('coat')}" stroke="${light}" stroke-width="2" d="M57 114C47 93 33 11 49 9C71 6 123 42 138 66L118 108Z"/>
       <path fill="${url('ear')}" d="M63 101C57 77 43 23 54 22Q84 32 119 71Z"/>
       <path fill="${a}" d="M59 106L54 64L69 81L64 54L83 75L85 60L98 84Z"/>
       <path fill="none" stroke="${light}" stroke-linecap="round" d="M56 59L72 84L70 68M52 48L57 70M53 15Q83 24 103 43"/>`;
    const paw = `<path fill="${url('coat')}" stroke="${d}" stroke-width="2" d="M100 277C67 298 74 328 118 328Q166 331 163 304Q158 273 127 271"/>
       <path fill="none" stroke="${d}" stroke-width="3" stroke-linecap="round" d="M101 324Q97 313 103 308M125 327Q121 314 126 311"/>
       <path fill="none" stroke="${light}" opacity=".57" stroke-width="2" d="M87 304Q91 290 107 286M104 311L107 307M129 313L132 309"/>`;
    const eyeDetail = `<g class="ee-lid">
       <path fill="#161021" stroke="#15111d" stroke-width="4" d="M87 129C76 127 74 120 74 120Q85 126 94 118C126 89 161 128 147 157C135 182 85 180 87 129Z"/>
       <ellipse cx="119" cy="142" rx="29" ry="30" fill="${url('iris')}"/>
       <path fill="none" stroke="#fff1d3" opacity=".8" stroke-linecap="round" stroke-width="2" d="M99 158Q116 180 138 158"/>
       </g>`;
    const eyeAt = (x,i) => `<g transform="translate(${x} 142)"><g class="ee-lid"><g class="ee-pupil">
       <ellipse cy="-4" rx="22.5" ry="26.5" fill="#100e1a"/>
       <ellipse cy="-14" rx="19" ry="11" fill="${url('shine')}"/>
       <circle cx="-10" cy="-13" r="7" fill="#fffbec"/><circle cx="-1" cy="-20" r="2.6" fill="white"/>
       <path transform="translate(10 9) scale(.31)" fill="#ffdee3" d="${heart}"/>
       <circle cx="4" cy="15" r="1.6" fill="#fff5c3"/>
      </g></g><path class="ee-shut" d="M-25 -1Q0 21 25 -1M${i?22:-22} 1l${i?7:-7} 1" stroke="${index ? d : light}" fill="none" stroke-linecap="round" stroke-width="5"/></g>`;
    const ribbon = index === 1 ? ['#ffdbb0','#df7d59','#a93939'] : index === 2 ? ['#ece6ff','#b397d2','#684377'] : ['#ffd4d6','#e4809d','#902f56'];
    return `<svg class="ee-cat" viewBox="0 0 360 340" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="${id}coat" cx=".4" cy=".2" r=".85"><stop stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset=".87" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></radialGradient>
      <linearGradient id="${id}ear" x2=".45" y2="1"><stop stop-color="#f8b8b2"/><stop offset=".55" stop-color="#ca758a"/><stop offset="1" stop-color="#713452"/></linearGradient>
      <linearGradient id="${id}iris" x2="0" y2="1"><stop stop-color="#36243a"/><stop offset=".6" stop-color="${eye[0]}"/><stop offset="1" stop-color="${eye[1]}"/></linearGradient>
      <linearGradient id="${id}shine" x2="0" y2="1"><stop stop-color="#9796bc" stop-opacity=".65"/><stop offset="1" stop-color="#998dba" stop-opacity="0"/></linearGradient>
      <radialGradient id="${id}blush"><stop stop-color="#ff91a7" stop-opacity=".68"/><stop offset="1" stop-color="#e26390" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}tie" x2=".1" y2="1"><stop stop-color="${ribbon[0]}"/><stop offset=".42" stop-color="${ribbon[1]}"/><stop offset=".64" stop-color="${ribbon[2]}"/><stop offset=".92" stop-color="${ribbon[1]}"/><stop offset="1" stop-color="${ribbon[0]}"/></linearGradient>
      <radialGradient id="${id}gold" cx=".32" cy=".2" r=".83"><stop stop-color="white"/><stop offset=".32" stop-color="#ffe4ab"/><stop offset=".7" stop-color="#ca8051"/><stop offset=".9" stop-color="#995054"/><stop offset="1" stop-color="#ffe4b2"/></radialGradient>
    </defs>
    <g class="ee-tail">
      <path d="M238 285C323 350 360 271 333 236" fill="none" stroke="${d}" stroke-width="42" stroke-linecap="round"/>
      <path d="M238 281C323 346 357 270 331 235" fill="none" stroke="${url('coat')}" stroke-width="37" stroke-linecap="round"/>
      <path d="M315 245Q333 250 348 231C336 200 300 221 315 245" fill="${a}"/>
      <path d="M315 232Q323 208 344 227" fill="none" stroke="${light}" stroke-width="2"/>
    </g>
    <path d="M108 176Q70 211 74 270Q38 322 118 320H242Q322 322 286 270Q290 211 252 176" fill="${url('coat')}" stroke="${d}" stroke-width="2"/>
    ${mirror(`<path fill="${a}" opacity=".58" d="M75 269Q79 224 99 211L86 239L94 236L86 257L90 248L101 262Z"/>
      <path fill="none" stroke="${d}" stroke-width="2" d="M133 243Q104 262 126 289M155 277Q167 290 165 313"/>`)}
    <path fill="${a}" opacity=".76" d="M118 207L180 220L242 207L218 260L211 250L198 287L192 278L180 301L165 278L159 285L144 250L140 259Z"/>
    ${[0,1].map(i=>`<g transform="${side(i)}"><g class="ee-paw ee-paw${i}">${paw}</g></g>`).join('')}
    <g class="ee-head">
      ${[0,1].map(i=>`<g transform="${side(i)}"><g class="ee-ear ee-ear${i}">${ear}</g></g>`).join('')}
      <path fill="${url('coat')}" stroke="${light}" stroke-width="1.6" d="M51 111Q81 44 159 48L150 40Q170 40 177 47Q185 35 200 35L195 45L218 42L210 49Q283 52 309 111L319 105L314 124L327 120L318 139L329 140L319 155L325 156Q305 201 239 212Q181 229 121 212Q55 201 35 156L41 155L31 140L42 139L33 120L46 124L41 105Z"/>
      ${mirror(`<path opacity=".6" fill="${a}" d="M49 138L42 112L63 128L61 116L82 140L57 135L66 145Z"/>
        <path stroke="${light}" opacity=".45" stroke-linecap="round" stroke-width="2" fill="none" d="M64 108Q87 67 131 59M58 123L66 129M42 145L54 152M95 95Q103 89 112 92"/>
        <path fill="${index ? d : a}" opacity=".45" d="M136 56Q142 74 156 82L155 54L161 52L177 88L180 50Z"/>
        <ellipse cx="79" cy="172" rx="30" ry="15" fill="${url('blush')}"/>
        <path stroke="#ffb5bd" stroke-width="2.2" stroke-linecap="round" d="M69 173l3 -4M77 174l3 -4M85 173l3 -4"/>
        <path fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round" opacity=".87" d="M69 163Q44 152 6 156M71 174Q42 170 15 182M81 181Q58 183 32 200"/>
        ${eyeDetail}`)}
      ${eyeAt(119,0)}${eyeAt(241,1)}
      <g fill="${ink}" opacity=".17"><ellipse cx="166" cy="180" rx="19" ry="13"/><ellipse cx="194" cy="180" rx="19" ry="13"/></g>
      <path d="M164 178Q170 188 180 177Q190 188 196 178M180 177V171" fill="none" stroke="${index ? '#5d3544' : '#f5cbc6'}" stroke-linecap="round" stroke-width="3"/>
      <path d="M172 166Q180 162 188 166Q189 170 180 174Q171 170 172 166" fill="#f2a0aa"/><path d="M175 167h4" stroke="#ffdada" stroke-width="2" stroke-linecap="round"/>
      ${index===2 ? '<path d="M188 71A12 12 0 1 0 194 89A11 11 0 0 1 188 71" fill="#ffe1a0"/>' : ''}
      ${index===1 ? '<path fill="#fff2db" d="M180 81Q176 131 150 156Q180 146 210 156Q184 131 180 81"/>' : ''}
    </g>
    <g class="ee-tie">
     ${mirror(`<path fill="url(#${id}tie)" stroke="${ribbon[1]}" d="M176 226Q138 229 121 261L138 257L146 270Q158 237 181 235"/>
      <path fill="${url('tie')}" stroke="${ribbon[0]}" d="M180 223Q119 184 118 216C106 264 145 236 180 233Z"/>
      <path fill="${ribbon[2]}" d="M173 229Q124 215 122 236Q132 244 173 229"/>
      <path fill="${ribbon[0]}" d="M169 224Q149 204 125 208Q142 207 169 224"/>`)}
     <path transform="translate(180 229) scale(1.05)" fill="${url('gold')}" stroke="#ffe0bc" d="${heart}"/>
     <path transform="translate(180 229) scale(.66)" fill="${url('ear')}" d="${heart}"/>
     <circle cx="176" cy="225" r="2" fill="#fff3db"/>
    </g>
    </svg>`;
  }

  // Статичный город рисуется при изменении размеров. Передний слой пропускает касания.
  function nightView(root) {
    const canvas = root.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const front = root.querySelector('.ee-fx');
    const fx = front.getContext('2d');
    const back = document.createElement('canvas');
    const g = back.getContext('2d');
    const spark = new Path2D('M0 -1Q.08 -.06 .78 0Q.08 .06 0 1Q-.08 .06 -.78 0Q-.08 -.06 0 -1Z');
    const love = new Path2D(heart);
    const particles = [];
    let w,h,scale,floor,stars=[],seed;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    function glow(x,y,r,color) {
      const grad = g.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,color);
      grad.addColorStop(1,'transparent');
      g.fillStyle=grad;
      g.fillRect(x-r,y-r,2*r,2*r);
    }
    function jewel(c,x,y,size,color) {
      c.save();
      c.fillStyle=color;
      c.translate(x,y);
      c.scale(size,size);
      c.fill(spark);
      c.restore();
    }
    function town(layer) {
      const unit = Math.max(12,Math.min(w/14,h/11)) * (1 + layer*.35);
      let x=-unit;
      while(x<w) {
        const width=unit*(.42+random()*.72);
        const y=floor-(.07+random()*.16-layer*.032)*h;
        const roof=width*(.32+random()*.66);
        g.fillStyle=['#59415c','#382c47','#241f35'][layer];
        g.fillRect(x,y,width,floor-y);
        g.fillRect(x+width*.66,y-roof*.75,width*.13,roof);
        g.beginPath();
        g.moveTo(x-3,y+1);
        g.lineTo(x+width*.48,y-roof);
        g.lineTo(x+width+3,y+1);
        g.fill();
        g.strokeStyle='#ffb6b530';
        g.stroke();
        const step=width/4;
        for(let i=1;i<=3;i++) for(let j=y+step*.6;j<floor;j+=step*1.35) {
          const lit = random()>.66;
          const left=x+i*step;
          g.fillStyle=lit ? (random()>.4?'#ffcd9d99':'#ffb99e5c'):'#100e202e';
          g.fillRect(left-step*.2,j,step*.4,step*.67);
          if(lit) glow(left,j,step*1.5,'#ffb27b40');
        }
        x+=width-.5;
      }
    }
    function resize() {
      seed=81;
      w=root.clientWidth; h=root.clientHeight;
      if(!w||!h) return;
      floor=root.querySelector('.ee-sill').offsetTop;
      scale=Math.min(devicePixelRatio||1,2,2200/Math.max(w,h));
      back.width=front.width=canvas.width=Math.round(w*scale);
      back.height=front.height=canvas.height=Math.round(h*scale);
      for(const context of [ctx,g,fx]) context.setTransform(scale,0,0,scale,0,0);
      stars=[];
      glow(w*.52,floor*.9,h*.55,'#ffacb347');
      for(let i=0;i<Math.min(620,w*h/1800);i++) {
        const x=random()*w,y=random()*floor;
        const r=random()**3*1.45+.32;
        g.fillStyle='rgba(255,230,212,'+(.15+random()*.67)+')';
        g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
        if(i%8===0) {
          stars.push({x,y,r:2+random()*5,t:random()*6});
          glow(x,y,11,'#ffd9cf40');
        }
      }
      for(let i=0;i<3;i++) town(i);
      // Свисающие золотые звёзды и жемчужины по краям окна.
      for(const side of [-1,1]) {
        g.save();
        if(side===1){g.translate(w,0);g.scale(-1,1);}
        const narrow=w<=h;
        const end=w*.345;
        g.beginPath();
        for(let i=0;i<=100;i++) {
          const t=i/100,x=end*t,y=(.04+.17*Math.sin(Math.PI*t)-.05*t)*floor;
          g.lineTo(x,y);
          if(i%3===0){g.fillStyle='#ffdfb6bf';g.fillRect(x-1,y-1,2,2);}
        }
        g.strokeStyle='#f7cf9f85';g.stroke();
        for(const [p,q] of (narrow ? [[.15,.42],[.25,.134]] : [[.219,.374],[.273,.233],[.321,.112]])) {
          const x=w*p,t=x/end,y=floor*q;
          g.beginPath();g.moveTo(x,(.04+.17*Math.sin(Math.PI*t)-.05*t)*floor);g.lineTo(x,y);
          g.stroke();
          for(const j of [14,23]) {
            g.beginPath();g.arc(x,y-j,1.8,0,Math.PI*2);g.fill();
          }
          glow(x,y,22,'#ffb27655');
          jewel(g,x,y,w<600?7:11,'#ffdda4');
        }
        g.restore();
      }
    }
    function burst(el,n,still) {
      if(still) return;
      if(n>24) particles.length=0;
      if(h<500) n=Math.ceil(n*.55);
      const rect=el.getBoundingClientRect(),area=root.getBoundingClientRect();
      for(let i=0;i<n;i++) {
        particles.push({x:rect.left+rect.width/2-area.left,y:rect.top+rect.height*(el.classList.contains('ee-kitten') ? .14 : .42)-area.top,
          vx:(Math.random()-.5)*Math.min(w*.8,390),vy:-95-Math.random()*210,
          life:1.2+Math.random()*.75,size:.22+Math.random()*.46,t:0,angle:Math.random()*5});
      }
      particles.splice(0, Math.max(0,particles.length-44));
    }
    function draw(time,dt,sky,complete,still) {
      if(!w||!h) return;
      ctx.clearRect(0,0,w,h);
      ctx.drawImage(back,0,0,w,h);
      if(still) particles.length=0;
      for(const s of stars) {
        ctx.globalAlpha=still ? .8 : .6+.38*Math.sin(time*1.7+s.t);
        jewel(ctx,s.x,s.y,s.r*(sky?1.48:1),'#ffe9cc');
      }
      ctx.globalAlpha=1;
      if(sky) {
        const points=complete ?
          [[0,.94],[-.91,.13],[-.91,-.36],[-.6,-.61],[-.3,-.56],[0,-.28],[.3,-.56],[.6,-.61],[.91,-.36],[.91,.13],[0,.94]] :
          [[-.93,.28],[-.75,-.53],[-.45,-.18],[0,-.3],[.45,-.18],[.75,-.53],[.93,.28]];
        const size=Math.min(floor*.42,w*.405);
        ctx.beginPath();
        for(const [x,y] of points) ctx.lineTo(w/2+x*size,floor*.66+y*size);
        ctx.strokeStyle='#ffe3c789';ctx.stroke();
        for(const [x,y] of points) jewel(ctx,w/2+x*size,floor*.66+y*size,9,'#ffefcc');
        for(let i=0;i<42;i++) {
          const phase=(time*.14+i*.618)%1;
          ctx.globalAlpha=Math.sin(Math.PI*phase);
          jewel(ctx,((i*137.1)%w),floor*phase,2+(i%5),'#ffeac7');
        }
        ctx.globalAlpha=1;
      }
      fx.clearRect(0,0,w,h);
      for(let i=particles.length-1;i>=0;i--) {
        const p=particles[i];
        p.t+=dt;
        if(p.t>=p.life){particles.splice(i,1);continue;}
        p.vx*=Math.exp(-dt*.75);
        p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*290;
        fx.save();
        fx.translate(p.x,p.y);fx.rotate(.55*Math.sin(p.t*6+p.angle));
        fx.scale(p.size,p.size);fx.globalAlpha=Math.min(1,(p.life-p.t)*2.5);
        fx.fillStyle=['#ffc5d4','#ec87ac','#ffe4bd'][i%3];
        fx.fill(love);fx.restore();
      }
    }
    function release() {
      if(!w) return;
      particles.length=0;
      w=h=0;
      // При переходе к клипу отдать буферы браузеру.
      for(const layer of [front,canvas,back]) layer.width=layer.height=0;
    }
    return {resize,burst,draw,release};
  }

  function markup(inline) {
    return `<div class="ee-world">
      <canvas aria-hidden="true"></canvas>
      <div class="ee-curtain"></div><div class="ee-curtain ee-right"></div>
      <div class="ee-sill"></div>
      <div class="ee-top">
        <button type="button" class="ee-chip" data-do="album">${icon('paw')}<span>Коллекция</span><b></b></button>
        <div>
         <button type="button" class="ee-chip ee-help" data-do="help" aria-label="Подсказки">${icon('hint')}<span>Подсказки</span></button>
         <button type="button" class="ee-chip" data-do="pause" aria-label="Пауза эффектов">${icon('pause')}</button>
         ${inline?'':`<button type="button" class="ee-chip" data-do="exit" aria-label="Вернуться к подарку">${icon('close')}</button>`}
        </div>
      </div>
      <header class="ee-heading">
        <div class="ee-kicker">${icon('star')} Для Эвелины ${icon('star')}</div>
        <h1>Кошачьи <em>тайны</em></h1>
        <p>Погладь котёнка или позови его друзей</p>
      </header>
      <button class="ee-moon" type="button" data-do="moon" aria-label="Месяц в окне" aria-pressed="false"></button>
      ${['','ee-right'].map(side=>`<button class="ee-bow ${side}" type="button" data-do="bow" aria-label="Бантик на ${side?'правой':'левой'} шторе"></button>`).join('')}
      <button type="button" class="ee-books" data-do="candle" aria-label="Загадать желание и задуть свечу" aria-pressed="false"></button>
      <button type="button" class="ee-visitor" data-do="visitor" aria-label="Кто выглядывает из-за шторы?" hidden>${portrait(0)}</button>
      <div class="ee-stage">
        <div class="ee-pillow"></div>
        <div class="ee-cast"></div>
        <button type="button" class="ee-kitten" data-do="pet"></button>
        <svg class="ee-thread" viewBox="0 0 310 70" fill="none" aria-hidden="true">
         <path d="M288 12C264 69 189 15 162 44S89 61 103 41S156 66 66 64Q31 63 8 38" stroke="#632344" stroke-width="6"/>
         <path d="M288 12C264 69 189 15 162 44S89 61 103 41S156 66 66 64Q31 63 8 38" stroke="#eb91a8" stroke-width="3"/>
        </svg>
        <button class="ee-yarn" data-do="yarn" type="button" aria-label="Розовый клубок"></button>
      </div>
      <canvas class="ee-fx" aria-hidden="true"></canvas>
      <div class="ee-note" role="status" aria-live="polite"></div>
    </div>
    <dialog class="ee-sheet" aria-label="Кошачьи тайны">
      <button type="button" class="ee-x" data-do="back" aria-label="Закрыть" autofocus>${icon('close')}</button>
      <div class="ee-page"></div>
    </dialog>`;
  }

  const mounted = new WeakMap();
  function mount(host, {inline=false,storageKey='evelina.eggs.v1',sleepAfter=15000,onReset}={}) {
    if(!(host instanceof HTMLElement)) throw new TypeError('Нужен HTML-элемент для размещения модуля');
    if(mounted.has(host)) return mounted.get(host);
    const wrap=document.createElement('div');
    wrap.className='ee-module';
    wrap.innerHTML=(inline?'':`<button type="button" class="ee-peek" aria-label="Кошачьи тайны" aria-haspopup="dialog">${portrait(0)}</button>`)+
      (inline?'<div class="ee-scene">':'<dialog class="ee-scene" aria-label="Кошачьи тайны">')+markup(inline)+(inline?'</div>':'</dialog>');
    host.append(wrap);
    const $=s=>wrap.querySelector(s);
    const scene=$('.ee-scene'),root=$('.ee-world'),launch=$('.ee-peek'),sheet=$('.ee-sheet');
    const stage=$('.ee-stage'),pet=$('.ee-kitten'),yarn=$('.ee-yarn'),moon=$('.ee-moon');
    const note=$('.ee-note'),pause=$('[data-do="pause"]'),album=$('[data-do="album"]');
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const events=new AbortController();
    const on=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal:events.signal});
    const night=nightView(root);
    // В эту комнату можно попасть только с собранной коллекцией.
    const found=new Set([0,1,2]);
    let paused=false,still=false,blocked=false,busy=false,active=0,sky=false,finale=false,sleep=false;
    let timer,frame=0,last=0,time=0,nextBlink=2.8,drag=null,stopped=false,visible=true;
    let targetX=0,targetY=0,x=0,y=0;
    try {
      const data=JSON.parse(localStorage.getItem(storageKey));
      if(Array.isArray(data?.found)) for(const i of data.found) {
        if(Number.isInteger(i)&&cats[i]) found.add(i);
      }
      paused=data?.paused===true;
    } catch { /* Хранилище может быть отключено. */ }
    function progress(save=true) {
      album.querySelector('b').textContent=found.size+' / 3';
      if(save) try {localStorage.setItem(storageKey,JSON.stringify({found:[...found],paused}));} catch {}
    }
    function hint(text='Погладь котёнка') {
      note.innerHTML=`<div class="ee-whisper">${icon('star')}<span>${text}</span>${icon('star')}</div>`;
    }
    function showCat(i) {
      active=i;
      pet.innerHTML=portrait(i);
      pet.setAttribute('aria-label','Погладить котёнка'+(found.has(i)?' · '+cats[i].name:''));
      $('.ee-visitor').hidden=i===0;
      animate(pet.querySelector('.ee-cat'),[{opacity:0,translate:'0 7%'},{opacity:1,translate:'0 -1%',offset:.68},{translate:'0 0'}],480);
    }
    function setSky(value) {
      sky=value;
      root.classList.toggle('ee-sky',sky);
      moon.setAttribute('aria-pressed',sky);
      paint();
    }
    function animate(el,frames,duration) {
      if(!still) el.animate(frames,{duration,easing:'cubic-bezier(.2,.7,.25,1)'});
    }
    function discover(i) {
      leaveFinale();
      found.add(i);progress();
      if(active!==i) showCat(i);
      pet.setAttribute('aria-label','Погладить котёнка · '+cats[i].name);
      animate(pet.querySelector('.ee-head'),[{translate:'0 0'},{translate:'0 8px',rotate:'-5deg'},{translate:'0 0'}],650);
      animate(pet.querySelector('.ee-paw0'),[{transform:'none'},{transform:'translate(-6px,-25px) rotate(14deg)'},{transform:'none'}],770);
      night.burst(pet,9,still);
      note.innerHTML=`<strong>${cats[i].name}</strong><p>${cats[i].wish}</p>
      ${found.size===3?'<button type="button" data-do="finale">Открыть сюрприз '+icon('star')+'</button>':''}`;
    }
    function leaveFinale() {
      finale=false;
      root.classList.remove('ee-finale');
      $('.ee-cast').replaceChildren();
    }
    function surprise() {
      if(found.size!==3) return;
      clearTimeout(timer);showCat(0);finale=true;
      root.classList.add('ee-finale');
      $('.ee-cast').innerHTML=portrait(1)+portrait(2);
      setSky(true);night.burst(pet,44,still);
      $('.ee-heading h1').innerHTML='С днём рождения, <em>Эвелина!</em>';
      $('.ee-heading p').textContent='Теперь у тебя есть своё созвездие';
      note.innerHTML='<strong>Три котёнка, одно желание</strong><p>Пусть у тебя будет как можно больше поводов сказать «Как же мне хорошо!»</p><button type="button" data-do="return">Вернуться к окну</button>';
    }
    const originalTitle=$('.ee-heading').innerHTML;
    function resetView() {
      leaveFinale();showCat(0);setSky(false);
      $('.ee-heading').innerHTML=originalTitle;
      hint();
    }
    function panel(which) {
      const page=$('.ee-page');
      if(which==='album') {
        page.innerHTML=`<h2>Коллекция <em>${found.size} / 3</em></h2>
          ${cats.map(({name,wish},i)=>found.has(i)?
            `<button type="button" class="ee-entry" data-do="cat${i}">${portrait(i)}<span><strong>${name}</strong>${wish}</span></button>`:
            `<div class="ee-entry ee-missing">${icon('paw')}<span>Котёнок ещё прячется</span></div>`).join('')}
          <button type="button" class="ee-primary" data-do="${found.size===3?'finale':'help'}">${found.size===3?'Открыть сюрприз':'Где искать?'}</button>
          <button class="ee-link" type="button" data-do="confirm">Начать поиски заново</button>`;
      } else if(which==='help') {
        page.innerHTML=`<h2>Подсказки</h2>
         <p>Проведи пальцем или мышью перед котёнком. Погладь его касанием или щелчком.</p>
         <p>Покати клубок к подушке или просто нажми на него. Кто прибежит поиграть?</p>
         <p>Коснись месяца, чтобы зажечь звёзды. Ещё одно касание вернёт обычное небо.</p>
         <p>Нажми на любой из бантиков на шторах. ${still?'Сейчас движение отключено.':'А если подождёшь '+Math.ceil(sleepAfter/1000)+' секунд, котёнок уснёт.'}</p>
         <p>Загадай желание и погаси свечу на книгах. Если у шторы появятся ушки, коснись их.</p>
         <p>Общий портрет можно снова открыть в коллекции.</p>
         <button type="button" class="ee-primary" data-do="back">К котятам</button>`;
      } else {
        page.innerHTML='<h2>Начать заново?</h2><p>Котята снова спрячутся. Первую подсказку ищи у пластинки в начале страницы.</p><button type="button" class="ee-primary" data-do="reset">Сбросить коллекцию</button><button type="button" class="ee-link" data-do="album">Отмена</button>';
      }
      if(!sheet.open) sheet.showModal();
      sheet.scrollTop=0;
      $('.ee-x').focus({preventScroll:true});
      refresh();
    }
    function closeSheet() {
      if(sheet.open) sheet.close();
      refresh();
    }
    function action(key,el) {
      if(['album','help','confirm'].includes(key)) return panel(key);
      if(sheet.open) closeSheet();
      if(finale && !['pause','exit','back','bow','candle','finale'].includes(key)) resetView();
      switch(key) {
        case 'exit': close(); break;
        case 'pause': paused=!paused;progress();refresh();break;
        case 'pet': discover(active);break;
        case 'bow':
          night.burst(el,22,still);
          animate(el,[{rotate:'0deg'},{rotate:'-12deg'},{rotate:'7deg'},{rotate:'0deg'}],680);
          if(still) el.classList.toggle('ee-loved');
          break;
        case 'visitor': discover(0);pet.focus({preventScroll:true});break;
        case 'candle': {
          const dark=root.classList.toggle('ee-dark');
          el.setAttribute('aria-pressed',dark);
          el.setAttribute('aria-label',dark?'Зажечь свечу':'Загадать желание и задуть свечу');
          if(dark) night.burst(el,6,still);
          break;
        }
        case 'moon':
          setSky(!sky);
          if(sky) discover(2);
          else {showCat(0);hint();}
          break;
        case 'yarn':
          animate(yarn,[{transform:'none'},{transform:'translateX(-70%) rotate(-100deg)'},{transform:'translateX(-46%) rotate(-63deg)'},{transform:'none'}],1050);
          discover(1);break;
        case 'reset':
          close();onReset();
          break;
        case 'return': resetView();break;
        case 'finale': surprise();break;
        case 'cat0': case 'cat1': case 'cat2':
          setSky(key==='cat2');discover(Number(key.at(-1)));break;
      }
    }

    function awake() {
      if(sleep) {
        sleep=false;
        root.classList.remove('ee-asleep');
      }
      clearTimeout(timer);
      if(!stopped&&!finale&&!still) timer=setTimeout(()=>{
        sleep=true;
        root.classList.add('ee-asleep');
        targetX=targetY=0;
      },sleepAfter);
    }
    function follow(e) {
      if(stopped) return;
      awake();
      if(still) return;
      const r=pet.getBoundingClientRect();
      targetX=Math.tanh((e.clientX-r.left-r.width/2)/Math.max(85,r.width*.52));
      targetY=Math.tanh((e.clientY-r.top-r.height*.42)/Math.max(85,r.height*.52));
    }
    function paint(dt=0) {
      night.draw(time,dt,sky,finale,still);
    }
    function tick(now) {
      frame=0;
      if(stopped||still) return;
      const dt=last?Math.min(.06,(now-last)/1000):0;
      if(last && dt<.025) {frame=requestAnimationFrame(tick);return;}
      last=now;time+=dt;
      x+=(targetX-x)*(1-Math.exp(-dt*8));
      y+=(targetY-y)*(1-Math.exp(-dt*8));
      if(time>nextBlink && !sleep) {
        nextBlink=time+2.7+Math.random()*4;
        for(const lid of root.querySelectorAll('.ee-lid')) {
          animate(lid,[{scale:'1 1'},{scale:'1 .045',offset:.42},{scale:'1 1'}],195);
        }
      }
      root.style.setProperty('--ee-look',x.toFixed(3));
      root.style.setProperty('--ee-rise',y.toFixed(3));
      paint(dt);
      frame=requestAnimationFrame(tick);
    }
    function refresh() {
      if(events.signal.aborted) return;
      blocked=busy||!!document.querySelector('[data-player]:not([hidden]), #finale[open]');
      if(launch) launch.hidden=blocked;
      if(blocked) {
        if(sheet.open) sheet.close();
        if(scene.open) scene.close();
      }
      scene.hidden=inline && blocked;
      const forced=motion.matches||document.body.classList.contains('effects-paused');
      still=paused||forced;
      stopped=blocked||document.hidden||!visible||sheet.open||(!inline&&!scene.open);
      wrap.classList.toggle('ee-still',still||stopped);
      pause.hidden=forced;
      pause.setAttribute('aria-label',paused?'Вернуть эффекты':'Пауза эффектов');
      pause.innerHTML=icon(paused?'play':'pause');
      cancelAnimationFrame(frame);frame=last=0;
      clearTimeout(timer);
      if(still||stopped) {
        for(const anim of root.getAnimations({subtree:true})) anim.cancel();
        x=y=targetX=targetY=0;
        root.style.removeProperty('--ee-look');
        root.style.removeProperty('--ee-rise');
      }
      if(blocked||(!inline&&!scene.open)) night.release();
      if(stopped) return;
      awake();night.resize();paint();
      if(!still) frame=requestAnimationFrame(tick);
    }
    function open() {
      if(blocked||events.signal.aborted) return;
      if(!inline&&!scene.open) scene.showModal();
      refresh();
    }
    function close() {
      if(sheet.open) sheet.close();
      if(!inline&&scene.open) scene.close();
      refresh();
    }
    on(root,'pointermove',follow,{passive:true});
    on(root,'pointerdown',follow,{passive:true});
    on(root,'pointerleave',()=>{targetX=targetY=0;});
    on(root,'keydown',awake);
    on(wrap,'click',e=>{
      const btn=e.target.closest('[data-do]');
      if(btn && !blocked) {
        const fromNote=note.contains(btn);
        awake(); action(btn.dataset.do,btn);
        if(!btn.isConnected&&!sheet.open&&fromNote) pet.focus({preventScroll:true});
      } else if(e.target===sheet) {
        const r=sheet.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) closeSheet();
      }
    });
    // После перетаскивания пальцем браузер может не отправить click.
    let rolled=false;
    on(yarn,'click',e=>{
      if(rolled && e.detail>0) e.stopPropagation();
      rolled=false;
    });
    on(yarn,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0) return;
      rolled=false;
      yarn.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX};
    });
    on(yarn,'pointermove',e=>{
      if(drag?.id!==e.pointerId||still) return;
      const dx=Math.max(-stage.clientWidth*.29,Math.min(0,e.clientX-drag.x));
      yarn.style.transform='translateX('+dx+'px) rotate('+dx+'deg)';
    });
    on(yarn,'pointerup',e=>{
      if(drag?.id!==e.pointerId||stopped||drag.x-e.clientX<12) return;
      rolled=true;
      action('yarn',yarn);
    });
    on(yarn,'lostpointercapture',()=>{drag=null;yarn.style.removeProperty('transform');});
    on(sheet,'close',refresh);
    if(launch) {on(launch,'click',open);on(scene,'close',refresh);}
    on(motion,'change',refresh);
    on(document,'visibilitychange',refresh);
    const resize=new ResizeObserver(()=>{if(!stopped){night.resize();paint();}});
    resize.observe(root);
    const observer=new MutationObserver(refresh);
    observer.observe(document.body,{attributes:true,attributeFilter:['class']});
    document.querySelectorAll('[data-player],#finale').forEach(el=>
      observer.observe(el,{attributes:true,attributeFilter:['hidden','open']}));
    const viewport=new IntersectionObserver(([entry])=>{
      if(visible!==entry.isIntersecting) {visible=entry.isIntersecting;refresh();}
    });
    if(inline) viewport.observe(root);
    const api={open,close,surprise,
      setBusy(value){busy=!!value;refresh();},
      getProgress(){return [...found].map(i=>cats[i].name);},
      destroy(){
        if(events.signal.aborted) return;
        close();events.abort();clearTimeout(timer);cancelAnimationFrame(frame);
        resize.disconnect();observer.disconnect();viewport.disconnect();
        night.release();wrap.remove();mounted.delete(host);
      }
    };
    mounted.set(host,api);
    progress(false);resetView();refresh();
    return api;
  }

  // Три находки в обычных секциях подарка. Комната создаётся только по запросу.
  const main=document.querySelector('[data-main]');
  const music=document.querySelector('#music');
  const label=document.querySelector('.intro .eyebrow');
  const player=document.querySelector('[data-player]');
  const letter=document.querySelector('#finale');
  if(!main || !music || !label || !player || !letter) return;

  const key='evelina.eggs.v1';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let count=0,room=null,blocked=true;
  function read() {
    try {return JSON.parse(localStorage.getItem(key)) || {};} catch {return {};}
  }
  const saved=read();
  while(count<3 && Array.isArray(saved.found) && saved.found.includes(count)) count++;
  function save() {
    try {
      localStorage.setItem(key,JSON.stringify({found:[0,1,2].slice(0,count),paused:read().paused===true}));
    } catch { /* В приватном режиме коллекция остаётся в памяти. */ }
  }

  const albumHost=document.createElement('div');
  albumHost.className='ee-module ee-hunt';
  albumHost.innerHTML=`<dialog class="ee-sheet" aria-labelledby="ee-title">
    <button type="button" class="ee-x" aria-label="Закрыть" autofocus>${icon('close')}</button>
    <div class="ee-page"></div></dialog>`;
  const reward=document.createElement('div');
  reward.className='ee-reward';
  document.body.append(albumHost,reward);
  const album=albumHost.querySelector('dialog'),page=album.querySelector('.ee-page');
  const tips=['Ищи ушки на орбите пластинки.','В начале списка песен кто-то оставил клубок.','Посмотри, что светится рядом со ссылкой «К открытке».'];
  const names=['Котёнок на орбите пластинки','Потрогать клубок','Коснуться месяца'];
  const spots=names.map((name,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='ee-find ee-find-'+i;
    button.setAttribute('aria-haspopup','dialog');
    button.innerHTML=`<span class="ee-object">${i===0?portrait(0):''}</span><span class="ee-print">${icon('paw')}</span>`;
    if(i===0) label.append(button);
    if(i===1) music.prepend(button);
    if(i===2) music.querySelector('.after-music').before(button);
    button.addEventListener('click',()=>{
      if(blocked || i>count) return;
      if(i<count) return panel('album');
      count++;save();render();
      panel('wish',i);
    });
    return button;
  });
  function render() {
    spots.forEach((b,i)=>{
      b.hidden=blocked||i>count;
      b.classList.toggle('ee-found',i<count);
      b.setAttribute('aria-label',i<count?'Коллекция котят · '+count+' из 3':names[i]);
    });
  }
  function panel(mode,i) {
    if(blocked) return;
    if(mode==='wish') {
      page.innerHTML=`<div class="ee-kicker">${icon('star')} Находка ${i+1} из 3 ${icon('star')}</div>
        <div class="ee-mini">${portrait(i)}</div>
        <h2 id="ee-title"><em>${cats[i].name}</em></h2>
        <p class="ee-wish">${cats[i].wish}</p>
        ${count===3?'<button type="button" class="ee-primary" data-hunt="reward">Открыть сюрприз</button>':
          '<p class="ee-tip">'+tips[count]+'</p><button type="button" class="ee-primary" data-hunt="close">Искать дальше</button>'}
        <button type="button" class="ee-link" data-hunt="album">Коллекция · ${count} / 3</button>`;
    } else if(mode==='confirm') {
      page.innerHTML='<h2 id="ee-title">Спрятать котят?</h2><p>Пожелания и сюрприз можно будет найти заново. Начни с пластинки вверху страницы.</p><button type="button" class="ee-primary" data-hunt="reset">Начать заново</button><button type="button" class="ee-link" data-hunt="album">Отмена</button>';
    } else {
      page.innerHTML=`<h2 id="ee-title">Коллекция <em>${count} / 3</em></h2>
        ${cats.map(({name,wish},j)=>j<count?
          `<button type="button" class="ee-entry" data-hunt="wish" data-cat="${j}">${portrait(j)}<span><strong>${name}</strong>${wish}</span></button>`:
          `<div class="ee-entry ee-missing">${icon('paw')}<span>${j===count?tips[count]:'Котёнок ещё прячется'}</span></div>`).join('')}
        ${count===3?'<button type="button" class="ee-primary" data-hunt="reward">Открыть сюрприз</button>':'<button type="button" class="ee-primary" data-hunt="close">Искать дальше</button>'}
        <button type="button" class="ee-link" data-hunt="confirm">Начать поиски заново</button>`;
    }
    if(!album.open) album.showModal();
    album.scrollTop=0;
    album.querySelector('.ee-x').focus({preventScroll:true});
  }
  function reset() {
    album.close();
    room?.destroy();room=null;
    count=0;save();render();
  }
  album.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button) {
      const r=album.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) album.close();
      return;
    }
    const action=button.dataset.hunt;
    if(!action||action==='close') return album.close();
    if(action==='reset') return reset();
    if(action==='reward'&&count===3&&!blocked) {
      album.close();
      room??=mount(reward,{storageKey:key,onReset:reset});
      room.open();room.surprise();
      return;
    }
    panel(action,Number(button.dataset.cat));
  });
  album.addEventListener('pointermove',e=>{
    if(reduced.matches||blocked||document.body.classList.contains('effects-paused')) return;
    const cat=page.querySelector('.ee-mini');
    if(!cat) return;
    const r=cat.getBoundingClientRect();
    cat.style.setProperty('--ee-look',Math.tanh((e.clientX-r.left-r.width/2)/88));
    cat.style.setProperty('--ee-rise',Math.tanh((e.clientY-r.top-r.height/2)/88));
  },{passive:true});
  function sync() {
    blocked=main.hidden||main.inert||!player.hidden||letter.open||document.hidden;
    if(blocked) album.close();
    if(room) room.setBusy(blocked);
    albumHost.hidden=blocked;
    reward.hidden=blocked;
    render();
  }
  const observe=new MutationObserver(sync);
  for(const el of [player,letter,main]) observe.observe(el,{attributes:true,attributeFilter:['hidden','open','inert']});
  document.addEventListener('visibilitychange',sync);
  sync();
})();
