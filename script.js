let count = 0;
let chartLabels = [];
let chartData = [];

let occupancyChart; // global variable to hold chart instance
const maxCapacity = 10;
const logs = JSON.parse(localStorage.getItem("logs")) || [];
let temperature = 22.0;
function updateCount() {
  document.getElementById("count").textContent = count;
  document.getElementById("max").textContent = maxCapacity;

  const progress = (count / maxCapacity) * 100;
  document.getElementById("progress-bar").style.width = `${progress}%`;
  document.getElementById("percentage").textContent = `${Math.round((count / maxCapacity) * 100)}%`;

  const alertBox = document.getElementById("alert");
  alertBox.textContent = count >= maxCapacity ? "⚠️ Room is at full capacity!" : "";
}

function updateLogs() {
  localStorage.setItem("logs", JSON.stringify(logs));
  document.getElementById("logDisplay").innerHTML = logs.map(log => `• ${log}`).join("<br>");
}
function renderChart() {
  const ctx = document.getElementById("occupancyChart").getContext("2d");
  occupancyChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: chartLabels,
      datasets: [{
        label: "Room Occupancy Over Time",
        data: chartData,
        borderColor: "#007bff",
        backgroundColor: "rgba(0,123,255,0.2)",
        fill: true,
        tension: 0.3
      }]
    },
    options: {
      scales: {
        y: { beginAtZero: true, max: maxCapacity }
      }
    }
  });
}
function updateTemperature() {
  // Simulate light random changes between -1.0 and +1.0
  const delta = Math.random() * 2 - 1;
  temperature = Math.max(16, Math.min(35, temperature + delta)); // limit range
  document.getElementById("tempDisplay").textContent = `${temperature.toFixed(1)} °C`;

  logEvent(`Temperature updated to ${temperature.toFixed(1)} °C`, "Sensor Panel");
  const tempDisplay = document.getElementById("tempDisplay");

if (temperature > 30) {
  tempDisplay.style.color = "red";
} else if (temperature < 18) {
  tempDisplay.style.color = "blue";
} else {
  tempDisplay.style.color = "#007ACC"; // default
 
}
}
function checkConditions(){
  if (count >= max && temperature > 30) {
  alert("⚠️ Ventilation Needed! Room is overcrowded and hot.");
}
}

function enterRoom() {
  if (count < maxCapacity) {
    count++;
    chartLabels.push(new Date().toLocaleTimeString());
chartData.push(count);

if (occupancyChart) {
  occupancyChart.update();
}
   logs.push(`Entered at ${new Date().toLocaleString()} (Count: ${count})`);
    updateCount();
    updateLogs();
  } else {
    document.getElementById("alert").textContent = "⚠️ Room is full!";
  }
}

function exitRoom() {
  if (count > 0) {
    count--;
    chartLabels.push(new Date().toLocaleTimeString());
chartData.push(count);

if (occupancyChart) {
  occupancyChart.update();
}
   logs.push(`Exited at ${new Date().toLocaleString()} (Count: ${count})`);
    updateCount();
    updateLogs();
    renderChart()
  }
}

function resetRoom() {
  count = 0;
 logs.push(`Reset at ${new Date().toLocaleString()} (Count: ${count})`);
  updateCount();
  updateLogs();
}
function clearLogs() {
  logs.length = 0; // clear array
  localStorage.removeItem("logs"); // remove from storage
  updateLogs();
}

function showTodayLogs() {
  const today = new Date().toDateString();
  const filtered = logs.filter(entry => {
    const timestamp = entry.split(" at ")[1];
    return new Date(timestamp).toDateString() === today;
  });
  document.getElementById("logDisplay").innerHTML = filtered.map(log => `• ${log}`).join("<br>");
}

function exportLogs() {
  let csvContent = "Action,Timestamp,Count\n";
  logs.forEach(log => {
    // Example log: "Entered at 9:45:21 AM (Count: 1)"
    let match = log.match(/(Entered|Exited|Reset) at ([^()]+) \(Count: (\d+)\)/);
    if (match) {
      const [, action, timestamp, count] = match;
      csvContent += `${action},${timestamp},${count}\n`;
    }
  });

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "room_logs.csv";
  a.click();
}
function toggleTheme() {
  document.body.classList.toggle("dark");
}
function login(roleFromStorage = null) {
  const role = roleFromStorage || document.getElementById("username").value.toLowerCase();
  if (role === "admin" || role === "guest") {
    document.getElementById("loginScreen").style.display = "none";
    document.getElementById("mainInterface").style.display = "block";
    speak(`Welcome ${role}, room occupancy is normal.`);
    logs.push(`${role.charAt(0).toUpperCase() + role.slice(1)} logged in at ${new Date().toLocaleString()}`);
    updateLogs();
  } else {
    alert("Invalid role. Type 'admin' or 'guest'.");
  }
}

function logout() {
  localStorage.removeItem("role");
  document.getElementById("alert").textContent = `👋 Logged out`;
}


window.onload = function () {
  updateCount();
  updateLogs();
  renderChart()
  updateTemperature(); 
  setInterval(updateTemperature, 5000);
};