import random, time
from datetime import datetime
import threading

traffic_history = []
latest_events = []
metrics = {
    "total_packets": 0,
    "suspicious": 0,
    "alerts": 0,
    "status": "Stable"
}

# Alert counter for tracking new alerts
alert_counter = 0
alert_counter_lock = threading.Lock()

# Store all alerts for the API
alerts_list = []

def get_latest_alert():
    """Get the latest alert and track the alert ID for the frontend"""
    global alert_counter
    if alerts_list:
        return alerts_list[0]
    return None

def run_engine():
    global alert_counter
    
    while True:
        pps = random.randint(200, 1200)

        traffic_history.append({
            "time": datetime.now().strftime("%H:%M:%S"),
            "pps": pps
        })
        traffic_history[:] = traffic_history[-30:]

        # 40% chance of being blocked (suspicious)
        is_blocked = random.random() < 0.4
        
        event = {
            "time": datetime.now().strftime("%H:%M:%S"),
            "timestamp": datetime.now().isoformat(),  # ISO format for JavaScript
            "src": f"192.168.1.{random.randint(1,255)}",
            "dst": "8.8.8.8",
            "protocol": random.choice(["TCP", "UDP", "HTTP", "HTTPS"]),
            "port": random.choice([22, 53, 80, 443]),
            "size": f"{random.randint(1,20)} KB",
            "status": "Blocked" if is_blocked else "Passed",
            "attack": "Suspicious Activity" if is_blocked else "Normal",
            "severity": "High" if is_blocked else "Low"
        }

        latest_events.insert(0, event)
        latest_events[:] = latest_events[:10]

        metrics["total_packets"] += pps
        if is_blocked:
            metrics["suspicious"] += 1
            metrics["alerts"] += 1
            with alert_counter_lock:
                alert_counter += 1
                event["alert_id"] = alert_counter
            
            # Add to alerts list for the API
            alerts_list.insert(0, event)
            alerts_list[:] = alerts_list[:50]  # Keep last 50 alerts

        time.sleep(2)
