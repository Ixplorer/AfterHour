import * as T from './three.mjs';

export const lensVertex = `
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}
`;

export const lensFragment = `
 uniform sampler2D sceneColor;
 uniform sampler2D sceneDepth;
 uniform vec2 pixel;
 uniform vec2 clipRange;
 uniform float focus;
 varying vec2 vUv;
 float zDistance(vec2 p){
   float d=texture2D(sceneDepth, p).r;
   return (clipRange.x*clipRange.y)/(clipRange.y-d*(clipRange.y-clipRange.x));
 }
 vec4 tap(vec2 p,vec4 base){
   vec4 c=texture2D(sceneColor,clamp(p,vec2(0.0),vec2(1.0)));
   return mix(base,c,min(1.0,c.a*1.6));
 }
 vec3 glowExtract(vec3 c){
   float lum=max(c.r,max(c.g,c.b));
   return c*smoothstep(0.66,0.98,lum);
 }
 void main(){
   vec4 base=texture2D(sceneColor,vUv);
   float z=zDistance(vUv);
   float circle=max(smoothstep(focus+26.0,focus+118.0,z),
      (1.0-smoothstep(focus*0.16,focus*0.52,z))*0.45);
   vec2 r=pixel*(circle*2.45);
   vec2 d=r*0.707;
   vec4 c1=tap(vUv+vec2(r.x,0.0),base);
   vec4 c2=tap(vUv-vec2(r.x,0.0),base);
   vec4 c3=tap(vUv+vec2(0.0,r.y),base);
   vec4 c4=tap(vUv-vec2(0.0,r.y),base);
   vec4 c5=tap(vUv+vec2(d.x,d.y),base);
   vec4 c6=tap(vUv+vec2(-d.x,d.y),base);
   vec4 c7=tap(vUv+vec2(d.x,-d.y),base);
   vec4 c8=tap(vUv+vec2(-d.x,-d.y),base);
   vec4 soft=(base*2.0+c1+c2+c3+c4+c5*0.75+c6*0.75+c7*0.75+c8*0.75)/9.0;

   // Single-pass warm halation / bloom on bright headlights, bulbs, and chrome glints.
   vec2 b=pixel*4.5;
   vec3 bloom=(glowExtract(texture2D(sceneColor,clamp(vUv+vec2(b.x,0.0),0.0,1.0)).rgb)
              +glowExtract(texture2D(sceneColor,clamp(vUv-vec2(b.x,0.0),0.0,1.0)).rgb)
              +glowExtract(texture2D(sceneColor,clamp(vUv+vec2(0.0,b.y),0.0,1.0)).rgb)
              +glowExtract(texture2D(sceneColor,clamp(vUv-vec2(0.0,b.y),0.0,1.0)).rgb)
              +glowExtract(texture2D(sceneColor,clamp(vUv+vec2(b.x,b.y)*0.7,0.0,1.0)).rgb)
              +glowExtract(texture2D(sceneColor,clamp(vUv-vec2(b.x,b.y)*0.7,0.0,1.0)).rgb))*0.167;

   vec2 centered=vUv-0.5;
   float vig=1.0-dot(centered,centered)*0.22;
   vec3 color=(mix(base.rgb,soft.rgb,circle*0.74)+bloom*0.28)*vig;
   gl_FragColor=vec4(color,base.a);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }
`;

export function makeMiniatureLens(renderer, host) {
  const capable = Boolean(renderer.isWebGLRenderer && renderer.capabilities?.isWebGL2);
  const coarse = globalThis.matchMedia?.('(pointer:coarse)').matches ?? false;
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches ?? false;
  let target = null;
  let pass = null;
  let shader = null;
  let avg = 16.7;
  let observed = 0;
  let low = 0;
  let blocked = false;
  let active = false;
  const passCamera = new T.Camera();
  host.dataset.renderQuality = capable ? 'direct' : 'canvas';
  const change = on => {
    if (active === on) return;
    active = on;
    host.dataset.renderQuality = on ? 'miniature' : 'direct';
    if (!on) {
      target?.dispose();
      target?.depthTexture?.dispose();
      target = null;
    }
  };
  const metrics = new T.Vector2();
  function submit(scene, camera, seconds, focus = 19, eligible = true) {
    // Warm up using the direct path, opt in only when there is frame-time headroom.
    if (capable && !coarse && !reduced && eligible && seconds > 0 && seconds < 0.11) {
      avg = avg * 0.95 + seconds * 1000 * 0.05;
      observed++;
      if (active && observed > 150) {
        low = avg > 19.4 ? low + 1 : Math.max(0, low - 2);
        if (low > 68) {
          blocked = true;
          change(false);
        }
      }
      if (!active && !blocked && observed >= 48 && observed < 300 && avg < 17.6) change(true);
    }
    if (!active || !eligible) {
      renderer.render(scene, camera);
      return;
    }
    renderer.getDrawingBufferSize(metrics);
    if (!target) {
      const samples = renderer.capabilities?.maxSamples ? Math.min(4, renderer.capabilities.maxSamples) : 0;
      target = new T.WebGLRenderTarget(metrics.x, metrics.y, {minFilter: T.LinearFilter, magFilter: T.LinearFilter, samples});
      target.depthTexture = new T.DepthTexture(metrics.x, metrics.y, T.UnsignedIntType);
    } else if (metrics.x !== target.width || metrics.y !== target.height) {
      target.setSize(metrics.x, metrics.y);
    }
    if (!shader) {
      shader = new T.ShaderMaterial({
        vertexShader: lensVertex,
        fragmentShader: lensFragment,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          sceneColor: {value: null},
          sceneDepth: {value: null},
          pixel: {value: new T.Vector2()},
          clipRange: {value: new T.Vector2()},
          focus: {value: focus},
        },
      });
      pass = new T.Scene();
      pass.add(new T.Mesh(new T.PlaneGeometry(2, 2), shader));
    }
    const u = shader.uniforms;
    u.sceneColor.value = target.texture;
    u.sceneDepth.value = target.depthTexture;
    u.pixel.value.set(1 / metrics.x, 1 / metrics.y);
    u.clipRange.value.set(camera.near, camera.far);
    u.focus.value = focus;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(pass, passCamera);
  }
  return {render: submit};
}
