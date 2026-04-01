// State
let todos = [];
let currentFilter = 'all';

// DOM Elements
const form = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const itemsLeftCounter = document.getElementById('items-left');
const clearCompletedBtn = document.getElementById('clear-completed');
const dateDisplay = document.getElementById('date-display');
const emptyState = document.getElementById('empty-state');
const filterBtns = document.querySelectorAll('.filter-btn');

// Initialization
function init() {
  setDate();
  loadTodos();
  renderTodos();
  setupEventListeners();
}

function setDate() {
  const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
  dateDisplay.textContent = new Date().toLocaleDateString(undefined, options);
}

// Event Listeners
function setupEventListeners() {
  // Add Todo (click button or hit Enter)
  addBtn.addEventListener('click', handleAddTodo);
  todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleAddTodo();
  });

  // Delegation for list interactions
  todoList.addEventListener('click', (e) => {
    const item = e.target.closest('.todo-item');
    if (!item) return;
    
    const id = parseInt(item.dataset.id);
    
    // Toggle Complete
    if (e.target.classList.contains('checkbox')) {
      toggleTodo(id);
    }
    
    // Delete Todo
    if (e.target.closest('.delete-btn')) {
      deleteTodo(id);
    }
  });

  // Clear Completed
  clearCompletedBtn.addEventListener('click', clearCompleted);

  // Filters
  filterBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
          filterBtns.forEach(b => b.classList.remove('active'));
          e.target.classList.add('active');
          currentFilter = e.target.dataset.filter;
          renderTodos();
      });
  });
}

// Actions
function handleAddTodo() {
  const text = todoInput.value.trim();
  if (text !== '') {
    const newTodo = {
      id: Date.now(),
      text: text,
      completed: false
    };
    todos.push(newTodo);
    saveTodos();
    renderTodos();
    todoInput.value = '';
    todoInput.focus();
  }
}

function toggleTodo(id) {
  todos = todos.map(todo => {
    if (todo.id === id) {
      return { ...todo, completed: !todo.completed };
    }
    return todo;
  });
  saveTodos();
  renderTodos();
}

function deleteTodo(id) {
  // Add slight delay for animation before removing from state
  const itemElement = document.querySelector(`[data-id="${id}"]`);
  if(itemElement) {
      itemElement.style.opacity = '0';
      itemElement.style.transform = 'translateY(10px)';
      itemElement.style.transition = 'all 0.3s ease';
      
      setTimeout(() => {
          todos = todos.filter(todo => todo.id !== id);
          saveTodos();
          renderTodos();
      }, 300);
  } else {
      todos = todos.filter(todo => todo.id !== id);
      saveTodos();
      renderTodos();
  }
}

function clearCompleted() {
  todos = todos.filter(todo => !todo.completed);
  saveTodos();
  renderTodos();
}

// Local Storage
function saveTodos() {
  localStorage.setItem('premiumTodos', JSON.stringify(todos));
}

function loadTodos() {
  const stored = localStorage.getItem('premiumTodos');
  if (stored) {
    todos = JSON.parse(stored);
  }
}

// Rendering
function renderTodos() {
  todoList.innerHTML = '';
  
  let filteredTodos = todos;
  if (currentFilter === 'active') {
      filteredTodos = todos.filter(t => !t.completed);
  } else if (currentFilter === 'completed') {
      filteredTodos = todos.filter(t => t.completed);
  }

  if (todos.length === 0) {
      emptyState.classList.remove('hidden');
      todoList.style.display = 'none';
  } else {
      emptyState.classList.add('hidden');
      todoList.style.display = 'flex';
  }

  filteredTodos.forEach(todo => {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.dataset.id = todo.id;
    
    li.innerHTML = `
      <input type="checkbox" class="checkbox" ${todo.completed ? 'checked' : ''} aria-label="Toggle task">
      <span class="todo-text">${escapeHTML(todo.text)}</span>
      <button class="delete-btn" aria-label="Delete task">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          <line x1="10" y1="11" x2="10" y2="17"></line>
          <line x1="14" y1="11" x2="14" y2="17"></line>
        </svg>
      </button>
    `;
    
    todoList.appendChild(li);
  });

  updateCounter();
}

function updateCounter() {
  const activeCount = todos.filter(t => !t.completed).length;
  itemsLeftCounter.textContent = activeCount;
}

// Utility: Prevent XSS
function escapeHTML(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// Boot up
init();
