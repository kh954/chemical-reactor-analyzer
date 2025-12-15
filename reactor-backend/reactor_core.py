from typing import Dict, List, Any
from datetime import datetime

TARGET_PROFILE = {
    "temperature": [20, 30, 50, 70, 70, 70, 50, 40, 30],
    "pressure":    [1.0, 1.2, 1.5, 2.0, 2.0, 2.0, 1.8, 1.5, 1.2],
}

TIME_STEPS = len(TARGET_PROFILE["temperature"])
SAFETY_MARGIN_TEMP = 5.0
SAFETY_MARGIN_PRESS = 0.3

current_step_index = 0
sensor_data_history = {
    "temperature": [20.0],
    "pressure": [1.0],
}


def check_deviation_and_control(
    readings: List[float],
    target_value: float,
    margin: float,
    variable_name: str,
    critical_threshold_factor: float = 2.0,
) -> Dict[str, Any]:
    if not readings:
        return {
            "current": None,
            "target": target_value,
            "deviation": "No Data",
            "range": (target_value - margin, target_value + margin),
            "control_action": "IDLE",
            "alerts": ["WARNING: No recent data"],
        }

    current_value = readings[-1]
    deviation = current_value - target_value
    low_limit = target_value - margin
    high_limit = target_value + margin
    alerts: List[str] = []
    control_action = "MAINTAIN_TARGET"

    if deviation > margin:
        control_action = "COOL_DOWN/VENT"
        if deviation > margin * critical_threshold_factor:
            alerts.append(
                f"CRITICAL: {variable_name} HIGH! ({current_value:.1f} > {high_limit:.1f})"
            )
            control_action = "EMERGENCY_SHUTDOWN"
        else:
            alerts.append(
                f"WARNING: {variable_name} high ({current_value:.1f} > {high_limit:.1f})"
            )

    elif deviation < -margin:
        control_action = "HEAT_UP/ADD_PRESSURE"
        if deviation < -margin * critical_threshold_factor:
            alerts.append(
                f"CRITICAL: {variable_name} LOW! ({current_value:.1f} < {low_limit:.1f})"
            )
            control_action = "EMERGENCY_SHUTDOWN"
        else:
            alerts.append(
                f"WARNING: {variable_name} low ({current_value:.1f} < {low_limit:.1f})"
            )

    return {
        "current": current_value,
        "target": target_value,
        "deviation": deviation,
        "range": (low_limit, high_limit),
        "control_action": control_action,
        "alerts": alerts,
    }


def analyze_reactor_data(
    sensor_data: Dict[str, List[float]],
    step_index: int,
) -> Dict[str, Dict[str, Any]]:
    if step_index < 0 or step_index >= TIME_STEPS:
        return {"overall_assessment": {"status": "BATCH COMPLETE/ERROR", "total_alerts": 0}}

    analysis_results: Dict[str, Any] = {}
    all_alerts: List[str] = []

    target_temp = TARGET_PROFILE["temperature"][step_index]
    target_press = TARGET_PROFILE["pressure"][step_index]

    temp_analysis = check_deviation_and_control(
        sensor_data.get("temperature", []),
        target_temp,
        SAFETY_MARGIN_TEMP,
        "Temperature",
    )

    press_analysis = check_deviation_and_control(
        sensor_data.get("pressure", []),
        target_press,
        SAFETY_MARGIN_PRESS,
        "Pressure",
    )

    analysis_results["temperature"] = temp_analysis
    analysis_results["pressure"] = press_analysis
    all_alerts.extend(temp_analysis["alerts"])
    all_alerts.extend(press_analysis["alerts"])

    critical_alerts = [a for a in all_alerts if "CRITICAL" in a]

    if critical_alerts or any(
        a["control_action"] == "EMERGENCY_SHUTDOWN" for a in analysis_results.values()
    ):
        overall_status = "EMERGENCY: Reactor Shutdown Required"
    elif any("WARNING" in a for a in all_alerts):
        overall_status = "WARNING: Deviation Detected"
    elif any(a["control_action"] != "MAINTAIN_TARGET" for a in analysis_results.values()):
        overall_status = "ADJUSTING: Control Action Active"
    else:
        overall_status = "STABLE: On Target"

    analysis_results["overall_assessment"] = {
        "status": overall_status,
        "current_step": step_index + 1,
        "total_steps": TIME_STEPS,
        "critical_alerts": critical_alerts,
        "total_alerts": len(all_alerts),
        "analysis_timestamp": datetime.now().strftime("%H:%M:%S"),
    }

    return analysis_results
