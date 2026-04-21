const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');
let students = [];

if (!token || user.role !== 'teacher') {
  window.location.href = '/';
}

function logout() {
  localStorage.clear();
  window.location.href = '/';
}

function setTodayDate() {
  document.getElementById('attendanceDate').value = new Date().toISOString().split('T')[0];
  if (user.subject) {
    document.getElementById('subject').value = user.subject;
  }
}

async function loadTeacherDashboard() {
  try {
    const [dashboardResponse, studentsResponse] = await Promise.all([
      fetch(`${API_BASE_URL}/teacher/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      }),
      fetch(`${API_BASE_URL}/teacher/students`, {
        headers: { Authorization: `Bearer ${token}` }
      })
    ]);

    const dashboardData = await dashboardResponse.json();
    const studentsData = await studentsResponse.json();

    if (!dashboardResponse.ok || !studentsResponse.ok) {
      alert('Unable to load teacher dashboard');
      return logout();
    }

    document.getElementById('teacherName').textContent = `Welcome, ${dashboardData.teacher.name}`;
    document.getElementById('teacherInfo').textContent = `${dashboardData.teacher.collegeId} | Subject: ${dashboardData.teacher.subject || 'Not assigned'} | Students: ${dashboardData.stats.totalStudents}`;

    students = studentsData;
    renderStudents();
  } catch (error) {
    alert('Error while loading dashboard');
  }
}

function renderStudents() {
  const tableBody = document.getElementById('studentTableBody');
  tableBody.innerHTML = '';

  if (students.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="4">No students found.</td></tr>`;
    return;
  }

  students.forEach((student) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${student.name}</td>
      <td>${student.collegeId}</td>
      <td>
        <select id="status-${student._id}">
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
        </select>
      </td>
      <td>
        <button class="small-btn" onclick="viewReport('${student._id}')">View Report</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

async function submitAttendance() {
  const subject = document.getElementById('subject').value.trim();
  const date = document.getElementById('attendanceDate').value;
  const teacherMessage = document.getElementById('teacherMessage');

  if (!subject || !date) {
    teacherMessage.textContent = 'Please enter subject and date.';
    return;
  }

  const records = students.map((student) => ({
    studentId: student._id,
    status: document.getElementById(`status-${student._id}`).value
  }));

  try {
    const response = await fetch(`${API_BASE_URL}/attendance/mark`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ subject, date, records })
    });

    const data = await response.json();

    if (!response.ok) {
      teacherMessage.textContent = data.message || 'Failed to save attendance';
      return;
    }

    teacherMessage.style.color = '#047857';
    teacherMessage.textContent = data.message;
  } catch (error) {
    teacherMessage.textContent = 'Server error while saving attendance';
  }
}

async function viewReport(studentId) {
  const reportArea = document.getElementById('reportArea');
  reportArea.innerHTML = 'Loading report...';

  try {
    const response = await fetch(`${API_BASE_URL}/teacher/report/${studentId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await response.json();

    if (!response.ok) {
      reportArea.innerHTML = data.message || 'Unable to load report';
      return;
    }

    reportArea.innerHTML = `
      <strong>Name:</strong> ${data.student.name}<br>
      <strong>College ID:</strong> ${data.student.collegeId}<br>
      <strong>Total Classes:</strong> ${data.summary.totalClasses}<br>
      <strong>Attended Classes:</strong> ${data.summary.attendedClasses}<br>
      <strong>Attendance Percentage:</strong> ${data.summary.attendancePercentage}%<br>
      <strong>Status:</strong> ${data.summary.lowAttendance ? 'Low Attendance Warning' : 'Attendance is Good'}
    `;
  } catch (error) {
    reportArea.innerHTML = 'Error while fetching report';
  }
}

setTodayDate();
loadTeacherDashboard();
