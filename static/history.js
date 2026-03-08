// Global variable to store all history data and filtered data
let allHistoryData = [];
let filteredData = [];

// Load history data from API
async function loadHistory() {
    try {
        const response = await fetch('/api/history');
        const data = await response.json();
        allHistoryData = data.history || [];
        applyFilters(); // Apply current filters to new data
    } catch (error) {
        console.error('Error loading history:', error);
        allHistoryData = [];
        filteredData = [];
        renderHistoryTable(filteredData);
    }
}

// Apply filters to the data
function applyFilters() {
    const filterDate = document.getElementById('filterDate')?.value || 'all';
    const filterSeverity = document.getElementById('filterSeverity')?.value || 'all';
    const filterAttack = document.getElementById('filterAttack')?.value || 'all';
    const filterStatus = document.getElementById('filterStatus')?.value || 'all';

    filteredData = allHistoryData.filter(event => {
        // Filter by severity
        if (filterSeverity !== 'all' && event.severity !== filterSeverity) {
            return false;
        }

        // Filter by attack type
        if (filterAttack !== 'all' && event.attack !== filterAttack) {
            return false;
        }

        // Filter by status
        if (filterStatus !== 'all' && event.status !== filterStatus) {
            return false;
        }

        // Filter by date (for mock data, we show all since timestamps don't have full dates)
        if (filterDate !== 'all') {
            // For real implementation, you would parse timestamps and compare
            // Since our data only has time, we'll show all for now
            return true;
        }

        return true;
    });

    renderHistoryTable(filteredData);
}

// Render the history table
function renderHistoryTable(events) {
    const tableBody = document.getElementById('eventTable');
    if (!tableBody) return;
    
    if (events.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="px-6 py-8 text-center text-gray-500">
                    No events found matching the current filters.
                </td>
            </tr>
        `;
        return;
    }
    
    tableBody.innerHTML = events.map((event, index) => `
        <tr class="hover:bg-gray-50 cursor-pointer transition" onclick="showDetail(${index})">
            <td class="px-6 py-4 text-gray-500 text-xs">${event.timestamp || '-'}</td>
            <td class="px-6 py-4 font-medium text-gray-800">${event.src || '-'}</td>
            <td class="px-6 py-4 text-gray-600">${event.dst || '-'}</td>
            <td class="px-6 py-4">
                <span class="px-2 py-1 rounded text-[10px] font-black uppercase ${
                    event.attack === 'Suspicious Activity' ? 'bg-red-100 text-red-600' : 
                    event.attack === 'Normal' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                }">${event.attack || 'Normal'}</span>
            </td>
            <td class="px-6 py-4">
                <span class="px-2 py-1 rounded text-[10px] font-black uppercase ${
                    event.severity === 'High' ? 'bg-red-100 text-red-600' : 
                    event.severity === 'Medium' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'
                }">${event.severity || 'Low'}</span>
            </td>
            <td class="px-6 py-4 font-bold text-xs ${event.status === 'Blocked' ? 'text-red-500' : 'text-green-500'}">
                ${event.status || 'Passed'}
            </td>
        </tr>
    `).join('');
}

// Show detailed view for an event
function showDetail(index) {
    const event = filteredData[index];
    if (!event) return;
    
    // Update detail panel if elements exist
    const sigEl = document.getElementById('sig');
    const protoEl = document.getElementById('proto');
    const packetEl = document.getElementById('packet');
    
    if (sigEl) sigEl.innerText = event.attack || 'N/A';
    if (protoEl) protoEl.innerText = `${event.protocol || 'TCP'}/${event.port || '80'}`;
    if (packetEl) packetEl.innerText = `Source: ${event.src}\nDestination: ${event.dst}\nSize: ${event.size}\nStatus: ${event.status}`;
}

// Export filtered data to CSV
function exportToCSV() {
    if (filteredData.length === 0) {
        alert('No data to export!');
        return;
    }
    
    // CSV headers
    const headers = ['Timestamp', 'Source IP', 'Destination IP', 'Protocol', 'Port', 'Attack Category', 'Severity', 'Status', 'Size'];
    
    // Create CSV rows
    const csvRows = [headers.join(',')];
    
    filteredData.forEach(event => {
        const row = [
            event.timestamp || '',
            event.src || '',
            event.dst || '',
            event.protocol || '',
            event.port || '',
            event.attack || '',
            event.severity || '',
            event.status || '',
            event.size || ''
        ];
        // Escape commas and quotes
        const escapedRow = row.map(field => {
            const value = String(field);
            if (value.includes(',') || value.includes('"') || value.includes('\n')) {
                return '"' + value.replace(/"/g, '""') + '"';
            }
            return value;
        });
        csvRows.push(escapedRow.join(','));
    });
    
    // Create and download the CSV file
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const date = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
    link.setAttribute('download', `ids_history_${date}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    URL.revokeObjectURL(url);
}

// Initialize - load data on page load
document.addEventListener('DOMContentLoaded', function() {
    loadHistory();
    
    // Set up auto-refresh every 3 seconds
    setInterval(loadHistory, 3000);
    
    // Set up refresh button handler
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            loadHistory();
        });
    }
    
    // Set up export CSV button handler
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportToCSV);
    }
    
    // Set up filter dropdown handlers
    const filterDate = document.getElementById('filterDate');
    const filterSeverity = document.getElementById('filterSeverity');
    const filterAttack = document.getElementById('filterAttack');
    const filterStatus = document.getElementById('filterStatus');
    
    if (filterDate) filterDate.addEventListener('change', applyFilters);
    if (filterSeverity) filterSeverity.addEventListener('change', applyFilters);
    if (filterAttack) filterAttack.addEventListener('change', applyFilters);
    if (filterStatus) filterStatus.addEventListener('change', applyFilters);
});

// Make functions available globally for onclick handlers
window.loadHistory = loadHistory;
window.exportToCSV = exportToCSV;
window.showDetail = showDetail;
window.applyFilters = applyFilters;

