import { useState, useEffect } from 'react';
import styles from '../styles/Home.module.css';

export default function Home() {
  const [todos, setTodos] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('todo');
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');

  useEffect(() => {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = (e) => {
    e.preventDefault();
    if (inputValue.trim() === '') return;

    const newTodo = {
      id: Date.now(),
      text: inputValue.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTodos([...todos, newTodo]);
    setInputValue('');
  };

  const startEditing = (id, text) => {
    setEditingId(id);
    setEditValue(text);
  };

  const saveEdit = (id) => {
    if (editValue.trim() === '') return;

    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, text: editValue.trim() } : todo
      )
    );
    setEditingId(null);
    setEditValue('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const toggleComplete = (id) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const filteredTodos = todos.filter((todo) => {
    const matchesTab = activeTab === 'todo' ? !todo.completed : todo.completed;
    const matchesSearch = todo.text
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const todoCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.filter((todo) => todo.completed).length;

  const getTabClass = (tabName) => {
    if (activeTab === tabName) {
      return styles.tab + ' ' + styles.activeTab;
    }
    return styles.tab;
  };

  const getTodoTextClass = (completed) => {
    if (completed) {
      return styles.todoText + ' ' + styles.completed;
    }
    return styles.todoText;
  };

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <h1 className={styles.title}>To-Do Application</h1>

        <form onSubmit={addTodo} className={styles.addForm}>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Add a new task..."
            className={styles.input}
          />
          <button type="submit" className={styles.addButton}>
            Add Task
          </button>
        </form>

        <div className={styles.searchContainer}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks..."
            className={styles.searchInput}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className={styles.clearSearch}
            >
              X
            </button>
          )}
        </div>

        <div className={styles.tabs}>
          <button
            className={getTabClass('todo')}
            onClick={() => setActiveTab('todo')}
          >
            To Do ({todoCount})
          </button>
          <button
            className={getTabClass('completed')}
            onClick={() => setActiveTab('completed')}
          >
            Completed ({completedCount})
          </button>
        </div>

        <ul className={styles.todoList}>
          {filteredTodos.length === 0 ? (
            <li className={styles.emptyState}>
              {searchQuery
                ? 'No tasks found matching your search.'
                : activeTab === 'todo'
                  ? 'No tasks to do. Add one above!'
                  : 'No completed tasks yet.'}
            </li>
          ) : (
            filteredTodos.map((todo) => (
              <li key={todo.id} className={styles.todoItem}>
                {editingId === todo.id ? (
                  <div className={styles.editContainer}>
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className={styles.editInput}
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(todo.id);
                        if (e.key === 'Escape') cancelEdit();
                      }}
                    />
                    <div className={styles.editActions}>
                      <button
                        onClick={() => saveEdit(todo.id)}
                        className={styles.saveButton}
                      >
                        Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        className={styles.cancelButton}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className={styles.todoContent}>
                      <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => toggleComplete(todo.id)}
                        className={styles.checkbox}
                      />
                      <span className={getTodoTextClass(todo.completed)}>
                        {todo.text}
                      </span>
                    </div>
                    <div className={styles.todoActions}>
                      <button
                        onClick={() => startEditing(todo.id, todo.text)}
                        className={styles.editButton}
                        title="Edit"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        className={styles.deleteButton}
                        title="Delete"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))
          )}
        </ul>
      </main>
    </div>
  );
}