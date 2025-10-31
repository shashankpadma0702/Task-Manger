const API_BASE = "http://10.92.197.174:5000";

// DOM Elements
const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const insightsDiv = document.getElementById("insights");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");
const sortByDateBtn = document.getElementById("sortByDate");
const searchTasks = document.getElementById("searchTasks");
const refreshInsights = document.getElementById("refreshInsights");

let currentSort = "created";
let allTasks = [];

// Event Listeners
taskForm.addEventListener("submit", addTask);
statusFilter.addEventListener("change", loadTasks);
priorityFilter.addEventListener("change", loadTasks);
sortByDateBtn.addEventListener("click", toggleDateSort);
searchTasks.addEventListener("input", filterTasks);
refreshInsights.addEventListener("click", loadInsights);

// Load initial data
loadTasks();
loadInsights();

// Functions
async function addTask(e) {
  e.preventDefault();

  const task = {
    title: document.getElementById("taskTitle").value,
    description: document.getElementById("taskDescription").value,
    priority: document.getElementById("taskPriority").value,
    due_date: document.getElementById("taskDueDate").value || null,
    status: "todo",
  };

  try {
    const response = await fetch(`${API_BASE}/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(task),
    });

    if (response.ok) {
      taskForm.reset();
      loadTasks();
      loadInsights();
      showNotification("Task added successfully!", "success");
    } else {
      showNotification("Error adding task", "error");
    }
  } catch (error) {
    console.error("Error:", error);
    showNotification("Error adding task", "error");
  }
}

async function loadTasks() {
  const status = statusFilter.value;
  const priority = priorityFilter.value;

  let url = `${API_BASE}/tasks`;
  const params = [];

  if (status) params.push(`status=${status}`);
  if (priority) params.push(`priority=${priority}`);
  if (currentSort === "due_date") params.push("sort=due_date");

  if (params.length > 0) {
    url += "?" + params.join("&");
  }

  try {
    const response = await fetch(url);
    allTasks = await response.json();
    displayTasks(allTasks);
  } catch (error) {
    console.error("Error loading tasks:", error);
    showNotification("Error loading tasks", "error");
    // Load sample data for demo
    loadSampleTasks();
  }
}

function filterTasks() {
  const searchTerm = searchTasks.value.toLowerCase();
  const filteredTasks = allTasks.filter(
    (task) =>
      task.title.toLowerCase().includes(searchTerm) ||
      task.description.toLowerCase().includes(searchTerm)
  );
  displayTasks(filteredTasks);
}

function displayTasks(tasks) {
  taskList.innerHTML = "";

  if (tasks.length === 0) {
    taskList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <h3>No tasks found</h3>
                <p>Try adjusting your filters or add a new task</p>
            </div>
        `;
    return;
  }

  tasks.forEach((task) => {
    const taskElement = document.createElement("div");
    taskElement.className = `task-item ${task.priority}-priority`;

    const dueDate = task.due_date
      ? new Date(task.due_date).toLocaleDateString()
      : "No due date";

    taskElement.innerHTML = `
            <div class="task-header">
                <div>
                    <div class="task-title">${task.title}</div>
                    <div class="task-description">${
                      task.description || "No description"
                    }</div>
                </div>
                <span class="task-priority priority-${task.priority}">${
      task.priority
    }</span>
            </div>
            <div class="task-meta">
                <span><i class="fas fa-calendar"></i> Due: ${dueDate}</span>
                <span class="status-${
                  task.status
                }"><i class="fas fa-chart-bar"></i> Status: ${formatStatus(
      task.status
    )}</span>
            </div>
            <div class="status-buttons">
                <button class="status-btn ${
                  task.status === "todo" ? "active" : ""
                }" 
                        onclick="updateTaskStatus(${task.id}, 'todo')">
                    <i class="fas fa-circle"></i> To Do
                </button>
                <button class="status-btn ${
                  task.status === "in-progress" ? "active" : ""
                }" 
                        onclick="updateTaskStatus(${task.id}, 'in-progress')">
                    <i class="fas fa-spinner"></i> In Progress
                </button>
                <button class="status-btn ${
                  task.status === "completed" ? "active" : ""
                }" 
                        onclick="updateTaskStatus(${task.id}, 'completed')">
                    <i class="fas fa-check"></i> Completed
                </button>
            </div>
        `;

    taskList.appendChild(taskElement);
  });
}

function formatStatus(status) {
  const statusMap = {
    todo: "To Do",
    "in-progress": "In Progress",
    completed: "Completed",
  };
  return statusMap[status] || status;
}

async function updateTaskStatus(taskId, newStatus) {
  try {
    const response = await fetch(`${API_BASE}/tasks/${taskId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: newStatus }),
    });

    if (response.ok) {
      loadTasks();
      loadInsights();
      showNotification("Task updated successfully!", "success");
    }
  } catch (error) {
    console.error("Error updating task:", error);
    showNotification("Error updating task", "error");
  }
}

function toggleDateSort() {
  currentSort = currentSort === "due_date" ? "created" : "due_date";
  sortByDateBtn.innerHTML =
    currentSort === "due_date"
      ? '<i class="fas fa-sort"></i> Sort by Creation'
      : '<i class="fas fa-sort"></i> Sort by Due Date';
  loadTasks();
}

async function loadInsights() {
  try {
    const response = await fetch(`${API_BASE}/insights`);
    const insights = await response.json();
    displayInsights(insights);
  } catch (error) {
    console.error("Error loading insights:", error);
    // Load sample insights for demo
    loadSampleInsights();
  }
}

function displayInsights(insights) {
  const { priorityBreakdown, dueThisWeek, dominantPriority, busyness } =
    insights;

  let busynessMessage = "";
  let busynessEmoji = "";

  if (busyness === "busy") {
    busynessMessage = "🚨 You have a busy week ahead!";
    busynessEmoji = "🚨";
  } else if (busyness === "moderate") {
    busynessMessage = "📝 Moderate workload this week.";
    busynessEmoji = "📝";
  } else {
    busynessMessage = "😊 Light week ahead!";
    busynessEmoji = "😊";
  }

  insightsDiv.innerHTML = `
        <div class="insight-card">
            <h3>📊 Priority Distribution</h3>
            <div class="insight-value">${priorityBreakdown.total}</div>
            <div class="insight-label">Total Tasks</div>
            <p>High: ${priorityBreakdown.high} | Medium: ${priorityBreakdown.medium} | Low: ${priorityBreakdown.low}</p>
        </div>
        <div class="insight-card">
            <h3>📅 This Week's Overview</h3>
            <div class="insight-value">${dueThisWeek}</div>
            <div class="insight-label">Tasks Due This Week</div>
            <p>${busynessMessage}</p>
        </div>
        <div class="insight-card">
            <h3>⚡ Productivity</h3>
            <div class="insight-value">${busynessEmoji}</div>
            <div class="insight-label">${busyness} Week</div>
            <p>Stay organized and productive!</p>
        </div>
    `;
}

function showNotification(message, type) {
  const notification = document.createElement("div");
  notification.className = `notification ${type}`;
  notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === "success" ? "#4CAF50" : "#f44336"};
        color: white;
        border-radius: 5px;
        z-index: 1000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        animation: slideInRight 0.3s ease;
    `;
  notification.textContent = message;

  document.body.appendChild(notification);

  setTimeout(() => {
    if (document.body.contains(notification)) {
      document.body.removeChild(notification);
    }
  }, 3000);
}

// Sample data for demo when backend is not available
function loadSampleTasks() {
  allTasks = [
    {
      id: 1,
      title: "Complete Project Proposal",
      description: "Finalize and submit the Q4 project proposal document",
      priority: "high",
      status: "todo",
      due_date: "2024-10-15",
    },
    {
      id: 2,
      title: "Team Meeting Preparation",
      description: "Prepare agenda and materials for weekly team sync",
      priority: "medium",
      status: "in-progress",
      due_date: "2024-10-12",
    },
    {
      id: 3,
      title: "Update Documentation",
      description: "Review and update project documentation",
      priority: "low",
      status: "completed",
      due_date: "2024-10-10",
    },
  ];
  displayTasks(allTasks);
}

function loadSampleInsights() {
  const sampleInsights = {
    priorityBreakdown: {
      total: 8,
      high: 3,
      medium: 4,
      low: 1,
    },
    dueThisWeek: 5,
    dominantPriority: "medium",
    busyness: "moderate",
  };
  displayInsights(sampleInsights);
}

// Initialize the application
document.addEventListener("DOMContentLoaded", function () {
  console.log("TaskFlow Pro initialized");
});
