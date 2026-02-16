from flask import Flask, render_template, jsonify
from backend.ids_engine import traffic_history, latest_events, metrics, run_engine
import threading

app = Flask(__name__)

# Home page
@app.route("/")
def home():
    return render_template("index.html")

# Dashboard page
@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")

# History page
@app.route("/history")
def history():
    return render_template("history.html")

# API for dashboard data
@app.route("/api/dashboard")
def api_dashboard():
    return jsonify({
        "total_packets": metrics["total_packets"],
        "suspicious": metrics["suspicious"],
        "alerts": metrics["alerts"],
        "flows": traffic_history[-10:]
    })

if __name__ == "__main__":
    threading.Thread(target=run_engine, daemon=True).start()
    app.run(debug=True, port=5500)
