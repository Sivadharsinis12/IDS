// Mock Data - In a real app, this would come from your Python backend or localStorage
const eventData = [
    { time: "2026-02-11 10:45:02", src: "192.168.1.105", dest: "10.0.0.1", cat: "SQL Injection", sev: "Critical", status: "Blocked", proto: "TCP/HTTPS", sig: "ET-WEB-SQL-INJECT", payload: "GET /user?id=1' OR '1'='1 -- HTTP/1.1\nHost: internal-db\nUser-Agent: sqlmap/1.4" },
    { time: "2026-02-11 11:02:15", src: "45.122.33.10", dest: "10.0.0.5", cat: "Port Scan", sev: "Medium", status: "Logged", proto: "TCP/SYN", sig: "ET-SCAN-NMAP", payload: "SYN Packet Scan on Ports 22, 80, 443, 8080" },
    { time: "2026-02-11 11:15:44", src: "172.16.0.44", dest: "8.8.8.8", cat: "Anomalous DNS", sev: "Low", status: "Passed", proto: "UDP/53", sig: "DNS-TUNNEL-IDENT", payload: "Standard Query 0x1234 A aaaa.vps-out.com" }
];

function loadHistory() {
    const tableBody = document.getElementById('eventTable');
    tableBody.innerHTML = eventData.map((event, index) => `
        <tr class="hover:bg-gray-50 cursor-pointer transition" onclick="showDetail(${index})">
            <td class="px-6 py-4 text-gray-500 text-xs">${event.time}</td>
            <td class="px-6 py-4 font-medium text-gray-800">${event.src}</td>
            <td class="px-6 py-4 text-gray-600">${event.cat}</td>
            <td class="px-6 py-4">
                <span class="px-2 py-1 rounded text-[10px] font-black uppercase ${
                    event.sev === 'Critical' ? 'bg-red-100 text-red-600' : 
                    event.sev === 'Medium' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                }">${event.sev}</span>
            </td>
            <td class="px-6 py-4 font-bold text-xs ${event.status === 'Blocked' ? 'text-red-500' : 'text-green-500'}">${event.status}</td>
        </tr>
    `).join('');
}

function showDetail(index) {
    const event = eventData[index];
    document.getElementById('sig').innerText = event.sig;
    document.getElementById('proto').innerText = event.proto;
    document.getElementById('packet').innerText = event.payload;
}

// Initialize
loadHistory();