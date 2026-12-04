import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { createStaticServer } from '../../../engine/serve.mjs';

const PROJECT = fileURLToPath(new URL('../', import.meta.url));
const AUDIO = path.resolve(PROJECT, '../../那一别你眉轻抚/C.D,Cathy月月 - 那一别你眉轻抚.mp3');
const MOVIE = path.join(PROJECT, 'output', 'slice_v3_chorus3_v1_1080p.mp4');
const PREVIEWS = path.join(PROJECT, '.previews', 'slice_v3_chorus3_v1');
const W = 1920, H = 1080, FPS = 24, TICKS = 24000;
const START = 82.30, END = 95.30, DURATION = 13.00, FRAME_COUNT = Math.ceil(DURATION * FPS);
// Each key specifies absolute song time, zoom and camera position in frame units.
const SHOTS = [
  {id:'s00_brush',file:'v3/shot14_hero_writing_v3.mp4',start:77.95,srcStart:.90,speed:1,
    keys:[[82.30,1.031,-.005,.002],[83.14,1.038,-.007,.003],[83.52,1.044,-.009,.003]]},
  {id:'s01_steps',file:'v3/shot15_starnight_steps_v3.mp4',start:83.14,srcStart:3.65,speed:1,
    keys:[[82.76,1.008,.004,.002],[85,1.016,0,0],[86.93,1.024,-.004,-.002]]},
  {id:'s02_butterflies',file:'v3/shot16_starnight_butterflies_v3b.mp4',start:86.55,srcStart:1.60,speed:1,
    keys:[[86.17,1.004,0,.003],[88.95,1.014,0,0],[91.02,1.022,0,-.003]]},
  {id:'s03_gaze',file:'v3/shot17_starnight_gaze_v3b.mp4',start:90.64,srcStart:1.50,speed:1,
    keys:[[90.26,1.004,0,.002],[93,1.010,0,0],[95.30,1.016,0,-.001]]}
];
const CUTS = [
  {from:82.76,mid:83.14,to:83.52,lead:82.40,tail:83.95},
  {from:86.17,mid:86.55,to:86.93,lead:85.90,tail:87.35},
  {from:90.26,mid:90.64,to:91.02,lead:90.00,tail:91.45}
];
const CHECKS = [
  [.35,'f01_preroll_t0.35s.png'],[.84,'f02_storm_t0.84s.png'],
  [2.30,'f03_shot15_t2.30s.png'],[4.25,'f04_cut1_t4.25s.png'],
  [5.50,'f05_shot16a_t5.50s.png'],[7.20,'f06_shot16b_t7.20s.png'],
  [8.34,'f07_cut2_t8.34s.png'],[11.80,'f08_shot17_t11.80s.png']
];

function createChorusAir(W, H) {
  const TAU = 2 * Math.PI, scale = W / 1280;
  const wrap = x => x - Math.floor(x);
  function rng(seed) {
    let n = seed >>> 0;
    return () => ((n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296);
  }
  function surface(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function rgb(hex) {
    const str = hex.slice(1);
    const n = parseInt(str.length === 3 ? [...str].map(c => c + c).join('') : str, 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  function tint(hex, goal, mix, alpha) {
    const c = rgb(hex).map((v,i) => Math.round(v + (goal[i] - v) * mix));
    return 'rgba(' + c.join(',') + ',' + alpha + ')';
  }

  const petals = new Map();
  function petalStamp(color, soft) {
    const key = color + '/' + soft;
    if (petals.has(key)) return petals.get(key);
    const stamp = surface(128, 128), p = stamp.getContext('2d');
    const rand = rng(0x46dfad ^ parseInt(color.slice(1), 16));
    const tilt = (rand() - 0.5) * 5, cream = [255, 230, 214], wine = [95, 33, 59];
    p.save(); p.translate(64, 64);
    p.beginPath();
    p.moveTo(-49, 8);
    p.bezierCurveTo(-33, -2, -22, -28 + tilt, 7, -25);
    p.bezierCurveTo(22, -27, 25, -20, 30, -16);
    p.bezierCurveTo(35, -15, 43, -20, 47, -11 + tilt);
    p.bezierCurveTo(53, 4, 32, 22, 6, 24);
    p.bezierCurveTo(-15, 26, -30, 12 + tilt, -49, 8);
    p.clip();
    const wash = p.createLinearGradient(-26, 27, 20, -32);
    wash.addColorStop(0, tint(color, wine, .50, .93));
    wash.addColorStop(.36, tint(color, wine, .12, .84));
    wash.addColorStop(.7, tint(color, cream, .16, .80));
    wash.addColorStop(1, tint(color, cream, .72, .75));
    p.fillStyle = wash; p.fillRect(-54,-40,110,80);
    p.strokeStyle = tint(color, cream, .64, .32); p.lineWidth = 1.2;
    p.beginPath(); p.moveTo(-42, 9); p.bezierCurveTo(-15, 10, 6, 2, 32, -12); p.stroke();
    for (let k = 0; k < 530; k++) {
      p.fillStyle = k % 3 ? tint(color, cream, .8, .10) : tint(color, wine, .8, .14);
      const d = .4 + rand() * 1.5;
      p.fillRect(-50 + rand() * 100, -29 + rand() * 57, d, d * .7);
    }
    p.restore();
    if (!soft) { petals.set(key, stamp); return stamp; }
    const blur = surface(128,128), b = blur.getContext('2d');
    b.filter = 'blur(7px)'; b.drawImage(stamp, 0, 0);
    b.filter = 'blur(3px)'; b.globalAlpha = .37; b.drawImage(stamp, 0, 0);
    // The wash fades radially long before it reaches its rectangular atlas border.
    b.filter = 'none'; b.globalAlpha = 1; b.globalCompositeOperation = 'destination-in';
    const edge = b.createRadialGradient(63,63,18,63,63,64);
    edge.addColorStop(0,'#fff'); edge.addColorStop(.77,'rgba(255,255,255,.86)'); edge.addColorStop(1,'transparent');
    b.fillStyle = edge; b.fillRect(0,0,128,128);
    petals.set(key, blur); return blur;
  }
  function petal(dc, x, y, size, angle, flip, color, soft = false) {
    const stamp = petalStamp(color, soft), side = size * 1.28;
    dc.save(); dc.translate(x,y); dc.rotate(angle);
    dc.scale(1, (flip < 0 ? -1 : 1) * Math.max(.07, Math.abs(flip)));
    dc.drawImage(stamp, -side / 2, -side / 2, side, side);
    dc.restore();
  }

  const mote = surface(72,72), mg = mote.getContext('2d');
  const grain = mg.createRadialGradient(36,36,.2,36,36,35);
  for (const [p,col] of [[0,'#fff8d7'],[.11,'#ffdf92'],[.24,'rgba(253,208,128,.68)'],[.46,'rgba(247,189,110,.22)'],[.77,'rgba(246,202,125,.06)'],[1,'transparent']]) grain.addColorStop(p,col);
  mg.fillStyle = grain; mg.fillRect(0,0,72,72);
  function dust(dc,x,y,r,alpha) {
    dc.save(); dc.globalAlpha *= Math.max(0, Math.min(1,alpha));
    dc.drawImage(mote,x-r,y-r,2*r,2*r); dc.restore();
  }


  // The plate is fixed in output space. Multi-scale pulp and small ridges are sampled once.
  const paper = surface(W,H), paperDC = paper.getContext('2d');
  const paperPixels = paperDC.createImageData(W,H);
  const paperRandom = rng(0xa6ce34f1);
  function pulp(cell) {
    const nx = Math.ceil(W/cell) + 1, ny = Math.ceil(H/cell) + 1;
    const values = Float32Array.from({length:nx*ny}, () => paperRandom()-.5);
    return (x,y) => {
      const u=x/cell, v=y/cell, ix=Math.floor(u), iy=Math.floor(v), fx=u-ix, fy=v-iy;
      const k=iy*nx+ix, a=fx*fx*(3-2*fx), b=fy*fy*(3-2*fy);
      const top=values[k]+(values[k+1]-values[k])*a;
      const bottom=values[k+nx]+(values[k+nx+1]-values[k+nx])*a;
      return top+(bottom-top)*b;
    };
  }
  const fine=pulp(3.6*W/1920), deep=pulp(9.1*W/1920);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++) {
    const f=fine(x,y), coarse=deep(x,y), peaks=Math.max(0, f*.8+coarse*.35);
    const k=(W*y+x)*4, tooth=134+f*109+coarse*68+peaks*32+(paperRandom()-.5)*57;
    paperPixels.data[k]=tooth+2; paperPixels.data[k+1]=tooth+1;
    paperPixels.data[k+2]=tooth-2; paperPixels.data[k+3]=255;
  }
  paperDC.putImageData(paperPixels,0,0);
  const plate=surface(W,H), plateDC=plate.getContext('2d');
  plateDC.globalAlpha=.036;
  plateDC.drawImage(paper,0,0);
  plateDC.globalAlpha=.009; plateDC.fillStyle='#ede9dd'; plateDC.fillRect(0,0,W,H);
  plateDC.globalAlpha=1; plateDC.save();
  plateDC.scale(W,H);
  const vignette=plateDC.createRadialGradient(.5,.49,.27,.5,.49,.711);
  vignette.addColorStop(0,'rgba(246,244,238,0)');
  vignette.addColorStop(.55,'rgba(246,244,238,.014)');
  vignette.addColorStop(1,'rgba(246,244,238,.055)');
  plateDC.fillStyle=vignette; plateDC.fillRect(0,0,1,1); plateDC.restore();
  const nightEdge=surface(W,H), ne=nightEdge.getContext('2d');
  ne.scale(W,H);
  const dark=ne.createRadialGradient(.5,.48,.29,.5,.48,.72);
  dark.addColorStop(0,'rgba(9,22,48,0)'); dark.addColorStop(1,'rgba(7,18,42,.11)');
  ne.fillStyle=dark; ne.fillRect(0,0,1,1);
  function finish(dc,t) {
    // Feather the change in paper stock around the musical cut.
    const u=Math.max(0,Math.min(1,(t-83.03)/.22)), night=u*u*(3-2*u);
    const pulse=Math.pow(.5+.5*Math.cos(TAU*(t-.37)/.75),5);
    dc.save(); dc.globalAlpha=1-night; dc.drawImage(plate,0,0);
    dc.globalAlpha=.026*night; dc.globalCompositeOperation='soft-light'; dc.drawImage(paper,0,0);
    dc.globalCompositeOperation='source-over'; dc.globalAlpha=night; dc.drawImage(nightEdge,0,0);
    dc.fillStyle='#fbf8ec'; dc.globalAlpha=.025*pulse*(1-night); dc.fillRect(0,0,W,H);
    dc.fillStyle='#f6d497'; dc.globalAlpha=.009*pulse*night; dc.fillRect(0,0,W,H); dc.restore();
  }

  const air=surface(W,H), a=air.getContext('2d');
  const faceMask=surface(128,128), m=faceMask.getContext('2d');
  const fade=m.createRadialGradient(64,64,0,64,64,64);
  fade.addColorStop(0,'#000'); fade.addColorStop(.76,'#000'); fade.addColorStop(1,'transparent');
  m.fillStyle=fade; m.fillRect(0,0,128,128);
  const typeMask=surface(160,160), tm=typeMask.getContext('2d');
  tm.filter='blur(6px)'; tm.fillStyle='#000';
  tm.beginPath(); tm.roundRect(13,12,134,136,11); tm.fill();
  function protect(ctx,shot,camera,t,weight=1) {
    const moving=Math.max(0,Math.min(1,(t-83.14)/3.41));
    const faces=[
      [[.69,.29,.11,.18]],
      [[.55,.37,.078,.115],[.76-.16*moving,.31+.08*moving,.084,.125],[.64,.13,.053,.085]],
      [[.48,.50,.10,.17]], [[.415,.56,.13,.21],[.665,.56,.13,.21]]
    ];
    const type=[
      [[.26,.33,.25,.21]], [[.18,.29,.105,.25]],
      t<89.14 ? [[.19,.26,.14,.08],[.83,.34,.13,.08]] : [[.16,.32,.053,.25]],
      [[.31,.14,.081,.080],[.73,.14,.16,.080]]
    ];
    ctx.save(); ctx.globalCompositeOperation='destination-out'; ctx.globalAlpha=weight;
    for(const [x,y,rx,ry] of faces[shot]) {
      const z=camera.zoom, cx=.5+(x-.5)*z-camera.panX, cy=.5+(y-.5)*z-camera.panY;
      ctx.drawImage(faceMask,(cx-rx*z)*W,(cy-ry*z)*H,2*rx*z*W,2*ry*z*H);
    }
    for(const [x,y,rx,ry] of type[shot]) ctx.drawImage(typeMask,(x-rx)*W,(y-ry)*H,2*rx*W,2*ry*H);
    ctx.restore();
  }
  const seed=rng(0x7363), stars=Array.from({length:7},(_,i)=>({
    x:i%2?.90+.08*seed():.02+.08*seed(),y:.10+.8*seed(),phase:TAU*seed(),size:2+2*seed()
  }));
  const silk=surface(420,100), sd=silk.getContext('2d'), haze=sd.createImageData(420,100);
  for(let y=0;y<100;y++) for(let x=0;x<420;x++){
    const u=x/419,v=y/99, center=.50+.14*Math.sin(7*u)+.05*Math.cos(13*u);
    const i=4*(420*y+x);
    haze.data[i]=225; haze.data[i+1]=155; haze.data[i+2]=170;
    haze.data[i+3]=190*Math.sin(Math.PI*u)**2*Math.exp(-((v-center)**2)/.016);
  }
  sd.putImageData(haze,0,0);
  function draw(dc,shot,t,camera) {
    if(!shot) return;
    a.clearRect(0,0,W,H); a.save();
    for(const k of stars) {
      const x=k.x+.009*Math.sin(t*.39+k.phase), y=k.y-.015*Math.sin(t*.27+k.phase);
      dust(a,x*W,y*H,k.size*scale,.13+.07*Math.cos(t+k.phase));
    }
    if(shot===3 && t>=94.55) {
      const u=(t-94.55)/.75;
      a.globalAlpha=.095*u*u*(3-2*u); a.drawImage(silk,(.18+.20*u)*W,(.81-.13*u)*H,.60*W,.16*H);
      for(let i=0;i<6;i++) dust(a,(.32+.083*i+.13*u)*W,(.87-.027*i-.13*u)*H,3*scale,.55);
    }
    a.restore(); protect(a,shot,camera,t); dc.drawImage(air,0,0);
  }
  return {draw,finish,petal,dust,protect};
}

function cameraAt(shot,t) {
  const keys=shot.keys, j=t<=keys[1][0]?1:2, a=keys[j-1], b=keys[j];
  const u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));
  // Cubic Hermite: keep a shared tangent at a continuing push, zero at a reversal.
  const [zoom,panX,panY]=[1,2,3].map(k=>{
    const left=(keys[1][k]-keys[0][k])/(keys[1][0]-keys[0][0]);
    const right=(keys[2][k]-keys[1][k])/(keys[2][0]-keys[1][0]);
    const tangent=left*right>0 ? 2*left*right/(left+right) : 0;
    const dt=b[0]-a[0], m0=j===1?left:tangent, m1=j===1?tangent:right;
    return a[k]+(b[k]-a[k])*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*m0-u*m1);
  });
  return {zoom,panX,panY};
}

function createChorusWipes(W,H,air,cuts,shots) {
  function sheet(w,h) {const c=document.createElement('canvas'); c.width=w; c.height=h; return c;}
  const smooth=x=>{const u=Math.max(0,Math.min(1,x)); return u*u*(3-2*u);};
  let state=0x783fab;
  const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const noiseGrid=Float32Array.from({length:4096},()=>rand()-.5);
  function noise(x,y) {
    const ix=Math.floor(x),iy=Math.floor(y),u=smooth(x-ix),v=smooth(y-iy);
    const at=(a,b)=>noiseGrid[((iy+b)&63)*64+((ix+a)&63)];
    return (1-v)*((1-u)*at(0,0)+u*at(1,0))+v*((1-u)*at(0,1)+u*at(1,1));
  }
  const mw=Math.ceil(W/3),mh=Math.ceil(H/3),count=mw*mh;
  const matte=sheet(mw,mh),md=matte.getContext('2d'),mask=md.createImageData(mw,mh);
  const veil=sheet(mw,mh),vd=veil.getContext('2d'),wash=vd.createImageData(mw,mh);
  const fields=Array.from({length:3},()=>new Float32Array(count)), curls=new Float32Array(count);
  for(let y=0,k=0;y<mh;y++) for(let x=0;x<mw;x++,k++) {
    const u=x/(mw-1),v=y/(mh-1);
    const n=noise(4*u,5*v)+.45*noise(11*u,13*v)+.15*noise(30*u,39*v);
    curls[k]=.54+.62*n;
    fields[0][k]=.05+.90*(1-u)+.111*Math.sin(6*v+u*3)+.043*Math.sin(13*v-2*u)+.145*n;
    const dancer=Math.exp(-(((u-.49)/.20)**2+((v-.61)/.34)**2));
    fields[1][k]=.73*dancer+.16*(v-.50)-.23+.15*n;
    const faces=Math.exp(-(((u-.53)/.32)**4+((v-.55)/.20)**4));
    fields[2][k]=.70*faces-.23+.12*Math.sin(6*v+3*u)+.16*n;
  }
  const front=sheet(W,H),fd=front.getContext('2d');
  const overlay=sheet(W,H),od=overlay.getContext('2d');
  const vapor=sheet(320,128),fog=vapor.getContext('2d'),pixels=fog.createImageData(320,128);
  for(let y=0;y<128;y++) for(let x=0;x<320;x++) {
    const u=x/319,v=y/127,n=noise(7*u,4*v), middle=.51+.09*Math.sin(8*u)+.075*n;
    const alpha=Math.sin(Math.PI*u)**1.5*Math.sin(Math.PI*v)*Math.exp(-((v-middle)**2)/.038);
    const k=(320*y+x)*4;
    pixels.data[k]=162; pixels.data[k+1]=189; pixels.data[k+2]=203;
    pixels.data[k+3]=255*alpha*(.8+.33*n);
  }
  fog.putImageData(pixels,0,0);
  const colors=['#ebbbaf','#d88988','#e7a7a5','#f2c7b9','#d3979b'];
  const layers=[[55,6,16,2.05,.47],[28,25,47,1.54,.84],[8,108,114,1.92,.67]];
  const petals=layers.flatMap(([count,min,range,speed,opacity],depth)=>
    Array.from({length:count},(_,i)=>({x:(i+rand())/count,y:.02+.95*rand(),size:min+range*rand(),
      speed:speed*(.8+.45*rand()),phase:6.28*rand(),spin:2+5*rand(),drift:rand()-.45,depth,opacity,
      color:colors[Math.floor(rand()*colors.length)]})));
  const gold=Array.from({length:32},()=>({x:rand(),y:rand(),size:2+rand()*6,phase:rand()*6.28}));
  function draw(dc,a,b,idx,t) {
    const c=cuts[idx],p=(t-c.from)/(c.to-c.from);
    const lip=-.22+1.45*p, envelope=Math.sin(Math.PI*p)**.85;
    for(let k=0;k<count;k++) {
      const f=fields[idx][k], j=4*k;
      if(idx===0) {
        const d=f-lip, wet=curls[k];
        mask.data[j+3]=255*(1-smooth((d+.115)/.23));
        // A blue pigment pool and a translucent capillary fringe follow the same wet edge.
        const pool=Math.exp(-((d-.018)**2)/.020);
        const lace=Math.exp(-((d-.115-wet*.025)**2)/.0022);
        wash.data[j]=27+wet*12+lace*41; wash.data[j+1]=47+wet*16+lace*50;
        wash.data[j+2]=81+wet*19+lace*49; wash.data[j+3]=255*envelope*(.62*pool+.21*lace);
      } else mask.data[j+3]=255*smooth(p+4*p*(1-p)*f);
    }
    md.putImageData(mask,0,0); fd.clearRect(0,0,W,H); fd.drawImage(b,0,0);
    fd.save(); fd.globalCompositeOperation='destination-in'; fd.drawImage(matte,0,0,W,H); fd.restore();
    dc.drawImage(a,0,0); dc.drawImage(front,0,0);
    if(!idx){vd.putImageData(wash,0,0); dc.drawImage(veil,0,0,W,H);}
  }
  function bridge(dc,idx,t) {
    const c=cuts[idx],p=(t-c.lead)/(c.tail-c.lead);
    const strength=smooth((t-c.lead)/(c.mid-c.lead))*(1-smooth((t-c.mid)/(c.tail-c.mid)));
    od.clearRect(0,0,W,H); od.save();
    if(!idx) {
      const phase=(t-c.mid)/(c.tail-c.lead), travel=phase+.48*Math.sin(Math.PI*phase)/Math.PI;
      for(const k of petals) {
        // Wrap outside the frame, so individual layers enter and leave on uninterrupted paths.
        const x=((k.x-k.speed*travel+2.4)%1.2)-.10;
        const y=k.y+.086*k.drift*phase+.032*Math.sin(phase*k.spin+k.phase);
        const angle=k.phase+phase*k.spin, flip=.66+.33*Math.sin(k.phase+6*phase);
        od.globalAlpha=k.opacity*strength;
        air.petal(od,x*W,y*H,k.size*W/1920,angle,flip,k.color,k.depth===2);
      }
      od.globalAlpha=1;
      const glow=smooth((t-c.from)/.47)*(1-smooth((t-c.mid-.09)/.72));
      for(const k of gold) {
        const x=((k.x-.54*phase+2)%1.16)-.08, y=k.y-.09*phase+.013*Math.sin(k.phase+4*p);
        air.dust(od,x*W,y*H,k.size*W/1920,glow*(.36+.19*Math.cos(k.phase+4*p)));
      }
    } else {
      od.globalAlpha=strength*(idx===1?.31:.23);
      const x=idx===1?-.12+.19*p:-.22+.39*p, y=idx===1?.60-.24*p:.43-.06*p;
      od.drawImage(vapor,x*W,y*H,1.13*W,.36*H);
      od.globalAlpha=.49*strength*(idx===1?.31:.23);
      od.drawImage(vapor,(x+.16)*W,(y-.08)*H,.91*W,.32*H);
      od.globalAlpha=1;
      for(const k of gold.slice(0,idx===1?6:4)) {
        air.dust(od,(.10+.70*k.x+.13*p)*W,(.27+.57*k.y-.14*p)*H,
          (4+k.size)*W/1920,strength*.69);
      }
    }
    od.restore();
    const incoming=smooth((t-c.from)/(c.to-c.from));
    air.protect(od,idx,cameraAt(shots[idx],t),t,1-smooth((incoming-.62)/.38));
    air.protect(od,idx+1,cameraAt(shots[idx+1],t),t,smooth(incoming/.30));
    dc.drawImage(overlay,0,0);
  }
  return {draw,bridge};
}

// Native-pixel counterpart of the climax demo's createLettering. Times are
// absolute song times; each character has its own wet and dry impressions.
function createChorusLettering(W, H) {
  const S = W / 1920;
  const base = H * 0.104;
  const pad = Math.ceil(5 * S);
  const groups = [
    // Carry the already-set second-chorus ink through the shared preroll.
    {start:79.51,fadeAt:82.96,end:83.18,drift:-7,seal:'入骨',stampAt:81.35,segments:[
      {text:'写我',x:.19,y:.24,at:79.51,step:.32,size:.93,rot:-.035,color:'#3a545e'},
      {text:'情深入骨',x:.28,y:.40,at:80.22,step:.34,size:1.07,rot:-.014,color:'#cf3e38'}
    ]},
    {start:83.14,fadeAt:86.05,end:86.48,vertical:true,drift:5,segments:[
      {text:'那一别',x:.22,y:.16,at:83.14,step:.34,size:.86,color:'#f4efe2'},
      {text:'你眉轻抚',x:.14,y:.22,at:84.42,step:.34,size:.78,color:'#f0ca7d'}
    ]},
    {start:86.61,fadeAt:88.85,end:89.15,drift:-5,segments:[
      {text:'我不入蛊',x:.19,y:.26,at:86.61,step:.27,size:.88,rot:-.03,color:'#f0ca7d'},
      {text:'谁入蛊',x:.83,y:.34,at:88.00,step:.27,size:.86,rot:.02,color:'#f4efe2'}
    ]},
    {start:89.14,fadeAt:90.42,end:90.82,vertical:true,drift:5,segments:[
      {text:'恍若隔世的梦',x:.16,y:.15,at:89.14,step:.21,size:.80,color:'#e3edf8'}
    ]},
    {start:91.32,fadeAt:94.85,end:95.22,drift:-4,seal:'凝眸',stampAt:93.45,segments:[
      {text:'回首',x:.31,y:.14,at:91.39,step:.30,size:.80,rot:-.025,color:'#f0ca7d'},
      {text:'凝眸相顾',x:.70,y:.13,at:92.20,step:.30,size:.86,rot:.015,color:'#f4efe2'}
    ]}
  ];
  function ease(a,b,t) {
    const p=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return p*p*(3-2*p);
  }
  function canvas(w,h) {
    const c=document.createElement('canvas');
    c.width=Math.ceil(w); c.height=Math.ceil(h);
    return c;
  }
  const measure=canvas(1,1).getContext('2d');
  function style(ctx, size) {
    ctx.font=size+'px "ZhiMangXing", serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
  }
  const sealWidth = Math.round(46*S), sealHeight = Math.round(49*S);
  function stamp(text) {
    const c=canvas(sealWidth,sealHeight), b=c.getContext('2d');
    b.scale(sealWidth/46,sealHeight/49);
    let seed = text.codePointAt(0);
    const rng=() => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const body=new Path2D();
    body.moveTo(.5,.7); body.lineTo(14.2,.3); body.lineTo(15,.95);
    body.lineTo(16.7,.43); body.lineTo(45.25,.6); body.lineTo(45.7,20.8);
    body.lineTo(45.0,22.0); body.lineTo(45.55,23.2); body.lineTo(45.2,48.2);
    body.lineTo(26.2,48.6); body.lineTo(24.7,47.95); body.lineTo(23.9,48.45);
    body.lineTo(.7,48.25); body.lineTo(.3,29.8); body.lineTo(.9,28.9);
    body.lineTo(.3,27.2); body.closePath();
    b.fillStyle=text==='凝眸'?'#c94941':'#ba433b'; b.fill(body); b.save(); b.clip(body);
    for(let i=0;i<390;i++) {
      b.fillStyle=i%3?'rgba(246,165,109,.24)':'rgba(113,46,50,.22)';
      b.fillRect(rng()*46,rng()*49,.28+rng()*1.10,.30+rng()*.80);
    }
    b.globalCompositeOperation='destination-out';
    for(let i=0;i<34;i++) {
      b.fillStyle='rgba(0,0,0,'+(.24+rng()*.48)+')';
      b.fillRect(rng()*46,rng()*49,.48+rng()*1.12,.42+rng()*.83);
    }
    b.restore();
    b.strokeStyle='rgba(251,247,232,.84)'; b.lineWidth=1.1;
    b.strokeRect(3.2,3.3,39.6,42.4);
    b.fillStyle='#fbf6e8'; style(b,22);
    [...text].forEach((ch,i)=>b.fillText(ch,23,14.4+i*20.2));
    return c;
  }

  function layout(group, nominal) {
    return group.segments.map(seg=>{
      const size=nominal*seg.size*(group.vertical?.80:1);
      style(measure,size);
      const lineW=measure.measureText(seg.text).width;
      const x=seg.x*W, y=seg.y*H;
      let prefix='';
      const glyphs=[...seg.text].map((ch,i)=>{
        const m=measure.measureText(ch);
        prefix+=ch;
        const gx=group.vertical?0:measure.measureText(prefix).width-(lineW+m.width)*.5;
        const gy=group.vertical?i*size*1.02:0;
        return {ch,x:gx,y:gy,onset:seg.ats?seg.ats[i]:seg.at+i*seg.step,
          left:-Math.ceil(m.actualBoundingBoxLeft)-pad,
          top:-Math.ceil(m.actualBoundingBoxAscent)-pad,
          right:Math.ceil(m.actualBoundingBoxRight)+pad,
          bottom:Math.ceil(m.actualBoundingBoxDescent)+pad};
      });
      return {x,y,size,color:seg.color,rot:seg.rot||0,glyphs};
    });
  }
  function wetPlate(g,line) {
    const c=canvas(g.right-g.left,g.bottom-g.top);
    const b=c.getContext('2d');
    style(b,line.size);
    b.fillStyle=line.color;
    b.shadowColor=line.color;
    b.shadowBlur=7*S;
    b.filter='blur('+1.8*S+'px)';
    b.fillText(g.ch,-g.left,-g.top);
    // A two-pixel taper leaves a finite, invisible edge to each wet wash.
    b.filter='none'; b.shadowBlur=0; b.shadowColor='transparent';
    b.globalCompositeOperation='destination-in';
    for(const horizontal of [true,false]) {
      const len=horizontal?c.width:c.height;
      const mask=b.createLinearGradient(0,0,horizontal?len:0,horizontal?0:len);
      const edge=Math.min(.22,Math.max(1,2*S)/len);
      mask.addColorStop(0,'transparent'); mask.addColorStop(edge,'black');
      mask.addColorStop(1-edge,'black'); mask.addColorStop(1,'transparent');
      b.fillStyle=mask; b.fillRect(0,0,c.width,c.height);
    }
    return c;
  }
  for(const group of groups) {
    group.drop=(group.vertical?8:5)*S;
    group.lines=layout(group,base);
    for(const line of group.lines) {
      for(const g of line.glyphs) g.wash=wetPlate(g,line);
    }
    if(group.seal) {
      group.stamp=stamp(group.seal);
      const line=group.lines.at(-1),g=line.glyphs.at(-1);
      if(group.vertical) {
        group.stampX=line.x;
        group.stampY=line.y+g.y+g.bottom-pad+12*S+sealHeight*.5;
      } else {
        const edge=g.x+g.right-pad;
        group.stampX=line.x+edge*Math.cos(line.rot)+20*S+sealWidth*.5;
        group.stampY=line.y+edge*Math.sin(line.rot)+25*S;
      }
    }
  }
  return function draw(dc,t) {
    for(const group of groups) {
      if(t<group.start||t>=group.end) continue;
      const fade=Math.min(ease(group.start,group.start+.14,t),1-ease(group.fadeAt,group.end,t));
      if(fade<=0) continue;
      const life=ease(group.start,group.end,t);
      dc.save(); dc.translate(group.drift*S*life,2*S*life);
      for(const line of group.lines) {
        dc.save();
        const inherited=dc.globalAlpha;
        dc.translate(line.x,line.y);
        dc.rotate(line.rot);
        style(dc,line.size);
        dc.fillStyle=line.color;
        if(group.start>=83.14) {dc.shadowColor='rgba(8,18,38,0.45)'; dc.shadowBlur=3.5*S;}
        for(const g of line.glyphs) {
          if(t<=g.onset) continue;
          const settled=ease(g.onset,g.onset+.28,t);
          const wet=1-ease(g.onset+.055,g.onset+.25,t);
          const y=g.y+(1-settled)*group.drop;
          if(wet>0) {
            const bloom=ease(g.onset,g.onset+.14,t);
            const spread=.985+.040*bloom;
            dc.globalAlpha=inherited*fade*wet*bloom*.39;
            dc.drawImage(g.wash,g.x+g.left*spread,y+g.top*spread,
                         g.wash.width*spread,g.wash.height*spread);
          }
          dc.globalAlpha=inherited*fade*settled*.96;
          dc.fillText(g.ch,g.x,y);
        }
        dc.restore();
      }
      if(group.stamp&&t>=group.stampAt) {
        const landed=ease(group.stampAt,group.stampAt+.18,t);
        const pressure=1+.14*(1-landed);
        dc.save(); dc.translate(group.stampX,group.stampY); dc.scale(pressure,pressure);
        dc.globalAlpha*=fade*(.60+.36*landed); dc.shadowColor=group.seal==='凝眸'?'rgba(246,207,133,.34)':'rgba(177,54,44,.40)';
        dc.shadowBlur=(1.1+2*(1-landed))*S;
        dc.drawImage(group.stamp,-sealWidth*.5,-sealHeight*.5); dc.restore();
      }
      dc.restore();
    }
  };
}

async function installRenderer({W, H, FPS, START, shots, cuts}) {
  const canvas = document.querySelector('canvas');
  const dc = canvas.getContext('2d', {alpha: false, colorSpace: 'srgb'});
  const fonts = await document.fonts.load('80px ZhiMangXing', '那一别你眉轻抚我不入蛊谁入蛊恍若隔世的梦回首凝眸相顾写我情深入骨');
  if (fonts.length !== 1 || fonts[0].status !== 'loaded') throw new Error('ZhiMangXing did not load');
  const air = createChorusAir(W, H);
  const wipes = createChorusWipes(W, H, air, cuts, shots);
  const lettering = createChorusLettering(W, H);
  const plates = shots.map(() => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d', {alpha: false, colorSpace: 'srgb'});
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    return {c, ctx};
  });

  async function drawShot(index, i, t) {
    const shot = shots[index];
    const {c, ctx} = plates[index];
    const frame=shot.frameMap[i-shot.first];
    if(!Number.isInteger(frame) || frame<shot.sourceFirst || frame>=shot.sourceUntil) throw new Error('Frame outside source handle');
    const img=new Image();
    img.src='./'+shot.id+'/f_'+String(frame).padStart(3,'0')+'.png';
    await img.decode();
    const {zoom,panX,panY}=cameraAt(shot,t);
    ctx.save();
    ctx.translate(W * (.5 - panX), H * (.5 - panY));
    ctx.scale(zoom, zoom);
    // The nominal 1920×1080 picture is centered inside a mirrored 16px guard band.
    const left=-img.naturalWidth/2, top=-img.naturalHeight/2;
    ctx.drawImage(img,left,top);
    ctx.restore();
    air.draw(ctx, index, t, {zoom,panX,panY});
    return c;
  }

  window.renderFrame = async i => {
    const t = START + i / FPS;
    const cut = cuts.findIndex(c => c.from <= t && t < c.to);
    if (cut >= 0) {
      const [outgoing, incoming] = await Promise.all([drawShot(cut, i, t), drawShot(cut + 1, i, t)]);
      wipes.draw(dc, outgoing, incoming, cut, t);
    } else {
      const index = shots.findLastIndex(shot=>t>=shot.start);
      dc.drawImage(await drawShot(index, i, t), 0, 0);
    }
    const bridge=cuts.findIndex(c=>t>=c.lead && t<c.tail);
    if(bridge>=0) wipes.bridge(dc,bridge,t);
    lettering(dc, t);
    air.finish(dc,t);
    return canvas.toDataURL('image/png').split(',')[1];
  };
}

function runFFmpeg(args) {
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', ...args],
    {stdio: 'inherit', windowsHide: true});
}

function probe(file, args) {
  return JSON.parse(execFileSync('ffprobe', ['-v', 'error', ...args, '-of', 'json', file],
    {encoding: 'utf8', windowsHide: true}));
}

function prepareShot(shot, scratch) {
  const file = path.join(PROJECT, 'clips', shot.file);
  const {streams: [v], frames} = probe(file, ['-select_streams', 'v:0',
    '-show_entries', 'stream=width,height,time_base,r_frame_rate:frame=best_effort_timestamp']);
  const [num, den] = v.time_base.split('/').map(Number);
  const step = den / (FPS * num);
  if (!((v.width===1280 && v.height===720) || (v.width===1920 && v.height===1080)) || v.r_frame_rate !== '24/1' ||
      !frames.length || frames.some((f, i) => f.best_effort_timestamp !== i * step)) {
    throw new Error('Input must be a native 16:9/24 frame sequence starting at PTS 0: ' + shot.id);
  }
  const first = Math.ceil((shot.keys[0][0]-START)*FPS-1e-8);
  const until = Math.ceil((shot.keys.at(-1)[0]-START)*FPS-1e-8);
  const lastTime=(frames.length-1)/FPS;
  const frameMap=Array.from({length:until-first},(_,n)=>{
    const t=START+(first+n)/FPS;
    const srcT=shot.srcStart+(t-shot.start)*shot.speed;
    if(srcT<0 || srcT>lastTime) throw new Error('Source time outside clip: '+shot.id);
    return Math.floor(srcT*FPS+1e-8);
  });
  // Both overlap handles must advance at exactly the requested rate.
  if(frameMap.some((position,n)=>n>0 && Math.abs(position-frameMap[n-1]-shot.speed)>1e-7)) {
    throw new Error('Freeze or discontinuous source window: '+shot.id);
  }
  const sourceFirst=Math.floor(frameMap[0]), sourceUntil=Math.ceil(frameMap.at(-1))+1;
  const dir = path.join(scratch, shot.id);
  fs.mkdirSync(dir);
  // Keep the prescribed pan even when it exceeds the tiny margin at zoom 1.002/1.004.
  const scale = 'scale=' + W + ':' + H + ':flags=lanczos+accurate_rnd:in_color_matrix=bt601:in_range=tv:out_range=pc';
  runFFmpeg(['-i', file, '-map', '0:v:0', '-an', '-vf',
    'trim=start_frame=' + sourceFirst + ':end_frame=' + sourceUntil + ',' +
    scale + ',format=gbrp,pad=iw+32:ih+32:16:16,fillborders=16:16:16:16:mirror,format=rgb24',
    '-fps_mode', 'passthrough', '-start_number', String(sourceFirst), '-c:v', 'png', '-compression_level', '2',
    path.join(dir, 'f_%03d.png')]);
  if (fs.readdirSync(dir).length !== sourceUntil - sourceFirst) throw new Error('Native extraction incomplete: ' + shot.id);
  return {...shot, first, frameMap, sourceFirst, sourceUntil};
}

function buildStage(shots) {
  const fn = [cameraAt, createChorusAir, createChorusWipes, createChorusLettering, installRenderer];
  const settings = {W, H, FPS, START, shots, cuts: CUTS};
  return `<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:ZhiMangXing;src:url('/fonts/ZhiMangXing-Regular.ttf') format('truetype')}
    html,body{margin:0}canvas{display:block}
    </style><canvas width="${W}" height="${H}"></canvas><script>
    ${fn.map(f => f.toString()).join('\n')}
    window.ready = installRenderer(${JSON.stringify(settings)});
    </script>`;
}

// Canvas paints in sRGB; convert the transfer function as well as the RGB/YUV matrix.
// Perform the inverse conversion for the eight stills, so their colours match the canvas.
const toVideo = 'format=gbrp,zscale=pin=bt709:tin=iec61966-2-1:min=gbr:rin=full:' +
  'p=bt709:t=bt709:m=bt709:r=limited:dither=ordered,format=yuv420p,setsar=1';
const toStill = 'zscale=pin=bt709:tin=bt709:min=bt709:rin=limited:' +
  'p=bt709:t=iec61966-2-1:m=gbr:r=full,format=gbrp,format=rgb24';

async function encode(page, destination) {
  const lastTicks = Math.round(DURATION * TICKS) - (FRAME_COUNT - 1) * (TICKS / FPS);
  const lastSample = `setts=duration=if(eq(N\\,${FRAME_COUNT - 1})\\,${lastTicks}\\,DURATION)`;
  const ff = spawn('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-nostdin', '-y',
    '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', 'pipe:0', '-i', AUDIO,
    '-map', '0:v:0', '-map', '1:a:0', '-vf', toVideo,
    '-af', `asetpts=N/SR/TB,atrim=start=${START}:end=${END},asetpts=N/SR/TB,` +
      `afade=t=in:st=0:d=0.06,afade=t=out:st=${(DURATION-.06).toFixed(2)}:d=0.06`,
    '-t', String(DURATION), '-fps_mode:v', 'passthrough', '-enc_time_base:v', '1:24000',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-bf', '0', '-pix_fmt', 'yuv420p',
    '-bsf:v', lastSample, '-video_track_timescale', String(TICKS),
    '-colorspace', 'bt709', '-color_trc', 'bt709', '-color_primaries', 'bt709', '-color_range', 'tv',
    '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', destination,
  ], {stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true});
  const finished = once(ff, 'close').then(([code]) => {
    if (code !== 0) throw new Error('ffmpeg encoder exited ' + code);
  });
  async function* frames() {
    for (let i = 0; i < FRAME_COUNT; i++) {
      yield Buffer.from(await page.evaluate(n => window.renderFrame(n), i), 'base64');
      if ((i + 1) % 60 === 0 || i + 1 === FRAME_COUNT) console.log('Rendered ' + (i + 1) + '/' + FRAME_COUNT);
    }
  }
  try {
    await Promise.all([pipeline(Readable.from(frames()), ff.stdin), finished]);
  } finally {
    if (ff.exitCode === null && ff.signalCode === null) ff.kill();
  }
}

function verifyMovie(file) {
  const {streams, format} = probe(file, ['-count_frames', '-show_entries',
    'stream=codec_type,codec_name,width,height,pix_fmt,color_space,color_transfer,color_primaries,' +
    'r_frame_rate,avg_frame_rate,time_base,start_time,duration,nb_read_frames,sample_rate,channels,channel_layout,bit_rate:' +
    'format=duration']);
  const [v,a] = streams;
  const {packets} = probe(file, ['-select_streams', 'v:0', '-show_entries', 'packet=pts,duration']);
  const step = TICKS / FPS;
  if (streams.length !== 2 || v.width !== W || v.height !== H || v.codec_name !== 'h264' || v.pix_fmt !== 'yuv420p' ||
      [v.color_space,v.color_transfer,v.color_primaries].some(c => c !== 'bt709') || v.r_frame_rate !== '24/1' ||
      v.time_base !== '1/24000' || +v.nb_read_frames !== FRAME_COUNT || packets.length !== FRAME_COUNT ||
      packets.some((p,i) => p.pts !== i * step || p.duration !== Math.min(step, Math.round(DURATION*TICKS) - p.pts)) ||
      a.codec_name !== 'aac' || +a.sample_rate !== 48000 || a.channels !== 2 ||
      +v.start_time !== 0 || +a.start_time !== 0 || [a,v,format].some(s => +s.duration !== DURATION)) {
    throw new Error('Output cadence or stream verification failed: ' + JSON.stringify({streams, format, last: packets.at(-1)}));
  }
  return {streams, format};
}

function exportStills(movie, scratch) {
  for (const [t, name] of CHECKS) {
    const file = path.join(scratch, name);
    // At fractional-frame times, deliver the encoded frame displayed at that instant.
    const i = Math.floor(t * FPS + 1e-8);
    runFFmpeg(['-i', movie, '-an', '-vf', `select='eq(n,${i})',` + toStill, '-frames:v', '1', '-update', '1', file]);
    const {streams: [s]} = probe(file, ['-show_entries', 'stream=width,height']);
    if (s.width !== W || s.height !== H) throw new Error('Unexpected QC dimensions: ' + name);
  }
}

async function main() {
  fs.mkdirSync(PREVIEWS, {recursive: true});
  fs.mkdirSync(path.dirname(MOVIE), {recursive: true});
  const scratch = fs.mkdtempSync(path.join(PREVIEWS, '.render-'));
  const staged = path.join(scratch, 'render.mp4');
  const server = createStaticServer(PROJECT);
  let browser;
  try {
    const shots = SHOTS.map(shot => prepareShot(shot, scratch));
    fs.writeFileSync(path.join(scratch, 'stage.html'), buildStage(shots));
    console.log('Verified native PTS and extracted both moving handles for each cut.');
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    browser = await puppeteer.launch({headless: 'shell', args: ['--no-sandbox', '--disable-setuid-sandbox']});
    const page = await browser.newPage();
    await page.setViewport({width: W, height: H, deviceScaleFactor: 1});
    const stage = '/.previews/' + path.basename(PREVIEWS) + '/' + path.basename(scratch) + '/stage.html';
    await page.goto('http://127.0.0.1:' + server.address().port + stage);
    await page.evaluate(() => window.ready);
    await encode(page, staged);
    const report = verifyMovie(staged);
    exportStills(staged, scratch);
    fs.renameSync(staged, MOVIE);
    for (const [,name] of CHECKS) fs.renameSync(path.join(scratch, name), path.join(PREVIEWS, name));
    console.log(JSON.stringify(report));
  } finally {
    try {
      if (browser) await browser.close();
    } finally {
      if (server.listening) { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
      fs.rmSync(scratch, {recursive: true, force: true});
    }
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
