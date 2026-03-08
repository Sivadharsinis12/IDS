import sys
import os

# Add the project root to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from flask import Flask, render_template, jsonify
from backend.ids_engine import traffic_history, latest_events, metrics, run_engine
import threading

# Get absolute paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
TEMPLATES_DIR = os.path.join(BASE_DIR, 'templates')
STATIC_DIR = os.path.join(BASE_DIR, 'static')

app = Flask(__name__, 
            template_folder=TEMPLATES_DIR,
            static_folder=STATIC_DIR)

print(f"Template folder: {TEMPLATES_DIR}")
print(f"Static folder: {STATIC_DIR}")
print(f"Base directory: {BASE_DIR}")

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
        "total_packets": metrics.get("total_packets", 0),
        "suspicious": metrics.get("suspicious", 0),
        "alerts": metrics.get("alerts", 0),
        "status": metrics.get("status", "Stable"),
        "flows": traffic_history[-10:] if traffic_history else []
    })

# API for latest events
@app.route("/api/events")
def api_events():
    return jsonify({
        "events": latest_events[:10] if latest_events else []
    })

# API for alerts
@app.route("/api/alerts")
def api_alerts():
    from backend.ids_engine import alert_counter
    # Get only blocked (suspicious) events as alerts
    alerts = [e for e in latest_events if e.get("status") == "Blocked"]
    return jsonify({
        "alerts": alerts[:5] if alerts else [],
        "count": len(alerts),
        "latest_alert_id": alert_counter
    })

# API for history data
@app.route("/api/history")
def api_history():
    from backend.ids_engine import latest_events, alerts_list
    # Combine alerts and events for history
    history_data = []
    
    # Add all events from latest_events
    for event in latest_events:
        history_data.append({
            "timestamp": event.get("time", ""),
            "src": event.get("src", ""),
            "dst": event.get("dst", ""),
            "protocol": event.get("protocol", ""),
            "port": event.get("port", ""),
            "attack": event.get("attack", ""),
            "severity": event.get("severity", ""),
            "status": event.get("status", ""),
            "size": event.get("size", "")
        })
    
    # Add alerts from alerts_list if not already in history
    for alert in alerts_list:
        alert_found = False
        for existing in history_data:
            if existing.get("timestamp") == alert.get("time"):
                alert_found = True
                break
        if not alert_found:
            history_data.append({
                "timestamp": alert.get("time", ""),
                "src": alert.get("src", ""),
                "dst": alert.get("dst", ""),
                "protocol": alert.get("protocol", ""),
                "port": alert.get("port", ""),
                "attack": alert.get("attack", ""),
                "severity": alert.get("severity", ""),
                "status": alert.get("status", ""),
                "size": alert.get("size", "")
            })
    
    return jsonify({"history": history_data})

if __name__ == "__main__":
    # Start the IDS engine in a background thread
    def run_engine_thread():
        gen = run_engine()
        while True:
            try:
                next(gen)
            except StopIteration:
                break
    
    threading.Thread(target=run_engine_thread, daemon=True).start()
    app.run(debug=True, host="127.0.0.1", port=5000)
