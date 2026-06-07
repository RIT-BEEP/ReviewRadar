# 🔍 ReviewRadar
### AI-Powered Sentiment & Emotion Intelligence Dashboard

ReviewRadar is a full-stack AI application that analyzes product reviews from any e-commerce platform (Amazon, Flipkart, Myntra) and extracts deep sentiment and emotion insights — going beyond star ratings to understand what customers truly feel.

---

## 🚀 Live Demo
🔗 [Live Link] — Coming Soon (Deploying on Render)

---

## 🎯 Problem Statement
Businesses drown in thousands of reviews but struggle to extract actionable insights. Star ratings hide the truth — a 3-star product might have amazing camera but terrible battery. ReviewRadar solves this by using AI to surface the real signal buried in the noise.

---

## ✨ Features
- **Product Review Analysis** — Analyze sentiment & emotions for 4 major products
- **Paste Any Reviews** — Copy reviews from Amazon/Flipkart/Myntra and analyze instantly
- **Fake Review Detector** — AI detects suspicious reviews with a 0-100 fake score
- **Emotion Distribution** — 8 emotions detected: joy, anger, sadness, fear, surprise, disgust, neutral, love
- **Real-time Charts** — Pie charts and bar graphs for visual insights

---

## 🏗️ Architecture Overview
User (Browser)
↓
React.js Frontend (localhost:3001)
↓ REST API calls
Flask Backend (localhost:5000)
↓
HuggingFace Transformers (NLP Model)
↓
MongoDB Atlas (Cloud Database)
---

## 🤖 AI Tools Used

| Tool | Purpose |
|------|---------|
| HuggingFace `j-hartmann/emotion-english-distilroberta-base` | Emotion detection (8 classes) |
| Custom NLP Logic | Sentiment classification (Positive/Negative/Neutral) |
| Pattern Analysis | Fake review detection algorithm |

---

## 🛠️ Tech Stack & Dependencies

### Frontend
| Package | Version | Purpose |
|---------|---------|---------|
| React.js | 18.x | UI Framework |
| Axios | Latest | API calls |
| Recharts | Latest | Data visualization |

### Backend
| Package | Version | Purpose |
|---------|---------|---------|
| Flask | 3.1.3 | Web framework |
| Flask-CORS | 6.0.3 | Cross-origin requests |
| Transformers | 4.57.6 | HuggingFace NLP models |
| PyTorch | 2.8.0 | Deep learning backend |
| PyMongo | 4.17.0 | MongoDB connection |
| Python-dotenv | 1.2.1 | Environment variables |

---

## ⚙️ Setup Instructions

### Prerequisites
- Python 3.9+
- Node.js 18+
- MongoDB Atlas account

### Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
# Create .env file with your MONGO_URI
python app.py
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Environment Variables
Create `backend/.env`:
MONGO_URI=your_mongodb_connection_string
MONGO_DB_NAME=reviewradar
---

## 👥 Team Members

| Name | Role |
|------|------|
| Ritika Sohane | Full Stack Developer — Flask Backend, React Frontend, AI Integration, MongoDB, Deployment |

---

## 🏆 Hackathon Theme
**Microsoft Build AI Hackathon — AI Meets Data: From Noise to Insight**

ReviewRadar directly addresses this theme by taking raw, messy, unstructured review data and transforming it into actionable business intelligence using AI.

---

## 📁 Project Structure