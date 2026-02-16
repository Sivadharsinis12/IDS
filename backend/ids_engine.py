import random, time
from datetime import datetime

traffic_history = []
latest_events = []
metrics = {
    "total_packets": 0,
    "suspicious": 0,
    "alerts": 0,
    "status": "Stable"
}

def run_engine():
    while True:
        pps = random.randint(200, 1200)

        traffic_history.append({
            "time": datetime.now().strftime("%H:%M:%S"),
            "pps": pps
        })
        traffic_history[:] = traffic_history[-30:]

        event = {
            "time": datetime.now().strftime("%H:%M:%S"),
            "src": f"192.168.1.{random.randint(1,255)}",
            "dst": "8.8.8.8",
            "protocol": random.choice(["TCP", "UDP", "HTTP", "HTTPS"]),
            "port": random.choice([22, 53, 80, 443]),
            "size": f"{random.randint(1,20)} KB",
            "status": random.choice(["Passed", "Blocked"]),
            "attack": "Suspicious Activity",
            "severity": "High"
        }

        latest_events.insert(0, event)
        latest_events[:] = latest_events[:10]

        metrics["total_packets"] += pps
        if event["status"] == "Blocked":
            metrics["suspicious"] += 1
            metrics["alerts"] += 1

        # Yield flow event
        yield {"type": "flow", "data": event}

        # If blocked, yield alert event
        if event["status"] == "Blocked":
            alert_data = {
                "type": "HIGH SEVERITY",
                "title": "Suspicious Connection",
                "desc": f"Activity detected from {event['src']} on port {event['port']}",
                "color": "red"
            }
            yield {"type": "alert", "data": alert_data}

        time.sleep(2)
