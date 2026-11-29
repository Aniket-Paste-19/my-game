

// ==================================================
// 3D ARCHERY GAME
// HTML + CSS + JavaScript + THREE.JS
// Fixed Target Board + Aim + Zoom + Shooting
// ==================================================

import * as THREE from
  "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// ================= SETTINGS =================

const TARGET_Z = -25;
const TARGET_X = 0;
const TARGET_Y = 2;

const TARGET_RADIUS = 1.5;

const MAX_ARROWS = 10;
const SHOOT_SPEED = 45;
const GRAVITY = 2.5;

const DEFAULT_ZOOM = 70;
const MIN_ZOOM = 35;
const MAX_ZOOM = 85;

// ================= VARIABLES =================

let scene;
let camera;
let renderer;
let bow;

let score = 0;
let arrowsLeft = MAX_ARROWS;
let gameOver = false;

let yaw = 0;
let pitch = 0;
let previousTime = 0;

let aimElement;

const arrowsInFlight = [];

// HTML elements
const scoreText = document.getElementById("score");
const arrowsText = document.getElementById("arrows");
const message = document.getElementById("message");

const gameOverPanel =
  document.getElementById("gameOver");

const finalScoreText =
  document.getElementById("finalScore");

// ================= START =================

init();

requestAnimationFrame(animate);

// ================= INITIALIZE =================

function init() {
  scene = new THREE.Scene();

  scene.background =
    new THREE.Color(0x91d5f5);

  scene.fog = new THREE.Fog(
    0x9bd8f5,
    55,
    170
  );

  camera = new THREE.PerspectiveCamera(
    DEFAULT_ZOOM,
    window.innerWidth / window.innerHeight,
    0.1,
    250
  );

  camera.position.set(0, 2, 5);
  camera.rotation.order = "YXZ";

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance"
  });

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.outputColorSpace =
    THREE.SRGBColorSpace;

  renderer.shadowMap.enabled = true;

  renderer.shadowMap.type =
    THREE.PCFSoftShadowMap;

  renderer.toneMapping =
    THREE.ACESFilmicToneMapping;

  renderer.toneMappingExposure = 1.1;

  renderer.domElement.style.position = "fixed";
  renderer.domElement.style.inset = "0";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.zIndex = "0";

  document.body.style.margin = "0";
  document.body.style.overflow = "hidden";

  document.body.appendChild(renderer.domElement);

  scene.add(camera);

  createLights();
  createSky();
  createGround();
  createTarget();
  createTrees();
  createClouds();
  createBow();
  createAim();
  createZoomControls();

  window.addEventListener("resize", onResize);
  window.addEventListener("mousemove", aim);

  renderer.domElement.addEventListener(
    "click",
    shoot
  );

  window.addEventListener(
    "wheel",
    zoomWithWheel,
    { passive: false }
  );

  document.getElementById("restartBtn")
    ?.addEventListener("click", restartGame);

  document.getElementById("playAgainBtn")
    ?.addEventListener("click", restartGame);
}

// ================= LIGHTS =================

function createLights() {
  const sunlight = new THREE.DirectionalLight(
    0xfff2d8,
    3
  );

  sunlight.position.set(-20, 30, 15);
  sunlight.castShadow = true;

  sunlight.shadow.mapSize.set(2048, 2048);

  sunlight.shadow.camera.left = -45;
  sunlight.shadow.camera.right = 45;
  sunlight.shadow.camera.top = 45;
  sunlight.shadow.camera.bottom = -45;

  sunlight.shadow.bias = -0.0005;

  scene.add(sunlight);

  const ambient = new THREE.HemisphereLight(
    0xc9eaff,
    0x354522,
    1.5
  );

  scene.add(ambient);
}

// ================= 4K SKY =================

function createSky() {
  const canvas = document.createElement("canvas");

  canvas.width = 4096;
  canvas.height = 2048;

  const ctx = canvas.getContext("2d");

  const gradient = ctx.createLinearGradient(
    0, 0, 0, canvas.height
  );

  gradient.addColorStop(0, "#2479b8");
  gradient.addColorStop(0.35, "#65b9e8");
  gradient.addColorStop(0.7, "#a9dcf4");
  gradient.addColorStop(1, "#e2f5ff");

  ctx.fillStyle = gradient;

  ctx.fillRect(
    0, 0, canvas.width, canvas.height
  );

  // Sunlight glow
  const glow = ctx.createRadialGradient(
    3200, 450, 50,
    3200, 450, 900
  );

  glow.addColorStop(
    0, "rgba(255,255,220,0.5)"
  );

  glow.addColorStop(
    1, "rgba(255,255,220,0)"
  );

  ctx.fillStyle = glow;

  ctx.fillRect(
    0, 0, canvas.width, canvas.height
  );

  // Soft clouds
  for (let i = 0; i < 250; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * 1200;
    const size = 20 + Math.random() * 100;

    const cloud = ctx.createRadialGradient(
      x, y, 0,
      x, y, size
    );

    cloud.addColorStop(
      0, "rgba(255,255,255,0.2)"
    );

    cloud.addColorStop(
      1, "rgba(255,255,255,0)"
    );

    ctx.fillStyle = cloud;

    ctx.fillRect(
      x - size,
      y - size,
      size * 2,
      size * 2
    );
  }

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  scene.background = texture;

  scene.fog = new THREE.Fog(
    0x9bd8f5,
    55,
    170
  );
}

// ================= GRASS =================

function createGround() {
  const canvas = document.createElement("canvas");

  canvas.width = 1024;
  canvas.height = 1024;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#4c9145";

  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 25000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;

    const green = 65 + Math.random() * 90;

    ctx.strokeStyle =
      `rgb(${25 + Math.random() * 35},${green},${20 + Math.random() * 35})`;

    ctx.beginPath();

    ctx.moveTo(x, y);

    ctx.lineTo(
      x + Math.random() * 4,
      y - Math.random() * 7
    );

    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;

  texture.repeat.set(30, 30);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(250, 250),
    new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 1
    })
  );

  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;

  ground.receiveShadow = true;

  scene.add(ground);
}

// ================= FIXED TARGET BOARD =================

function createTarget() {
  const wood = new THREE.MeshStandardMaterial({
    color: 0x704521,
    roughness: 0.85
  });

  // Wooden board
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(3.5, 3.7, 0.25),
    wood
  );

  board.position.set(
    TARGET_X,
    TARGET_Y,
    TARGET_Z + 0.18
  );

  board.castShadow = true;
  board.receiveShadow = true;

  scene.add(board);

  // Target rings
  // Important: rings are in front of board
  const rings = [
    { radius: 1.5, color: 0xffffff },
    { radius: 1.2, color: 0x222222 },
    { radius: 0.9, color: 0x1689e8 },
    { radius: 0.6, color: 0xe83232 },
    { radius: 0.3, color: 0xffd600 }
  ];

  rings.forEach((ring, index) => {
    const target = new THREE.Mesh(
      new THREE.CircleGeometry(
        ring.radius,
        64
      ),
      new THREE.MeshBasicMaterial({
        color: ring.color,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );

    // Board front face is around TARGET_Z + 0.305
    // Rings are placed in front of it
    target.position.set(
      TARGET_X,
      TARGET_Y,
      TARGET_Z + 0.34 + index * 0.025
    );

    target.renderOrder = 10 + index;

    scene.add(target);
  });

  // Support legs
  const legGeometry = new THREE.BoxGeometry(
    0.13, 3.5, 0.13
  );

  const leftLeg = new THREE.Mesh(
    legGeometry,
    wood
  );

  leftLeg.position.set(
    -1.7, 1.75, TARGET_Z + 0.2
  );

  leftLeg.castShadow = true;
  leftLeg.receiveShadow = true;

  scene.add(leftLeg);

  const rightLeg = leftLeg.clone();

  rightLeg.position.x = 1.7;

  scene.add(rightLeg);
}

// ================= TREES =================

function createTrees() {
  for (let i = 0; i < 22; i++) {
    const z = -i * 5;

    createTree(-8, z);
    createTree(8, z);
  }
}

function createTree(x, z) {
  const tree = new THREE.Group();

  const trunkMaterial =
    new THREE.MeshStandardMaterial({
      color: 0x68401f,
      roughness: 1
    });

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.18, 0.32, 3.5, 12
    ),
    trunkMaterial
  );

  trunk.position.y = 1.75;

  trunk.castShadow = true;
  trunk.receiveShadow = true;

  tree.add(trunk);

  const colors = [
    0x245b2b,
    0x2d7135,
    0x347c3a
  ];

  for (let i = 0; i < 3; i++) {
    const leaves = new THREE.Mesh(
      new THREE.ConeGeometry(
        1.7 - i * 0.3,
        3.4,
        10
      ),
      new THREE.MeshStandardMaterial({
        color: colors[i],
        roughness: 0.9
      })
    );

    leaves.position.y = 3.4 + i * 1.15;

    leaves.castShadow = true;
    leaves.receiveShadow = true;

    tree.add(leaves);
  }

  tree.position.set(x, 0, z);

  scene.add(tree);
}

// ================= CLOUDS =================

function createClouds() {
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1
  });

  for (let i = 0; i < 12; i++) {
    const cloud = new THREE.Group();

    for (let j = 0; j < 5; j++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(
          1.5 + Math.random(),
          12,
          10
        ),
        material
      );

      puff.position.set(
        j * 1.5,
        Math.random() * 1.2,
        Math.random() * 1.5
      );

      puff.scale.y = 0.6;

      cloud.add(puff);
    }

    cloud.position.set(
      -45 + Math.random() * 90,
      22 + Math.random() * 15,
      -30 - Math.random() * 100
    );

    scene.add(cloud);
  }
}

// ================= BOW =================

function createBow() {
  bow = new THREE.Group();

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.4, -0.6, 0),
    new THREE.Vector3(-0.7, -0.3, 0),
    new THREE.Vector3(-0.8, 0.2, 0),
    new THREE.Vector3(-0.5, 0.6, 0),
    new THREE.Vector3(0, 0.8, 0),
    new THREE.Vector3(0.5, 0.6, 0),
    new THREE.Vector3(0.8, 0.2, 0),
    new THREE.Vector3(0.7, -0.3, 0),
    new THREE.Vector3(0.4, -0.6, 0)
  ]);

  const bowMesh = new THREE.Mesh(
    new THREE.TubeGeometry(
      curve, 48, 0.045, 10, false
    ),
    new THREE.MeshStandardMaterial({
      color: 0x593017,
      roughness: 0.4
    })
  );

  bow.add(bowMesh);

  const stringGeometry =
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.4, -0.6, 0.02),
      new THREE.Vector3(0, 0, 0.02),
      new THREE.Vector3(0.4, -0.6, 0.02)
    ]);

  const string = new THREE.Line(
    stringGeometry,
    new THREE.LineBasicMaterial({
      color: 0xe9d7b5
    })
  );

  bow.add(string);

  bow.scale.set(0.22, 0.22, 0.22);

  bow.position.set(0.65, -0.42, -1.1);

  camera.add(bow);
}

// ================= AIM =================

function createAim() {
  aimElement = document.createElement("div");

  aimElement.innerHTML = `
    <svg width="42" height="42"
         viewBox="0 0 42 42">

      <circle cx="21" cy="21" r="13"
        fill="none"
        stroke="black"
        stroke-width="4"/>

      <circle cx="21" cy="21" r="13"
        fill="none"
        stroke="white"
        stroke-width="2"/>

      <path d="M21 0 V13 M21 29 V42
               M0 21 H13 M29 21 H42"
        stroke="black"
        stroke-width="4"/>

      <path d="M21 0 V13 M21 29 V42
               M0 21 H13 M29 21 H42"
        stroke="#ff3030"
        stroke-width="2"/>

      <circle cx="21" cy="21" r="3"
        fill="#ff3030"
        stroke="white"
        stroke-width="1"/>
    </svg>
  `;

  aimElement.style.position = "fixed";
  aimElement.style.left = "50%";
  aimElement.style.top = "50%";

  aimElement.style.transform =
    "translate(-50%, -50%)";

  aimElement.style.width = "42px";
  aimElement.style.height = "42px";

  aimElement.style.zIndex = "9999";
  aimElement.style.pointerEvents = "none";

  document.body.appendChild(aimElement);

  renderer.domElement.style.cursor = "none";
}

function aim(event) {
  if (gameOver) return;

  aimElement.style.left =
    event.clientX + "px";

  aimElement.style.top =
    event.clientY + "px";

  const mouseX =
    (event.clientX / window.innerWidth) * 2 - 1;

  const mouseY =
    (event.clientY / window.innerHeight) * 2 - 1;

  yaw = -mouseX * 0.6;
  pitch = -mouseY * 0.35;

  camera.rotation.order = "YXZ";

  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
}

// ================= SHOOT =================

function shoot(event) {
  if (gameOver || arrowsLeft <= 0) return;

  if (event.target.closest("button")) return;

  arrowsLeft--;

  arrowsText.textContent = arrowsLeft;

  const arrow = createArrow();

  const direction = new THREE.Vector3();

  camera.getWorldDirection(direction);

  arrow.position.copy(camera.position);

  arrow.position.add(
    direction.clone().multiplyScalar(1.2)
  );

  arrow.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize()
  );

  scene.add(arrow);

  arrowsInFlight.push({
    object: arrow,
    velocity: direction.multiplyScalar(
      SHOOT_SPEED
    ),
    active: true
  });

  message.textContent = "Arrow released!";
}

// ================= ARROW MODEL =================

function createArrow() {
  const arrow = new THREE.Group();

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.025, 0.025, 1.5, 8
    ),
    new THREE.MeshStandardMaterial({
      color: 0x8b572a,
      roughness: 0.7
    })
  );

  arrow.add(shaft);

  const head = new THREE.Mesh(
    new THREE.ConeGeometry(
      0.08, 0.25, 8
    ),
    new THREE.MeshStandardMaterial({
      color: 0xb7b7b7,
      metalness: 0.7,
      roughness: 0.25
    })
  );

  head.position.y = 0.85;

  arrow.add(head);

  const feathers = new THREE.Mesh(
    new THREE.BoxGeometry(
      0.12, 0.2, 0.03
    ),
    new THREE.MeshStandardMaterial({
      color: 0xc52e2e
    })
  );

  feathers.position.y = -0.65;

  arrow.add(feathers);

  return arrow;
}

// ================= UPDATE ARROWS =================

function updateArrows(delta) {
  for (
    let i = arrowsInFlight.length - 1;
    i >= 0;
    i--
  ) {
    const data = arrowsInFlight[i];

    if (!data.active) {
      arrowsInFlight.splice(i, 1);
      continue;
    }

    const arrow = data.object;

    const oldPosition =
      arrow.position.clone();

    data.velocity.y -= GRAVITY * delta;

    arrow.position.add(
      data.velocity.clone().multiplyScalar(delta)
    );

    const direction =
      data.velocity.clone().normalize();

    arrow.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction
    );

    checkTargetHit(
      data,
      oldPosition,
      arrow.position
    );

    if (
      data.active &&
      (
        arrow.position.z < -60 ||
        arrow.position.y < -5 ||
        arrow.position.z > 15
      )
    ) {
      scene.remove(arrow);

      arrowsInFlight.splice(i, 1);
    }
  }
}

// ================= HIT DETECTION =================

function checkTargetHit(
  data,
  oldPosition,
  newPosition
) {
  if (
    oldPosition.z > TARGET_Z &&
    newPosition.z <= TARGET_Z
  ) {
    const dz =
      oldPosition.z - newPosition.z;

    if (dz <= 0) return;

    const t =
      (oldPosition.z - TARGET_Z) / dz;

    const hitX = THREE.MathUtils.lerp(
      oldPosition.x,
      newPosition.x,
      t
    );

    const hitY = THREE.MathUtils.lerp(
      oldPosition.y,
      newPosition.y,
      t
    );

    const distance = Math.hypot(
      hitX - TARGET_X,
      hitY - TARGET_Y
    );

    if (distance <= TARGET_RADIUS) {
      data.active = false;

      data.object.position.set(
        hitX,
        hitY,
        TARGET_Z - 0.05
      );

      let points = 10;

      if (distance <= 0.3) {
        points = 100;
      } else if (distance <= 0.6) {
        points = 50;
      }

      score += points;

      scoreText.textContent = score;

      message.textContent =
        "Target Hit! +" + points;
    } else {
      message.textContent = "Missed!";
    }
  }
}

// ================= ZOOM =================

function createZoomControls() {
  const controls = document.createElement("div");

  controls.style.position = "fixed";
  controls.style.right = "20px";
  controls.style.top = "50%";

  controls.style.transform =
    "translateY(-50%)";

  controls.style.zIndex = "10000";

  controls.style.display = "flex";
  controls.style.flexDirection = "column";
  controls.style.gap = "10px";

  const plus = createZoomButton("+");
  const minus = createZoomButton("−");
  const reset = createZoomButton("R");

  plus.onclick = () =>
    setZoom(camera.fov - 5);

  minus.onclick = () =>
    setZoom(camera.fov + 5);

  reset.onclick = resetZoom;

  controls.appendChild(plus);
  controls.appendChild(minus);
  controls.appendChild(reset);

  document.body.appendChild(controls);
}

function createZoomButton(text) {
  const button = document.createElement("button");

  button.textContent = text;

  button.style.width = "48px";
  button.style.height = "48px";

  button.style.border = "2px solid white";
  button.style.borderRadius = "12px";

  button.style.background =
    "rgba(20,30,40,0.75)";

  button.style.color = "white";
  button.style.fontSize = "26px";
  button.style.fontWeight = "bold";

  button.style.cursor = "pointer";

  return button;
}

function setZoom(value) {
  camera.fov = THREE.MathUtils.clamp(
    value,
    MIN_ZOOM,
    MAX_ZOOM
  );

  camera.updateProjectionMatrix();
}

function resetZoom() {
  setZoom(DEFAULT_ZOOM);
}

function zoomWithWheel(event) {
  event.preventDefault();

  if (event.deltaY < 0) {
    setZoom(camera.fov - 3);
  } else {
    setZoom(camera.fov + 3);
  }
}

// ================= RESTART =================

function restartGame() {
  score = 0;
  arrowsLeft = MAX_ARROWS;
  gameOver = false;

  scoreText.textContent = score;
  arrowsText.textContent = arrowsLeft;

  message.textContent =
    "Move mouse to aim and click to shoot!";

  if (gameOverPanel) {
    gameOverPanel.style.display = "none";
  }

  for (const data of arrowsInFlight) {
    scene.remove(data.object);
  }

  arrowsInFlight.length = 0;

  yaw = 0;
  pitch = 0;

  camera.rotation.set(0, 0, 0);

  resetZoom();

  aimElement.style.left = "50%";
  aimElement.style.top = "50%";
}

// ================= GAME LOOP =================

function animate(time = 0) {
  requestAnimationFrame(animate);

  const delta = Math.min(
    (time - previousTime) / 1000,
    0.05
  );

  previousTime = time;

  updateArrows(delta);

  if (
    arrowsLeft === 0 &&
    arrowsInFlight.length === 0 &&
    !gameOver
  ) {
    gameOver = true;

    if (gameOverPanel) {
      gameOverPanel.style.display = "block";
    }

    if (finalScoreText) {
      finalScoreText.textContent = score;
    }

    message.textContent = "Game Over!";
  }

  renderer.render(scene, camera);
}

// ================= RESIZE =================

function onResize() {
  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
}
