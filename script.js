// --- 1. INITIALIZE DATA FROM LOCALSTORAGE ---
let users = JSON.parse(localStorage.getItem("todo_users")) || [];
let tasks = JSON.parse(localStorage.getItem("todo_tasks")) || [];

// --- 2. SAVE DATA TO LOCALSTORAGE ---
function saveData() {
    localStorage.setItem("todo_users", JSON.stringify(users));
    localStorage.setItem("todo_tasks", JSON.stringify(tasks));
}

// --- 3. ADD USER ---
function addUser() {
    const nameInput = document.getElementById("userNameInput");
    const name = nameInput.value.trim();

    // Validation 1: Prevent adding empty usernames
    if (name === "") {
        alert("Please enter a valid user name!");
        return;
    }

    // Validation 2: Allow only letters and spaces (No numbers)
    const nameRegex = /^[a-zA-Z\s]+[1-9]+$/;
    if (!nameRegex.test(name)) {
        alert("Username can only contain letters. Numbers are not allowed!");
        return;
    }

    // Create a new user object
    const newUser = {
        id: Date.now().toString(),
        name: name
    };

    users.push(newUser);
    saveData();
    nameInput.value = ""; 
    
    updateUI();
}

// --- 4. DELETE USER ---
function deleteUser(userId) {
    if (confirm("Are you sure you want to delete this user and all their tasks?")) {
        users = users.filter(user => user.id !== userId);
        tasks = tasks.filter(task => task.userId !== userId);
        
        saveData();
        updateUI();
    }
}

// --- 5. ADD TASK ---
function addTask() {
    const taskInput = document.getElementById("taskTextInput");
    const userSelect = document.getElementById("taskUserSelect");
    
    const taskText = taskInput.value.trim();
    const userId = userSelect.value;

    if (taskText === "") {
        alert("Task cannot be empty!");
        return;
    }
    if (userId === "") {
        alert("Please select a user for this task!");
        return;
    }

    const newTask = {
        id: Date.now().toString(),
        text: taskText,
        userId: userId,
        completed: false 
    };

    tasks.push(newTask);
    saveData();
    taskInput.value = ""; 
    
    updateUI();
}

// --- 6. TOGGLE TASK STATUS ---
function toggleTask(taskId) {
    tasks = tasks.map(task => {
        if (task.id === taskId) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    
    saveData();
    updateUI();
}

// --- 7. DELETE TASK ---
function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id !== taskId);
    
    saveData();
    updateUI();
}

// --- 8. UPDATE DROPDOWNS ---
function populateDropdowns() {
    const taskUserSelect = document.getElementById("taskUserSelect");
    const filterSelect = document.getElementById("filterUserSelect");
    
    const currentFilterValue = filterSelect.value; 

    let optionsHTML = '<option value="">Select a User</option>';
    let filterHTML = '<option value="all">All Users</option>';

    users.forEach(user => {
        const option = `<option value="${user.id}">${user.name}</option>`;
        optionsHTML += option;
        filterHTML += option;
    });

    taskUserSelect.innerHTML = optionsHTML;
    filterSelect.innerHTML = filterHTML;

    filterSelect.value = currentFilterValue || "all"; 
}

// --- 9. RENDER USER STATISTICS ---
function renderUserStats() {
    const container = document.getElementById("userStatsContainer");
    container.innerHTML = "";

    users.forEach(user => {
        const userTasks = tasks.filter(task => task.userId === user.id);
        const completedCount = userTasks.filter(task => task.completed).length;
        const pendingCount = userTasks.length - completedCount;

        const statDiv = document.createElement("div");
        statDiv.className = "user-stat";
        statDiv.innerHTML = `
            <div class="user-stat-info">
                <strong>👤 ${user.name}</strong> 
                <span class="stats-text">✅ Completed: ${completedCount} | ⏳ Pending: ${pendingCount}</span>
            </div>
            <button class="delete-btn small-btn" onclick="deleteUser('${user.id}')">Delete</button>
        `;
        container.appendChild(statDiv);
    });
}

// --- 10. RENDER TASKS TO UI ---
function renderTasks() {
    const taskList = document.getElementById("taskList");
    const filterUserId = document.getElementById("filterUserSelect").value;
    
    taskList.innerHTML = "";

    let filteredTasks = tasks;
    if (filterUserId !== "all") {
        filteredTasks = tasks.filter(task => task.userId === filterUserId);
    }

    filteredTasks.forEach(task => {
        const assignedUser = users.find(u => u.id === task.userId);
        const userName = assignedUser ? assignedUser.name : "Unknown User";

        const li = document.createElement("li");
        if (task.completed) li.classList.add("completed");

        li.innerHTML = `
            <div class="task-info">
                <input type="checkbox" ${task.completed ? "checked" : ""} onchange="toggleTask('${task.id}')">
                <span class="task-text">${task.text}</span>
                <span class="user-badge">${userName}</span>
            </div>
            <button class="delete-btn" onclick="deleteTask('${task.id}')">Delete</button>
        `;
        
        taskList.appendChild(li);
    });
}

// --- 11. MASTER UI UPDATE ---
function updateUI() {
    populateDropdowns();
    renderUserStats();
    renderTasks();
}

// Initialize the app
window.onload = updateUI;