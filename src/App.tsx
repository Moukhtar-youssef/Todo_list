import { createSignal, createMemo, For, Show, onMount } from "solid-js";

interface Todo {
  id: number;
  text: string;
  done: boolean;
}

type Filter = "all" | "active" | "done";

const STORAGE_KEY = "solid-todos";

function loadTodos(): Todo[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") ?? [];
  } catch {
    return [];
  }
}

function saveTodos(todos: Todo[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

let nextId = Date.now();

export default function App() {
  const [todos, setTodos] = createSignal<Todo[]>([]);
  const [input, setInput] = createSignal("");
  const [filter, setFilter] = createSignal<Filter>("all");
  let inputRef: HTMLInputElement | undefined;

  onMount(() => {
    const saved = loadTodos();
    setTodos(saved);
    if (saved.length > 0) {
      nextId = Math.max(...saved.map((t) => t.id)) + 1;
    }
  });

  function updateTodos(fn: (prev: Todo[]) => Todo[]): void {
    setTodos((prev) => {
      const next = fn(prev);
      saveTodos(next);
      return next;
    });
  }

  function addTodo(): void {
    const text = input().trim();
    if (!text) return;
    updateTodos((prev) => [{ id: nextId++, text, done: false }, ...prev]);
    setInput("");
    inputRef?.focus();
  }

  function toggleTodo(id: number): void {
    updateTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );
  }

  function deleteTodo(id: number): void {
    updateTodos((prev) => prev.filter((t) => t.id !== id));
  }

  function clearDone(): void {
    updateTodos((prev) => prev.filter((t) => !t.done));
  }

  const filtered = createMemo(() => {
    const f = filter();
    return todos().filter((t) =>
      f === "all" ? true : f === "active" ? !t.done : t.done,
    );
  });

  const remaining = createMemo(
    () => todos().filter((t: Todo) => !t.done).length,
  );

  return (
    <div class="min-h-screen bg-stone-950 text-stone-100 flex justify-center px-4 py-16">
      <div class="w-full max-w-md">
        <header class="mb-10">
          <div class="flex items-baseline gap-3 mb-2">
            <h1 class="text-7xl font-black tracking-tighter text-white font-display">
              TODO
            </h1>
            <span class="text-xs text-stone-500 tracking-widest uppercase font-mono pb-1">
              <span class="text-lime-400">{remaining()}</span> remaining
            </span>
          </div>
          <div class="h-px bg-stone-800 w-full" />
        </header>

        <div class="flex mb-8 ring-1 ring-stone-800 focus-within:ring-lime-400 transition-all bg-stone-900">
          <input
            ref={inputRef}
            type="text"
            placeholder="Add a new task…"
            class="flex-1 bg-transparent outline-none px-4 py-3 text-sm text-stone-100 placeholder-stone-600 font-mono"
            value={input()}
            onInput={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
          />
          <button
            onClick={addTodo}
            class="px-5 bg-lime-400 text-stone-950 font-black text-sm tracking-widest hover:bg-lime-300 transition-colors"
          >
            ADD
          </button>
        </div>

        <div class="flex gap-1 mb-6">
          {(["all", "active", "done"] as Filter[]).map((f) => (
            <button
              onClick={() => setFilter(f)}
              class={`px-4 py-1.5 text-xs font-mono uppercase tracking-widest transition-colors rounded-sm ${
                filter() === f
                  ? "bg-lime-400 text-stone-950"
                  : "text-stone-500 hover:text-stone-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <ul class="flex flex-col gap-px">
          <Show
            when={filtered().length > 0}
            fallback={
              <div class="text-center py-16 text-xs font-mono uppercase tracking-widest text-stone-700">
                {filter() === "done" ? "Nothing done yet" : "All clear ✓"}
              </div>
            }
          >
            <For each={filtered()}>
              {(todo) => (
                <li class="group flex items-center gap-3 px-4 py-3 bg-stone-900 hover:bg-stone-800 transition-colors">
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    class={`w-5 h-5 shrink-0 border-2 flex items-center justify-center transition-colors rounded-sm ${
                      todo.done
                        ? "border-lime-400 bg-lime-400"
                        : "border-stone-700 group-hover:border-stone-400"
                    }`}
                  >
                    <Show when={todo.done}>
                      <svg
                        class="w-3 h-3 text-stone-950"
                        viewBox="0 0 12 12"
                        fill="none"
                      >
                        <path
                          d="M2 6l3 3 5-5"
                          stroke="currentColor"
                          stroke-width="2"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                      </svg>
                    </Show>
                  </button>

                  <span
                    class={`flex-1 text-sm font-mono transition-colors ${
                      todo.done
                        ? "line-through text-stone-600"
                        : "text-stone-100"
                    }`}
                  >
                    {todo.text}
                  </span>

                  <button
                    onClick={() => deleteTodo(todo.id)}
                    class="opacity-0 group-hover:opacity-100 text-stone-600 hover:text-red-400 transition-all text-xl leading-none"
                    title="Delete"
                  >
                    ×
                  </button>
                </li>
              )}
            </For>
          </Show>
        </ul>

        <Show when={todos().some((t) => t.done)}>
          <div class="mt-6 flex justify-end">
            <button
              onClick={clearDone}
              class="text-xs font-mono uppercase tracking-widest text-stone-600 hover:text-red-400 transition-colors"
            >
              Clear completed
            </button>
          </div>
        </Show>
      </div>
    </div>
  );
}
