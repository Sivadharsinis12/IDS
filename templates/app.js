// ================= ALERTS =================
fetch("http://127.0.0.1:5000/alerts")
  .then(res => res.json())
  .then(data => {
    const list = document.getElementById("alertList");
    if (!list) return;

    list.innerHTML = "";
    data.slice(-5).reverse().forEach(a => {
      const div = document.createElement("div");
      div.className = "alert " + a.severity.toLowerCase();
      div.innerHTML = `
        <div class="alert-title">${a.attack}</div>
        <div class="alert-desc">${a.source} → ${a.destination}</div>
      `;
      list.appendChild(div);
    });
  });

// ================= CSV =================
function exportCSV() {
  window.location.href = "http://127.0.0.1:5000/export-csv";
}

// ================= CHART =================
const ctx = document.getElementById("trafficChart");
if (ctx) {
  const chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: [],
      datasets: [{
        data: [],
        borderColor: "#8b5a2b",
        fill: true,
        backgroundColor: "rgba(139,90,43,0.15)",
        tension: 0.4,
        pointRadius: 0
      }]
    },
    options: {
      plugins: { legend: { display: false } },
      scales: { x: { display: false } }
    }
  });

  setInterval(() => {
    fetch("http://127.0.0.1:5000/api/traffic")
      .then(r => r.json())
      .then(d => {
        chart.data.labels.push(d.time);
        chart.data.datasets[0].data.push(d.pps);
        if (chart.data.labels.length > 20) {
          chart.data.labels.shift();
          chart.data.datasets[0].data.shift();
        }
        chart.update();
      });
  }, 2000);
}
