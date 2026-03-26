// --- State & Constants ---
const STORAGE_KEY = 'routineVisTasks';
const THEME_KEY = 'routineVisTheme';

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || generateSampleTasks();
let isDarkMode = localStorage.getItem(THEME_KEY) === 'dark';

const CATEGORY_COLORS = {
    'Work': 'var(--cat-work)',
    'Study': 'var(--cat-study)',
    'Fitness': 'var(--cat-fitness)',
    'Personal': 'var(--cat-personal)',
    'Other': 'var(--cat-other)'
};

const QUOTES = [
    "The secret of your future is hidden in your daily routine.",
    "Winning is a habit. Unfortunately, so is losing.",
    "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
    "Early to bed and early to rise makes a man healthy, wealthy, and wise."
];

// --- DOM Elements ---
const elements = {
    themeToggle: document.getElementById('themeToggle'),
    moonIcon: document.getElementById('moonIcon'),
    sunIcon: document.getElementById('sunIcon'),
    addTaskBtn: document.getElementById('addTaskBtn'),
    taskModal: document.getElementById('taskModal'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    cancelBtn: document.getElementById('cancelBtn'),
    taskForm: document.getElementById('taskForm'),
    
    // Timeline
    timelineGrid: document.getElementById('timelineGrid'),
    tasksContainer: document.getElementById('tasksContainer'),
    currentTimeLine: document.getElementById('currentTimeLine'),
    categoryFilter: document.getElementById('categoryFilter'),
    
    // Globals & Stats
    realTimeClock: document.getElementById('realTimeClock'),
    greetingMessage: document.getElementById('greetingMessage'),
    currentDate: document.getElementById('currentDate'),
    dailyQuote: document.getElementById('dailyQuote'),
    toastContainer: document.getElementById('toastContainer'),
    
    // Dashboard Components
    totalTasks: document.getElementById('totalTasks'),
    overallProgress: document.getElementById('overallProgress'),
    completionPercentage: document.getElementById('completionPercentage'),
    categoryChart: document.getElementById('categoryChart'),
    categoryLegend: document.getElementById('categoryLegend'),
    
    // List container
    taskListContainer: document.getElementById('taskListContainer'),
    
    // Navigation
    navLinks: document.querySelectorAll('.nav-link'),
    appViews: document.querySelectorAll('.app-view')
};

// --- Initialization ---
function init() {
    applyTheme();
    setInitialData();
    renderTimelineGrid();
    renderAllViews();
    setInterval(updateRealTime, 1000);
    updateRealTime();
    setupEventListeners();
    scrollToCurrentTime();
}

function renderAllViews() {
    renderTimelineTasks();
    renderDashboard();
    renderListTasks();
}

function setInitialData() {
    elements.dailyQuote.innerText = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    const now = new Date();
    elements.currentDate.innerText = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const hour = now.getHours();
    let greeting = "Good Evening,";
    if (hour < 12) greeting = "Good Morning,";
    else if (hour < 18) greeting = "Good Afternoon,";
    elements.greetingMessage.innerText = greeting;
}

function generateSampleTasks() {
    const baseId = Date.now();
    return [
        { id: baseId + 1, title: 'Morning Run', startTime: '07:00', endTime: '08:00', category: 'Fitness', priority: 'Medium', completed: false },
        { id: baseId + 2, title: 'Deep Work Session', startTime: '09:00', endTime: '12:00', category: 'Work', priority: 'High', completed: false },
        { id: baseId + 3, title: 'Lunch & Relax', startTime: '12:00', endTime: '13:00', category: 'Personal', priority: 'Low', completed: false },
        { id: baseId + 4, title: 'Project Meetings', startTime: '13:30', endTime: '15:00', category: 'Work', priority: 'Medium', completed: false }
    ];
}

// --- Event Listeners ---
function setupEventListeners() {
    elements.themeToggle.addEventListener('click', toggleTheme);
    elements.addTaskBtn.addEventListener('click', () => openModal());
    elements.closeModalBtn.addEventListener('click', closeModal);
    elements.cancelBtn.addEventListener('click', closeModal);
    elements.taskForm.addEventListener('submit', handleTaskSubmit);
    elements.categoryFilter.addEventListener('change', renderTimelineTasks);
    
    // Navigation routing
    elements.navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const btn = e.currentTarget;
            const targetId = btn.getAttribute('data-target');
            switchView(targetId);
        });
    });
}

// --- View Switching (SPA Logic) ---
function switchView(viewId) {
    // Update active nav links
    elements.navLinks.forEach(link => {
        if(link.getAttribute('data-target') === viewId) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
    
    // Update active container
    elements.appViews.forEach(view => {
        if(view.id === viewId) {
            view.classList.add('active-view');
        } else {
            view.classList.remove('active-view');
        }
    });

    // Special redraws if needed
    if (viewId === 'view-dashboard') {
        drawCategoryChart();
    }
}

// --- Theme Management ---
function applyTheme() {
    if (isDarkMode) {
        document.body.classList.add('dark-theme');
        elements.moonIcon.classList.add('hidden');
        elements.sunIcon.classList.remove('hidden');
    } else {
        document.body.classList.remove('dark-theme');
        elements.sunIcon.classList.add('hidden');
        elements.moonIcon.classList.remove('hidden');
    }
}

function toggleTheme() {
    isDarkMode = !isDarkMode;
    localStorage.setItem(THEME_KEY, isDarkMode ? 'dark' : 'light');
    applyTheme();
    drawCategoryChart();
}

// --- Real Time Clock ---
function updateRealTime() {
    const now = new Date();
    elements.realTimeClock.innerText = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const hourHeight = 80;
    const totalPixels = (hours + (minutes / 60)) * hourHeight;
    elements.currentTimeLine.style.top = `${totalPixels}px`;
}

function scrollToCurrentTime() {
    const targetY = new Date().getHours() * 80 - 100;
    document.getElementById('timelineScrollArea').scrollTop = targetY;
}

// --- Timeline Rendering ---
function renderTimelineGrid() {
    const grid = elements.timelineGrid;
    Array.from(grid.children).forEach(c => { if(c.classList.contains('time-marker')) c.remove(); });
    for (let i = 0; i < 24; i++) {
        const marker = document.createElement('div');
        marker.classList.add('time-marker');
        marker.style.top = `${i * 80}px`;
        const label = document.createElement('span');
        label.classList.add('time-label');
        label.innerText = `${i.toString().padStart(2, '0')}:00`;
        marker.appendChild(label);
        grid.insertBefore(marker, elements.currentTimeLine);
    }
}

function renderTimelineTasks() {
    elements.tasksContainer.innerHTML = '';
    const filter = elements.categoryFilter.value;
    const visibleTasks = filter === 'all' ? tasks : tasks.filter(t => t.category === filter);
    
    visibleTasks.forEach(task => {
        const startObj = timeStringToObj(task.startTime);
        const endObj = timeStringToObj(task.endTime);
        const durHours = (endObj.totalMinutes - startObj.totalMinutes) / 60;
        
        const el = document.createElement('div');
        el.className = `task-block ${task.completed ? 'completed' : ''}`;
        el.style.top = `${(startObj.hours + (startObj.minutes/60)) * 80}px`;
        el.style.height = `${durHours * 80}px`;
        el.style.backgroundColor = CATEGORY_COLORS[task.category] || CATEGORY_COLORS['Other'];
        
        // Drag Setup
        el.draggable = true;
        el.dataset.id = task.id;
        el.addEventListener('dragstart', handleDragStart);
        el.addEventListener('dragend', handleDragEnd);

        el.innerHTML = `
            <div class="task-header">
                <span class="task-title" title="${task.title}">${task.title}</span>
                <span class="priority-indicator" style="background-color: var(--pri-${task.priority.toLowerCase()})" title="${task.priority}"></span>
            </div>
            <span class="task-time">${task.startTime} - ${task.endTime}</span>
            <div class="task-actions">
                <button class="task-action-btn" onclick="toggleTaskCompletion(${task.id}, event)">✓</button>
                <button class="task-action-btn" onclick="editTask(${task.id}, event)">✎</button>
                <button class="task-action-btn" onclick="deleteTask(${task.id}, event)">✗</button>
            </div>
        `;
        elements.tasksContainer.appendChild(el);
    });
}

// --- ListView Rendering ---
function renderListTasks() {
    elements.taskListContainer.innerHTML = '';
    if (tasks.length === 0) {
        elements.taskListContainer.innerHTML = '<p style="color:var(--text-muted)">No tasks found. Add one!</p>';
        return;
    }
    
    // Sort by startTime
    const sortedTasks = [...tasks].sort((a,b) => timeStringToObj(a.startTime).totalMinutes - timeStringToObj(b.startTime).totalMinutes);
    
    sortedTasks.forEach(task => {
        const item = document.createElement('div');
        item.className = `list-item ${task.completed ? 'completed' : ''}`;
        
        let color = CATEGORY_COLORS[task.category] || CATEGORY_COLORS['Other'];
        
        item.innerHTML = `
            <div class="item-left">
                <span class="item-title">${task.title}</span>
                <div class="item-meta">
                    <span class="item-badge" style="background-color: ${color}">${task.category}</span>
                    <span>🕒 ${task.startTime} - ${task.endTime}</span>
                    <span>Priority: ${task.priority}</span>
                </div>
            </div>
            <div class="item-actions">
                <button class="icon-btn" onclick="toggleTaskCompletion(${task.id}, event)">✓</button>
                <button class="icon-btn" onclick="editTask(${task.id}, event)">✎</button>
                <button class="icon-btn" onclick="deleteTask(${task.id}, event)">✗</button>
            </div>
        `;
        elements.taskListContainer.appendChild(item);
    });
}

// --- Dashboard Rendering ---
function renderDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    
    elements.totalTasks.innerText = total;
    elements.overallProgress.style.width = `${percentage}%`;
    elements.completionPercentage.innerText = `${percentage}% Completed`;
    
    // Chart will be drawn conditionally or via toggling
    drawCategoryChart();
}

function drawCategoryChart() {
    const canvas = elements.categoryChart;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0,0,width,height);
    
    if (tasks.length === 0) {
        elements.categoryLegend.innerHTML = '<li>No tasks yet</li>';
        return;
    }
    
    const catCounts = {};
    tasks.forEach(t => catCounts[t.category] = (catCounts[t.category] || 0) + 1);
    
    let startAngle = 0;
    elements.categoryLegend.innerHTML = '';
    const computedStyles = getComputedStyle(document.body);
    const radius = Math.min(width, height) / 2 - 10;
    
    for (const [category, count] of Object.entries(catCounts)) {
        const sliceAngle = (count / tasks.length) * 2 * Math.PI;
        let colorVar = CATEGORY_COLORS[category];
        let actualColor = colorVar.startsWith('var') ? computedStyles.getPropertyValue(colorVar.match(/\((.*?)\)/)[1]).trim() : colorVar;
        
        ctx.beginPath();
        ctx.moveTo(width/2, height/2);
        ctx.arc(width/2, height/2, radius, startAngle, startAngle + sliceAngle);
        ctx.fillStyle = actualColor;
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(width/2, height/2, radius * 0.6, 0, 2 * Math.PI);
        ctx.fillStyle = computedStyles.getPropertyValue('--bg-card').trim();
        ctx.fill();
        
        startAngle += sliceAngle;
        
        const perc = Math.round((count/tasks.length)*100);
        elements.categoryLegend.innerHTML += `
            <li class="legend-item">
                <div class="legend-left">
                    <div class="legend-dot" style="background-color: ${actualColor}"></div>
                    <span>${category}</span>
                </div>
                <span>${perc}%</span>
            </li>
        `;
    }
}

// --- Tasks CRUD Actions ---
window.toggleTaskCompletion = function(id, e) {
    e.stopPropagation();
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveDataAndRender();
    }
}

window.deleteTask = function(id, e) {
    e.stopPropagation();
    if(confirm("Are you sure?")){
        tasks = tasks.filter(t => t.id !== id);
        saveDataAndRender();
        showToast('Task deleted');
    }
}

window.editTask = function(id, e) {
    e.stopPropagation();
    const task = tasks.find(t => t.id === id);
    if (task) openModal(task);
}

function handleTaskSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('taskId').value;
    const startObj = timeStringToObj(document.getElementById('taskStart').value);
    const endObj = timeStringToObj(document.getElementById('taskEnd').value);
    
    if(startObj.totalMinutes >= endObj.totalMinutes) {
        showToast("End time must be after start!");
        return;
    }
    
    const d = {
        title: document.getElementById('taskTitle').value,
        startTime: document.getElementById('taskStart').value,
        endTime: document.getElementById('taskEnd').value,
        category: document.getElementById('taskCategory').value,
        priority: document.getElementById('taskPriority').value,
        completed: false
    };
    
    if (id) {
        const i = tasks.findIndex(t => t.id == id);
        d.id = parseInt(id);
        d.completed = tasks[i].completed;
        tasks[i] = d;
        showToast('Task updated');
    } else {
        d.id = Date.now();
        tasks.push(d);
        showToast('Task added');
    }
    
    saveDataAndRender();
    closeModal();
}

// --- Drag and Drop ---
let dragState = { id: null, startY: null, origStartObj: null };

function handleDragStart(e) {
    dragState.id = parseInt(e.target.dataset.id);
    dragState.startY = e.clientY;
    dragState.origStartObj = timeStringToObj(tasks.find(t => t.id === dragState.id).startTime);
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => e.target.style.opacity = '0.5', 0);
}

function handleDragEnd(e) {
    e.target.style.opacity = '1';
    const shiftMins = Math.round((e.clientY - dragState.startY) / 20) * 15;
    
    if (shiftMins !== 0) {
        const task = tasks.find(t => t.id === dragState.id);
        const dur = timeStringToObj(task.endTime).totalMinutes - dragState.origStartObj.totalMinutes;
        const newStart = dragState.origStartObj.totalMinutes + shiftMins;
        const newEnd = newStart + dur;
        
        if (newStart >= 0 && newEnd <= 1440) {
            task.startTime = totalMinutesToTimeString(newStart);
            task.endTime = totalMinutesToTimeString(newEnd);
            saveDataAndRender();
            showToast('Task rescheduled.');
        } else {
            renderTimelineTasks();
            showToast('Out of bounds!');
        }
    } else { renderTimelineTasks(); }
    dragState.id = null;
}

elements.timelineGrid.addEventListener('dragover', e => e.preventDefault());

// --- Globals ---
function openModal(task=null) {
    document.getElementById('modalTitle').innerText = task ? 'Edit Task' : 'Add Task';
    document.getElementById('taskId').value = task ? task.id : '';
    if(task) {
        ['Title','Start','End','Category','Priority'].forEach(f => 
            document.getElementById(`task${f}`).value = task[f.toLowerCase()] || task[f === 'Title' ? 'title' : `task${f}`] || task[f.charAt(0).toLowerCase() + f.slice(1)]
        );
        // Map back properly due to casing differences
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskStart').value = task.startTime;
        document.getElementById('taskEnd').value = task.endTime;
        document.getElementById('taskCategory').value = task.category;
        document.getElementById('taskPriority').value = task.priority;
    } else elements.taskForm.reset();
    elements.taskModal.classList.remove('hidden');
}

function closeModal() { elements.taskModal.classList.add('hidden'); }

function saveDataAndRender() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    renderAllViews();
}

// --- Utils ---
function timeStringToObj(ts) { const [h,m] = ts.split(':').map(Number); return { hours:h, minutes:m, totalMinutes:h*60+m }; }
function totalMinutesToTimeString(tm) { return `${Math.floor(tm/60).toString().padStart(2,'0')}:${(tm%60).toString().padStart(2,'0')}`; }

function showToast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--primary)"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg><span>${msg}</span>`;
    elements.toastContainer.appendChild(t);
    setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(()=>t.remove(), 300); }, 3000);
}

init();
