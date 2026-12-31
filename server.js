require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const path = require('path');
const os = require('os');
const express = require('express');
const extractHandler = require('./api/extract');
const brandExtractHandler = require('./api/brand-extract');
const eventHandler = require('./api/event');
const { hasGeminiApiKey } = require('./lib/gemini-extract');

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

app.use(express.json({ limit: '16mb' }));
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'public')));

app.all('/api/event', eventHandler);
app.all('/api/extract', extractHandler);
app.all('/api/brand-extract', brandExtractHandler);

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    hasApiKey: hasGeminiApiKey(),
    model: process.env.GEMINI_MODEL || 'gemini-helium'
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

function getLanIps() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) ips.push(net.address);
    }
  }
  return ips;
}

app.listen(PORT, '0.0.0.0', () => {
  console.log('\n==================================================');
  console.log('  Label Decoder MVP running!');
  console.log('==================================================');
  console.log(`  Windows (this PC):   http://localhost:${PORT}`);
  getLanIps().forEach((ip) => console.log(`  Android (same WiFi): http://${ip}:${PORT}`));
  console.log(`  Gemini Model:        ${process.env.GEMINI_MODEL || 'gemini-helium'}`);
  console.log('==================================================\n');
});