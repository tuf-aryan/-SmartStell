const express = require('express');
const cors    = require('cors');
const { spawn } = require('child_process');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 5000;
const IS_PROD = process.env.NODE_ENV === 'production';

app.use(cors());
app.use(express.json());

// Serve React build in production
if (IS_PROD) {
  const buildPath = path.join(__dirname, '..', 'frontend', 'build');
  app.use(express.static(buildPath));
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'SmartSteel Lite+' });
});

// Prediction endpoint
app.post('/api/predict', (req, res) => {
  const inputData = req.body;

  // Validate required fields
  const required = [
    'carbon','chromium','nickel','manganese',
    'heat_temp','cooling_rate','duration',
    'exposure_time','env_type','ph','env_temp'
  ];
  for (const field of required) {
    if (inputData[field] === undefined || inputData[field] === '') {
      return res.status(400).json({ error: `Missing field: ${field}` });
    }
  }

  const pythonScript = path.join(__dirname, '..', 'ml', 'model.py');
  const py = spawn('python', [pythonScript]);

  let output = '';
  let errOut = '';

  py.stdin.write(JSON.stringify(inputData));
  py.stdin.end();

  py.stdout.on('data', d => { output += d.toString(); });
  py.stderr.on('data', d => { errOut += d.toString(); });

  py.on('close', code => {
    if (code !== 0) {
      console.error('Python error:', errOut);
      return res.status(500).json({ error: 'Model prediction failed', detail: errOut });
    }
    try {
      const result = JSON.parse(output);
      return res.json(result);
    } catch (e) {
      return res.status(500).json({ error: 'Invalid model output', detail: output });
    }
  });
});

app.listen(PORT, () => {
  console.log(`SmartSteel backend running on port ${PORT}`);
});

// Catch-all for React router (production)
if (IS_PROD) {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'build', 'index.html'));
  });
}
