let currentRole = 'student';

const studentTab = document.getElementById('studentTab');
const teacherTab = document.getElementById('teacherTab');
const loginTitle = document.getElementById('loginTitle');
const loginForm = document.getElementById('loginForm');
const message = document.getElementById('message');

studentTab.addEventListener('click', () => switchRole('student'));
teacherTab.addEventListener('click', () => switchRole('teacher'));

function switchRole(role) {
  currentRole = role;
  loginTitle.textContent = role === 'student' ? 'Student Login' : 'Teacher Login';
  studentTab.classList.toggle('active', role === 'student');
  teacherTab.classList.toggle('active', role === 'teacher');
  message.textContent = '';
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const collegeId = document.getElementById('collegeId').value.trim();
  const password = document.getElementById('password').value.trim();

  try {
    const response = await fetch(`${API_BASE_URL}/auth/${currentRole}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collegeId, password })
    });

    const data = await response.json();

    if (!response.ok) {
      message.textContent = data.message || 'Login failed';
      return;
    }

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    if (data.user.role === 'student') {
      window.location.href = '/student-dashboard.html';
    } else {
      window.location.href = '/teacher-dashboard.html';
    }
  } catch (error) {
    message.textContent = 'Server error. Please try again.';
  }
});
