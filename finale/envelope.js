(() => {
  let index = 0;
  const svg = (name, body) => `<svg class="fe-layer fe-${name}" viewBox="0 0 400 250" aria-hidden="true">${body}</svg>`;
  const tint = (id, x, y, stops) => `<linearGradient id="fe-${id}" x2="${x}" y2="${y}">${stops.split(' ').map(str=>{
    const [offset,color]=str.split(':');
    return `<stop offset="${offset}" stop-color="#${color}"/>`;
  }).join('')}</linearGradient>`;
  const defs = `<defs>
    ${tint('rose',.13,1,'0:ffe2de .35:f3c0c6 .72:e7a4b0 1:bc6c80')}
    ${tint('cream',.24,.99,'0:fffaf0 .32:ffefe7 .84:ffdddb 1:e5a7b3')}
    ${tint('flap',.04,1,'0:fffdf6 .05:fff7eb .51:fde3de .91:e9aab6 1:d68b99')}
    ${tint('gold',.9,.38,'0:ab6652 .15:fff2c2 .35:bc7d59 .58:e3ad7d .76:ffedc3 1:ac604c')}
    ${tint('wax',.4,1,'0:ffdfdb .22:b93c5b .64:8f2849 .88:e98596 1:732343')}
    ${tint('heart',.32,1,'0:fffef8 .4:ffe5be .62:e1a173 1:ffefdc')}
    ${tint('lustre',.16,1,'0:c86883 .09:ffd9dc .17:fff8ef .28:ffc1ce .49:e882a1 .66:b44b6f .8:70213f .93:ea849a 1:ffd2d4')}
    ${tint('hem',.92,.17,'0:8f3459 .14:ca627c .29:f8a4b6 .41:fff1e0 .58:ffaec1 .81:ba4c69 1:711b3a')}
    ${tint('fold',.95,.28,'0:8d2447 .24:f293a8 .41:fff1e5 .54:ffbdcc .77:cb5b78 1:78213d')}
    ${tint('wave',.98,.09,'0:81304f .085:e681a0 .15:ffcfdb .19:fff4ec .23:fbaabe .33:b74b70 .43:7d2347 .56:f18da8 .66:fff1ea .76:ee8ca6 .9:a63b5c 1:591832')}
    <path id="fe-spark" d="M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10"/>
    <g id="fe-filigree" fill="none" stroke="url(#fe-gold)" stroke-width="1.25" stroke-linecap="round">
      <path d="M74 233Q110 235 151 203M100 229Q90 223 97 214Q104 218 100 229M114 225Q107 218 118 209Q124 215 114 225M131 216Q126 206 138 201Q139 211 131 216M103 229Q117 226 122 236Q107 238 103 229M122 222Q134 219 141 227Q127 231 122 222M139 211Q148 208 154 216Q143 218 139 211"/>
      <circle cx="92" cy="223" r="1.7"/><circle cx="126" cy="204" r="2"/><circle cx="146" cy="224" r="2"/><circle cx="160" cy="211" r="1.5"/>
      <use href="#fe-spark" transform="translate(158 197) scale(.8)" stroke="none" fill="#c47d5d"/>
    </g>
    <g id="fe-tie">
      <path fill="url(#fe-lustre)" stroke="#ffdadb" d="M199 95C159 72 140 21 112 32C91 37 74 75 78 103C82 142 154 99 199 110Z"/>
      <path fill="#781932" opacity=".8" d="M192 103C132 75 76 81 83 105C88 126 152 98 192 103"/>
      <path fill="url(#fe-hem)" d="M193 103C136 83 84 121 89 109C101 131 153 103 199 110Z"/>
      <path fill="#ffd6e5" opacity=".7" d="M104 40Q121 11 185 85Q132 35 104 40M82 103Q84 118 116 113Q86 122 82 103"/>
      <path fill="#bd496a" opacity=".62" d="M113 61Q151 66 193 100Q148 76 113 61"/>
      <path fill="#fff0e8" opacity=".85" d="M116 63Q141 65 193 100Q141 74 116 63M104 82Q154 78 189 100Q142 83 104 82"/>
      <path fill="none" stroke="#fff9ef" stroke-width="1" opacity=".65" d="M81 93Q87 44 112 36Q135 29 179 84"/>
    </g>
    <g id="fe-stream">
      <path d="M199 96C167 107 150 178 110 169C75 162 25 139 5 192Q-8 225-35 222L-12 211L-21 189C-4 197-9 172 20 154C62 129 108 212 148 132Q163 101 188 89Z" fill="url(#fe-fold)"/>
      <path d="M198 100C162 93 155 201 78 170C23 148 8 173-5 203Q-16 226-38 225L-19 207L-26 187C-1 201 4 131 55 146C86 156 104 183 129 160C150 142 161 97 193 91Z" fill="url(#fe-wave)" stroke="#ffdada" stroke-width=".65"/>
      <path d="M191 108C169 123 161 171 130 181C93 194 59 145 38 147C76 138 94 189 128 161C153 143 162 107 189 100Z" fill="url(#fe-wave)"/>
      <path d="M190 107C166 134 153 192 106 174C58 156 43 138 17 166" stroke="#ffe0da" stroke-width="1.3" opacity=".86" fill="none"/>
      <path d="M172 125C123 235 65 96 10 172" fill="none" stroke="#ffecde" stroke-width=".8" opacity=".84"/>
    </g>
  </defs>`;
  const front = svg('pocket', `
    <path d="M0 5Q0 0 5 0L200 152L395 0Q400 0 400 5V244Q400 250 394 250H6Q0 250 0 244Z" fill="url(#fe-rose)" stroke="#ffcfc9"/>
    <path d="M2 239L188 99Q200 91 212 99L398 239L394 248H6Z" fill="#b16575" opacity=".65"/>
    <path d="M0 244L187 103Q200 93 213 103L400 244Q400 250 394 250H6Q0 250 0 244Z" fill="url(#fe-cream)" stroke="#fff2e4" stroke-width="1.4"/>
    <path d="M14 243L188 112Q200 103 212 112L386 243Z" fill="none" stroke="#b86064" stroke-width=".8" stroke-dasharray="2 3"/>
    <use href="#fe-filigree"/><use href="#fe-filigree" transform="translate(400 0) scale(-1 1)"/>
    <g fill="#c0806a">
      <path d="M153 224L187 223V225ZM247 224L213 223V225Z"/>
      <use href="#fe-spark" x="200" y="224"/>
      <use href="#fe-spark" transform="translate(187 224) scale(.4)"/><use href="#fe-spark" transform="translate(213 224) scale(.4)"/>
    </g>`);
  const flap = svg('flap',`
    <path d="M0 3Q0 0 6 0H394Q400 0 400 3L211 150Q200 159 189 150Z" fill="url(#fe-flap)" stroke="#fff4e0" stroke-width="1.4"/>
    <path d="M17 7H383L208 143Q200 149 192 143Z" fill="none" stroke="url(#fe-gold)" stroke-width="1.7"/>
    <path d="M32 12H368L200 142Z" stroke="#c27f72" stroke-dasharray="1 3" stroke-linecap="round" fill="none"/>
    <g fill="#ba7864">
      <use href="#fe-spark" x="200" y="35"/>
      <use href="#fe-spark" transform="translate(185 35) scale(.42)"/><use href="#fe-spark" transform="translate(215 35) scale(.42)"/>
      <path d="M134 35L177 34V36ZM266 35L223 34V36Z"/>
    </g>`);
  const seal = svg('seal',`
    <path d="M200 119C206 116 214 121 219 126C229 130 230 139 231 149C233 157 226 164 221 170C216 177 206 178 198 178C188 180 179 171 176 166C171 161 167 152 170 142C169 134 177 126 184 124C188 120 193 118 200 119Z" fill="url(#fe-wax)" stroke="#ffc4b7"/>
    <circle cx="200" cy="148" r="24.8" fill="url(#fe-wax)" stroke="#8c2f44" stroke-width="2.1"/>
    <circle cx="200" cy="148" r="21.4" fill="none" stroke="#ffbcaa" stroke-dasharray=".1 3.2" stroke-linecap="round" stroke-width="1.65"/>
    <path id="fe-heartShape" d="M200 161C194 155 181 148 187 139C191 134 198 137 200 141C203 135 212 135 214 141C217 148 207 156 200 161Z" fill="url(#fe-heart)" stroke="#711836" stroke-width="2.5"/>
    <use href="#fe-heartShape" transform="translate(0 -1)" stroke="#ffcca1"/>
    <use href="#fe-spark" transform="translate(218 129) scale(.8)" fill="#fff5ed"/>
  `);
  const ties = svg('silk', `
    <g class="fe-left">
      <g class="fe-tail"><use href="#fe-stream"/></g>
      <g class="fe-loop"><use href="#fe-tie"/></g>
    </g>
    <g transform="translate(400 0) scale(-1 1)">
      <g class="fe-right">
        <g class="fe-tail"><use href="#fe-stream" transform="rotate(-5 200 100)"/></g>
        <g class="fe-loop"><use href="#fe-tie" transform="rotate(6 200 100)"/></g>
      </g>
    </g>
    <g class="fe-knot">
      <path d="M183 91Q189 81 208 83Q218 87 219 109Q217 119 196 119Q187 118 183 91Z" fill="url(#fe-fold)" stroke="#ffc8cf"/>
      <path d="M187 89Q196 82 209 86M194 114Q200 117 214 112" fill="none" stroke="#ffdddc"/>
    </g>`);

  const smooth = (t,a,b)=>{
    const u=Math.max(0, Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  window.FinaleEnvelope = root => {
    const base=svg('inside',defs);
    const art = `<span class="fe-base"></span>${base}${flap}<span class="fe-page"></span>
      <span class="fe-light"></span>${front}${seal}${ties}
      <span class="fe-gloss"></span><span class="fe-haze"></span>`;
    // A replay or a second rendering of the same envelope gets local paint servers.
    const prefix = 'fe'+(++index)+'-';
    root.innerHTML=art.replace(/(id="|#)fe-/g,'$1'+prefix);
    const find = name=>root.querySelector('.fe-'+name);
    const flapEl=find('flap'), sealEl=find('seal'), gloss=find('gloss'), haze=find('haze');
    const page=find('page'),light=find('light'), knot=find('knot');
    const sides=['left','right'].map(name=>{
      const side=find(name);
      return {side,loop:side.querySelector('.fe-loop'),tail:side.querySelector('.fe-tail')};
    });
    sealEl.style.zIndex=2;
    find('silk').style.zIndex=3;
    gloss.style.zIndex=4;
    let last;
    function render(seconds,still) {
      const t=still||seconds<0 ? -1 : Math.min(4.5,seconds);
      if(last===t) return;
      last=t;
      const at=(a,b)=>smooth(t,a,b);
      gloss.style.setProperty('--fe-sweep',(-100+200*at(0,.61))+'%');
      gloss.style.opacity=1-at(1.33,1.66);
      sides.forEach(({side,loop,tail},i)=>{
        const local=t-i*.067;
        const slack=smooth(local,.35,.78), pull=smooth(local,.62,1.31);
        const fold=smooth(local,.47,.94);
        const drag=Math.sin(pull*Math.PI);
        side.setAttribute('transform',`translate(${-266*pull} ${18*slack-5*drag+30*pull})`);
        side.style.opacity=1-smooth(local,.95,1.32);
        loop.setAttribute('transform',`translate(200 100) rotate(${-15*slack}) scale(${1+.05*slack-.96*fold} ${1-.97*fold}) translate(-200 -100)`);
        tail.setAttribute('transform',`translate(200 100) rotate(${-5*slack+19*drag-13*pull}) skewY(${6*drag}) scale(${1+.2*drag} ${1-.35*drag}) translate(-200 -100)`);
      });
      const loose=at(.43,.88);
      knot.style.opacity=1-at(.71,.91);
      knot.setAttribute('transform',`translate(200 ${100+30*loose}) rotate(${-48*loose}) scale(${1-.81*loose}) translate(-200 -100)`);
      const unseal=at(1.19,1.72);
      sealEl.style.transform=`perspective(360px) translateY(${unseal*12}%) rotateX(${-45*unseal}deg) rotateZ(${27*unseal}deg) scale(${1+.19*Math.sin(Math.PI*unseal)-.3*unseal})`;
      sealEl.style.opacity=1-at(1.37,1.68);
      const open=at(1.4,2.19);
      flapEl.style.transform=`perspective(750px) rotateX(${178*open+6*Math.sin(Math.PI*at(2.06,2.37))}deg)`;
      flapEl.style.zIndex=open<.51 ? 1:0;
      const lift=at(2.12,3.54);
      page.style.transform=`translateY(${-92*lift}%) rotate(${2*Math.sin(lift*Math.PI)}deg)`;
      light.style.opacity=at(1.65,2.38);
      haze.style.opacity=.55*at(1.7,2.37)+.45*at(2.55,3.75);
    }
    render(-1);
    return {render,destroy(){root.replaceChildren();}};
  };
})();

