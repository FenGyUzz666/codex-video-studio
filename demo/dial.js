window.createDial = function (THREE, canvas) {
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true, preserveDrawingBuffer: true});
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(), dial = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(23.7, 1, 0.1, 20);
  camera.position.z = 6;
  scene.add(dial);

  // A stationary studio reflected in the moving, turned aluminium housing.
  const vertexShader = `
    varying vec3 N, V, P;
    varying vec2 tex;
    void main(){
      vec4 pos = modelViewMatrix * vec4(position,1.);
      N = normalMatrix * normal;
      V = -pos.xyz;
      P = position;
      tex = uv;
      gl_Position = projectionMatrix * pos;
    }`;
  const metal = `
    varying vec3 N, V, P;
    varying vec2 tex;
    uniform float finish;
    float panel(float x,float w) { return exp(-x*x/(w*w)); }
    void main(){
      vec3 n = normalize(N), v = normalize(V);
      vec3 r = reflect(-v,n);
      float s = r.x - .36*r.y + .16*r.z;
      float l = .55 + .14*n.y + .09*r.y + .15*max(0.,-n.x);
      l += .36*panel(s+.47,.34) + .32*panel(s-.76,.23);
      l -= .26*panel(s-.27,.27) + .24*panel(r.y+.76,.19);
      l += .13*panel(r.y+.97,.09) + .14*panel(s+.11,.06);
      float lathe = length(P.xz)*3200.;
      l += .028*sin(lathe)*(1.-smoothstep(1.,4.,fwidth(lathe)));
      float a = tex.x*6.2831853*224.;
      float grip = smoothstep(-.115,-.102,P.y)*(1.-smoothstep(.140,.153,P.y));
      float ribs = (cos(a)+.5*sin(2.*a))*(1.-smoothstep(1.,4.,fwidth(a)));
      if (finish == 1.) l += grip*(.094*ribs-.036);
      if (finish == 2.) l = .042 + l*.125;
      if (finish == 3.) l = .19 + l*.85;
      gl_FragColor = vec4(vec3(l)*mix(vec3(.94,.97,1.),vec3(1.02,1.,.96),smoothstep(.24,.92,l)),1.);
    }`;
  function turn(finish, profile) {
    const geo = new THREE.LatheGeometry(profile.map(([r,z]) => new THREE.Vector2(r,z)), 240);
    const mat = new THREE.ShaderMaterial({vertexShader, fragmentShader: metal, uniforms: {finish: {value:finish}}});
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = Math.PI / 2;
    dial.add(mesh);
  }
  turn(2, [[0,-.268],[.89,-.268],[.93,-.255],[.934,-.23],[.934,-.205]]);
  turn(0, [[.925,-.24],[.961,-.238],[.978,-.23],[.986,-.215],[.986,-.17],[.982,-.164],[.965,-.163]]);
  turn(2, [[.965,-.164],[.975,-.163],[.975,-.141],[.97,-.14]]);
  turn(1, [[.963,-.145],[.987,-.144],[.998,-.133],[1,-.123],[1,.16],[.999,.17],[.996,.18],[.984,.195]]);
  turn(3, [[.984,.195],[.964,.211],[.96,.212]]);
  turn(0, [[.96,.212],[.951,.212],[.948,.209],[.945,.212],[.895,.212],[.889,.211],[.88,.2],[.878,.187]]);
  turn(2, [[.879,.185],[.878,.2],[.873,.207],[.862,.209],[.852,.206],[.848,.194]]);

  // Paint the fixed markings once and refresh only the changing digits.
  const face = document.createElement('canvas');
  face.width = face.height = 1536;
  const ctx = face.getContext('2d');
  ctx.translate(768,768);
  ctx.fillStyle = '#121517';
  ctx.fillRect(-768,-768,1536,1536);
  for (let i = 0; i < 120; i++) {
    const major = i % 10 === 0, minor = i % 2 === 0;
    ctx.fillStyle = major ? '#e2e1da' : minor ? '#979999' : '#56595b';
    const w = major ? 6 : minor ? 3.5 : 2;
    ctx.fillRect(-w/2,-649,w,major ? 43 : minor ? 24 : 12);
    ctx.rotate(Math.PI/60);
  }
  ctx.textAlign = 'center';
  ctx.font = '600 49px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#c2c4c3';
  ctx.fillText('A R C   0 1',0,-282);
  ctx.fillStyle = '#ff5b31';
  ctx.beginPath();
  ctx.arc(0,294,12,0,Math.PI*2);
  ctx.fill();
  const uniforms = {art:{value:new THREE.CanvasTexture(face)}, sweep:{value:0}};
  const glass = new THREE.ShaderMaterial({vertexShader, uniforms, fragmentShader:`
    uniform sampler2D art;
    uniform float sweep;
    varying vec2 tex;
    varying vec3 V;
    void main(){
      vec2 p = tex*2.-1.;
      float d = length(p);
      vec3 c = texture2D(art,tex).rgb;
      float h = p.y+.48*p.x+.5*normalize(V).x;
      c += vec3(.93,.97,1.)*(.065*smoothstep(-.26,1.,h)+.026*smoothstep(.12,.18,h));
      c *= 1.-.43*smoothstep(.94,1.,d);
      float ring = abs(d-.905);
      float aa = max(.001,fwidth(d)*.6);
      c = mix(c,vec3(.24,.25,.25),1.-smoothstep(.010-aa,.010+aa,ring));
      float angle = atan(p.x,p.y);
      float dist = length(p-.905*vec2(sin(sweep),cos(sweep)));
      if (angle >= 0. && angle <= sweep) dist = ring;
      dist = min(dist,length(p-vec2(0.,.905)));
      c += vec3(.21,.037,.004)*exp(-dist*38.);
      c = mix(c,vec3(1.,.31,.115),1.-smoothstep(.016-aa,.016+aa,dist));
      gl_FragColor = vec4(c,1.);
    }`});
  const screen = new THREE.Mesh(new THREE.CircleGeometry(.854,240),glass);
  screen.position.z = .2;
  dial.add(screen);

  function ease(t) {
    const x = Math.min(1,Math.max(0,t));
    return x*x*(3-2*x);
  }
  let shown = -1;
  return function draw(time) {
    const a = ease(time/3.3), b = ease((time-3.3)/2.45), c = ease((time-6.7)/2.55);
    dial.rotation.set(-.38+.12*a+.235*b-.31*c, -1.16+.47*a+.67*b-.55*c, .07-.05*a-.02*b-.035*c, 'YXZ');
    const progress = ease((time-3.3)/3.22);
    uniforms.sweep.value = (Math.PI*2*25/60)*progress;
    const count = Math.round(25*progress);
    if (count !== shown) {
      ctx.fillStyle = '#121517';
      ctx.fillRect(-510,-204,1020,380);
      ctx.fillStyle = '#f8f7f1';
      ctx.font = '400 344px "Segoe UI", Arial, sans-serif';
      ctx.fillText(String(count).padStart(2,'0')+':00',0,112);
      uniforms.art.value.needsUpdate = true;
      shown = count;
    }
    renderer.render(scene,camera);
  };
};
