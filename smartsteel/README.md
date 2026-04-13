# SmartSteel Lite+ 🔩

> Mechanical property prediction of steel incorporating composition, heat treatment, and corrosion factors.

---

## Project Structure

```
smartsteel/
├── ml/
│   ├── model.py            # ML model (train + predict)
│   ├── requirements.txt    # Python dependencies
│   └── saved_models/       # Auto-generated after training
│       ├── scaler.pkl
│       ├── yield_strength.pkl
│       ├── tensile_strength.pkl
│       ├── hardness.pkl
│       └── ductility.pkl
├── backend/
│   ├── server.js           # Node.js + Express API
│   └── package.json
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.js
│   │   ├── index.css
│   │   └── components/
│   │       ├── CompositionCard.jsx
│   │       ├── HeatTreatmentCard.jsx
│   │       ├── CorrosionCard.jsx
│   │       └── ResultsPanel.jsx
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

---

## Local Setup (Step-by-Step)

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm 9+

---

### Step 1 — Train the ML Model

```bash
cd smartsteel

# Install Python dependencies
pip install -r ml/requirements.txt

# Train and save models (takes ~30 seconds)
python ml/model.py train
```

You should see output like:
```
Generating dataset...
  yield_strength: R² = 0.93
  tensile_strength: R² = 0.80
  hardness: R² = 0.93
  ductility: R² = 0.91
Models saved!
```

---

### Step 2 — Start the Backend

```bash
cd backend
npm install
node server.js
# Server starts on http://localhost:5000
```

Test it:
```bash
curl http://localhost:5000/api/health
# {"status":"ok","service":"SmartSteel Lite+"}
```

---

### Step 3 — Start the Frontend

Open a new terminal:
```bash
cd frontend
npm install
npm start
# Opens http://localhost:3000
```

---

## API Reference

### POST `/api/predict`

**Request Body:**
```json
{
  "carbon": 0.45,
  "chromium": 1.0,
  "nickel": 0.5,
  "manganese": 0.8,
  "heat_temp": 900,
  "cooling_rate": "medium",
  "duration": 60,
  "exposure_time": 90,
  "env_type": "humid",
  "ph": 6.5,
  "env_temp": 35
}
```

**Field reference:**
| Field | Type | Range | Description |
|-------|------|-------|-------------|
| carbon | float | 0.05–1.5 | Carbon content (%) |
| chromium | float | 0–18 | Chromium content (%) |
| nickel | float | 0–10 | Nickel content (%) |
| manganese | float | 0.2–2.0 | Manganese content (%) |
| heat_temp | int | 700–1200 | Heat treatment temperature (°C) |
| cooling_rate | string | slow/medium/fast | Annealing/Normalizing/Quenching |
| duration | int | 10–180 | Heat treatment duration (minutes) |
| exposure_time | float | 0–365 | Corrosion exposure (days) |
| env_type | string | air/humid/saltwater | Environment type |
| ph | float | 2–12 | pH level of environment |
| env_temp | float | 5–60 | Environmental temperature (°C) |

**Response:**
```json
{
  "base": {
    "yield_strength": 560.2,
    "tensile_strength": 820.5,
    "hardness": 215.3,
    "ductility": 22.4
  },
  "corroded": {
    "yield_strength": 498.7,
    "tensile_strength": 730.1,
    "hardness": 191.8,
    "ductility": 19.6
  },
  "degradation_pct": 10.97,
  "units": {
    "yield_strength": "MPa",
    "tensile_strength": "MPa",
    "hardness": "HB",
    "ductility": "%"
  }
}
```

---

## Corrosion Degradation Logic

The model predicts properties for two scenarios simultaneously:

1. **Base** — prediction with zero corrosion (exposure=0, air environment, pH=7, 20°C)
2. **Corroded** — prediction with actual corrosion inputs

**Degradation factors applied:**
- Environment: Air (×1.0) → Humid (×1.5) → Saltwater (×2.0)
- pH: Every unit below 7 adds 3% extra degradation
- Time: Linear increase over 365 days, scaled by environment
- Temperature: Every °C above 20 adds 0.2% extra degradation

---

## Deployment

### Option A — Render.com (Free Tier)

**Backend (Node.js):**
1. Push `backend/` folder to a GitHub repo
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your repo, set:
   - Build Command: `npm install`
   - Start Command: `node server.js`
4. Add environment variable: `PYTHON_PATH=python3`

> Note: Render free tier doesn't support Python subprocess from Node. Use Option B or C for production.

---

### Option B — Railway.app (Recommended ✅)

Railway supports multi-language projects natively.

1. Install Railway CLI:
```bash
npm install -g @railway/cli
railway login
```

2. From the `smartsteel/` root:
```bash
railway init
railway up
```

3. Set environment variables in Railway dashboard:
   - `PORT=5000`

4. For frontend, deploy separately on Vercel:
```bash
cd frontend
npm run build
npx vercel --prod
```
Update the API URL in `App.jsx` from `/api/predict` to your Railway backend URL.

---

### Option C — Single VPS / DigitalOcean Droplet

**1. Provision a Ubuntu 22.04 droplet (minimum $6/mo)**

**2. SSH in and install dependencies:**
```bash
sudo apt update
sudo apt install -y python3 python3-pip nodejs npm nginx

# Install Node 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

**3. Clone your repo and setup:**
```bash
git clone https://github.com/YOUR_USERNAME/smartsteel.git
cd smartsteel

pip3 install -r ml/requirements.txt
python3 ml/model.py train

cd backend && npm install
cd ../frontend && npm install && npm run build
```

**4. Start backend with PM2:**
```bash
npm install -g pm2
cd backend
pm2 start server.js --name smartsteel-api
pm2 startup
pm2 save
```

**5. Serve frontend with Nginx:**
```nginx
# /etc/nginx/sites-available/smartsteel
server {
    listen 80;
    server_name YOUR_DOMAIN_OR_IP;

    root /home/ubuntu/smartsteel/frontend/build;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/smartsteel /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

### Option D — Docker (Most Portable 🐳)

**Dockerfile for backend:**
```dockerfile
FROM node:18-slim

RUN apt-get update && apt-get install -y python3 python3-pip python3-venv && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY ml/ ./ml/
COPY backend/ ./backend/

RUN pip3 install --break-system-packages -r ml/requirements.txt
RUN python3 ml/model.py train
RUN cd backend && npm install

EXPOSE 5000
CMD ["node", "backend/server.js"]
```

```bash
docker build -t smartsteel-api .
docker run -p 5000:5000 smartsteel-api
```

---

## ML Model Details

| Property | Algorithm | R² Score |
|----------|-----------|----------|
| Yield Strength | Random Forest (100 trees) | ~0.94 |
| Tensile Strength | Random Forest (100 trees) | ~0.80 |
| Hardness | Random Forest (100 trees) | ~0.93 |
| Ductility | Random Forest (100 trees) | ~0.92 |

**Training data:** 2,000 synthetic samples generated using physics-inspired formulas based on:
- Hall-Petch relationship (carbon/hardness)
- Solid solution strengthening (Cr, Ni, Mn)
- Heat treatment microstructure effects
- Electrochemical corrosion degradation model

---

## Interview Explanation

> "I built a full-stack system that predicts mechanical properties of steel using composition and heat treatment parameters, and extended it by incorporating corrosion inputs to simulate real-world environmental degradation. The ML model is a Random Forest trained on 2,000 physics-inspired synthetic samples. The corrosion impact is modeled both statistically (learned from data) and physically (rule-based degradation factors). The system shows side-by-side before/after corrosion predictions with percentage degradation."

---

## Resume Line

> Built SmartSteel Lite+: a full-stack ML system predicting mechanical properties of steel (yield strength, tensile strength, hardness, ductility) incorporating heat treatment parameters and corrosion environmental factors using Random Forest regression with ~93% R² accuracy, deployed via Node.js + React.

---

## Future Scope

- [ ] Time-series degradation curves (property vs months)
- [ ] Material optimization: reverse-engineer composition for target properties
- [ ] Upload real lab data to retrain model
- [ ] Export PDF report of predictions
- [ ] REST API authentication for industrial clients
