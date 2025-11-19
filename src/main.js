import * as THREE from 'three';
import './style.css';
import musicUrl from './path-in-the-woods-gentle-guitar-419728.mp3';

// --- CONFIGURATION ---
const WORLD_SIZE = 150; 
const BOUNDARY = 70;    
const PLAYER_SPEED = 0.11;

// --- AUDIO ---
const bgm = new Audio(musicUrl);
bgm.loop = true;
bgm.volume = 0.4;

const musicBtn = document.getElementById('music-toggle');
let isMusicPlaying = false;

musicBtn.addEventListener('click', () => {
    if (isMusicPlaying) {
        bgm.pause();
        musicBtn.innerText = '🔇';
        isMusicPlaying = false;
    } else {
        bgm.play().catch(e => console.warn("Audio play failed:", e));
        musicBtn.innerText = '🔊';
        isMusicPlaying = true;
    }
});

// --- TERRAIN MATH ---
function getTerrainHeight(x, z) {
    // Large rolling hills
    let h = Math.sin(x * 0.1) * Math.cos(z * 0.1) * 1.5; 
    // Smaller bumps for texture
    h += Math.sin(x * 0.3 + z * 0.2) * 0.3;
    return h;
}

// --- SCENE SETUP ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcce0da);
scene.fog = new THREE.FogExp2(0xcce0da, 0.022); 

const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000);
camera.position.set(20, 20, 20); 

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

function onResize() {
    const d = 6.5; 
    const aspect = window.innerWidth / window.innerHeight;
    camera.left = -d * aspect;
    camera.right = d * aspect;
    camera.top = d;
    camera.bottom = -d;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', onResize);
onResize();

// LIGHTS
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x3a4d31, 0.6); 
scene.add(hemiLight);
const dirLight = new THREE.DirectionalLight(0xfff5e6, 1.1); 
dirLight.position.set(30, 50, 30); 
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048; dirLight.shadow.mapSize.height = 2048;
dirLight.shadow.camera.left = -40; dirLight.shadow.camera.right = 40;
dirLight.shadow.camera.top = 40; dirLight.shadow.camera.bottom = -40;
scene.add(dirLight);

// MATERIALS
const mats = {
    ground: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.8 }),
    path: new THREE.MeshStandardMaterial({ color: 0x968568, flatShading: true, side: THREE.DoubleSide }), 
    water: new THREE.MeshStandardMaterial({ color: 0x6aa2b8, flatShading: true, roughness: 0.1, metalness: 0.3 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x5c4d3c, flatShading: true }),
    woodLight: new THREE.MeshStandardMaterial({ color: 0x8b7e65, flatShading: true }),
    pine: new THREE.MeshStandardMaterial({ color: 0x2d4c1e, flatShading: true }),
    birchTrunk: new THREE.MeshStandardMaterial({ color: 0xe3e6d5, flatShading: true }),
    birchLeaf: new THREE.MeshStandardMaterial({ color: 0x8da85e, flatShading: true }),
    fern: new THREE.MeshStandardMaterial({ color: 0x4a6b30, flatShading: true, side: THREE.DoubleSide }),
    berry: new THREE.MeshStandardMaterial({ color: 0x8a2b2b, flatShading: true }),
    flowerWhite: new THREE.MeshStandardMaterial({ color: 0xf0f0f0, flatShading: true }),
    skin: new THREE.MeshStandardMaterial({ color: 0xffccaa, flatShading: true }),
    coatGuy: new THREE.MeshStandardMaterial({ color: 0x222222, flatShading: true }), // Black
    coatGirl: new THREE.MeshStandardMaterial({ color: 0x888888, flatShading: true }), // Grey
    pants: new THREE.MeshStandardMaterial({ color: 0x2a3b4c, flatShading: true }),
    deer: new THREE.MeshStandardMaterial({ color: 0x8b5a2b, flatShading: true }),
    bear: new THREE.MeshStandardMaterial({ color: 0x4a3728, flatShading: true }),
    antler: new THREE.MeshStandardMaterial({ color: 0xf0e6d2, flatShading: true }),
    catBlack: new THREE.MeshStandardMaterial({ color: 0x222222, flatShading: true }),
    catOrange: new THREE.MeshStandardMaterial({ color: 0xd98841, flatShading: true }),
    signBoard: new THREE.MeshStandardMaterial({ color: 0x4a3c2a, flatShading: true }),
    signPaper: new THREE.MeshStandardMaterial({ color: 0xfffbf0, flatShading: true }),
};

// --- WORLD GENERATION ---

// 1. Ground
const groundGeo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, 100, 100);
const pos = groundGeo.attributes.position;
const colors = [];
const cDirt = new THREE.Color(0x5c5343); 
const cGrass = new THREE.Color(0x5a7046); 
const cMoss = new THREE.Color(0x3e5230); 

for(let i=0; i<pos.count; i++){
    const x = pos.getX(i);
    const y = pos.getY(i); 
    pos.setZ(i, getTerrainHeight(x, y));

    const r = Math.random();
    if(r > 0.85) colors.push(cDirt.r, cDirt.g, cDirt.b);
    else if (r > 0.4) colors.push(cGrass.r, cGrass.g, cGrass.b);
    else colors.push(cMoss.r, cMoss.g, cMoss.b);
}
groundGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
groundGeo.computeVertexNormals();
const ground = new THREE.Mesh(groundGeo, mats.ground);
ground.rotation.x = -Math.PI/2;
ground.receiveShadow = true;
scene.add(ground);

// 2. Path
const pathPoints = [];
for (let i = 0; i <= 250; i++) {
    const z = -75 + (i * 0.6); 
    const x = Math.sin(i * 0.04) * 12 + (Math.cos(i * 0.03) * 6);
    pathPoints.push(new THREE.Vector3(x, 0, z));
}
const pathCurve = new THREE.CatmullRomCurve3(pathPoints);

const pathSegments = 500; 
const pathWidth = 1.5;
const pathPositions = [];
const pathIndices = [];

for (let i = 0; i <= pathSegments; i++) {
    const t = i / pathSegments;
    const pt = pathCurve.getPoint(t);
    const tangent = pathCurve.getTangent(t).normalize();
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    
    const vLeft = new THREE.Vector3().copy(pt).addScaledVector(normal, pathWidth);
    const vRight = new THREE.Vector3().copy(pt).addScaledVector(normal, -pathWidth);

    vLeft.y = getTerrainHeight(vLeft.x, vLeft.z) + 0.03;
    vRight.y = getTerrainHeight(vRight.x, vRight.z) + 0.03;

    pathPositions.push(vLeft.x, vLeft.y, vLeft.z);
    pathPositions.push(vRight.x, vRight.y, vRight.z);

    if (i < pathSegments) {
        const base = i * 2;
        pathIndices.push(base, base + 1, base + 2);
        pathIndices.push(base + 1, base + 3, base + 2);
    }
}

const customPathGeo = new THREE.BufferGeometry();
customPathGeo.setAttribute('position', new THREE.Float32BufferAttribute(pathPositions, 3));
customPathGeo.setIndex(pathIndices);
customPathGeo.computeVertexNormals();

const pathMesh = new THREE.Mesh(customPathGeo, mats.path);
pathMesh.receiveShadow = true;
scene.add(pathMesh);

// 3. Info Board
const boardGroup = new THREE.Group();
const startP = pathCurve.getPoint(0.05); 
boardGroup.position.set(startP.x + 3.5, getTerrainHeight(startP.x+3.5, startP.z), startP.z);

const legGeo = new THREE.BoxGeometry(0.15, 2, 0.15);
const leg1 = new THREE.Mesh(legGeo, mats.wood); leg1.position.set(-0.6, 1, 0);
const leg2 = new THREE.Mesh(legGeo, mats.wood); leg2.position.set(0.6, 1, 0);
boardGroup.add(leg1, leg2);
const boardM = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 0.1), mats.signBoard);
boardM.position.set(0, 1.8, 0);
boardGroup.add(boardM);
const paper = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.12), mats.signPaper);
paper.position.set(0, 1.8, 0);
boardGroup.add(paper);
boardGroup.rotation.y = -0.5;
boardGroup.userData = { type: 'sign' };
scene.add(boardGroup);

// --- ASSET HELPERS ---
function placeOnGround(mesh, x, z, yOffset=0) {
    const y = getTerrainHeight(x, z);
    mesh.position.set(x, y + yOffset, z);
    scene.add(mesh);
    return mesh;
}

function createBigPuddle(x, z) {
    const pts = [];
    const radius = 2.5 + Math.random() * 2.0;
    for(let i=0; i<8; i++){
        const ang = (i/8)*Math.PI*2;
        const r = radius * (0.6 + Math.random()*0.5);
        pts.push(new THREE.Vector2(Math.cos(ang)*r, Math.sin(ang)*r));
    }
    const shape = new THREE.Shape(pts);
    const geo = new THREE.ShapeGeometry(shape);
    const mesh = new THREE.Mesh(geo, mats.water);
    mesh.rotation.x = -Math.PI/2;
    placeOnGround(mesh, x, z, 0.08);
}

function createBench(x, z, rot) {
    const g = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2, 0.1, 0.6), mats.woodLight);
    seat.position.y = 0.6; g.add(seat);
    const legG = new THREE.BoxGeometry(0.15, 0.6, 0.5);
    const l1 = new THREE.Mesh(legG, mats.wood); l1.position.set(-0.8, 0.3, 0);
    const l2 = new THREE.Mesh(legG, mats.wood); l2.position.set(0.8, 0.3, 0);
    g.add(l1, l2);
    g.rotation.y = rot;
    placeOnGround(g, x, z, 0);
}

function createBirchTree(x, z, scale) {
    const group = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 4, 5), mats.birchTrunk);
    trunk.scale.set(scale, scale, scale);
    trunk.position.y = 2 * scale;
    trunk.castShadow = true; group.add(trunk);

    for(let i=0; i<3; i++) {
        const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8), mats.birchLeaf);
        foliage.scale.set(scale, scale, scale);
        foliage.position.y = (3 + i) * scale;
        foliage.position.x = (Math.random()-0.5) * 0.5;
        foliage.position.z = (Math.random()-0.5) * 0.5;
        foliage.castShadow = true; group.add(foliage);
    }
    placeOnGround(group, x, z);
}

function createWildFlowers(x, z) {
    const group = new THREE.Group();
    for(let i=0; i<3; i++) {
        const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.1), mats.flowerWhite);
        flower.position.set((Math.random()-0.5)*0.5, 0.3 + Math.random()*0.2, (Math.random()-0.5)*0.5);
        group.add(flower);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,flower.position.y, 3), mats.fern);
        stem.position.set(flower.position.x, flower.position.y/2, flower.position.z);
        group.add(stem);
    }
    placeOnGround(group, x, z);
}

// --- ANIMALS ---
const interactables = []; 
const bears = [];

function createSleepingBear(x, z) {
    const group = new THREE.Group();
    const mesh = new THREE.Group(); 
    group.add(mesh);

    // Scaled Down Body (Smaller)
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0), mats.bear);
    body.scale.set(1.3, 0.7, 1.0); 
    body.castShadow = true;
    mesh.add(body);

    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5), mats.bear);
    head.position.set(1.0, -0.2, 0);
    head.castShadow = true;
    mesh.add(head);

    const earGeo = new THREE.ConeGeometry(0.12, 0.15, 4);
    const e1 = new THREE.Mesh(earGeo, mats.bear);
    e1.position.set(0.25, 0.4, 0.25); e1.rotation.z = -0.5; head.add(e1);
    const e2 = new THREE.Mesh(earGeo, mats.bear);
    e2.position.set(0.25, 0.4, -0.25); e2.rotation.z = -0.5; head.add(e2);

    group.rotation.y = Math.random() * Math.PI * 2;
    
    group.userData = { type: 'animal', name: 'bear', text: 'Zzzz...' };
    interactables.push(group);
    bears.push(mesh); 

    placeOnGround(group, x, z, 0.4);
}

class Animal {
    constructor(type) {
        this.group = new THREE.Group();
        this.mesh = new THREE.Group();
        this.group.add(this.mesh);
        this.type = type;
        this.buildBody();
        this.group.userData = { type: 'animal', name: type };
        interactables.push(this.group);
        this.state = 'idle';
        this.timer = 0;
        this.target = new THREE.Vector3();
        const x = (Math.random()-0.5)*90; 
        const z = (Math.random()-0.5)*90;
        placeOnGround(this.group, x, z, 0);
    }

    buildBody() {
        if (this.type === 'deer') {
            const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.9), mats.deer);
            body.position.y = 0.8; body.castShadow = true; this.mesh.add(body);
            const neck = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.6, 0.2), mats.deer);
            neck.position.set(0, 1.2, 0.4); neck.rotation.x = -0.3; this.mesh.add(neck);
            this.head = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.45), mats.deer);
            this.head.position.set(0, 1.55, 0.65); this.mesh.add(this.head);
            const antGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.6);
            const a1 = new THREE.Mesh(antGeo, mats.antler); a1.position.set(-0.15, 0.4, -0.1); a1.rotation.z = 0.5;
            const a2 = new THREE.Mesh(antGeo, mats.antler); a2.position.set(0.15, 0.4, -0.1); a2.rotation.z = -0.5;
            this.head.add(a1, a2);
            const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.1), mats.antler);
            tail.position.set(0, 0.8, -0.5); tail.rotation.x = 0.5; this.mesh.add(tail);
            const legGeo = new THREE.CylinderGeometry(0.07, 0.05, 0.8);
            [[-0.2, 0.3], [0.2, 0.3], [-0.2, -0.3], [0.2, -0.3]].forEach(p => {
                const l = new THREE.Mesh(legGeo, mats.deer);
                l.position.set(p[0], 0.4, p[1]); this.mesh.add(l);
            });
        } else if (this.type === 'cat') {
            const mat = Math.random()>0.5 ? mats.catBlack : mats.catOrange;
            const body = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.5), mat);
            body.position.y = 0.25; body.castShadow = true; this.mesh.add(body);
            const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), mat);
            head.position.set(0, 0.45, 0.3); this.mesh.add(head);
            const ear = new THREE.ConeGeometry(0.05, 0.1, 4);
            const e1 = new THREE.Mesh(ear, mat); e1.position.set(-0.06, 0.15, 0);
            const e2 = new THREE.Mesh(ear, mat); e2.position.set(0.06, 0.15, 0);
            head.add(e1, e2);
            const tail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.4), mat);
            tail.position.set(0, 0.3, -0.3); tail.rotation.x = 0.8; this.mesh.add(tail);
        }
    }

    update(dt) {
        this.timer -= dt;
        const y = getTerrainHeight(this.group.position.x, this.group.position.z);
        this.group.position.y = y;

        if(this.state === 'idle') {
            if(this.type === 'deer' && this.head) this.head.rotation.x = Math.sin(Date.now()*0.002)*0.3 + 0.5;
            if(this.timer <= 0) {
                this.state = 'walk';
                this.timer = 2 + Math.random()*4;
                this.target.set(
                    this.group.position.x + (Math.random()-0.5)*15,
                    0,
                    this.group.position.z + (Math.random()-0.5)*15
                );
                this.group.lookAt(this.target.x, this.group.position.y, this.target.z);
            }
        } else {
            if(this.type === 'deer' && this.head) this.head.rotation.x = 0;
            const dist = new THREE.Vector2(this.group.position.x, this.group.position.z)
                         .distanceTo(new THREE.Vector2(this.target.x, this.target.z));
            if(dist < 0.5 || this.timer <= 0) {
                this.state = 'idle';
                this.timer = 2 + Math.random()*3;
            } else {
                this.group.translateZ(0.04); 
                this.mesh.position.y = Math.abs(Math.sin(Date.now() * (this.type==='cat'?0.02:0.01))) * 0.1;
            }
        }
    }
}

const animals = [];
for(let i=0; i<8; i++) animals.push(new Animal('deer'));
for(let i=0; i<4; i++) animals.push(new Animal('cat'));

// --- POPULATE VEGETATION ---
const sharedPineGeo = new THREE.ConeGeometry(1, 1, 5);
const sharedTrunkGeo = new THREE.CylinderGeometry(0.2, 0.4, 3, 5);

// Benches
for(let i=10; i<pathSegments-10; i+=60) {
    if(Math.random() > 0.6) {
        const t = i / pathSegments;
        const pt = pathCurve.getPoint(t);
        const side = Math.random() > 0.5 ? 3.5 : -3.5;
        const tan = pathCurve.getTangent(t);
        const angle = Math.atan2(tan.x, tan.z);
        createBench(pt.x + side, pt.z, angle + (side>0?Math.PI/2:-Math.PI/2) + (Math.random()-0.5)*0.5); 
    }
}
// Puddles
for(let i=0; i<10; i++) createBigPuddle((Math.random()-0.5)*80, (Math.random()-0.5)*80);

// Trees & Bears Loop
const tempVec = new THREE.Vector3();
for(let i=0; i<1200; i++) {
    const x = (Math.random() - 0.5) * WORLD_SIZE;
    const z = (Math.random() - 0.5) * WORLD_SIZE;
    tempVec.set(x, 0, z);
    
    let closeToPath = false;
    for(let k=0; k<pathPoints.length; k+=5) {
         if(pathPoints[k].distanceTo(tempVec) < 4) { closeToPath=true; break; }
    }
    if(closeToPath) continue;

    // Bears
    let pathDist = 999;
    for(let k=0; k<pathPoints.length; k+=5) {
        const d = pathPoints[k].distanceTo(tempVec);
        if(d < pathDist) pathDist = d;
    }

    const rand = Math.random();
    if (bears.length < 3 && rand < 0.005 && pathDist > 15) {
        createSleepingBear(x, z);
        continue;
    }

    if(rand < 0.4) {
        const scale = 0.8 + Math.random();
        const group = new THREE.Group();
        const trunk = new THREE.Mesh(sharedTrunkGeo, mats.wood);
        trunk.scale.set(scale, scale, scale); trunk.position.y = 1.5*scale; group.add(trunk);
        for(let j=0; j<3; j++) {
            const s = scale * (1 - j * 0.2);
            const c = new THREE.Mesh(sharedPineGeo, mats.pine);
            c.scale.set(1.8*s, 2.5*s, 1.8*s); c.position.y = (2.5*scale)+(j*1.5*scale); group.add(c);
        }
        placeOnGround(group, x, z);
    } 
    else if (rand < 0.55) {
        createBirchTree(x, z, 0.8 + Math.random()*0.6);
    }
    else if (rand < 0.7) {
        const group = new THREE.Group();
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6), mats.wood);
        bush.scale.set(1, 0.6, 1); group.add(bush);
        for(let b=0; b<4; b++){
            const ber = new THREE.Mesh(new THREE.BoxGeometry(0.15,0.15,0.15), mats.berry);
            ber.position.set((Math.random()-0.5), 0.3, (Math.random()-0.5)); group.add(ber);
        }
        placeOnGround(group, x, z);
    } 
    else if (rand < 0.85) {
        const group = new THREE.Group();
        for(let f=0; f<4; f++){
            const bl = new THREE.Mesh(new THREE.ConeGeometry(0.4,1.5,3), mats.fern);
            bl.scale.set(1,0.1,1); bl.position.y=0.2; 
            bl.rotation.x=0.5; bl.rotation.y=(f/4)*Math.PI*2; bl.rotation.z=0.8; group.add(bl);
        }
        placeOnGround(group, x, z);
    }
    else {
        createWildFlowers(x, z);
    }
}

// --- PLAYER ---
function createChar(mat, scale, x, z, isPlayer = false) {
    const p = new THREE.Group();
    const v = new THREE.Group();
    p.add(v);
    const pants = new THREE.Mesh(new THREE.BoxGeometry(0.4*scale, 0.6*scale, 0.3*scale), mats.pants);
    pants.position.y = 0.3*scale; pants.castShadow = true; v.add(pants);
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.25*scale, 0.45*scale, 0.7*scale, 6), mat);
    coat.position.y = 0.9*scale; coat.castShadow = true; v.add(coat);
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25*scale, 0), mats.skin);
    head.position.y = 1.45*scale; head.castShadow = true; v.add(head);

    placeOnGround(p, x, z);
    return { parent: p, visual: v };
}

const start = pathCurve.getPoint(0.05);
// Player = Black Jacket
const player = createChar(mats.coatGuy, 1.0, start.x, start.z, true);
// Companion = Grey Jacket
const companion = createChar(mats.coatGirl, 0.85, start.x-2, start.z-2, false);

// --- INTERACTION LOGIC ---
const keys = { w:false, a:false, s:false, d:false };
let activeInteraction = null;
let modalOpen = false;

window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if(modalOpen) { if(k === 'escape') toggleModal(false); return; }
    if("wasd".includes(k) || k.startsWith("arrow")) keys[k[0]] = true;
    if(k === 'f' && activeInteraction) triggerInteraction();
});
window.addEventListener('keyup', e => {
    const k = e.key.toLowerCase();
    if("wasd".includes(k) || k.startsWith("arrow")) keys[k[0]] = false;
});

const hintEl = document.getElementById('interaction-hint');
const modalEl = document.getElementById('modal-overlay');
const modalContent = document.getElementById('modal-content');

function toggleModal(show) {
    modalOpen = show;
    modalEl.style.opacity = show ? '1' : '0';
    modalEl.style.pointerEvents = show ? 'all' : 'none';
    modalContent.style.transform = show ? 'scale(1)' : 'scale(0.9)';
}

function triggerInteraction() {
    if (activeInteraction === 'sign') toggleModal(true);
    else if (activeInteraction.userData.type === 'animal') spawnFloatingText(activeInteraction);
}

function spawnFloatingText(object3d) {
    const div = document.createElement('div');
    div.className = 'float-text';
    let txt = "Hello!";
    if(object3d.userData.text) txt = object3d.userData.text;
    else {
        const msgs = ["hi", "hello", "hehehe", 'the crushing reality of it all ...'];
        txt = msgs[Math.floor(Math.random()*msgs.length)];
    }
    
    div.innerText = txt;
    document.body.appendChild(div);
    const vec = new THREE.Vector3();
    object3d.getWorldPosition(vec);
    vec.y += 1.5; vec.project(camera);
    div.style.left = `${(vec.x * .5 + .5) * window.innerWidth}px`;
    div.style.top = `${(-(vec.y * .5) + .5) * window.innerHeight}px`;
    setTimeout(() => div.remove(), 1500);
}

// --- MAIN LOOP ---
function animate() {
    requestAnimationFrame(animate);
    animals.forEach(a => a.update(0.016));

    // Breathe bears
    const breathe = 1 + Math.sin(Date.now() * 0.002) * 0.05;
    bears.forEach(b => {
        b.scale.set(1, breathe, 1);
    });

    if(!modalOpen) {
        let mx=0, mz=0;
        if(keys.w) mz -= PLAYER_SPEED;
        if(keys.s) mz += PLAYER_SPEED;
        if(keys.a) mx -= PLAYER_SPEED;
        if(keys.d) mx += PLAYER_SPEED;
        if(mx!==0 && mz!==0) { mx*=0.707; mz*=0.707; }

        player.parent.position.x += mx;
        player.parent.position.z += mz;
        
        if(player.parent.position.x > BOUNDARY) player.parent.position.x = BOUNDARY;
        if(player.parent.position.x < -BOUNDARY) player.parent.position.x = -BOUNDARY;
        if(player.parent.position.z > BOUNDARY) player.parent.position.z = BOUNDARY;
        if(player.parent.position.z < -BOUNDARY) player.parent.position.z = -BOUNDARY;

        player.parent.position.y = getTerrainHeight(player.parent.position.x, player.parent.position.z);

        if(mx!==0 || mz!==0) {
            player.visual.rotation.z = Math.sin(Date.now()*0.015)*0.05;
            player.visual.position.y = Math.abs(Math.sin(Date.now()*0.015))*0.1;
        } else {
            player.visual.rotation.z *= 0.9;
            player.visual.position.y *= 0.9;
        }
    }

    const dist = player.parent.position.distanceTo(companion.parent.position);
    if(dist > 2.5) {
        const dx = player.parent.position.x - companion.parent.position.x;
        const dz = player.parent.position.z - companion.parent.position.z;
        const ang = Math.atan2(dx, dz);
        companion.parent.position.x += Math.sin(ang) * 0.09;
        companion.parent.position.z += Math.cos(ang) * 0.09;
        companion.parent.position.y = getTerrainHeight(companion.parent.position.x, companion.parent.position.z);
        companion.parent.lookAt(player.parent.position.x, companion.parent.position.y, player.parent.position.z);
        companion.visual.rotation.z = Math.sin(Date.now()*0.018)*0.04;
        companion.visual.position.y = Math.abs(Math.sin(Date.now()*0.015))*0.08;
    } else {
        companion.parent.position.y = getTerrainHeight(companion.parent.position.x, companion.parent.position.z);
        companion.visual.rotation.z *= 0.9;
        companion.visual.position.y *= 0.9;
    }

    activeInteraction = null;
    let minDist = 999;
    if(player.parent.position.distanceTo(boardGroup.position) < 3) { activeInteraction = 'sign'; minDist = 3; }
    interactables.forEach(obj => {
        const d = player.parent.position.distanceTo(obj.position);
        if(d < 3 && d < minDist) { activeInteraction = obj; minDist = d; }
    });
    hintEl.style.opacity = activeInteraction ? '1' : '0';

    const tx = player.parent.position.x + 20; 
    const tz = player.parent.position.z + 20;
    camera.position.x += (tx - camera.position.x)*0.1;
    camera.position.z += (tz - camera.position.z)*0.1;
    camera.lookAt(player.parent.position);
    
    dirLight.position.set(player.parent.position.x+30, 50, player.parent.position.z+30);
    dirLight.target = player.parent;

    renderer.render(scene, camera);
}

setTimeout(() => { document.getElementById('instructions').style.opacity = 0; }, 6000);
animate();
