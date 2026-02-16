from flask import Flask, render_template, jsonify

app = Flask(__name__)

@app.route("/")
def index():
    return "IDS Backend Running"

@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")

@app.route("/api/dashboard")
def api_dashboard():
    return jsonify({
        "total_packets": 1240582,
        "suspicious": 42,
        "alerts": 12,
        "flows": []
    })

if __name__ == "__main__":
    app.run(debug=True)
