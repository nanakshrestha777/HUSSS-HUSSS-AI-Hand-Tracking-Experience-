
import {
    FilesetResolver,
    PoseLandmarker,
    DrawingUtils
} from '@mediapipe/tasks-vision';

export async function createPoseTracker(video, canvas, onPose) {
    const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
    );

    const poseLandmarker = await PoseLandmarker.createFromOptions(
        vision,
        {
            baseOptions: {
                modelAssetPath: '/models/pose_landmarker_lite.task',
                delegate: 'GPU'
            },
            runningMode: 'VIDEO',
            numPoses: 1
        }
    );

    const ctx = canvas.getContext('2d');
    const drawingUtils = new DrawingUtils(ctx);

    let animationFrameId;
    let lastVideoTime = -1;


    function detectPose() {
        if (video.readyState >= 2) {

            if (
                canvas.width !== video.videoWidth ||
                canvas.height !== video.videoHeight
            ) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
            }

            if (video.currentTime !== lastVideoTime) {
                lastVideoTime = video.currentTime;

                const results = poseLandmarker.detectForVideo(
                    video,
                    performance.now()
                );

                ctx.clearRect(0, 0, canvas.width, canvas.height);

                if (results.landmarks.length > 0) {
                    const landmarks = results.landmarks[0];

                    // Send body landmarks to movement detector
                    if (onPose) {
                        onPose(landmarks);
                    }

                    // Draw body connections
                    drawingUtils.drawConnectors(
                        landmarks,
                        PoseLandmarker.POSE_CONNECTIONS,
                        {
                            color: '#00FF99',
                            lineWidth: 4
                        }
                    );

                    // Draw body landmarks
                    drawingUtils.drawLandmarks(
                        landmarks,
                        {
                            color: '#FF3030',
                            lineWidth: 2,
                            radius: 4
                        }
                    );
                } else {
                    if (onPose) {
                        onPose(null);
                    }
                }
            }
        }

        animationFrameId = requestAnimationFrame(detectPose);
    }




    detectPose();

    return {
        poseLandmarker,

        stop() {
            cancelAnimationFrame(animationFrameId);
            poseLandmarker.close();
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    };
}
