const ctx = document.getElementById("trafficChart").getContext("2d");

const trafficChart = new Chart(ctx, {
  type: "line",
  data: {
    labels: [],
    datasets: [{
      label: "Packets Per Second",
      data: [],
      borderWidth: 3,
      tension: 0.4,
      fill: true,
      borderColor: "#8b5a2b",
      backgroundColor: "rgba(139,90,43,0.12)",
      pointRadius: 0
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      x: { ticks: { color: "#9ca3af" } },
      y: { beginAtZero: true, ticks: { color: "#9ca3af" } }
    }
  }
});

async function updateTraffic() {
  const res = await fetch("/api/traffic");
  const data = await res.json();

  trafficChart.data.labels = data.map(d => d.time);
  trafficChart.data.datasets[0].data = data.map(d => d.pps);
  trafficChart.update();
}

setInterval(updateTraffic, 2000);
updateTraffic();
