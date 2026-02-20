import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useWedding, type TaskPriority, type TaskStatus } from "../state/wedding-context";

const columns: { id: TaskStatus; title: string; color: string }[] = [
  { id: "todo", title: "Pendiente", color: "bg-gray-100" },
  { id: "in-progress", title: "En curso", color: "bg-blue-50" },
  { id: "done", title: "Listo", color: "bg-green-50" },
];

function priorityLabel(priority: TaskPriority): string {
  if (priority === "high") return "Alta";
  if (priority === "medium") return "Media";
  return "Baja";
}

export default function Tasks() {
  const { data, addTask, removeTask, updateTask } = useWedding();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("General");
  const [assignee, setAssignee] = useState("JM");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");

  const grouped = useMemo(
    () =>
      columns.map((column) => ({
        ...column,
        tasks: data.tasks
          .filter((task) => task.status === column.id)
          .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
      })),
    [data.tasks],
  );

  const createTask = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return;
    }

    addTask({
      title: trimmedTitle,
      category: category.trim() || "General",
      assignee: assignee.trim() || "JM",
      priority,
      dueDate: dueDate || new Date().toISOString().slice(0, 10),
      status: "todo",
    });

    setTitle("");
    setCategory("General");
    setPriority("medium");
    setDueDate("");
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Tablero de tareas</h1>
        <div className="bg-white p-4 rounded-xl border border-gray-200 grid grid-cols-1 md:grid-cols-6 gap-3">
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="md:col-span-2 px-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="Nueva tarea"
          />
          <input
            type="text"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="Categoria"
          />
          <input
            type="text"
            value={assignee}
            onChange={(event) => setAssignee(event.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="Asignado"
          />
          <select value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
            <option value="high">Alta</option>
            <option value="medium">Media</option>
            <option value="low">Baja</option>
          </select>
          <div className="flex gap-2">
            <input
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm w-full"
            />
            <button onClick={createTask} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg text-sm font-medium">
              <Plus size={16} />
              Agregar
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-6 min-w-[980px] h-full">
          {grouped.map((column) => (
            <div key={column.id} className="flex-1 min-w-[300px] flex flex-col bg-gray-50/50 rounded-xl border border-gray-200">
              <div className={`p-4 border-b border-gray-100 rounded-t-xl flex justify-between items-center ${column.color}`}>
                <h3 className="font-semibold text-gray-700">{column.title}</h3>
                <span className="bg-white/70 px-2 py-0.5 rounded-full text-xs font-bold text-gray-500 border border-gray-100">
                  {column.tasks.length}
                </span>
              </div>

              <div className="p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-290px)]">
                {column.tasks.map((task) => (
                  <div key={task.id} className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-sm bg-gray-100 text-gray-700">
                        {task.category}
                      </span>
                      <button className="text-gray-400 hover:text-red-600" onClick={() => removeTask(task.id)} aria-label={`Eliminar tarea ${task.title}`}>
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <h4 className="font-medium text-gray-900">{task.title}</h4>

                    <div className="text-xs text-gray-500 space-y-1">
                      <p>Prioridad: {priorityLabel(task.priority)}</p>
                      <p>Vence: {task.dueDate}</p>
                      <p>Asignado: {task.assignee}</p>
                    </div>

                    <select
                      value={task.status}
                      onChange={(event) => updateTask(task.id, { status: event.target.value as TaskStatus })}
                      className="w-full px-2 py-2 rounded-md border border-gray-300 text-xs"
                    >
                      <option value="todo">Pendiente</option>
                      <option value="in-progress">En curso</option>
                      <option value="done">Listo</option>
                    </select>
                  </div>
                ))}

                {column.tasks.length === 0 && <p className="text-sm text-gray-500">Sin tareas en esta columna.</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
