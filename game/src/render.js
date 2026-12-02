import { COLORS as C, HAIRPINS, LAPS } from './config.js';
import { pointAt, ROUTE } from './track.js';
import { SCREEN_LOSE, SCREEN_PAUSE, SCREEN_RACE, SCREEN_TITLE, SCREEN_WIN } from './world.js';

const TAU = Math.PI * 2;
function roundRect(ctx,x,y,w,h,r) { ctx.beginPath(); ctx.roundRect(x,y,w,h,r); }
function label(ctx,text,x,y,size,color,weight='600',align='left') { ctx.font = `${weight} ${size}px system-ui, sans-serif`; ctx.fillStyle=color; ctx.textAlign=align; ctx.fillText(text,x,y); }

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let width = 1, height = 1, scale = 1;
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1); width=window.innerWidth; height=window.innerHeight;
    canvas.width=Math.floor(width*dpr); canvas.height=Math.floor(height*dpr); ctx.setTransform(dpr,0,0,dpr,0,0);
    scale = Math.min(width/1120,height/760); ctx.translate((width-1120*scale)/2,(height-760*scale)/2); ctx.scale(scale,scale);
  }
  window.addEventListener('resize',resize); resize();
  function pathRoute(offset=0) {
    ctx.beginPath(); ROUTE.forEach((_,i)=>{const p=pointAt(i/ROUTE.length); const x=150+p.x*820+p.nx*offset*820, y=72+p.y*610+p.ny*offset*610; i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}); ctx.closePath();
  }
  function paperCity() {
    ctx.fillStyle=C.night; ctx.fillRect(-300,-300,1720,1360);
    ctx.fillStyle=C.table; ctx.fillRect(39,28,1042,704);
    ctx.strokeStyle='rgba(255,255,255,.055)'; ctx.lineWidth=1;
    for(let x=52;x<1080;x+=28){ctx.beginPath();ctx.moveTo(x,30);ctx.lineTo(x,730);ctx.stroke();}
    for(let y=38;y<730;y+=28){ctx.beginPath();ctx.moveTo(40,y);ctx.lineTo(1080,y);ctx.stroke();}
    ctx.save(); ctx.translate(1010,350); ctx.rotate(.12); ctx.fillStyle='#c9b68e'; ctx.fillRect(-8,-112,22,224); ctx.fillStyle=C.orange; ctx.fillRect(-8,-112,22,16); ctx.fillStyle='#635441'; ctx.beginPath();ctx.moveTo(-8,112);ctx.lineTo(3,144);ctx.lineTo(14,112);ctx.fill();ctx.restore();
    ctx.save(); ctx.translate(110,322);ctx.rotate(1.42);ctx.fillStyle='#c9c1ac';ctx.fillRect(-130,-6,260,12);ctx.strokeStyle='#726f68';ctx.lineWidth=1;for(let x=-110;x<120;x+=22){ctx.beginPath();ctx.moveTo(x,-5);ctx.lineTo(x,2);ctx.stroke();}ctx.restore();
    for(const [x,y,w,h] of [[300,137,78,68],[440,426,82,66],[698,142,90,64],[850,625,72,55],[294,560,50,45],[866,265,50,58],[511,570,72,50]]){
      ctx.fillStyle='#0e1924';ctx.fillRect(x+7,y+8,w,h);
      ctx.fillStyle=C.blue;ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x,y+15);ctx.lineTo(x+w*.5,y);ctx.lineTo(x+w,y+14);ctx.lineTo(x+w,y+h);ctx.closePath();ctx.fill();
      ctx.fillStyle=C.blueDark;ctx.fillRect(x+8,y+25,8,14);ctx.fillRect(x+w-19,y+24,8,14);
      ctx.fillStyle=C.orange;ctx.fillRect(x+w*.5-5,y+h-4,10,5);
    }
  }
  function drawTrack(world) {
    pathRoute(.077);ctx.strokeStyle='#332f29';ctx.lineWidth=110;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
    pathRoute(.07);ctx.strokeStyle=C.edge;ctx.lineWidth=100;ctx.stroke();
    pathRoute(0);ctx.strokeStyle=C.road;ctx.lineWidth=86;ctx.stroke();
    pathRoute(0);ctx.strokeStyle='rgba(255,255,255,.52)';ctx.lineWidth=2;ctx.setLineDash([8,8]);ctx.stroke();ctx.setLineDash([]);
    for(let i=0;i<HAIRPINS.length;i++){
      const p=pointAt(HAIRPINS[i]); const x=150+p.x*820,y=72+p.y*610;
      ctx.save();ctx.translate(x,y);ctx.rotate(p.angle);ctx.fillStyle='rgba(237,106,58,.12)';ctx.fillRect(-50,-43,100,86);ctx.strokeStyle=C.orange;ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.strokeRect(-50,-43,100,86);ctx.setLineDash([]);
      if(world.folded===i){ctx.fillStyle=C.orange;ctx.beginPath();ctx.moveTo(-48,30);ctx.lineTo(1,-60);ctx.lineTo(50,30);ctx.closePath();ctx.fill();ctx.fillStyle='#b5482a';ctx.beginPath();ctx.moveTo(-48,30);ctx.lineTo(1,2);ctx.lineTo(50,30);ctx.closePath();ctx.fill();ctx.strokeStyle=C.white;ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(-46,31);ctx.lineTo(1,-52);ctx.lineTo(48,31);ctx.stroke();ctx.setLineDash([]);
        const markerX=62+world.speed*190;ctx.strokeStyle=C.orange;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(markerX-9,4);ctx.lineTo(markerX+9,4);ctx.moveTo(markerX, -5);ctx.lineTo(markerX,13);ctx.stroke();}
      else {ctx.fillStyle=C.orange;ctx.fillRect(-7,-7,14,14);ctx.rotate(-p.angle);ctx.fillStyle=C.white;ctx.font='700 11px system-ui';ctx.textAlign='center';ctx.fillText('FOLD',0,4);}
      ctx.restore();
    }
    // The start/finish stripe stays on the visible lower run, with the paper arch above it.
    const f=pointAt(0); const fx=150+f.x*820,fy=72+f.y*610;
    ctx.save();ctx.translate(fx,fy);ctx.rotate(f.angle);ctx.fillStyle=C.white;for(let i=0;i<10;i++)for(let j=0;j<2;j++)if((i+j)%2===0)ctx.fillRect(-43+i*9,-7+j*9,9,9);
    ctx.fillStyle=C.ink;ctx.fillRect(-61,-78,122,29);label(ctx,'FINISH',0,-58,18,C.white,'800','center');
    for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-20+i*20,-67,4,0,TAU);ctx.fillStyle=i<2?C.yellow:'#675d47';ctx.fill();}
    ctx.restore();
  }
  function drawCar(progress,color,player,world) {
    const p=pointAt(progress), x=150+(p.x+p.nx*(player?world.lane:0))*820, y=72+(p.y+p.ny*(player?world.lane:0))*610;
    const lift=player?world.airborne*38:0;
    ctx.save();ctx.translate(x,y-lift);ctx.rotate(p.angle+(player&&world.offroad?.12:0));ctx.scale(player?1.15:1,player?1.15:1);
    ctx.fillStyle='rgba(8,13,19,.42)';ctx.beginPath();ctx.ellipse(player?0:0,lift+7,player?20:16,player?10:8,0,0,TAU);ctx.fill();
    if(player&&world.airborne>0){ctx.strokeStyle='rgba(255,255,255,.82)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-31,7);ctx.lineTo(-63,10);ctx.moveTo(-30,-5);ctx.lineTo(-67,-9);ctx.stroke();}
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(10,-10);ctx.lineTo(-13,-9);ctx.lineTo(-20,-4);ctx.lineTo(-20,4);ctx.lineTo(-13,9);ctx.lineTo(10,10);ctx.closePath();ctx.fill();
    ctx.fillStyle=player?'#fff0d4':'rgba(255,255,255,.82)';ctx.fillRect(0,-6,8,12);ctx.fillStyle='#243447';ctx.fillRect(-8,-6,9,12);
    ctx.fillStyle='#242a30';ctx.fillRect(10,-11,5,4);ctx.fillRect(10,7,5,4);ctx.fillRect(-15,-11,6,4);ctx.fillRect(-15,7,6,4);
    ctx.fillStyle=player?'#ffd976':'rgba(166,247,255,.9)';ctx.fillRect(17,-5,3,3);ctx.fillRect(17,2,3,3);
    if(player&&world.airborne>0){ctx.fillStyle=C.orange;ctx.fillRect(-4,-2,8,4);}
    ctx.restore();
  }
  function hud(world) {
    ctx.fillStyle='rgba(10,19,29,.87)';roundRect(ctx,58,46,234,102,5);ctx.fill();
    label(ctx,`LAP ${Math.min(LAPS,Math.floor(world.player)+1)}/${LAPS}`,76,78,20,C.white,'800');
    label(ctx,world.player>=world.rival?'POSITION 1/2':'POSITION 2/2',76,107,15,world.player>=world.rival?C.yellow:C.cyan,'700');
    label(ctx,`${Math.floor(world.time/60)}:${String(Math.floor(world.time)%60).padStart(2,'0')}.${String(Math.floor(world.time*10)%10)}`,76,133,13,'#bac3c5','600');
    ctx.fillStyle='rgba(10,19,29,.87)';roundRect(ctx,851,46,207,93,5);ctx.fill();
    const kmh=Math.round(world.speed*620);label(ctx,String(kmh),1038,102,52,C.white,'800','right');label(ctx,'km/h',1041,126,14,C.cyan,'700','right');
    ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(76,691);ctx.lineTo(1044,691);ctx.stroke();
    ctx.strokeStyle=C.orange;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(76,691);ctx.lineTo(76+968*Math.min(1,world.player/LAPS),691);ctx.stroke();
    const rx=76+968*Math.min(1,world.rival/LAPS);ctx.fillStyle=C.cyan;ctx.beginPath();ctx.arc(rx,691,5,0,TAU);ctx.fill();
    label(ctx,world.lap===3?'FINAL LAP · FINISH AHEAD':'FOLD A HAIRPIN · SPACE',560,725,16,C.white,'800','center');
    label(ctx,world.rival>world.player?'RIVAL AHEAD':'RIVAL BEHIND',1042,163,10,C.cyan,'700','right');
    label(ctx,'M  SOUND',1040,716,10,'#bcc7c8','600','right');
  }
  function button(text,x,y,w) { ctx.fillStyle=C.orange;roundRect(ctx,x-w/2,y-22,w,44,4);ctx.fill();label(ctx,text,x,y+6,16,C.white,'800','center'); }
  function overlay(world) {
    if(world.screen===SCREEN_RACE && world.countdown>0){ctx.fillStyle='rgba(10,18,28,.32)';ctx.fillRect(0,0,1120,760);const n=Math.ceil(world.countdown);label(ctx,n>0?n:'GO!',560,390,92,C.white,'900','center');return;}
    if(world.screen===SCREEN_RACE)return;
    ctx.fillStyle='rgba(8,16,25,.77)';ctx.fillRect(0,0,1120,760);
    ctx.fillStyle=C.paper;roundRect(ctx,320,183,480,389,6);ctx.fill();ctx.strokeStyle=C.orange;ctx.lineWidth=4;ctx.stroke();
    const title=world.screen===SCREEN_TITLE?'FOLDLINE GT':world.screen===SCREEN_PAUSE?'PIT STOP':world.screen===SCREEN_WIN?'RACE WON':'RACE LOST';
    label(ctx,title,560,258,41,C.ink,'900','center');
    if(world.screen===SCREEN_TITLE){label(ctx,'PAPER CITY RALLY',560,291,13,C.blueDark,'800','center');label(ctx,'WASD / ARROWS  DRIVE',560,340,16,C.ink,'700','center');label(ctx,'SPACE  FOLD A HAIRPIN INTO A RAMP',560,370,14,C.ink,'700','center');label(ctx,'BRAKE EARLY FOR THE LONG BENDS',560,398,13,C.blueDark,'700','center');label(ctx,'3 LAPS  ·  RACE THE CYAN RIVAL',560,423,13,C.blueDark,'700','center');button('START RACE',560,492,170);label(ctx,'CLICK TO START  ·  P / ESC PAUSE  ·  R RESTART  ·  M MUTE',560,548,11,C.ink,'600','center');}
    else if(world.screen===SCREEN_PAUSE){label(ctx,'Your car is held on the drafting table.',560,336,15,C.ink,'600','center');button('RESUME',470,452,130);button('RESTART',650,452,140);}
    else {label(ctx,world.screen===SCREEN_WIN?'The finish arch is yours.': 'The rival crossed the chequer first.',560,343,16,C.ink,'600','center');label(ctx,`RACE TIME  ${Math.floor(world.time/60)}:${String(Math.floor(world.time)%60).padStart(2,'0')}`,560,384,15,C.blueDark,'700','center');button('RACE AGAIN',560,477,170);}
  }
  function draw(world,audio) {
    ctx.save();ctx.setTransform((window.devicePixelRatio||1),0,0,(window.devicePixelRatio||1),0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.restore();
    ctx.save();const dpr=Math.min(2,window.devicePixelRatio||1);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.translate((width-1120*scale)/2,(height-760*scale)/2);ctx.scale(scale,scale);
    paperCity();drawTrack(world);drawCar(world.rival,C.cyan,false,world);drawCar(world.player,C.red,true,world);
    if(world.scrape>0){ctx.strokeStyle=`rgba(255,255,255,${Math.min(.8,world.scrape)})`;ctx.lineWidth=3;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(428+i*18,170);ctx.lineTo(410+i*18,154);ctx.stroke();}}
    hud(world);overlay(world);if(audio?.muted){ctx.fillStyle=C.orange;ctx.fillRect(1023,702,18,2);}ctx.restore();
  }
  return { draw };
}
