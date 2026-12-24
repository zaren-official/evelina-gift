// The score is a function of the recording. No particle state is integrated across frames.
(() => {
  'use strict';
  const {sin, cos, PI, min, max, abs} = Math;
  const tau = PI * 2;
  const mix = (a,b,f) => a+(b-a)*f;
  const noise = i => {
    const n = sin(17.37*i+9.57)*23871.32;
    return n-Math.floor(n);
  };
  function smooth(a,b,t) {
    const p = min(1,max(0,(t-a)/(b-a)));
    return p*p*(3-2*p);
  }
  function sheet(w,h) {
    const c = document.createElement('canvas');
    c.width=w;
    c.height=h;
    return c.getContext('2d');
  }
  // Prepaint the pearl core and flare once. The silhouette echoes the four-pointed stars in t15.
  function pearl(color, flare) {
    const g=sheet(64,64);
    const bloom=g.createRadialGradient(32,32,0,32,32,32);
    bloom.addColorStop(0,'#fffffc');
    bloom.addColorStop(.14, color);
    bloom.addColorStop(.4,color+'60');
    bloom.addColorStop(1,color+'00');
    g.fillStyle=bloom;
    g.fillRect(0,0,64,64);
    if(flare) {
      g.fillStyle='#fffbeb';
      g.fill(new Path2D('M32 0 Q34 29 56 32 Q34 34 32 64 Q30 34 8 32 Q30 29 32 0'));
    }
    return g.canvas;
  }
  // Sample the local Cyrillic face once in object space. Resizing changes the projection only.
  function constellation(low) {
    const mask=sheet(768,220);
    mask.font='italic 500 190px Cormorant, Georgia, serif';
    mask.textAlign='center';
    mask.fillText('Эвелина',384,166,710);
    const pixels=mask.getImageData(0,0,768,220).data;
    const points=[];
    let left=768,right=0,top=220,bottom=0;
    const step=low?4:2.8;
    for(let v=0;v<220;v+=step) {
      for(let u=0;u<768;u+=step) {
        const i=u*11+v;
        const x=u+step*(.15+.7*noise(i)),y=v+step*(.15+.7*noise(i+1));
        if(x>=768||y>=220||pixels[4*(Math.floor(x)+768*Math.floor(y))+3]<65) continue;
        left=min(left,x); right=max(right,x);
        top=min(top,y); bottom=max(bottom,y);
        const angle=tau*noise(i+2);
        points.push({x,y,dx:cos(angle),dy:sin(angle),z:noise(i+3),phase:noise(i+4),bend:noise(i+5)-.5});
      }
    }
    const width=max(right-left,1),height=max(bottom-top,1);
    for(const a of points) {
      a.x=(a.x-left)/width;
      a.y=(a.y-top)/height;
    }
    // A soft reflection under the settled pearls holds the hairlines together on small displays.
    const bloom=sheet(768,220);
    bloom.shadowBlur=15;
    bloom.shadowColor='#ff91c9';
    bloom.fillStyle='#ffe2de';
    bloom.font=mask.font;
    bloom.textAlign='center';
    bloom.fillText('Эвелина',384,166,710);
    return {points,ratio:width/height,step:step/width,low,bloom:bloom.canvas,left,top,width,height};
  }

  // Equal arc lengths keep the stars apart at the two cusps.
  function heartNodes(count) {
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d','M0 -52 C36 -119 108 -95 98 -32 C93 7 47 48 0 89');
    const length=path.getTotalLength();
    return Array.from({length:count+1},(_,i)=>path.getPointAtLength(i/count*length));
  }
  const smallHeart=heartNodes(6),fullHeart=heartNodes(9);

  window.FinaleParticles = canvas => {
    const c=canvas.getContext('2d');
    if(!c) return {render(){}, destroy(){}};
    const pearls=[pearl('#ffadcb'),pearl('#ffdda9'),pearl('#e1d6ff'),pearl('#ffb9ae',true)];
    const dust=Array.from({length:94},(_,i)=>({
      u:noise(i),v:noise(i+128),z:noise(i+256),phase:noise(i+384)*tau
    }));
    let w,h,letters;
    function dot(id,x,y,r,a) {
      if(a<=.005 || x < -r || x>w+r || y< -r || y>h+r) return;
      c.globalAlpha=min(1,a);
      c.drawImage(pearls[id],x-r,y-r,2*r,2*r);
    }
    function field(t,s,low) {
      const n=low?30:min(dust.length,Math.round(34+w*h/21200));
      for(let i=0;i<n;i++) {
        const p=dust[i];
        const twinkle=.6+.4*sin(p.phase+t*(.9+p.z));
        const x=p.u*w+(8+22*p.z)*sin(p.phase+.28*t);
        const y=((p.v+1+(180-t)*(.002+.006*p.z))%1)*h;
        const r=(.7+p.z*p.z*2.2)*(1+.4*s.depth);
        const bright=s.dust*twinkle*(.65+.35*p.z)+s.pulse*.14;
        dot(i%8===0?3:i%3,x,y,i%8===0?r*2:r,bright*smooth(0,.08,min(y,h-y)/h));
      }
    }
    function refraction(t,s,x,y) {
      if(s.rays>.003) {
        c.save();
        c.translate(x,y);
        const reach=Math.hypot(w,h);
        for(let i=-3;i<=3;i++) {
          const slope=i*(.075+.13*s.rays)+.055*sin(.8*t+i);
          const breadth=reach*(.012+.006*cos(t+i));
          const hue=['#f594ca','#ffd9ab','#c7b9ff'][abs(i)%3];
          for(const d of [-1,1]) {
            c.save();
            c.rotate(d*slope);
            const end=d*reach;
            const beam=c.createLinearGradient(0,0,end,0);
            beam.addColorStop(0,hue+'00');
            beam.addColorStop(.22,hue);
            beam.addColorStop(.86,hue+'00');
            c.fillStyle=c.strokeStyle=beam;
            c.beginPath();
            c.moveTo(0,0);
            c.lineTo(end,0);
            c.lineTo(end,breadth);
            c.globalAlpha=(.026+.045*s.pulse)*s.rays;
            c.fill();
            c.globalAlpha=.13*s.rays;
            c.lineWidth=.85;
            c.stroke();
            c.restore();
          }
        }
        c.restore();
      }
      if(s.halo>.003) {
        const r=min(w,h)*(.19+.045*s.halo);
        dot(1,x,y,r*1.35,.27*s.halo);
        c.strokeStyle='#ffce9d';
        c.globalAlpha=.28*s.halo;
        c.lineWidth=.75;
        c.beginPath();
        c.arc(x,y,r,.31*t,.31*t+PI*1.42);
        c.stroke();
        dot(3,x+r*cos(.31*t),y+r*sin(.31*t),7,.8*s.halo);
      }
      if(s.ripple>.003) {
        c.strokeStyle='#ffcdbe';
        c.lineWidth=.8;
        for(let i=0;i<3;i++) {
          const f=(t*.3+i/3)%1;
          const radius=min(w,h)*(.07+.4*f);
          c.beginPath();
          c.ellipse(x,h*.55,radius,radius*.14,0,0,tau);
          c.globalAlpha=s.ripple*.28*sin(PI*f);
          c.stroke();
        }
      }
    }
    function write(t,f,box,x,y) {
      if(!letters || letters.low!==box.low) letters=constellation(box.low);
      const width=min(box.width*.92,box.height*.84*letters.ratio,720);
      const height=width/letters.ratio;
      const left=box.x+(box.width-width)/2,top=box.y+(box.height-height)/2;
      const size=max(1.25,width*letters.step*1.34);
      const veil=smooth(.255,.375,f)*(1-smooth(.64,.735,f));
      if(veil) {
        const sx=width/letters.width,sy=height/letters.height;
        c.globalAlpha=veil*(box.low ? .56 : .4);
        c.drawImage(letters.bloom,left-letters.left*sx,top-letters.top*sy,768*sx,220*sy);
      }
      const reach=min(490,max(width,h*.4));
      const crest=3.1*f-.9;
      for(const p of letters.points) {
        const delay=.084*p.x+.068*p.phase;
        const enter=smooth(delay,.196+delay,f);
        const leave=smooth(.68+.12*p.x+.035*p.phase,1,f);
        const glow=smooth(delay,delay+.086,f)*(1-smooth(.22,.96,leave));
        if(!glow) continue;
        const u=left+width*p.x,v=top+height*p.y;
        const radius=reach*(.36+.63*p.z);
        // Two curved streams cross on the way from the jewel to the writing plane.
        const travel=sin(PI*enter);
        const settle=enter+.065*travel*enter;
        const bend=travel*radius;
        const drift=leave*radius;
        const a=mix(x+p.dx*radius*.34,u,settle)+bend*p.bend+drift*p.dx;
        const b=mix(y+p.dy*radius*.29,v,settle)+bend*(p.dy*.37-.16)+drift*(p.dy*.5-.6);
        const flare=max(0,1-abs(crest-p.x)*8);
        const twinkle=.78+.22*sin(t*3+p.phase*tau);
        const r=size*(.72+.57*p.z+.32*flare+.55*travel);
        const light=glow*(.81-.33*travel)*twinkle;
        dot(p.phase<.48?0:p.phase<.84?1:2,a,b,r,light);
        if(p.phase<.013) dot(3,a,b,max(4.5,r*(2.5+flare)),glow*twinkle);
      }
    }
    // Two light sources trace opposite sides, meet at the tip, then scatter.
    function heart(t,f,box,s) {
      const reach=min(box.width*.43,box.height*.5,145);
      const x=box.x+.5*box.width,y=box.y+.5*box.height;
      const trace=smooth(0,.31,f),release=smooth(.77,1,f);
      const a=smooth(0,.083,f)*(1-release);
      const points=reach<48?smallHeart:fullHeart;
      const nodes=points.length-1;
      const scale=reach*(.96+.038*s.pulse+.02*sin(t*2));
      for(const d of [-1,1]) {
        c.beginPath();
        for(let i=0;i<=nodes;i++) {
          const q=min(trace,i/nodes);
          const prev=points[max(i-1,0)],node=points[i];
          const step=q*nodes-i+1;
          const u=x+d*scale*(mix(prev.x,node.x,step)*.01+release*q*.69);
          const v=y+scale*(mix(prev.y,node.y,step)*.01-release*(.2+noise(i)));
          if(!i) c.moveTo(u,v);
          else c.lineTo(u,v);
          const tip=q===trace;
          const r=min(11,scale*.09+1)*(tip?1.42:.95+.21*sin(i+t*2));
          if(d>0 || (q>0 && q<1)) {
            dot(d>0?0:1,u,v,r*2,a*.38);
            dot(3,u,v,r,a);
          }
          if(tip) break;
        }
        c.strokeStyle=d>0?'#ffb7d3':'#ffdcac';
        c.globalAlpha=.74*a;
        c.lineWidth=max(.75,scale*.012);
        c.stroke();
      }
    }
    function render(t,s,box) {
      w=canvas.clientWidth; h=canvas.clientHeight;
      if(!w||!h) return;
      const ratio=min(devicePixelRatio||1,box.low?1:2,Math.sqrt((box.low?680000:1760000)/(w*h)));
      const width=Math.round(w*ratio),height=Math.round(h*ratio);
      if(canvas.width!==width||canvas.height!==height) {
        canvas.width=width;
        canvas.height=height;
      }
      c.setTransform(width/w,0,0,height/h,0,0);
      c.clearRect(0,0,w,h);
      c.globalCompositeOperation='lighter';
      const x=box.jewelX??w*.5,y=box.jewelY??h*.337;
      refraction(t,s,x,y);
      field(t,s,box.low);
      if(s.name>0 && s.name<1) write(t,s.name,box,x,y);
      if(s.heart>0 && s.heart<1) heart(t,s.heart,box,s);
    }
    function destroy() {
      letters=null;
      pearls.length=0;
      canvas.width=canvas.height=1;
    }
    return {render,destroy};
  };
})();

