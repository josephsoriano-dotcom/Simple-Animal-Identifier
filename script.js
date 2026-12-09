const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const statusText = document.getElementById("status");
const predictionText = document.getElementById("prediction");
const confidenceText = document.getElementById("confidence");


const MODEL_PATH = "./my_model/";


let recognizer;


let classLabels = [];


async function loadModel() {

    const checkpointURL = new URL(
        MODEL_PATH + "model.json",
        window.location.href
    ).href;

    const metadataURL = new URL(
        MODEL_PATH + "metadata.json",
        window.location.href
    ).href;

    recognizer = speechCommands.create(
        "BROWSER_FFT",
        undefined,
        checkpointURL,
        metadataURL
    );

    await recognizer.ensureModelLoaded();

    classLabels = recognizer.wordLabels();

    console.log("Model loaded successfully!");
    console.log("Classes:", classLabels);
}


async function startListening() {

    startBtn.disabled = true;
    statusText.textContent = "Status: Loading AI model...";

    try {

        if (!recognizer) {
            await loadModel();
        }

        predictionText.textContent = "---";
        confidenceText.textContent = "Confidence: --";

        statusText.textContent = "Status: Listening...";

        stopBtn.disabled = false;

        await recognizer.listen(result => {

            const scores = result.scores;

            
            let highestScore = 0;
            let highestIndex = 0;

            for (let i = 0; i < scores.length; i++) {

                if (scores[i] > highestScore) {
                    highestScore = scores[i];
                    highestIndex = i;
                }

            }

            
            const detectedAnimal = classLabels[highestIndex];

            
            if (detectedAnimal.toLowerCase().includes("background")) {

                predictionText.textContent = "No animal detected";

            } else {

                predictionText.textContent = detectedAnimal.toUpperCase();

            }

            
            const percentage = (highestScore * 100).toFixed(2);

            confidenceText.textContent =
                "Confidence: " + percentage + "%";

        }, {
            includeSpectrogram: false,
            probabilityThreshold: 0,
            invokeCallbackOnNoiseAndUnknown: true,
            overlapFactor: 0.5
        });

    } catch (error) {

        console.error(error);

        statusText.textContent =
            "Status: Error loading model or microphone";

        startBtn.disabled = false;
        stopBtn.disabled = true;

    }

}


function stopListening() {

    if (recognizer) {
        recognizer.stopListening();
    }

    statusText.textContent = "Status: Stopped";

    startBtn.disabled = false;
    stopBtn.disabled = true;

}

// Button events
startBtn.addEventListener("click", startListening);
stopBtn.addEventListener("click", stopListening);