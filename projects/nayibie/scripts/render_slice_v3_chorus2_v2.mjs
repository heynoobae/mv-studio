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
const MOVIE = path.join(PROJECT, 'output', 'slice_v3_chorus2_v2_1080p.mp4');
const PREVIEWS = path.join(PROJECT, '.previews', 'slice_v3_chorus2_v2');
const W = 1920, H = 1080, FPS = 24, TICKS = 24000;
const START = 71.00, END = 83.20, DURATION = 12.20, FRAME_COUNT = Math.ceil(DURATION * FPS);
// Each key specifies absolute song time, zoom and camera position in frame units.
const SHOTS = [
  {id:'s01_bridge', file:'v3/shot12_rain_bridge_v3.mp4', start:START, srcStart:3.80, speed:.85,
    keys:[[71,1.015,0,0],[74.37,1.005,.004,-.002],[75.13,1.018,.008,-.003]]},
  {id:'s02_smile', file:'ch07_s1_a22_to_a22b.mp4', start:74.75, srcStart:1.60, speed:1,
    keys:[[74.37,1.028,-.006,0],[76.50,1.008,0,0],[78.33,1.024,.006,0]]},
  {id:'s03_brush', file:'v3/shot14_hero_writing_v3.mp4', start:77.95, srcStart:.90, speed:1,
    keys:[[77.57,1,0,0],[81.00,1.024,-.004,.002],[83.20,1.036,-.006,.003]]}
];
const CUTS = [
  {from:74.37,mid:74.75,to:75.13,lead:74.10,tail:75.55},
  {from:77.57,mid:77.95,to:78.33,lead:77.30,tail:78.80}
];
const CHECKS = [
  [2.60,'f01_shot12_t2.60s.png'],[3.75,'f02_cut1_t3.75s.png'],
  [5.20,'f03_shot13_t5.20s.png'],[6.30,'f04_shot13_t6.30s.png'],
  [6.95,'f05_cut2_t6.95s.png'],[8.10,'f06_shot14a_t8.10s.png'],
  [9.90,'f07_shot14b_t9.90s.png'],[11.60,'f08_shot14b_t11.60s.png']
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
  const letteringZones = [
    [.825,.265,.097,.212], [.768,.395,.118,.300], [.25,.38,.19,.24]
  ];
  const subjectZones = [
    [[.307,.59,.080,.202],[.66,.54,.120,.180]],
    [[.35,.40,.18,.30]], [[.69,.29,.10,.17]]
  ];
  function protect(ctx,shot,camera,weight=1) {
    ctx.save(); ctx.globalCompositeOperation='destination-out'; ctx.globalAlpha=weight;
    for(const [x,y,rx,ry] of subjectZones[shot]) {
      const cx=.5+(x-.5)*camera.zoom-camera.panX, cy=.5+(y-.5)*camera.zoom-camera.panY;
      const w=rx*camera.zoom, h=ry*camera.zoom;
      ctx.drawImage(faceMask,(cx-w)*W,(cy-h)*H,2*w*W,2*h*H);
    }
    const [x,y,rx,ry]=letteringZones[shot];
    if(shot===2) {
      ctx.fillStyle='#000'; ctx.shadowColor='#000'; ctx.shadowBlur=9*W/1920;
      ctx.fillRect((x-rx)*W,(y-ry)*H,2*rx*W,2*ry*H);
    } else ctx.drawImage(typeMask,(x-rx)*W,(y-ry)*H,2*rx*W,2*ry*H);
    ctx.restore();
  }
  const seed=rng(0x721674);
  const rain=Array.from({length:38},()=>({x:seed(),y:seed(),speed:.29+.24*seed(),len:.009+.016*seed()}));
  const motes=Array.from({length:9},()=>({x:seed(),y:seed(),phase:seed()*TAU}));
  const peach=['#e6aca5','#ecc1b1','#dfa4a4'];
  const gust=Array.from({length:7},(_,i)=>({x:.22+.123*i,y:.12+.76*seed(),size:17+33*seed(),phase:seed()*TAU}));
  function tailWind(t) {
    const p=Math.max(0,Math.min(1,(t-82.45)/.75));
    for(const [i,k] of gust.entries()) {
      const phase=k.phase+p*1.8, x=k.x+.11-.43*p, y=k.y-.11*p+.026*Math.sin(phase);
      a.globalAlpha=.60*p*(2-p);
      petal(a,x*W,y*H,k.size*W/1920,phase,.74+.23*Math.cos(phase),peach[i%3],i===4);
    }
  }
  function draw(dc,shot,t,camera) {
    if(shot===1 || (shot===2 && t<82.45)) return;
    a.clearRect(0,0,W,H); a.save();
    if(shot===0) {
      const local=t-71;
      a.lineWidth=.8*W/1920; a.strokeStyle='rgba(186,205,209,.17)';
      for(const k of rain) {
        const x=wrap(k.x-local*k.speed*.09), y=wrap(k.y+local*k.speed);
        a.beginPath(); a.moveTo(x*W,y*H); a.lineTo((x-k.len*.09)*W,(y+k.len)*H); a.stroke();
      }
      for(const k of motes) {
        dust(a,wrap(k.x-local*.009)*W,wrap(k.y-local*.014)*H,2.2*scale,.12+.04*Math.sin(k.phase+local));
      }
    } else tailWind(t);
    a.restore(); protect(a,shot,camera); dc.drawImage(air,0,0);
  }
  return {draw,finish,petal,protect};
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
  const sheet=(w,h)=>{const c=document.createElement('canvas'); c.width=w; c.height=h; return c;};
  const smooth=u=>{u=Math.max(0,Math.min(1,u)); return u*u*(3-2*u);};
  const mw=Math.ceil(W/4), mh=Math.ceil(H/4);
  const matte=sheet(mw,mh), md=matte.getContext('2d'), mask=md.createImageData(mw,mh);
  const overlay=sheet(W,H), od=overlay.getContext('2d');
  const front=sheet(W,H), fd=front.getContext('2d');
  const texture=sheet(480,168), td=texture.getContext('2d'), vapor=td.createImageData(480,168);
  const fields=[new Float32Array(mw*mh),new Float32Array(mw*mh)];
  for(let y=0,k=0;y<mh;y++) for(let x=0;x<mw;x++,k++) {
    const u=x/(mw-1),v=y/(mh-1);
    // Let the smiling eyes emerge through the mist before the bridge walker crosses them.
    const eyes=Math.exp(-(((u-.373)/.143)**2+((v-.446)/.160)**2));
    fields[0][k]=.66*(v-.5)-.22*Math.abs(u-.50)+.047*Math.sin(10*u+2*v)+.023*Math.sin(17*v-7*u)+.68*eyes;
    // The blank upper-left corner of the incoming scroll reaches the first ink before the wrist.
    const split=.53*Math.tanh(4*(u-.5))+.026*Math.sin(6*v+2*u);
    const paper=1-smooth((u+.73*v-.385)/.21);
    fields[1][k]=split+(.85-split)*paper;
  }
  for(let y=0;y<168;y++) for(let x=0;x<480;x++) {
    const u=x/479,v=y/167, k=(480*y+x)*4;
    const center=.53+.12*Math.sin(6*u+.3)+.045*Math.cos(16*u);
    const profile=Math.exp(-((v-center)**2)/.042)*Math.sin(Math.PI*u)**1.4*Math.sin(Math.PI*v);
    vapor.data[k]=246; vapor.data[k+1]=245; vapor.data[k+2]=240;
    vapor.data[k+3]=255*profile*(.80+.11*Math.cos(u*19+v*3)+.065*Math.sin(u*33-v*5));
  }
  td.putImageData(vapor,0,0);
  const lanes=[
    [[.18,.72,36],[.47,.62,45],[.66,.50,29],[.82,.67,24]],
    [[.13,.71,25],[.30,.57,34],[.45,.77,48],[.56,.25,33],[.72,.69,42],[.81,.36,27]]
  ];
  function draw(dc,outgoing,incoming,idx,t) {
    const c=cuts[idx], p=(t-c.from)/(c.to-c.from), bias=4*p*(1-p);
    for(let k=0;k<fields[idx].length;k++) mask.data[4*k+3]=255*smooth(p+bias*fields[idx][k]);
    md.putImageData(mask,0,0); fd.clearRect(0,0,W,H); fd.drawImage(incoming,0,0);
    fd.save(); fd.globalCompositeOperation='destination-in'; fd.drawImage(matte,0,0,W,H); fd.restore();
    dc.drawImage(outgoing,0,0); dc.drawImage(front,0,0);
  }
  function bridge(dc,idx,t) {
    const c=cuts[idx], p=(t-c.lead)/(c.tail-c.lead);
    const strength=smooth((t-c.lead)/(c.mid-c.lead))*(1-smooth((t-c.mid)/(c.tail-c.mid)));
    od.clearRect(0,0,W,H); od.save();
    if(idx===0) {
      od.globalAlpha=.57*strength;
      od.drawImage(texture,(-.12+.05*p)*W,(.53-.24*p)*H,1.20*W,.55*H);
      od.globalAlpha=.25*strength;
      od.drawImage(texture,(.01+.06*p)*W,(.61-.18*p)*H,.90*W,.40*H);
    }
    lanes[idx].forEach(([x,y,size],i)=>{
      const phase=2.31*i+2.5*p, u=x+(p-.5)*(.52+.06*(i%3));
      const v=y-.13*(p-.5)+.019*Math.sin(phase);
      od.globalAlpha=(.57+.055*(i%3))*strength;
      air.petal(od,u*W,v*H,size*W/1920,phase,.68+.28*Math.cos(phase),
        ['#e7afa7','#ebbdad','#e0a4a1'][i%3],i===2);
    });
    od.restore();
    const incoming=smooth((t-c.from)/(c.to-c.from));
    air.protect(od,idx,cameraAt(shots[idx],t),1-incoming);
    air.protect(od,idx+1,cameraAt(shots[idx+1],t),idx===1 && t>=c.from ? 1 : incoming);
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
    {start:71.13,fadeAt:74.20,end:74.60,vertical:true,drift:6,segments:[
      {text:'那一别',x:.86,y:.14,at:71.13,step:.36,size:.82,color:'#1f2d36'},
      {text:'你眉轻抚',x:.79,y:.20,at:72.42,step:.36,size:.70,color:'#4c8087'}
    ]},
    {start:75,fadeAt:77.50,end:77.90,vertical:true,drift:-7,seal:'嫣然',stampAt:77.08,segments:[
      {text:'一笑',x:.81,y:.20,ats:[75,75.34],size:1.17,color:'#cf3e38'},
      {text:'却胜无数',x:.72,y:.27,ats:[75.70,76.08,76.51,76.92],size:.94,color:'#1f2d36'}
    ]},
    {start:77.83,fadeAt:79.25,end:79.60,drift:6,segments:[
      {text:'为你',x:.19,y:.23,at:77.83,step:.26,size:.92,rot:-.045,color:'#4c8087'},
      {text:'奋笔疾书',x:.28,y:.37,at:78.39,step:.24,size:.96,rot:-.018,color:'#1f2d36'}
    ]},
    {start:79.51,fadeAt:82.96,end:83.18,drift:-7,seal:'入骨',stampAt:81.35,segments:[
      {text:'写我',x:.19,y:.24,at:79.51,step:.32,size:.93,rot:-.035,color:'#3a545e'},
      {text:'情深入骨',x:.28,y:.40,at:80.22,step:.34,size:1.07,rot:-.014,color:'#cf3e38'}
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
  const fonts = await document.fonts.load('80px ZhiMangXing', '那一别你眉轻抚一笑却胜无数嫣然为你奋笔疾书写我情深入骨');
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
    const position=shot.frameMap[i-shot.first];
    const first=Math.floor(position), last=Math.ceil(position);
    if(!Number.isFinite(position) || first<shot.sourceFirst || last>=shot.sourceUntil) throw new Error('Source frame outside handles');
    async function readFrame(n) {
      const img=new Image();
      img.src='./'+shot.id+'/f_'+String(n).padStart(3,'0')+'.png';
      await img.decode();
      return img;
    }
    const [img,next]=await Promise.all([readFrame(first),last===first ? null : readFrame(last)]);
    const {zoom,panX,panY}=cameraAt(shot,t);
    ctx.save();
    ctx.translate(W * (.5 - panX), H * (.5 - panY));
    ctx.scale(zoom, zoom);
    // The nominal 1920×1080 picture is centered inside a mirrored 16px guard band.
    const left=-img.naturalWidth/2, top=-img.naturalHeight/2;
    ctx.drawImage(img,left,top);
    if(next) {
      // At 0.85x the two adjacent native exposures reconstruct the subframe time.
      ctx.globalAlpha=position-first;
      ctx.drawImage(next,left,top);
    }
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
    const position=srcT*FPS;
    return shot.speed<1 ? Math.round(position*1e8)/1e8 : Math.floor(position+1e-8);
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
