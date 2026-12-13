import { useEffect, useRef } from "react";
import { BarChart3, Clock3, ListTodo, Settings2 } from "lucide-react";

export type View = "timer" | "tasks" | "stats" | "settings";
const destinations = [
  { view: "timer", label: "Timer", icon: Clock3 },
  { view: "tasks", label: "Tasks", icon: ListTodo },
  { view: "stats", label: "Statistics", icon: BarChart3 },
  { view: "settings", label: "Settings", icon: Settings2 },
] as const;

export function AppHeader({
  view,
  onNavigate,
}: {
  view: View;
  onNavigate: (view: View) => void;
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  const menuTrigger = useRef<HTMLElement>(null);
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node) && menu.current)
        menu.current.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        menuTrigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <header className="app-header">
      <button
        type="button"
        className="brand"
        aria-label="Flow home"
        title="Timer"
        onClick={() => onNavigate("timer")}
      >
        flow<span className="brand-dot">.</span>
      </button>
      <details
        className="app-menu"
        ref={menu}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            event.currentTarget.open = false;
        }}
      >
        <summary ref={menuTrigger} aria-label="Menu" title="Menu">
          <span className="menu-glyph" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </summary>
        <nav aria-label="Main navigation">
          {destinations.map(({ view: destination, label, icon: Icon }) => (
            <button
              key={destination}
              aria-label={label}
              aria-current={view === destination ? "page" : undefined}
              title={label}
              onClick={() => onNavigate(destination)}
            >
              <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
            </button>
          ))}
        </nav>
      </details>
    </header>
  );
}
