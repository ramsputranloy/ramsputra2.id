import * as THREE from 'three';

export function mountSculpture(canvas, toggle) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let playing=!reduced, dragging=false, lastX=0, lastY=0, frame=0, visible=true;
  const rotation=new THREE.Euler(.3,-.42,-.38);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(39,1,.1,50);
  camera.position.z=6.15;
  const form=new THREE.Group();
  scene.add(form);
  const coreGeometry=new THREE.TorusKnotGeometry(1.08,.33,360,32,2,3);
  const coreMaterial=new THREE.MeshStandardMaterial({color:0x63371f,metalness:.65,roughness:.36});
  form.add(new THREE.Mesh(coreGeometry,coreMaterial));
  const strands=matchMedia('(max-width: 720px)').matches?60:96;
  const skin=new THREE.TorusKnotGeometry(1.08,.333,360,strands,2,3);
  const pos=skin.attributes.position, normals=skin.attributes.normal;
  const vertices=[], colors=[];
  const copper=new THREE.Color(0xf4ad73);
  const light=new THREE.Vector3(-.45,.8,1).normalize();
  const n=new THREE.Vector3();
  for(let j=0;j<strands;j++) for(let i=0;i<360;i++) {
    for(const k of [i*(strands+1)+j,(i+1)*(strands+1)+j]) {
      vertices.push(pos.getX(k),pos.getY(k),pos.getZ(k));
      n.fromBufferAttribute(normals,k);
      const brightness=.26+Math.max(0,n.dot(light))*.95;
      colors.push(copper.r*brightness,copper.g*brightness,copper.b*brightness);
    }
  }
  const linesGeometry=new THREE.BufferGeometry();
  linesGeometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  linesGeometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const linesMaterial=new THREE.LineBasicMaterial({vertexColors:true});
  form.add(new THREE.LineSegments(linesGeometry,linesMaterial));
  scene.add(new THREE.AmbientLight(0xffdfbb,1.15));
  const key=new THREE.DirectionalLight(0xffc490,3.2);
  key.position.set(-3,4,5); scene.add(key);
  const rim=new THREE.DirectionalLight(0xf5a563,2.2);
  rim.position.set(3,-2,-3); scene.add(rim);
  let renderer=null, ctx=null;
  try {
    renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
      renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.4),1.8));
    renderer.setClearColor(0x000000,0);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
  } catch {
    const replacement=canvas.cloneNode();
    canvas.replaceWith(replacement); canvas=replacement;
    ctx=canvas.getContext('2d');
  }
  const abort=new AbortController(), options={signal:abort.signal};
  function resize() {
    const {width,height}=canvas.getBoundingClientRect();
    if(!width || !height) return;
    camera.aspect=width/height; camera.updateProjectionMatrix();
    if(renderer) renderer.setSize(width,height,false);
    else { canvas.width=width; canvas.height=height; }
    draw();
  }
  function draw() {
    form.rotation.copy(rotation);
    if(renderer) { renderer.render(scene,camera); return; }
    if(!ctx) return;
    const w=canvas.width,h=canvas.height, v=new THREE.Vector3(), projected=[];
    ctx.clearRect(0,0,w,h);
    form.updateMatrixWorld();
    camera.updateMatrixWorld();
    for(let j=0;j<strands;j+=2) {
      let previous=null;
      for(let i=0;i<=360;i+=2) {
        const k=i*(strands+1)+j;
        v.fromBufferAttribute(pos,k).applyMatrix4(form.matrixWorld);
        const z=v.z; v.project(camera);
        const point=[(v.x*.5+.5)*w,(-v.y*.5+.5)*h,z];
        if(previous) projected.push({a:previous,b:point,z:(previous[2]+z)/2});
        previous=point;
      }
    }
    projected.sort((a,b)=>b.z-a.z);
    ctx.lineWidth=1.15;
    for(const {a,b,z} of projected) {
      const l=Math.max(30,Math.min(200,190-(z-.95)*160));
      ctx.strokeStyle=`rgb(${l},${l*.61},${l*.36})`;
      ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke();
    }
  }
  let last=0;
  function tick(t) {
    const dt=Math.min(t-last,50); last=t;
    if(visible && playing && !dragging) { rotation.y+=dt*.00016; draw(); }
    frame=requestAnimationFrame(tick);
  }
  function updateToggle() {
    toggle.setAttribute('aria-pressed',String(playing));
    toggle.textContent=playing?'Pause motion':'Play motion';
  }
  toggle.addEventListener('click',()=>{playing=!playing;updateToggle();draw();},options);
  canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);},options);
  canvas.addEventListener('pointermove',e=>{
    if(!dragging) return;
    rotation.y+=(e.clientX-lastX)*.008; rotation.x+=(e.clientY-lastY)*.008;
    lastX=e.clientX;lastY=e.clientY;draw();
  },options);
  for(const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event,()=>{dragging=false;},options);
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    if(e.key==='ArrowLeft') rotation.y-=.1;
    if(e.key==='ArrowRight') rotation.y+=.1;
    if(e.key==='ArrowUp') rotation.x-=.1;
    if(e.key==='ArrowDown') rotation.x+=.1;
    draw();
  },options);
  const observer=new ResizeObserver(resize); observer.observe(canvas);
  const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;}); intersection.observe(canvas);
  updateToggle(); resize(); frame=requestAnimationFrame(tick);
  return ()=>{cancelAnimationFrame(frame);abort.abort();observer.disconnect();intersection.disconnect();renderer?.dispose();coreGeometry.dispose();skin.dispose();linesGeometry.dispose();coreMaterial.dispose();linesMaterial.dispose();};
}
