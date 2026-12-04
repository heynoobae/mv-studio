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
const MOVIE = path.join(PROJECT, 'output', 'slice_v3_chorus1_v3_1080p.mp4');
const PREVIEWS = path.join(PROJECT, '.previews', 'slice_v3_chorus1_v3');
const W = 1920, H = 1080, FPS = 24, TICKS = 24000;
const START = 59.00, END = 71.40, DURATION = 12.40, FRAME_COUNT = Math.ceil(DURATION * FPS);
// Each key specifies absolute song time, zoom and camera position in frame units.
const SHOTS = [
  {id:'s01_brow', file:'shot09_brow_caress_vertical.mp4', start:START, srcStart:3.88,
    keys:[[59,1,0,0],[62.12,1.032,-.004,0],[62.90,1.016,-.004,0]]},
  {id:'s02_ferry', file:'shot10_ancient_ferry_v2.mp4', start:62.52, srcStart:.50,
    keys:[[62.14,1.044,.006,0],[64.75,1.006,-.004,0],[65.55,1.024,-.014,.010]]},
  {id:'s03_sails', file:'shot11_ancient_sails_v2.mp4', start:65.18, srcStart:1,
    keys:[[64.81,.996,0,0],[65.55,1.022,0,0],[67.93,1.042,0,0]]},
  {id:'s04_oath', file:'shot11b_jade_oath.mp4', start:67.55, srcStart:1.60,
    keys:[[67.17,1,0,0],[END,1.032,.004,.003]]}
];
const CUTS = [
  {from:62.14, mid:62.52, to:62.90, lead:61.90, tail:63.38},
  {from:64.81, mid:65.18, to:65.55, lead:64.55, tail:66.05},
  {from:67.17, mid:67.55, to:67.93, lead:66.90, tail:68.55}
];
const CHECKS = [
  [2.95,'f01_shot09_t2.95s.png'],[3.52,'f02_cut1_t3.52s.png'],
  [5.20,'f03_shot10_t5.20s.png'],[6.18,'f04_cut2_t6.18s.png'],
  [7.80,'f05_shot11a_t7.80s.png'],[8.55,'f06_cut3_t8.55s.png'],
  [9.60,'f07_shot11b_t9.60s.png'],[10.80,'f08_shot11b_t10.80s.png']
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
  function finish(dc,t) {
    dc.save(); dc.globalCompositeOperation='source-over'; dc.drawImage(plate,0,0);
    dc.globalAlpha=.025*Math.pow(.5+.5*Math.cos(TAU*(t-.37)/.75),5);
    dc.fillStyle='#fbf8ec'; dc.fillRect(0,0,W,H); dc.restore();
  }

  const air=surface(W,H), a=air.getContext('2d');
  const faceMask=surface(128,128), m=faceMask.getContext('2d');
  const fade=m.createRadialGradient(64,64,0,64,64,64);
  fade.addColorStop(0,'#000'); fade.addColorStop(.76,'#000'); fade.addColorStop(1,'transparent');
  m.fillStyle=fade; m.fillRect(0,0,128,128);
  const typeMask=surface(160,160), tm=typeMask.getContext('2d');
  tm.filter='blur(6px)'; tm.fillStyle='#000';
  tm.beginPath(); tm.roundRect(13,12,134,136,11); tm.fill();
  const letteringZones=[
    [[.161,.350,.097,.273]],
    [[.210,.250,.136,.091],[.290,.390,.154,.096]],
    [[.30,.25,.19,.10],[.56,.38,.11,.09]],
    [[.20,.41,.22,.42]]
  ];
  function cutout(stamp,x,y,rx,ry) {
    a.drawImage(stamp,(x-rx)*W,(y-ry)*H,2*rx*W,2*ry*H);
  }
  function guard(shot,local,camera) {
    a.save(); a.globalCompositeOperation='destination-out';
    const z=camera.zoom;
    function face(x,y,rx,ry) {
      cutout(faceMask,.5+(x-.5)*z+camera.panX,.5+(y-.5)*z+camera.panY,rx*z,ry*z);
    }
    if (shot===0) {
      face(.674,.431,.154,.285);
    } else if (shot===1) {
      const p=Math.max(0,Math.min(1,local/2.66));
      // The walking man's face travels to the left while the woman's position changes very little.
      face(.602-.148*p,.378,.058,.092); face(.850+.011*p,.404,.059,.094);
    }
    if (shot===3) face(.729,.302,.105,.200);
    for(const bounds of letteringZones[shot]) cutout(typeMask,...bounds);
    a.restore();
  }

  const layout = [
    [[.29,.70,12,-.42],[.79,.18,9,.35],[.91,.61,16,-.59]],
    [[.13,.58,10,-.23],[.32,.81,9,.45],[.78,.66,14,-.71],[.89,.22,8,.65]]
  ];
  const seed = rng(0xc0331aa1);
  const dustFields=layout.map(()=>Array.from({length:17},()=>({
    x:seed(), y:seed(), phase:seed()*TAU, scale:seed(), speed:seed()
  })));
  const coral=['#ddb0a3','#dfb5ac','#dba99f','#e3b6a9'];
  function memoryAir(index,local,pulse) {
    for(const b of dustFields[index]) {
      const x=(wrap(b.x-local*(.007+.004*b.speed)+.004*Math.sin(local*.6+b.phase))*1.06-.03)*W;
      const y=(wrap(b.y-local*(.009+.007*b.speed)+.003*Math.sin(local*.42+b.phase))*1.06-.03)*H;
      const twinkle=.5+.5*Math.sin(local*.83+b.phase);
      dust(a,x,y,(1.7+3.0*b.scale)*scale,(.115+.105*twinkle)*(1+.035*pulse));
    }
    const t=local;
    layout[index].forEach(([u,v,diameter,roll],i)=>{
      const phase = i*2.23+index;
      const x=(u-t*.011+.008*Math.sin(t*.69+phase))*W;
      const y=(v+t*(.008+i*.0009)+.006*Math.sin(t*.46+phase))*H;
      a.save(); a.globalAlpha=.21+.025*Math.sin(t*.35+phase);
      petal(a,x,y,diameter*scale,roll+.21*t+.20*Math.sin(t*.82+phase),
        .65+.31*Math.sin(t*.89+phase),coral[i],i===2);
      a.restore();
    });
  }
  const glint=surface(160,40), g=glint.getContext('2d');
  g.scale(4,1);
  const glimmer=g.createRadialGradient(20,20,0,20,20,20);
  glimmer.addColorStop(0,'#f8f6df'); glimmer.addColorStop(.24,'rgba(247,247,230,.68)');
  glimmer.addColorStop(.62,'rgba(240,246,236,.19)'); glimmer.addColorStop(1,'rgba(240,246,236,0)');
  g.fillStyle=glimmer; g.fillRect(0,0,40,40);
  const ripples=Array.from({length:9},()=>({x:.12+.80*seed(), y:.76+.21*seed(), phase:TAU*seed(), radius:seed()}));
  function riverAir(t,pulse) {
    a.save();
    for(const p of ripples) {
      const shimmer=Math.pow(.5+.5*Math.sin(t*(.68+.23*p.radius)+p.phase),2);
      const width=(15+26*p.radius)*(W/1920);
      const x=(p.x+.008*Math.sin(t*.48+p.phase))*W, y=(p.y+.001*Math.cos(t*.52+p.phase))*H;
      a.globalAlpha=(.025+.080*shimmer)*(1+.035*pulse);
      a.drawImage(glint,x-width/2,y-1.3*scale,width,2.6*scale);
    }
    a.restore();
  }
  function draw(dc,shotIndex,absoluteSongT,camera) {
    const local=absoluteSongT-[59.00,62.52,65.18,67.55][shotIndex];
    const pulse=Math.pow(.5+.5*Math.cos(TAU*(absoluteSongT-.37)/.75),6);
    a.clearRect(0,0,W,H); a.save();
    if(shotIndex===2) riverAir(local,pulse);
    else if(shotIndex<2) memoryAir(shotIndex,local,pulse);
    else {
      // Quiet rain and dust stay in the narrow lattice window.
      for (let i=0;i<12;i++) {
        const y=wrap(i*.617+local*(.22+.009*i)), x=.89+.104*wrap(i*.413)-.014*y;
        a.strokeStyle='rgba(190,210,219,.12)'; a.lineWidth=.75*W/1920;
        a.beginPath(); a.moveTo(x*W,y*H); a.lineTo(x*W-2*scale,y*H+10*scale); a.stroke();
        if(i%3===0) dust(a,(x-.012)*W,wrap(i*.419-local*.011)*H,2.5*scale,.09+.03*pulse);
      }
    }
    guard(shotIndex,local,camera);
    a.restore();
    dc.save(); dc.globalCompositeOperation=shotIndex===2?'screen':'source-over'; dc.drawImage(air,0,0); dc.restore();
  }
  function protectRain(ctx,amount) {
    ctx.save(); ctx.globalCompositeOperation='destination-out'; ctx.globalAlpha=amount;
    ctx.drawImage(faceMask,.61*W,.08*H,.24*W,.42*H);
    ctx.drawImage(typeMask,-.07*W,-.08*H,.55*W,1.16*H); ctx.restore();
  }
  return {draw,finish,petal,protectRain};
}

// A narrow capillary front selects the live camera plate at each pixel. The translucent
// paper vapour is a separate layer, so the two subjects share only the narrow wet edge.
function createChorusWipes(W,H,air,cuts) {
  const mw=Math.ceil(W/3), mh=Math.ceil(H/3);
  function sheet(w,h) {
    const c=document.createElement('canvas'); c.width=w; c.height=h; return c;
  }
  function smooth(x) { const u=Math.max(0,Math.min(1,x)); return u*u*(3-2*u); }
  const matte=sheet(mw,mh), md=matte.getContext('2d'), mask=md.createImageData(mw,mh);
  const veil=sheet(mw,mh), vd=veil.getContext('2d'), wash=vd.createImageData(mw,mh);
  const incoming=sheet(W,H), inc=incoming.getContext('2d');
  const blend=sheet(W,H), mix=blend.getContext('2d');
  const drizzle=sheet(W,H), rain=drizzle.getContext('2d');
  let seed=0x294dab67;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const lattice=Float32Array.from({length:4096},()=>random()-.5);
  function noise(x,y) {
    const ax=Math.floor(x), ay=Math.floor(y), u=smooth(x-ax), v=smooth(y-ay);
    const at=(i,j)=>lattice[((ay+j)&63)*64+((ax+i)&63)];
    return (1-v)*((1-u)*at(0,0)+u*at(1,0))+v*((1-u)*at(0,1)+u*at(1,1));
  }
  const field=Array.from({length:3},()=>new Float32Array(mw*mh));
  const moisture=new Float32Array(mw*mh);
  for(let y=0,k=0;y<mh;y++) for(let x=0;x<mw;x++,k++) {
    const u=x/(mw-1),v=y/(mh-1);
    const n=noise(5*u,4*v)+.34*noise(13*u,11*v)+.09*noise(52*u,39*v);
    moisture[k]=n;
    field[0][k]=.06+.88*(1-u)+.061*Math.sin(6*v+.4)+.14*n;
    field[1][k]=.02+.94*Math.hypot((u-.17)*.91,(v-.87)*.72)+.12*n;
    field[2][k]=.04+.92*(.62*(1-u)+.38*v)+.11*n+.013*Math.sin(36*u+16*v);
  }

  const petals=[
    [.48,.29,146,2.3],[.53,.52,176,2.5],[.45,.72,128,2.1],
    [.61,.36,42,1.70],[.80,.63,47,1.91],[.25,.57,32,1.62],
    [.35,.21,54,1.80],[.69,.80,41,1.98]
  ].map(([x,y,size,speed],i)=>({x,y,size,speed,soft:i<3,phase:random()*6.28,
    color:['#e4aaa7','#d88586','#daa09b'][i%3]}));
  const threads=Array.from({length:40},()=>({x:random(),y:random(),len:.016+.028*random(),
    speed:.26+.25*random(),alpha:.14+.14*random()}));
  function bridge(dc,idx,t) {
    const c=cuts[idx], elapsed=t-c.lead, u=elapsed/(c.tail-c.lead);
    const strength=smooth(elapsed/(c.mid-c.lead))*(1-smooth((t-c.mid)/(c.tail-c.mid)));
    const p=(t-c.from)/(c.to-c.from);
    // Extend the same wave before and after the matte, retaining its curved silhouette.
    const front=-.15+1.30*p;
    for(let y=0,k=0;y<mh;y++) for(let x=0;x<mw;x++,k++) {
      const v=y/(mh-1), h=x/(mw-1), n=moisture[k], edge=field[idx][k]-front;
      const seam=Math.exp(-Math.pow(edge/(idx===0?.145:.19),2));
      const diffuse=Math.exp(-Math.pow((edge-.09*n)/.34,2));
      const rise=v-(.97-.57*u+.065*Math.sin(7*h+u*3)+.20*n);
      const mist=Math.exp(-Math.pow(rise/.14,2))+.5*Math.exp(-Math.pow((rise+.20+.04*Math.cos(10*h+2*u))/.11,2));
      let density, tint;
      if (idx===0) {
        const trailing=Math.exp(-Math.pow((field[0][k]-(.15+.67*u)-.11*n)/.29,2));
        density=.68*seam+.18*diffuse+.17*trailing; tint=0;
      } else {
        density=(idx===1?.44:.32)*mist+(.54+.14*n)*seam+.12*diffuse;
        tint=.36+.46*n+.16*Math.cos(8*v+5*h);
      }
      const i=4*k;
      wash.data[i]=246-26*tint; wash.data[i+1]=244-11*tint; wash.data[i+2]=238-2*tint;
      wash.data[i+3]=255*strength*Math.min(.90,density*(.93+.16*n));
    }
    vd.putImageData(wash,0,0); dc.drawImage(veil,0,0,W,H);
    dc.save();
    if(idx===0) {
      const delta=(t-c.mid)/(c.tail-c.lead);
      for(const k of petals) {
        const angle=k.phase+3.4*delta;
        dc.globalAlpha=strength*(k.soft?.78:.84);
        air.petal(dc,(k.x-k.speed*delta)*W,(k.y-.24*delta+.024*Math.sin(angle))*H,
          k.size*W/1920,angle,.70+.27*Math.cos(angle),k.color,k.soft);
      }
    } else if(idx===1) {
      dc.translate(.24*W,(.82-.13*u)*H); dc.scale(W*.60,H*.43);
      const light=dc.createRadialGradient(0,0,0,0,0,1);
      light.addColorStop(0,'rgba(252,248,236,0.22)'); light.addColorStop(1,'rgba(252,248,236,0)');
      dc.globalAlpha=strength; dc.fillStyle=light; dc.fillRect(-1,-1,2,2);
    } else {
      rain.clearRect(0,0,W,H);
      for(const k of threads) {
        const y=((k.y+elapsed*k.speed)%1)*1.1-.05;
        const x=((k.x-.121*elapsed*k.speed+1)%1)*1.08-.04;
        rain.strokeStyle='rgba(184,202,212,'+k.alpha+')'; rain.lineWidth=.92*W/1920;
        rain.beginPath(); rain.moveTo(x*W,y*H); rain.lineTo((x-.12*k.len)*W,(y+k.len)*H); rain.stroke();
      }
      air.protectRain(rain,smooth((t-c.from)/(c.mid-c.from)));
      dc.globalAlpha=strength; dc.drawImage(drizzle,0,0);
    }
    dc.restore();
  }
  function draw(dc,a,b,idx,t) {
    const c=cuts[idx], p=(t-c.from)/(c.to-c.from);
    const front=-.15+1.30*p;
    for(let k=0;k<field[idx].length;k++) mask.data[4*k+3]=255*smooth((front-field[idx][k]+.095)/.19);
    md.putImageData(mask,0,0); inc.clearRect(0,0,W,H); inc.drawImage(b,0,0);
    inc.save(); inc.globalCompositeOperation='destination-in'; inc.drawImage(matte,0,0,W,H); inc.restore();
    mix.drawImage(a,0,0); mix.drawImage(incoming,0,0);
    dc.drawImage(blend,0,0);
    if(idx===0) {
      dc.save(); dc.filter='blur('+(2.4*Math.sin(Math.PI*p)**2*W/1920)+'px)';
      dc.drawImage(blend,0,0); dc.restore();
    }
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
    {start:59.07,end:62.22,vertical:true,x:.13,y:.18,offset:36*S,drift:-7,seal:'轻抚',stampAt:61.82,segments:[
      {text:'那一别',col:0,at:59.12,step:.14,size:1.06,color:'#1f2d36'},
      {text:'你眉轻抚',col:1,ats:[60.41,61.10,61.36,61.62],size:.98,color:'#c9463d'}
    ]},
    {start:62.55,end:64.92,drift:8,segments:[
      {text:'我不入蛊',x:.21,y:.25,at:62.56,step:.14,size:1.06,rot:-.03,color:'#1f2d36'},
      {text:'谁入蛊',x:.29,y:.39,at:63.95,step:.15,size:.96,rot:-.01,color:'#c9463d'}
    ]},
    {start:65.18,end:67.32,drift:8,segments:[
      {text:'爱尽千帆',x:.30,y:.25,at:65.20,step:.15,size:1.16,rot:-.03,color:'#1f2d36'},
      {text:'归来',x:.56,y:.38,at:66.75,step:.16,size:.98,rot:-.01,color:'#3a646c'}
    ]},
    {start:67.55,end:71.22,vertical:true,x:.15,y:.20,offset:.06*H,drift:-7,seal:'相护',stampAt:69.35,segments:[
      {text:'余生',col:0,at:67.55,step:.18,size:1.04,color:'#3a646c'},
      {text:'以命相护',col:1,at:68.15,step:.18,size:1.16,color:'#1f2d36'}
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
    b.fillStyle='#ba433b'; b.fill(body); b.save(); b.clip(body);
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
      const col=seg.col||0;
      const x=group.vertical?group.x*W+106*S*col:seg.x*W;
      const y=group.vertical?group.y*H+group.offset*col:seg.y*H;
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
        group.stampY=line.y+g.y+g.bottom-pad+22*S+sealHeight*.5;
      } else {
        const edge=g.x+g.right-pad;
        group.stampX=line.x+edge*Math.cos(line.rot)+20*S+sealWidth*.5;
        group.stampY=line.y+edge*Math.sin(line.rot)+4*S;
      }
    }
  }
  return function draw(dc,t) {
    for(const group of groups) {
      if(t<group.start||t>=group.end) continue;
      const fade=Math.min(ease(group.start,group.start+.14,t),1-ease(group.end-.22,group.end,t));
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
        dc.globalAlpha*=fade*(.60+.36*landed); dc.shadowColor='rgba(177,54,44,.40)';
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
  const fonts = await document.fonts.load('80px ZhiMangXing', '那一别你眉轻抚相护');
  if (fonts.length !== 1 || fonts[0].status !== 'loaded') throw new Error('ZhiMangXing did not load');
  const air = createChorusAir(W, H);
  const wipes = createChorusWipes(W, H, air, cuts);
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
    const sourceFrame = i + shot.sourceOffset;
    if (sourceFrame < shot.sourceFirst || sourceFrame >= shot.sourceUntil) throw new Error('Source frame outside handles');
    const img = new Image();
    img.src = './' + shot.id + '/f_' + String(sourceFrame).padStart(3, '0') + '.png';
    await img.decode();
    const keys=shot.keys;
    const next=keys.findIndex((key,n)=>n>0 && t<=key[0]);
    const j=next<0?keys.length-1:next, a=keys[j-1], b=keys[j];
    const u=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0])));
    // Match forward velocity at the sails' opening key, then decelerate gradually.
    const endSlope=.020*.74/(2.38*.026);
    const ease=index===2 ? (j===1 ? 1-(1-u)**3-endSlope*u*u*(1-u) : u) : u*u*(3-2*u);
    const [zoom,panX,panY]=[1,2,3].map(k=>a[k]+(b[k]-a[k])*ease);
    ctx.save();
    ctx.translate(W * (.5 - panX), H * (.5 - panY));
    ctx.scale(zoom, zoom);
    // The nominal 1920×1080 picture is centered inside a mirrored 16px guard band.
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();
    air.draw(ctx, index, t, {zoom, panX:-panX, panY:-panY});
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
  const file = path.join(PROJECT, 'clips', 'v3', shot.file);
  const {streams: [v], frames} = probe(file, ['-select_streams', 'v:0',
    '-show_entries', 'stream=width,height,time_base,r_frame_rate:frame=best_effort_timestamp']);
  const [num, den] = v.time_base.split('/').map(Number);
  const step = den / (FPS * num);
  if (v.width !== 1280 || v.height !== 720 || v.r_frame_rate !== '24/1' ||
      !frames.length || frames.some((f, i) => f.best_effort_timestamp !== i * step)) {
    throw new Error('Input must be a native 720p/24 frame sequence starting at PTS 0: ' + shot.id);
  }
  // Sample the source frame visible at srcStart + t - shot.start. Both clips increment
  // their integer index on every output frame, including the entire wipe. No hold/fps filters.
  const sourceOffset = Math.floor((shot.srcStart - (shot.start - START)) * FPS + 1e-8);
  const first = Math.ceil((shot.keys[0][0] - START) * FPS - 1e-8);
  const until = Math.ceil((shot.keys.at(-1)[0] - START) * FPS - 1e-8);
  const sourceFirst = first + sourceOffset, sourceUntil = until + sourceOffset;
  if (sourceFirst < 0 || sourceUntil > frames.length) throw new Error('Missing real source frames for ' + shot.id);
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
  return {...shot, sourceOffset, sourceFirst, sourceUntil};
}

function buildStage(shots) {
  const fn = [createChorusAir, createChorusWipes, createChorusLettering, installRenderer];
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
    '-af', 'asetpts=N/SR/TB,atrim=start=59.00:end=71.40,asetpts=N/SR/TB,' +
      'afade=t=in:st=0:d=0.06,afade=t=out:st=12.34:d=0.06',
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
