(() => {
  'use strict';
  const pages = [
    {id:'me', title:'Wenyuan Cui',
      description:'Wenyuan Cui is a mixed-media artist working with games, photography, interactive installation and VR. Across these works, a player weighs the cost of a job, street furniture changes how strangers share a pavement, a screen follows a visitor’s gaze, and a fragment of someone else’s memory becomes familiar.'},
    {id:'projects', title:'Projects', description:''},
    {id:'practice', title:'Practice',
      description:'In BIOCOMPILER, the player finishes a job at a terminal and encounters its consequences later in the street news. Trio begins in the street itself. Photographs of makeshift seats, repairs and partitions become an archive arranged with fabric and projection.\n\nVisual Entropy uses an eye tracker and a motorised polariser to frame the part of an image a visitor looks at. Where We Learn to Miss gives the viewer room to look away. Its VR space keeps unfolding, so a returning visitor can pick up a detail at a different moment.'},
    {id:'contact', title:'Contact Me',
      description:'For exhibitions, commissions and collaborations.'}
  ];
  const legacyRoutes={artist:'me',media:'practice',looking:'practice'};

  // Each letter starts on the baseline and returns to it, including dots and bars.
  const alphabet = {
    a:[32,'C 3,-1 9,-23 19,-22 C 26,-23 22,-18 21,-17 C 17,-24 7,-18 6,-8 C 4,4 17,1 22,-20 C 20,-9 16,5 26,1 Q 30,0 32,0'],
    r:[27,'C 5,-4 10,-15 12,-22 C 15,-29 19,-23 15,-19 C 12,-15 15,-16 19,-18 C 24,-21 23,-17 20,-12 C 15,-4 16,4 23,1 Q 25,0 27,0'],
    t:[24,'C 7,-5 14,-25 17,-37 C 16,-28 13,-20 12,-17 L 4,-17 Q 12,-19 23,-19 L 12,-17 C 7,-4 6,4 18,1 Q 21,0 24,0'],
    i:[17,'C 4,-2 8,-13 10,-20 Q 12,-25 13,-31 Q 16,-35 15,-31 Q 14,-29 13,-31 L 10,-20 C 8,-8 3,2 12,1 Q 15,0 17,0'],
    s:[26,'C 5,-5 14,-17 17,-23 Q 21,-29 18,-20 C 16,-14 26,-9 17,-2 C 10,4 4,1 6,-3 Q 8,-5 10,-1 Q 16,2 26,0'],
    m:[44,'Q 7,-5 12,-21 L 5,0 C 10,-11 17,-26 21,-21 Q 23,-19 15,0 C 20,-12 28,-26 32,-21 C 37,-17 20,6 37,1 Q 41,0 44,0'],
    e:[25,'C 6,-4 18,-12 17,-19 C 15,-26 4,-18 4,-9 C 3,0 13,4 20,1 Q 23,0 25,0'],
    d:[32,'C 5,-4 11,-21 19,-22 Q 23,-23 23,-18 C 18,-24 8,-19 6,-9 C 3,5 18,2 23,-18 L 31,-43 C 28,-32 21,-11 21,-5 Q 19,3 27,1 Q 30,0 32,0'],
    l:[19,'C 6,-4 22,-27 19,-39 C 16,-52 3,-20 4,-8 C 3,0 9,4 15,1 Q 17,0 19,0'],
    o:[28,'C 5,-5 11,-19 18,-22 C 9,-24 3,-16 4,-6 C 5,4 17,3 21,-10 C 23,-17 21,-21 18,-22 C 16,-18 20,-13 26,-15 Q 21,-3 28,0'],
    k:[32,'C 10,-12 21,-36 20,-41 C 16,-49 8,-18 5,0 C 8,-10 18,-23 24,-22 C 30,-21 23,-13 12,-11 C 18,-10 18,3 26,1 Q 30,0 32,0'],
    n:[31,'Q 6,-5 11,-21 L 5,0 C 13,-15 20,-24 24,-21 C 29,-17 13,4 25,1 Q 28,0 31,0'],
    g:[34,'C 5,-4 13,-24 22,-22 Q 26,-21 23,-17 C 18,-26 7,-17 6,-8 C 4,4 17,2 23,-18 C 21,-6 18,17 9,22 C 0,27 2,15 12,8 Q 23,0 34,0'],
    p:[32,'C 5,-5 12,-15 15,-25 C 14,-17 7,3 3,14 Q 1,20 3,12 C 7,0 15,-23 23,-23 C 34,-23 28,-5 17,-3 Q 11,-2 14,-6 C 17,-7 21,2 28,1 L 32,0'],
    j:[22,'C 6,-4 13,-15 15,-22 L 18,-31 Q 20,-36 21,-33 Q 20,-30 18,-31 L 15,-22 C 12,-12 9,8 3,17 C -4,27 -10,18 -2,11 Q 8,3 22,0'],
    c:[25,'C 4,-4 10,-20 17,-22 Q 24,-24 20,-18 C 16,-24 6,-17 6,-8 C 5,2 17,2 25,0']
  };
  const names=pages.map(page=>page.id);
  function makeWord(name){
    let offset=0,total=0;
    const strokes=Array.from(name,letter=>{
      const [width,d]=alphabet[letter],path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d','M 0,0 '+d);
      const length=path.getTotalLength(),part={path,length,x:offset,start:total};
      total+=length;offset+=width;return part;
    });
    const size=1536,x=new Float32Array(size),y=new Float32Array(size);
    let j=0;
    for(let i=0;i<size;i++){
      const s=total*i/(size-1);
      while(j<strokes.length-1 && s>strokes[j].start+strokes[j].length)j++;
      const stroke=strokes[j],p=stroke.path.getPointAtLength(s-stroke.start);
      x[i]=p.x+stroke.x;y[i]=p.y;
    }
    x[0]=0;y[0]=0;x[size-1]=offset;y[size-1]=0;
    return {x,y,width:offset,size};
  }
  const words=names.map(makeWord);
  const canvas=document.querySelector('#field'),ctx=canvas.getContext('2d');
  const drawFold=createFold(document.querySelector('#fold'));
  const index=document.querySelector('#index'),reader=document.querySelector('#reader');
  const identity=document.querySelector('#identity'),access=document.querySelector('#access');
  const heading=document.querySelector('#destination'),links=[...document.querySelectorAll('#access a')];
  const sectionLinks=[...document.querySelectorAll('#section-bar nav a')];
  const projectSpread=document.querySelector('#project-spread'),contactDetails=document.querySelector('#contact-details');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),tau=Math.PI*2;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const ease=n=>{const x=clamp(n,0,1);return x*x*(3-2*x)};
  // Saved from the artist's live tuning session.
  const settings=Object.freeze({
    // 线形
    amplitude: 1.80, density: 0.20, loopWidth: 0.85, packetWidth: 0.40,
    disorder: 1.15, grain: 1.00, speed: 1.95,
    // 线光
    weight: 0.35, intensity: 0, spread: 25,
    // 标记
    beadSize: 1.00, beadDrift: 1.00, beadTurn: 1.00, beadGap: 1.00,
    // 文字
    wordScale: 0.80, bendX: 0.15, bendY: 1.00, blend: 1.00, reveal: 0.30
  });
  let w=1,h=1,ratio=1,points=0,phase=0,frame=0,previous=0,freeze=false;
  let active=-1,opened=-1,branchIndex=-1,expansion=0,center=.5,targetCenter=.5,strength=0,baseline=0;
  let keyboard=false,touchStart=null,touchReady=-1,pointer=null;
  const mix=names.map((_,i)=>Number(i===0));
  const guides=names.map(()=>({x:0,y:0,angle:0}));
  const nameContext=()=>document.createElement('canvas').getContext('2d');
  const nameLines=identity.textContent.trim().split(/ +/).map((word,i)=>({
    word,ink:nameContext(),matte:nameContext(),raster:nameContext(),finish:nameContext(),
    position:{x:0,y:0},velocity:{x:0,y:0},squeeze:0,
    scan:newScan(.18+.64*Math.random(),.44+.20*Math.random(),0,.22+i*.14)
  }));
  let nameSize=1,nameTime=0,viewX=0,viewY=0;
  // A periodic noise table keeps turbulent folds coherent from one frame to the next.
  const noiseTable=new Float32Array(4096);
  let seed=1379;
  for(let i=0;i<noiseTable.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;noiseTable[i]=2*seed/4294967296-1;}
  function noise(s){
    const k=Math.floor(s),f=s-k,b=f*f*(3-2*f),a=noiseTable[k&4095];
    return a+(noiseTable[(k+1)&4095]-a)*b;
  }
  function makeGrain(size,amount,power){
    const texture=document.createElement('canvas');
    texture.width=texture.height=size;
    const textureCtx=texture.getContext('2d'),pixels=textureCtx.createImageData(size,size);
    let grainSeed=9737;
    for(let k=3;k<pixels.data.length;k+=4){
      grainSeed=(Math.imul(grainSeed,1664525)+1013904223)>>>0;
      // A low-opacity grain bed with fewer, slightly stronger grains.
      pixels.data[k]=Math.round((grainSeed/4294967296)**power*amount);
    }
    textureCtx.putImageData(pixels,0,0);
    return texture;
  }
  const scanGrain=makeGrain(96,157,2.8);
  const inkGrain=makeGrain(167,89,2.4);
  const nameFont='570 32px "Beyond Focus Display"';

  function measureName(){
    nameSize=Math.max(1,Math.floor(Math.min(w*(w<=760?.181:.169),h*.232,204)));
    for(const [i,row] of nameLines.entries()){
      row.size=Math.round(nameSize*(i===0?1:1.16));
      const font='570 '+row.size+'px "Beyond Focus Display", "Helvetica Neue", Arial, sans-serif';
      const spacing='-.050em';
      const padding=Math.max(8,Math.ceil(row.size*.066));
      row.ink.font=font;row.ink.letterSpacing=spacing;
      const metrics=row.ink.measureText(row.word);
      row.padding=padding;
      row.width=Math.ceil(metrics.width+2*padding);
      row.height=Math.ceil(metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent+2*padding);
      const pixelWidth=Math.ceil(row.width*ratio),pixelHeight=Math.ceil(row.height*ratio);
      row.ink.canvas.width=row.matte.canvas.width=row.finish.canvas.width=pixelWidth;
      row.ink.canvas.height=row.matte.canvas.height=row.finish.canvas.height=row.raster.canvas.height=pixelHeight;
      row.raster.canvas.width=Math.ceil(pixelWidth*.49+row.size*.52*ratio)+10;
      row.grain=row.raster.createPattern(scanGrain,'repeat');
      row.matteGrain=row.matte.createPattern(inkGrain,'repeat');
      row.matteTime=-1;
      row.ink.scale(ratio,ratio);
      row.ink.font=font;row.ink.letterSpacing=spacing;
      row.ink.fillStyle='#eeedeb';
      row.ink.fillText(row.word,padding,padding+metrics.actualBoundingBoxAscent);
    }
  }

  function grainName(row,i){
    const {matte,ink,matteGrain}=row;
    if(row.matteTime===nameTime)return matte.canvas;
    row.matteTime=nameTime;
    const {width,height}=matte.canvas;
    matte.clearRect(0,0,width,height);
    matte.drawImage(ink.canvas,0,0);

    // Dissolve between two grain samples inside the glyphs. Both the still
    // type and the moving scan use this same surface.
    const step=nameTime*15+i*.36,frame=Math.floor(step),blend=ease(step-frame);
    matte.globalCompositeOperation='destination-out';
    matte.fillStyle=matteGrain;
    const period=inkGrain.width;
    for(let j=0;j<2;j++){
      const sample=frame+j;
      const x=(sample*47+i*29)%period,y=(sample*61+i*71)%period;
      matte.globalAlpha=j===0?1-blend:blend;
      matte.setTransform(1,0,0,1,-x,-y);
      matte.fillRect(x,y,width,height);
    }
    matte.setTransform(1,0,0,1,0,0);
    matte.globalAlpha=1;
    matte.globalCompositeOperation='source-over';
    return matte.canvas;
  }

  function scanMask(target,mode,x,y,rx,ry,amount){
    target.save();
    target.globalCompositeOperation=mode;
    target.globalAlpha=amount;
    target.translate(x,y);target.scale(rx,ry);
    const feather=target.createRadialGradient(0,0,0,0,0,1);
    feather.addColorStop(0,'rgba(0,0,0,.96)');
    feather.addColorStop(.38,'rgba(0,0,0,.89)');
    feather.addColorStop(.70,'rgba(0,0,0,.40)');
    feather.addColorStop(1,'rgba(0,0,0,0)');
    target.fillStyle=feather;target.fillRect(-1,-1,2,2);
    target.restore();
  }

  function newScan(x,y,start,elapsedFraction=0){
    const direction=x<.34?1:x>.66?-1:Math.random()<.5?-1:1;
    const distance=Math.min(direction>0?.86-x:x-.14,.18+.34*Math.random());
    const duration=6.4+4.6*Math.random();
    return {x,y,nextX:x+distance*direction,nextY:.43+.23*Math.random(),start:start-elapsedFraction*duration,duration};
  }

  const inkFalloff=[[-1,.035],[-.62,.075],[-.37,.13],[-.16,.16],[0,.34],[.19,.16],[.41,.115],[.71,.065],[1,.035]];
  function scanName(row,i){
    const {raster,finish}=row,source=grainName(row,i);
    const {width,height}=source;
    let scan=row.scan;
    if(nameTime>=scan.start+scan.duration){
      scan=row.scan=newScan(scan.nextX,scan.nextY,nameTime);
    }
    const progress=clamp((nameTime-scan.start)/scan.duration,0,1);
    const travel=ease(progress);
    const amount=ease(progress/.22)*ease((1-progress)/.27);
    if(amount<=.004)return source;
    const scanX=width*(scan.x+(scan.nextX-scan.x)*travel);
    const scanY=height*(scan.y+(scan.nextY-scan.y)*travel);
    const rx=width*.22,ry=height*.71;
    const em=row.size*ratio;
    const origin=Math.floor(scanX-rx-em*.26-4*ratio);
    const from=Math.max(0,origin),to=Math.min(width,origin+raster.canvas.width);
    const band=Math.max(2.8*ratio,em*.024);
    const advance=phase*1.65+i*.47,scanIndex=Math.floor(advance),offset=(advance%1)*band;

    raster.clearRect(0,0,raster.canvas.width,height);
    raster.globalCompositeOperation='lighter';
    for(let line=0,y=-offset;y<height;line++,y+=band){
      const s=line+scanIndex;
      // Spread each band out along the same row. The faint outer samples form
      // tapered trails into the gaps between letters.
      const reach=em*(.106+.045*noise(s*.13+i*31)+.036*noise(s*.47+i*12))*(1+7*row.squeeze);
      const tail=em*.037*noise(s*.076+i*7);
      const center=em*.019*noise(s*.27+i*39);
      const thickness=band*(.57+.13*noise(s*.59));
      const srcY=Math.max(0,y),srcHeight=Math.min(band+y-srcY,height-srcY);
      const strength=.92+.10*noise(s*.35+18);
      for(const [distance,weight] of inkFalloff){
        const drift=center+distance*reach+distance*distance*tail;
        raster.globalAlpha=weight*strength;
        raster.drawImage(source,from,srcY,to-from,srcHeight,
          from-origin+drift,y+(band-thickness)*.5,to-from,thickness);
      }
    }
    raster.globalCompositeOperation='source-over';raster.globalAlpha=1;
    raster.save();
    raster.globalCompositeOperation='destination-out';
    raster.globalAlpha=.78;
    const grainStep=Math.floor(phase*4);
    raster.translate(-(grainStep*11%96),-(grainStep*7%96));
    raster.fillStyle=row.grain;raster.fillRect(0,0,raster.canvas.width+96,height+96);
    raster.restore();
    scanMask(raster,'destination-in',scanX-origin,scanY,rx,ry,amount);

    finish.clearRect(0,0,width,height);
    finish.drawImage(source,0,0);
    scanMask(finish,'destination-out',scanX,scanY,rx,ry,amount);
    finish.globalCompositeOperation='lighter';
    finish.filter='blur('+Math.max(.43*ratio,em*.0029)+'px)';
    finish.drawImage(raster.canvas,origin,0);
    finish.filter='none';
    finish.globalCompositeOperation='source-over';
    return finish.canvas;
  }

  function moveName(row,i,x,y,dt,openAmount){
    let offsetX=0,offsetY=0,pressure=0;
    if(pointer&&opened<0&&!reduced.matches){
      const left=x+row.padding,right=x+row.width-row.padding;
      const top=y+row.padding,bottom=y+row.height-row.padding;
      const dx=pointer.x-clamp(pointer.x,left,right);
      const dy=pointer.y-clamp(pointer.y,top,bottom);
      const reach=clamp(nameSize*.64,54,132);
      pressure=ease(1-Math.hypot(dx,dy)/reach)*(1-openAmount);
      const awayX=clamp(((left+right)*.5-pointer.x)/(row.width*.46)+(i===0?.32:-.32),-1,1);
      const awayY=clamp(((top+bottom)*.5-pointer.y)/(row.height*.7)+(i===0?-.33:.33),-1,1);
      const distance=clamp(nameSize*.35,24,74)*pressure;
      offsetX=awayX*distance;
      offsetY=awayY*distance*.65;
    }
    if(!reduced.matches){
      const swing=.82*Math.sin(nameTime*.81+i*2.6)+.18*Math.sin(nameTime*.39+i*1.5+.65);
      offsetX+=swing*clamp(nameSize*.092,5,19)*(1-pressure*.25)*(1-openAmount);
    }
    offsetX=clamp(offsetX,10-x-row.padding,w-10-x-row.width+row.padding);
    // Exact critically damped step. Repeated movement can change the target mid-spring.
    const frequency=13,decay=Math.exp(-frequency*dt);
    for(const [axis,target] of [['x',offsetX],['y',offsetY]]){
      const error=row.position[axis]-target;
      const motion=(row.velocity[axis]+frequency*error)*dt;
      row.position[axis]=target+(error+motion)*decay;
      row.velocity[axis]=(row.velocity[axis]-frequency*motion)*decay;
    }
    const squash=pressure*.042;
    row.squeeze+=(squash-row.squeeze)*(1-decay);
    return Math.abs(offsetX-row.position.x)+Math.abs(offsetY-row.position.y)>.08||Math.abs(squash-row.squeeze)>.0001;
  }

  function drawName(idleY,openAmount,dt){
    if(openAmount>=1)return false;
    const narrow=w<=760;
    const margin=clamp(w*(narrow?.065:.083),20,155);
    const lastInk=Math.min(h*.61,idleY-clamp(h*.103,38,93));
    const lowerY=lastInk-nameLines[1].height+nameLines[1].padding;
    const opacity=1-ease((openAmount-.28)/.72);
    let moving=false;
    for(const [i,row] of nameLines.entries()){
      const {width,height,padding}=row;
      const x=i===0?margin-padding:w-margin-width+padding;
      const y=Math.max(8,lowerY-(i===0?nameSize*.78:0));
      moving=moveName(row,i,x,y,dt,openAmount)||moving;
      const surface=scanName(row,i);
      const entry=reduced.matches?1:ease((nameTime-i*.095)/.82);
      const direction=i===0?-1:1;
      const travelX=direction*(openAmount*w*.82+(1-entry)*clamp(w*.041,18,58));
      const travelY=openAmount*nameSize*(i===0?-.58:.32);
      ctx.globalAlpha=opacity*(.12+.88*entry);
      ctx.drawImage(surface,x+row.position.x+travelX+width*row.squeeze*.5,
        y+row.position.y+travelY,width*(1-row.squeeze),height);
    }
    ctx.globalAlpha=1;
    return moving;
  }
  const packets=Array.from({length:32},(_,i)=>({x:0,r:0,amp:0,lean:0,seed:Math.abs(noiseTable[i*113])}));
  function shapePackets(){
    const count=clamp(Math.round(Math.max(5,w/155)*settings.density),2,packets.length);
    for(let j=0;j<count;j++){
      const p=packets[j],id=j*18.4;
      p.x=(j+.5+.12*(p.seed-.5)+.18*noise(id+phase*.39))/count;
      p.r=(.46+.11*noise(id+14+phase*.42))*settings.packetWidth/count;
      p.amp=.85+.20*noise(id+40+phase*.63);
      p.lean=noise(id+81+phase*.37);
    }return count;
  }
  let envelope,skew,spine;
  function prepareLine(){
    const count=shapePackets(),columns=envelope.length;
    for(let i=0;i<columns;i++){
      const u=i/(columns-1);let density=.18,lean=0;
      for(let j=0;j<count;j++){
        const p=packets[j],offset=u-p.x,d=(offset-Math.round(offset))/p.r;
        if(Math.abs(d)>3)continue;
        const mass=Math.exp(-1.65*d*d)*p.amp;
        density+=mass;lean+=mass*p.lean;
      }
      envelope[i]=density;skew[i]=lean;
      spine[i]=noise(u*12+phase*.29)*3.1+noise(u*39-phase*.46)*1.35;
    }
  }
  // The phosphor-like falloff follows exposure along the actual stroke. Compact
  // buffer bounds leave the rest of the viewport at true black.
  const emission=document.createElement('canvas'),emitter=emission.getContext('2d');
  const bloom=document.createElement('canvas'),blur=bloom.getContext('2d');
  const haloScale=.5;
  let band=0;
  function expose(line,sections,anchor,span){
    ctx.save();
    ctx.translate(0,baseline);ctx.globalCompositeOperation='lighter';
    if(settings.intensity>0){
      const height=2*Math.ceil(Math.min(h*.5,Math.max(72,90*settings.amplitude)+3*settings.spread));
      if(height!==band){
        band=height;emission.height=bloom.height=Math.ceil(band*haloScale);
      }
      emitter.setTransform(1,0,0,1,0,0);
      emitter.clearRect(0,0,emission.width,emission.height);
      emitter.setTransform(haloScale,0,0,haloScale,0,band*.5*haloScale);
      emitter.lineCap=emitter.lineJoin='round';
      emitter.globalCompositeOperation='lighter';
      emitter.lineWidth=4.2*settings.weight;emitter.strokeStyle='rgba(255,255,255,'+(.32*settings.intensity/100)+')';
      for(const section of sections)emitter.stroke(section);
      blur.clearRect(0,0,bloom.width,bloom.height);
      blur.globalCompositeOperation='lighter';
      blur.filter='blur('+(settings.spread*haloScale)+'px)';blur.globalAlpha=1;blur.drawImage(emission,0,0);
      blur.filter='blur('+(settings.spread*haloScale*.26)+'px)';blur.globalAlpha=.84;blur.drawImage(emission,0,0);
      blur.filter='none';blur.globalAlpha=1;
      ctx.drawImage(bloom,0,-band*.5,emission.width/haloScale,band);
    }
    ctx.lineCap=ctx.lineJoin='round';
    // Preserve the visual weight of thin strokes on a 1× backing store.
    ctx.lineWidth=Math.max(settings.weight,1/ratio);
    ctx.globalAlpha=settings.weight/ctx.lineWidth;
    ctx.strokeStyle='rgb(183,183,183)';ctx.stroke(line);
    ctx.strokeStyle='rgb(98,98,98)';
    for(const section of sections)ctx.stroke(section);
    if(strength>.001){
      const focusWidth=span*.5+clamp(w*.055,28,94);
      const light=ctx.createLinearGradient(anchor-focusWidth,0,anchor+focusWidth,0);
      light.addColorStop(0,'rgba(255,255,255,0)');
      light.addColorStop(.3,'rgba(255,255,255,.82)');
      light.addColorStop(.66,'rgba(255,255,255,.92)');
      light.addColorStop(1,'rgba(255,255,255,0)');
      ctx.globalAlpha=strength*.58;
      ctx.strokeStyle=light;ctx.stroke(line);
    }
    ctx.restore();
  }
  let threadX,threadY;
  function sampleThread(unit,step){
    const stationCount=envelope.length-1;
    for(let i=0;i<=points;i++){
      const raw=i*step-64,s=clamp(raw/w*stationCount,0,stationCount-.0001),c=s|0,f=s-c;
      const density=envelope[c]+(envelope[c+1]-envelope[c])*f;
      const lean=skew[c]+(skew[c+1]-skew[c])*f;
      const mid=spine[c]+(spine[c+1]-spine[c])*f;
      const drift=raw/unit-phase*5.7,warp=noise(drift*.021+phase*.38);
      const bend=noise(drift*.057+warp*.95-phase*.63);
      const angle=drift*.185*settings.density+(4.9*warp+1.95*bend)*settings.disorder+phase*1.62;
      const radius=unit*(5.5+24*density),swell=.76+.28*noise(drift*.032+phase*.48);
      const fine=noise(drift*.43+phase*1.33)*settings.grain;
      threadX[i]=raw+radius*settings.loopWidth*(1.08*Math.cos(angle)+settings.disorder*(.42*bend+.19*Math.cos(2.32*angle+warp)+.04*fine));
      threadY[i]=settings.amplitude*(mid+radius*(swell*Math.sin(angle)+settings.disorder*(.36*warp+.26*bend+.15*Math.sin(2.13*angle+.9*lean)+.043*fine)));
    }
  }

  // Broad bends in the original thread displace nearby letters together.
  // Points with the same horizontal position receive the same displacement,
  // so loops and crossings in the pen stroke retain their shape.
  const wordBendX=new Float32Array(5),wordBendY=new Float32Array(5);
  function formWord(anchor,left,span,scale,step,gap){
    const shoulder=Math.max(20*scale,gap+2*scale),fade=30*scale*settings.blend;
    const start=left-shoulder-fade,end=left+span+shoulder+fade;
    for(let j=0;j<wordBendX.length;j++){
      const raw=start+(end-start)*j/(wordBendX.length-1);
      let dx=0,dy=0;
      for(let k=-2;k<=2;k++){
        const i=clamp(Math.round((raw+k*6*scale+64)/step),0,points);
        dx+=threadX[i]-(i*step-64);dy+=threadY[i];
      }
      wordBendX[j]=2.5*scale*settings.bendX*Math.tanh(dx/95);
      wordBendY[j]=3.5*scale*settings.bendY*Math.tanh(dy/38);
    }
    const first=Math.max(0,Math.ceil((start+64)/step)),last=Math.min(points,Math.floor((end+64)/step));
    for(let i=first;i<=last;i++){
      const raw=i*step-64,q=clamp((raw-left)/span,0,1);
      const pull=strength*ease((raw-start)/fade)*ease((end-raw)/fade);
      let gx=0,gy=0;
      for(let j=0;j<words.length;j++){
        if(mix[j]<.00001)continue;
        const word=words[j],sample=q*(word.size-1),k=Math.min(word.size-2,Math.floor(sample)),f=sample-k;
        gx+=mix[j]*(word.x[k]+(word.x[k+1]-word.x[k])*f-word.width*.5);
        gy+=mix[j]*(word.y[k]+(word.y[k+1]-word.y[k])*f);
      }
      const x=anchor+gx*scale+Math.min(0,raw-left)+Math.max(0,raw-left-span);
      const t=clamp((x-start)/(end-start),0,1)*(wordBendX.length-1);
      const j=Math.min(wordBendX.length-2,Math.floor(t)),f=ease(t-j);
      const dx=wordBendX[j]+(wordBendX[j+1]-wordBendX[j])*f;
      const dy=wordBendY[j]+(wordBendY[j+1]-wordBendY[j])*f;
      threadX[i]+=(x+dx-threadX[i])*pull;
      threadY[i]+=(gy*scale+dy-threadY[i])*pull;
    }
  }

  function drawMarker(kind,radius){
    ctx.beginPath();
    if(kind===0)ctx.rect(-radius,-radius,2*radius,2*radius);
    else if(kind===1)ctx.arc(0,0,radius,0,tau);
    else if(kind===2){
      ctx.moveTo(0,-1.35*radius);ctx.lineTo(1.17*radius,.675*radius);
      ctx.lineTo(-1.17*radius,.675*radius);ctx.closePath();
    }else{
      ctx.moveTo(0,-1.4*radius);ctx.lineTo(radius,0);
      ctx.lineTo(0,1.4*radius);ctx.lineTo(-radius,0);ctx.closePath();
    }
    ctx.fill();
  }

  function drawGuides(wordStart,gap,radius,step,dt,openAmount){
    ctx.save();ctx.translate(0,baseline);ctx.fillStyle='#f6f6f6';
    guides.forEach((guide,j)=>{
      const home=(j+.5)*w/guides.length+Math.min(28,w*.035)*settings.beadDrift*noise(j*31+phase*.33);
      const raw=home+(wordStart-gap-home)*ease(strength*mix[j]);
      const t=clamp((raw+64)/step,0,points-.0001),i=Math.floor(t),f=t-i;
      guide.x=threadX[i]+(threadX[i+1]-threadX[i])*f;
      guide.y=threadY[i]+(threadY[i+1]-threadY[i])*f;
      const reach=Math.max(1,Math.round(2.5/step));
      const before=Math.max(0,i-reach),after=Math.min(points,i+reach+1);
      const dx=threadX[after]-threadX[before],dy=threadY[after]-threadY[before];
      if(dx*dx+dy*dy>.4){
        const delta=Math.atan2(dy,dx)-guide.angle;
        const turn=Math.atan2(Math.sin(2*delta),Math.cos(2*delta))*.5;
        guide.angle+=turn*(reduced.matches||freeze?1:1-Math.exp(-dt*16*settings.beadTurn));
      }
      ctx.save();ctx.translate(guide.x,guide.y);ctx.rotate(guide.angle);
      ctx.globalAlpha=j===branchIndex?1:1-openAmount;
      drawMarker(j,radius*(1+.27*strength*mix[j]));ctx.restore();
    });
    ctx.restore();
  }

  function drawBranches(radius,unfold){
    if(branchIndex<0||unfold<.002)return;
    const guide=guides[branchIndex],y=baseline+guide.y;
    const top=y+(Math.min(y-14,Math.max(63,h*.15))-y)*unfold;
    const bottom=y+(Math.max(y+14,h*.86)-y)*unfold;
    ctx.save();ctx.translate(guide.x,0);ctx.globalAlpha=unfold;
    ctx.strokeStyle='#8d8d8d';ctx.fillStyle='#f6f6f6';ctx.lineWidth=.65;
    ctx.beginPath();ctx.moveTo(0,top);ctx.lineTo(0,y);ctx.lineTo(0,bottom);ctx.stroke();
    for(const endpoint of [top,bottom]){
      ctx.save();ctx.translate(0,endpoint);drawMarker(branchIndex,radius*.68);ctx.restore();
    }
    ctx.restore();
  }

  function draw(dt){
    ctx.clearRect(0,0,w,h);
    const narrow=w<=760,openAmount=ease(expansion);
    const response=reduced.matches?1:1-Math.exp(-dt*3.1);
    const looking=pointer&&opened<0&&!reduced.matches;
    const targetX=looking?2*pointer.x/w-1:0,targetY=looking?1-2*pointer.y/h:0;
    viewX+=(targetX-viewX)*response;
    viewY+=(targetY-viewY)*response;
    drawFold(w,h,nameTime,viewX,viewY,1-openAmount);
    const idleY=h*(narrow?.65:.69);
    const openY=narrow?clamp(h*.24,102,180):h*.5;
    baseline=idleY+(openY-idleY)*openAmount;
    const nameMoving=drawName(idleY,openAmount,dt);
    prepareLine();
    const step=(w+128)/points,radius=clamp(w/205,4.3,5.5)*settings.beadSize;
    const wordUnits=mix.reduce((sum,value,i)=>sum+value*words[i].width,0);
    const scale=Math.min(clamp(w/820,.60,1.30)*settings.wordScale,(w-2*radius-28)/(wordUnits+24+13*settings.beadGap));
    const gap=Math.max(13*scale*settings.beadGap,1.35*radius+1);
    sampleThread(clamp(w/940,.74,1.32),step);
    const span=(wordUnits+24)*scale;
    const openAnchor=(narrow?29:w*.5)+span*.5+gap-12*scale;
    const anchor=clamp(center*w+(openAnchor-center*w)*openAmount,span*.5+Math.max(24,gap+radius+1),w-span*.5-9);
    const left=anchor-span*.5;
    if(strength>.0002)formWord(anchor,left,span,scale,step,gap);
    const line=new Path2D(),sections=[];
    let section=new Path2D();
    line.moveTo(-80,0);section.moveTo(-80,0);
    for(let i=0;i<=points;i++){
      const x=threadX[i],y=threadY[i];
      line.lineTo(x,y);section.lineTo(x,y);
      if(i%64===63){sections.push(section);section=new Path2D();section.moveTo(x,y);}
    }
    line.lineTo(w+80,0);section.lineTo(w+80,0);sections.push(section);
    expose(line,sections,anchor,span);drawGuides(left,gap,radius,step,dt,openAmount);drawBranches(radius,openAmount);
    const foldMoving=openAmount<1&&Math.abs(targetX-viewX)+Math.abs(targetY-viewY)>.002;
    return nameMoving||foldMoving;
  }
  function render(now){
    frame=0;if(index.hidden||document.hidden)return;
    if(previous && now-previous<1000/40 && !reduced.matches){queue();return}
    const dt=previous?Math.min(.09,(now-previous)/1000):1/40;previous=now;
    if(!reduced.matches&&!freeze){
      phase+=dt*settings.speed;
      if(expansion<1)nameTime+=dt;
    }
    const fast=reduced.matches?1:1-Math.exp(-dt*12);
    center+=(targetCenter-center)*fast;
    const target=active<0?0:1;
    const open=Number(opened>=0);
    expansion=clamp(expansion+(open?1:-1)*dt/.72,0,1);
    if(reduced.matches)expansion=open;
    strength+=(target-strength)*(opened>=0?fast:reduced.matches?1:1-Math.exp(-dt*(target?6.5:8)*settings.reveal));
    if(active>=0)for(let j=0;j<mix.length;j++)mix[j]+=(Number(j===active)-mix[j])*(opened>=0?fast:reduced.matches?1:1-Math.exp(-dt*12*settings.reveal));
    const visualMoving=draw(dt);
    const settling=Math.abs(target-strength)>.0002||Math.abs(targetCenter-center)>.0002||Math.abs(open-expansion)>.0002||active>=0&&mix[active]<.9998;
    if(settling||visualMoving||!reduced.matches&&!freeze&&settings.speed>0)queue();
  }
  function queue(){if(!frame&&!index.hidden&&!document.hidden)frame=requestAnimationFrame(render)}
  function resize(){
    if(index.hidden)return;
    const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
    measureName();
    points=clamp(Math.ceil(w*3.5),1500,11520);
    threadX=new Float32Array(points+1);threadY=new Float32Array(points+1);
    emission.width=bloom.width=Math.ceil(w*haloScale);
    const n=Math.ceil(w/2)+2;envelope=new Float32Array(n);skew=new Float32Array(n);spine=new Float32Array(n);queue();
  }
  function focusAt(x,fromKeyboard=false,guideId=-1){
    if(opened>=0)return opened;
    const normalized=clamp(x/w,0,.999999);
    let part=guideId>=0?guideId:Math.floor(normalized*pages.length);
    if(active>=0&&guideId<0&&!fromKeyboard&&Math.abs(part-active)===1){
      const boundary=Math.max(part,active)/pages.length;
      if(Math.abs(normalized-boundary)<Math.min(.015,5/w))part=active;
    }
    const home=(part+.5)/pages.length;
    const nextCenter=guideId>=0?(active===part?targetCenter:home):home+(normalized-home)*.38;
    if(active<0&&strength<.025){center=nextCenter;mix.forEach((_,j)=>mix[j]=Number(part===j));}
    keyboard=fromKeyboard;targetCenter=nextCenter;active=part;
    canvas.style.cursor='pointer';queue();return part;
  }
  function focusPointer(e){
    if(opened>=0)return opened;
    const marker=guideAt(e);
    if(marker<0&&!nearLine(e)){release();return -1}
    return focusAt(e.clientX,false,marker);
  }
  function nearLine(event){
    return Math.abs(event.clientY-baseline)<Math.min(h*.23,Math.max(57,w*.07));
  }
  function guideAt(event){
    return guides.findIndex(guide=>Math.hypot(event.clientX-guide.x,event.clientY-baseline-guide.y)<20);
  }
  function release(){if(opened>=0)return;active=-1;canvas.style.cursor='default';touchReady=-1;queue()}
  function enter(part){
    if(part>=0&&opened<0)location.hash=pages[part].id;
  }
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'&&!touchStart)return;
    if(e.pointerType!=='touch')pointer={x:e.clientX,y:e.clientY};
    focusPointer(e);
  });
  canvas.addEventListener('pointerleave',e=>{
    if(e.pointerType==='touch')return;
    pointer=null;
    if(!touchStart)release();
  });
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||opened>=0)return;
    const marker=guideAt(e);
    if(marker<0&&!nearLine(e))return;
    touchStart={x:e.clientX,t:performance.now(),prior:touchReady,marker};
    canvas.setPointerCapture(e.pointerId);focusAt(e.clientX,false,marker);
  });
  canvas.addEventListener('pointerup',e=>{
    if(!touchStart||!e.isPrimary)return;
    const start=touchStart;touchStart=null;const i=focusPointer(e);
    const moved=Math.abs(e.clientX-start.x)>18;
    if(start.marker>=0&&!moved)enter(start.marker);
    else if(e.pointerType!=='touch'||start.prior===i||performance.now()-start.t>420||moved)enter(i);
    else touchReady=i;
  });
  canvas.addEventListener('pointercancel',()=>{touchStart=null;pointer=null;release()});
  window.addEventListener('blur',()=>{pointer=null;queue()});
  links.forEach((a,i)=>{
    a.onfocus=()=>focusAt((i+.5)*w/pages.length,true,i);a.onblur=release;
    a.onclick=e=>{e.preventDefault();focusAt((i+.5)*w/pages.length,true,i);enter(i)};
  });
  document.addEventListener('keydown',e=>{
    if(!reader.hidden){if(e.key==='Escape'){e.preventDefault();location.hash='';}return}
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();const step=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;
      links[active<0?0:(active+step+pages.length)%pages.length].focus();
    }else if(e.code==='Space'&&!e.repeat){e.preventDefault();freeze=!freeze;previous=0;queue()}
  });
  function route(){
    const hash=location.hash.slice(1),id=legacyRoutes[hash]||hash;
    const next=pages.findIndex(p=>p.id===id),last=opened;
    opened=next;touchStart=null;touchReady=-1;
    reader.hidden=opened<0;
    access.inert=opened>=0;identity.hidden=opened>=0;
    if(opened<0){
      document.title='Wenyuan Cui · Beyond Focus';active=-1;
      canvas.style.cursor='default';
      window.scrollTo(0,0);
      if(keyboard&&last>=0)links[last].focus();
    }else{
      branchIndex=active=opened;
      const page=pages[opened];
      targetCenter=(opened+.5)/pages.length;
      canvas.style.cursor='default';
      reader.dataset.page=page.id;
      heading.textContent=page.title;
      document.querySelector('#section-description').textContent=page.description;
      projectSpread.hidden=page.id!=='projects';
      contactDetails.hidden=page.id!=='contact';
      sectionLinks.forEach((link,i)=>{
        if(i===opened)link.setAttribute('aria-current','page');
        else link.removeAttribute('aria-current');
      });
      reader.classList.remove('reveal');
      void reader.offsetWidth;
      reader.classList.add('reveal');
      document.title=page.title+' · Beyond Focus';
      window.scrollTo(0,0);heading.focus({preventScroll:true});
    }
    previous=0;
    if(!points)resize();
    queue();
  }
  new ResizeObserver(resize).observe(canvas);
  window.addEventListener('hashchange',route);
  document.addEventListener('visibilitychange',()=>{previous=0;queue()});
  reduced.addEventListener('change',()=>{previous=0;queue()});
  route();
  document.fonts.load(nameFont,identity.textContent).then(()=>{measureName();queue()}).catch(()=>{});
})();
