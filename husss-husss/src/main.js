
import './style.css';

// Get HTML elements
const video = document.getElementById('webcam');
const startButton = document.getElementById('start-camera');
const status = document.getElementById('status');

// Start webcam when button is clicked
startButton.addEventListener('click', async () => {
  try {
    status.textContent = 'Requesting camera permission...';

    // Request webcam access
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false
    });

    // Connect webcam stream to video element
    video.srcObject = stream;

    status.textContent = 'Camera is running!';
    startButton.disabled = true;

  } catch (error) {
    console.error('Camera error:', error);

    status.textContent = 'Unable to access camera: ' + error.message;
  }
});
