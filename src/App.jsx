import { useEffect, useState } from "react";

const defaultTasks = [
  { id: 1, title: "Cooking", dueDate: "October 19, 2011" },
  { id: 2, title: "Washing", dueDate: "October 20, 2011" },
  { id: 3, title: "Study time", dueDate: "October 21, 2011" },
];

const normalizePath = (path) => {
  if (!path) return "/";
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path;
};

function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = window.localStorage.getItem("task-app-items");
    if (!saved) return defaultTasks;

    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : defaultTasks;
    } catch {
      return defaultTasks;
    }
  });
  const [pathname, setPathname] = useState(() =>
    normalizePath(window.location.pathname),
  );

  useEffect(() => {
    const onPopState = () => setPathname(normalizePath(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = (nextPath) => {
    const normalized = normalizePath(nextPath);
    if (normalized === pathname) return;
    window.history.pushState({}, "", normalized);
    setPathname(normalized);
  };

  useEffect(() => {
    window.localStorage.setItem("task-app-items", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = ({ title, dueDate, details }) => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    setTasks((currentTasks) => [
      ...currentTasks,
      {
        id: Date.now(),
        title: trimmedTitle,
        dueDate: dueDate.trim() || "No due date",
        details: details.trim(),
      },
    ]);
    navigate("/all-task");
  };

  const deleteTask = (taskId) => {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));
  };

  const isListPage = pathname === "/all-task";

  return (
    <div className="min-h-screen bg-[#f2ebdf] p-2 sm:p-4">
      <div className="mx-auto w-full max-w-[760px] border-2 border-[#797979] bg-[#f2ebdf] shadow-[0_2px_0_#d7cfbf]">
        <FakeBrowserBar pathname={pathname} />
        <header className="flex items-center justify-between border-y-2 border-[#2d3064] bg-[#3f49a3] px-4 py-3 text-[#ebeaf4]">
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              navigate("/");
            }}
            className="text-[34px] font-black leading-none tracking-tight sm:text-[36px]"
          >
            Task App
          </a>
          <a
            href="/all-task"
            onClick={(event) => {
              event.preventDefault();
              navigate("/all-task");
            }}
            className="text-base font-extrabold sm:text-xl"
          >
            All Task
          </a>
        </header>

        <main className="relative overflow-hidden bg-[#f3ecdf] px-4 py-8 sm:px-8 sm:py-10">
          <BackgroundPaint />
          {isListPage ? (
            <TaskList tasks={tasks} onDeleteTask={deleteTask} />
          ) : (
            <AddTaskForm onAddTask={addTask} />
          )}
        </main>
      </div>
    </div>
  );
}

function FakeBrowserBar({ pathname }) {
  return (
    <div className="border-b-2 border-[#717171] bg-[#f0de62] px-2 py-1.5">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 pl-1">
          <span className="size-2 rounded-full bg-[#4654b5]" />
          <span className="size-2 rounded-full bg-[#4654b5]" />
          <span className="size-2 rounded-full bg-[#4654b5]" />
        </div>
        <div className="flex h-5 flex-1 items-center justify-between rounded-full border-2 border-[#8e8e8e] bg-[#ebe9e2] px-3 text-[10px] font-bold text-[#656565]">
          <span>{`http://localhost:5173${pathname === "/" ? "/" : pathname}`}</span>
          <span className="h-1 w-11 rounded-full bg-[#ff6f8d]" />
        </div>
      </div>
    </div>
  );
}

function BackgroundPaint() {
  return (
    <>
      <span className="pointer-events-none absolute -left-8 top-8 h-40 w-24 rounded-[50%] bg-[#dfe0d0] opacity-90 blur-[2px]" />
      <span className="pointer-events-none absolute -left-10 top-24 h-56 w-12 rounded-full bg-[#f0d0b3] opacity-70 blur-[2px]" />
      <span className="pointer-events-none absolute -right-10 top-14 h-44 w-24 rounded-[50%] bg-[#f4ceb4] opacity-80 blur-[2px]" />
      <span className="pointer-events-none absolute -right-8 top-28 h-52 w-16 rounded-full bg-[#f7d8c2] opacity-70 blur-[2px]" />
    </>
  );
}

function AddTaskForm({ onAddTask }) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [details, setDetails] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    onAddTask({ title, dueDate, details });
    if (!title.trim()) return;
    setTitle("");
    setDueDate("");
    setDetails("");
  };

  return (
    <section className="relative z-10 mx-auto mt-4 w-full max-w-[380px]">
      <form onSubmit={handleSubmit}>
        <div className="rounded-2xl bg-[#f4b649] p-4 shadow-[0_2px_0_#c38f33] sm:p-5">
          <div className="space-y-3">
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Task Title"
              className="h-12 w-full rounded-2xl border border-[#dfdfdf] bg-[#efefef] px-4 text-base font-bold text-[#6a6a6a] outline-none placeholder:text-[#8f8f8f]"
            />
            <input
              type="text"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              placeholder="dd/mm/yyyy"
              className="h-12 w-full rounded-2xl border border-[#dfdfdf] bg-[#efefef] px-4 text-base font-bold text-[#6a6a6a] outline-none placeholder:text-[#8f8f8f]"
            />
            <textarea
              rows={3}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              placeholder="Details"
              className="w-full resize-none rounded-2xl border border-[#dfdfdf] bg-[#efefef] px-4 py-3 text-base font-bold text-[#6a6a6a] outline-none placeholder:text-[#8f8f8f]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="mt-4 h-12 w-full rounded-2xl bg-[#6b7198] text-4xl font-black text-[#ececf1] shadow-[0_2px_0_#525777]"
        >
          Add Task
        </button>
      </form>
    </section>
  );
}

function TaskList({ tasks, onDeleteTask }) {
  return (
    <section className="relative z-10 mx-auto w-full max-w-[560px] pb-2">
      <h2 className="text-center text-4xl font-black text-[#1f1f1f]">Task List</h2>
      <div className="mt-5 rounded-2xl bg-[#f4b649] p-4 shadow-[0_2px_0_#c38f33] sm:p-5">
        {tasks.length === 0 ? (
          <p className="py-8 text-center text-xl font-bold text-[#3a3a3a]">
            No tasks yet
          </p>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <TaskRow key={task.id} task={task} onDelete={onDeleteTask} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function TaskRow({ task, onDelete }) {
  return (
    <article className="flex items-center justify-between gap-3 rounded-2xl border border-[#e2e2e2] bg-[#efefef] px-3 py-2.5 text-[#252525]">
      <p className="text-2xl font-black leading-tight">{task.title}</p>
      <div className="flex items-center gap-2 sm:gap-3">
        <p className="text-sm font-black text-[#3f3f3f] sm:text-base">{`Due: ${task.dueDate}`}</p>
        <button
          type="button"
          aria-label={`Edit ${task.title}`}
          className="rounded-md p-1 text-[#1f1f1f] transition hover:bg-[#dddddd]"
        >
          <EditIcon />
        </button>
        <button
          type="button"
          aria-label={`Delete ${task.title}`}
          onClick={() => onDelete(task.id)}
          className="rounded-md p-1 text-[#1f1f1f] transition hover:bg-[#dddddd]"
        >
          <DeleteIcon />
        </button>
      </div>
    </article>
  );
}

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M6 6v14h12V6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

export default App;
