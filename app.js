document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const greetingEl = document.getElementById('greeting');
    const liveTimeEl = document.getElementById('live-time');
    const liveDateEl = document.getElementById('live-date');
    
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const themeIcon = themeToggleBtn.querySelector('i');
    const themeText = themeToggleBtn.querySelector('.theme-text');
    
    const taskInput = document.getElementById('new-task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const taskCountEl = document.getElementById('task-count');
    
    const progressCircle = document.querySelector('.progress-ring__circle');
    const progressPercentageEl = document.getElementById('progress-percentage');
    const taskSummaryText = document.getElementById('task-summary-text');
    
    const notesTextarea = document.getElementById('notes-textarea');
    const notesSaveStatus = document.getElementById('notes-save-status');

    // Progress circle math
    const radius = progressCircle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
    progressCircle.style.strokeDashoffset = circumference;

    function setProgress(percent) {
        const offset = circumference - (percent / 100) * circumference;
        progressCircle.style.strokeDashoffset = offset;
        progressPercentageEl.textContent = `${Math.round(percent)}%`;
    }

    // Theme Switcher logic
    let isDark = localStorage.getItem('stellar-theme') !== 'light';
    applyTheme();

    themeToggleBtn.addEventListener('click', () => {
        isDark = !isDark;
        localStorage.setItem('stellar-theme', isDark ? 'dark' : 'light');
        applyTheme();
    });

    function applyTheme() {
        if (isDark) {
            document.body.classList.remove('light-theme');
            document.body.classList.add('dark-theme');
            themeIcon.className = 'fa-solid fa-sun';
            themeText.textContent = 'Light Mode';
        } else {
            document.body.classList.remove('dark-theme');
            document.body.classList.add('light-theme');
            themeIcon.className = 'fa-solid fa-moon';
            themeText.textContent = 'Dark Mode';
        }
    }

    // Greeting and Clock Logic
    function updateClock() {
        const now = new Date();
        
        // Time format
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        liveTimeEl.textContent = `${hours}:${minutes}:${seconds}`;

        // Date format
        const options = { weekday: 'long', month: 'long', day: 'numeric' };
        liveDateEl.textContent = now.toLocaleDateString('en-US', options);

        // Greeting update
        const currentHour = now.getHours();
        let greeting = 'Good evening';
        if (currentHour < 12) {
            greeting = 'Good morning';
        } else if (currentHour < 18) {
            greeting = 'Good afternoon';
        }
        greetingEl.textContent = `${greeting}, Explorer`;
    }
    
    setInterval(updateClock, 1000);
    updateClock();

    // Notes auto-save logic
    notesTextarea.value = localStorage.getItem('stellar-notes') || '';
    notesTextarea.addEventListener('input', () => {
        notesSaveStatus.textContent = 'Saving...';
        localStorage.setItem('stellar-notes', notesTextarea.value);
        setTimeout(() => {
            notesSaveStatus.textContent = 'Saved draft';
        }, 600);
    });

    // Task List Logic
    let tasks = JSON.parse(localStorage.getItem('stellar-tasks')) || [
        { id: 1, text: 'Design the new dashboard landing page', completed: true },
        { id: 2, text: 'Review project structure', completed: false },
        { id: 3, text: 'Add interactive animations', completed: false }
    ];

    function saveTasks() {
        localStorage.setItem('stellar-tasks', JSON.stringify(tasks));
        renderTasks();
    }

    function renderTasks() {
        taskList.innerHTML = '';
        
        if (tasks.length === 0) {
            taskList.innerHTML = '<li class="task-summary-text" style="color: var(--text-secondary); text-align: center; padding: 2rem 0; width: 100%;">No tasks found. Add some above!</li>';
            taskCountEl.textContent = 0;
            setProgress(0);
            taskSummaryText.textContent = "All caught up! Excellent work.";
            return;
        }

        const completedCount = tasks.filter(t => t.completed).length;
        const totalCount = tasks.length;
        taskCountEl.textContent = totalCount;

        const completionPercentage = (completedCount / totalCount) * 100;
        setProgress(completionPercentage);

        taskSummaryText.textContent = `${completedCount} of ${totalCount} tasks completed today.`;

        tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <div class="task-item-left">
                    <div class="task-checkbox">
                        <i class="fa-solid fa-check"></i>
                    </div>
                    <span class="task-text">${escapeHTML(task.text)}</span>
                </div>
                <button class="delete-task-btn" title="Delete Task">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            `;

            // Toggle complete
            li.querySelector('.task-item-left').addEventListener('click', () => {
                task.completed = !task.completed;
                saveTasks();
            });

            // Delete task
            li.querySelector('.delete-task-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                tasks = tasks.filter(t => t.id !== task.id);
                saveTasks();
            });

            taskList.appendChild(li);
        });
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    addTaskBtn.addEventListener('click', () => {
        const text = taskInput.value.trim();
        if (text) {
            tasks.push({
                id: Date.now(),
                text: text,
                completed: false
            });
            taskInput.value = '';
            saveTasks();
        }
    });

    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTaskBtn.click();
        }
    });

    // Initial render
    renderTasks();
});
