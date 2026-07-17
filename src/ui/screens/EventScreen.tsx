import { useRun } from "@/state";
import { describeEffect } from "@/engine";
import { GlassPanel } from "../components";

export function EventScreen() {
  const event = useRun((s) => s.event.event);
  const resolveEvent = useRun((s) => s.resolveEvent);

  if (!event) return null;

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8 text-center">
        <div className="mb-2 text-5xl">{event.icon}</div>
        <p className="display text-sm tracking-[0.3em] text-teal">EVENTO</p>
        <h2 className="display text-4xl font-bold">{event.title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-ink-500">{event.description}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {event.options.map((opt, i) => (
          <GlassPanel key={i} delay={i * 0.08} className="flex flex-col p-6">
            <h3 className="display text-lg font-bold">{opt.label}</h3>
            <p className="mt-1 flex-1 text-sm text-ink-500">{opt.description}</p>
            <ul className="mt-3 space-y-1">
              {opt.effects.map((e, j) => (
                <li key={j} className="font-mono text-xs text-ink-300">
                  • {describeEffect(e)}
                </li>
              ))}
            </ul>
            <button onClick={() => resolveEvent(opt)} className="btn-primary mt-4 w-full">
              Escolher
            </button>
          </GlassPanel>
        ))}
      </div>
    </div>
  );
}
