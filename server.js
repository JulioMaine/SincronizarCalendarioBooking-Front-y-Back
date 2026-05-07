



const express = require('express');
const cors = require('cors');
const https = require('https');
const http = require('http');

const app = express();
app.use(cors());
app.use(express.json());


// La idea es que aquí abajo pongas el ical de tu calendario.
// Este es un caso de ejemplo con un ical de booking

const ICAL_URL = 'https://ical.booking.com/v1/export?t=68eee292-5ed0-4efd-aaa9-d06a319c940f';

// Añadir estas variables al inicio de server.js
let cachedEvents = null;
let cacheTime = 0;
const CACHE_TTL = 15 * 60 * 1000; // 15 minutos



// Simple iCal parser
function parseIcal(icalText) {
  const events = [];
  const lines = icalText.replace(/\r\n /g, '').split(/\r?\n/);

  let currentEvent = null;

  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      currentEvent = {};
    } else if (line === 'END:VEVENT' && currentEvent) {
      events.push(currentEvent);
      currentEvent = null;
    } else if (currentEvent) {
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) continue;

      const rawKey = line.substring(0, colonIdx);
      const value = line.substring(colonIdx + 1).trim();

      // Strip params (e.g. DTSTART;TZID=...)
      const key = rawKey.split(';')[0];

      switch (key) {
        case 'SUMMARY':
          currentEvent.summary = value;
          break;
        case 'DTSTART':
          currentEvent.start = parseIcalDate(value);
          currentEvent.startRaw = value;
          break;
        case 'DTEND':
          currentEvent.end = parseIcalDate(value);
          currentEvent.endRaw = value;
          break;
        case 'DESCRIPTION':
          currentEvent.description = value.replace(/\\n/g, '\n').replace(/\\,/g, ',');
          break;
        case 'UID':
          currentEvent.uid = value;
          break;
        case 'STATUS':
          currentEvent.status = value;
          break;
        case 'LOCATION':
          currentEvent.location = value;
          break;
        case 'LAST-MODIFIED':
          currentEvent.lastModified = parseIcalDate(value);
          break;
      }
    }
  }

  return events;
}

function parseIcalDate(str) {
  // All-day: YYYYMMDD
  if (/^\d{8}$/.test(str)) {
    return `${str.slice(0,4)}-${str.slice(4,6)}-${str.slice(6,8)}`;
  }
  // DateTime: YYYYMMDDTHHmmssZ or YYYYMMDDTHHmmss
  if (/^\d{8}T\d{6}/.test(str)) {
    const y = str.slice(0,4), mo = str.slice(4,6), d = str.slice(6,8);
    const h = str.slice(9,11), mi = str.slice(11,13), s = str.slice(13,15);
    return `${y}-${mo}-${d}T${h}:${mi}:${s}${str.endsWith('Z') ? 'Z' : ''}`;
  }
  return str;
}

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    client.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

// GET /api/events
app.get('/api/events', async (req, res) => {
  try {
    const now = Date.now();
    if (!cachedEvents || now - cacheTime > CACHE_TTL) {
      const icalText = await fetchUrl(ICAL_URL);
      cachedEvents = parseIcal(icalText);
      cacheTime = now;
    }
    res.json({ success: true, events: cachedEvents, count: cachedEvents.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/raw - returns raw ical for debugging
app.get('/api/raw', async (req, res) => {
  try {
    const icalText = await fetchUrl(ICAL_URL);
    res.set('Content-Type', 'text/plain');
    res.send(icalText);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
  console.log(`   GET /api/events  → parsed reservations`);
  console.log(`   GET /api/raw     → raw iCal feed`);
  console.log(`   GET /api/health  → health check`);
});
