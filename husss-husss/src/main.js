
import './style.css';

import {
  FilesetResolver,
  HandLandmarker,
  DrawingUtils
} from '@mediapipe/tasks-vision';

// HTML elements
const video = document.getElementById('webcam');
const canvas = document.getElementById('output');
const ctx = canvas.getContext('2d');

const startButton = document.getElementById('start-camera');
const status = document.getElementById('status');

let handLandmarker;
let drawingUtils;

// Initialize MediaPipe AI
async function initializeAI() {
  status.textContent = 'Loading AI model...';

  const vision = await FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
  );

  handLandmarker = await HandLandmarker.createFromOptions(
    vision,
    {
      baseOptions: {
        modelAssetPath: '/models/hand_landmarker.task',
        delegate: 'GPU'
      },
      runningMode: 'VIDEO',
      numHands: 2
    }
  );

  drawingUtils = new DrawingUtils(ctx);

  status.textContent = 'AI model loaded!';
}

// Start webcam
async function startCamera() {
  try {
    startButton.disabled = true;
    status.textContent = 'Starting camera...';

    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: 1280,
        height: 720
      },
      audio: false
    });

    video.srcObject = stream;

    await video.play();

    // Match canvas resolution to camera resolution
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    await initializeAI();

    status.textContent = 'Show your hand to the camera!';

    detectHands();

  } catch (error) {
    console.error(error);
    status.textContent = 'Error: ' + error.message;
    startButton.disabled = false;
  }
}

// Detect hands continuously
function detectHands() {
  if (video.readyState >= 2) {

    const results = handLandmarker.detectForVideo(
      video,
      performance.now()
    );

    // Clear previous frame drawings
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (results.landmarks.length > 0) {

      status.textContent =
        `Detected ${results.landmarks.length} hand(s)`;

      // Draw every detected hand
      for (const landmarks of results.landmarks) {

        // Draw hand skeleton
        drawingUtils.drawConnectors(
          landmarks,
          HandLandmarker.HAND_CONNECTIONS,
          {
            color: '#00FF00',
            lineWidth: 4
          }
        );

        // Draw landmark points
        drawingUtils.drawLandmarks(
          landmarks,
          {
            color: '#FF0000',
            lineWidth: 2,
            radius: 5
          }
        );
      }

    } else {
      status.textContent = 'No hand detected. Show your hand!';
    }
  }

  requestAnimationFrame(detectHands);
}

// Button event
startButton.addEventListener('click', startCamera);
