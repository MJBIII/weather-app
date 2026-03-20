-
# 🌤️ SkyCast — Full Stack Weather App

**Built by Melvin Bryant** | PM Accelerator Full Stack Engineering Assessment

---

## About PM Accelerator

Product Manager Accelerator is the world's leading PM career launch program. We help aspiring and early-career product managers break into top tech companies through mentorship, real-world projects, and a proven curriculum. Our community spans 30+ countries with alumni at companies like Google, Meta, Amazon, and Microsoft.

🔗 [PM Accelerator on LinkedIn](https://www.linkedin.com/company/product-manager-accelerator)

---

## What This App Does

SkyCast is a full-stack weather application that covers both Assessment 1 (Frontend) and Assessment 2 (Backend).

### Frontend Features (Assessment 1)
- Search weather by city name, ZIP code, GPS coordinates, or landmark
- Auto-detect current location via browser geolocation
- Current conditions: temperature, humidity, wind, pressure, visibility, sunrise/sunset
- 5-day forecast with daily highs/lows, icons, and conditions
- Air Quality Index (AQI) display
- Smart travel tips based on actual conditions
- Fully responsive — mobile, tablet, and desktop
- Dynamic background gradient that changes based on weather conditions

### Backend Features (Assessment 2)
- Full CRUD on weather_searches table (SQLite)
  - CREATE — save location + date range + fetched weather data
  - READ — list all records with filtering by location/date
  - UPDATE — edit location or date range with re-validation
  - DELETE — single or bulk delete
- Location validation via Nominatim geocoding (fuzzy match support)
- Date range validation
- Map integration — OpenStreetMap embed (Google Maps ready with API key)
- YouTube integration — travel videos for searched location
- Data Export in 5 formats: JSON, CSV, XML, PDF, Markdown

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, CSS3 (custom, no UI framework) |
| Backend | Node.js, Express |
| Database | SQLite via better-sqlite3 |
| Weather API | OpenWeatherMap (current + forecast + air quality) |
| Geocoding | Nominatim (OpenStreetMap) — free, no key needed |
| Maps | OpenStreetMap embed (Google Maps optional) |
| PDF Export | PDFKit |

---

## Getting Started

### Prerequisites
- Node.js v20 installed (use nvm)
- A free OpenWeatherMap API key → [Sign up here](https://openweathermap.org/api)

### 1. Clone the Repository
```bash
git clone https://github.com/MJBIII/weather-app.git
cd weather-app
```

### 2. Configure the Backend
```bash
cd backend
cp .env.example .env
```

Open .env and add your key:
```
OWM_API_KEY=your_openweathermap_api_key_here
```

### 3. Install Dependencies
```bash
npm install --prefix backend
npm install --prefix frontend
```

### 4. Run the App

Terminal 1 — Backend:
```bash
cd backend
npm run dev
```
Backend runs on → http://localhost:5000

Terminal 2 — Frontend:
```bash
cd frontend
npm start
```
Frontend runs on → http://localhost:3001

---

## API Endpoints

### Weather
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/weather/current?location=Atlanta | Current weather |
| GET | /api/weather/forecast?location=Atlanta | 5-day forecast |

### CRUD
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/searches | Create a search record |
| GET | /api/searches | Read all records |
| PUT | /api/searches/:id | Update a record |
| DELETE | /api/searches/:id | Delete a record |

### Export
| Method | Endpoint | Output |
|--------|----------|--------|
| GET | /api/export/json | JSON file |
| GET | /api/export/csv | CSV file |
| GET | /api/export/xml | XML file |
| GET | /api/export/pdf | PDF file |
| GET | /api/export/markdown | Markdown file |

---

## Project Structure
```
weather-app/
├── backend/
│   ├── db/
│   │   └── database.js        # SQLite setup
│   ├── routes/
│   │   ├── weather.js         # Current weather + forecast
│   │   ├── searches.js        # CRUD operations
│   │   ├── export.js          # Data export
│   │   └── extras.js          # Maps, YouTube, Air Quality
│   ├── server.js              # Express entry point
│   └── .env.example           # Environment variable template
└── frontend/
    └── src/
        ├── components/
        │   ├── SearchBar.js
        │   ├── CurrentWeather.js
        │   ├── FiveDayForecast.js
        │   ├── HistoryPanel.js
        │   ├── MapEmbed.js
        │   └── WeatherIcon.js
        ├── hooks/
        │   └── useWeather.js
        ├── utils/
        │   └── api.js
        └── App.js
```

---

*SkyCast — Built with ☁️ by Melvin Bryant for the PM Accelerator Full Stack Engineering Assessment*