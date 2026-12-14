const canvas=document.getElementById('ops-workbench');
if(canvas){
 const buttons=[...document.querySelectorAll('.workbench-tab')];
 const modes={
  fleet:{code:'FLEET-01',title:'Fleet allocation & dispatch',desc:'Vehicle readiness, driver assignment, dispatch release and movement follow-up.',steps:['Availability','Allocation','Dispatch','Tracking'],kind:'fleet'},
  freight:{code:'MOVE-02',title:'Freight movement lifecycle',desc:'Loading, transit updates, destination arrival, offloading and backload coordination.',steps:['Load','Dispatch','Transit','Offload'],kind:'freight'},
  compliance:{code:'CTRL-03',title:'Vehicle & driver compliance',desc:'Structured records for vehicle papers, driver credentials, inspections and safety-training follow-up.',steps:['Vehicle file','Driver file','Review','Follow-up'],kind:'compliance'},
  cost:{code:'COST-04',title:'Cost & standby reconciliation',desc:'Trip records, toll information, waiting periods and billing-support documentation.',steps:['Trip data','Toll log','Standby','Reconcile'],kind:'cost'}
 };
 function setMode(key){const m=modes[key];if(!m)return;buttons.forEach(b=>{const on=b.dataset.scene===key;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});document.getElementById('workbench-code').textContent=m.code;document.getElementById('workbench-title').textContent=m.title;document.getElementById('workbench-description').textContent=m.desc;document.getElementById('workbench-steps').innerHTML=m.steps.map((x,i)=>`${i?'<i></i>':''}<span>${x}</span>`).join('');if(window.setOpsWorkbenchMode)window.setOpsWorkbenchMode(key);}
 buttons.forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.scene)));
 (async()=>{try{
  const T=await import('https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js');
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);renderer.outputColorSpace=T.SRGBColorSpace;
  const scene=new T.Scene();const camera=new T.PerspectiveCamera(38,canvas.clientWidth/canvas.clientHeight,.1,100);camera.position.set(0,5.2,10.5);camera.lookAt(0,0,0);
  scene.add(new T.HemisphereLight(0xa9c9dd,0x071321,2));const light=new T.DirectionalLight(0xffd18a,2.2);light.position.set(4,8,5);scene.add(light);const teal=new T.PointLight(0x36bdb3,30,18);teal.position.set(-4,3,2);scene.add(teal);
  const root=new T.Group();scene.add(root);const gold=new T.MeshStandardMaterial({color:0xd5ad62,metalness:.62,roughness:.32,emissive:0x51330d,emissiveIntensity:.25}),cyan=new T.MeshStandardMaterial({color:0x3bbdb5,metalness:.5,roughness:.3,emissive:0x0c4643,emissiveIntensity:.35}),dark=new T.MeshStandardMaterial({color:0x17324b,metalness:.55,roughness:.42}),white=new T.MeshStandardMaterial({color:0xbac8d5,metalness:.4,roughness:.38});
  const floor=new T.Mesh(new T.PlaneGeometry(15,10),new T.MeshStandardMaterial({color:0x091a2a,metalness:.3,roughness:.8}));floor.rotation.x=-Math.PI/2;floor.position.y=-.55;root.add(floor);const grid=new T.GridHelper(14,28,0x31516a,0x183149);grid.position.y=-.53;root.add(grid);
  const groups={};function group(name){const g=new T.Group();root.add(g);groups[name]=g;return g;}
  function box(g,x,y,z,sx,sy,sz,mat){const m=new T.Mesh(new T.BoxGeometry(sx,sy,sz),mat);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;}
  function line(g,pts,mat=cyan){const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));const mesh=new T.Mesh(new T.TubeGeometry(curve,48,.025,8,false),mat);g.add(mesh);return mesh;}
  function node(g,x,y,z,mat=gold){const m=new T.Mesh(new T.SphereGeometry(.11,16,12),mat);m.position.set(x,y,z);g.add(m);return m;}
  // Fleet: yard bays, tractor and trailer, dispatch route nodes.
  {const g=group('fleet');for(let i=0;i<3;i++){box(g,-3+i*2.2,-.15,-1.7,1.5,.18,1.3,dark);box(g,-3+i*2.2,.12,-1.7,1.1,.05,.9,i===1?gold:cyan);}box(g,-1.5,.05,.4,1.0,.65,.62,white);box(g,-.15,-.04,.4,2.15,.48,.72,gold);for(let i=0;i<6;i++){const w=new T.Mesh(new T.CylinderGeometry(.16,.16,.12,20),dark);w.rotation.z=Math.PI/2;w.position.set(-1.8+(i%3)*.9,-.36,i<3?.05:.75);g.add(w);}line(g,[[-3,.1,2.3],[-1,.25,1.7],[1,.25,.9],[3,.25,.1]],gold);[[ -3,.1,2.3],[-1,.25,1.7],[1,.25,.9],[3,.25,.1]].forEach((p,i)=>node(g,...p,i===3?gold:cyan));}
  // Freight: dock, containers, ship-like deck and road route.
  {const g=group('freight');box(g,0,-.18,-.3,5.8,.28,2.2,dark);for(let i=0;i<3;i++){const x=-1.9+i*1.9;box(g,x,.42,-.35,1.65,1.05,1.65,i===1?gold:cyan);for(let k=0;k<5;k++)box(g,x-0.68+k*.34,.42,-1.19,.035,.92,.025,dark);}line(g,[[-3,.15,2.2],[-1,.3,1.5],[1,.3,.6],[3,.3,-.3]],gold);[[ -3,.15,2.2],[-1,.3,1.5],[1,.3,.6],[3,.3,-.3]].forEach(p=>node(g,...p));}
  // Compliance: document stacks and inspection checkpoints.
  {const g=group('compliance');for(let i=0;i<4;i++){box(g,-2.7+i*1.8,-.15,0,1.25,.18,1.45,dark);box(g,-2.7+i*1.8,.2,0,.9,.52,.08,i===3?gold:cyan);for(let j=0;j<3;j++)box(g,-3.0+i*1.8,.2+j*.12,.08,.42,.018,.018,white);}line(g,[[-3,.15,1.6],[-1,.15,1.6],[1,.15,1.6],[3,.15,1.6]],gold);for(let i=0;i<4;i++)node(g,-3+i*2,.2,1.6,i===3?gold:cyan);}
  // Cost: ledger columns, reconciliation balance and document nodes.
  {const g=group('cost');box(g,0,-.12,0,5.8,.22,3.2,dark);for(let i=0;i<5;i++){const h=.5+(i%3)*.35;box(g,-2.2+i*1.1,h/2-.02,-.25,.48,h,.48,i===4?gold:cyan);box(g,-2.2+i*1.1,h+.08,-.25,.62,.045,.62,white);}line(g,[[-2.8,.12,1.5],[-1.2,.12,1.5],[.3,.12,1.5],[2.8,.12,1.5]],gold);for(let i=0;i<4;i++)node(g,-2.8+i*1.85,.2,1.5,i===3?gold:cyan);}
  let active='fleet',px=0,py=0,tx=0,ty=0;Object.entries(groups).forEach(([k,g])=>g.visible=k===active);window.setOpsWorkbenchMode=(k)=>{active=k;Object.entries(groups).forEach(([name,g])=>g.visible=name===k);};
  canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*.6;ty=((e.clientY-r.top)/r.height-.3)*.35;},{passive:true});
  const resize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};new ResizeObserver(resize).observe(canvas);const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function animate(){if(!canvas.isConnected)return;px+=(tx-px)*.035;py+=(ty-py)*.035;root.rotation.y+=(px-root.rotation.y)*.025;if(!reduced)root.rotation.y+=.0012;root.rotation.x+=(py-root.rotation.x)*.025;renderer.render(scene,camera);requestAnimationFrame(animate);}animate();
 }catch(e){canvas.setAttribute('aria-label','3D operational model unavailable; workflow descriptions remain available.');canvas.style.background='radial-gradient(ellipse at center,rgba(56,147,153,.2),transparent 65%)';}}
 )();
}
