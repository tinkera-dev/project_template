import { useMemo, useRef, useState } from "react";
import { Input } from "@workspace/ui/components/input";
import { useAppRegistry } from "../stores/registry";

/**
 * Search-first launcher: keyword filter over the app registry, arrow-key
 * navigation, Enter to open. Query and highlight are transient UI state;
 * the app list itself always derives from the registry store.
 */
export function SearchLauncher() {
  const apps = useAppRegistry((s) => s.apps);
  const openApp = useAppRegistry((s) => s.openApp);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return apps;
    return apps.filter(
      (app) =>
        app.title.toLowerCase().includes(q) ||
        app.keywords.some((keyword) => keyword.toLowerCase().includes(q)),
    );
  }, [apps, query]);

  const active = matches.length === 0 ? -1 : Math.min(highlight, matches.length - 1);

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && matches.length > 0) {
      event.preventDefault();
      setHighlight((active + 1) % matches.length);
    } else if (event.key === "ArrowUp" && matches.length > 0) {
      event.preventDefault();
      setHighlight((active - 1 + matches.length) % matches.length);
    } else if (event.key === "Enter" && active >= 0) {
      openApp(matches[active].id);
    } else if (event.key === "Escape") {
      setQuery("");
      setHighlight(0);
      inputRef.current?.focus();
    }
  }

  return (
    <section className="flex w-full max-w-xl flex-col items-center gap-8">
      <h1 className="text-sm font-medium tracking-widest text-muted-foreground uppercase">
        应用市场
      </h1>
      <Input
        ref={inputRef}
        autoFocus
        type="search"
        placeholder="搜索应用或功能…"
        aria-label="搜索应用或功能"
        role="combobox"
        aria-expanded={matches.length > 0}
        aria-controls="app-list"
        aria-activedescendant={active >= 0 ? `app-option-${matches[active].id}` : undefined}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setHighlight(0);
        }}
        onKeyDown={handleKeyDown}
        className="h-12 rounded-xl text-base"
      />
      {matches.length > 0 ? (
        <ul
          id="app-list"
          role="listbox"
          aria-label="应用列表"
          className="flex w-full flex-col gap-1"
        >
          {matches.map((app, index) => (
            <li key={app.id}>
              <button
                type="button"
                role="option"
                aria-selected={index === active}
                id={`app-option-${app.id}`}
                onClick={() => openApp(app.id)}
                onMouseEnter={() => setHighlight(index)}
                className={`w-full rounded-xl border px-4 py-3 text-left transition-colors ${
                  index === active
                    ? "border-border bg-muted"
                    : "border-transparent hover:bg-muted/60"
                }`}
              >
                <span className="block text-sm font-medium">{app.title}</span>
                <span className="block text-xs text-muted-foreground">{app.description}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground" role="status">
          没有匹配「{query.trim()}」的应用
        </p>
      )}
    </section>
  );
}
