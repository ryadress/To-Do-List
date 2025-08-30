
// Elements
const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const filterButtons = document.querySelectorAll('.filter-btn');
const counter = document.getElementById('counter');

// LocalStorage
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Functions
function saveTasks(){
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function updateCounter(){
  const pending = tasks.filter(t => !t.completed).length;
  counter.textContent = `Tarefas Pendentes: ${pending}`;
}

function renderTasks(filter='all'){
  taskList.innerHTML = '';
  tasks.forEach((task, index)=>{
    if(filter === 'pending' && task.completed) return;
    if(filter === 'completed' && !task.completed) return;

    const li = document.createElement('li');
    li.className = task.completed ? 'completed animate-add' : 'animate-add';
    li.setAttribute('draggable','true');
    li.dataset.index = index;
    li.innerHTML = `
      <span>${task.text}</span>
      <div>
        <button class="complete">${task.completed ? 'Reabrir' : 'Concluir'}</button>
        <button class="edit">Editar</button>
        <button class="delete">Excluir</button>
      </div>
    `;
    // Buttons actions
    li.querySelector('.complete').onclick = () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks(filter);
    };
    li.querySelector('.edit').onclick = () => {
      const newText = prompt('Editar tarefa:', task.text);
      if(newText) {
        task.text = newText;
        saveTasks();
        renderTasks(filter);
      }
    };
    li.querySelector('.delete').onclick = () => {
      li.classList.add('animate-remove');
      li.addEventListener('animationend', ()=>{
        tasks.splice(index,1);
        saveTasks();
        renderTasks(filter);
      });
    };

    // Drag & Drop
    li.addEventListener('dragstart', e => e.dataTransfer.setData('text/plain', index));
    li.addEventListener('dragover', e => e.preventDefault());
    li.addEventListener('drop', e => {
      const fromIndex = e.dataTransfer.getData('text');
      const toIndex = index;
      const movedItem = tasks.splice(fromIndex,1)[0];
      tasks.splice(toIndex,0,movedItem);
      saveTasks();
      renderTasks(filter);
    });

    taskList.appendChild(li);
  });
  updateCounter();
}

// Event listeners
form.addEventListener('submit', e=>{
  e.preventDefault();
  const text = input.value.trim();
  if(text){
    tasks.push({text, completed:false});
    saveTasks();
    renderTasks();
    input.value='';
  }
});

filterButtons.forEach(btn=>{
  btn.addEventListener('click', ()=>{
    filterButtons.forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    renderTasks(btn.dataset.filter);
  });
});

// Initial render
renderTasks();
