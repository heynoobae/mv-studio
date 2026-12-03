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
const MOVIE = path.join(PROJECT, 'output', 'slice_v3_chorus1_v2_1080p.mp4');
const PREVIEWS = path.join(PROJECT, '.previews', 'slice_v3_chorus1_v2');
const W = 1920, H = 1080, FPS = 24, TICKS = 24000;
const START = 59.00, END = 71.40, DURATION = 12.40, FRAME_COUNT = Math.ceil(DURATION * FPS);
const SHOTS = [
  {id: 's01_brow', file: 'shot09_brow_caress_vertical.mp4', start: START, end: 62.52, srcStart: 4.00,
    zoom: [1.000, 1.032], panX: [0, -.004], panY: [0, -.003]},
  {id: 's02_ferry', file: 'shot10_ancient_ferry_v2.mp4', start: 62.52, end: 65.18, srcStart: .50,
    zoom: [1.036, 1.004], panX: [.004, -.004], panY: [.002, -.002]},
  {id: 's03_sails', file: 'shot11_ancient_sails_v2.mp4', start: 65.18, end: END, srcStart: 1.00,
    zoom: [1.002, 1.040], panX: [-.003, .004], panY: [.004, -.003]},
];
const CUTS = [{from: 62.26, to: 62.78}, {from: 64.94, to: 65.42}];
const CHECKS = [
  [2.40, 'f01_shot09_t2.40s.png'], [3.52, 'f02_cut1_t3.52s.png'],
  [4.80, 'f03_shot10_t4.80s.png'], [6.18, 'f04_cut2_t6.18s.png'],
  [6.60, 'f05_shot11_t6.60s.png'], [10.40, 'f06_shot11_t10.40s.png'],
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
  plateDC.globalAlpha=.039;
  plateDC.drawImage(paper,0,0);
  plateDC.globalAlpha=.009; plateDC.fillStyle='#ede9dd'; plateDC.fillRect(0,0,W,H);
  plateDC.globalAlpha=1; plateDC.save();
  plateDC.scale(W,H);
  const vignette=plateDC.createRadialGradient(.5,.49,.27,.5,.49,.711);
  vignette.addColorStop(0,'rgba(58,68,67,0)');
  vignette.addColorStop(.55,'rgba(58,68,67,.014)');
  vignette.addColorStop(1,'rgba(58,68,67,.060)');
  plateDC.fillStyle=vignette; plateDC.fillRect(0,0,1,1); plateDC.restore();
  function finish(dc) {
    dc.save(); dc.globalCompositeOperation='source-over'; dc.drawImage(plate,0,0); dc.restore();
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
    [[.240,.220,.170,.085],[.410,.330,.165,.085],[.580,.440,.170,.088]]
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
  const mist=surface(256,100), vapor=mist.getContext('2d'), mistPx=vapor.createImageData(256,100);
  for(let y=0;y<100;y++) for(let x=0;x<256;x++) {
    const k=(y*256+x)*4, u=x/127.5-1, v=y/49.5-1;
    const dissolve=Math.pow(Math.max(0,1-u*u),2)*Math.pow(Math.max(0,1-v*v),2);
    const meander=.15*Math.sin(5*u-.5)+.07*Math.sin(11*u+.3);
    const alpha=dissolve*Math.exp(-Math.pow((v-meander)*2.7,2))*(.8+.17*Math.sin(6*u-2*v));
    mistPx.data[k]=218; mistPx.data[k+1]=232; mistPx.data[k+2]=230; mistPx.data[k+3]=255*alpha;
  }
  vapor.putImageData(mistPx,0,0);
  const glint=surface(160,40), g=glint.getContext('2d');
  g.scale(4,1);
  const glimmer=g.createRadialGradient(20,20,0,20,20,20);
  glimmer.addColorStop(0,'#f8f6df'); glimmer.addColorStop(.24,'rgba(247,247,230,.68)');
  glimmer.addColorStop(.62,'rgba(240,246,236,.19)'); glimmer.addColorStop(1,'rgba(240,246,236,0)');
  g.fillStyle=glimmer; g.fillRect(0,0,40,40);
  const ripples=Array.from({length:9},()=>({x:.12+.80*seed(), y:.76+.21*seed(), phase:TAU*seed(), radius:seed()}));
  function riverAir(t,pulse) {
    a.save();
    const breathe=.5+.5*Math.cos(t*.54);
    a.globalAlpha=(.065+.017*breathe)*(1+.035*pulse);
    a.drawImage(mist,(-.15+.04*Math.sin(t*.27))*W,.57*H,.96*W,.22*H);
    a.globalAlpha=.056+.018*(1-breathe);
    a.drawImage(mist,(.36+.05*Math.cos(t*.34))*W,.61*H,.81*W,.22*H);
    // Soft reflected daylight across the open sky shares the same breath as the water.
    a.globalAlpha=(.018+.009*breathe)*(1+.035*pulse);
    a.drawImage(mist,(.20+.025*Math.sin(t*.29))*W,-.12*H,1.0*W,.78*H);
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
    const local=absoluteSongT-[59.00,62.52,65.18][shotIndex];
    const pulse=Math.pow(.5+.5*Math.cos(TAU*(absoluteSongT-.37)/.75),6);
    a.clearRect(0,0,W,H); a.save();
    if(shotIndex===2) riverAir(local,pulse);
    else memoryAir(shotIndex,local,pulse);
    guard(shotIndex,local,camera);
    a.restore();
    dc.save(); dc.globalCompositeOperation=shotIndex===2?'screen':'source-over'; dc.drawImage(air,0,0); dc.restore();
  }
  return {draw,finish,petal};
}

// A narrow capillary front selects the live camera plate at each pixel. The translucent
// paper vapour is a separate layer, so the two subjects share only the narrow wet edge.
function createChorusWipes(W, H, petal) {
  function sheet(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function smooth(x) {
    const u = Math.max(0, Math.min(1, x));
    return u * u * (3 - 2 * u);
  }

  const mw = Math.max(2, Math.ceil(W / 3)), mh = Math.max(2, Math.ceil(H / 3));
  const matte = sheet(mw, mh), matteDC = matte.getContext('2d');
  const veil = sheet(mw, mh), veilDC = veil.getContext('2d');
  const frontPaper = sheet(W,H), frontDC = frontPaper.getContext('2d');
  const mask = matteDC.createImageData(mw, mh), wash = veilDC.createImageData(mw, mh);
  const count = mw * mh, windFront = new Float32Array(count), estuaryFront = new Float32Array(count);
  const wetness = new Float32Array(count), eddy = new Float32Array(count), middle = new Float32Array(count);
  let state = 0x294dab67;
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const grain = Float32Array.from({length: 4096}, () => random() - .5);
  function noise(x,y) {
    const ax = Math.floor(x), ay = Math.floor(y), u = smooth(x - ax), v = smooth(y - ay);
    const i = ax & 63, j = (ax+1) & 63, a = (ay & 63)*64, b = ((ay+1) & 63)*64;
    return (1-v)*((1-u)*grain[a+i]+u*grain[a+j]) + v*((1-u)*grain[b+i]+u*grain[b+j]);
  }
  for (let y=0, k=0; y<mh; y++) for (let x=0; x<mw; x++, k++) {
    const u=x/(mw-1), v=y/(mh-1);
    const broad=noise(7*u+11,5*v+23), bloom=noise(18*u+7,13*v), fine=noise(67*u,48*v+9);
    const warp=.086*broad + .025*bloom + .006*fine;
    windFront[k] = .5 + .87*(.5-u) + .047*Math.sin(6.1*v+.52) + .039*(.5-v) + warp;
    const river = .60 + .05*Math.sin(6.5*u+.6) + .025*Math.sin(13*u) + .038*broad;
    const streamDistance = Math.abs(v-river);
    const offset=Math.abs(u-.48 - .036*Math.sin(4.5*v+.7));
    // First contact is on the river. Two lateral fronts carry the reveal to its banks.
    estuaryFront[k] = .014 + .79*Math.pow(1.85*offset,1.05) + .32*streamDistance + warp*.83;
    wetness[k]= .50 + .62*broad + .20*bloom + .13*fine;
    eddy[k]=warp + .029*Math.sin(10*u+6*v);
    middle[k]=v-river;
  }

  const colors=['#e4aaa7','#d88586','#daa09b'];
  // Positions along the wind lane at its crossing. The two near petals have independent parallax.
  const petals=[
    [.15,.26,104,1.38,true], [.87,.75,130,1.54,true],
    [.27,.65,40,1.03,false], [.62,.23,49,.94,false],
    [.74,.53,36,1.10,false], [.44,.79,31,.91,false],
  ].map(([x,y,size,velocity,soft],i)=>({
    x,y,size,velocity,soft,color:colors[i%3], phase:random()*Math.PI*2,
    spin:2.6+random()*2.8, rise:.075+.085*random(),
  }));
  function windPetals(dc,p) {
    dc.save();
    for (const k of petals) {
      const x = k.x - k.velocity*(p-.5), phase = k.phase+p*k.spin;
      const y = k.y - k.rise*(p-.5) + .024*Math.sin(phase);
      dc.globalAlpha = smooth(p/.17)*smooth((1-p)/.22) * (k.soft ? .70 : .88);
      petal(dc,x*W,y*H,k.size*W/1920,phase-.5, .78*Math.cos(phase*.87),k.color,k.soft);
    }
    dc.restore();
  }
  function draw(dc, outgoingCanvas, incomingCanvas, cutIndex, t) {
    const wind=cutIndex===1, start=wind?62.26:64.94, end=wind?62.78:65.42;
    if (t<=start || t>=end) {
      dc.drawImage(t<=start?outgoingCanvas:incomingCanvas,0,0,W,H);
      return;
    }
    const p=(t-start)/(end-start);
    const progress=wind?smooth(p):smooth((t-65.055)/(65.412-65.055));
    const front= -.09 + 1.23*progress;
    // Peak on the beat; release accelerates from 65.20 to the last wisp at 65.42.
    const fogLevel=wind ? Math.pow(Math.sin(Math.PI*p),.86) :
      smooth((t-start)/.24)*(1-smooth((t-65.20)/.22));
    const split=wind?0:smooth((t-65.18)/.24);
    for (let y=0,k=0; y<mh; y++) for (let x=0; x<mw; x++,k++) {
      const i=4*k, wet=wetness[k], edge=(wind?windFront[k]:estuaryFront[k])-front;
      const cover=1-smooth((edge+.024)/.048);
      mask.data[i+3]=Math.round(255*cover);
      let alpha, r, g, b;
      if (wind) {
        const core=Math.exp(-Math.pow((edge+.018)/.109,2));
        const drift=Math.exp(-Math.pow((edge-.022-eddy[k]*.8)/.25,2));
        alpha=fogLevel*((.34+.16*wet)*core+(.12+.15*wet)*drift);
        // Cool paper catches warm moonlight without wiping out its fibres.
        r=246-3*wet; g=244-5*wet; b=238-7*wet;
      } else {
        const u=x/(mw-1), d=middle[k]+eddy[k];
        const rising=smooth(p/.53);
        const mistCore=Math.exp(-Math.pow((d+.035+.072*rising)/(.15+.11*rising),2));
        const upperWisp=Math.exp(-Math.pow((d+.18+.068*Math.sin(6*u+.9+3*split))/(.088+.018*rising),2));
        const waterWisp=Math.exp(-Math.pow((d-.065-.028*Math.sin(13*u-1.7*split))/.063,2));
        // A clear channel grows out from centre as wet pigment gathers at the receding lips.
        const halfDistance=Math.abs(u-.48+.026*Math.sin(6*d));
        const channel=1-smooth((split*.72-halfDistance+.054)/.108);
        const lip=Math.exp(-Math.pow((halfDistance-split*.68)/.16,2));
        const seam=Math.exp(-Math.pow(edge/.12,2));
        alpha=fogLevel*channel*Math.min(.89,(.36+.28*wet)*mistCore+
          (.14+.16*wet)*upperWisp+.19*waterWisp+.23*seam+.07*lip);
        const tint=Math.max(0,Math.min(1,.24+.52*wet+.23*waterWisp-.14*upperWisp));
        // #f7f6f0 in the upper vapour, #dfecee where moisture settles over the river.
        r=247-24*tint; g=246-10*tint; b=240-2*tint;
      }
      wash.data[i]=Math.round(r); wash.data[i+1]=Math.round(g); wash.data[i+2]=Math.round(b);
      wash.data[i+3]=Math.round(255*alpha);
    }
    matteDC.putImageData(mask,0,0); veilDC.putImageData(wash,0,0);
    frontDC.clearRect(0,0,W,H); frontDC.drawImage(incomingCanvas,0,0,W,H);
    frontDC.save(); frontDC.globalCompositeOperation='destination-in';
    frontDC.drawImage(matte,0,0,W,H); frontDC.restore();
    dc.drawImage(outgoingCanvas,0,0,W,H); dc.drawImage(frontPaper,0,0);
    dc.drawImage(veil,0,0,W,H);
    if (wind) windPetals(dc,p);
  }
  return {draw};
}

// Native-pixel counterpart of the climax demo's createLettering. Times are
// absolute song times; each character has its own wet and dry impressions.
function createChorusLettering(W, H) {
  const S = W / 1920;
  const base = H * 0.104;
  const ceiling = H * 0.48;
  const pad = Math.ceil(5 * S);
  const groups = [
    {start:59.07,end:62.42,vertical:true,seal:'轻抚',stampAt:61.85,segments:[
      {text:'那一别',col:0,at:59.12,step:.14,size:1.06,color:'#1f2d36'},
      {text:'你眉轻抚',col:1,ats:[60.41,61.10,61.36,61.62],size:.98,color:'#c9463d'}
    ]},
    {start:62.55,end:65.08,segments:[
      {text:'我不入蛊',x:.21,y:.25,at:62.56,step:.14,size:1.06,rot:-.03,color:'#1f2d36'},
      {text:'谁入蛊',x:.29,y:.39,at:63.95,step:.15,size:.96,rot:-.01,color:'#c9463d'}
    ]},
    {start:65.18,end:71.20,topOnly:true,seal:'相护',stampAt:69.05,segments:[
      {text:'爱尽千帆',x:.24,y:.22,at:65.20,step:.15,size:1.12,rot:-.035,color:'#1f2d36'},
      {text:'归来',x:.41,y:.33,at:66.75,step:.16,size:.92,rot:-.015,color:'#3e6b73'},
      {text:'余生以命相护',x:.58,y:.44,at:67.55,step:.16,size:1.06,rot:.01,color:'#263842'}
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
      const x=group.vertical?.13*W+106*S*col:seg.x*W;
      const y=group.vertical?.18*H+36*S*col:seg.y*H;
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
  // Fit all three lines with one common nominal size, retaining their exact
  // scale ratios and anchors. Include the expanded wet plate, entry offset,
  // rotation and bilinear footprint, not just the dry fillText bounds.
  function greatestInkY(lines,drop) {
    let bottom=-Infinity;
    for(const line of lines) {
      const sn=Math.sin(line.rot),cs=Math.cos(line.rot);
      for(const g of line.glyphs) {
        const side=sn>0?g.right:g.left;
        const y=line.y+(g.x+side*1.025)*sn+(g.y+drop+g.bottom*1.025)*cs;
        bottom=Math.max(bottom,y+2*S);
      }
    }
    return bottom;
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
    group.drop=(group.topOnly?2.5:10)*S;
    let nominal=base;
    group.lines=layout(group,nominal);
    while(group.topOnly && greatestInkY(group.lines,group.drop)>ceiling && nominal>S) {
      nominal-=Math.max(.5*S,.1);
      group.lines=layout(group,nominal);
    }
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
        const pressure=.31+.69*ease(group.stampAt,group.stampAt+.20,t);
        dc.save();
        dc.globalAlpha*=fade*pressure*.94;
        dc.drawImage(group.stamp,group.stampX-sealWidth*.5,group.stampY-sealHeight*.5);
        dc.restore();
      }
    }
  };
}

async function installRenderer({W, H, FPS, START, shots, cuts}) {
  const canvas = document.querySelector('canvas');
  const dc = canvas.getContext('2d', {alpha: false, colorSpace: 'srgb'});
  const fonts = await document.fonts.load('80px ZhiMangXing', '那一别你眉轻抚相护');
  if (fonts.length !== 1 || fonts[0].status !== 'loaded') throw new Error('ZhiMangXing did not load');
  const air = createChorusAir(W, H);
  const wipes = createChorusWipes(W, H, air.petal);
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
    const u = Math.min(1, Math.max(0, (t - shot.start) / (shot.end - shot.start)));
    const ease = u * u * (3 - 2 * u);
    const mix = ([a, b]) => a + (b - a) * ease;
    const zoom = mix(shot.zoom), panX = mix(shot.panX), panY = mix(shot.panY);
    ctx.save();
    ctx.translate(W * (.5 + panX), H * (.5 + panY));
    ctx.scale(zoom, zoom);
    // The nominal 1920×1080 picture is centered inside a mirrored 16px guard band.
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();
    air.draw(ctx, index, t, {zoom, panX, panY});
    return c;
  }

  window.renderFrame = async i => {
    const t = START + i / FPS;
    const cut = cuts.findIndex(c => c.from <= t && t < c.to);
    if (cut >= 0) {
      const [outgoing, incoming] = await Promise.all([drawShot(cut, i, t), drawShot(cut + 1, i, t)]);
      wipes.draw(dc, outgoing, incoming, cut + 1, t);
    } else {
      const index = t < shots[1].start ? 0 : t < shots[2].start ? 1 : 2;
      dc.drawImage(await drawShot(index, i, t), 0, 0);
    }
    lettering(dc, t);
    air.finish(dc);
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
  const first = Math.max(0, Math.floor((shot.start - START - .30) * FPS + 1e-8));
  const until = Math.min(FRAME_COUNT, Math.ceil((shot.end - START + .30) * FPS - 1e-8));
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
// Perform the inverse conversion for the six stills, so their colours match the canvas.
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
