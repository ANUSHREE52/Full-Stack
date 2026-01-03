import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { supabase } from "../supabaseClient";
import "./TaskBoard.css";

const columns = [
  { id: "todo", title: "To Do" },
  { id: "inprogress", title: "In Progress" },
  { id: "done", title: "Done" },
];

export default function TaskBoard() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [assignedUser, setAssignedUser] = useState("");

  // Fetch tasks
  async function fetchTasks() {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at");
    if (error) console.error("Fetch error:", error);
    else setTasks(data);
  }

  // Fetch all registered users from `users` table
  async function fetchUsers() {
    const { data, error } = await supabase.from("users").select("*");
    if (error) console.error("Users fetch error:", error);
    else setUsers(data);
  }

  useEffect(() => {
    fetchTasks();
    fetchUsers();
  }, []);

  // Add task
  async function addTask() {
    if (!title) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert("Not logged in");

    const { error } = await supabase.from("tasks").insert({
      title,
      status: "todo",
      user_id: user.id,
      due_date: dueDate || null,
      description: description || "",
      assigned_to: assignedUser || null,
    });

    if (error) console.error("Insert failed:", error);
    else {
      setTitle("");
      setDueDate("");
      setDescription("");
      setAssignedUser("");
      fetchTasks();
    }
  }

  // Delete task
  async function deleteTask(taskId) {
    const { error } = await supabase.from("tasks").delete().eq("id", taskId);
    if (error) console.error("Delete failed:", error);
    else setTasks(tasks.filter((t) => t.id !== taskId));
  }

  // Drag & drop
  async function handleDragEnd(result) {
    if (!result.destination) return;
    const { draggableId, destination } = result;

    const updatedTasks = tasks.map((task) =>
      task.id === Number(draggableId) ? { ...task, status: destination.droppableId } : task
    );
    setTasks(updatedTasks);

    const { error } = await supabase
      .from("tasks")
      .update({ status: destination.droppableId })
      .eq("id", Number(draggableId));
    if (error) console.error("Update failed:", error);
  }

  // Helpers
  const isOverdue = (task) =>
    task.due_date ? new Date(task.due_date) < new Date() : false;
  const getUserEmail = (id) => {
    const user = users.find((u) => u.id === id);
    return user ? user.email : "Unknown";
  };

  return (
    <>
      <div className="board-title">Kanban Taskboard</div>

      <div className="toolbar">
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <input
          type="text"
          placeholder="Task description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <select
          value={assignedUser}
          onChange={(e) => setAssignedUser(e.target.value)}
        >
          <option value="">Assign to</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.email}
            </option>
          ))}
        </select>
        <button className="add-btn" onClick={addTask}>
          + Add Task
        </button>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="board">
          {columns.map((col) => {
            const colTasks = tasks.filter((task) => task.status === col.id);
            return (
              <Droppable droppableId={col.id} key={col.id}>
                {(provided, snapshot) => (
                  <div
                    className={`column ${snapshot.isDraggingOver ? "drag-over" : ""}`}
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                  >
                    <h2>
                      {col.title} ({colTasks.length})
                    </h2>
                    {colTasks.map((task, index) => (
                      <Draggable
                        draggableId={task.id.toString()}
                        index={index}
                        key={task.id}
                      >
                        {(provided) => (
                          <div
                            className={`task ${isOverdue(task) ? "overdue" : ""}`}
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                          >
                            <div className="task-header">
                              <strong>{task.title}</strong>
                              {task.due_date && (
                                <span className="due-date">{task.due_date}</span>
                              )}
                              <button
                                className="delete-btn"
                                onClick={() => deleteTask(task.id)}
                              >
                                ✕
                              </button>
                            </div>
                            {task.description && (
                              <div className="task-description">{task.description}</div>
                            )}
                            {task.assigned_to && (
                              <div className="task-assigned">
                                Assigned: {getUserEmail(task.assigned_to)}
                              </div>
                            )}
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>
    </>
  );
}
