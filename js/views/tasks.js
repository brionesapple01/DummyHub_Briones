
// Number of tasks displayed per page.
const TASKS_PER_PAGE = 12;

// Tracks tasks created locally during this session.
const LOCAL_TASK_IDS = new Set();

// Number of original DummyJSON todos.
const ORIGINAL_TODO_TOTAL = 254;

// Checks whether a task was created locally.
const isLocalTask = (task) => {
  return (
    task._isLocal === true ||
    LOCAL_TASK_IDS.has(task.id) ||
    task.id > ORIGINAL_TODO_TOTAL
  );
};

// Loads original DummyJSON tasks and preserves locally added tasks.
const loadTasks = async () => {
  const { tasksPage } = getState();

  setState({
    tasksLoading: true,
    tasksError: ''
  });

  try {
    const result = await getTodos(
      TASKS_PER_PAGE,
      tasksPage * TASKS_PER_PAGE
    );

    const localTasks = getState().tasks.filter(isLocalTask);

    setState({
      tasks: [
        ...localTasks,
        ...(result.todos || [])
      ],
      tasksLoading: false,
      tasksError: ''
    });

  } catch (error) {
    setState({
      tasksLoading: false,
      tasksError: error.message
    });
  }
};

// Displays the Tasks page.
const renderTasksView = (container) => {
  const {
    tasks,
    tasksLoading,
    tasksError,
    tasksPage,
    tasksFilter,
    tasksSaving
  } = getState();

  const filteredTasks = tasks.filter(task => {
    if (tasksFilter === 'active') {
      return !task.completed;
    }

    if (tasksFilter === 'completed') {
      return task.completed;
    }

    return true;
  });

  const remainingTasks = tasks.filter(
    task => !task.completed
  ).length;

  const serverTasks = tasks.filter(
    task => !isLocalTask(task)
  );

  container.innerHTML = `
    <section class="tasks-page">
      <h1>My Tasks</h1>
      <p>Manage your tasks and track your progress.</p>

      <div class="task-summary">
        <p>
          <strong>${remainingTasks}</strong>
          remaining task(s)
        </p>
      </div>

      <form id="add-task-form" class="task-form">
        <input
          type="text"
          name="taskText"
          placeholder="Enter a new task..."
          minlength="3"
          maxlength="120"
          required
        >

        <button type="submit" ${tasksSaving ? 'disabled' : ''}>
          ${tasksSaving ? 'Adding...' : 'Add Task'}
        </button>
      </form>

      <div class="task-filters">
        <button
          type="button"
          data-filter="all"
          class="${tasksFilter === 'all' ? 'is-active' : ''}"
        >
          All
        </button>

        <button
          type="button"
          data-filter="active"
          class="${tasksFilter === 'active' ? 'is-active' : ''}"
        >
          Active
        </button>

        <button
          type="button"
          data-filter="completed"
          class="${tasksFilter === 'completed' ? 'is-active' : ''}"
        >
          Completed
        </button>
      </div>

      ${
        tasksError
          ? `
            <p class="field-error">
              ${escapeHTML(tasksError)}
            </p>
            <button type="button" id="retry-tasks">
              Try Again
            </button>
          `
          : ''
      }

      ${
        tasksLoading && tasks.length === 0
          ? '<p class="state-message state-loading">Loading tasks...</p>'
          : filteredTasks.length === 0
            ? '<p class="state-message state-empty">No tasks found in this filter.</p>'
            : `
              <div class="tasks-list">
                ${filteredTasks.map(task => `
                  <article class="task-card ${task.completed ? 'is-completed' : ''}">
                    <div class="task-card-content">
                      <h2>${escapeHTML(task.todo)}</h2>

                      <p>
                        Status:
                        <strong>
                          ${task.completed ? 'Completed' : 'Active'}
                        </strong>
                      </p>

                      ${
                        isLocalTask(task)
                          ? '<small>My task</small>'
                          : '<small>DummyJSON task</small>'
                      }
                    </div>

                    <div class="task-actions">
                      <button
                        type="button"
                        data-action="toggle"
                        data-id="${task.id}"
                        ${tasksSaving ? 'disabled' : ''}
                      >
                        ${task.completed ? 'Mark Active' : 'Complete'}
                      </button>

                      <button
                        type="button"
                        data-action="delete"
                        data-id="${task.id}"
                        ${tasksSaving ? 'disabled' : ''}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                `).join('')}
              </div>
            `
      }

      <div class="tasks-pagination">
        <button
          type="button"
          id="previous-tasks"
          ${tasksPage === 0 || tasksLoading ? 'disabled' : ''}
        >
          Previous
        </button>

        <span>Page ${tasksPage + 1}</span>

        <button
          type="button"
          id="next-tasks"
          ${serverTasks.length < TASKS_PER_PAGE || tasksLoading ? 'disabled' : ''}
        >
          Next
        </button>
      </div>
    </section>
  `;
};

// Tasks view.
const tasksView = {
  render: renderTasksView,

  mount: (container) => {

    // Add a new task.
    container.addEventListener('submit', async (event) => {
      if (event.target.id !== 'add-task-form') {
        return;
      }

      event.preventDefault();

      const input = event.target.elements.taskText;
      const todo = input.value.trim();

      if (todo.length < 3 || todo.length > 120) {
        setState({
          tasksError: 'Task must be between 3 and 120 characters.'
        });
        return;
      }

      const userId = getState().auth.user?.id;

      if (!userId) {
        setState({
          tasksError: 'Please log in to add a task.'
        });
        return;
      }

      setState({
        tasksSaving: true,
        tasksError: ''
      });

      try {
        const newTask = await addTodo(todo, userId);

        LOCAL_TASK_IDS.add(newTask.id);

        setState({
          tasks: [
            {
              ...newTask,
              _isLocal: true
            },
            ...getState().tasks
          ],
          tasksSaving: false,
          tasksError: ''
        });

      } catch (error) {
        setState({
          tasksSaving: false,
          tasksError: error.message
        });
      }
    });

    // Handle button clicks.
    container.addEventListener('click', async (event) => {
      const button = event.target.closest('button');

      if (!button || !container.contains(button)) {
        return;
      }

      if (button.id === 'retry-tasks') {
        loadTasks();
        return;
      }

      if (button.dataset.filter) {
        setState({
          tasksFilter: button.dataset.filter
        });
        return;
      }

      if (button.id === 'previous-tasks') {
        if (getState().tasksPage > 0) {
          setState({
            tasksPage: getState().tasksPage - 1
          });

          loadTasks();
        }

        return;
      }

      if (button.id === 'next-tasks') {
        const serverTasks = getState().tasks.filter(
          task => !isLocalTask(task)
        );

        if (serverTasks.length === TASKS_PER_PAGE) {
          setState({
            tasksPage: getState().tasksPage + 1
          });

          loadTasks();
        }

        return;
      }

      const action = button.dataset.action;
      const taskId = Number(button.dataset.id);

      if (!action || !taskId || getState().tasksSaving) {
        return;
      }

      const task = getState().tasks.find(
        item => item.id === taskId
      );

      if (!task) {
        return;
      }

      setState({
        tasksSaving: true,
        tasksError: ''
      });

      try {
        if (action === 'toggle') {

          if (isLocalTask(task)) {
            setState({
              tasks: getState().tasks.map(item =>
                item.id === taskId
                  ? {
                      ...item,
                      completed: !item.completed
                    }
                  : item
              ),
              tasksSaving: false,
              tasksError: ''
            });

            return;
          }

          const updatedTask = await updateTodo(
            taskId,
            !task.completed
          );

          setState({
            tasks: getState().tasks.map(item =>
              item.id === taskId
                ? { ...item, ...updatedTask }
                : item
            ),
            tasksSaving: false,
            tasksError: ''
          });
        }

        if (action === 'delete') {

          if (isLocalTask(task)) {
            LOCAL_TASK_IDS.delete(taskId);

            setState({
              tasks: getState().tasks.filter(
                item => item.id !== taskId
              ),
              tasksSaving: false,
              tasksError: ''
            });

            return;
          }

          const result = await deleteTodo(taskId);

          if (result.isDeleted === true) {
            setState({
              tasks: getState().tasks.filter(
                item => item.id !== taskId
              ),
              tasksSaving: false,
              tasksError: ''
            });
          } else {
            setState({
              tasksSaving: false,
              tasksError: 'The task could not be deleted. Please try again.'
            });
          }
        }

      } catch (error) {
        setState({
          tasksSaving: false,
          tasksError: error.message
        });
      }
    });

    loadTasks();
  }
};
