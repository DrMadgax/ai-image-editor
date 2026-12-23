FROM node:20-bookworm-slim

WORKDIR /app

# Install Python 3 and pip
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    python3-venv \
    && rm -rf /var/lib/apt/lists/*

# Create a symlink so `python` resolves to python3 (used by server.js)
RUN ln -sf /usr/bin/python3 /usr/bin/python

# Install Python dependencies in a virtual environment on PATH
RUN python3 -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Install Node dependencies
COPY package*.json ./
RUN npm install --omit=dev

# Copy backend source code (models/ is mounted via docker-compose volume)
COPY server.js generate.py ./

EXPOSE 3000
CMD ["node", "server.js"]
