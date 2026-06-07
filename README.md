# 🔍 ReviewRadar — AI-Powered Review Intelligence

> Analyze product reviews instantly. Detect emotions, sentiment, and fake reviews using cutting-edge AI.

---

## 📌 Project Description

**ReviewRadar** is a full-stack web application that uses Artificial Intelligence to analyze product reviews from platforms like Amazon and Reddit. It helps consumers make smarter purchase decisions by revealing the true emotional tone behind reviews and identifying fake or spam content.

### Key Features
- 🛍️ **Product Search Analyzer** — Search any product and get instant sentiment + emotion breakdown
- 📋 **Bulk Review Analyzer** — Paste up to 50 reviews (from any platform) for batch analysis
- 🕵️ **Fake Review Detector** — AI scoring engine that flags suspicious or fabricated reviews
- 📊 **Visual Dashboard** — Pie charts and bar charts showing sentiment & emotion distribution

---

## ⚙️ Setup Instructions

### Prerequisites
- Python 3.9+
- Node.js 18+
- MongoDB (local or Atlas)
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/RIT-BEEP/ReviewRadar.git
cd reviewradar
```

### 2. Backend Setup (Flask + AI)
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in the `backend/` folder:
```env
MONGO_URI=mongodb://localhost:27017
MONGO_DB_NAME=reviewradar
```

Run the Flask server:
```bash
python app.py
# Server starts at http://localhost:5000
```

> ⚠️ First run downloads the HuggingFace AI model (~500MB). Please wait for **"Model loaded!"** message.

### 3. Frontend Setup (React)
```bash
cd frontend
npm install
npm start
# App opens at http://localhost:3000
```

---

## 📦 Dependencies

### Backend (`requirements.txt`)
| Package | Purpose |
|---|---|
| `flask` | REST API server |
| `flask-cors` | Cross-origin requests |
| `transformers` | HuggingFace AI model |
| `torch` | PyTorch (model runtime) |
| `pymongo` | MongoDB connection |
| `python-dotenv` | Environment variables |
| `requests` | HTTP client |

### Frontend (`package.json`)
| Package | Purpose |
|---|---|
| `react` v19 | UI framework |
| `axios` | API calls |
| `recharts` | Charts & visualizations |
| `react-scripts` | Build tooling |

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────┐
│              FRONTEND (React)               │
│  Product Tab │ Bulk Tab │ Fake Detector Tab  │
│         Recharts Dashboard                  │
└──────────────────┬──────────────────────────┘
                   │  axios HTTP (port 3000→5000)
┌──────────────────▼──────────────────────────┐
│              BACKEND (Flask)                │
│  /api/analyze       /api/analyze-bulk       │
│  /api/fake-detector /api/products           │
└──────┬──────────────────────┬───────────────┘
       │                      │
┌──────▼──────┐      ┌────────▼────────┐
│  HuggingFace │      │    MongoDB      │
│ DistilRoBERTa│      │ reviews_collect │
│ Emotion Model│      │ ion (pymongo)   │
└─────────────┘      └─────────────────┘
```

**Request Flow:**
1. User inputs a product name or review text in React UI
2. Axios sends POST request to Flask API
3. Flask runs the AI emotion classifier + sentiment engine
4. Results returned as JSON → rendered as charts and review cards

---

## 🤖 AI Tools Used

### 1. Emotion Classifier — HuggingFace Transformers
- **Model:** `j-hartmann/emotion-english-distilroberta-base`
- **Library:** `transformers.pipeline("text-classification")`
- **Output:** Probabilities for 7 emotions — joy, anger, sadness, fear, surprise, disgust, neutral
- **How it works:** `top_k=None` returns full probability distribution; dominant emotion selected via `max(score)`

### 2. Sentiment Engine — Custom Keyword Logic
- Compares positive keywords (`amazing`, `love`, `best`, `great`…) vs negative keywords (`disappointed`, `overpriced`, `buggy`…)
- Returns: **Positive**, **Negative**, or **Neutral**

### 3. Fake Review Detector — Heuristic Scoring
- **Base score:** 50 (neutral)
- **Fake signals (+points):** short text, excessive `!!!`, ALL CAPS, generic phrases, fewer than 5 words
- **Genuine signals (−points):** balanced words (`however`, `issue`), detailed text (30–60+ words)
- **Verdict bands:** ≥70 → 🚨 Likely Fake | 40–69 → ⚠️ Suspicious | <40 → ✅ Likely Genuine

---

## 👥 Team Member Details & Roles

### Ritika Sohane — Backend & AI Developer

| File | Responsibility |
|---|---|
| `app.py` | All 4 Flask API endpoints + business logic |
| `requirements.txt` | Python dependencies & environment |
| AI Model Integration | HuggingFace DistilRoBERTa setup & inference |
| Sentiment Engine | Keyword-based scoring logic |
| Fake Detector | Heuristic scoring algorithm |
| MongoDB Setup | MongoClient, DB connection via `.env` |

**Tech Stack:** Python, Flask, HuggingFace Transformers, PyTorch, pymongo, python-dotenv

---

### Satyam Singh — Frontend & Integration Developer

| File | Responsibility |
|---|---|
| `App.js` | Full React UI — all 3 tabs, state management |
| `App.css` | Dark theme styling & responsive layout |
| `index.js / index.css` | App bootstrap & global styles |
| Recharts Integration | PieChart (sentiment) + BarChart (emotions) |
| Axios API Calls | All 3 API integrations with error handling |
| `index.html` | HTML shell / PWA template |
| `manifest.json` | PWA metadata & icons |
| `package.json` | npm dependencies & build scripts |
| `App.test.js` | Unit testing setup |

**Tech Stack:** React 19, Axios, Recharts, CSS3, HTML5, Jest

---

## 📁 Project Structure

```
reviewradar/
├── backend/
│   ├── app.py              # Flask API (Person A)
│   └── requirements.txt    # Python deps (Person A)
├── frontend/
│   ├── public/
│   │   ├── index.html      # HTML template (Person B)
│   │   ├── manifest.json   # PWA config (Person B)
│   │   └── robots.txt      # SEO config (Person B)
│   └── src/
│       ├── App.js          # Main React UI (Person B)
│       ├── App.css         # Styling (Person B)
│       ├── index.js        # Entry point (Person B)
│       └── index.css       # Global CSS (Person B)
└── README.md
```

---

## 🚀 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Server health check |
| POST | `/api/analyze` | Analyze reviews by product name |
| POST | `/api/analyze-bulk` | Analyze pasted reviews (max 50) |
| POST | `/api/fake-detector` | Detect if a review is fake |
| GET | `/api/products` | List available products |

---

*Built with using React, Flask, and HuggingFace Transformers*
