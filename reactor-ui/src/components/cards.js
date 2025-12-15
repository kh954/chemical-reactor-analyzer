import React from "react";

const cardStyle = {
  border: "1px solid #ddd",
  borderRadius: "8px",
  padding: "16px",
  width: "320px",
  margin: "8px",
  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  backgroundColor: "#fff",
};

const titleStyle = {
  fontSize: "20px",
  fontWeight: "600",
  color: "#444",
  marginBottom: "8px",
};

const labelStyle = {
  fontWeight: "600",
};

const smallText = {
  fontSize: "13px",
  color: "#666",
};

const SensorCard = ({ title, data, unit }) => {
  if (!data) return null;

  const {
    current,
    target,
    range,
    deviation,
    control_action,
    alerts = [],
  } = data;

  const hasAlerts = alerts.length > 0;
  const isCritical = alerts.some((a) => a.includes("CRITICAL"));

  const actionColor =
    control_action === "EMERGENCY_SHUTDOWN"
      ? "red"
      : control_action !== "MAINTAIN_TARGET"
      ? "orange"
      : "green";

  return (
    <div style={cardStyle}>
      <h2 style={titleStyle}>{title}</h2>

      <p>
        <span style={labelStyle}>Current:</span>{" "}
        {current?.toFixed ? current.toFixed(2) : current} {unit}
      </p>
      <p>
        <span style={labelStyle}>Target:</span>{" "}
        {target?.toFixed ? target.toFixed(2) : target} {unit}
      </p>
      <p style={smallText}>
        Range:{" "}
        {range?.[0]?.toFixed ? range[0].toFixed(2) : range?.[0]} {unit} –{" "}
        {range?.[1]?.toFixed ? range[1].toFixed(2) : range?.[1]} {unit}
      </p>
      <p>
        <span style={labelStyle}>Deviation:</span>{" "}
        {typeof deviation === "number" ? deviation.toFixed(2) : deviation}{" "}
        {typeof deviation === "number" ? unit : ""}
      </p>

      <p style={{ marginTop: "8px" }}>
        <span style={labelStyle}>Control Action: </span>
        <span style={{ color: actionColor }}>
          {control_action.replace(/_/g, " ")}
        </span>
      </p>

      <div style={{ marginTop: "8px" }}>
        {hasAlerts ? (
          <div style={{ color: isCritical ? "red" : "orange", fontSize: 13 }}>
            {alerts.map((a, i) => (
              <p key={i}>{a}</p>
            ))}
          </div>
        ) : (
          <p style={{ color: "green", fontSize: 13 }}>No alerts.</p>
        )}
      </div>

      <div style={{ marginTop: "8px", fontWeight: 600 }}>
        {isCritical ? (
          <span style={{ color: "red" }}>⚠️ CRITICAL ALERT</span>
        ) : hasAlerts ? (
          <span style={{ color: "orange" }}>⚠️ Warning Detected</span>
        ) : (
          <span style={{ color: "green" }}>✅ Readings Within Limits</span>
        )}
      </div>
    </div>
  );
};

export default SensorCard;
