from flask import Flask, render_template, jsonify
import ids_engine
import threading
import os

# Get the project root directory (parent of backend/)
project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

app = Flask(__name__, 
            template_folder=os.path.join(project_root, 'templates'),
            static_folder=os.path.join(project_root, 'static'))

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
        "total_packets": ids_engine.metrics["total_packets"],
        "suspicious": ids_engine.metrics["suspicious"],
        "alerts": ids_engine.metrics["alerts"],
        "flows": ids_engine.traffic_history[-10:]
    })

# API for alerts - returns latest alert for red alert notification
@app.route("/api/alerts")
def api_alerts():
    latest_alert = ids_engine.get_latest_alert()
    return jsonify({
        "alerts": ids_engine.alerts_list[:10],
        "latest_alert_id": ids_engine.alert_counter,
        "latest_alert": latest_alert
    })

if __name__ == "__main__":
    threading.Thread(target=ids_engine.run_engine, daemon=True).start()
    app.run(debug=True, port=5500)
