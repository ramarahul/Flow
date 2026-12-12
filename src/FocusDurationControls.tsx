import { useRef } from "react";
import { Minus, Plus } from "lucide-react";

const min = 1;
const max = 720;
const step = 5;
const clamp = (value: number) => Math.min(max, Math.max(min, value));

export function FocusDurationControls({
  minutes,
  onChange,
  disabled,
}: {
  minutes: number;
  onChange: (minutes: number) => void;
  disabled: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <div className="focus-duration-controls" role="group" aria-label="Focus duration">
        <button
          type="button"
          aria-label="Decrease duration by 5 minutes"
          title="Decrease by 5 minutes"
          disabled={disabled || minutes <= min}
          onClick={() => onChange(clamp(minutes - step))}
        >
          <Minus size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-haspopup="dialog"
          disabled={disabled}
          onClick={() => {
            if (!dialog.current || !input.current) return;
            input.current.value = String(minutes);
            dialog.current.showModal();
            input.current.select();
          }}
        >
          Edit duration
        </button>
        <button
          type="button"
          aria-label="Increase duration by 5 minutes"
          title="Increase by 5 minutes"
          disabled={disabled || minutes >= max}
          onClick={() => onChange(clamp(minutes + step))}
        >
          <Plus size={14} aria-hidden="true" />
        </button>
        <output className="focus-duration-announcement">{minutes} minutes</output>
      </div>
      <dialog
        className="focus-duration-dialog"
        ref={dialog}
        aria-labelledby="focus-duration-title"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!input.current) return;
            onChange(input.current.valueAsNumber);
            dialog.current?.close();
          }}
        >
          <h2 id="focus-duration-title">Focus duration</h2>
          <label htmlFor="focus-duration-minutes">Minutes</label>
          <input
            id="focus-duration-minutes"
            ref={input}
            type="number"
            required
            min={min}
            max={max}
            step={1}
            autoFocus
            aria-describedby="focus-duration-help"
            onKeyDown={(event) => {
              if (event.key !== "PageUp" && event.key !== "PageDown") return;
              event.preventDefault();
              const field = event.currentTarget;
              field.value = String(
                clamp((field.valueAsNumber || min) + (event.key === "PageUp" ? 10 : -10)),
              );
            }}
          />
          <p id="focus-duration-help">
            1–720 minutes. Page Up or Page Down changes it by 10.
          </p>
          <div className="focus-duration-actions">
            <button type="button" onClick={() => dialog.current?.close()}>
              Cancel
            </button>
            <button type="submit" className="primary">
              Set duration
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
