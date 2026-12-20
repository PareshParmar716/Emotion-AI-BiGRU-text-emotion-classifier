# Emotion AI — BiGRU text emotion classifier

A FastAPI application with a responsive HTML/CSS/JavaScript interface. It predicts one of six emotion classes: sadness, joy, love, anger, fear, and surprise.

## Project structure

```text
emotion-ai-render/
├── Artifacts/
│   ├── BiGRU_Model.keras
│   └── tokenizer.pkl
├── static/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── main.py
├── requirements.txt
├── render.yaml
├── .python-version
└── .gitignore
```

**Important:** Add your actual `BiGRU_Model.keras` and `tokenizer.pkl` files inside `Artifacts/`. They are model artifacts and are not included in this starter package.

## Run locally (Windows PowerShell)

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn main:app --reload
```

Open `http://127.0.0.1:8000`. API docs: `http://127.0.0.1:8000/docs`.

If PowerShell blocks activation, run:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

## Deploy to Render

1. Put the two real model files in `Artifacts/`.
2. Push the complete project to a GitHub repository. Do not upload `.venv/`.
3. In Render, choose **New + → Blueprint** and connect the repository containing `render.yaml`.
4. Render reads the Blueprint. Confirm the service settings and deploy.
5. When deployment finishes, open the generated `https://<your-service>.onrender.com` URL.
6. Check `https://<your-service>.onrender.com/health`. It should return `"model_loaded": true`.

You can also create a **Web Service** manually:
- Runtime: Python
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Health check path: `/health`

## Deployment notes

- TensorFlow is a large dependency and the BiGRU model needs memory to load. The included Blueprint uses a paid Starter instance rather than assuming the Free instance has enough RAM. Choose a larger instance if your model or traffic needs it.
- Commit the `Artifacts/` files only if their size is within GitHub's limits and you are permitted to publish them. For larger artifacts, use Git LFS or download them securely during the build/start process from private object storage.
- The TensorFlow version used for deployment should be compatible with the version used to save the `.keras` model. If your training environment used a different TensorFlow/Keras version, match that version in `requirements.txt` and test locally first.
- Render ephemeral disks are not permanent storage. The app only reads the model/tokenizer at startup, so keep the source artifacts in your repository or durable external storage.
- The browser calls `/predict` on the same origin, so no separate frontend host or permissive CORS rule is needed.

## API

`POST /predict`

Request:
```json
{"text": "I feel so happy and excited"}
```

Response fields:
- `predicted_emotion`
- `confidence`
- `all_probabilites` (spelling retained to match the supplied backend contract)

`GET /health` reports whether both model and tokenizer loaded.
