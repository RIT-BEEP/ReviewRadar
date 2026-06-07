import { useState } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import axios from "axios";

const EMOTION_COLORS = {
  joy: "#FFD700", anger: "#FF4444", sadness: "#4488FF",
  fear: "#9944FF", surprise: "#FF8800", disgust: "#44AA44",
  neutral: "#888888", love: "#FF69B4"
};
const SENTIMENT_COLORS = { positive: "#44CC44", negative: "#FF4444", neutral: "#888888" };
const API = "https://reviewradar-backend-zn8b.onrender.com";

function App() {
  const [activeTab, setActiveTab] = useState("product");
  const [product, setProduct] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [fakeReview, setFakeReview] = useState("");
  const [data, setData] = useState(null);
  const [fakeData, setFakeData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyzeProduct = async () => {
    if (!product.trim()) return;
    setLoading(true); setError(""); setData(null);
    try {
      const res = await axios.post(`${API}/api/analyze`, { product });
      setData(res.data);
    } catch {
      setError("Product not found! Try: iPhone 15, Samsung S24, MacBook Air, OnePlus 12");
    }
    setLoading(false);
  };

  const analyzeBulk = async () => {
    if (!bulkText.trim()) return;
    setLoading(true); setError(""); setData(null);
    try {
      const res = await axios.post(`${API}/api/analyze-bulk`, { reviews: bulkText });
      setData(res.data);
    } catch {
      setError("Error! Each review should be on a new line.");
    }
    setLoading(false);
  };

  const detectFake = async () => {
    if (!fakeReview.trim()) return;
    setLoading(true); setError(""); setFakeData(null);
    try {
      const res = await axios.post(`${API}/api/fake-detector`, { review: fakeReview });
      setFakeData(res.data);
    } catch {
      setError("Error detecting. Try again!");
    }
    setLoading(false);
  };

  const sentimentData = data ? Object.entries(data.sentiment_counts).map(([name, value]) => ({ name, value })) : [];
  const emotionData = data ? Object.entries(data.emotion_counts).map(([name, value]) => ({ name, value })) : [];

  const tabStyle = (tab) => ({
    padding: "10px 20px", borderRadius: "8px", border: "none", cursor: "pointer",
    fontWeight: "bold", fontSize: "14px",
    background: activeTab === tab ? "#3b82f6" : "#1e293b",
    color: activeTab === tab ? "white" : "#94a3b8"
  });

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", color: "white", fontFamily: "Arial, sans-serif" }}>

      {/* Header */}
      <div style={{ background: "#1e293b", padding: "20px 40px", borderBottom: "1px solid #334155" }}>
        <h1 style={{ margin: 0, fontSize: "28px", color: "#60a5fa" }}>🔍 ReviewRadar</h1>
        <p style={{ margin: "4px 0 0", color: "#94a3b8", fontSize: "14px" }}>AI-Powered Sentiment & Emotion Intelligence</p>
      </div>

      <div style={{ padding: "32px 40px" }}>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "28px", flexWrap: "wrap" }}>
          <button style={tabStyle("product")} onClick={() => { setActiveTab("product"); setData(null); setFakeData(null); setError(""); }}>🛍️ Product Search</button>
          <button style={tabStyle("bulk")} onClick={() => { setActiveTab("bulk"); setData(null); setFakeData(null); setError(""); }}>📋 Paste Any Reviews</button>
          <button style={tabStyle("fake")} onClick={() => { setActiveTab("fake"); setData(null); setFakeData(null); setError(""); }}>🕵️ Fake Review Detector</button>
        </div>

        {/* Product Tab */}
        {activeTab === "product" && (
          <div>
            <h2 style={{ color: "#e2e8f0", marginBottom: "16px" }}>Search Product Reviews</h2>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "12px" }}>
              <input value={product} onChange={e => setProduct(e.target.value)}
                onKeyDown={e => e.key === "Enter" && analyzeProduct()}
                placeholder="Enter product name..."
                style={{ padding: "12px 20px", borderRadius: "8px", border: "1px solid #334155", background: "#1e293b", color: "white", fontSize: "16px", width: "320px" }} />
              <button onClick={analyzeProduct} disabled={loading}
                style={{ padding: "12px 28px", borderRadius: "8px", background: "#3b82f6", color: "white", border: "none", fontSize: "16px", cursor: "pointer", fontWeight: "bold" }}>
                {loading ? "Analyzing..." : "Analyze 🚀"}
              </button>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {["iPhone 15", "Samsung S24", "MacBook Air", "OnePlus 12"].map(p => (
                <span key={p} onClick={() => setProduct(p)}
                  style={{ background: "#1e293b", border: "1px solid #334155", padding: "4px 12px", borderRadius: "20px", cursor: "pointer", fontSize: "13px", color: "#94a3b8" }}>
                  {p}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Bulk Tab */}
        {activeTab === "bulk" && (
          <div>
            <h2 style={{ color: "#e2e8f0", marginBottom: "8px" }}>Paste Reviews from Any Website</h2>
            <p style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "16px" }}>Amazon, Flipkart, Myntra — one review per line, max 50</p>
            <textarea value={bulkText} onChange={e => setBulkText(e.target.value)}
              placeholder={"Great product, loved the camera!\nBattery drains too fast.\nGood value for money."}
              style={{ width: "100%", minHeight: "200px", padding: "16px", borderRadius: "8px", border: "1px solid #334155", background: "#1e293b", color: "white", fontSize: "14px", resize: "vertical", boxSizing: "border-box" }} />
            <button onClick={analyzeBulk} disabled={loading}
              style={{ marginTop: "12px", padding: "12px 28px", borderRadius: "8px", background: "#3b82f6", color: "white", border: "none", fontSize: "16px", cursor: "pointer", fontWeight: "bold" }}>
              {loading ? "Analyzing..." : "Analyze Reviews 🚀"}
            </button>
          </div>
        )}

        {/* Fake Detector Tab */}
        {activeTab === "fake" && (
          <div>
            <h2 style={{ color: "#e2e8f0", marginBottom: "8px" }}>🕵️ Fake Review Detector</h2>
            <p style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "16px" }}>Paste any review — AI will tell you if it's genuine or fake!</p>
            <textarea value={fakeReview} onChange={e => setFakeReview(e.target.value)}
              placeholder="Paste a review here to check if it's fake..."
              style={{ width: "100%", minHeight: "150px", padding: "16px", borderRadius: "8px", border: "1px solid #334155", background: "#1e293b", color: "white", fontSize: "14px", resize: "vertical", boxSizing: "border-box" }} />
            <button onClick={detectFake} disabled={loading}
              style={{ marginTop: "12px", padding: "12px 28px", borderRadius: "8px", background: "#8b5cf6", color: "white", border: "none", fontSize: "16px", cursor: "pointer", fontWeight: "bold" }}>
              {loading ? "Detecting..." : "Detect Fake 🕵️"}
            </button>

            {/* Fake Result */}
            {fakeData && (
              <div style={{ marginTop: "24px", background: "#1e293b", borderRadius: "12px", padding: "24px", border: "1px solid #334155" }}>
                
                {/* Verdict */}
                <div style={{ textAlign: "center", marginBottom: "24px" }}>
                  <div style={{
                    fontSize: "32px", fontWeight: "bold", padding: "16px 32px", borderRadius: "12px", display: "inline-block",
                    background: fakeData.verdict_color === "red" ? "#ff444422" : fakeData.verdict_color === "orange" ? "#ff880022" : "#44cc4422",
                    color: fakeData.verdict_color === "red" ? "#ff4444" : fakeData.verdict_color === "orange" ? "#ff8800" : "#44cc44",
                    border: `2px solid ${fakeData.verdict_color === "red" ? "#ff4444" : fakeData.verdict_color === "orange" ? "#ff8800" : "#44cc44"}`
                  }}>
                    {fakeData.verdict === "LIKELY FAKE" ? "🚨" : fakeData.verdict === "SUSPICIOUS" ? "⚠️" : "✅"} {fakeData.verdict}
                  </div>
                  <div style={{ marginTop: "12px", color: "#94a3b8" }}>Fake Score: <strong style={{ color: "white" }}>{fakeData.fake_score}/100</strong></div>
                </div>

                {/* Score Bar */}
                <div style={{ marginBottom: "24px" }}>
                  <div style={{ background: "#0f172a", borderRadius: "8px", height: "12px", overflow: "hidden" }}>
                    <div style={{
                      height: "100%", borderRadius: "8px", transition: "width 0.5s",
                      width: `${fakeData.fake_score}%`,
                      background: fakeData.fake_score >= 70 ? "#ff4444" : fakeData.fake_score >= 40 ? "#ff8800" : "#44cc44"
                    }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#94a3b8", marginTop: "4px" }}>
                    <span>Genuine</span><span>Suspicious</span><span>Fake</span>
                  </div>
                </div>

                {/* Signals */}
                <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                  {fakeData.fake_signals.length > 0 && (
                    <div style={{ flex: 1, minWidth: "200px" }}>
                      <h4 style={{ color: "#ff4444", marginBottom: "8px" }}>🚨 Fake Signals</h4>
                      {fakeData.fake_signals.map((s, i) => (
                        <div key={i} style={{ background: "#ff444411", border: "1px solid #ff444433", borderRadius: "8px", padding: "8px 12px", marginBottom: "8px", fontSize: "13px", color: "#ff8888" }}>{s}</div>
                      ))}
                    </div>
                  )}
                  {fakeData.genuine_signals.length > 0 && (
                    <div style={{ flex: 1, minWidth: "200px" }}>
                      <h4 style={{ color: "#44cc44", marginBottom: "8px" }}>✅ Genuine Signals</h4>
                      {fakeData.genuine_signals.map((s, i) => (
                        <div key={i} style={{ background: "#44cc4411", border: "1px solid #44cc4433", borderRadius: "8px", padding: "8px 12px", marginBottom: "8px", fontSize: "13px", color: "#88ff88" }}>{s}</div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {error && <p style={{ color: "#ff4444", marginTop: "16px" }}>{error}</p>}

        {/* Results for Product/Bulk */}
        {data && (
          <div style={{ marginTop: "32px" }}>
            <div style={{ display: "flex", gap: "16px", marginBottom: "28px", flexWrap: "wrap" }}>
              {[
                { label: "Total Reviews", value: data.total_reviews, color: "#60a5fa" },
                { label: "Positive", value: data.sentiment_counts.positive, color: "#44CC44" },
                { label: "Negative", value: data.sentiment_counts.negative, color: "#FF4444" },
                { label: "Neutral", value: data.sentiment_counts.neutral, color: "#888888" }
              ].map(s => (
                <div key={s.label} style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "12px", padding: "20px 32px", textAlign: "center", minWidth: "140px" }}>
                  <div style={{ fontSize: "32px", fontWeight: "bold", color: s.color }}>{s.value}</div>
                  <div style={{ color: "#94a3b8", fontSize: "13px", marginTop: "4px" }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", marginBottom: "28px" }}>
              <div style={{ background: "#1e293b", borderRadius: "12px", padding: "24px", border: "1px solid #334155" }}>
                <h3 style={{ margin: "0 0 16px", color: "#e2e8f0" }}>Sentiment Breakdown</h3>
                <PieChart width={280} height={220}>
                  <Pie data={sentimentData} cx={140} cy={100} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {sentimentData.map(e => <Cell key={e.name} fill={SENTIMENT_COLORS[e.name] || "#888"} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </div>
              <div style={{ background: "#1e293b", borderRadius: "12px", padding: "24px", border: "1px solid #334155" }}>
                <h3 style={{ margin: "0 0 16px", color: "#e2e8f0" }}>Emotion Distribution</h3>
                <BarChart width={380} height={220} data={emotionData}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {emotionData.map(e => <Cell key={e.name} fill={EMOTION_COLORS[e.name] || "#60a5fa"} />)}
                  </Bar>
                </BarChart>
              </div>
            </div>

            <div style={{ background: "#1e293b", borderRadius: "12px", padding: "24px", border: "1px solid #334155" }}>
              <h3 style={{ margin: "0 0 16px", color: "#e2e8f0" }}>Review Analysis ({data.reviews.length})</h3>
              {data.reviews.map((r, i) => (
                <div key={i} style={{ borderBottom: "1px solid #334155", padding: "12px 0", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
                  <p style={{ margin: 0, color: "#cbd5e1", flex: 1, fontSize: "14px" }}>{r.text}</p>
                  <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                    <span style={{ background: SENTIMENT_COLORS[r.sentiment], padding: "2px 10px", borderRadius: "12px", fontSize: "12px", fontWeight: "bold" }}>{r.sentiment}</span>
                    <span style={{ background: "#334155", padding: "2px 10px", borderRadius: "12px", fontSize: "12px", color: "#94a3b8" }}>{r.emotion}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;