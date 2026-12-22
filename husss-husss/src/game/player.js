
import * as THREE from 'three';

export function createPlayer(scene) {
  const player = new THREE.Group();

  const bodyGeometry = new THREE.BoxGeometry(0.8, 1.2, 0.5);

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x00e5a0,
    roughness: 0.5
  });

  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  body.position.y = 1.1;
  player.add(body);

  const headGeometry = new THREE.SphereGeometry(0.32, 24, 24);

  const headMaterial = new THREE.MeshStandardMaterial({
    color: 0xffcc99
  });

  const head = new THREE.Mesh(headGeometry, headMaterial);
  head.position.y = 1.9;
  player.add(head);

  const legGeometry = new THREE.BoxGeometry(0.25, 0.65, 0.3);

  const legMaterial = new THREE.MeshStandardMaterial({
    color: 0x263b70
  });

  const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
  leftLeg.position.set(-0.22, 0.32, 0);
  player.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
  rightLeg.position.set(0.22, 0.32, 0);
  player.add(rightLeg);

  player.position.set(0, 0, 3);
  const laneWidth = 2.5;
  let currentLane = 0; // mid lane value 

  function moveLeft() {
    currentLane = Math.max(-1, currentLane - 1);
  }

  function moveRight() {
    currentLane = Math.min(1, currentLane + 1);
    console.log('Current lane:', currentLane);
  }

  function update() {
    const targetX = currentLane * laneWidth;

    player.position.x = THREE.MathUtils.lerp(
      player.position.x,
      targetX,
      0.15
    );
  }

  scene.add(player);

  return {
    player,
    moveLeft,
    moveRight,
    update
  };
}
