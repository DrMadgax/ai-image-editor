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

1. **Docker Desktop**
   - Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) and open it so the Docker engine is running.
   - On Windows, make sure **WSL 2** is enabled when prompted during setup.
2. **Git** (to clone this repository) — [git-scm.com](https://git-scm.com/downloads).
3. **NVIDIA GPU + Drivers** *(required for Generate & Edit)*
   - `generate.py` uses CUDA (`torch==2.7.1+cu118`).
   - Install up-to-date NVIDIA drivers and [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/install-guide.html) (on Windows with Docker Desktop + WSL 2, NVIDIA GPU support works out of the box once your Windows driver is updated).
4. **AI Model Weights** *(not included in Git and NOT downloaded automatically by Docker)*
   - Copy these 3 files into the `backend/models/` folder:
     - `realisticVision.safetensors` (~2.1 GB — exceeds GitHub's 100 MB file limit)
     - `room_type_model.pth` (~16 MB)
     - `style_model.pth` (~16 MB)

> **Note:** You do **not** need to install Node.js, Python, PyTorch, or MongoDB on your computer. Docker automatically installs and runs all of them inside containers.

---

## Step-by-Step Setup

### 1. Clone the repository
Open a terminal (PowerShell on Windows) and run:
```powershell
git clone <your-repo-url>
cd ai-image-editor
```

### 2. Add the model files
Create the folder `backend/models` (if it does not exist) and place all 3 model files inside it:
```text
ai-image-editor/backend/models/realisticVision.safetensors
ai-image-editor/backend/models/room_type_model.pth
ai-image-editor/backend/models/style_model.pth
```

### 3. *(Optional)* Set a custom JWT secret
Copy `.env.example` to `.env` and change `JWT_SECRET` if you want a custom value:
```powershell
Copy-Item .env.example .env
```
If you skip this step, a default secret is used automatically.

### 4. Make sure Docker Desktop is running
Open **Docker Desktop** from the Start menu and wait until it shows **Engine running**.

### 5. Build and start the app
From the `ai-image-editor` project folder, run:
```powershell
docker compose up --build -d
```
> **First run:** Docker will download the base images, Node packages, Python packages, PyTorch (CUDA 11.8), and MongoDB. This is a large download (several GB) and can take a few minutes. Subsequent starts take only a few seconds.

### 6. Open the app in your browser
- **Frontend (app UI):** http://localhost:5173
- **Backend API:** http://localhost:3000
- **MongoDB:** `mongodb://localhost:27017/roomai`

### 7. Create an account (for History)
Docker starts with a fresh, empty MongoDB database. On your first visit to http://localhost:5173, **register a new account and log in** so your generated, edited, and analyzed items can be saved to History.

---

## Starting & Stopping Later

### Using Docker Desktop (no terminal needed)
1. Open **Docker Desktop** → **Containers**.
2. Click **Stop ■** next to `ai-image-editor` to stop all 3 services (uses 0% CPU/RAM/GPU while stopped).
3. Click **Play ▶** next to `ai-image-editor` to start them again anytime.

### Using the terminal (from `ai-image-editor/`)
- **Stop (keeps it listed in Docker Desktop GUI):**
  ```powershell
  docker compose stop
  ```
- **Start again:**
  ```powershell
  docker compose start
  ```
- **Stop and remove containers (keeps your MongoDB data volume):**
  ```powershell
  docker compose down
  ```
  *(To bring it back into the GUI after `down`, run `docker compose up -d`.)*
- **View live logs:**
  ```powershell
  docker compose logs -f
  ```

---

## Troubleshooting

- **`docker` is not recognized in terminal:** Restart your terminal or computer after installing Docker Desktop.
- **History is empty or fails to save:** Make sure you are **registered and logged in** with an account in the current Docker MongoDB database.
- **Generate/Edit fails with CUDA error:** Confirm your NVIDIA driver is installed, Docker Desktop is using WSL 2, and the `deploy.resources.reservations.devices` GPU section in `docker-compose.yml` is enabled.
- **Model file not found error:** Verify the 3 model files are inside `backend/models/` with the exact filenames listed above.
- **Rebuild after editing code or `requirements.txt`:** Run `docker compose up --build -d`.

---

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
