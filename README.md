# RoomAI — AI Interior Design & Image Editor

A full-stack AI interior design web app that lets you **generate**, **inpaint/edit**, and **analyze** room images using Stable Diffusion and EfficientNet-B0.

## Project Structure

```text
ai-image-editor/
├── frontend/              # React 19 + Vite + Konva + Bootstrap UI (served via Nginx in Docker)
├── backend/               # Express 5 + Mongoose + JWT API + Python AI worker (generate.py)
│   └── models/            # Local model weights (not tracked in Git)
├── docker-compose.yml     # Orchestrates mongo, backend, and frontend
└── .env.example           # Example environment variables
```

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (with WSL 2 on Windows)
- NVIDIA GPU + [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/install-guide.html) (required by `generate.py` for CUDA inference on `generate` and `edit`)
- Model weights placed manually in `backend/models/` (**not** downloaded automatically by Docker or tracked in Git):
  - `realisticVision.safetensors` (~2.1 GB — exceeds GitHub's 100 MB limit)
  - `room_type_model.pth` (~16 MB)
  - `style_model.pth` (~16 MB)

> **Note:** Docker automatically installs all Node, Python, PyTorch, `diffusers`, `timm`, and MongoDB dependencies, and mounts `./backend/models` as a read-only volume. If you clone this repository on a new machine, you must copy the 3 model files above into `backend/models/` before running `docker compose up --build`.

## Setup & Running with Docker

1. *(Optional)* Copy `.env.example` to `.env` and set your own `JWT_SECRET`:
   ```powershell
   Copy-Item .env.example .env
   ```

2. Build and start all services from the project root:
   ```powershell
   docker compose up --build -d
   ```

3. Open the app:
   - **Frontend:** http://localhost:5173
   - **Backend API:** http://localhost:3000
   - **MongoDB:** `mongodb://localhost:27017/roomai`

4. On your first run, **register a new account** and log in so history saving works.

## Managing Containers

- **Stop (keeps it in Docker Desktop GUI):** `docker compose stop` (or click **Stop ■** in Docker Desktop)
- **Start again:** `docker compose start` (or click **Play ▶** in Docker Desktop)
- **Remove containers (keeps MongoDB data volume):** `docker compose down`
- **View logs:** `docker compose logs -f`

## Backend API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/register` | Create a new user account |
| `POST` | `/login` | Authenticate and receive a JWT token |
| `GET` | `/history` | Fetch the logged-in user's history (latest 50) |
| `POST` | `/history` | Save a generated/edited/analyzed item |
| `DELETE` | `/history/:id` | Delete a history item |
| `POST` | `/generate` | Generate a room image from a prompt |
| `POST` | `/edit` | Inpaint/edit a room image using a mask and prompt |
| `POST` | `/analyze` | Classify room type and interior style |
