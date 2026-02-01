
// Core App Logic for Teters College Student Portal

// --- Data Model ---
const defaultData = {
    student: {
        name: "Sebastian Teters",
        id: "2023-TC-8821",
        email: "sebastian.t@teters.edu",
        phone: "+1 (555) 019-2834",
        program: "B.Sc. Computer Science",
        semester: 6,
        cgpa: 3.92,
        attendance: 96,
        sportsScore: 94
    },
    academics: [
        { code: "CS-301", name: "Advanced Algorithms", credits: 4, grade: "A", points: 4.0 },
        { code: "CS-302", name: "System Architecture", credits: 3, grade: "A-", points: 3.7 },
        { code: "MAT-204", name: "Linear Algebra", credits: 4, grade: "A", points: 4.0 },
        { code: "HUM-101", name: "Philosophy of Mind", credits: 2, grade: "B+", points: 3.3 },
        { code: "CS-350", name: "Machine Learning Ops", credits: 3, grade: "A", points: 4.0 }
    ],
    assignments: [
        { id: 1, title: "Algorithm Analysis Report", course: "CS-301", due: "2026-02-05", status: "pending", desc: "Analyze the time complexity of the provided sorting algorithms." },
        { id: 2, title: "System Design Diagram", course: "CS-302", due: "2026-02-08", status: "pending", desc: "Create a UML diagram for the microservices architecture." },
        { id: 3, title: "Linear Transformations Quiz", course: "MAT-204", due: "2026-02-10", status: "submitted", desc: "Online quiz covering Chapter 4." }
    ],
    attendanceHistory: [
        { date: "2026-02-01", subject: "CS-301", status: "Present" },
        { date: "2026-02-01", subject: "CS-302", status: "Present" },
        { date: "2026-01-31", subject: "MAT-204", status: "Absent" },
        { date: "2026-01-30", subject: "CS-350", status: "Present" }
    ],
    sportsAchievements: [
        { title: "Regional Basketball MVP", date: "2025-11-15", icon: "emoji_events", desc: "Awarded for outstanding performance in the Tri-State tournament." },
        { title: "Varsity Team Captain", date: "2025-09-01", icon: "badge", desc: "Elected as captain for the 2025-2026 season." },
        { title: "Inter-College Gold Medal", date: "2024-05-20", icon: "military_tech", desc: "100m Sprint Champion." }
    ]
};

// Global State
let appData = {};

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadData();
    initApp();
});


function checkAuth() {
    // Check if we just logged in via URL param (Fix for local file protocol where localStorage might not share)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('auth') === 'true') {
        localStorage.setItem('teters_student_auth', 'true');
        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
    }

    const isAuth = localStorage.getItem('teters_student_auth');
    if (!isAuth) {
        window.location.href = 'login.html';
    }
}


function loadData() {
    const stored = localStorage.getItem('teters_app_data');
    if (stored) {
        appData = JSON.parse(stored);
        // Migrating old data if achievements are missing (simple check)
        if (!appData.sportsAchievements) {
            appData.sportsAchievements = defaultData.sportsAchievements;
        }
    } else {
        appData = JSON.parse(JSON.stringify(defaultData)); // Deep copy
        saveData();
    }
}

function saveData() {
    localStorage.setItem('teters_app_data', JSON.stringify(appData));
    // Refresh views if needed (simplified: just re-render current view or needed components)
    renderDashboard();
    // In a real app we'd have more reactive state, here we call renders manually when needed
}

function initApp() {
    renderHeader();
    renderDashboard();
    renderCoursesView();
    renderAssignmentsView();
    renderAttendanceView();
    renderSportsView();
    renderProfileView();
    setupNavigation();
    setupGlobalEvents();
    updateDate();
}

function setupGlobalEvents() {
    // Logout
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to logout?')) {
                localStorage.removeItem('teters_student_auth');
                window.location.href = 'login.html';
            }
        });
    }

    // Modal close
    window.onclick = function (event) {
        const modal = document.getElementById('app-modal');
        if (event.target == modal) {
            closeModal();
        }
    }
}

// --- Render Functions ---

function updateDate() {
    const dateEl = document.getElementById('current-date');
    if (dateEl) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateEl.textContent = new Date().toLocaleDateString('en-US', options);
    }
}

function renderHeader() {
    const welcomeEl = document.getElementById('welcome-message');
    if (welcomeEl) {
        const hour = new Date().getHours();
        let greeting = "Welcome back";
        if (hour < 12) greeting = "Good Morning";
        else if (hour < 18) greeting = "Good Afternoon";
        else greeting = "Good Evening";
        welcomeEl.textContent = `${greeting}, ${appData.student.name.split(' ')[0]}`;
    }

    document.getElementById('user-avatar').src = appData.student.avatar || "https://ui-avatars.com/api/?name=TC&background=D6AD60&color=000";
}

function renderDashboard() {
    // Stats
    document.getElementById('cgpa-value').textContent = appData.student.cgpa;
    document.getElementById('sports-score').textContent = `${appData.student.sportsScore}/100`;
    document.getElementById('attendance-value').textContent = `${appData.student.attendance}%`;

    // Academic List (Limit 3)
    const academicListEl = document.getElementById('subject-performance-list');
    if (academicListEl) {
        academicListEl.innerHTML = appData.academics.slice(0, 3).map(subject => `
             <div class="subject-item">
                <div class="subject-name">
                    <h4>${subject.name}</h4>
                    <span class="subject-meta">${subject.code} • ${subject.credits} Credits</span>
                </div>
                <div class="subject-grade">
                    <span class="grade-badge ${subject.grade.startsWith('A') ? 'good' : ''}">${subject.grade}</span>
                </div>
            </div>
        `).join('');
    }

    // Pending Assignments List (Limit 3)
    const assignmentListEl = document.getElementById('pending-assignments-list');
    if (assignmentListEl) {
        const pending = appData.assignments.filter(a => a.status === 'pending');
        assignmentListEl.innerHTML = pending.length ? pending.slice(0, 3).map(task => `
             <li class="subject-item" style="cursor: pointer" onclick="showAssignmentDetail(${task.id})">
                  <div class="subject-name">
                     <h4>${task.title}</h4>
                     <span class="subject-meta">${task.course} • Due ${new Date(task.due).toLocaleDateString()}</span>
                 </div>
                  <div class="subject-grade">
                     <span class="material-icons-outlined" style="font-size: 1rem; color: var(--color-text-accent);">arrow_forward</span>
                 </div>
             </li>
         `).join('') : '<p style="padding:1rem; color:grey;">No pending assignments.</p>';
    }
}

function renderCoursesView() {
    const coursesListEl = document.getElementById('courses-list');
    if (coursesListEl) {
        coursesListEl.innerHTML = appData.academics.map(course => `
            <div class="content-card luxury-card">
                 <div class="card-header">
                    <h3>${course.name}</h3>
                    <span class="grade-badge">${course.code}</span>
                </div>
                <div class="card-body">
                    <p style="color: grey; margin-bottom: 1rem;">Credits: ${course.credits}</p>
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-size:0.9rem; color:white;">Current Grade: <b style="color:#d4af37">${course.grade}</b></span>
                    </div>
                    <hr style="border-color:rgba(255,255,255,0.1); margin:1rem 0;">
                    <button class="text-btn">View Syllabus</button>
                    <button class="text-btn" style="margin-left: 1rem;">Materials</button>
                </div>
            </div>
        `).join('');
    }
}

function renderSportsView() {
    const container = document.getElementById('view-sports');
    if (!container) return;

    // Structure
    if (!container.querySelector('.dashboard-grid')) {
        container.innerHTML = `
            <h2 class="section-title">Sports Performance & Achievements</h2>
            <div class="dashboard-grid">
                 <!-- Main Stats -->
                 <div class="content-card luxury-card">
                    <div class="card-header"><h3>Active Sports</h3></div>
                    <div class="card-body sport-widget">
                         <div class="sport-badge">
                            <span class="material-icons-outlined" style="font-size: 4rem;">sports_basketball</span>
                            <span style="font-size: 1.2rem; margin-top:10px;">Varsity Basketball</span>
                            <span class="subject-meta">Position: Point Guard</span>
                        </div>
                    </div>
                 </div>

                 <!-- Score Card -->
                  <div class="content-card luxury-card">
                    <div class="card-header"><h3>Coach's Rating</h3></div>
                    <div class="card-body" style="text-align:center; padding: 2rem;">
                         <h1 style="font-size: 4rem; color: var(--color-text-accent); font-family: var(--font-serif);">${appData.student.sportsScore}</h1>
                         <p style="color:white;">Overall Performance Score</p>
                         <div style="margin-top:1rem; background: #333; height: 6px; border-radius:3px; overflow:hidden;">
                            <div style="width: ${appData.student.sportsScore}%; background: var(--color-text-accent); height:100%;"></div>
                         </div>
                    </div>
                 </div>

                 <!-- Achievements List -->
                 <div class="content-card luxury-card" style="grid-column: span 2;">
                    <div class="card-header"><h3>Achievements Wall</h3></div>
                    <div class="card-body">
                        <div class="stats-grid" id="achievements-list">
                            <!-- Injected JS -->
                        </div>
                    </div>
                 </div>
            </div>
         `;
    }

    const list = document.getElementById('achievements-list');
    if (list) {
        list.innerHTML = appData.sportsAchievements.map(ach => `
            <div class="stat-card" style="background: rgba(255,255,255,0.03); padding: 1rem; border-radius: 8px; border: 1px solid #333;">
                <div class="stat-icon" style="color: var(--color-text-accent);"><span class="material-icons-outlined">${ach.icon}</span></div>
                <div class="stat-info">
                    <span class="stat-label">${ach.date}</span>
                    <h4 style="color:white; margin-bottom: 0.2rem;">${ach.title}</h4>
                    <p style="font-size: 0.8rem; color: grey;">${ach.desc}</p>
                </div>
            </div>
        `).join('');
    }
}

function renderAssignmentsView() {
    // Populating the #view-assignments section
    const container = document.getElementById('view-assignments');
    if (!container) return;

    // We need to inject the HTML structure if it's empty or just placeholder
    const assignmentHTML = `
        <h2 class="section-title">Assignments & Tasks</h2>
        <div class="dashboard-grid">
             <div class="content-card luxury-card" style="grid-column: span 2;">
                <div class="card-header">
                    <h3>All Tasks</h3>
                </div>
                <div class="card-body">
                    <div id="full-assignment-list"></div>
                </div>
             </div>
        </div>
    `;

    // Only set if not already set customized
    if (!container.querySelector('.dashboard-grid')) {
        container.innerHTML = assignmentHTML;
    }

    const listContainer = document.getElementById('full-assignment-list');
    if (listContainer) {
        listContainer.innerHTML = appData.assignments.map(a => `
              <div class="subject-item">
                <div class="subject-name">
                    <h4>${a.title}</h4>
                    <span class="subject-meta">${a.course} • ${a.desc}</span>
                </div>
                <div class="subject-grade" style="display: flex; align-items: center; gap: 1rem;">
                    <span class="subject-meta">Due: ${new Date(a.due).toLocaleDateString()}</span>
                    ${a.status === 'pending'
                ? `<button class="text-btn" style="color: #4cd964;" onclick="submitAssignment(${a.id})">Mark Complete</button>`
                : `<span style="color: var(--color-text-secondary); font-size: 0.8rem;">Submitted</span>`}
                </div>
            </div>
        `).join('');
    }
}

function renderAttendanceView() {
    const container = document.getElementById('view-attendance');
    if (!container) return;

    const attendanceHTML = `
        <h2 class="section-title">Attendance Record</h2>
         <div class="dashboard-grid">
             <div class="content-card luxury-card" style="grid-column: span 2;">
                 <div class="card-header">
                    <h3>Recent History</h3>
                 </div>
                 <div class="card-body">
                    <table style="width: 100%; border-collapse: collapse; color: var(--color-text-secondary);">
                        <thead>
                            <tr style="text-align: left; border-bottom: 1px solid #333;">
                                <th style="padding: 10px;">Date</th>
                                <th style="padding: 10px;">Subject</th>
                                <th style="padding: 10px;">Status</th>
                            </tr>
                        </thead>
                        <tbody id="attendance-table-body">
                        </tbody>
                    </table>
                 </div>
             </div>
        </div>
    `;
    if (!container.querySelector('.dashboard-grid')) {
        container.innerHTML = attendanceHTML;
    }

    const tbody = document.getElementById('attendance-table-body');
    if (tbody) {
        tbody.innerHTML = appData.attendanceHistory.map(record => `
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                <td style="padding: 10px;">${record.date}</td>
                 <td style="padding: 10px;">${record.subject}</td>
                  <td style="padding: 10px; color: ${record.status === 'Present' ? '#4cd964' : '#ff4d4d'};">${record.status}</td>
            </tr>
        `).join('');
    }
}

function renderProfileView() {
    const container = document.getElementById('view-profile');
    if (!container) return;

    const profileHTML = `
        <h2 class="section-title">Student Profile</h2>
        <div class="dashboard-grid">
            <div class="content-card luxury-card">
                 <div class="card-header">
                    <h3>Personal Information</h3>
                </div>
                <div class="card-body">
                    <form id="profile-form" style="display: flex; flex-direction: column; gap: 1rem;">
                        <div class="input-group">
                            <label style="display:block; color:grey; margin-bottom:5px;">Full Name</label>
                            <input type="text" value="${appData.student.name}" disabled style="width:100%; padding: 10px; background: #222; border: 1px solid #333; color: grey; border-radius: 4px;">
                        </div>
                        <div class="input-group">
                             <label style="display:block; color:grey; margin-bottom:5px;">Email</label>
                            <input type="email" id="profile-email" value="${appData.student.email}" style="width:100%; padding: 10px; background: #333; border: 1px solid #444; color: white; border-radius: 4px;">
                        </div>
                         <div class="input-group">
                             <label style="display:block; color:grey; margin-bottom:5px;">Phone</label>
                            <input type="tel" id="profile-phone" value="${appData.student.phone}" style="width:100%; padding: 10px; background: #333; border: 1px solid #444; color: white; border-radius: 4px;">
                        </div>
                        <button type="button" onclick="saveProfile()" style="padding: 10px; background: var(--color-text-accent); border: none; font-weight: bold; cursor: pointer; border-radius: 4px; margin-top: 10px;">Save Changes</button>
                    </form>
                </div>
            </div>
             <div class="content-card luxury-card">
                <div class="card-header"><h3>Academic Details</h3></div>
                <div class="card-body">
                    <p><strong>Student ID:</strong> ${appData.student.id}</p>
                    <p><strong>Program:</strong> ${appData.student.program}</p>
                    <p><strong>Semester:</strong> ${appData.student.semester}</p>
                </div>
            </div>
        </div>
    `;

    if (!container.querySelector('.dashboard-grid')) {
        container.innerHTML = profileHTML;
    }
}

// --- Action Functions ---

window.submitAssignment = function (id) {
    const task = appData.assignments.find(a => a.id === id);
    if (task) {
        if (confirm(`Submit "${task.title}"?`)) {
            task.status = 'submitted';
            saveData();
            // Re-render
            initApp();
            alert('Assignment submitted successfully!');
        }
    }
};

window.saveProfile = function () {
    const newEmail = document.getElementById('profile-email').value;
    const newPhone = document.getElementById('profile-phone').value;

    appData.student.email = newEmail;
    appData.student.phone = newPhone;

    saveData();
    alert('Profile updated successfully!');
};

window.showAssignmentDetail = function (id) {
    // Switch to assignment view
    document.querySelector('[data-target="assignments"]').click();
};

// --- Helpers ---

function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.view-section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active class from all nav items
            navItems.forEach(nav => nav.classList.remove('active'));
            // Add active to clicked
            item.classList.add('active');

            // Hide all sections
            sections.forEach(sec => sec.classList.remove('active'));

            // Show target section
            const targetId = `view-${item.dataset.target}`;
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.classList.add('active');

                // Refresh specific views on enter
                if (item.dataset.target === 'assignments') renderAssignmentsView();
                if (item.dataset.target === 'attendance') renderAttendanceView();
                if (item.dataset.target === 'profile') renderProfileView();
                if (item.dataset.target === 'sports') renderSportsView();
            }
        });
    });
}
