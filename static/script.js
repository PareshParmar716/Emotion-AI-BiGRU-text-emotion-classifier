const messageInput = document.getElementById("message");
const charCount = document.getElementById("char-count");
const analyzeBtn = document.getElementById("analyze-btn");
const clearBtn = document.getElementById("clear-btn");
const statusMessage = document.getElementById("status-message");
const emptyState = document.getElementById("empty-state");
const resultContent = document.getElementById("result-content");
const resultState = document.getElementById("result-state");

const emotionMeta = {
    sadness: { emoji: "😢", caption: "A signal of sadness or low mood." },
    joy: { emoji: "😄", caption: "A positive signal associated with happiness." },
    love: { emoji: "❤️", caption: "A signal associated with affection or connection." },
    anger: { emoji: "😠", caption: "A signal associated with frustration or anger." },
    fear: { emoji: "😨", caption: "A signal associated with worry or uncertainty." },
    surprise: { emoji: "😲", caption: "A signal associated with something unexpected." }
};

messageInput.addEventListener("input", () => {
    charCount.textContent = `${messageInput.value.length.toLocaleString()} / 2,000`;
});

document.querySelectorAll(".sample-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
        messageInput.value = chip.dataset.text;
        messageInput.dispatchEvent(new Event("input"));
        messageInput.focus();
        setStatus("Sample added. You can edit it before analyzing.");
    });
});

clearBtn.addEventListener("click", () => {
    messageInput.value = "";
    messageInput.dispatchEvent(new Event("input"));
    messageInput.focus();
    setStatus("Text cleared.");
});

function setStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.classList.toggle("error", isError);
}

function setLoading(loading) {
    analyzeBtn.disabled = loading;
    analyzeBtn.classList.toggle("loading", loading);
    analyzeBtn.querySelector(".button-label").textContent = loading ? "Reading the text…" : "Analyze emotion";
}

function renderProbabilities(probabilities) {
    const list = document.getElementById("probability-list");
    list.innerHTML = "";
    const entries = Object.entries(probabilities).sort((a, b) => b[1] - a[1]);

    entries.forEach(([label, score], index) => {
        const percentage = Math.max(0, Math.min(100, Number(score) * 100));
        const row = document.createElement("div");
        row.className = "prob-row";

        const name = document.createElement("span");
        name.className = "prob-name";
        name.textContent = label;

        const track = document.createElement("div");
        track.className = "prob-track";
        const fill = document.createElement("div");
        fill.className = "prob-fill";
        fill.style.transitionDelay = `${index * 65}ms`;
        track.appendChild(fill);

        const value = document.createElement("span");
        value.className = "prob-value";
        value.textContent = `${percentage.toFixed(1)}%`;

        row.append(name, track, value);
        list.appendChild(row);
        requestAnimationFrame(() => { fill.style.width = `${percentage}%`; });
    });
}

function showResult(data) {
    const emotion = data.predicted_emotion;
    const meta = emotionMeta[emotion] || { emoji: "✳", caption: "The model returned an emotion class." };
    const confidence = Math.max(0, Math.min(100, Number(data.confidence) * 100));

    document.getElementById("emotion-emoji").textContent = meta.emoji;
    document.getElementById("emotion-name").textContent = emotion;
    document.getElementById("emotion-caption").textContent = meta.caption;
    document.getElementById("confidence-value").textContent = `${confidence.toFixed(1)}%`;
    document.getElementById("confidence-fill").style.width = `${confidence}%`;

    emptyState.hidden = true;
    resultContent.hidden = false;
    resultState.textContent = "ANALYSIS COMPLETE";
    renderProbabilities(data.all_probabilites || data.all_probabilities || {});
}

async function analyze() {
    const text = messageInput.value.trim();
    if (!text) {
        setStatus("Add a sentence first, then run the analysis.", true);
        messageInput.focus();
        return;
    }

    setLoading(true);
    setStatus("Sending your text to the emotion model…");
    resultState.textContent = "PROCESSING";

    try {
        const response = await fetch("/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text })
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            const detail = typeof data.detail === "string" ? data.detail : "The server could not analyze this text.";
            throw new Error(detail);
        }

        showResult(data);
        setStatus("Analysis complete. Try another sentence to compare the result.");
    } catch (error) {
        resultState.textContent = "UNAVAILABLE";
        setStatus(error.message || "Could not reach the API. Check that the server is running.", true);
    } finally {
        setLoading(false);
    }
}

analyzeBtn.addEventListener("click", analyze);
messageInput.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") analyze();
});
