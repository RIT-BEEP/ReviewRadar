from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import MongoClient
from dotenv import load_dotenv
import os
from transformers import pipeline

load_dotenv()

app = Flask(__name__)
CORS(app, origins=["http://localhost:3001", "http://localhost:3000"])

client = MongoClient(os.getenv("MONGO_URI"))
db = client[os.getenv("MONGO_DB_NAME")]
reviews_collection = db["reviews"]

print("Loading AI model... please wait")
emotion_classifier = pipeline(
    "text-classification",
    model="j-hartmann/emotion-english-distilroberta-base",
    top_k=None
)
print("Model loaded!")

SAMPLE_REVIEWS = [
    {"product": "iPhone 15", "text": "Amazing camera quality, best phone I've ever used!", "platform": "Amazon"},
    {"product": "iPhone 15", "text": "Battery dies too fast, very disappointed", "platform": "Reddit"},
    {"product": "iPhone 15", "text": "Overpriced for what you get, not worth it", "platform": "Amazon"},
    {"product": "iPhone 15", "text": "Absolutely love the design, feels premium", "platform": "Amazon"},
    {"product": "iPhone 15", "text": "Camera is okay but nothing special honestly", "platform": "Reddit"},
    {"product": "Samsung S24", "text": "Best Android phone ever made, incredible!", "platform": "Amazon"},
    {"product": "Samsung S24", "text": "Screen cracked easily, very fragile build", "platform": "Reddit"},
    {"product": "Samsung S24", "text": "Great value for money, highly recommend", "platform": "Amazon"},
    {"product": "Samsung S24", "text": "Heating issues after 30 minutes of gaming", "platform": "Reddit"},
    {"product": "Samsung S24", "text": "Camera beats iPhone easily, no contest", "platform": "Amazon"},
    {"product": "MacBook Air", "text": "Fastest laptop I have ever used, love it", "platform": "Amazon"},
    {"product": "MacBook Air", "text": "Too expensive, Windows laptops are better value", "platform": "Reddit"},
    {"product": "MacBook Air", "text": "Battery life is absolutely insane, 18 hours!", "platform": "Amazon"},
    {"product": "MacBook Air", "text": "No ports is a serious problem for me", "platform": "Reddit"},
    {"product": "MacBook Air", "text": "Perfect for students, lightweight and fast", "platform": "Amazon"},
    {"product": "OnePlus 12", "text": "Charging speed is unbelievably fast, wow!", "platform": "Amazon"},
    {"product": "OnePlus 12", "text": "Camera disappoints compared to competitors", "platform": "Reddit"},
    {"product": "OnePlus 12", "text": "Great performance at half the price", "platform": "Amazon"},
    {"product": "OnePlus 12", "text": "Software updates are very slow and buggy", "platform": "Reddit"},
    {"product": "OnePlus 12", "text": "Smooth display, gaming experience is top notch", "platform": "Amazon"},
]

def analyze_emotion(text):
    results = emotion_classifier(text)[0]
    top_emotion = max(results, key=lambda x: x['score'])
    return {
        "dominant_emotion": top_emotion['label'],
        "confidence": round(top_emotion['score'] * 100, 1),
        "all_emotions": {r['label']: round(r['score'] * 100, 1) for r in results}
    }

def get_sentiment(text):
    positive_words = ['amazing', 'love', 'best', 'great', 'incredible', 'fantastic', 'awesome', 'perfect', 'excellent', 'insane', 'top', 'fast']
    negative_words = ['disappointed', 'overpriced', 'fragile', 'heating', 'problem', 'buggy', 'slow', 'disappoints', 'cracked', 'dies']
    text_lower = text.lower()
    pos = sum(1 for w in positive_words if w in text_lower)
    neg = sum(1 for w in negative_words if w in text_lower)
    if pos > neg:
        return "positive"
    elif neg > pos:
        return "negative"
    else:
        return "neutral"

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "ReviewRadar API is running!"})

@app.route('/api/analyze', methods=['POST'])
def analyze():
    data = request.json
    product = data.get('product', '').strip()
    if not product:
        return jsonify({"error": "Product name required"}), 400
    product_reviews = [r for r in SAMPLE_REVIEWS if product.lower() in r['product'].lower()]
    if not product_reviews:
        return jsonify({"error": "No reviews found for this product"}), 404
    results = []
    emotion_counts = {}
    sentiment_counts = {"positive": 0, "negative": 0, "neutral": 0}
    for review in product_reviews:
        emotion_data = analyze_emotion(review['text'])
        sentiment = get_sentiment(review['text'])
        sentiment_counts[sentiment] += 1
        emotion = emotion_data['dominant_emotion']
        emotion_counts[emotion] = emotion_counts.get(emotion, 0) + 1
        results.append({
            "text": review['text'],
            "platform": review['platform'],
            "sentiment": sentiment,
            "emotion": emotion,
            "confidence": emotion_data['confidence']
        })
    return jsonify({
        "product": product,
        "total_reviews": len(results),
        "sentiment_counts": sentiment_counts,
        "emotion_counts": emotion_counts,
        "reviews": results
    })

@app.route('/api/products', methods=['GET'])
def get_products():
    products = list(set(r['product'] for r in SAMPLE_REVIEWS))
    return jsonify({"products": products})

@app.route('/api/analyze-bulk', methods=['POST'])
def analyze_bulk():
    data = request.json
    reviews_text = data.get('reviews', '').strip()
    if not reviews_text:
        return jsonify({"error": "No reviews provided"}), 400
    lines = [line.strip() for line in reviews_text.split('\n') if line.strip()]
    if len(lines) > 50:
        return jsonify({"error": "Max 50 reviews allowed"}), 400
    results = []
    emotion_counts = {}
    sentiment_counts = {"positive": 0, "negative": 0, "neutral": 0}
    for line in lines:
        emotion_data = analyze_emotion(line)
        sentiment = get_sentiment(line)
        sentiment_counts[sentiment] += 1
        emotion = emotion_data['dominant_emotion']
        emotion_counts[emotion] = emotion_counts.get(emotion, 0) + 1
        results.append({
            "text": line,
            "sentiment": sentiment,
            "emotion": emotion,
            "confidence": emotion_data['confidence']
        })
    return jsonify({
        "total_reviews": len(results),
        "sentiment_counts": sentiment_counts,
        "emotion_counts": emotion_counts,
        "reviews": results
    })

@app.route('/api/fake-detector', methods=['POST'])
def fake_detector():
    data = request.json
    review = data.get('review', '').strip()
    if not review:
        return jsonify({"error": "No review provided"}), 400
    fake_signals = []
    genuine_signals = []
    score = 50
    if len(review) < 20:
        fake_signals.append("Too short — genuine reviews are usually longer")
        score += 20
    if review.count('!') > 3:
        fake_signals.append("Too many exclamation marks!!!")
        score += 15
    upper_ratio = sum(1 for c in review if c.isupper()) / max(len(review), 1)
    if upper_ratio > 0.4:
        fake_signals.append("Too many CAPITAL letters — looks spammy")
        score += 15
    generic_words = ['best product', 'must buy', 'highly recommend', 'love it', 'perfect', 'amazing quality', 'five star']
    for word in generic_words:
        if word.lower() in review.lower():
            fake_signals.append(f"Generic phrase detected: '{word}'")
            score += 10
    if len(review.split()) < 5:
        fake_signals.append("Very few words — lacks detail")
        score += 15
    specific_words = ['however', 'but', 'although', 'issue', 'problem', 'except', 'disappointed', 'could be better', 'not perfect']
    for word in specific_words:
        if word.lower() in review.lower():
            genuine_signals.append(f"Contains balanced opinion: '{word}'")
            score -= 15
    if len(review.split()) > 30:
        genuine_signals.append("Detailed review — more likely genuine")
        score -= 10
    if len(review.split()) > 60:
        genuine_signals.append("Very detailed — strong genuine signal")
        score -= 10
    score = max(0, min(100, score))
    if score >= 70:
        verdict = "LIKELY FAKE"
        verdict_color = "red"
    elif score >= 40:
        verdict = "SUSPICIOUS"
        verdict_color = "orange"
    else:
        verdict = "LIKELY GENUINE"
        verdict_color = "green"
    return jsonify({
        "review": review,
        "fake_score": score,
        "verdict": verdict,
        "verdict_color": verdict_color,
        "fake_signals": fake_signals,
        "genuine_signals": genuine_signals
    })

if __name__ == '__main__':
    app.run(debug=False, host='0.0.0.0', port=int(os.environ.get('PORT', 5000)))