const express = require('express');
const path = require('path');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;
const APP_VERSION = process.env.APP_VERSION || '1.0.0';

app.use(express.static(path.join(__dirname, 'public')));

// Health check endpoint for automated CI/CD smoke tests
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date().toISOString() });
});

// Dynamic API endpoint for the frontend dashboard
app.get('/api/info', (req, res) => {
  res.json({
    appName: 'Task 2 CI/CD Demo App',
    version: APP_VERSION,
    hostname: os.hostname(),
    uptimeSeconds: Math.floor(process.uptime())
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} (Version: ${APP_VERSION})`);
});