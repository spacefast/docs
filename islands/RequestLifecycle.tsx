import { AnimatePresence, LazyMotion, domAnimation, useInView, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { type CSSProperties, Fragment, type KeyboardEvent, type ReactNode, useId, useRef, useState, useSyncExternalStore } from "react";

import {
  DEFAULT_SCENARIO,
  RESPONSE,
  SCENARIOS,
  STAGES,
  laneAt,
  nodeTitle,
  tracePath,
} from "../scripts/request-lifecycle.mjs";
import type { Branch, Scenario, Stage, Trace } from "../scripts/request-lifecycle.mjs";

import "./RequestLifecycle.css";

/** When the signal reaches a piece of the diagram, and how long it takes to cross it. */
interface Slot {
  at: number;
  span: number;
}

/** Everything the animated pieces need to know about the current run. */
interface Signal {
  /** Changes on every run, so lit pieces remount and redraw. */
  key: string;
  /** Draw the path in from the top. False on first paint and under reduced motion. */
  draw: boolean;
  /** Run the ambient pulse along the lit path. */
  pulse: boolean;
  slots: Map<string, Slot>;
  total: number;
}

// Seconds the signal takes to cross a full-length piece; short pieces take a share of it.
const UNIT = 0.055;
const SHARE: Record<string, number> = { node: 0.5, branch: 0.6, side: 0.8 };
// The ambient pulse starts this long after the path finishes drawing, then repeats after a rest.
const PULSE_WAIT = 0.9;
const PULSE_REST = 3.4;

// The examples wrap into two even rows when the column has room for them.
const ROW_BREAK = Math.ceil(SCENARIOS.length / 2);

const OPEN = "inset(0% 0% 0% 0%)";
const CLIPPED = { x: "inset(0% 100% 0% 0%)", y: "inset(0% 0% 100% 0%)" };
const SPRING = { type: "spring", stiffness: 520, damping: 30 } as const;

function schedule(trace: Trace) {
  const slots = new Map<string, Slot>();
  let at = 0;
  for (const key of trace.order.keys()) {
    const span = (SHARE[key.slice(key.indexOf(":") + 1)] ?? 1) * UNIT;
    slots.set(key, { at, span });
    at += span;
  }
  return { slots, total: at };
}

const RUNS = new Map(
  SCENARIOS.map((scenario) => {
    const trace = tracePath(scenario);
    return [scenario.id, { scenario, trace, ...schedule(trace) }];
  }),
);

/** Backticks mark code, as in the Markdown serializer that shares this data. */
function rich(text: string): ReactNode {
  return text.split("`").map((part, index) => (index % 2 === 1 ? <code key={index}>{part}</code> : part));
}

const subscribe = () => () => {};
/** False during server render and hydration, true afterwards. */
const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

/** A track segment: the unlit rail, and the lit overlay the signal draws over it. */
function Bar({
  piece,
  slot,
  signal,
  axis = "y",
  spark = true,
}: {
  piece: string;
  slot: Slot | undefined;
  signal: Signal;
  axis?: "x" | "y";
  spark?: boolean;
}) {
  if (!slot) return <span className={`sf-rl-p sf-rl-${piece}`} />;
  const loop = {
    duration: slot.span,
    ease: "linear",
    delay: signal.total + PULSE_WAIT + slot.at,
    repeat: Number.POSITIVE_INFINITY,
    repeatDelay: signal.total + PULSE_REST - slot.span,
  } as const;
  return (
    <>
      <span className={`sf-rl-p sf-rl-${piece}`} />
      <m.span
        key={signal.key}
        className={`sf-rl-p sf-rl-${piece} sf-rl-lit`}
        initial={signal.draw ? { clipPath: CLIPPED[axis] } : false}
        animate={{ clipPath: OPEN }}
        transition={{ duration: slot.span, delay: slot.at, ease: "linear" }}
      >
        {spark && signal.pulse ? (
          <m.span
            className="sf-rl-spark"
            initial={{ opacity: 0, [axis]: "-50%" }}
            animate={{ opacity: [0, 1, 1, 0], [axis]: ["-50%", "50%"] }}
            transition={{ [axis]: loop, opacity: { ...loop, times: [0, 0.02, 0.98, 1] } }}
          />
        ) : null}
      </m.span>
    </>
  );
}

function Dot({ slot, signal, decisive }: { slot: Slot | undefined; signal: Signal; decisive: boolean }) {
  if (!slot) return <span className="sf-rl-p sf-rl-dot" />;
  return (
    <>
      <span className="sf-rl-p sf-rl-dot" />
      <m.span
        key={signal.key}
        className="sf-rl-p sf-rl-dot sf-rl-lit"
        data-decisive={decisive ? "" : undefined}
        initial={signal.draw ? { opacity: 0, scale: 0.3 } : false}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ ...SPRING, delay: slot.at }}
      >
        {signal.pulse ? (
          <m.span
            className="sf-rl-ring"
            initial={{ opacity: 0, scale: 1 }}
            animate={{ opacity: [0.45, 0], scale: [1, 2.1] }}
            transition={{
              duration: 0.7,
              ease: "easeOut",
              delay: signal.total + PULSE_WAIT + slot.at,
              repeat: Number.POSITIVE_INFINITY,
              repeatDelay: signal.total + PULSE_REST - 0.7,
            }}
          />
        ) : null}
      </m.span>
    </>
  );
}

function Status({ scenario, slot, signal }: { scenario: Scenario; slot?: Slot; signal?: Signal }) {
  const tone = Number(scenario.outcome.status) >= 400 ? "stop" : "ok";
  if (!slot || !signal) {
    return (
      <span className="sf-rl-status" data-tone={tone}>
        {scenario.outcome.status}
      </span>
    );
  }
  return (
    <m.span
      key={signal.key}
      className="sf-rl-status"
      data-tone={tone}
      initial={signal.draw ? { opacity: 0, scale: 0.7 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ ...SPRING, delay: slot.at + slot.span }}
    >
      {scenario.outcome.status}
    </m.span>
  );
}

function branchTarget(stage: Stage, branch: Branch) {
  const side = stage.side?.id === branch.to ? stage.side : undefined;
  return side?.to ? `${side.title}, then ${nodeTitle(side.to)}` : nodeTitle(branch.to);
}

function StageRow({
  stage,
  index,
  scenario,
  trace,
  signal,
  open,
  reduced,
  onToggle,
}: {
  stage: Stage;
  index: number;
  scenario: Scenario;
  trace: Trace;
  signal: Signal;
  open: boolean;
  reduced: boolean;
  onToggle: () => void;
}) {
  const panelId = useId();
  const slot = (piece: string) => signal.slots.get(`${stage.id}:${piece}`);
  const node = slot("node");
  const sideSlot = slot("side");
  const verdict = trace.verdicts.get(stage.id);
  const lane = laneAt(index);
  const taken = scenario.steps.find((step) => step.stage === stage.id)?.branch;
  const delay = (at: number | undefined) => ({ "--rl-at": `${signal.draw && at ? at : 0}s` }) as CSSProperties;

  return (
    <li
      className="sf-rl-row"
      data-state={node ? "lit" : "skipped"}
      data-exit={stage.side ? "" : undefined}
      data-lane-start={lane.out && !lane.in ? "" : undefined}
      style={delay(node?.at)}
    >
      <span className="sf-rl-tracks" aria-hidden="true">
        {index > 0 ? <Bar piece="in" slot={slot("in")} signal={signal} /> : null}
        <Bar piece="out" slot={slot("out")} signal={signal} />
        {lane.in ? <Bar piece="lane-in" slot={slot("laneIn")} signal={signal} /> : null}
        {lane.out ? <Bar piece="lane-out" slot={slot("laneOut")} signal={signal} /> : null}
        {lane.branch ? <Bar piece="branch" axis="x" spark={false} slot={slot("branch")} signal={signal} /> : null}
        {lane.merge ? <Bar piece="merge" spark={false} slot={slot("merge")} signal={signal} /> : null}
        <Dot slot={node} signal={signal} decisive={Boolean(verdict?.decisive)} />
      </span>

      <button
        type="button"
        className="sf-rl-stage"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={onToggle}
      >
        <span className="sf-rl-name">
          <span className="sf-rl-title">{stage.title}</span>
          {stage.qualifier ? <span className="sf-rl-qualifier"> {rich(stage.qualifier)}</span> : null}
        </span>
        {verdict && node ? (
          <m.span
            key={signal.key}
            className="sf-rl-verdict"
            data-decisive={verdict.decisive ? "" : undefined}
            initial={signal.draw ? { opacity: 0, x: -6 } : false}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.28, delay: node.at, ease: [0.22, 1, 0.36, 1] }}
          >
            {verdict.text}
          </m.span>
        ) : null}
        <svg className="sf-rl-chevron" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M6 3.5 10.5 8 6 12.5" />
        </svg>
      </button>

      {stage.side ? (
        <div className="sf-rl-exit" data-lit={sideSlot ? "" : undefined} style={delay(sideSlot?.at)}>
          <svg className="sf-rl-elbow" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M2 0v5.5a3 3 0 0 0 3 3h8" />
          </svg>
          <span className="sf-rl-exit-title">{stage.side.title}</span>
          {sideSlot && trace.end === stage.side.id ? <Status scenario={scenario} slot={sideSlot} signal={signal} /> : null}
        </div>
      ) : null}

      <AnimatePresence initial={false}>
        {open ? (
          <m.div
            id={panelId}
            className="sf-rl-panel-clip"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 38 }}
          >
            <div className="sf-rl-panel">
              <p className="sf-rl-rule">{rich(stage.rule)}</p>
              <ul className="sf-rl-branches">
                {stage.branches.map((branch) => (
                  <li key={branch.id} data-taken={branch.id === taken ? "" : undefined}>
                    <span className="sf-rl-condition">{rich(branch.label ?? "Always")}</span>
                    <span className="sf-rl-target">{branchTarget(stage, branch)}</span>
                  </li>
                ))}
              </ul>
              <a className="sf-rl-jump" href={`#${stage.anchor}`}>
                Read this stage
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M8 3v9.5M3.5 8.5 8 13l4.5-4.5" />
                </svg>
              </a>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

export default function RequestLifecycle() {
  const root = useRef<HTMLElement>(null);
  const inView = useInView(root, { amount: 0.2 });
  const reduced = Boolean(useReducedMotion());
  const hydrated = useHydrated();
  const [selection, setSelection] = useState({ id: DEFAULT_SCENARIO, run: 0 });
  const [open, setOpen] = useState<string | null>(null);

  const run = RUNS.get(selection.id) ?? RUNS.get(DEFAULT_SCENARIO);
  if (!run) return null;
  const { scenario, trace } = run;
  const signal: Signal = {
    key: `${selection.id}:${selection.run}`,
    draw: selection.run > 0 && !reduced,
    pulse: hydrated && inView && !reduced,
    slots: run.slots,
    total: run.total,
  };
  const endSlot = run.slots.get(`${RESPONSE.id}:node`);

  // Choosing the selected example again replays it.
  const select = (id: string) => setSelection((current) => ({ id, run: current.run + 1 }));
  const onPillKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = SCENARIOS.length - 1;
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? (index === last ? 0 : index + 1)
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? (index === 0 ? last : index - 1)
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : -1;
    if (next < 0) return;
    event.preventDefault();
    select(SCENARIOS[next].id);
    event.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus();
  };

  return (
    <LazyMotion features={domAnimation} strict>
      <figure ref={root} className="sf-rl not-prose" aria-label="Request lifecycle, stage by stage">
        <div className="sf-rl-head">
          <div className="sf-rl-pills" role="radiogroup" aria-label="Example request">
            {SCENARIOS.map((option, index) => {
              const checked = option.id === selection.id;
              return (
                <Fragment key={option.id}>
                  {index === ROW_BREAK ? <span className="sf-rl-pill-break" aria-hidden="true" /> : null}
                  <button
                    type="button"
                    role="radio"
                    className="sf-rl-pill"
                    aria-checked={checked}
                    tabIndex={checked ? 0 : -1}
                    onClick={() => select(option.id)}
                    onKeyDown={(event) => onPillKey(event, index)}
                  >
                    {option.label}
                  </button>
                </Fragment>
              );
            })}
          </div>
          <div className="sf-rl-summaries">
            {SCENARIOS.map((option) => {
              const current = option.id === selection.id;
              return (
                <div
                  key={option.id}
                  className="sf-rl-summary"
                  data-current={current ? "" : undefined}
                  aria-hidden={current ? undefined : true}
                >
                  <p className="sf-rl-result">
                    <code className="sf-rl-request">{option.request}</code>
                    <svg className="sf-rl-arrow" viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M2.5 8h10.5M9 4l4 4-4 4" />
                    </svg>
                    <Status scenario={option} />
                    <span className="sf-rl-outcome">{option.outcome.label}</span>
                  </p>
                  <p className="sf-rl-note">{rich(option.note)}</p>
                </div>
              );
            })}
          </div>
          <p className="sf-rl-announce" role="status">
            {selection.run > 0 ? `${scenario.request}: ${scenario.outcome.status}, ${scenario.outcome.label}` : ""}
          </p>
        </div>

        <ol className="sf-rl-rail">
          {STAGES.map((stage, index) => (
            <StageRow
              key={stage.id}
              stage={stage}
              index={index}
              scenario={scenario}
              trace={trace}
              signal={signal}
              open={open === stage.id}
              reduced={reduced}
              onToggle={() => setOpen((current) => (current === stage.id ? null : stage.id))}
            />
          ))}
          <li
            className="sf-rl-row sf-rl-row-end"
            data-state={endSlot ? "lit" : "skipped"}
            style={{ "--rl-at": `${signal.draw && endSlot ? endSlot.at : 0}s` } as CSSProperties}
          >
            <span className="sf-rl-tracks" aria-hidden="true">
              <Bar piece="in" slot={run.slots.get(`${RESPONSE.id}:in`)} signal={signal} />
              <Dot slot={endSlot} signal={signal} decisive={false} />
            </span>
            <div className="sf-rl-stage">
              <span className="sf-rl-name">
                <span className="sf-rl-title">{RESPONSE.title}</span>
              </span>
              {endSlot ? <Status scenario={scenario} slot={endSlot} signal={signal} /> : null}
            </div>
          </li>
        </ol>
      </figure>
    </LazyMotion>
  );
}
