from flask import Flask, request, jsonify
from flask_cors import CORS
from reactor_core import (
    analyze_reactor_data,
    sensor_data_history,
    current_step_index,
    TIME_STEPS,
)

app = Flask(__name__)
CORS(app)  # allow React (port 3000) to call this API


@app.post("/analyze")
def analyze():
    global sensor_data_history, current_step_index

    data = request.get_json()
    temp = float(data["temperature"])
    press = float(data["pressure"])

    sensor_data_history["temperature"].append(temp)
    sensor_data_history["pressure"].append(press)

    # keep only last 5 values
    for k in sensor_data_history:
        sensor_data_history[k] = sensor_data_history[k][-5:]

    result = analyze_reactor_data(sensor_data_history, current_step_index)
    return jsonify(result)


@app.post("/advance-step")
def advance_step():
    global current_step_index
    if current_step_index < TIME_STEPS - 1:
        current_step_index += 1
    return jsonify({"current_step_index": current_step_index})


if __name__ == "__main__":
    app.run(debug=True)
