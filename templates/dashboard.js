// Initialize Icons
lucide.createIcons();

// Socket.IO
const socket = io();

// Listen for new flows
socket.on("new_flow", function(data) {
    console.log("New flow:", data);
    // Update UI with new flow data
    // For example, update a table or list of flows
});

// Listen for new alerts
socket.on("new_alert", function(data) {
    console.log("New alert:", data);
    // Update UI with new alert
    // For example, add to alerts section
});

// Chart
const ctx = document.getElementById('trafficChart');

new Chart(ctx, {
    type: 'line',
    data: {
        labels: ['10:00','10:10','10:20','10:30','10:40','10:50'],
        datasets: [{
            data: [120, 190, 150, 220, 180, 250],
            borderColor: '#936348',
            backgroundColor: 'rgba(147,99,72,0.1)',
            fill: true,
            tension: 0.4
        }]
    },
    options: {
        plugins: { legend: { display: false } },
        scales: {
            y: { display:false },
            x: { display:true }
        }
    }
});
