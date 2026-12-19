// @effect-diagnostics globalTimers:off globalDate:off - Host UI deadlines outside the Effect runtime.

export const CONTACT_MS = 140;
export const SETTLE_MS = 600;
export const DELAYED_MS = 10_000;
const QUIET_MS = 2_000;
export const CYCLE_MS = 4_000;
export const CYCLES = 3;

interface Choice {
  readonly requestId: string;
  readonly createdAt: string;
  readonly visible: () => boolean;
  readonly highlight: (elapsedMs: number | null) => void;
}

// A choice may have several mounted copies. The time belongs to the request,
// including while it scrolls out of a virtualized list and comes back.
function createWaitingChoices() {
  const choices = new Set<Choice>();
  const blocked = new Set<unknown>();
  const elapsed = new Map<string, number>();
  let current: Choice | undefined;
  let startedAt = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function stop() {
    clearTimeout(timer);
    timer = undefined;
    if (!current) return;
    elapsed.set(current.requestId, Math.max(0, Date.now() - startedAt));
    current.highlight(null);
    current = undefined;
  }

  function start() {
    timer = undefined;
    if (blocked.size) return;
    let oldest: Choice | undefined;
    for (const choice of choices) {
      if ((!oldest || choice.createdAt < oldest.createdAt) && choice.visible()) oldest = choice;
    }
    if (!oldest) return;
    const used = elapsed.get(oldest.requestId) ?? 0;
    const remaining = CYCLES * CYCLE_MS - used;
    if (remaining <= 0) return;
    current = oldest;
    startedAt = Date.now() - used;
    oldest.highlight(used);
    timer = setTimeout(stop, remaining);
  }

  function interrupt() {
    if (choices.size === 0) return;
    stop();
    if (blocked.size === 0) timer = setTimeout(start, QUIET_MS);
  }

  function pause(reason: unknown, active: boolean) {
    if (blocked.has(reason) === active) return;
    if (active) blocked.add(reason);
    else blocked.delete(reason);
    interrupt();
  }

  function register(choice: Choice) {
    choices.add(choice);
    interrupt();
    return () => {
      choices.delete(choice);
      if (choices.size === 0) stop();
      // The oldest choice may have finished all cycles before it was resolved elsewhere.
      else if (current === choice || (!current && timer === undefined)) interrupt();
      if (elapsed.size > 64) elapsed.delete(elapsed.keys().next().value!);
    };
  }

  return { register, interrupt, pause };
}

export const waitingChoices = createWaitingChoices();
