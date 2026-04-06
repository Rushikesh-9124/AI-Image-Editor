# 🎨 PRISMA — AI Image Style Transfer

A production-grade, full-stack AI Image Editor that transforms photos into stunning art using **Stable Diffusion XL**, **ControlNet**, and **IP-Adapter** — the most powerful open-source image generation stack available.

---

## 🏗️ Architecture

```
AI-Image-Editor/
├── frontend/          # Next.js 14 · TypeScript · Tailwind · Framer Motion
├── backend/           # Node.js · Express · MongoDB · Multer
├── ml-service/        # Python · FastAPI · PyTorch · Diffusers · SDXL
└── docker-compose.yml # One-command full stack launch
```

### Tech Stack

| Layer       | Technology                                                             |
|-------------|------------------------------------------------------------------------|
| Frontend    | Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, Zustand |
| Backend     | Node.js 20, Express 4, MongoDB (Mongoose), Multer, Winston, node-cron  |
| ML Service  | Python 3.11, FastAPI, PyTorch 2.3, Diffusers 0.29, ControlNet, IP-Adapter |
| Models      | Stable Diffusion XL 1.0, SDXL Refiner, ControlNet-Canny, ControlNet-Depth, IP-Adapter SDXL |
| Database    | MongoDB 7.0                                                            |
| Container   | Docker + Docker Compose (NVIDIA GPU passthrough)                       |

---

## 🎨 Supported Art Styles (12)

| ID              | Name               | Model Type         | Description                          |
|-----------------|--------------------|--------------------|--------------------------------------|
| `ghibli`        | Studio Ghibli      | IP-Adapter         | Miyazaki watercolor dreamscapes      |
| `pixar`         | Pixar 3D           | IP-Adapter         | Cinematic 3D animation               |
| `anime`         | Classic Anime      | ControlNet-Canny   | Japanese cel animation               |
| `cyberpunk`     | Cyberpunk 2099     | ControlNet-Depth   | Neon dystopian cities                |
| `oil_painting`  | Renaissance Oil    | IP-Adapter         | Dutch Golden Age masters             |
| `watercolor`    | Watercolor Dream   | IP-Adapter         | Fine art watercolor                  |
| `comic_book`    | Marvel Comics      | ControlNet-Canny   | Superhero comic art                  |
| `van_gogh`      | Van Gogh           | IP-Adapter         | Post-impressionist swirls            |
| `ukiyo_e`       | Ukiyo-e            | ControlNet-Canny   | Japanese woodblock prints            |
| `dreamcore`     | Dreamcore Surreal  | ControlNet-Depth   | Liminal surrealist spaces            |
| `low_poly`      | Low Poly           | ControlNet-Canny   | Geometric triangulated art           |
| `pixel_art`     | Pixel Art          | ControlNet-Canny   | Retro 16-bit video game aesthetic    |

---

## 🚀 Quick Start

### Prerequisites

- **Docker** 24+ and **Docker Compose** v2
- **NVIDIA GPU** with 8GB+ VRAM (CUDA 12.1+)
- **nvidia-container-toolkit** installed

### 1. Clone and Start

```bash
git clone <your-repo>
cd AI-Image-Editor
docker compose up --build
```

Services will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **ML Service**: http://localhost:8000
- **ML Health**: http://localhost:8000/health/

> ⚠️ First launch downloads ~15GB of SDXL models from HuggingFace. Subsequent starts use the cache.

---

### 2. Development Mode (No Docker)

#### MongoDB
```bash
# Install and start MongoDB locally
brew install mongodb-community  # macOS
mongod --dbpath /tmp/mongo-data
```

#### Backend
```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:5000
```

#### ML Service
```bash
cd ml-service
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # edit DEVICE=cuda or DEVICE=cpu
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
# Runs on http://localhost:8000
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

---

## 📡 API Reference

### Backend (Express)

| Method | Endpoint                    | Description                  |
|--------|-----------------------------|------------------------------|
| POST   | `/api/images/upload`        | Upload source image          |
| POST   | `/api/transform`            | Create style transfer job    |
| GET    | `/api/jobs/:jobId`          | Poll job status + progress   |
| GET    | `/api/jobs/:jobId/download` | Download result PNG          |
| GET    | `/api/gallery`              | Paginated gallery            |
| DELETE | `/api/gallery/:id`          | Delete gallery item          |

### ML Service (FastAPI)

| Method | Endpoint       | Description                          |
|--------|----------------|--------------------------------------|
| POST   | `/transform`   | Run style transfer (multipart form)  |
| GET    | `/styles`      | List available styles                |
| GET    | `/health/`     | GPU/system health + loaded pipelines |

#### Transform Request (multipart/form-data)
```
image                 File    Source image (JPEG/PNG/WebP)
style_id              string  One of the 12 style IDs
strength              float   0.1–1.0 (default: style default)
guidance_scale        float   1.0–20.0 (default: 7.5)
num_inference_steps   int     10–50 (default: 30)
seed                  int     Optional reproducibility seed
```

---

## 🧠 ML Models Used

### Stable Diffusion XL (SDXL 1.0)
- **Hugging Face**: `stabilityai/stable-diffusion-xl-base-1.0`
- 1024×1024 native resolution, dramatic quality improvement over SD 1.5/2.1
- Used as base for all style transfer pipelines

### SDXL Refiner
- **Hugging Face**: `stabilityai/stable-diffusion-xl-refiner-1.0`
- Post-processing pass for photorealistic and painterly styles
- Adds fine details and reduces artifacts

### ControlNet for SDXL
- **Canny**: `diffusers/controlnet-canny-sdxl-1.0` — preserves edges/linework
- **Depth**: `diffusers/controlnet-depth-sdxl-1.0` — preserves 3D structure
- Used for structural styles (anime, comic, cyberpunk, pixel, low-poly)

### IP-Adapter SDXL
- **Hugging Face**: `h94/IP-Adapter` (sdxl_models)
- Image-conditioned generation — uses the source image as style reference
- Used for painterly styles (Ghibli, Pixar, oil painting, watercolor, Van Gogh)

### MiDaS Depth Estimator
- **controlnet_aux**: `lllyasviel/Annotators`
- Monocular depth estimation for ControlNet-Depth conditioning

---

## ⚙️ Configuration

### Backend `.env`
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-image-editor
ML_SERVICE_URL=http://localhost:8000
MAX_FILE_SIZE=10485760       # 10MB
JOB_CLEANUP_HOURS=24
```

### ML Service `.env`
```env
DEVICE=cuda                  # cuda | mps | cpu
TORCH_DTYPE=fp16             # fp16 | bf16 | fp32
DEFAULT_OUTPUT_SIZE=1024     # output resolution
ENABLE_XFORMERS=true         # memory-efficient attention
ENABLE_CPU_OFFLOAD=false     # enable if VRAM < 8GB
```

---

## 🖥️ GPU Requirements

| VRAM    | Config                                       |
|---------|----------------------------------------------|
| 16GB+   | Default (all pipelines, fp16, xFormers)      |
| 12GB    | Set `ENABLE_CPU_OFFLOAD=true`                |
| 8GB     | Set `ENABLE_SEQUENTIAL_CPU_OFFLOAD=true`     |
| CPU     | Set `DEVICE=cpu`, `TORCH_DTYPE=fp32` (slow)  |

---

## 📁 Project Structure

```
AI-Image-Editor/
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── page.tsx          # Landing page
│       │   ├── editor/page.tsx   # Main editor
│       │   └── gallery/page.tsx  # Gallery
│       ├── components/
│       │   └── editor/
│       │       ├── ImageUploader.tsx
│       │       ├── StyleSelector.tsx
│       │       ├── StyleConfigPanel.tsx
│       │       ├── ProcessingPanel.tsx
│       │       └── ResultViewer.tsx
│       └── lib/
│           ├── api.ts            # API client
│           ├── store.ts          # Zustand state
│           └── styles.ts         # Style constants
├── backend/
│   └── src/
│       ├── controllers/          # imageController, transformController, etc.
│       ├── models/               # Image.js, Job.js (Mongoose)
│       ├── routes/               # Express routes
│       ├── middleware/           # errorHandler
│       └── utils/                # logger, database, cleanup
└── ml-service/
    ├── main.py                   # FastAPI app
    ├── configs/settings.py       # Pydantic settings
    ├── models/
    │   ├── pipeline_manager.py   # SDXL pipeline loading
    │   └── style_registry.py     # 12 style definitions + prompts
    ├── utils/
    │   ├── style_transfer.py     # Core inference engine
    │   └── image_processing.py  # ControlNet preprocessing
    └── routes/
        ├── transform.py          # /transform endpoint
        └── health.py             # /health endpoint
```

---

## 📄 License

MIT License — see LICENSE file for details.
