import React, { useState } from "react";
import SensorCard from "./components/cards";
function App() {
  const [temperature, setTemperature] = useState(20);
  const [pressure, setPressure] = useState(1.0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ temperature, pressure }),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      alert("Error calling backend");
    } finally {
      setLoading(false);
    }
  };

  const handleAdvanceStep = async () => {
    try {
      setLoading(true);
      await fetch("http://localhost:5000/advance-step", {
        method: "POST",
      });
      await handleAnalyze();
    } catch (err) {
      console.error(err);
      alert("Error advancing step");
    } finally {
      setLoading(false);
    }
  };

  const oa = result?.overall_assessment;
  const tempData = result?.temperature;
  const pressData = result?.pressure;

  const pageStyle = {
    minHeight: "100vh",
    backgroundColor: "#f3f3f3",
    padding: "24px",
    fontFamily: "sans-serif",
  };

  const containerStyle = {
    maxWidth: "1000px",
    margin: "0 auto",
  };

  const inputPanelStyle = {
    backgroundColor: "#fff",
    padding: "16px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    marginBottom: "16px",
    display: "flex",
    flexWrap: "wrap",
    gap: "16px",
    alignItems: "flex-end",
  };

  const cardsWrapperStyle = {
    display: "flex",
    flexWrap: "wrap",
  };

  const overallCardStyle = {
    backgroundColor: "#fff",
    padding: "16px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    marginBottom: "16px",
  };

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 16 }}>
          Manual Chemical Reactor Analyzer
        </h1>

        {/* Input panel */}
        <div style={inputPanelStyle}>
          <div>
            <label style={{ display: "block", fontSize: 14, marginBottom: 4 }}>
              Temperature (°C)
            </label>
            <input
              type="number"
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              style={{
                border: "1px solid #ccc",
                borderRadius: "4px",
                padding: "4px 8px",
                width: "120px",
              }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 14, marginBottom: 4 }}>
              Pressure (Bar)
            </label>
            <input
              type="number"
              value={pressure}
              onChange={(e) => setPressure(Number(e.target.value))}
              style={{
                border: "1px solid #ccc",
                borderRadius: "4px",
                padding: "4px 8px",
                width: "120px",
              }}
            />
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={handleAnalyze}
              disabled={loading}
              style={{
                backgroundColor: "#2563eb",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                padding: "8px 12px",
                cursor: "pointer",
                opacity: loading ? 0.6 : 1,
              }}
            >
              {loading ? "Analyzing..." : "Apply & Analyze"}
            </button>
            <button
              onClick={handleAdvanceStep}
              disabled={loading}
              style={{
                backgroundColor: "#374151",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                padding: "8px 12px",
                cursor: "pointer",
                opacity: loading ? 0.6 : 1,
              }}
            >
              Advance Step
            </button>
          </div>
        </div>

        {/* Overall status */}
        {oa && (
          <div style={overallCardStyle}>
            <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 8 }}>
              Overall Status
            </h2>
            <p>
              Status:{" "}
              <span
                style={{
                  fontWeight: 600,
                  color: oa.status.includes("EMERGENCY")
                    ? "red"
                    : oa.status.includes("WARNING") ||
                      oa.status.includes("ADJUSTING")
                    ? "orange"
                    : "green",
                }}
              >
                {oa.status}
              </span>
            </p>
            <p>
              Step: {oa.current_step} / {oa.total_steps}
            </p>
            <p>Time: {oa.analysis_timestamp}</p>
            <p>Total alerts: {oa.total_alerts}</p>
          </div>
        )}

        {/* Cards */}
        <div style={cardsWrapperStyle}>
          <SensorCard title="Temperature" data={tempData} unit="°C" />
          <SensorCard title="Pressure" data={pressData} unit="Bar" />
        </div>
      </div>
    </div>
  );
}

export default App;
