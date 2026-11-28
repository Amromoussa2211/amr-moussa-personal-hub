"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { course, learn, steps, type NodeId } from "./steps";
import "./lesson.css";

// isometric helpers: grid (gx, gy) -> screen
const TILE = 74;
const iso = (gx: number, gy: number) => ({ x: 400 + (gx - gy) * TILE, y: 150 + (gx + gy) * (TILE / 2) });

const nodes: Record<NodeId, { gx: number; gy: number; label: string; icon: string; hue: string }> = {
  you: { gx: 0, gy: 2.6, label: "you", icon: "💻", hue: "#4d9a55" },
  dns: { gx: 1.2, gy: 0, label: "name service", icon: "📖", hue: "#7a5fc7" },
  edge: { gx: 2.4, gy: 1.8, label: "edge + balancer", icon: "🛰️", hue: "#3b82c4" },
  app: { gx: 4.6, gy: 2.8, label: "app server", icon: "⚙️", hue: "#d9824f" },
  db: { gx: 4.4, gy: 0.2, label: "database", icon: "🗄️", hue: "#2a9d8f" },
};

function Platform({ id, active, slow }: { id: NodeId; active: boolean; slow: boolean }) {
  const n = nodes[id];
  const c = iso(n.gx, n.gy);
  const w = TILE * 0.95;
  const h = w / 2;
  const depth = 16;
  const top = `${c.x},${c.y - h} ${c.x + w},${c.y} ${c.x},${c.y + h} ${c.x - w},${c.y}`;
  const left = `${c.x - w},${c.y} ${c.x},${c.y + h} ${c.x},${c.y + h + depth} ${c.x - w},${c.y + depth}`;
  const right = `${c.x + w},${c.y} ${c.x},${c.y + h} ${c.x},${c.y + h + depth} ${c.x + w},${c.y + depth}`;
  const warn = slow && id === "db";
  return (
    <g className={`ls-node ${active ? "is-active" : ""} ${warn ? "is-slow" : ""}`}>
      <polygon points={left} className="ls-side-l" />
      <polygon points={right} className="ls-side-r" />
      <polygon points={top} className="ls-top" style={{ ["--hue" as string]: n.hue }} />
      <g transform={`translate(${c.x} ${c.y})`}><g className="ls-block">
        <polygon points="0,-34 30,-19 0,-4 -30,-19" className="ls-box-top" />
        <polygon points="-30,-19 0,-4 0,20 -30,5" className="ls-box-l" />
        <polygon points="30,-19 0,-4 0,20 30,5" className="ls-box-r" />
        <text y="8" textAnchor="middle" fontSize="20" className="ls-emoji">{n.icon}</text>
      </g></g>
      <g transform={`translate(${c.x} ${c.y + h + depth + 18})`}>
        <rect x={-(n.label.length * 4.6 + 14)} y={-12} width={n.label.length * 9.2 + 28} height={24} rx={12} className="ls-chip" />
        <text textAnchor="middle" y={4} className="ls-chip-text">{n.label}</text>
      </g>
    </g>
  );
}

export function LessonApp() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [openGroup, setOpenGroup] = useState(0);
  const [done, setDone] = useState<Set<number>>(new Set());
  const step = steps[i];
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!playing) return;
    timer.current = setInterval(() => {
      setI((v) => {
        if (v >= steps.length - 1) {
          setPlaying(false);
          return v;
        }
        return v + 1;
      });
    }, 2800);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing]);

  useEffect(() => {
    const m = /^#step-(\d+)$/.exec(window.location.hash);
    if (m) setI(Math.min(Math.max(Number(m[1]) - 1, 0), steps.length - 1));
  }, []);

  useEffect(() => {
    setDone((d) => (d.has(i) ? d : new Set(d).add(i)));
  }, [i]);

  const stats = useMemo(() => {
    const t = { dns: 0, connect: 0, server: 0, download: 0 };
    for (let k = 0; k <= i; k++) {
      const a = steps[k].add;
      t.dns += a.dns;
      t.connect += a.connect;
      t.server += a.server;
      t.download += a.download;
    }
    return t;
  }, [i]);
  const total = stats.dns + stats.connect + stats.server + stats.download;
  const fmt = (v: number) => (i === 0 ? "-" : `${v} ms`);

  const from = step.packet ? iso(nodes[step.packet.from].gx, nodes[step.packet.from].gy) : null;
  const to = step.packet ? iso(nodes[step.packet.to].gx, nodes[step.packet.to].gy) : null;
  const pathD = from && to ? `M${from.x} ${from.y - 6} L${to.x} ${to.y - 6}` : "";

  // draw links between platforms
  const links: [NodeId, NodeId][] = [["you", "dns"], ["you", "edge"], ["edge", "app"], ["app", "db"]];

  const reset = () => {
    setI(0);
    setPlaying(false);
    setDone(new Set([0]));
  };

  return (
    <div className="lesson-app">
      <aside className="ls-side">
        <div className="ls-side-head"><strong>Course</strong><span>{course.reduce((n, c) => n + c.lessons.length, 0)} lessons</span></div>
        {course.map((g, gi) => (
          <div key={g.name}>
            <button className="ls-group" onClick={() => setOpenGroup(openGroup === gi ? -1 : gi)} aria-expanded={openGroup === gi}>
              <span className="ls-caret">{openGroup === gi ? "▾" : "▸"}</span>
              <span className="ls-dot" style={{ background: g.color }} />
              <span className="ls-gname">{g.name}</span>
              <span className="ls-count">{gi === 0 ? `${Math.min(done.size === steps.length ? 1 : 0, 1)}/${g.lessons.length}` : `0/${g.lessons.length}`}</span>
            </button>
            {openGroup === gi && (
              <ul className="ls-lessons">
                {g.lessons.map((l, li) => (
                  <li key={l} className={gi === 0 && li === 0 ? "is-current" : ""}>{l}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
        <div className="ls-progress"><span>Progress</span><b>{done.size} / {steps.length} steps</b></div>
      </aside>

      <section className="ls-main">
        <header className="ls-title">
          <div>
            <div className="ls-crumb">01. Foundations / Lesson 1 of 3</div>
            <h1>How a Request Travels</h1>
            <p>Follow a single page load, hop by hop, and see which part of the wait is yours to fix.</p>
          </div>
          <div className="ls-badges">
            <span className="ls-badge b1">10 min</span>
            <span className="ls-badge b2">Beginner</span>
            <span className="ls-badge b3">{steps.length} steps</span>
          </div>
        </header>

        <div className="ls-stage">
          <div className="ls-stats">
            {([["Name lookup", stats.dns], ["Connect", stats.connect], ["Server work", stats.server], ["Download", stats.download]] as const).map(([k, v]) => (
              <div key={k} className="ls-stat"><small>{k}</small><b>{fmt(v)}</b></div>
            ))}
            <div className="ls-stat is-total"><small>Total</small><b>{fmt(total)}</b></div>
            <div className="ls-controls">
              <button onClick={reset}>↺ Replay</button>
              <button onClick={() => setPlaying((p) => !p)}>{playing ? "❚❚ Pause" : "▶ Play"}</button>
            </div>
          </div>

          <svg viewBox="0 0 800 520" className={`ls-scene ${step.far ? "is-far" : ""}`} role="img" aria-label="Isometric diagram of a request moving between browser, edge, app server and database">
            <defs>
              <pattern id="lsgrid" width="48" height="28" patternUnits="userSpaceOnUse" patternTransform="skewX(-60)">
                <path d="M0 0H48M0 0V28" className="ls-gridline" />
              </pattern>
            </defs>
            <rect width="800" height="520" fill="url(#lsgrid)" opacity="0.5" />
            {links.map(([a, b]) => {
              const p = iso(nodes[a].gx, nodes[a].gy);
              const q = iso(nodes[b].gx, nodes[b].gy);
              const on = step.active.includes(a) && step.active.includes(b);
              return <line key={a + b} x1={p.x} y1={p.y} x2={q.x} y2={q.y} className={`ls-link ${on ? "on" : ""}`} />;
            })}
            {(Object.keys(nodes) as NodeId[]).sort((a, b) => nodes[a].gx + nodes[a].gy - (nodes[b].gx + nodes[b].gy)).map((id) => (
              <Platform key={id} id={id} active={step.active.includes(id)} slow={!!step.slowDb} />
            ))}
            {step.packet && from && to && (
              <g key={`${i}-p`} className={`ls-packet ${step.packet.kind}`}>
                <path d={pathD} className="ls-trail" />
                <circle r="9" className="ls-pkt">
                  <animateMotion dur="1.6s" repeatCount="indefinite" path={pathD} />
                </circle>
                {step.packet.kind === "handshake" && (
                  <circle r="9" className="ls-pkt back">
                    <animateMotion dur="1.6s" begin="0.8s" repeatCount="indefinite" path={`M${to.x} ${to.y - 6} L${from.x} ${from.y - 6}`} />
                  </circle>
                )}
              </g>
            )}
            {step.slowDb && <text x={iso(nodes.db.gx, nodes.db.gy).x} y={iso(nodes.db.gx, nodes.db.gy).y - 62} textAnchor="middle" className="ls-warn">scanning every row…</text>}
            {step.far && <text x="400" y="40" textAnchor="middle" className="ls-warn">~10x longer per round trip</text>}
          </svg>

          <div className="ls-legend"><span><i className="d1" />request</span><span><i className="d2" />response</span><span><i className="d3" />handshake</span></div>
        </div>

        <nav className="ls-stepper" aria-label="Lesson steps">
          <div className="ls-stepper-head"><b>IN THIS LESSON</b><span>Step {i + 1} of {steps.length}</span></div>
          <ol>
            {steps.map((s, k) => (
              <li key={s.id}>
                <button onClick={() => { setI(k); setPlaying(false); }} className={k === i ? "cur" : k < i ? "past" : ""} aria-current={k === i ? "step" : undefined}>
                  <span className="n">{k + 1}</span>
                  <span className="t">{s.short}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </section>

      <aside className="ls-right">
        <div className="ls-card ls-explain">
          <div className="ls-explain-head"><span>STEP {i + 1} / {steps.length}</span><em className={`tag ${step.tag.toLowerCase()}`}>{step.tag}</em></div>
          <h2 key={step.id}>{step.title}</h2>
          <div key={step.id + "b"} className="ls-body">
            {step.body.map((p) => <p key={p}>{p}</p>)}
            <div className="ls-idea"><b>Key idea</b><p>{step.idea}</p></div>
          </div>
          <div className="ls-nav">
            <button className="ghost" disabled={i === 0} onClick={() => { setI(i - 1); setPlaying(false); }}>← Back</button>
            <button className="primary" disabled={i === steps.length - 1} onClick={() => { setI(i + 1); setPlaying(false); }}>
              {i === steps.length - 1 ? "Lesson complete" : `Next: ${steps[i + 1].short} →`}
            </button>
          </div>
        </div>
        <div className="ls-card ls-learn">
          <b>YOU WILL LEARN</b>
          <ul>
            {learn.map((l, k) => (
              <li key={l} className={done.size > (k + 1) * 2 ? "ok" : ""}><span>{done.size > (k + 1) * 2 ? "✓" : ""}</span>{l}</li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
