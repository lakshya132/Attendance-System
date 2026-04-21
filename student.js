const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');

if (!token || user.role !== 'student') {
  window.location.href = '/';
}

function logout() {
  localStorage.clear();
  window.location.href = '/';
}

async function loadStudentDashboard() {
  try {
    const response = await fetch(`${API_BASE_URL}/student/dashboard`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || 'Unable to load dashboard');
      return logout();
    }

    document.getElementById('studentName').textContent = `Welcome, ${data.student.name}`;
    document.getElementById('studentInfo').textContent = `${data.student.collegeId} | ${data.student.department} | Semester ${data.student.semester}`;
    document.getElementById('totalClasses').textContent = data.summary.totalClasses;
    document.getElementById('attendedClasses').textContent = data.summary.attendedClasses;
    document.getElementById('attendancePercentage').textContent = `${data.summary.attendancePercentage}%`;

    const alertBox = document.getElementById('alertBox');
    if (data.summary.lowAttendance) {
      alertBox.innerHTML = `<div class="alert alert-warning">Warning: Your attendance is below 75%. Please attend classes regularly.</div>`;
    } else {
      alertBox.innerHTML = `<div class="alert alert-success">Good job! Your attendance is above 75%.</div>`;
    }

    const tableBody = document.getElementById('attendanceTableBody');
    tableBody.innerHTML = '';

    if (data.records.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="3">No attendance records found.</td></tr>`;
      return;
    }

    data.records.forEach((record) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${record.date}</td>
        <td>${record.subject}</td>
        <td class="${record.status === 'Present' ? 'status-present' : 'status-absent'}">${record.status}</td>
      `;
      tableBody.appendChild(row);
    });
  } catch (error) {
    alert('Something went wrong while loading the dashboard.');
  }
}

loadStudentDashboard();
