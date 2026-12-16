
export async function startCamera(video) {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: 1280,
        height: 720,
        facingMode: 'user'
      },
      audio: false
    });

    video.srcObject = stream;

    await video.play();

    console.log('Camera started successfully');

    return true;

  } catch (error) {
    console.error('Camera error:', error);
    throw error;
  }
}
