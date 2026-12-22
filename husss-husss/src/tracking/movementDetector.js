
export function createMovementDetector() {
  let baselineHipY = null;
  let baselineTorsoHeight = null;
  let baselineHipX = null;
  let calibrationStartedAt = null;

  let currentMovement = 'CALIBRATING';
  let lastMovementTime = 0;
  let previousMovement = 'STANDING';


  
  const CALIBRATION_TIME = 2000;
  const MOVEMENT_COOLDOWN = 400;

  function getCenter(a, b) {
    return (a + b) / 2;
  }

  function update(landmarks) {
    if (!landmarks || landmarks.length < 29) {
      return 'BODY NOT DETECTED';
    }

    const leftShoulder = landmarks[11];
    const rightShoulder = landmarks[12];
    const leftHip = landmarks[23];
    const rightHip = landmarks[24];

    const requiredPoints = [
      leftShoulder,
      rightShoulder,
      leftHip,
      rightHip
    ];

    if (requiredPoints.some(point => (point.visibility ?? 1) < 0.5)) {
      return 'BODY NOT CLEAR';
    }

    // const shoulderX = getCenter(leftShoulder.x, rightShoulder.x);
    const shoulderY = getCenter(leftShoulder.y, rightShoulder.y);

    const hipX = getCenter(leftHip.x, rightHip.x);
    const hipY = getCenter(leftHip.y, rightHip.y);

    const torsoHeight = Math.abs(hipY - shoulderY);

    if (torsoHeight < 0.05) {
      return 'BODY NOT CLEAR';
    }

    if (calibrationStartedAt === null) {
      calibrationStartedAt = performance.now();
    }

    if (baselineHipY === null) {
      baselineHipY = hipY;
      baselineTorsoHeight = torsoHeight;
      baselineHipX = hipX;
    }

    const elapsed = performance.now() - calibrationStartedAt;

    if (elapsed < CALIBRATION_TIME) {
      baselineHipY = baselineHipY * 0.9 + hipY * 0.1;
      baselineTorsoHeight =
        baselineTorsoHeight * 0.9 + torsoHeight * 0.1;

      return 'STAND STILL - CALIBRATING';
    }

    const hipMovement = (hipY - baselineHipY) / baselineTorsoHeight;
    // const leanMovement = (shoulderX - hipX) / baselineTorsoHeight;
    const horizontalMovement = (hipX - baselineHipX) / baselineTorsoHeight;
    let detectedMovement = 'STANDING';

    if (hipMovement > 0.20) {
      detectedMovement = 'CROUCH';
    }
    else if (hipMovement < -0.15) {
      detectedMovement = 'JUMP';
    }
    else if (horizontalMovement < -0.15) {
      detectedMovement = 'MOVE LEFT';
    }
    else if (horizontalMovement > 0.15) {
      detectedMovement = 'MOVE RIGHT';
    }

    const now = performance.now();

    if (
      detectedMovement !== previousMovement &&
      now - lastMovementTime > MOVEMENT_COOLDOWN
    ) {
      currentMovement = detectedMovement;
      previousMovement = detectedMovement;
      lastMovementTime = now;
    }

    return currentMovement;
  }

  return { update };
}
