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
const MOVIE = path.join(PROJECT, 'output', 'slice_v3_chorus4_v2_1080p.mp4');
const PREVIEWS = path.join(PROJECT, '.previews', 'slice_v3_chorus4_v2');
const W = 1920, H = 1080, FPS = 24, TICKS = 24000;
const START = 94.35, END = 111.60, DURATION = 17.250, FRAME_COUNT = 414;
const SHOTS = [
  {id:'s00_gaze',file:'v3/shot17_starnight_gaze_v3b.mp4',start:90.64,srcStart:1.50,speed:1,
    keys:[[94.35,1.013,0,-.0006],[95.15,1.016,0,-.001],[95.53,1.018,0,-.001]]},
  {id:'s01_parting_reach',file:'v3/shot18_starnight_parting_reach_v3c.mp4',start:95.15,srcStart:1.15,speed:1,
    keys:[[94.77,1.004,0,.002],[96.95,1.012,0,0],[99.13,1.020,0,-.002]]},
  {id:'s02_glance_leaf',file:'v3/shot19_starnight_glance_leaf_v3d.mp4',start:98.75,srcStart:0.75,speed:1,
    keys:[[98.37,1.004,-.002,.001],[101.10,1.011,0,0],[103.91,1.018,.002,-.001]]},
  {id:'s03_mountains',file:'v3/shot20_mountains_vast_v3b.mp4',start:103.48,srcStart:1.70,speed:1,
    keys:[[103.05,1.004,0,.002],[106,1.012,0,0],[108.85,1.020,0,-.002]]},
  {id:'s04_qianbaidu',start:108.37}
];
const CUTS = [
  {from:94.77,mid:95.15,to:95.53,lead:94.50,tail:95.85},
  {from:98.37,mid:98.75,to:99.13,lead:98.10,tail:99.45},
  {from:103.05,mid:103.48,to:103.91,lead:102.70,tail:104.35},
  {from:107.89,mid:108.37,to:108.85,lead:107.55,tail:109.25}
];
const CHECKS = [
  [.35,'f01_preroll_t0.35s.png'],[.80,'f02_cut0_t0.80s.png'],
  [2.80,'f03_shot18_t2.80s.png'],[4.40,'f04_cut1_t4.40s.png'],
  [5.45,'f05_shot19a_blink_t5.45s.png'],[8.25,'f06_shot19b_leaf_t8.25s.png'],
  [9.13,'f07_cut2_mist_t9.13s.png'],[11.45,'f08_shot20_t11.45s.png'],
  [14.02,'f09_cut3_drop_t14.02s.png'],[15.85,'f10_shot21a_qianbaidu_t15.85s.png']
];

function smooth01(x) {
  const u=Math.max(0,Math.min(1,x));
  return u*u*(3-2*u);
}

function createChorusAir(W, H) {
  const TAU = 2 * Math.PI, scale = W / 1280;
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
    const night=1-smooth01((t-103.28)/.40), warm=smooth01((t-108.15)/.45);
    const pulse=Math.pow(.5+.5*Math.cos(TAU*(t-.37)/.75),5);
    dc.save(); dc.globalAlpha=(1-night)*(.52+.48*warm); dc.drawImage(plate,0,0);
    dc.globalAlpha=.026*night; dc.globalCompositeOperation='soft-light'; dc.drawImage(paper,0,0);
    dc.globalCompositeOperation='source-over'; dc.globalAlpha=night; dc.drawImage(nightEdge,0,0);
    dc.fillStyle='#fbf8ec'; dc.globalAlpha=.010*pulse*(1-night); dc.fillRect(0,0,W,H);
    dc.fillStyle='#f6d497'; dc.globalAlpha=.009*pulse*night; dc.fillRect(0,0,W,H); dc.restore();
  }

  const air=surface(W,H), a=air.getContext('2d');
  const faceMask=surface(128,128), m=faceMask.getContext('2d');
  const fade=m.createRadialGradient(64,64,0,64,64,64);
  fade.addColorStop(0,'#000'); fade.addColorStop(.76,'#000'); fade.addColorStop(1,'transparent');
  m.fillStyle=fade; m.fillRect(0,0,128,128);
  const typeMask=surface(160,160), tm=typeMask.getContext('2d');
  const halo=tm.createRadialGradient(80,80,0,80,80,79);
  halo.addColorStop(0,'rgba(0,0,0,.94)');
  halo.addColorStop(.42,'rgba(0,0,0,.78)');
  halo.addColorStop(1,'transparent');
  tm.fillStyle=halo; tm.fillRect(0,0,160,160);
  function protect(ctx,shot,camera,t,weight=1) {
    const faces=[
      [[.415,.56,.13,.21],[.665,.56,.13,.21]],
      [[.23,.37,.10,.16],[.85,.38,.10,.16]],
      [[.39,.37,.13,.21]],
      [[.53,.68,.06,.07]], []
    ];
    const title=[[.51,.41,.16,.10],[.64,.46,.029,.075]];
    const type=[
      [[.31,.14,.081,.080],[.73,.14,.16,.080]],
      [[.50,.18,.18,.10]],
      t<101.74 ? [[.64,.20,.073,.070],[.76,.31,.14,.08]] : [[.84,.32,.055,.25]],
      t<106.68 ? [[.38,.16,.08,.07],[.70,.22,.15,.09]] : title, title
    ];
    ctx.save(); ctx.globalCompositeOperation='destination-out'; ctx.globalAlpha=weight;
    for(const [x,y,rx,ry] of faces[shot]) {
      const z=camera.zoom, cx=.5+(x-.5)*z-camera.panX, cy=.5+(y-.5)*z-camera.panY;
      ctx.drawImage(faceMask,(cx-rx*z)*W,(cy-ry*z)*H,2*rx*z*W,2*ry*z*H);
    }
    const intervals=[
      [[91.32,94.85,95.22]], [[95.15,98.35,98.72]],
      [[98.92,101.35,101.70],[101.78,103.10,103.45]],
      [[103.48,106.25,106.62],[106.68,111.15,111.55]], [[106.68,111.15,111.55]]
    ];
    for(const [start,fadeAt,end] of intervals[shot]) {
      if(t<=start || t>=end) continue;
      ctx.globalAlpha=weight*smooth01((t-start)/.22)*(1-smooth01((t-fadeAt)/(end-fadeAt)));
      for(const [x,y,rx,ry] of type[shot]) ctx.drawImage(typeMask,(x-rx)*W,(y-ry)*H,2*rx*W,2*ry*H);
    }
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
    if(shot>2) return;
    a.clearRect(0,0,W,H); a.save();
    for(const k of stars) {
      const x=k.x+.009*Math.sin(t*.39+k.phase), y=k.y-.015*Math.sin(t*.27+k.phase);
      dust(a,x*W,y*H,k.size*scale,.13+.07*Math.cos(t+k.phase));
    }
    if(shot===0 && t>=94.55) {
      const u=Math.min(1,(t-94.55)/.75);
      a.globalAlpha=.095*u*u*(3-2*u); a.drawImage(silk,(.18+.20*u)*W,(.81-.13*u)*H,.60*W,.16*H);
      for(let i=0;i<6;i++) dust(a,(.32+.083*i+.13*u)*W,(.87-.027*i-.13*u)*H,3*scale,.55);
    }
    a.restore(); protect(a,shot,camera,t); dc.drawImage(air,0,0);
  }
  return {draw,finish,petal,dust,protect,silk};
}

function cameraAt(shot,t) {
  if(!shot.keys) return {zoom:1,panX:0,panY:0};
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

// Seeded value noise is shared by the wet-edge mattes, mist and distant ridgelines.
function createNoise(seed) {
  const grid=Float32Array.from({length:4096},()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296-.5;
  });
  return (x,y)=>{
    const ix=Math.floor(x), iy=Math.floor(y), u=smooth01(x-ix), v=smooth01(y-iy);
    const at=(a,b)=>grid[((iy+b)&63)*64+((ix+a)&63)];
    return (1-v)*((1-u)*at(0,0)+u*at(1,0))+v*((1-u)*at(0,1)+u*at(1,1));
  };
}

function createPoem(W,H,air) {
  const noise=createNoise(0x61529);
  const sheet=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const ground=sheet(W,H), bg=ground.getContext('2d');
  bg.fillStyle='#f4f6f2'; bg.fillRect(0,0,W,H);
  const sky=bg.createLinearGradient(0,0,0,H*.46);
  sky.addColorStop(0,'#d9ecea'); sky.addColorStop(1,'rgba(217,236,234,0)');
  bg.fillStyle=sky; bg.fillRect(0,0,W,H*.46);

  // Each mountain wash pools on the ridge, then runs dry into the open river below.
  for(let layer=0;layer<4;layer++) {
    const ridge=sheet(W,H), g=ridge.getContext('2d');
    const top=(u)=>{
      const hill=.52+.48*Math.cos(5*u+layer*1.44);
      return H*(.785+.043*layer-.071*hill+
        .105*noise(6*u,5+layer)+.031*noise(18*u,13+layer)+.007*noise(72*u,layer));
    };
    const contour=new Path2D();
    contour.moveTo(-4,H);
    for(let x=-4;x<=W+4;x+=2) contour.lineTo(x,top(x/W));
    contour.lineTo(W+4,H); contour.closePath();
    const pigment=layer%2?'76,128,135':'140,199,198';
    const wet=g.createLinearGradient(0,H*(.67+.043*layer),0,H*(.86+.043*layer));
    wet.addColorStop(0,'rgba('+pigment+',.42)'); wet.addColorStop(.52,'rgba('+pigment+',.23)');
    wet.addColorStop(1,'rgba('+pigment+',0)');
    g.fillStyle=wet; g.filter='blur(3px)'; g.fill(contour); g.filter='none';
    g.save(); g.clip(contour);
    for(let j=0;j<140;j++) {
      const u=(j+.5+.48*Math.sin(23.13*j+layer))/140, x=u*W, y=top(u);
      const slope=top(u+.009)-y, bend=34*noise(j*.32,layer);
      if(noise(j*.16,layer+3)<-.15) continue;
      g.strokeStyle='rgba('+pigment+',.038)'; g.lineWidth=1+j%5;
      g.beginPath(); g.moveTo(x,y);
      g.quadraticCurveTo(x+bend+slope*.5,y+9,x+bend+slope,y+12+34*(.5+noise(j,5))); g.stroke();
    }
    g.restore(); bg.drawImage(ridge,0,0);
  }
  const cloud=sheet(540,150), cg=cloud.getContext('2d'), ink=cg.createImageData(540,150);
  for(let y=0;y<150;y++) for(let x=0;x<540;x++) {
    const u=x/539,v=y/149,k=4*(540*y+x),n=noise(6*u,4*v)+.42*noise(18*u,9*v);
    const d=(v-.51-.14*noise(8*u,7)-.06*Math.sin(9*u))/.19;
    ink.data[k]=226; ink.data[k+1]=238; ink.data[k+2]=233;
    ink.data[k+3]=210*Math.sin(Math.PI*u)**2*Math.sin(Math.PI*v)**2*Math.exp(-d*d)*(.75+.44*n);
  }
  cg.putImageData(ink,0,0);
  function butterfly(g,x,y,r,t,phase) {
    g.save(); g.translate(x,y); g.rotate(-.27+.17*Math.sin(t+phase));
    air.dust(g,0,0,1.8*r,.34);
    const beat=.28+.72*(.5+.5*Math.sin(t*9+phase));
    for(const side of [-1,1]) {
      g.save(); g.scale(side*r*(beat+(side+1)*.055),r);
      const gold=g.createLinearGradient(0,.23,.86,-.86);
      gold.addColorStop(0,'#956a40'); gold.addColorStop(.46,'#edc784'); gold.addColorStop(1,'#fff2c1');
      g.fillStyle=gold; g.strokeStyle='rgba(151,108,61,.60)'; g.lineWidth=.045;
      g.beginPath(); g.moveTo(.03,.07);
      g.bezierCurveTo(.16,-.38,.66,-.95,1,-.88); g.bezierCurveTo(1.03,-.54,.77,-.14,.50,.04);
      g.bezierCurveTo(.78,.03,.76,.42,.53,.53); g.bezierCurveTo(.29,.72,.07,.33,.03,.07);
      g.fill(); g.stroke(); g.beginPath(); g.moveTo(.07,.08); g.quadraticCurveTo(.47,-.22,.81,-.69);
      g.moveTo(.09,.14); g.lineTo(.53,.41); g.stroke(); g.restore();
    }
    g.strokeStyle='#967443'; g.lineWidth=r*.10; g.lineCap='round';
    g.beginPath(); g.moveTo(0,.34*r); g.quadraticCurveTo(.05*r,0,0,-.27*r); g.stroke();
    g.lineWidth=r*.035; g.beginPath(); g.moveTo(0,-.25*r); g.lineTo(-.16*r,-.46*r);
    g.moveTo(0,-.25*r); g.lineTo(.13*r,-.48*r); g.stroke(); g.restore();
  }
  return (g,t)=>{
    g.drawImage(ground,0,0);
    const age=t-107.89;
    for(let j=0;j<4;j++) {
      g.globalAlpha=.36+.09*(j%2);
      g.drawImage(cloud,(-.22+.19*j+.018*Math.sin(age*.32+j))*W,
        (.66+.067*j+.007*Math.cos(age*.42+j))*H,(.99-.10*(j%2))*W,.18*H);
    }
    g.globalAlpha=1;
    const q=Math.max(0,Math.min(1,(t-108.37)/3.23));
    // Integral of a squared deceleration gives zero terminal velocity.
    const travel=t<108.37 ? age : .48+3.23*(1-(1-q)**3)/3;
    for(let j=0;j<14;j++) {
      const u=.025+((j*5)%14)*.052+.103*travel;
      const v=(j%4===0?.24+.041*(j%3):.69+.035*(j%7))+.038*Math.sin(travel*(1+.04*j)+j*2);
      g.globalAlpha=.56+.09*(j%4);
      air.petal(g,u*W,v*H,1.35*(12+3*(j%5))*W/1920,j+travel*.84,.65+.26*Math.sin(j+travel),
        ['#e8b5af','#e9beb8','#dba1a4'][j%3]);
    }
    g.globalAlpha=1;
    for(const [x,y,r,p] of [[.77,.35,13,.8],[.82,.30,9,2.4],[.87,.49,11,4.6],[.79,.58,8,1.6]]) {
      butterfly(g,(x+.015*Math.cos(age*.72+p))*W,(y+.022*Math.sin(age*.84+p))*H,r*W/1920,age,p);
    }
  };
}

function createChorusWipes(W,H,air,cuts,shots) {
  function sheet(w,h) {const c=document.createElement('canvas'); c.width=w; c.height=h; return c;}
  const smooth=x=>{const u=Math.max(0,Math.min(1,x)); return u*u*(3-2*u);};
  let state=0x783fab;
  const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const noise=createNoise(0x783fab);
  const mw=Math.ceil(W/3),mh=Math.ceil(H/3),count=mw*mh;
  const matte=sheet(mw,mh),md=matte.getContext('2d'),mask=md.createImageData(mw,mh);
  const veil=sheet(mw,mh),vd=veil.getContext('2d'),wash=vd.createImageData(mw,mh);
  const fields=Array.from({length:4},()=>new Float32Array(count)), curls=new Float32Array(count);
  for(let y=0,k=0;y<mh;y++) for(let x=0;x<mw;x++,k++) {
    const u=x/(mw-1),v=y/(mh-1);
    const n=noise(4*u,5*v)+.45*noise(11*u,13*v)+.15*noise(30*u,39*v);
    curls[k]=.54+.62*n;
    fields[0][k]=.20*(u-.46)-.13*(v-.50)+.21*n;
    fields[1][k]=.17*(u-.52)-.18*(v-.50)+.25*n;
    fields[2][k]=.09+.48*(1-v)+.27*u+.12*Math.sin(7*u+2*v)+.27*n;
    fields[3][k]=Math.hypot((u-.53)*1.25,(v-.59)*.84)+.11*n+.030*Math.sin(16*u+7*v);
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
  const petals=Array.from({length:17},(_,i)=>({
    x:(i+.3*rand())/17,y:.24+.67*rand(),phase:rand()*6.28,
    size:(i%2?19:9)+12*rand(),color:colors[i%colors.length]
  }));
  const gold=Array.from({length:12},()=>({x:rand(),y:rand(),size:2+rand()*6,phase:rand()*6.28}));
  function draw(dc,a,b,idx,t) {
    const c=cuts[idx],p=(t-c.from)/(c.to-c.from);
    const lip=-.24+1.55*smooth(p), envelope=Math.sin(Math.PI*p)**.85;
    const pigment=idx===2?[132,159,161]:[225,237,231];
    for(let k=0;k<count;k++) {
      const f=fields[idx][k], j=4*k;
      if(idx<2) {
        mask.data[j+3]=255*smooth(p+4*p*(1-p)*f);
        continue;
      }
      const d=f-lip, wet=curls[k], width=idx===2?.32:.48;
      mask.data[j+3]=255*(1-smooth(.5+d/width));
      const pool=Math.exp(-((d-.025)**2)/.019);
      const lace=Math.exp(-((d-.064-wet*.033)**2)/.0011);
      wash.data[j]=pigment[0]+wet*14+lace*7; wash.data[j+1]=pigment[1]+wet*12+lace*7;
      wash.data[j+2]=pigment[2]+wet*11+lace*7;
      wash.data[j+3]=255*envelope*(.36*pool+.13*lace);
    }
    md.putImageData(mask,0,0); fd.clearRect(0,0,W,H); fd.drawImage(b,0,0);
    fd.save(); fd.globalCompositeOperation='destination-in'; fd.drawImage(matte,0,0,W,H); fd.restore();
    dc.drawImage(a,0,0); dc.drawImage(front,0,0);
    if(idx>=2) {
      vd.putImageData(wash,0,0); od.clearRect(0,0,W,H); od.drawImage(veil,0,0,W,H);
      protectOverlay(idx,t); dc.drawImage(overlay,0,0);
    }
  }
  function protectOverlay(idx,t) {
    const c=cuts[idx], incoming=smooth((t-c.from)/(c.to-c.from));
    air.protect(od,idx,cameraAt(shots[idx],t),t,1-smooth((incoming-.62)/.38));
    air.protect(od,idx+1,cameraAt(shots[idx+1],t),t,smooth(incoming/.30));
  }
  function bridge(dc,idx,t) {
    const c=cuts[idx],p=(t-c.lead)/(c.tail-c.lead);
    const strength=smooth((t-c.lead)/(c.mid-c.lead))*(1-smooth((t-c.mid)/(c.tail-c.mid)));
    od.clearRect(0,0,W,H); od.save();
    if(idx===0) {
      od.globalAlpha=.28*strength;
      od.drawImage(air.silk,(-.18+.68*p)*W,(.75-.51*p)*H,.86*W,.21*H);
      od.globalAlpha=1;
      for(const k of gold) air.dust(od,(.03+.65*k.x+.31*p)*W,
        (.76-.28*k.x-.34*p+.09*k.y)*H,(3+k.size)*W/1920,strength*.57);
    } else if(idx<=2) {
      od.globalAlpha=(idx===1?.30:.36)*strength;
      od.drawImage(vapor,(-.22+.28*p)*W,(.65-.24*p)*H,1.20*W,.37*H);
      od.globalAlpha=.18*strength;
      od.drawImage(vapor,(-.11+.23*p)*W,(.48-.20*p)*H,.98*W,.31*H);
      for(const [i,k] of petals.entries()) {
        if(idx===1 && i%3) continue;
        const depth=i%2;
        od.globalAlpha=strength*(depth?.60:.39);
        air.petal(od,(.84*k.x+.20*p)*W,(k.y-(depth?.21:.12)*p)*H,
          k.size*W/1920,k.phase+p*2,.65+.23*Math.sin(k.phase+p),k.color,!depth);
      }
    } else {
      // River light gathers before the downbeat and disperses into the paper stock.
      od.translate(.53*W,.59*H); od.scale(W,H);
      const radius=.05+.79*smooth((t-c.from)/(c.to-c.from));
      const light=od.createRadialGradient(0,0,0,0,0,radius);
      light.addColorStop(0,'rgba(239,244,233,.36)'); light.addColorStop(.54,'rgba(223,237,229,.21)');
      light.addColorStop(1,'rgba(223,237,229,0)');
      od.globalAlpha=strength; od.fillStyle=light; od.fillRect(-1,-1,2,2);
    }
    od.restore();
    protectOverlay(idx,t);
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
    {start:91.32,fadeAt:94.85,end:95.22,drift:-4,seal:'凝眸',stampAt:93.45,segments:[
      {text:'回首',x:.31,y:.14,at:91.39,step:.30,size:.80,rot:-.025,color:'#f0ca7d'},
      {text:'凝眸相顾',x:.70,y:.13,at:92.20,step:.30,size:.86,rot:.015,color:'#f4efe2'}
    ]},
    {start:95.15,fadeAt:98.35,end:98.72,drift:-4,segments:[
      {text:'那一别',x:.43,y:.13,at:95.15,step:.34,size:.78,rot:-.025,color:'#f4efe2'},
      {text:'你眉轻抚',x:.57,y:.22,at:96.42,step:.34,size:.80,rot:.015,color:'#f0ca7d'}
    ]},
    {start:98.92,fadeAt:101.35,end:101.70,drift:-5,segments:[
      {text:'一眼',x:.65,y:.20,at:98.98,step:.28,size:.84,rot:-.03,color:'#f0ca7d'},
      {text:'相知相熟',x:.77,y:.31,at:99.66,step:.30,size:.96,rot:.015,color:'#f4efe2'}
    ]},
    {start:101.78,fadeAt:103.10,end:103.45,vertical:true,drift:4,segments:[
      {text:'宛若一叶障目',x:.82,y:.15,at:101.78,step:.20,size:.78,color:'#f0ca7d'}
    ]},
    {start:103.48,fadeAt:106.25,end:106.62,drift:-4,shadow:'rgba(18,34,58,0.42)',segments:[
      {text:'为你',x:.38,y:.16,at:103.54,step:.28,size:.82,rot:-.03,color:'#f0ca7d'},
      {text:'山重水复',x:.70,y:.22,at:104.11,step:.34,size:1.02,rot:.015,color:'#f5f1e6'}
    ]},
    {start:106.68,fadeAt:111.15,end:111.55,drift:-4,seal:'千百度',stampAt:108.75,inkChange:true,segments:[
      {text:'千百度',x:.50,y:.41,ats:[106.77,107.97,108.48],size:1.42,rot:-.018,color:'#f5f1e6'}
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
    const long=text==='千百度';
    const c=canvas(long?43*S:sealWidth,long?85*S:sealHeight), b=c.getContext('2d');
    b.scale(c.width/46,c.height/49);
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
    b.fillStyle='#fbf6e8';
    if(long) {
      b.scale(1,46/79); style(b,23);
      [...text].forEach((ch,i)=>b.fillText(ch,23,16+i*25));
      return c;
    }
    style(b,22);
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
      for(const g of line.glyphs) {
        g.wash=wetPlate(g,line);
        if(group.inkChange) g.darkWash=wetPlate(g,{...line,color:'#1f2d36'});
      }
    }
    if(group.seal) {
      group.stamp=stamp(group.seal);
      const line=group.lines.at(-1),g=line.glyphs.at(-1);
      if(group.vertical) {
        group.stampX=line.x;
        group.stampY=line.y+g.y+g.bottom-pad+12*S+sealHeight*.5;
      } else {
        const edge=g.x+g.right-pad;
        group.stampX=line.x+edge*Math.cos(line.rot)+20*S+group.stamp.width*.5;
        group.stampY=line.y+edge*Math.sin(line.rot)+(group.inkChange?42:25)*S;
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
        const ink=group.inkChange?ease(107.89,108.60,t):0;
        dc.fillStyle=group.inkChange?'rgb('+[245,241,230].map((v,i)=>Math.round(v+([31,45,54][i]-v)*ink)).join(',')+')':line.color;
        dc.shadowColor=group.shadow||'rgba(8,18,38,'+(.45*(1-ink))+')'; dc.shadowBlur=3.5*S;
        if(group.shadow) dc.shadowOffsetY=1.4*S;
        for(const g of line.glyphs) {
          if(t<=g.onset) continue;
          const settled=ease(g.onset,g.onset+.28,t);
          const wet=1-ease(g.onset+.055,g.onset+.25,t);
          const y=g.y+(1-settled)*group.drop;
          if(wet>0) {
            const bloom=ease(g.onset,g.onset+.14,t);
            const spread=.985+.040*bloom;
            dc.globalAlpha=inherited*fade*wet*bloom*.39*(1-ink);
            dc.drawImage(g.wash,g.x+g.left*spread,y+g.top*spread,
                         g.wash.width*spread,g.wash.height*spread);
            if(ink>0) {
              dc.globalAlpha=inherited*fade*wet*bloom*.61*ink;
              dc.drawImage(g.darkWash,g.x+g.left*spread,y+g.top*spread,g.wash.width*spread,g.wash.height*spread);
            }
          }
          if(ink>0) {
            dc.globalAlpha=inherited*fade*settled*.13*ink;
            dc.drawImage(g.darkWash,g.x+g.left,y+g.top);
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
        dc.drawImage(group.stamp,-group.stamp.width*.5,-group.stamp.height*.5); dc.restore();
      }
      dc.restore();
    }
  };
}

// Finish the foreground pass by moving only the near pines beyond the edges.
// The clean background comes from the shot's own mountain painting.
async function createPinePass(W,H) {
  const painting=new Image();
  painting.src='/assets/a29_mountains_vast.png';
  await painting.decode();
  const sheet=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const clean=sheet(W,H), cg=clean.getContext('2d');
  const w=480,h=270, detector=sheet(w,h), dg=detector.getContext('2d',{willReadFrequently:true});
  const matte=dg.createImageData(w,h);
  const branches=sheet(W,H), fg=branches.getContext('2d');
  const margins=sheet(W,H), mg=margins.getContext('2d');
  const feather=mg.createLinearGradient(0,0,W,0);
  for(const [x,a] of [[0,1],[.34,1],[.46,0],[.66,0],[.78,1],[1,1]]) {
    feather.addColorStop(x,'rgba(0,0,0,'+a+')');
  }
  mg.fillStyle=feather; mg.fillRect(0,0,W,H);
  return (ctx,t,camera)=>{
    if(t<=106.05) return;
    const move=smooth01((t-106.05)/(107.89-106.05));
    const sourceTime=1.70+t-103.48;
    const zoom=camera.zoom*(1.033+.008*(sourceTime-4.25));
    const dx=(.002-camera.panX)*W, dy=(-.021-.005*(sourceTime-4.25)-camera.panY)*H;
    cg.clearRect(0,0,W,H);
    cg.drawImage(painting,(1-zoom)*W/2+dx,(1-zoom)*H/2+dy,W*zoom,H*zoom);
    if(move<1) {
      // The nearer needles are darker than the corresponding clean mountain or sky.
      // Suppress low-contrast differences in the moving river and distant ridges.
      dg.drawImage(clean,0,0,w,h);
      const ref=dg.getImageData(0,0,w,h).data;
      dg.drawImage(ctx.canvas,0,0,w,h);
      const live=dg.getImageData(0,0,w,h).data;
      for(let y=0,k=0;y<h;y++) for(let x=0;x<w;x++,k+=4) {
        const u=x/w, side=Math.max(1-smooth01((u-.32)/.13),smooth01((u-.67)/.13));
        const diff=.25*(ref[k]-live[k])+.60*(ref[k+1]-live[k+1])+.15*(ref[k+2]-live[k+2]);
        matte.data[k+3]=255*side*smooth01((diff-14)/38);
      }
      dg.putImageData(matte,0,0);
      fg.clearRect(0,0,W,H); fg.drawImage(ctx.canvas,0,0);
      fg.globalCompositeOperation='destination-in'; fg.drawImage(detector,0,0,W,H);
      fg.globalCompositeOperation='source-over';
    }
    cg.globalCompositeOperation='destination-in'; cg.drawImage(margins,0,0);
    cg.globalCompositeOperation='source-over';
    ctx.save();
    const reveal=smooth01((t-106.05)/.57);
    ctx.globalAlpha=reveal; ctx.drawImage(clean,0,0);
    if(move<1) {
      const shift=move*.47*W;
      ctx.drawImage(branches,0,0,W/2,H,-shift,0,W/2,H);
      ctx.drawImage(branches,W/2,0,W/2,H,W/2+shift,0,W/2,H);
    }
    ctx.restore();
  };
}

async function installRenderer({W, H, FPS, START, shots, cuts}) {
  const canvas = document.querySelector('canvas');
  const dc = canvas.getContext('2d', {alpha: false, colorSpace: 'srgb'});
  const fonts = await document.fonts.load('80px ZhiMangXing', '回首凝眸相顾那一别你眉轻抚一眼相知相熟宛若一叶障目为你山重水复千百度');
  if (fonts.length !== 1 || fonts[0].status !== 'loaded') throw new Error('ZhiMangXing did not load');
  const air = createChorusAir(W, H);
  const poem = createPoem(W,H,air);
  const finishPines = await createPinePass(W,H);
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
    if(!shot.file) { poem(ctx,t); return c; }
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
    if(shot.id==='s03_mountains') finishPines(ctx,t,{zoom,panX,panY});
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
  // Grade only the coral-red hue band in the two replacement clips.
  const coral = shot.id === 's01_parting_reach' || shot.id === 's02_glance_leaf'
    ? 'huesaturation=colors=r:saturation=0.10:intensity=-0.02,' : '';
  runFFmpeg(['-i', file, '-map', '0:v:0', '-an', '-vf',
    'trim=start_frame=' + sourceFirst + ':end_frame=' + sourceUntil + ',' +
    scale + ',format=gbrp,' + coral + 'pad=iw+32:ih+32:16:16,fillborders=16:16:16:16:mirror,format=rgb24',
    '-fps_mode', 'passthrough', '-start_number', String(sourceFirst), '-c:v', 'png', '-compression_level', '2',
    path.join(dir, 'f_%03d.png')]);
  if (fs.readdirSync(dir).length !== sourceUntil - sourceFirst) throw new Error('Native extraction incomplete: ' + shot.id);
  return {...shot, first, frameMap, sourceFirst, sourceUntil};
}

function buildStage(shots) {
  const fn = [smooth01, createNoise, createPoem, createPinePass, cameraAt, createChorusAir, createChorusWipes, createChorusLettering, installRenderer];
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
// Perform the inverse conversion for the ten stills, so their colours match the canvas.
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
    'stream=codec_type,codec_name,width,height,pix_fmt,color_space,color_transfer,color_primaries,color_range,' +
    'r_frame_rate,avg_frame_rate,time_base,start_time,duration,nb_read_frames,sample_rate,channels,channel_layout,bit_rate:' +
    'format=duration']);
  const [v,a] = streams;
  const {packets} = probe(file, ['-select_streams', 'v:0', '-show_entries', 'packet=pts,duration']);
  const step = TICKS / FPS;
  if (streams.length !== 2 || v.width !== W || v.height !== H || v.codec_name !== 'h264' || v.pix_fmt !== 'yuv420p' ||
      [v.color_space,v.color_transfer,v.color_primaries].some(c => c !== 'bt709') || v.r_frame_rate !== '24/1' ||
      v.avg_frame_rate !== '24/1' || v.color_range !== 'tv' || v.time_base !== '1/24000' || +v.nb_read_frames !== FRAME_COUNT || packets.length !== FRAME_COUNT ||
      packets.some((p,i) => p.pts !== i * step || p.duration !== step) ||
      a.codec_name !== 'aac' || +a.sample_rate !== 48000 || a.channels !== 2 ||
      +v.start_time !== 0 || +a.start_time !== 0 || [a,v,format].some(s => +s.duration !== DURATION)) {
    throw new Error('Output cadence or stream verification failed: ' + JSON.stringify({streams, format, last: packets.at(-1)}));
  }
  return {streams, format, checkedPackets:packets.length, firstPTS:packets[0].pts, lastPTS:packets.at(-1).pts, step};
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
    const shots = SHOTS.map(shot => shot.file ? prepareShot(shot, scratch) : shot);
    fs.writeFileSync(path.join(scratch, 'stage.html'), buildStage(shots));
    console.log('Verified native source PTS and extracted all four video handles.');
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
