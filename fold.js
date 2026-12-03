'use strict';

function createFold(canvas) {
  const gl = canvas.getContext('webgl2', {alpha:false, antialias:true, powerPreference:'low-power', preserveDrawingBuffer:true});
  if (!gl) return () => {};
  const program = gl.createProgram();
  const sources = [
    [gl.VERTEX_SHADER, `#version 300 es
      in vec2 coordinate;
      uniform vec2 view;
      uniform float time, aspect, presence;
      out vec2 material;
      out vec3 surfaceNormal;
      out vec3 position;

      vec3 sheet(vec2 q) {
        float u = q.x, v = 2.0*q.y-1.0;
        float t = time*.34;
        float angle = .62 + u*5.73 + .19*sin(t*.73);
        vec2 axis = vec2(cos(angle),sin(angle));
        float fuller = .5+.5*cos(angle*1.8 + .35*sin(t));
        vec3 center = vec3(
          axis.x*(1.70+.28*fuller) + .23*sin(2.1*angle+t*.45),
          axis.y*(1.20+.31*fuller) + .14*sin(2.6*angle-t*.36),
          .64*sin(1.84*angle-t*.65) + .26*cos(3.5*angle+t*.3)
        );

        // One continuous open sheet, with a sharp seam across its width.
        float width = .46 + .54*fuller + .26*sin(3.14159*u);
        float twist = .67 + 1.09*sin(angle*1.43+t*.68) + .42*cos(angle*3.18-t*.39);
        float seam = v - .19*sin(angle*2.3+t*.52);
        float ridge = exp(-sqrt(seam*seam + .00010)*4.4);
        float pleat = .27*ridge + .24*v*v;
        float radial = v*width*cos(twist)-pleat*sin(twist);
        float height = v*width*sin(twist)+pleat*cos(twist);
        return center + vec3(axis*radial,height);
      }

      void main() {
        // Keep the centre mesh row on the moving crease.
        float angle = .62 + coordinate.x*5.73 + .19*sin(time*.34*.73);
        float crease = .5 + .095*sin(angle*2.3 + time*.34*.52);
        float side = 2.0*coordinate.y - 1.0;
        material = vec2(coordinate.x, crease + side*(side<0.0 ? crease : 1.0-crease));
        vec3 p = sheet(material);
        vec3 along = sheet(material+vec2(.001,0.0))-sheet(material-vec2(.001,0.0));
        vec3 across = sheet(material+vec2(0.0,.002))-sheet(material-vec2(0.0,.002));
        vec3 n = normalize(cross(along,across));

        // Rotate the view around the sheet instead of shifting a flat background.
        float turn = -.26 + .27*sin(time*.45) + view.x*.31 + (1.0-presence)*.49;
        float tilt = .16 + .18*sin(time*.32+.65) - view.y*.27;
        mat3 yaw = mat3(cos(turn),0.0,-sin(turn), 0.0,1.0,0.0, sin(turn),0.0,cos(turn));
        mat3 pitch = mat3(1.0,0.0,0.0, 0.0,cos(tilt),sin(tilt), 0.0,-sin(tilt),cos(tilt));
        position = pitch*yaw*p;
        surfaceNormal = pitch*yaw*n;
        float scale = min(.48,.47*aspect)*(.79+.21*presence);
        float depth = 1.0 - position.z*.155;
        vec2 offset = vec2(.28 + view.x*.041, -.024 + view.y*.036);
        gl_Position = vec4(position.xy*vec2(scale/aspect,scale)+offset*depth, -.17*position.z, depth);
      }
    `],
    [gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float;
      uniform float time, presence;
      uniform vec2 viewport;
      in vec2 material;
      in vec3 surfaceNormal;
      in vec3 position;
      out vec4 color;

      // Integral of a periodic thread mask, used to average subpixel fibres.
      float threadIntegral(float phase, float width) {
        return floor(phase)*width + min(fract(phase),width);
      }

      float filament(float at, float thickness) {
        float footprint = max(.002,fwidth(at));
        float width = 2.0*thickness;
        float start = at-.5+thickness-.5*footprint;
        float coverage = (threadIntegral(start+footprint,width)-threadIntegral(start,width))/footprint;
        return mix(coverage,width,smoothstep(.65,1.5,footprint));
      }

      float light(vec3 n, vec3 eye, vec3 direction, float sharpness) {
        return pow(max(0.0,dot(n,normalize(eye+normalize(direction)))),sharpness);
      }

      void main() {
        vec2 uv = material;
        vec3 normal = normalize(surfaceNormal);
        vec3 sight = normalize(vec3(0.0,0.0,6.9)-position);
        float facing = dot(normal,sight);
        normal *= facing<0.0?-1.0:1.0;
        float grazing = pow(clamp(1.0-abs(facing),0.0,1.0),2.7);
        float broad = light(normal,sight,vec3(-.75,.82,.84),6.0);
        float key = light(normal,sight,vec3(-.54,.90,.78),31.0);
        float strip = light(normal,sight,vec3(.91,-.42,.89),19.0);

        float lengthwise = filament(uv.y*112.0 + .6*sin(uv.x*14.0-time*.42),.071);
        float crossing = filament(uv.y*102.0 + uv.x*13.0,.048);
        float density = lengthwise*.75+crossing*.25;
        float rim = pow(abs(uv.y*2.0-1.0),29.0);
        float lip = 1.0-smoothstep(0.0,.009,min(uv.x,1.0-uv.x));
        float ends = .42+.58*smoothstep(0.0,.12,min(uv.x,1.0-uv.x));
        vec2 screen = gl_FragCoord.xy/viewport;
        float edge = smoothstep(0.0,.13,screen.x)*(1.0-smoothstep(.92,1.0,screen.y));
        float navY = viewport.x/viewport.y<.9?.35:.31;
        float navGap = .70+.30*smoothstep(.009,.073,abs(screen.y-navY));
        float dither = fract(sin(dot(gl_FragCoord.xy,vec2(27.17,81.93)))*43758.54)-.5;
        float sheen = .015+.14*broad+.36*key+.18*strip+.058*grazing;
        float luma = (sheen+density*(.096+.26*key+.13*grazing)+rim*(.035+.15*broad)+lip*.04)*ends;
        luma = (luma+dither*.016)*edge*navGap*presence;
        color = vec4(vec3(luma),1.0);
      }
    `]
  ];
  for (const [type, source] of sources) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn('Fold shader could not compile:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      return () => {};
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Fold shader could not link:', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return () => {};
  }
  gl.useProgram(program);

  const cols = 184, rows = 64;
  const coordinates = new Float32Array((cols+1)*(rows+1)*2);
  const triangles = new Uint16Array(cols*rows*6);
  for (let y=0; y<=rows; y++) {
    for (let x=0; x<=cols; x++) {
      const point = y*(cols+1)+x;
      coordinates[point*2] = x/cols;
      coordinates[point*2+1] = y/rows;
      if (x===cols || y===rows) continue;
      const below = point+cols+1;
      triangles.set([point,point+1,below,point+1,below+1,below],(y*cols+x)*6);
    }
  }
  const vertices = gl.createBuffer(), indices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
  gl.bufferData(gl.ARRAY_BUFFER,coordinates,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,triangles,gl.STATIC_DRAW);
  const attribute = gl.getAttribLocation(program,'coordinate');
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0);
  const uniform = Object.fromEntries(['view','time','aspect','viewport','presence'].map(name=>[name,gl.getUniformLocation(program,name)]));
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,1);

  let lastRatio=0,lastWidth=0,lastHeight=0,lastTime=-1,lastX=0,lastY=0,lastPresence=-1;
  return (width,height,time,x,y,presence)=>{
    if (gl.isContextLost()) return;
    const pixelRatio = window.devicePixelRatio || 1;
    const sizeChanged = width!==lastWidth || height!==lastHeight || pixelRatio!==lastRatio;
    if (!sizeChanged && time===lastTime && x===lastX && y===lastY && presence===lastPresence) return;
    if (sizeChanged) {
      // Supersample ordinary displays and bound framebuffer cost on large monitors.
      const resolution = Math.min(Math.max(1.5,pixelRatio),2,Math.sqrt(8294400/(width*height)));
      lastRatio=pixelRatio;
      canvas.width=Math.max(1, Math.round(width*resolution));
      canvas.height=Math.max(1, Math.round(height*resolution));
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(uniform.viewport,canvas.width,canvas.height);
      gl.uniform1f(uniform.aspect,width/height);
      lastWidth=width;lastHeight=height;
    }
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if (presence>0) {
      gl.uniform2f(uniform.view,x,y);
      gl.uniform1f(uniform.time,time);
      gl.uniform1f(uniform.presence,presence);
      gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
    }
    lastTime=time;lastX=x;lastY=y;lastPresence=presence;
  };
}
