# RoomAI

AI interior design web app for generating, inpainting/editing, and analyzing room images using Stable Diffusion and EfficientNet-B0.

## Requirements

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (with WSL 2 enabled on Windows)
- [Git](https://git-scm.com/downloads)
- An NVIDIA GPU with up-to-date drivers (required for image generation and editing)

## Setup

### 1. Clone the repository

```powershell
git clone <your-repo-url>
cd ai-image-editor
```

### 2. Download the Realistic Vision model

Download the model from Hugging Face and save it as `backend/models/realisticVision.safetensors`:

- [Realistic Vision V5.1 (Hugging Face)](https://huggingface.co/SG161222/Realistic_Vision_V5.1_noVAE/resolve/main/Realistic_Vision_V5.1.safetensors)

Or via PowerShell:

```powershell
curl -L -o backend/models/realisticVision.safetensors https://huggingface.co/SG161222/Realistic_Vision_V5.1_noVAE/resolve/main/Realistic_Vision_V5.1.safetensors
```

Make sure the file is named exactly `realisticVision.safetensors` inside `backend/models/`. (`room_type_model.pth` and `style_model.pth` are already included in the repository.)

### 3. Optional: Configure environment variables

Copy `.env.example` to `.env` to set a custom `JWT_SECRET`:

```powershell
Copy-Item .env.example .env
```

### 4. Start the app

Make sure Docker Desktop is running, then build and start all services:

```powershell
docker compose up --build -d
```

The first build downloads the base images and dependencies, so it takes a few minutes.

### 5. Open the app

- **App:** http://localhost:5173
- **API:** http://localhost:3000

Register an account and log in on first launch to save and view history.

## Managing the app

From Docker Desktop (**Containers**), use the **Play** and **Stop** buttons next to `ai-image-editor`.

Or from the terminal in the project folder:

```powershell
docker compose stop       # Stop containers (keeps them in Docker Desktop)
docker compose start      # Start stopped containers
docker compose down       # Stop and remove containers (keeps database volume)
docker compose logs -f    # View logs
```

## Troubleshooting

- **`docker` command not found:** Restart your terminal or PC after installing Docker Desktop.
- **Generation/edit fails with a CUDA error:** Verify your NVIDIA drivers are up to date and WSL 2 is enabled in Docker Desktop.
- **Model not found:** Check that `backend/models/realisticVision.safetensors` exists and matches that exact filename.
- **History not saving:** Make sure you are logged in.
