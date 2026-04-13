FROM node:18-slim

# Install Python
RUN apt-get update && \
    apt-get install -y python3 python3-pip && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy and install Python deps + train models
COPY ml/ ./ml/
RUN pip3 install --break-system-packages -r ml/requirements.txt
RUN python3 ml/model.py train

# Copy and install backend
COPY backend/ ./backend/
RUN cd backend && npm install

# Copy frontend build (run `npm run build` first locally)
COPY frontend/build/ ./frontend/build/

# Serve frontend static files from backend
RUN echo "const path = require('path');\nconst express = require('express');" > /tmp/patch.js

EXPOSE 5000
ENV PORT=5000

CMD ["node", "backend/server.js"]
