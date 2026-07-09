let user = JSON.parse(localStorage.getItem('user')) || {};
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let achievements = JSON.parse(localStorage.getItem('achievements')) || [];
let pomodoroInterval = null;
let pomodoroTime = 25 * 60;

// Welcome page form
document.getElementById('userForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    user.name = document.getElementById('name').value;
    user.gender = document.getElementById('gender').value;
    localStorage.setItem('user', JSON.stringify(user));
    window.location.href = 'dashboard.html';
});

// Display user info
document.querySelectorAll('#userName').forEach(el => el.textContent = user.name || 'User');
if (document.getElementById('profileName')) {
    document.getElementById('profileName').textContent = user.name || '';
    document.getElementById('profileGender').textContent = user.gender || '';
    document.getElementById('profileImage').src = user.gender === 'Male' ? 'https://source.unsplash.com/100x100/?male,portrait' : 
        user.gender === 'Female' ? 'https://source.unsplash.com/100x100/?female,portrait' : 'https://source.unsplash.com/100x100/?person';
}

// Profile update
function updateProfile() {
    user.college = document.getElementById('college').value;
    user.email = document.getElementById('email').value;
    if (document.getElementById('photo').files[0]) {
        user.photo = URL.createObjectURL(document.getElementById('photo').files[0]);
        document.getElementById('profileImage').src = user.photo;
    }
    localStorage.setItem('user', JSON.stringify(user));
    showMessage('Profile updated!');
}

// Toggle sidebar and profile
function toggleSidebar() {
    document.querySelector('.sidebar').classList.toggle('active');
    document.querySelector('.overlay').classList.toggle('active');
}

function toggleProfile() {
    const profileContent = document.querySelector('.profile-content');
    profileContent.style.display = profileContent.style.display === 'none' ? 'block' : 'none';
}

// Study Tracker
function addTask() {
    const subject = document.getElementById('subject').value;
    const task = document.getElementById('task').value;
    const timer = parseInt(document.getElementById('taskTimer').value) * 60;
    if (subject && task && timer) {
        tasks.push({ subject, task, completed: false, timer, timeLeft: timer });
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
        document.getElementById('subject').value = '';
        document.getElementById('task').value = '';
        document.getElementById('taskTimer').value = '5';
    }
}

function renderTasks() {
    const taskList = document.getElementById('taskList');
    if (!taskList) return;
    taskList.innerHTML = '';
    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        const timeDisplay = task.timeLeft ? `${Math.floor(task.timeLeft / 60)}:${(task.timeLeft % 60).toString().padStart(2, '0')}` : 'Done';
        li.innerHTML = `${task.subject}: ${task.task} (Timer: <span id="timer${index}">${timeDisplay}</span>) 
            <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${index})">
            <button onclick="deleteTask(${index})">Delete</button>`;
        taskList.appendChild(li);
    });
    updateCompletion();
}

function toggleTask(index) {
    tasks[index].completed = !tasks[index].completed;
    localStorage.setItem('tasks', JSON.stringify(tasks));
    if (tasks[index].completed) {
        achievements.push(`Completed: ${tasks[index].subject} - ${tasks[index].task}`);
        localStorage.setItem('achievements', JSON.stringify(achievements));
        showMessage(`Congratulations, ${user.name}! Task completed!`);
        confetti({ particleCount: 150, spread: 90, colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00'], shapes: ['star', 'circle'] });
        const timerInterval = setInterval(() => {
            if (tasks[index].timeLeft > 0) {
                tasks[index].timeLeft--;
                localStorage.setItem('tasks', JSON.stringify(tasks));
                const timeDisplay = document.getElementById(`timer${index}`);
                if (timeDisplay) timeDisplay.textContent = `${Math.floor(tasks[index].timeLeft / 60)}:${(tasks[index].timeLeft % 60).toString().padStart(2, '0')}`;
            } else {
                clearInterval(timerInterval);
            }
        }, 1000);
    }
    renderTasks();
    if (getCompletionPercentage() === 100) {
        confetti({ particleCount: 200, spread: 90, colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00'], shapes: ['star', 'circle'] });
    }
}

function deleteTask(index) {
    if (confirm('Delete this task?')) {
        tasks.splice(index, 1);
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    }
}

function updateCompletion() {
    const percentage = getCompletionPercentage();
    document.getElementById('completion').textContent = `${percentage}%`;
    document.getElementById('completionBar').style.width = `${percentage}%`;
}

function getCompletionPercentage() {
    if (tasks.length === 0) return 0;
    return Math.round((tasks.filter(task => task.completed).length / tasks.length) * 100);
}

// Expense Tracker
function toggleOtherCategory() {
    document.getElementById('otherCategory').style.display = document.getElementById('category').value === 'Others' ? 'block' : 'none';
}

function showAddExpense() {
    document.getElementById('addExpense').style.display = 'block';
    document.getElementById('viewExpense').style.display = 'none';
}

function showViewExpense() {
    document.getElementById('addExpense').style.display = 'none';
    document.getElementById('viewExpense').style.display = 'block';
    renderExpenses();
}

function saveExpense() {
    const name = document.getElementById('expenseName').value;
    const amount = document.getElementById('amount').value;
    let category = document.getElementById('category').value;
    if (category === 'Others') category = document.getElementById('otherCategoryInput').value || 'Others';
    const date = document.getElementById('date').value;
    if (name && amount && category && date) {
        expenses.push({ name, amount, category, date });
        localStorage.setItem('expenses', JSON.stringify(expenses));
        showMessage('Expense saved!');
        document.getElementById('expenseName').value = '';
        document.getElementById('amount').value = '';
        document.getElementById('category').value = 'Food';
        document.getElementById('date').value = '';
        toggleOtherCategory();
    }
}

function renderExpenses() {
    const table = document.getElementById('expenseTable');
    table.innerHTML = '<tr><th>Date</th><th>Name</th><th>Amount</th><th>Category</th><th>Actions</th></tr>';
    expenses.forEach((expense, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `<td>${expense.date}</td><td>${expense.name}</td><td>${expense.amount}</td><td>${expense.category}</td>
            <td><button onclick="editExpense(${index})">Edit</button><button onclick="deleteExpense(${index})">Delete</button></td>`;
        table.appendChild(row);
    });
}

function editExpense(index) {
    const expense = expenses[index];
    document.getElementById('expenseName').value = expense.name;
    document.getElementById('amount').value = expense.amount;
    document.getElementById('category').value = expense.category;
    document.getElementById('date').value = expense.date;
    toggleOtherCategory();
    showAddExpense();
    expenses.splice(index, 1);
    localStorage.setItem('expenses', JSON.stringify(expenses));
}

function deleteExpense(index) {
    if (confirm('Delete this expense?')) {
        expenses.splice(index, 1);
        localStorage.setItem('expenses', JSON.stringify(expenses));
        renderExpenses();
        showMessage('Expense deleted!');
    }
}

// Pomodoro Tracker
function startPomodoro() {
    if (pomodoroInterval) {
        showMessage('Timer is already running!');
        return;
    }
    const timer = document.getElementById('timer');
    pomodoroInterval = setInterval(() => {
        const minutes = Math.floor(pomodoroTime / 60);
        const seconds = pomodoroTime % 60;
        timer.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
        pomodoroTime--;
        if (pomodoroTime < 0) {
            clearInterval(pomodoroInterval);
            pomodoroInterval = null;
            pomodoroTime = 25 * 60;
            timer.textContent = 'Done!';
            achievements.push(`Completed Pomodoro Session`);
            localStorage.setItem('achievements', JSON.stringify(achievements));
            showMessage(`Congratulations, ${user.name}! Pomodoro completed!`);
        }
    }, 1000);
}

function pausePomodoro() {
    if (pomodoroInterval) {
        clearInterval(pomodoroInterval);
        pomodoroInterval = null;
        showMessage('Pomodoro paused!');
    }
}

function restartPomodoro() {
    clearInterval(pomodoroInterval);
    pomodoroInterval = null;
    pomodoroTime = 25 * 60;
    document.getElementById('timer').textContent = '25:00';
}

// Achievements
function renderAchievements() {
    const achievementList = document.getElementById('achievementList');
    if (!achievementList) return;
    achievementList.innerHTML = '';
    achievements.forEach((achievement, index) => {
        const li = document.createElement('li');
        li.innerHTML = `${achievement} <button onclick="deleteAchievement(${index})">Delete</button>`;
        achievementList.appendChild(li);
    });
}

function deleteAchi6evement(index) {
    if (confirm('Delete this achievement?')) {
        achievements.splice(index, 1);
        localStorage.setItem('achievements', JSON.stringify(achievements));
        renderAchievements();
        showMessage('Achievement deleted!');
    }
}

// Utility function for messages
function showMessage(text) {
    const msg = document.createElement('div');
    msg.className = 'congrats-message';
    msg.textContent = text;
    document.body.appendChild(msg);
    msg.style.display = 'block';
    setTimeout(() => msg.remove(), 2000);
}

// Initialize
if (document.getElementById('taskList')) renderTasks();
if (document.getElementById('expenseTable')) renderExpenses();
if (document.getElementById('achievementList')) renderAchievements();