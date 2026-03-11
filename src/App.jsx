import { useState, useEffect, useRef, useCallback, createContext, useContext } from "react";

// ─────────────────────────────────────────────────────────────
//  THEME  — old warm cream + red accent ONLY in dark mode
// ─────────────────────────────────────────────────────────────
const RED = `rgb(162,28,28)`;
const Rf  = (a) => `rgba(162,28,28,${a})`;

const LIGHT = {
  bg: "#f5f2ee", bgCard: "#eae5de", bgNav: "rgba(245,242,238,0.96)",
  text: "#1a1714", textMid: "#6b6560", warm: "#b0a89e",
  border: "#ddd6cc", borderDark: "#c4bbb0",
  selBg: "#1a1714", selColor: "#f5f2ee",
  accent: "#1a1714", accentFn: (a) => `rgba(26,23,20,${a})`,
  navLogo: "#1a1714", activeLink: "#1a1714",
  tagHoverBg: "#1a1714", tagHoverText: "#f5f2ee",
  dotColor: "#1a1714", scrollBar: "#ddd6cc",
};
const DARK = {
  bg: "#0e0d0b", bgCard: "#161412", bgNav: "rgba(14,13,11,0.97)",
  text: "#f0ebe3", textMid: "#6a6360", warm: "#3c3830",
  border: "#252018", borderDark: "#343028",
  selBg: "#f0ebe3", selColor: "#0e0d0b",
  accent: RED, accentFn: Rf,
  navLogo: RED, activeLink: RED,
  tagHoverBg: RED, tagHoverText: "#fff",
  dotColor: RED, scrollBar: Rf(0.4),
};

const ThemeCtx = createContext({ C: LIGHT, dark: false, toggle: () => {} });
const useTheme  = () => useContext(ThemeCtx);
const SECTIONS  = ["home", "about", "work", "contact"];

// ─────────────────────────────────────────────────────────────
//  BREAKPOINT
// ─────────────────────────────────────────────────────────────
const useBreakpoint = () => {
  const get = () => window.innerWidth < 640 ? "mobile" : window.innerWidth < 1024 ? "tablet" : "desktop";
  const [bp, setBp] = useState(get);
  useEffect(() => {
    const fn = () => setBp(get());
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return bp;
};

// ─────────────────────────────────────────────────────────────
//  THEME TOGGLE
// ─────────────────────────────────────────────────────────────
const ThemeToggle = () => {
  const { C, dark, toggle } = useTheme();
  return (
    <div onClick={toggle} style={{
      width: 40, height: 22, borderRadius: 11,
      background: dark ? Rf(0.3) : C.borderDark,
      position: "relative", cursor: "pointer", flexShrink: 0,
      border: `1px solid ${dark ? Rf(0.5) : C.border}`,
      transition: "background 0.4s",
    }}>
      <div style={{
        position: "absolute", top: 3, left: dark ? 20 : 3,
        width: 14, height: 14, borderRadius: "50%",
        background: dark ? RED : C.text,
        transition: "left 0.3s cubic-bezier(0.4,0,0.2,1), background 0.4s",
      }} />
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
//  GLITCH SCRAMBLE LOGO — DR4FT
// ─────────────────────────────────────────────────────────────
const GLYPHS = "!@#$%^&*<>?/|\\~`{}[];:01".split("");
const WORD   = "DR4FT";

const ScrambleLogo = ({ onClick }) => {
  const { C, dark } = useTheme();
  const [letters, setLetters] = useState(WORD.split(""));
  const intervalRef = useRef(null);
  const frameRef    = useRef(0);
  const TOTAL_FRAMES = 18; // ~50ms × 18 = 900ms scramble

  const scramble = () => {
    if (intervalRef.current) return;
    frameRef.current = 0;
    intervalRef.current = setInterval(() => {
      frameRef.current++;
      if (frameRef.current >= TOTAL_FRAMES) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
        setLetters(WORD.split(""));
        return;
      }
      // Progressively lock letters from left as frames advance
      const lockAt = Math.floor((frameRef.current / TOTAL_FRAMES) * WORD.length);
      setLetters(WORD.split("").map((ch, i) =>
        i < lockAt ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
      ));
    }, 50);
  };

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  return (
    <div
      onClick={onClick}
      onMouseEnter={scramble}
      data-hover
      style={{
        fontFamily: "'DM Mono', monospace",
        fontSize: 17,
        fontWeight: 700,
        letterSpacing: 4,
        color: dark ? RED : C.text,
        cursor: "pointer",
        textTransform: "uppercase",
        display: "flex",
        gap: 1,
        userSelect: "none",
        transition: "color 0.3s",
      }}
    >
      {letters.map((ch, i) => (
        <span key={i} style={{ display: "inline-block", minWidth: "0.65em", textAlign: "center" }}>
          {ch}
        </span>
      ))}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
//  CURSOR
// ─────────────────────────────────────────────────────────────
const ElegantCursor = () => {
  const { C, dark } = useTheme();
  const bp  = useBreakpoint();
  const mouse = useRef({ x: -300, y: -300 });
  const lag   = useRef({ x: -300, y: -300 });
  const dotEl = useRef();
  const ringEl = useRef();
  const raf   = useRef();
  const rs    = useRef(32);

  useEffect(() => {
    if (bp !== "desktop") return;
    const onMove = (e) => { mouse.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener("mousemove", onMove);

    const ringColor = dark ? RED : C.text;
    const grow = () => {
      rs.current = 52;
      if (ringEl.current) { ringEl.current.style.width = "52px"; ringEl.current.style.height = "52px"; ringEl.current.style.opacity = "0.2"; ringEl.current.style.borderColor = ringColor; }
      if (dotEl.current)  dotEl.current.style.opacity = "0";
    };
    const shrink = () => {
      rs.current = 32;
      if (ringEl.current) { ringEl.current.style.width = "32px"; ringEl.current.style.height = "32px"; ringEl.current.style.opacity = "0.45"; ringEl.current.style.borderColor = ringColor; }
      if (dotEl.current)  dotEl.current.style.opacity = "1";
    };
    const targets = document.querySelectorAll("a,button,[data-hover]");
    targets.forEach(el => { el.addEventListener("mouseenter", grow); el.addEventListener("mouseleave", shrink); });

    const tick = () => {
      lag.current.x += (mouse.current.x - lag.current.x) * 0.1;
      lag.current.y += (mouse.current.y - lag.current.y) * 0.1;
      if (dotEl.current)  dotEl.current.style.transform  = `translate(${mouse.current.x - 4}px,${mouse.current.y - 4}px)`;
      if (ringEl.current) ringEl.current.style.transform = `translate(${lag.current.x - rs.current / 2}px,${lag.current.y - rs.current / 2}px)`;
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf.current);
      targets.forEach(el => { el.removeEventListener("mouseenter", grow); el.removeEventListener("mouseleave", shrink); });
    };
  }, [bp, dark, C.text]);

  if (bp !== "desktop") return null;
  const col = dark ? RED : C.text;
  return (
    <>
      <div ref={dotEl} style={{ position: "fixed", top: 0, left: 0, width: 8, height: 8, borderRadius: "50%", background: col, pointerEvents: "none", zIndex: 99999, willChange: "transform", transition: "opacity 0.2s,background 0.3s" }} />
      <div ref={ringEl} style={{ position: "fixed", top: 0, left: 0, width: 32, height: 32, borderRadius: "50%", border: `1.5px solid ${col}`, opacity: 0.45, pointerEvents: "none", zIndex: 99998, willChange: "transform", transition: "width 0.22s,height 0.22s,opacity 0.22s,border-color 0.22s" }} />
    </>
  );
};

// ─────────────────────────────────────────────────────────────
//  SHARED UI
// ─────────────────────────────────────────────────────────────
const HR = ({ style = {} }) => {
  const { C } = useTheme();
  return <div style={{ height: 1, background: C.border, width: "100%", transition: "background 0.4s", ...style }} />;
};

const AccentDot = ({ size = 4, style = {} }) => {
  const { C, dark } = useTheme();
  return <span style={{ display: "inline-block", width: size, height: size, borderRadius: "50%", background: dark ? RED : C.textMid, opacity: 0.55, flexShrink: 0, ...style }} />;
};

const Tag = ({ children }) => {
  const { C, dark } = useTheme();
  const [h, setH] = useState(false);
  return (
    <span onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: 1.5, color: h ? C.tagHoverText : C.textMid, background: h ? C.tagHoverBg : "transparent", border: `1px solid ${h ? C.tagHoverBg : C.border}`, padding: "4px 9px", textTransform: "uppercase", borderRadius: 4, transition: "all 0.2s", display: "inline-block", lineHeight: 1.6, whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
};

const MusicTag = ({ children }) => {
  const { dark } = useTheme();
  const [h, setH] = useState(false);
  return (
    <span onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: 1.5, color: h ? "#fff" : dark ? RED : "#6b6560", background: h ? (dark ? RED : "#1a1714") : dark ? Rf(0.1) : "rgba(26,23,20,0.07)", border: `1px solid ${h ? (dark ? RED : "#1a1714") : dark ? Rf(0.35) : "rgba(26,23,20,0.2)"}`, padding: "4px 9px", textTransform: "uppercase", borderRadius: 4, transition: "all 0.2s", display: "inline-block", lineHeight: 1.6, whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
};

const MicroLabel = ({ children, mb = 10 }) => {
  const { C } = useTheme();
  return (
    <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: 4, color: C.textMid, textTransform: "uppercase", marginBottom: mb, transition: "color 0.4s", display: "flex", alignItems: "center", gap: 8 }}>
      <AccentDot size={3} />{children}
    </div>
  );
};

const SecHeading = ({ children }) => {
  const { C } = useTheme();
  const bp = useBreakpoint();
  const fs = bp === "mobile" ? 32 : bp === "tablet" ? 44 : 56;
  return <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: fs, fontWeight: 400, letterSpacing: -1, lineHeight: 1.06, color: C.text, marginBottom: 32, transition: "color 0.4s" }}>{children}</h2>;
};

const Card = ({ children, style = {} }) => {
  const { C, dark } = useTheme();
  const [h, setH] = useState(false);
  return (
    <div onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ background: C.bgCard, border: `1px solid ${h ? (dark ? Rf(0.5) : C.borderDark) : C.border}`, borderRadius: 10, padding: "18px 20px", transition: "all 0.28s", transform: h ? "translateY(-2px)" : "none", boxShadow: h ? `0 8px 24px rgba(0,0,0,${dark ? 0.25 : 0.07})` : "none", ...style }}>
      {children}
    </div>
  );
};

const FadeIn = ({ children, delay = 0, style = {} }) => {
  const ref = useRef();
  const [v, setV] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold: 0.04 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ opacity: v ? 1 : 0, transform: v ? "none" : "translateY(18px)", transition: `opacity 0.62s ease ${delay}ms,transform 0.62s ease ${delay}ms`, ...style }}>
      {children}
    </div>
  );
};

const Counter = ({ to, suffix = "" }) => {
  const [val, setVal] = useState(0);
  const ref = useRef();
  const [go, setGo] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setGo(true); }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    if (!go) return;
    let v = 0;
    const id = setInterval(() => {
      v += Math.max(1, Math.ceil(to / 36));
      if (v >= to) { setVal(to); clearInterval(id); } else setVal(v);
    }, 26);
    return () => clearInterval(id);
  }, [go, to]);
  return <span ref={ref}>{val}{suffix}</span>;
};

const Marquee = ({ items }) => {
  const { C, dark } = useTheme();
  const arr = [...items, ...items];
  return (
    <div style={{ overflow: "hidden", padding: "14px 0", borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
      <div style={{ display: "flex", gap: 40, animation: "marquee 26s linear infinite", width: "max-content" }}>
        {arr.map((item, i) => (
          <span key={i} style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: 3, color: C.textMid, textTransform: "uppercase", whiteSpace: "nowrap" }}>
            {item}<span style={{ color: dark ? Rf(0.5) : C.border, margin: "0 8px" }}>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
//  DECORATIVE ELEMENTS
// ─────────────────────────────────────────────────────────────
const Deco = ({ type = "dot", top, left, right, bottom, size = 6, delay = 0, vertical = false }) => {
  const { C, dark } = useTheme();
  const col = dark ? Rf(0.3) : `rgba(26,23,20,0.12)`;
  const colB = dark ? Rf(0.18) : `rgba(26,23,20,0.08)`;
  const pos = { position: "absolute", pointerEvents: "none", animation: `floatY ${3.5 + delay * 0.3}s ease-in-out ${delay}s infinite`, zIndex: 0 };
  const loc = { top, left, right, bottom };

  if (type === "dot")  return <div style={{ ...pos, ...loc, width: size, height: size, borderRadius: "50%", background: col }} />;
  if (type === "ring") return <div style={{ ...pos, ...loc, width: size, height: size, borderRadius: "50%", border: `1px solid ${colB}` }} />;
  if (type === "plus") return (
    <div style={{ ...pos, ...loc, width: size, height: size }}>
      <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 1, background: col, transform: "translateY(-50%)" }} />
      <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 1, background: col, transform: "translateX(-50%)" }} />
    </div>
  );
  if (type === "line") return <div style={{ ...pos, ...loc, width: vertical ? 1 : size, height: vertical ? size : 1, background: colB }} />;
  if (type === "triangle") return (
    <div style={{ ...pos, ...loc, width: 0, height: 0, borderLeft: `${size / 2}px solid transparent`, borderRight: `${size / 2}px solid transparent`, borderBottom: `${size * 0.86}px solid ${colB}`, background: "none", borderRadius: 0 }} />
  );
  return null;
};

// ─────────────────────────────────────────────────────────────
//  SPHERE  — Fibonacci-lattice particle globe, centered & big
// ─────────────────────────────────────────────────────────────
const Sphere = ({ size }) => {
  const { dark } = useTheme();
  const cvs   = useRef();
  const raf   = useRef();
  const rotY  = useRef(0);
  const rotX  = useRef(0);
  const autoA = useRef(0);
  const bobA  = useRef(0);
  const mouse = useRef({ x: null, y: null, over: false });
  const pts   = useRef([]);
  const N     = 300;
  const R     = size * 0.42;
  const DPR   = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 2);

  useEffect(() => {
    const arr = [], g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const t = g * i;
      arr.push({ x: Math.cos(t) * r, y, z: Math.sin(t) * r });
    }
    pts.current = arr;
  }, []);

  useEffect(() => {
    const canvas = cvs.current;
    if (!canvas) return;
    canvas.width  = size * DPR;
    canvas.height = size * DPR;
    canvas.style.width  = size + "px";
    canvas.style.height = size + "px";
    const ctx = canvas.getContext("2d");
    ctx.scale(DPR, DPR);
    const cx = size / 2, cy = size / 2;

    // Warm muted dot colour — light: soft stone, dark: warm cream
    const [dr, dg, db] = dark ? [195, 178, 158] : [140, 128, 114];
    const lc = (a) => `rgba(${dr},${dg},${db},${a})`;

    const onEnter = () => { mouse.current.over = true; };
    const onLeave = () => { mouse.current.over = false; mouse.current.x = null; };
    const onMove  = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.current.x = e.clientX - r.left;
      mouse.current.y = e.clientY - r.top;
    };
    canvas.addEventListener("mouseenter", onEnter);
    canvas.addEventListener("mouseleave", onLeave);
    canvas.addEventListener("mousemove",  onMove);

    const draw = () => {
      bobA.current  += 0.006;
      autoA.current += 0.0028;
      const bob = Math.sin(bobA.current) * 7;

      let tY, tX;
      if (mouse.current.over && mouse.current.x !== null) {
        tY = ((mouse.current.x - cx) / cx) * 1.1;
        tX = -((mouse.current.y - cy) / cy) * 0.8;
      } else {
        tY = autoA.current;
        tX = Math.sin(bobA.current * 0.38) * 0.18;
      }
      rotY.current += (tY - rotY.current) * 0.052;
      rotX.current += (tX - rotX.current) * 0.052;

      const cY = Math.cos(rotY.current), sY = Math.sin(rotY.current);
      const cX = Math.cos(rotX.current), sX = Math.sin(rotX.current);

      ctx.clearRect(0, 0, size, size);

      // Ambient glow
      const g0 = ctx.createRadialGradient(cx, cy + bob, 0, cx, cy + bob, R * 1.2);
      g0.addColorStop(0, dark ? "rgba(195,175,150,0.10)" : "rgba(155,140,122,0.07)");
      g0.addColorStop(1, "transparent");
      ctx.fillStyle = g0;
      ctx.beginPath(); ctx.arc(cx, cy + bob, R * 1.2, 0, Math.PI * 2); ctx.fill();

      // Project
      const proj = pts.current.map(p => {
        const x1 = p.x * cY - p.z * sY;
        const z1 = p.x * sY + p.z * cY;
        const y2 = p.y * cX - z1 * sX;
        const z2 = p.y * sX + z1 * cX;
        const pr = (z2 + 2.1) / 3.1;
        return { sx: cx + x1 * R * pr, sy: cy + bob + y2 * R * pr, z: z2, pr };
      });

      // Connecting lines — front hemisphere
      const front = proj.filter(p => p.z > 0).sort((a, b) => b.z - a.z).slice(0, 100);
      const ld = R * 0.27;
      for (let i = 0; i < front.length; i++) {
        for (let j = i + 1; j < front.length; j++) {
          const dx = front[i].sx - front[j].sx, dy = front[i].sy - front[j].sy;
          const d  = Math.sqrt(dx * dx + dy * dy);
          if (d < ld) {
            ctx.strokeStyle = lc((1 - d / ld) * 0.09 * front[i].pr);
            ctx.lineWidth = 0.45;
            ctx.beginPath();
            ctx.moveTo(front[i].sx, front[i].sy);
            ctx.lineTo(front[j].sx, front[j].sy);
            ctx.stroke();
          }
        }
      }

      // Dots back → front
      proj.sort((a, b) => a.z - b.z).forEach(p => {
        const f     = p.z > 0;
        const alpha = f ? 0.08 + p.pr * 0.44 : 0.015 + p.pr * 0.04;
        const rad   = f ? 0.7  + p.pr * 1.6  : 0.28  + p.pr * 0.36;
        if (f && p.z > 0.5) {
          const hl = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, rad * 3);
          hl.addColorStop(0, lc(alpha * 0.28)); hl.addColorStop(1, "transparent");
          ctx.fillStyle = hl;
          ctx.beginPath(); ctx.arc(p.sx, p.sy, rad * 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = lc(alpha);
        ctx.beginPath(); ctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2); ctx.fill();
      });

      // Ghost boundary ring
      ctx.beginPath(); ctx.arc(cx, cy + bob, R, 0, Math.PI * 2);
      ctx.strokeStyle = lc(0.05); ctx.lineWidth = 0.7; ctx.stroke();

      // Dark mode: subtle red inner glow at sphere core
      if (dark) {
        const rg = ctx.createRadialGradient(cx, cy + bob, 0, cx, cy + bob, R * 0.55);
        rg.addColorStop(0, "rgba(162,28,28,0.07)");
        rg.addColorStop(1, "transparent");
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(cx, cy + bob, R * 0.55, 0, Math.PI * 2); ctx.fill();
      }

      raf.current = requestAnimationFrame(draw);
    };

    raf.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf.current);
      canvas.removeEventListener("mouseenter", onEnter);
      canvas.removeEventListener("mouseleave", onLeave);
      canvas.removeEventListener("mousemove",  onMove);
    };
  }, [dark, size, R, DPR]);

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center",
      filter: dark ? "drop-shadow(0 0 40px rgba(162,28,28,0.12))" : "none" }}>
      <canvas ref={cvs} style={{ display: "block", cursor: "crosshair" }} />
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
//  NAV
// ─────────────────────────────────────────────────────────────
const Nav = ({ active, scrollTo }) => {
  const { C, dark } = useTheme();
  const bp = useBreakpoint();
  const [open, setOpen]       = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const activeColor = dark ? RED : C.text;

  const link = (s) => (
    <div key={s} data-hover onClick={() => { scrollTo(s); setOpen(false); }}
      style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 3, color: active === s ? activeColor : C.textMid, cursor: "pointer", textTransform: "uppercase", borderBottom: active === s ? `1px solid ${activeColor}` : "1px solid transparent", paddingBottom: 2, transition: "color 0.18s" }}
      onMouseEnter={e => e.currentTarget.style.color = activeColor}
      onMouseLeave={e => e.currentTarget.style.color = active === s ? activeColor : C.textMid}>
      {s}
    </div>
  );

  const px = bp === "mobile" ? "0 20px" : bp === "tablet" ? "0 32px" : "0 56px";
  return (
    <>
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 300, height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", padding: px, background: C.bgNav, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderBottom: `1px solid ${scrolled ? C.border : "transparent"}`, transition: "border-color 0.3s,background 0.4s" }}>
        <ScrambleLogo onClick={() => scrollTo("home")} />
        {bp !== "mobile" && (
          <div style={{ display: "flex", gap: bp === "tablet" ? 22 : 32, alignItems: "center" }}>
            {SECTIONS.map(link)}<ThemeToggle />
          </div>
        )}
        {bp === "mobile" && (
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <ThemeToggle />
            <button onClick={() => setOpen(o => !o)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", gap: 5, padding: 4 }}>
              {[open ? "rotate(45deg) translate(4.5px,4.5px)" : "none", open ? "scaleX(0)" : "none", open ? "rotate(-45deg) translate(4px,-4px)" : "none"].map((tr, i) => (
                <span key={i} style={{ display: "block", width: 20, height: 1.5, background: C.text, transition: "all 0.26s", transform: tr, opacity: i === 1 && open ? 0 : 1 }} />
              ))}
            </button>
          </div>
        )}
      </nav>
      {bp === "mobile" && open && (
        <div style={{ position: "fixed", top: 60, left: 0, right: 0, zIndex: 299, background: C.bgNav, backdropFilter: "blur(20px)", borderBottom: `1px solid ${C.border}` }}>
          {SECTIONS.map(s => (
            <div key={s} onClick={() => { scrollTo(s); setOpen(false); }}
              style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: 3, color: active === s ? activeColor : C.textMid, padding: "16px 22px", textTransform: "uppercase", borderBottom: `1px solid ${C.border}`, cursor: "pointer" }}>
              {s}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

// ─────────────────────────────────────────────────────────────
//  DRUM MACHINE — techy pads, real audio, ZXCV keys, ripple FX
// ─────────────────────────────────────────────────────────────
const DRUMS = [
  { label: "KICK",   icon: "◉", key: "z", color: [162, 28,  28]  },
  { label: "SNARE",  icon: "◈", key: "x", color: [180, 130, 40]  },
  { label: "HI-HAT", icon: "◇", key: "c", color: [40,  140, 160] },
  { label: "CLAP",   icon: "◎", key: "v", color: [120, 60,  180] },
];

const DrumMachine = ({ width = 200 }) => {
  const { dark } = useTheme();
  const ctxRef    = useRef(null);
  const [active,   setActive]  = useState({});
  const [ripples,  setRipples] = useState({});  // label → ripple key counter
  const [hitCount, setHitCount] = useState({});

  const getCtx = useCallback(async () => {
    if (!ctxRef.current)
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    if (ctxRef.current.state === "suspended") await ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const flash = useCallback((label) => {
    // active flash
    setActive(a => ({ ...a, [label]: true }));
    setTimeout(() => setActive(a => ({ ...a, [label]: false })), 160);
    // ripple — increment key to re-trigger animation
    setRipples(r => ({ ...r, [label]: (r[label] || 0) + 1 }));
    // hit counter
    setHitCount(h => ({ ...h, [label]: (h[label] || 0) + 1 }));
  }, []);

  const playDrum = useCallback(async (type) => {
    const ctx = await getCtx();
    const now = ctx.currentTime;

    if (type === "KICK") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(0.001, now + 0.4);
      gain.gain.setValueAtTime(1.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.42);
    }
    if (type === "SNARE") {
      const osc = ctx.createOscillator();
      const og  = ctx.createGain();
      osc.type = "triangle"; osc.frequency.value = 180;
      og.gain.setValueAtTime(0.5, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(og); og.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.12);
      const len = Math.floor(ctx.sampleRate * 0.18);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d   = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = "bandpass"; flt.frequency.value = 2200; flt.Q.value = 0.8;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.8, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      src.connect(flt); flt.connect(ng); ng.connect(ctx.destination);
      src.start(now);
    }
    if (type === "HI-HAT") {
      const len = Math.floor(ctx.sampleRate * 0.07);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d   = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const hp  = ctx.createBiquadFilter();
      hp.type = "highpass"; hp.frequency.value = 8000;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.5, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      src.connect(hp); hp.connect(gain); gain.connect(ctx.destination);
      src.start(now);
    }
    if (type === "CLAP") {
      [0, 0.012, 0.024].forEach(offset => {
        const len = Math.floor(ctx.sampleRate * 0.1);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d   = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource(); src.buffer = buf;
        const bp  = ctx.createBiquadFilter();
        bp.type = "bandpass"; bp.frequency.value = 1400; bp.Q.value = 0.6;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.55, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);
        src.connect(bp); bp.connect(gain); gain.connect(ctx.destination);
        src.start(now + offset);
      });
    }
    flash(type);
  }, [getCtx, flash]);

  useEffect(() => {
    const MAP = { z:"KICK", x:"SNARE", c:"HI-HAT", v:"CLAP" };
    const onKey = (e) => { if (e.repeat) return; const d = MAP[e.key.toLowerCase()]; if (d) playDrum(d); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playDrum]);

  const gap  = 6;
  const padW = (width - gap * 3) / 4;
  const padH = Math.max(52, Math.round(padW * 0.85));

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:8, width }}>

      {/* ── top bar: label + hit counters ── */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
        borderBottom: `1px solid ${dark?"rgba(255,255,255,0.07)":"rgba(26,23,20,0.08)"}`,
        paddingBottom: 5 }}>
        <span style={{ fontFamily:"'DM Mono',monospace", fontSize:7, letterSpacing:3,
          color: dark?"rgba(195,175,150,0.35)":"rgba(26,23,20,0.22)", textTransform:"uppercase" }}>
          ◈ drum machine
        </span>
        <div style={{ display:"flex", gap:8 }}>
          {DRUMS.map(({label, key, color:[r,g,b]}) => (
            <span key={label} style={{ fontFamily:"'DM Mono',monospace", fontSize:6,
              letterSpacing:1, color:`rgba(${r},${g},${b},${dark?0.5:0.4})` }}>
              {key.toUpperCase()}:{hitCount[label]||0}
            </span>
          ))}
        </div>
      </div>

      {/* ── pads ── */}
      <div style={{ display:"flex", gap, width:"100%" }}>
        {DRUMS.map(({ label, icon, key, color:[r,g,b] }) => {
          const on  = !!active[label];
          const rk  = ripples[label] || 0;
          const col = `rgba(${r},${g},${b}`;
          return (
            <div key={label}
              onMouseDown={() => playDrum(label)}
              onTouchStart={e => { e.preventDefault(); playDrum(label); }}
              style={{
                flex: 1, height: padH,
                position: "relative", overflow: "hidden",
                background: on
                  ? (dark ? `${col},0.28)` : `${col},0.18)`)
                  : (dark ? `${col},0.08)` : `${col},0.05)`),
                border: `1px solid ${col},${on ? 0.75 : 0.18})`,
                borderRadius: 8,
                cursor: "pointer",
                display: "flex", flexDirection:"column",
                alignItems:"center", justifyContent:"center", gap:4,
                userSelect:"none", WebkitUserSelect:"none",
                transition: "background 0.06s, border-color 0.06s",
                transform: on ? "scale(0.93)" : "scale(1)",
                transitionProperty: "background, border-color, transform",
                transitionDuration: on ? "0.04s" : "0.18s",
                // outer glow
                boxShadow: on
                  ? `0 0 18px ${col},${dark?0.45:0.25}), inset 0 0 20px ${col},${dark?0.12:0.07})`
                  : `inset 0 0 0px transparent`,
              }}>

              {/* scan-line overlay */}
              <div style={{ position:"absolute", inset:0, pointerEvents:"none",
                backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 2px, ${col},${dark?0.04:0.03}) 2px, ${col},${dark?0.04:0.03}) 4px)`,
                borderRadius:8 }} />

              {/* corner brackets — top-left */}
              <div style={{ position:"absolute", top:4, left:4, width:8, height:8,
                borderTop:`1px solid ${col},${on?0.7:0.25})`,
                borderLeft:`1px solid ${col},${on?0.7:0.25})`,
                transition:"border-color 0.1s" }} />
              {/* corner brackets — bottom-right */}
              <div style={{ position:"absolute", bottom:4, right:4, width:8, height:8,
                borderBottom:`1px solid ${col},${on?0.7:0.25})`,
                borderRight:`1px solid ${col},${on?0.7:0.25})`,
                transition:"border-color 0.1s" }} />

              {/* ripple ring — re-triggered by key change */}
              {rk > 0 && (
                <div key={rk} style={{
                  position:"absolute", top:"50%", left:"50%",
                  width: padW * 0.5, height: padW * 0.5,
                  marginTop: -(padW * 0.25), marginLeft: -(padW * 0.25),
                  borderRadius:"50%",
                  border:`2px solid ${col},0.8)`,
                  animation:"drumRipple 0.5s ease-out forwards",
                  pointerEvents:"none",
                }} />
              )}

              {/* icon */}
              <span style={{
                fontSize: Math.max(14, Math.round(padW * 0.22)),
                lineHeight:1,
                color: on ? `rgb(${Math.min(r+100,255)},${Math.min(g+80,255)},${Math.min(b+80,255)})`
                           : `${col},${dark?0.4:0.3})`,
                transition:"color 0.05s",
                filter: on ? `drop-shadow(0 0 6px ${col},0.8))` : "none",
              }}>{icon}</span>

              {/* label */}
              <span style={{
                fontFamily:"'DM Mono',monospace",
                fontSize: Math.max(6, Math.round(padW * 0.095)),
                letterSpacing:1.5, textTransform:"uppercase", lineHeight:1,
                color: on ? `rgb(${Math.min(r+80,255)},${Math.min(g+60,255)},${Math.min(b+60,255)})`
                           : `${col},${dark?0.45:0.3})`,
                transition:"color 0.06s",
              }}>{label}</span>

              {/* key badge */}
              <div style={{
                fontFamily:"'DM Mono',monospace",
                fontSize: Math.max(5, Math.round(padW * 0.08)),
                color: `${col},${on?(dark?0.9:0.7):0.22})`,
                background: `${col},${on?0.15:0.06})`,
                border:`1px solid ${col},${on?0.4:0.12})`,
                borderRadius:3, padding:"1px 4px", lineHeight:1.4,
                transition:"all 0.06s",
              }}>{key.toUpperCase()}</div>

            </div>
          );
        })}
      </div>

      {/* ── bottom hint ── */}
      <div style={{ display:"flex", justifyContent:"center", gap:12, alignItems:"center" }}>
        <div style={{ flex:1, height:1, background: dark?"rgba(255,255,255,0.05)":"rgba(26,23,20,0.06)" }} />
        <span style={{ fontFamily:"'DM Mono',monospace", fontSize:6, letterSpacing:2,
          color: dark?"rgba(195,175,150,0.25)":"rgba(26,23,20,0.2)", textTransform:"uppercase",
          whiteSpace:"nowrap" }}>tap pads · z x c v</span>
        <div style={{ flex:1, height:1, background: dark?"rgba(255,255,255,0.05)":"rgba(26,23,20,0.06)" }} />
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
//  GUITAR BODY SVG — decorative acoustic guitar silhouette
// ─────────────────────────────────────────────────────────────
const GuitarBody = ({ size = 90 }) => {
  const { dark } = useTheme();
  const col  = dark ? Rf(0.22) : "rgba(26,23,20,0.12)";
  const colB = dark ? Rf(0.35) : "rgba(26,23,20,0.22)";
  const h = size * 1.7;
  return (
    <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      <svg width={size} height={h} viewBox="0 0 100 170" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Neck */}
        <rect x="44" y="0" width="12" height="55" rx="4" fill={col} stroke={colB} strokeWidth="1"/>
        {/* Nut */}
        <rect x="42" y="54" width="16" height="3" rx="1.5" fill={colB}/>
        {/* Upper bout */}
        <ellipse cx="50" cy="82" rx="26" ry="22" fill={col} stroke={colB} strokeWidth="1"/>
        {/* Waist */}
        <rect x="36" y="96" width="28" height="12" rx="0" fill={col}/>
        {/* Lower bout */}
        <ellipse cx="50" cy="132" rx="34" ry="30" fill={col} stroke={colB} strokeWidth="1"/>
        {/* Sound hole */}
        <circle cx="50" cy="108" r="10" fill="none" stroke={colB} strokeWidth="1.2"/>
        {/* Bridge */}
        <rect x="40" y="148" width="20" height="5" rx="2" fill={colB}/>
        {/* Strings — 6 thin lines */}
        {[44,46.5,49,51.5,54,56.5].map((x,i) => (
          <line key={i} x1={x} y1="57" x2={x} y2="148" stroke={colB} strokeWidth={i < 2 ? 1.1 : i < 4 ? 0.8 : 0.5} opacity="0.7"/>
        ))}
        {/* Tuning pegs */}
        {[35,35,35,65,65,65].map((x, i) => (
          <circle key={`peg${i}`} cx={x} cy={6 + i % 3 * 12} r="3.5" fill={col} stroke={colB} strokeWidth="1"/>
        ))}
        {/* Frets */}
        {[14,24,34,44].map((y, i) => (
          <rect key={`f${i}`} x="44" y={y} width="12" height="1.5" rx="0.5" fill={colB} opacity="0.6"/>
        ))}
      </svg>
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 7, letterSpacing: 2,
        color: dark ? Rf(0.45) : "rgba(26,23,20,0.28)", textTransform: "uppercase", marginTop: 4 }}>
        ♪ guitar
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
//  AUDIO WAVE — animated waveform bar decoration
// ─────────────────────────────────────────────────────────────
const AudioWave = ({ bars = 28, height = 36, width = 120, accent = false, style = {} }) => {
  const { dark } = useTheme();
  const col = accent
    ? (dark ? Rf(0.55) : "rgba(26,23,20,0.3)")
    : (dark ? "rgba(195,178,155,0.28)" : "rgba(26,23,20,0.14)");
  const barW = (width / bars) * 0.6;
  const gap  = (width / bars) * 0.4;
  // Pre-compute random heights once
  const heights = useRef(
    Array.from({ length: bars }, (_, i) => {
      const x = i / (bars - 1);
      const bell = Math.exp(-((x - 0.5) ** 2) / 0.08);
      return 0.15 + bell * 0.75 + Math.random() * 0.12;
    })
  );
  return (
    <div style={{ display: "flex", alignItems: "center", gap: gap, width, height, flexShrink: 0, ...style }}>
      {heights.current.map((h, i) => (
        <div key={i} style={{
          width: barW, borderRadius: 2, background: col,
          height: `${h * 100}%`,
          animation: `waveBar ${0.8 + (i % 5) * 0.15}s ease-in-out ${(i * 0.04) % 0.6}s infinite alternate`,
          flexShrink: 0,
        }} />
      ))}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
//  ORBIT RING — single ring, CSS spin, fully clipped, no overlap
//  Each instance gets a unique ID via a counter so two rings
//  on the same sphere never share an SVG path id.
// ─────────────────────────────────────────────────────────────
let _orbitCounter = 0;
const OrbitRing = ({ size, text, speed = 22, reverse = false, opacity = 0.26, fontSize = 7 }) => {
  const { dark } = useTheme();
  const uid  = useRef(`orb${++_orbitCounter}`).current;
  // radius: keep text inside the box with a margin
  const r    = (size / 2) - (fontSize + 4);
  const col  = dark ? `rgba(195,175,150,${opacity})` : `rgba(26,23,20,${opacity})`;
  // Fill full circle with text — repeat enough times
  const full = (text + "  ·  ").repeat(5).toUpperCase();
  return (
    <div style={{
      position: "absolute", inset: 0, pointerEvents: "none",
      animation: `orbitSpin ${speed}s linear infinite ${reverse ? "reverse" : "normal"}`,
    }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
        style={{ display: "block", overflow: "hidden" }}>
        <defs>
          <path id={uid}
            d={`M ${size/2},${size/2} m -${r},0 a ${r},${r} 0 1,1 ${r*2},0 a ${r},${r} 0 1,1 -${r*2},0`} />
        </defs>
        <text fontSize={fontSize} fill={col} fontFamily="'DM Mono',monospace" letterSpacing="2">
          <textPath href={`#${uid}`}>{full}</textPath>
        </text>
      </svg>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
//  STACK LIST — clean vertical list for right panel
// ─────────────────────────────────────────────────────────────
const StackList = () => {
  const { C, dark } = useTheme();
  const [hov, setHov] = useState(null);
  const accentCol = dark ? RED : C.text;
  const rows = [
    ["Figma", "Framer"],
    ["HTML5", "CSS3"],
    ["JavaScript", "Git"],
    ["OSINT", "CTF"],
    ["WordPress", "VS Code"],
  ];
  return (
    <div style={{ width: "100%", textAlign: "left" }}>
      <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 7, letterSpacing: 3,
        color: C.warm, textTransform: "uppercase", marginBottom: 14 }}>Stack</div>
      {rows.map((pair, ri) => (
        <div key={ri} style={{ display: "flex", gap: 16, marginBottom: 10 }}>
          {pair.map((skill, si) => {
            const idx = ri * 2 + si;
            return (
              <div key={skill}
                onMouseEnter={() => setHov(idx)} onMouseLeave={() => setHov(null)}
                style={{
                  fontFamily: "'DM Mono',monospace", fontSize: 9, letterSpacing: 1.5,
                  color: hov === idx ? accentCol : C.textMid,
                  textTransform: "uppercase", whiteSpace: "nowrap",
                  transition: "color 0.18s", cursor: "default",
                  minWidth: 72,
                }}>
                {skill}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
//  HOME
// ─────────────────────────────────────────────────────────────
const HomeSection = ({ scrollTo }) => {
  const { C, dark } = useTheme();
  const bp = useBreakpoint();
  const [tick, setTick]   = useState(0);
  const [fade, setFade]   = useState(true);
  const [vw,   setVw]     = useState(typeof window !== "undefined" ? window.innerWidth : 390);

  const roles = ["Cybersecurity Student","Front-End Developer","UI/UX Designer","CTF Competitor","Keyboard Player","Guitarist"];

  useEffect(() => {
    const id = setInterval(() => {
      setFade(false);
      setTimeout(() => { setTick(t => t + 1); setFade(true); }, 320);
    }, 2700);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const isMob = bp === "mobile";
  const isTab = bp === "tablet";
  const isDsk = bp === "desktop";

  // Sphere — never bigger than viewport, never overflows
  const sphSz     = isMob ? Math.min(220, vw - 40) : isTab ? 260 : 300;
  const pianoW    = isMob ? Math.min(280, vw - 48) : 175;
  const nameSz    = isMob ? "clamp(32px,8.5vw,48px)" : isTab ? "clamp(42px,6vw,62px)" : "clamp(48px,4.5vw,76px)";
  const accentColor = dark ? RED : C.text;

  const mono = (sz = 7, col = C.warm) => ({
    fontFamily: "'DM Mono', monospace", fontSize: sz,
    letterSpacing: 2.5, color: col, textTransform: "uppercase", lineHeight: 1.6,
  });

  // Shared tagline
  const Tagline = () => (
    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 12,
      fontStyle: "italic", color: C.textMid, letterSpacing: 0.3, marginTop: 12 }}>
      "where code meets creativity"
    </div>
  );

  return (
    <section id="home" style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: isMob ? "80px 20px 60px" : isTab ? "80px 32px 60px" : "80px 56px 60px",
      position: "relative", overflow: "hidden", textAlign: "center",
    }}>

      {/* ── corner decos – only at edges, never overlapping content ── */}
      <Deco type="dot"      top="7%"  left="3%"   size={4}  delay={0}   />
      <Deco type="dot"      top="13%" right="4%"  size={3}  delay={1.1} />
      <Deco type="ring"     top="10%" right="8%"  size={18} delay={0.4} />
      <Deco type="ring"     top="82%" left="3%"   size={14} delay={1.7} />
      <Deco type="plus"     top="84%" right="4%"  size={9}  delay={1.3} />
      {!isMob && <Deco type="line"     top="22%" left="1.5%" size={18} delay={1.9} vertical />}
      {!isMob && <Deco type="triangle" top="26%" right="5%" size={8}  delay={0.6} />}

      {/* ── portfolio label ── */}
      <FadeIn delay={0}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:22 }}>
          <div style={{ width:22, height:1, background:C.borderDark }} />
          <span style={{ ...mono(9, C.textMid) }}>Portfolio — 2026</span>
          <div style={{ width:22, height:1, background:C.borderDark }} />
        </div>
      </FadeIn>

      {/* ── name ── */}
      <FadeIn delay={60}>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:nameSz,
          fontWeight:400, lineHeight:1.05, color:C.text, letterSpacing:-1.5, transition:"color 0.4s" }}>
          Shaloam
        </h1>
      </FadeIn>
      <FadeIn delay={110}>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:nameSz,
          fontWeight:700, fontStyle:"italic", lineHeight:1.05, color:accentColor,
          letterSpacing:-1.5, marginBottom:20, transition:"color 0.4s" }}>
          Aaron.
        </h1>
      </FadeIn>

      {/* ── ticker ── */}
      <FadeIn delay={170}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14, minHeight:18 }}>
          <div style={{ width:14, height:1, background:C.borderDark }} />
          <span style={{ ...mono(isMob ? 8 : 10, C.textMid), opacity:fade?1:0, transition:"opacity 0.28s" }}>
            {roles[tick % roles.length]}
          </span>
          <div style={{ width:14, height:1, background:C.borderDark }} />
        </div>
      </FadeIn>

      {/* ── bio ── */}
      <FadeIn delay={210}>
        <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:isMob?12:13.5,
          lineHeight:1.85, color:C.textMid, maxWidth:360, fontWeight:300, margin:"0 auto 24px" }}>
          Cybersecurity undergraduate in Chennai — building interfaces, breaking systems,
          designing with purpose, and making music on the side.
        </p>
      </FadeIn>

      {/* ── CTAs ── */}
      <FadeIn delay={260}>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", justifyContent:"center", marginBottom:44 }}>
          <button data-hover onClick={() => scrollTo("work")}
            style={{ background:C.text, color:C.bg, border:"none", padding:"11px 28px",
              fontFamily:"'DM Mono',monospace", fontSize:9, letterSpacing:3,
              cursor:"pointer", textTransform:"uppercase", borderRadius:7, transition:"opacity 0.2s" }}
            onMouseEnter={e=>e.currentTarget.style.opacity="0.72"}
            onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
            View Work
          </button>
          <button data-hover onClick={() => scrollTo("contact")}
            style={{ background:"transparent", color:C.text, border:`1px solid ${C.borderDark}`,
              padding:"11px 28px", fontFamily:"'DM Mono',monospace", fontSize:9, letterSpacing:3,
              cursor:"pointer", textTransform:"uppercase", borderRadius:7, transition:"all 0.2s" }}
            onMouseEnter={e=>{ e.currentTarget.style.background=C.text; e.currentTarget.style.color=C.bg; }}
            onMouseLeave={e=>{ e.currentTarget.style.background="transparent"; e.currentTarget.style.color=C.text; }}>
            Contact
          </button>
        </div>
      </FadeIn>

      {/* ════════════════════════════════════════════════════════
          SPHERE ZONE
          Desktop  → [left 175px] [sphere+ring 300px] [right 175px]
          Tablet   → sphere full-width, piano+stack row below
          Mobile   → sphere, tagline, piano, wave — all centred
      ════════════════════════════════════════════════════════ */}
      <FadeIn delay={140}>

        {isDsk && (
          <div style={{
            display:"flex", alignItems:"center", justifyContent:"center",
            gap:56, width:"min(900px,92vw)", margin:"0 auto",
          }}>
            {/* LEFT — disciplines + piano + wave */}
            <div style={{ flex:"0 0 175px", display:"flex", flexDirection:"column",
              alignItems:"flex-end", gap:20 }}>
              <div style={{ width:"100%", textAlign:"right" }}>
                <div style={{ ...mono(7,C.warm), marginBottom:12 }}>Disciplines</div>
                {["Cybersecurity","UI/UX Design","Front-End Dev","CTF Competitions"].map(t=>(
                  <div key={t} style={{ ...mono(9,C.textMid), marginBottom:9 }}>{t}</div>
                ))}
              </div>
              <DrumMachine width={175} />
              <AudioWave bars={22} height={26} width={175} />
            </div>

            {/* CENTER — sphere with ONE orbit ring */}
            <div style={{ flex:"0 0 auto", display:"flex", flexDirection:"column", alignItems:"center" }}>
              <div style={{ position:"relative", width:sphSz, height:sphSz, flexShrink:0, overflow:"hidden", borderRadius:"50%" }}>
                <OrbitRing size={sphSz}
                  text="cybersecurity · design · music · ctf · ux · development"
                  speed={20} opacity={0.22} fontSize={7} />
                <Sphere size={sphSz} />
              </div>
              <Tagline />
            </div>

            {/* RIGHT — stack list + wave */}
            <div style={{ flex:"0 0 175px", display:"flex", flexDirection:"column",
              alignItems:"flex-start", gap:20 }}>
              <StackList />
              <AudioWave bars={18} height={26} width={175} />
            </div>
          </div>
        )}

        {isTab && (
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center",
            gap:36, width:"min(540px,92vw)", margin:"0 auto" }}>
            {/* Sphere */}
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center" }}>
              <div style={{ position:"relative", width:sphSz, height:sphSz, overflow:"hidden", borderRadius:"50%" }}>
                <OrbitRing size={sphSz}
                  text="cybersecurity · design · music · ctf · figma · js"
                  speed={22} opacity={0.2} fontSize={6.5} />
                <Sphere size={sphSz} />
              </div>
              <Tagline />
            </div>
            {/* Below: drum-left, stack-right — equal halves */}
            <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"center",
              gap:32, width:"100%" }}>
              <div style={{ flex:1, display:"flex", flexDirection:"column", gap:12, alignItems:"flex-start" }}>
                <DrumMachine width={200} />
                <AudioWave bars={20} height={22} width={200} />
              </div>
              <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"flex-start" }}>
                <StackList />
              </div>
            </div>
          </div>
        )}

        {isMob && (
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center",
            gap:22, width:"100%" }}>
            {/* Sphere */}
            <div style={{ position:"relative", width:sphSz, height:sphSz, overflow:"hidden", borderRadius:"50%" }}>
              <OrbitRing size={sphSz}
                text="cybersecurity · design · music · ctf · dev"
                speed={24} opacity={0.18} fontSize={6} />
              <Sphere size={sphSz} />
            </div>
            <Tagline />
            {/* Drum machine full-width */}
            <DrumMachine width={pianoW} />
            <AudioWave bars={Math.round(pianoW / 6)} height={20} width={pianoW} />
          </div>
        )}

      </FadeIn>

      {/* ── stats ── */}
      <FadeIn delay={460}>
        <div style={{ marginTop: isDsk?56:44, display:"flex", gap:isMob?32:56,
          justifyContent:"center", flexWrap:"wrap" }}>
          {[{n:3,s:"+",label:"Certifications"},{n:4,s:"+",label:"Projects"},{n:1,s:"",label:"Internship"}].map(({n,s,label})=>(
            <div key={label} style={{ textAlign:"center" }}>
              <div style={{ fontFamily:"'Playfair Display',serif", fontSize:isMob?22:27, fontWeight:700,
                color:accentColor, lineHeight:1, transition:"color 0.4s" }}>
                <Counter to={n} suffix={s} />
              </div>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:8, letterSpacing:3,
                color:C.textMid, textTransform:"uppercase", marginTop:6 }}>{label}</div>
            </div>
          ))}
        </div>
      </FadeIn>

      {/* ── scroll cue ── */}
      <div style={{ position:"absolute", bottom:20, left:"50%", transform:"translateX(-50%)",
        display:"flex", flexDirection:"column", alignItems:"center", gap:4,
        animation:"scrollBounce 2.2s ease-in-out infinite" }}>
        <span style={{ fontFamily:"'DM Mono',monospace", fontSize:7, letterSpacing:3,
          color:C.warm, textTransform:"uppercase" }}>scroll</span>
        <div style={{ width:1, height:20, background:`linear-gradient(to bottom,${C.textMid},transparent)` }} />
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────
//  ABOUT
// ─────────────────────────────────────────────────────────────
const AboutSection = () => {
  const { C, dark } = useTheme();
  const bp = useBreakpoint();
  const isMob = bp === "mobile";
  const isDsk = bp === "desktop";
  const px = isMob ? "20px" : bp === "tablet" ? "32px" : "56px";
  const accentColor = dark ? RED : C.text;

  const skills = [
    { cat: "Languages & Web",      items: ["HTML5 (Basics)", "CSS3 (Basics)", "JavaScript (Basics)", "SQL (Basics)"], music: false },
    { cat: "Design & Prototyping", items: ["Figma", "Framer", "Responsive Design", "Mobile-First"], music: false },
    { cat: "Developer Tools",      items: ["Git", "GitHub", "VS Code", "WordPress"], music: false },
    { cat: "Cybersecurity",        items: ["Security Fundamentals", "OSINT", "CTF Competitions"], music: false },
    { cat: "Music",                items: ["Keyboard / Piano", "Guitar"], music: true },
  ];
  const strengths = ["Analytical Mindset", "Fast Learner", "Collaboration", "Time Management", "Communicator", "Curiosity", "Creative"];
  const certs = [
    { org: "Deloitte", name: "Cyber Job Simulation" },
    { org: "Google",   name: "Foundations of UX Design" },
    { org: "Novitech", name: "UI/UX Design" },
  ];

  return (
    <section id="about" style={{ padding: `72px ${px}`, position: "relative", overflow: "hidden" }}>
      <Deco type="ring" top="8%"  right="2%" size={32} delay={0}   />
      <Deco type="dot"  top="50%" right="1%" size={5}  delay={1}   />
      <Deco type="plus" top="75%" left="1%"  size={14} delay={0.6} />
      <Deco type="line" top="30%" left="0%"  size={24} delay={1.2} vertical />
      <Deco type="dot"  top="20%" left="1%"  size={4}  delay={2}   />

      <FadeIn>
        <MicroLabel>About</MicroLabel>
        <SecHeading>Who I Am</SecHeading>
        <div style={{ marginBottom: 28 }}><AudioWave bars={32} height={24} width={isMob ? 180 : 260} /></div>
      </FadeIn>

      <div style={{ display: "grid", gridTemplateColumns: isDsk ? "1fr 1fr" : "1fr", gap: isDsk ? 52 : 32, marginBottom: 44 }}>
        <FadeIn delay={60}>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, lineHeight: 2, color: C.textMid, fontWeight: 300, marginBottom: 16 }}>
            I'm a Cybersecurity Engineering undergraduate at New Prince Shri Bhavani College of Engineering and Technology, Chennai, graduating in 2027. I sit at the intersection of security, design, and development.
          </p>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, lineHeight: 2, color: C.textMid, fontWeight: 300, marginBottom: 26 }}>
            My internship at iStudio Technologies gave me hands-on front-end experience. Outside the classroom, I compete in CTF challenges, design high-fidelity interfaces, and express creativity through keyboard and guitar — music is a big part of who I am.
          </p>
          <HR style={{ marginBottom: 20 }} />
          <MicroLabel>Education</MicroLabel>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Card>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, color: C.text, marginBottom: 5 }}>B.E. Computer Science &amp; Engineering</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: C.textMid, marginBottom: 3 }}>Cybersecurity Specialisation · CGPA 7.2/10</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: C.warm }}>New Prince Shri Bhavani College</div>
            </Card>
            <Card>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, color: C.text, marginBottom: 5 }}>Higher Secondary Certificate</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: C.textMid }}>State Board · Aggregate 72%</div>
            </Card>
          </div>
        </FadeIn>

        <FadeIn delay={120}>
          <MicroLabel>Skills</MicroLabel>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 28 }}>
            {skills.map((s, i) => (
              <div key={s.cat}>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: 2, color: s.music ? accentColor : C.text, marginBottom: 8, textTransform: "uppercase" }}>
                  {s.music ? "♪ " : ""}{s.cat}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                  {s.items.map(item => s.music ? <MusicTag key={item}>{item}</MusicTag> : <Tag key={item}>{item}</Tag>)}
                </div>
                {i < skills.length - 1 && <HR style={{ marginTop: 16 }} />}
              </div>
            ))}
          </div>
          <HR style={{ marginBottom: 18 }} />
          <MicroLabel>Core Strengths</MicroLabel>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {strengths.map(s => {
              const [h, setH] = useState(false);
              return (
                <span key={s} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
                  style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: h ? C.tagHoverText : C.textMid, padding: "5px 11px", background: h ? C.tagHoverBg : C.bgCard, border: `1px solid ${h ? C.tagHoverBg : C.border}`, borderRadius: 6, transition: "all 0.2s", cursor: "default", transform: h ? "translateY(-1px)" : "none" }}>
                  {s}
                </span>
              );
            })}
          </div>
        </FadeIn>
      </div>

      <FadeIn delay={150}>
        <Marquee items={["Cybersecurity", "UI/UX Design", "Front-End Dev", "CTF Competitions", "Figma", "Framer", "Guitar", "Keyboard", "Chennai", "iStudio"]} />
      </FadeIn>

      <FadeIn delay={200}>
        <div style={{ marginTop: 36 }}>
          <MicroLabel>Certifications</MicroLabel>
          <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : bp === "tablet" ? "1fr 1fr" : "repeat(3,1fr)", gap: 8 }}>
            {certs.map((c, i) => (
              <FadeIn key={c.name} delay={i * 60}>
                <Card>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: accentColor, letterSpacing: 2, marginBottom: 7, textTransform: "uppercase" }}>{c.org}</div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, color: C.text }}>{c.name}</div>
                </Card>
              </FadeIn>
            ))}
          </div>
        </div>
      </FadeIn>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────
//  WORK
// ─────────────────────────────────────────────────────────────
const WorkSection = () => {
  const { C, dark } = useTheme();
  const bp = useBreakpoint();
  const isMob = bp === "mobile";
  const px = isMob ? "20px" : bp === "tablet" ? "32px" : "56px";
  const [hov, setHov] = useState(null);
  const accentColor = dark ? RED : C.text;

  const projects = [
    { id: "01", title: "Cybersecurity Practice Lab", cat: "Security",
      desc: "Competed in CTF challenges spanning OSINT, web vulnerabilities, and cryptography. Maintained detailed write-ups as a reusable knowledge base.",
      tags: ["CTF", "OSINT", "Cryptography", "Web Exploitation"] },
    { id: "02", title: "UI/UX Design Portfolio", cat: "Design",
      desc: "Designed multiple high-fidelity interfaces in Figma and Framer, applying user-centred design principles and accessibility best practices.",
      tags: ["Figma", "Framer", "UX Research", "Accessibility"] },
    { id: "03", title: "Personal Web Development", cat: "Development",
      desc: "Built responsive, optimised websites from scratch using HTML, CSS, and JavaScript with mobile-first patterns.",
      tags: ["HTML5", "CSS3", "JavaScript", "Mobile-First"] },
    { id: "04", title: "iStudio Technologies Internship", cat: "Internship",
      desc: "Developed responsive web pages and integrated third-party APIs as part of a professional front-end development internship.",
      tags: ["HTML5", "CSS3", "JavaScript", "API Integration"] },
  ];

  return (
    <section id="work" style={{ padding: `72px ${px}`, position: "relative", overflow: "hidden" }}>
      <Deco type="dot"  top="6%"  right="2%" size={5}  delay={0.3} />
      <Deco type="ring" top="55%" right="1%" size={24} delay={1}   />
      <Deco type="plus" top="28%" left="0.5%" size={14} delay={0.8} />
      <Deco type="line" top="70%" left="0%"  size={20} delay={1.5} vertical />

      <FadeIn>
        <MicroLabel>Work</MicroLabel>
        <SecHeading>Selected Projects</SecHeading>
        <div style={{ marginBottom: 28 }}><AudioWave bars={24} height={20} width={isMob ? 140 : 200} /></div>
      </FadeIn>

      {projects.map((p, i) => (
        <FadeIn key={p.id} delay={i * 50}>
          <div
            onMouseEnter={() => !isMob && setHov(i)}
            onMouseLeave={() => !isMob && setHov(null)}
            style={{ borderTop: `1px solid ${C.border}`, display: "grid", gridTemplateColumns: isMob ? "28px 1fr" : "44px 1fr auto", gap: isMob ? 12 : 20, alignItems: "start", padding: hov === i ? "26px 12px" : isMob ? "20px 0" : "24px 0", marginLeft: hov === i ? -12 : 0, marginRight: hov === i ? -12 : 0, background: hov === i ? C.bgCard : "transparent", borderRadius: hov === i ? 9 : 0, transition: "all 0.18s ease", borderLeft: hov === i ? `2px solid ${accentColor}` : "2px solid transparent" }}>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: accentColor, letterSpacing: 1, paddingTop: 2 }}>{p.id}</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 6, marginBottom: 6 }}>
                <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: isMob ? 16 : 19, fontWeight: 500, color: C.text, letterSpacing: -0.3 }}>{p.title}</h3>
                {isMob && <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 8, color: accentColor, letterSpacing: 2, textTransform: "uppercase", whiteSpace: "nowrap" }}>{p.cat}</span>}
              </div>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, lineHeight: 1.8, color: C.textMid, fontWeight: 300, marginBottom: 10 }}>{p.desc}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>{p.tags.map(t => <Tag key={t}>{t}</Tag>)}</div>
            </div>
            {!isMob && <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 8, color: accentColor, letterSpacing: 2, textTransform: "uppercase", paddingTop: 2, whiteSpace: "nowrap" }}>{p.cat}</span>}
          </div>
          {i === projects.length - 1 && <HR />}
        </FadeIn>
      ))}

      <FadeIn delay={240}>
        <div style={{ marginTop: 40, display: "grid", gridTemplateColumns: isMob ? "1fr 1fr" : "repeat(3,1fr)", gap: 8 }}>
          {[{ n: 4, label: "Projects" }, { n: 3, label: "Certifications" }, { n: 1, label: "Internship" }].map(({ n, label }) => (
            <Card key={label} style={{ textAlign: "center", padding: "18px 10px" }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, color: accentColor, lineHeight: 1, marginBottom: 5 }}><Counter to={n} /></div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 8, letterSpacing: 2, color: C.textMid, textTransform: "uppercase" }}>{label}</div>
            </Card>
          ))}
        </div>
      </FadeIn>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────
//  CONTACT
// ─────────────────────────────────────────────────────────────
const ContactSection = () => {
  const { C, dark } = useTheme();
  const bp = useBreakpoint();
  const isMob = bp === "mobile";
  const px = isMob ? "20px" : bp === "tablet" ? "32px" : "56px";
  const accentColor = dark ? RED : C.text;

  const links = [
    { label: "Email",    val: "shaloamaaron@gmail.com",       href: "mailto:shaloamaaron@gmail.com" },
    { label: "LinkedIn", val: "linkedin.com/in/shaloamaaron", href: "https://www.linkedin.com/in/shaloamaaron" },
  ];

  return (
    <section id="contact" style={{ padding: `72px ${px} 60px`, position: "relative", overflow: "hidden" }}>
      <Deco type="ring" top="12%" right="2%" size={28} delay={0.4} />
      <Deco type="dot"  top="65%" right="1%" size={5}  delay={1.2} />
      <Deco type="plus" top="78%" left="1%"  size={14} delay={0.9} />
      <Deco type="line" top="38%" right="0%" size={24} delay={0.3} vertical />
      <Deco type="dot"  top="30%" left="1%"  size={3}  delay={1.7} />

      <FadeIn>
        <MicroLabel>Contact</MicroLabel>
        <SecHeading>Let's Talk</SecHeading>
        <div style={{ marginBottom: 20 }}><AudioWave bars={20} height={18} width={isMob ? 120 : 160} /></div>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: C.textMid, fontWeight: 300, marginBottom: 48, maxWidth: 380, lineHeight: 1.9 }}>
          Open to internships, collaborations, and interesting problems. Reach out anytime.
        </p>
      </FadeIn>

      <FadeIn delay={80}>
        <div style={{ maxWidth: 520 }}>
          {links.map((l, i) => {
            const [h, setH] = useState(false);
            return (
              <a key={l.label} href={l.href} target="_blank" rel="noreferrer" data-hover
                onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, padding: "20px 14px", borderTop: `1px solid ${C.border}`, ...(i === links.length - 1 ? { borderBottom: `1px solid ${C.border}` } : {}), borderRadius: 8, background: h ? C.bgCard : "transparent", transition: "background 0.18s", borderLeft: h ? `2px solid ${accentColor}` : "2px solid transparent", textDecoration: "none" }}>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: 3, color: h ? accentColor : C.textMid, textTransform: "uppercase", transition: "color 0.18s" }}>{l.label}</span>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: h ? accentColor : C.text, fontWeight: 300, transition: "color 0.18s" }}>{l.val}</span>
              </a>
            );
          })}
          <Card style={{ marginTop: 20 }}>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: accentColor, letterSpacing: 3, marginBottom: 8, textTransform: "uppercase" }}>Location</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: C.text, marginBottom: 5 }}>Chennai, India</div>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 8, color: C.warm, letterSpacing: 2 }}>Available for remote &amp; on-site internships</div>
          </Card>
        </div>
      </FadeIn>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────
//  PLAYABLE PIANO  — Web Audio API, one full octave C4–C5
// ─────────────────────────────────────────────────────────────
const NOTES = [
  { note: "C4",  freq: 261.63, black: false, label: "C" },
  { note: "C#4", freq: 277.18, black: true,  label: "C#" },
  { note: "D4",  freq: 293.66, black: false, label: "D" },
  { note: "D#4", freq: 311.13, black: true,  label: "D#" },
  { note: "E4",  freq: 329.63, black: false, label: "E" },
  { note: "F4",  freq: 349.23, black: false, label: "F" },
  { note: "F#4", freq: 369.99, black: true,  label: "F#" },
  { note: "G4",  freq: 392.00, black: false, label: "G" },
  { note: "G#4", freq: 415.30, black: true,  label: "G#" },
  { note: "A4",  freq: 440.00, black: false, label: "A" },
  { note: "A#4", freq: 466.16, black: true,  label: "A#" },
  { note: "B4",  freq: 493.88, black: false, label: "B" },
  { note: "C5",  freq: 523.25, black: false, label: "C5" },
];

// Keyboard shortcut map
const KEY_MAP = {
  a:"C4", w:"C#4", s:"D4", e:"D#4", d:"E4",
  f:"F4", t:"F#4", g:"G4", y:"G#4", h:"A4",
  u:"A#4", j:"B4", k:"C5",
};

const PlayablePiano = () => {
  const { C, dark } = useTheme();
  const bp = useBreakpoint();
  const isMob = bp === "mobile";
  const audioCtx  = useRef(null);
  const [active, setActive]   = useState(new Set());
  const [showKeys, setShowKeys] = useState(false);
  const nodes = useRef({});

  const getCtx = () => {
    if (!audioCtx.current || audioCtx.current.state === "closed") {
      audioCtx.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.current.state === "suspended") audioCtx.current.resume();
    return audioCtx.current;
  };

  const playNote = (noteObj) => {
    if (nodes.current[noteObj.note]) return;
    const ctx = getCtx();

    // Oscillator — sine + a touch of triangle for warmth
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = "sine";
    osc2.type = "triangle";
    osc1.frequency.setValueAtTime(noteObj.freq, ctx.currentTime);
    osc2.frequency.setValueAtTime(noteObj.freq * 2, ctx.currentTime); // octave harmonic

    // Gain envelope — piano-like ADSR
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.38, ctx.currentTime + 0.008);  // fast attack
    gainNode.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.1); // decay
    gainNode.gain.setValueAtTime(0.22, ctx.currentTime + 0.1); // sustain

    // Harmonic gain (softer)
    const gainH = ctx.createGain();
    gainH.gain.setValueAtTime(0.06, ctx.currentTime);

    // Filter for warmth
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2400, ctx.currentTime);
    filter.Q.setValueAtTime(0.8, ctx.currentTime);

    osc1.connect(gainNode);
    osc2.connect(gainH);
    gainNode.connect(filter);
    gainH.connect(filter);
    filter.connect(ctx.destination);

    osc1.start();
    osc2.start();

    nodes.current[noteObj.note] = { osc1, osc2, gainNode, gainH, filter, ctx };

    setActive(prev => new Set([...prev, noteObj.note]));
  };

  const stopNote = (noteObj) => {
    const n = nodes.current[noteObj.note];
    if (!n) return;
    const { osc1, osc2, gainNode, gainH, ctx } = n;
    const now = ctx.currentTime;
    // Release — piano-like tail
    gainNode.gain.setValueAtTime(gainNode.gain.value, now);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    gainH.gain.setValueAtTime(gainH.gain.value, now);
    gainH.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    osc1.stop(now + 0.95);
    osc2.stop(now + 0.65);
    delete nodes.current[noteObj.note];
    setActive(prev => { const s = new Set(prev); s.delete(noteObj.note); return s; });
  };

  // Keyboard support
  useEffect(() => {
    const onDown = (e) => {
      if (e.repeat) return;
      const noteKey = KEY_MAP[e.key.toLowerCase()];
      if (noteKey) {
        const n = NOTES.find(n => n.note === noteKey);
        if (n) playNote(n);
      }
    };
    const onUp = (e) => {
      const noteKey = KEY_MAP[e.key.toLowerCase()];
      if (noteKey) {
        const n = NOTES.find(n => n.note === noteKey);
        if (n) stopNote(n);
      }
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, []);

  const whites = NOTES.filter(n => !n.black);
  const accentColor = dark ? RED : C.text;

  // Layout: each white key width
  const totalW   = isMob ? Math.min(window.innerWidth - 32, 360) : 620;
  const whiteW   = totalW / whites.length;
  const whiteH   = isMob ? 90 : 130;
  const blackW   = whiteW * 0.58;
  const blackH   = whiteH * 0.6;

  // Compute black key positions relative to white keys
  const blackPositions = [];
  let wi = 0;
  NOTES.forEach((n) => {
    if (!n.black) { wi++; }
    else {
      blackPositions.push({ noteObj: n, x: (wi - 1) * whiteW + whiteW - blackW / 2 });
    }
  });

  return (
    <div style={{ padding: isMob ? "28px 16px 36px" : "36px 56px 44px",
      borderTop: `1px solid ${C.border}`, background: C.bgCard }}>

      {/* Header */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center",
        justifyContent: "space-between", gap: 12, marginBottom: 22 }}>
        <div>
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 7, letterSpacing: 4,
            color: C.warm, textTransform: "uppercase", marginBottom: 6 }}>
            ♩ interactive piano · one octave c4 – c5
          </div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: isMob ? 16 : 20,
            color: C.text, fontStyle: "italic" }}>Play a melody</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {!isMob && (
            <button onClick={() => setShowKeys(s => !s)} data-hover
              style={{ fontFamily: "'DM Mono', monospace", fontSize: 8, letterSpacing: 2,
                color: showKeys ? accentColor : C.textMid, background: "transparent",
                border: `1px solid ${showKeys ? accentColor : C.border}`,
                padding: "5px 12px", borderRadius: 5, cursor: "pointer",
                textTransform: "uppercase", transition: "all 0.2s" }}>
              {showKeys ? "Hide" : "Show"} Keys
            </button>
          )}
          <AudioWave bars={16} height={24} width={80} accent />
        </div>
      </div>

      {/* Piano keys */}
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", width: totalW, height: whiteH, userSelect: "none" }}>

          {/* White keys */}
          {whites.map((n, i) => {
            const isActive = active.has(n.note);
            const kbKey = Object.entries(KEY_MAP).find(([,v]) => v === n.note)?.[0];
            return (
              <div key={n.note}
                onMouseDown={() => playNote(n)}
                onMouseUp={() => stopNote(n)}
                onMouseLeave={() => { if (active.has(n.note)) stopNote(n); }}
                onTouchStart={(e) => { e.preventDefault(); playNote(n); }}
                onTouchEnd={(e) => { e.preventDefault(); stopNote(n); }}
                style={{
                  position: "absolute", left: i * whiteW, top: 0,
                  width: whiteW - 2, height: whiteH,
                  background: isActive
                    ? (dark ? `linear-gradient(to bottom, ${Rf(0.25)}, ${Rf(0.1)})` : "rgba(26,23,20,0.1)")
                    : (dark ? "rgba(255,255,255,0.055)" : "rgba(255,255,255,0.9)"),
                  border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "rgba(26,23,20,0.18)"}`,
                  borderTop: `3px solid ${isActive ? accentColor : (dark ? "rgba(255,255,255,0.15)" : "rgba(26,23,20,0.25)")}`,
                  borderRadius: "0 0 6px 6px",
                  cursor: "pointer",
                  transition: "background 0.06s, border-color 0.06s",
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "flex-end",
                  paddingBottom: 8,
                  boxShadow: isActive
                    ? `inset 0 -2px 8px ${dark ? Rf(0.2) : "rgba(0,0,0,0.08)"}`
                    : `0 4px 12px rgba(0,0,0,${dark ? 0.3 : 0.1})`,
                }}>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 7,
                  color: isActive ? accentColor : C.warm, letterSpacing: 1,
                  textTransform: "uppercase", lineHeight: 1 }}>{n.label}</div>
                {showKeys && kbKey && !isMob && (
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 8,
                    color: isActive ? accentColor : C.textMid,
                    background: isActive ? Rf(0.12) : C.bgCard,
                    border: `1px solid ${C.border}`, borderRadius: 3,
                    width: 16, height: 16, display: "flex", alignItems: "center",
                    justifyContent: "center", marginTop: 4, fontWeight: 500 }}>
                    {kbKey.toUpperCase()}
                  </div>
                )}
              </div>
            );
          })}

          {/* Black keys — rendered on top */}
          {blackPositions.map(({ noteObj, x }) => {
            const isActive = active.has(noteObj.note);
            return (
              <div key={noteObj.note}
                onMouseDown={(e) => { e.stopPropagation(); playNote(noteObj); }}
                onMouseUp={(e) => { e.stopPropagation(); stopNote(noteObj); }}
                onMouseLeave={() => { if (active.has(noteObj.note)) stopNote(noteObj); }}
                onTouchStart={(e) => { e.preventDefault(); e.stopPropagation(); playNote(noteObj); }}
                onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); stopNote(noteObj); }}
                style={{
                  position: "absolute", left: x, top: 0,
                  width: blackW, height: blackH, zIndex: 10,
                  background: isActive
                    ? (dark ? `linear-gradient(to bottom, ${Rf(0.7)}, ${Rf(0.4)})` : "rgba(50,20,20,0.85)")
                    : (dark ? "rgba(255,255,255,0.18)" : "rgba(22,18,14,0.88)"),
                  borderRadius: "0 0 5px 5px",
                  cursor: "pointer",
                  transition: "background 0.06s",
                  display: "flex", alignItems: "flex-end",
                  justifyContent: "center", paddingBottom: 5,
                  boxShadow: isActive
                    ? `0 2px 10px ${dark ? Rf(0.4) : "rgba(0,0,0,0.5)"}`
                    : "0 6px 14px rgba(0,0,0,0.45)",
                }}>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 5.5,
                  color: isActive ? (dark ? "#fff" : "#f5e8e8") : "rgba(255,255,255,0.4)",
                  letterSpacing: 0.5, textTransform: "uppercase" }}>
                  {noteObj.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer row */}
      <div style={{ marginTop: 20, display: "flex", flexWrap: "wrap",
        justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 7, letterSpacing: 2,
          color: C.warm, textTransform: "uppercase" }}>
          {isMob ? "tap keys · touch supported" : "click or use keyboard: a w s e d f t g y h u j k"}
        </div>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 8, color: C.warm, letterSpacing: 2 }}>© 2026 Shaloam Aaron</span>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, fontWeight: 700,
            letterSpacing: 3, color: dark ? RED : C.textMid }}>DR4FT</span>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 8, color: C.warm, letterSpacing: 2 }}>Open to Internships</span>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
//  APP
// ─────────────────────────────────────────────────────────────
export default function App() {
  const [dark, setDark] = useState(false);
  const [active, setActive] = useState("home");
  const C  = dark ? DARK : LIGHT;
  const bp = useBreakpoint();

  const scrollTo = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: "smooth" }); };

  useEffect(() => {
    const h = () => {
      for (const id of [...SECTIONS].reverse()) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 72) { setActive(id); break; }
      }
    };
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const px = bp === "mobile" ? "20px" : bp === "tablet" ? "32px" : "56px";

  return (
    <ThemeCtx.Provider value={{ C, dark, toggle: () => setDark(d => !d) }}>
      <div style={{ background: C.bg, minHeight: "100vh", color: C.text, cursor: bp === "desktop" ? "none" : "auto", overflowX: "hidden", transition: "background 0.4s,color 0.4s" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,700&family=DM+Sans:wght@300;400;500&family=DM+Mono:wght@400;500&display=swap');
          *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
          html{scroll-behavior:smooth;-webkit-text-size-adjust:100%;text-size-adjust:100%}
          body{overflow-x:hidden;-webkit-font-smoothing:antialiased}
          ::selection{background:${C.selBg};color:${C.selColor}}
          ::-webkit-scrollbar{width:3px}
          ::-webkit-scrollbar-track{background:${C.bg}}
          ::-webkit-scrollbar-thumb{background:${dark ? Rf(0.4) : C.border};border-radius:2px}
          input,textarea{color:${C.text}!important;background:transparent!important;-webkit-appearance:none;border-radius:0}
          a{text-decoration:none}
          section{border-bottom:1px solid ${C.border}}
          @keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
          @keyframes scrollBounce{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(6px)}}
          @keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
          @keyframes stringVibrate{0%{transform:scaleY(1)}15%{transform:scaleY(3) translateY(-1px)}35%{transform:scaleY(0.6) translateY(1px)}55%{transform:scaleY(2) translateY(-0.5px)}75%{transform:scaleY(1.2)}100%{transform:scaleY(1)}}
          @keyframes waveBar{0%{transform:scaleY(0.35)}100%{transform:scaleY(1)}}
          @keyframes orbitSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
          @keyframes drumRipple{0%{transform:scale(1);opacity:0.9}100%{transform:scale(3.2);opacity:0}}
        `}</style>

        <ElegantCursor />
        <Nav active={active} scrollTo={scrollTo} />

        <main style={{ paddingTop: 60 }}>
          <HomeSection scrollTo={scrollTo} />
          <AboutSection />
          <WorkSection />
          <ContactSection />
        </main>

        <footer>
          <PlayablePiano />
        </footer>
      </div>
    </ThemeCtx.Provider>
  );
}
