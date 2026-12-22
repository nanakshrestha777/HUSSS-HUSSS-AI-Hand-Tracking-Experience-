
import './style.css';
import * as THREE from 'three';
import { createPlayer } from './game/player.js'
import { startCamera } from './tracking/camera.js'
import { createPoseTracker } from './tracking/poseTracker.js';
import { createMovementDetector } from './tracking/movementDetector.js';
// Game container and canvas
const gameContainer = document.getElementById('game-container');
const canvas = document.getElementById('game-canvas');



// Create the Three.js scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10182a);
scene.fog = new THREE.Fog(0x10182a, 20, 100);
const playerController = createPlayer(scene);
window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') {
    playerController.moveLeft();
  }

  if (event.key === 'ArrowRight') {
    playerController.moveRight();
  }
});const camera = new THREE.PerspectiveCamera(
  65,
  gameContainer.clientWidth / gameContainer.clientHeight,
  0.1,
  200
);

camera.position.set(0, 5, 11);
camera.lookAt(0, 0, -5);

// Create renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true
});

renderer.setSize(
  gameContainer.clientWidth,
  gameContainer.clientHeight
);

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 2);
sunLight.position.set(5, 10, 5);
scene.add(sunLight);

// Ground
const groundGeometry = new THREE.PlaneGeometry(30, 120);
const groundMaterial = new THREE.MeshStandardMaterial({
  color: 0x202c3c
});

const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.z = -35;
scene.add(ground);

// Create railway tracks
function createTrack(xPosition) {
  const railGeometry = new THREE.BoxGeometry(0.12, 0.15, 120);
  const railMaterial = new THREE.MeshStandardMaterial({
    color: 0x8c9aaa,
    metalness: 0.7,
    roughness: 0.3
  });

  const rail = new THREE.Mesh(railGeometry, railMaterial);
  rail.position.set(xPosition, 0.12, -35);
  scene.add(rail);
}

// Three lanes
const laneWidth = 2.5;

[-1, 1].forEach((lane) => {
  createTrack(lane * laneWidth - 0.8);
  createTrack(lane * laneWidth + 0.8);
});

// Sleepers across the railway
const sleeperGeometry = new THREE.BoxGeometry(7.5, 0.12, 0.35);
const sleeperMaterial = new THREE.MeshStandardMaterial({
  color: 0x594738
});

for (let z = 5; z > -100; z -= 2) {
  const sleeper = new THREE.Mesh(sleeperGeometry, sleeperMaterial);
  sleeper.position.set(0, 0.05, z);
  scene.add(sleeper);
}

// Lane markers
const markerMaterial = new THREE.MeshStandardMaterial({
  color: 0x00e5a0,
  emissive: 0x005c40
});

for (const x of [-laneWidth / 2, laneWidth / 2]) {
  const marker = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.03, 120),
    markerMaterial
  );

  marker.position.set(x, 0.02, -35);
  scene.add(marker);
}

// Animation loop
function animate() {
  requestAnimationFrame(animate);
  playerController.update();
  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
  const width = gameContainer.clientWidth;
  const height = gameContainer.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
});

const video = document.getElementById('webcam');
const startButton = document.getElementById('start-camera');
const status = document.getElementById('status');
const output = document.getElementById('output');
const movementDetector = createMovementDetector();
const gestureLabel = document.getElementById('gesture-label')

let poseTracker = null;
let lastHandledMovement = 'STANDING';

startButton.addEventListener('click', async () => {
  startButton.disabled = true;
  status.textContent = 'Starting camera...';

  try {
    await startCamera(video);

    status.textContent = 'Loading body tracking...';

    poseTracker = await createPoseTracker(
      video,
      output,
      (landmarks) => {
        const movement = movementDetector.update(landmarks);
        gestureLabel.textContent = movement;
        if (movement === 'MOVE LEFT') {
          playerController.moveLeft();
        }
        if (movement === 'MOVE RIGHT') {
          playerController.moveRight();
        }
        lastHandledMovement = movement;
      }

    );

    status.textContent = 'Camera and body tracking active!';
    startButton.textContent = 'TRACKING ACTIVE';

  } catch (error) {
    console.error('Tracking error:', error);

    status.textContent = 'Could not start body tracking. Check console.';
    startButton.disabled = false;
  }
});