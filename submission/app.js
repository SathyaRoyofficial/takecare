const API_URL = 'https://fedskillstest.coalitiontechnologies.workers.dev';
const AUTH_TOKEN = btoa('coalition:skills-test');

async function fetchPatientData() {
  try {
    const response = await fetch(API_URL, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${AUTH_TOKEN}`
      }
    });
    if (!response.ok) throw new Error('Failed to fetch data');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching patient data:', error);
    return [];
  }
}

function renderPatientsList(patients) {
  const listContainer = document.getElementById('patientsList');
  listContainer.innerHTML = '';

  patients.forEach(patient => {
    const isJessica = patient.name === 'Jessica Taylor';
    const div = document.createElement('div');
    div.className = `patient-item ${isJessica ? 'selected' : ''}`;
    
    div.innerHTML = `
      <div class="patient-info">
        <img src="${patient.profile_picture}" alt="${patient.name}">
        <div class="patient-details">
          <p class="name">${patient.name}</p>
          <p class="demographics">${patient.gender}, ${patient.age}</p>
        </div>
      </div>
      <img src="assets/more_horiz_FILL0_wght300_GRAD0_opsz24.svg" alt="More">
    `;
    listContainer.appendChild(div);
  });
}

function renderProfile(patient) {
  document.getElementById('profilePicture').src = patient.profile_picture;
  document.getElementById('profileName').textContent = patient.name;
  
  // Format DOB (assuming MM/DD/YYYY to Month D, YYYY if needed, else raw)
  const dobOptions = { year: 'numeric', month: 'long', day: 'numeric' };
  const dobDate = new Date(patient.date_of_birth);
  document.getElementById('profileDOB').textContent = isNaN(dobDate) ? patient.date_of_birth : dobDate.toLocaleDateString('en-US', dobOptions);
  
  document.getElementById('profileGender').textContent = patient.gender;
  document.getElementById('profilePhone').textContent = patient.phone_number;
  document.getElementById('profileEmergency').textContent = patient.emergency_contact;
  document.getElementById('profileInsurance').textContent = patient.insurance_type;
  
  // Update Gender Icon
  const genderIconSrc = patient.gender.toLowerCase() === 'female' ? 'assets/FemaleIcon.svg' : 'assets/MaleIcon.svg';
  document.getElementById('genderIcon').src = genderIconSrc;
}

function renderVitalSigns(diagnosisHistory) {
  if (!diagnosisHistory || diagnosisHistory.length === 0) return;
  const latest = diagnosisHistory[0];

  document.getElementById('respValue').textContent = `${latest.respiratory_rate.value} bpm`;
  document.getElementById('respStatus').textContent = latest.respiratory_rate.levels;
  
  document.getElementById('tempValue').textContent = `${latest.temperature.value} °F`;
  document.getElementById('tempStatus').textContent = latest.temperature.levels;
  
  document.getElementById('heartValue').textContent = `${latest.heart_rate.value} bpm`;
  document.getElementById('heartStatus').textContent = latest.heart_rate.levels;
}

function renderDiagnosticList(diagnosticList) {
  const tbody = document.getElementById('diagnosticTableBody');
  tbody.innerHTML = '';
  
  diagnosticList.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.name}</td>
      <td>${item.description}</td>
      <td>${item.status}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderLabResults(labResults) {
  const listContainer = document.getElementById('labResultsList');
  listContainer.innerHTML = '';
  
  labResults.forEach(item => {
    const li = document.createElement('li');
    li.className = 'result-item';
    li.innerHTML = `
      <span>${item}</span>
      <img src="assets/download_FILL0_wght300_GRAD0_opsz24 (1).svg" alt="Download">
    `;
    listContainer.appendChild(li);
  });
}

function renderChart(diagnosisHistory) {
  // Get last 6 months, reversing to show chronological order
  const chartData = diagnosisHistory.slice(0, 6).reverse();
  
  const labels = chartData.map(d => `${d.month.substring(0,3)}, ${d.year}`);
  const systolicData = chartData.map(d => d.blood_pressure.systolic.value);
  const diastolicData = chartData.map(d => d.blood_pressure.diastolic.value);

  // Update Legend Values for latest (which is the last item in the reversed array)
  const latest = chartData[chartData.length - 1];
  document.getElementById('systolicValue').textContent = latest.blood_pressure.systolic.value;
  document.getElementById('systolicStatus').textContent = latest.blood_pressure.systolic.levels;
  
  document.getElementById('diastolicValue').textContent = latest.blood_pressure.diastolic.value;
  document.getElementById('diastolicStatus').textContent = latest.blood_pressure.diastolic.levels;
  
  // Set icons
  const sysIcon = document.getElementById('systolicIcon');
  if (latest.blood_pressure.systolic.levels.toLowerCase().includes('higher')) {
    sysIcon.src = 'assets/ArrowUp.svg';
  } else if (latest.blood_pressure.systolic.levels.toLowerCase().includes('lower')) {
    sysIcon.src = 'assets/ArrowDown.svg';
  } else {
    sysIcon.style.display = 'none'; // Normal
  }

  const diaIcon = document.getElementById('diastolicIcon');
  if (latest.blood_pressure.diastolic.levels.toLowerCase().includes('higher')) {
    diaIcon.src = 'assets/ArrowUp.svg';
  } else if (latest.blood_pressure.diastolic.levels.toLowerCase().includes('lower')) {
    diaIcon.src = 'assets/ArrowDown.svg';
  } else {
    diaIcon.style.display = 'none'; // Normal
  }

  const ctx = document.getElementById('bpChart').getContext('2d');
  
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Systolic',
          data: systolicData,
          borderColor: '#E66FD2',
          backgroundColor: '#E66FD2',
          tension: 0.4,
          pointRadius: 6,
          pointBackgroundColor: '#E66FD2',
          pointBorderColor: '#FFFFFF',
          pointBorderWidth: 1,
          yAxisID: 'y'
        },
        {
          label: 'Diastolic',
          data: diastolicData,
          borderColor: '#8C6FE6',
          backgroundColor: '#8C6FE6',
          tension: 0.4,
          pointRadius: 6,
          pointBackgroundColor: '#8C6FE6',
          pointBorderColor: '#FFFFFF',
          pointBorderWidth: 1,
          yAxisID: 'y1'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      stacked: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: '#072635',
          titleFont: { family: 'Manrope', size: 13 },
          bodyFont: { family: 'Manrope', size: 13 },
          padding: 10,
          cornerRadius: 8,
          displayColors: true
        }
      },
      scales: {
        y: {
          type: 'linear',
          display: true,
          position: 'left',
          min: 60,
          max: 180,
          ticks: {
            stepSize: 20,
            font: { family: 'Manrope', size: 12 },
            color: '#072635'
          },
          grid: {
            color: '#CBC8D4',
            drawBorder: false
          }
        },
        y1: {
          type: 'linear',
          display: true,
          position: 'right',
          min: 60,
          max: 180,
          ticks: {
            stepSize: 20,
            font: { family: 'Manrope', size: 12 },
            color: '#072635'
          },
          grid: {
            drawOnChartArea: false, // only want the grid lines for one axis to show up
          }
        },
        x: {
          ticks: {
            font: { family: 'Manrope', size: 12 },
            color: '#072635'
          },
          grid: {
            display: false,
            drawBorder: false
          }
        }
      }
    }
  });
}

async function init() {
  const patients = await fetchPatientData();
  if (!patients.length) return;

  // Render all patients in sidebar
  renderPatientsList(patients);

  // Find Jessica Taylor
  const jessica = patients.find(p => p.name === 'Jessica Taylor');
  if (jessica) {
    renderProfile(jessica);
    renderChart(jessica.diagnosis_history);
    renderVitalSigns(jessica.diagnosis_history);
    renderDiagnosticList(jessica.diagnostic_list);
    renderLabResults(jessica.lab_results);
  }
}

// Initialize the dashboard
document.addEventListener('DOMContentLoaded', init);
