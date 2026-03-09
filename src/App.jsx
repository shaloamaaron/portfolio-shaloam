import { useState, useEffect, useRef, createContext, useContext } from "react";

// ─────────────────────────────────────────────────────────────
//  THEME
// ─────────────────────────────────────────────────────────────
const LIGHT = {
  bg: "#f5f2ee", bgCard: "#eae5de", bgNav: "rgba(245,242,238,0.96)",
  text: "#1a1714", textMid: "#6b6560", warm: "#b0a49a",
  border: "#ddd6cc", borderDark: "#c4bbb0",
  selBg: "#1a1714", selColor: "#f5f2ee",
};
const DARK = {
  bg: "#0e0d0c", bgCard: "#161412", bgNav: "rgba(14,13,12,0.97)",
  text: "#f0ebe4", textMid: "#686260", warm: "#3c3632",
  border: "#262220", borderDark: "#343028",
  selBg: "#f0ebe4", selColor: "#0e0d0c",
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
    <div onClick={toggle}
      style={{ width: 40, height: 22, borderRadius: 11, background: C.borderDark, position: "relative",
        cursor: "pointer", flexShrink: 0, border: `1px solid ${C.border}`, transition: "background 0.4s" }}>
      <div style={{ position: "absolute", top: 3, left: dark ? 20 : 3, width: 14, height: 14,
        borderRadius: "50%", background: C.text,
        transition: "left 0.3s cubic-bezier(0.4,0,0.2,1), background 0.4s" }} />
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
//  ELEGANT CURSOR  — solid dot + smooth-inertia ring
// ─────────────────────────────────────────────────────────────
const ElegantCursor = () => {
  const { C } = useTheme();
  const bp     = useBreakpoint();
  const mouse  = useRef({ x: -300, y: -300 });
  const lag    = useRef({ x: -300, y: -300 });
  const dotEl  = useRef();
  const ringEl = useRef();
  const raf    = useRef();
  // ring size state tracked in a ref so the rAF loop can read it without stale closure
  const ringSize = useRef(32);

  useEffect(() => {
    if (bp !== "desktop") return;

    // ── mouse tracker ──
    const onMove = (e) => { mouse.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener("mousemove", onMove);

    // ── hover: ring grows, dot disappears ──
    const onEnter = () => {
      ringSize.current = 52;
      if (ringEl.current) {
        ringEl.current.style.width  = "52px";
        ringEl.current.style.height = "52px";
        ringEl.current.style.opacity = "0.18";
        ringEl.current.style.borderColor = C.text;
      }
      if (dotEl.current) dotEl.current.style.opacity = "0";
    };
    const onLeave = () => {
      ringSize.current = 32;
      if (ringEl.current) {
        ringEl.current.style.width  = "32px";
        ringEl.current.style.height = "32px";
        ringEl.current.style.opacity = "0.45";
        ringEl.current.style.borderColor = C.text;
      }
      if (dotEl.current) dotEl.current.style.opacity = "1";
    };

    const targets = document.querySelectorAll("a, button, [data-hover]");
    targets.forEach(el => {
      el.addEventListener("mouseenter", onEnter);
      el.addEventListener("mouseleave", onLeave);
    });

    // ── rAF loop — dot snaps, ring lags ──
    const tick = () => {
      lag.current.x += (mouse.current.x - lag.current.x) * 0.10;
      lag.current.y += (mouse.current.y - lag.current.y) * 0.10;

      const rs = ringSize.current;

      if (dotEl.current) {
        dotEl.current.style.transform = `translate(${mouse.current.x - 4}px, ${mouse.current.y - 4}px)`;
      }
      if (ringEl.current) {
        ringEl.current.style.transform = `translate(${lag.current.x - rs / 2}px, ${lag.current.y - rs / 2}px)`;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf.current);
      targets.forEach(el => {
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mouseleave", onLeave);
      });
    };
  }, [bp, C.text]);

  if (bp !== "desktop") return null;
  return (
    <>
      {/* Solid dot — positioned via transform for GPU compositing */}
      <div ref={dotEl} style={{
        position: "fixed", top: 0, left: 0, width: 8, height: 8,
        borderRadius: "50%", background: C.text, pointerEvents: "none",
        zIndex: 99999, willChange: "transform",
        transition: "opacity 0.2s, background 0.3s",
      }} />
      {/* Lagging ring */}
      <div ref={ringEl} style={{
        position: "fixed", top: 0, left: 0, width: 32, height: 32,
        borderRadius: "50%", border: `1.5px solid ${C.text}`, opacity: 0.45,
        pointerEvents: "none", zIndex: 99998, willChange: "transform",
        transition: "width 0.22s ease, height 0.22s ease, opacity 0.22s ease, border-color 0.3s",
      }} />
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

const Tag = ({ children }) => {
  const { C } = useTheme();
  const [h, setH] = useState(false);
  return (
    <span onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: 1.5,
        color: h ? C.bg : C.textMid, background: h ? C.text : "transparent",
        border: `1px solid ${h ? C.text : C.border}`, padding: "4px 9px",
        textTransform: "uppercase", borderRadius: 4, transition: "all 0.2s",
        display: "inline-block", lineHeight: 1.6, whiteSpace: "nowrap",
      }}>
      {children}
    </span>
  );
};

const MicroLabel = ({ children, mb = 10 }) => {
  const { C } = useTheme();
  return (
    <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: 4,
      color: C.textMid, textTransform: "uppercase", marginBottom: mb, transition: "color 0.4s" }}>
      {children}
    </div>
  );
};

const SecHeading = ({ children }) => {
  const { C } = useTheme();
  const bp = useBreakpoint();
  const fs = bp === "mobile" ? 32 : bp === "tablet" ? 44 : 56;
  return (
    <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: fs, fontWeight: 400,
      letterSpacing: -1, lineHeight: 1.06, color: C.text, marginBottom: 32, transition: "color 0.4s" }}>
      {children}
    </h2>
  );
};

const Card = ({ children, style = {} }) => {
  const { C } = useTheme();
  const [h, setH] = useState(false);
  return (
    <div onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        background: C.bgCard, border: `1px solid ${h ? C.borderDark : C.border}`,
        borderRadius: 10, padding: "18px 20px", transition: "all 0.28s",
        transform: h ? "translateY(-2px)" : "none",
        boxShadow: h ? "0 8px 20px rgba(0,0,0,0.06)" : "none", ...style,
      }}>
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
    <div ref={ref} style={{
      opacity: v ? 1 : 0, transform: v ? "none" : "translateY(18px)",
      transition: `opacity 0.62s ease ${delay}ms, transform 0.62s ease ${delay}ms`, ...style,
    }}>
      {children}
    </div>
  );
};

const Counter = ({ to, suffix = "" }) => {
  const [val, setVal] = useState(0);
  const ref  = useRef();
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
  const { C } = useTheme();
  const arr = [...items, ...items];
  return (
    <div style={{ overflow: "hidden", padding: "15px 0",
      borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
      <div style={{ display: "flex", gap: 40, animation: "marquee 24s linear infinite", width: "max-content" }}>
        {arr.map((item, i) => (
          <span key={i} style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: 3,
            color: C.textMid, textTransform: "uppercase", whiteSpace: "nowrap" }}>
            {item}<span style={{ color: C.border, margin: "0 6px" }}>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
//  SPHERE  — Fibonacci-lattice particle globe
// ─────────────────────────────────────────────────────────────
const Sphere = ({ size }) => {
  const { dark } = useTheme();
  const canvas   = useRef();
  const raf      = useRef();
  const rotY     = useRef(0);
  const rotX     = useRef(0);
  const autoA    = useRef(0);
  const bobA     = useRef(0);
  const mouse    = useRef({ x: null, y: null, over: false });
  const pts      = useRef([]);

  const R   = size * 0.40;
  const N   = 240;
  const DPR = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 2);

  // Build lattice once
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
    const cvs = canvas.current;
    if (!cvs) return;

    cvs.width  = size * DPR;
    cvs.height = size * DPR;
    cvs.style.width  = size + "px";
    cvs.style.height = size + "px";
    const ctx = cvs.getContext("2d");
    ctx.scale(DPR, DPR);
    const cx = size / 2, cy = size / 2;

    // Warm muted tone — never harsh black
    const [dr, dg, db] = dark ? [185, 170, 154] : [144, 132, 118];
    const lc = (a) => `rgba(${dr},${dg},${db},${a})`;

    const onEnter = () => { mouse.current.over = true; };
    const onLeave = () => { mouse.current.over = false; mouse.current.x = null; };
    const onMove  = (e) => {
      const r = cvs.getBoundingClientRect();
      mouse.current.x = e.clientX - r.left;
      mouse.current.y = e.clientY - r.top;
    };
    cvs.addEventListener("mouseenter", onEnter);
    cvs.addEventListener("mouseleave", onLeave);
    cvs.addEventListener("mousemove",  onMove);

    const draw = () => {
      bobA.current  += 0.006;
      autoA.current += 0.0025;
      const bob = Math.sin(bobA.current) * 5;

      let tY, tX;
      if (mouse.current.over && mouse.current.x !== null) {
        tY = ((mouse.current.x - cx) / cx) * 1.1;
        tX = -((mouse.current.y - cy) / cy) * 0.75;
      } else {
        tY = autoA.current;
        tX = Math.sin(bobA.current * 0.38) * 0.16;
      }
      rotY.current += (tY - rotY.current) * 0.052;
      rotX.current += (tX - rotX.current) * 0.052;

      const cY = Math.cos(rotY.current), sY = Math.sin(rotY.current);
      const cX = Math.cos(rotX.current), sX = Math.sin(rotX.current);

      ctx.clearRect(0, 0, size, size);

      // Ambient glow
      const g0 = ctx.createRadialGradient(cx, cy + bob, 0, cx, cy + bob, R * 1.18);
      g0.addColorStop(0, dark ? "rgba(188,172,154,0.10)" : "rgba(155,142,126,0.07)");
      g0.addColorStop(1, "transparent");
      ctx.fillStyle = g0;
      ctx.beginPath(); ctx.arc(cx, cy + bob, R * 1.18, 0, Math.PI * 2); ctx.fill();

      // Project
      const proj = pts.current.map(p => {
        const x1 = p.x * cY - p.z * sY;
        const z1 = p.x * sY + p.z * cY;
        const y2 = p.y * cX - z1 * sX;
        const z2 = p.y * sX + z1 * cX;
        const pr = (z2 + 2.1) / 3.1;
        return { sx: cx + x1 * R * pr, sy: cy + bob + y2 * R * pr, z: z2, pr };
      });

      // Lines — front hemisphere only
      const front = proj.filter(p => p.z > 0).sort((a, b) => b.z - a.z).slice(0, 80);
      const ld = R * 0.27;
      for (let i = 0; i < front.length; i++) {
        for (let j = i + 1; j < front.length; j++) {
          const dx = front[i].sx - front[j].sx, dy = front[i].sy - front[j].sy;
          const d  = Math.sqrt(dx * dx + dy * dy);
          if (d < ld) {
            ctx.strokeStyle = lc((1 - d / ld) * 0.08 * front[i].pr);
            ctx.lineWidth = 0.45;
            ctx.beginPath();
            ctx.moveTo(front[i].sx, front[i].sy);
            ctx.lineTo(front[j].sx, front[j].sy);
            ctx.stroke();
          }
        }
      }

      // Dots — back to front
      proj.sort((a, b) => a.z - b.z).forEach(p => {
        const f     = p.z > 0;
        const alpha = f ? 0.07 + p.pr * 0.40 : 0.015 + p.pr * 0.04;
        const rad   = f ? 0.65 + p.pr * 1.45 : 0.28 + p.pr * 0.36;

        if (f && p.z > 0.5) {
          const hl = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, rad * 2.8);
          hl.addColorStop(0, lc(alpha * 0.28)); hl.addColorStop(1, "transparent");
          ctx.fillStyle = hl;
          ctx.beginPath(); ctx.arc(p.sx, p.sy, rad * 2.8, 0, Math.PI * 2); ctx.fill();
        }

        ctx.fillStyle = lc(alpha);
        ctx.beginPath(); ctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2); ctx.fill();
      });

      // Ghost ring
      ctx.beginPath(); ctx.arc(cx, cy + bob, R, 0, Math.PI * 2);
      ctx.strokeStyle = lc(0.05); ctx.lineWidth = 0.7; ctx.stroke();

      raf.current = requestAnimationFrame(draw);
    };

    raf.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf.current);
      cvs.removeEventListener("mouseenter", onEnter);
      cvs.removeEventListener("mouseleave", onLeave);
      cvs.removeEventListener("mousemove",  onMove);
    };
  }, [dark, size, R, DPR]);

  return (
    <canvas ref={canvas}
      style={{ display: "block", cursor: "crosshair", flexShrink: 0 }} />
  );
};

// ─────────────────────────────────────────────────────────────
//  NAV
// ─────────────────────────────────────────────────────────────
const Nav = ({ active, scrollTo }) => {
  const { C } = useTheme();
  const bp = useBreakpoint();
  const [open, setOpen]       = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const link = (s) => (
    <div key={s} data-hover onClick={() => { scrollTo(s); setOpen(false); }}
      style={{
        fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 3,
        color: active === s ? C.text : C.textMid, cursor: "pointer",
        textTransform: "uppercase",
        borderBottom: active === s ? `1px solid ${C.text}` : "1px solid transparent",
        paddingBottom: 2, transition: "color 0.18s",
      }}
      onMouseEnter={e => e.currentTarget.style.color = C.text}
      onMouseLeave={e => e.currentTarget.style.color = active === s ? C.text : C.textMid}>
      {s}
    </div>
  );

  const px = bp === "mobile" ? "0 20px" : bp === "tablet" ? "0 32px" : "0 56px";

  return (
    <>
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 300,
        height: 60, display: "flex", alignItems: "center",
        justifyContent: "space-between", padding: px,
        background: C.bgNav, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
        borderBottom: `1px solid ${scrolled ? C.border : "transparent"}`,
        transition: "border-color 0.3s, background 0.4s",
      }}>
        <div data-hover onClick={() => scrollTo("home")}
          style={{ fontFamily: "'DM Mono', monospace", fontSize: 15, fontWeight: 700,
            letterSpacing: 3, color: C.text, cursor: "pointer",
            textTransform: "uppercase", transition: "color 0.4s" }}>
          DR4FT
        </div>

        {/* Desktop & tablet nav */}
        {bp !== "mobile" && (
          <div style={{ display: "flex", gap: bp === "tablet" ? 22 : 32, alignItems: "center" }}>
            {SECTIONS.map(link)}
            <ThemeToggle />
          </div>
        )}

        {/* Mobile: toggle + hamburger */}
        {bp === "mobile" && (
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <ThemeToggle />
            <button onClick={() => setOpen(o => !o)}
              style={{ background: "none", border: "none", cursor: "pointer",
                display: "flex", flexDirection: "column", gap: 5, padding: 4 }}>
              {[
                open ? "rotate(45deg) translate(4.5px,4.5px)" : "none",
                open ? "scaleX(0)" : "none",
                open ? "rotate(-45deg) translate(4px,-4px)" : "none",
              ].map((t, i) => (
                <span key={i} style={{ display: "block", width: 20, height: 1.5,
                  background: C.text, transition: "all 0.26s", transform: t,
                  opacity: i === 1 && open ? 0 : 1 }} />
              ))}
            </button>
          </div>
        )}
      </nav>

      {/* Mobile drawer */}
      {bp === "mobile" && open && (
        <div style={{
          position: "fixed", top: 60, left: 0, right: 0, zIndex: 299,
          background: C.bgNav, backdropFilter: "blur(20px)",
          borderBottom: `1px solid ${C.border}`,
        }}>
          {SECTIONS.map(s => (
            <div key={s} onClick={() => { scrollTo(s); setOpen(false); }}
              style={{
                fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: 3,
                color: active === s ? C.text : C.textMid,
                padding: "16px 22px", textTransform: "uppercase",
                borderBottom: `1px solid ${C.border}`, cursor: "pointer",
              }}>
              {s}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

// ─────────────────────────────────────────────────────────────
//  HOME
// ─────────────────────────────────────────────────────────────
const HomeSection = ({ scrollTo }) => {
  const { C } = useTheme();
  const bp = useBreakpoint();
  const [tick, setTick] = useState(0);
  const [fade, setFade] = useState(true);
  const roles = ["Cybersecurity Student", "Front-End Developer", "UI/UX Designer", "CTF Competitor"];

  useEffect(() => {
    const id = setInterval(() => {
      setFade(false);
      setTimeout(() => { setTick(t => t + 1); setFade(true); }, 300);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  const isMob = bp === "mobile";
  const isTab = bp === "tablet";

  // Sphere size per breakpoint
  const sphereSize = isMob ? 240 : isTab ? 300 : 380;

  // Name font — fluid but capped so it never overflows on any width
  const nameFontSize = isMob ? "clamp(42px,10.5vw,62px)" : isTab ? "clamp(52px,8.5vw,78px)" : "clamp(60px,6.8vw,96px)";

  const sectionPad = isMob ? "80px 20px 60px" : isTab ? "80px 32px 60px" : "80px 56px 60px";

  return (
    <section id="home" style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: isMob ? "column" : "row",
      alignItems: isMob ? "flex-start" : "center",
      justifyContent: isMob ? "flex-start" : "space-between",
      padding: sectionPad,
      gap: isMob ? 28 : isTab ? 32 : 56,
      position: "relative",
      overflow: "hidden",
    }}>

      {/* ── Text column ── */}
      <div style={{ flex: isMob ? "0 0 auto" : "1 1 0", minWidth: 0, width: isMob ? "100%" : undefined }}>

        <FadeIn delay={0}>
          <MicroLabel mb={14}>Portfolio — 2026</MicroLabel>
        </FadeIn>

        <FadeIn delay={70}>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: nameFontSize,
            fontWeight: 400, lineHeight: 0.94, color: C.text, letterSpacing: -2,
            transition: "color 0.4s" }}>
            Shaloam
          </h1>
        </FadeIn>
        <FadeIn delay={130}>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: nameFontSize,
            fontWeight: 700, fontStyle: "italic", lineHeight: 0.94, color: C.text,
            letterSpacing: -2, marginBottom: 22, transition: "color 0.4s" }}>
            Aaron.
          </h1>
        </FadeIn>

        <FadeIn delay={200}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18, minHeight: 20 }}>
            <span style={{ display: "block", width: 18, height: 1, background: C.borderDark, flexShrink: 0 }} />
            <span style={{
              fontFamily: "'DM Mono', monospace", fontSize: isMob ? 9 : 11,
              color: C.textMid, letterSpacing: 2, textTransform: "uppercase",
              opacity: fade ? 1 : 0, transition: "opacity 0.3s",
            }}>
              {roles[tick % roles.length]}
            </span>
          </div>
        </FadeIn>

        <FadeIn delay={270}>
          <p style={{
            fontFamily: "'DM Sans', sans-serif", fontSize: isMob ? 13 : 14,
            lineHeight: 1.95, color: C.textMid, maxWidth: 360,
            marginBottom: 28, fontWeight: 300, transition: "color 0.4s",
          }}>
            Cybersecurity engineering undergraduate based in Chennai, India.
            I build interfaces, break systems, and design with purpose.
          </p>
        </FadeIn>

        <FadeIn delay={340}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button data-hover onClick={() => scrollTo("work")}
              style={{ background: C.text, color: C.bg, border: "none",
                padding: "11px 24px", fontFamily: "'DM Mono', monospace",
                fontSize: 10, letterSpacing: 3, cursor: "pointer",
                textTransform: "uppercase", borderRadius: 7, transition: "opacity 0.22s" }}
              onMouseEnter={e => e.currentTarget.style.opacity = "0.68"}
              onMouseLeave={e => e.currentTarget.style.opacity = "1"}>
              View Work
            </button>
            <button data-hover onClick={() => scrollTo("contact")}
              style={{ background: "transparent", color: C.text,
                border: `1px solid ${C.borderDark}`, padding: "11px 24px",
                fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 3,
                cursor: "pointer", textTransform: "uppercase", borderRadius: 7, transition: "all 0.22s" }}
              onMouseEnter={e => { e.currentTarget.style.background = C.text; e.currentTarget.style.color = C.bg; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.text; }}>
              Contact
            </button>
          </div>
        </FadeIn>

        {/* Stats — hidden on mobile to save space */}
        {!isMob && (
          <FadeIn delay={420}>
            <div style={{ marginTop: 44, display: "flex", gap: 28, flexWrap: "wrap" }}>
              {[{ n: 3, s: "+", label: "Certifications" }, { n: 4, s: "+", label: "Projects" }, { n: 1, s: "", label: "Internship" }].map(({ n, s, label }) => (
                <div key={label}>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 26,
                    fontWeight: 700, color: C.text, lineHeight: 1, transition: "color 0.4s" }}>
                    <Counter to={n} suffix={s} />
                  </div>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 8,
                    letterSpacing: 3, color: C.textMid, textTransform: "uppercase", marginTop: 4 }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </FadeIn>
        )}
      </div>

      {/* ── Sphere column ── */}
      {isMob ? (
        /* Mobile: sphere below text, full width centered */
        <div style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <FadeIn delay={160}>
            <Sphere size={sphereSize} />
          </FadeIn>
        </div>
      ) : (
        /* Tablet / desktop: sphere right-side, vertically centered */
        <FadeIn delay={160} style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Sphere size={sphereSize} />
        </FadeIn>
      )}

      {/* Scroll indicator */}
      <div style={{
        position: "absolute", bottom: 20, left: "50%",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
        animation: "scrollBounce 2.2s ease-in-out infinite",
        transform: "translateX(-50%)",
      }}>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 7,
          letterSpacing: 3, color: C.warm, textTransform: "uppercase" }}>scroll</span>
        <div style={{ width: 1, height: 22, background: `linear-gradient(to bottom, ${C.textMid}, transparent)` }} />
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────
//  ABOUT
// ─────────────────────────────────────────────────────────────
const AboutSection = () => {
  const { C } = useTheme();
  const bp = useBreakpoint();
  const isMob = bp === "mobile";
  const isDsk = bp === "desktop";
  const px = isMob ? "20px" : bp === "tablet" ? "32px" : "56px";

  const skills = [
    { cat: "Languages & Web",      items: ["HTML5 (Basics)", "CSS3 (Basics)", "JavaScript (Basics)", "SQL (Basics)"] },
    { cat: "Design & Prototyping", items: ["Figma", "Framer", "Responsive Design", "Mobile-First"] },
    { cat: "Developer Tools",      items: ["Git", "GitHub", "VS Code", "WordPress"] },
    { cat: "Cybersecurity",        items: ["Security Fundamentals", "OSINT", "CTF Competitions"] },
  ];
  const strengths = ["Analytical Mindset", "Fast Learner", "Collaboration", "Time Management", "Communicator", "Curiosity"];
  const certs = [
    { org: "Deloitte", name: "Cyber Job Simulation" },
    { org: "Google",   name: "Foundations of UX Design" },
    { org: "Novitech", name: "UI/UX Design" },
  ];

  return (
    <section id="about" style={{ padding: `72px ${px}` }}>

      <FadeIn><MicroLabel>About</MicroLabel><SecHeading>Who I Am</SecHeading></FadeIn>

      {/* Two-column grid on desktop, single on mobile/tablet */}
      <div style={{
        display: "grid",
        gridTemplateColumns: isDsk ? "1fr 1fr" : "1fr",
        gap: isDsk ? 52 : 32,
        marginBottom: 44,
      }}>

        {/* Col 1 — bio + education */}
        <FadeIn delay={60}>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, lineHeight: 2,
            color: C.textMid, fontWeight: 300, marginBottom: 16 }}>
            I'm a Cybersecurity Engineering undergraduate at New Prince Shri Bhavani College of Engineering
            and Technology, Chennai, graduating in 2027. I sit at the intersection of security, design, and development.
          </p>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, lineHeight: 2,
            color: C.textMid, fontWeight: 300, marginBottom: 26 }}>
            My internship at iStudio Technologies gave me hands-on front-end experience.
            Outside the classroom, I compete in CTF challenges and design high-fidelity interfaces.
          </p>
          <HR style={{ marginBottom: 20 }} />
          <MicroLabel>Education</MicroLabel>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Card>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, color: C.text, marginBottom: 5 }}>
                B.E. Computer Science &amp; Engineering
              </div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: C.textMid, marginBottom: 3 }}>
                Cybersecurity Specialisation · CGPA 7.2/10
              </div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: C.warm }}>
                New Prince Shri Bhavani College
              </div>
            </Card>
            <Card>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, color: C.text, marginBottom: 5 }}>
                Higher Secondary Certificate
              </div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: C.textMid }}>
                State Board · Aggregate 72%
              </div>
            </Card>
          </div>
        </FadeIn>

        {/* Col 2 — skills + strengths */}
        <FadeIn delay={120}>
          <MicroLabel>Skills</MicroLabel>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 28 }}>
            {skills.map((s, i) => (
              <div key={s.cat}>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: 2,
                  color: C.text, marginBottom: 8, textTransform: "uppercase" }}>
                  {s.cat}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                  {s.items.map(item => <Tag key={item}>{item}</Tag>)}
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
                  style={{
                    fontFamily: "'DM Sans', sans-serif", fontSize: 12,
                    color: h ? C.bg : C.textMid, padding: "5px 11px",
                    background: h ? C.text : C.bgCard,
                    border: `1px solid ${h ? C.text : C.border}`,
                    borderRadius: 6, transition: "all 0.2s", cursor: "default",
                    transform: h ? "translateY(-1px)" : "none",
                  }}>
                  {s}
                </span>
              );
            })}
          </div>
        </FadeIn>
      </div>

      {/* Marquee */}
      <FadeIn delay={150}>
        <Marquee items={["Cybersecurity", "UI/UX Design", "Front-End Dev", "CTF Competitions", "Figma", "Framer", "Chennai", "iStudio"]} />
      </FadeIn>

      {/* Certifications */}
      <FadeIn delay={200}>
        <div style={{ marginTop: 36 }}>
          <MicroLabel>Certifications</MicroLabel>
          <div style={{
            display: "grid",
            gridTemplateColumns: isMob ? "1fr" : bp === "tablet" ? "1fr 1fr" : "repeat(3,1fr)",
            gap: 8,
          }}>
            {certs.map((c, i) => (
              <FadeIn key={c.name} delay={i * 60}>
                <Card>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: C.textMid,
                    letterSpacing: 2, marginBottom: 7, textTransform: "uppercase" }}>{c.org}</div>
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
  const { C } = useTheme();
  const bp = useBreakpoint();
  const isMob = bp === "mobile";
  const px = isMob ? "20px" : bp === "tablet" ? "32px" : "56px";
  const [hov, setHov] = useState(null);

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
      desc: "Developed responsive web pages, integrated third-party APIs, and resolved 10+ front-end bugs across major browsers.",
      tags: ["HTML5", "CSS3", "JavaScript", "API Integration", "QA"] },
  ];

  return (
    <section id="work" style={{ padding: `72px ${px}` }}>
      <FadeIn><MicroLabel>Work</MicroLabel><SecHeading>Selected Projects</SecHeading></FadeIn>

      {projects.map((p, i) => (
        <FadeIn key={p.id} delay={i * 50}>
          <div
            onMouseEnter={() => !isMob && setHov(i)}
            onMouseLeave={() => !isMob && setHov(null)}
            style={{
              borderTop: `1px solid ${C.border}`,
              display: "grid",
              gridTemplateColumns: isMob ? "28px 1fr" : "44px 1fr auto",
              gap: isMob ? 12 : 20,
              alignItems: "start",
              padding: hov === i
                ? "26px 12px"
                : isMob ? "20px 0" : "24px 0",
              marginLeft:  hov === i ? -12 : 0,
              marginRight: hov === i ? -12 : 0,
              background: hov === i ? C.bgCard : "transparent",
              borderRadius: hov === i ? 9 : 0,
              transition: "all 0.18s ease",
            }}>

            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 9,
              color: C.warm, letterSpacing: 1, paddingTop: 2 }}>{p.id}</span>

            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline",
                justifyContent: "space-between", gap: 6, marginBottom: 6 }}>
                <h3 style={{ fontFamily: "'Playfair Display', serif",
                  fontSize: isMob ? 16 : 19, fontWeight: 500, color: C.text,
                  letterSpacing: -0.3, transition: "color 0.4s" }}>
                  {p.title}
                </h3>
                {isMob && (
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 8,
                    color: C.textMid, letterSpacing: 2, textTransform: "uppercase", whiteSpace: "nowrap" }}>
                    {p.cat}
                  </span>
                )}
              </div>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, lineHeight: 1.8,
                color: C.textMid, fontWeight: 300, marginBottom: 10 }}>{p.desc}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {p.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </div>

            {!isMob && (
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 8,
                color: C.textMid, letterSpacing: 2, textTransform: "uppercase",
                paddingTop: 2, whiteSpace: "nowrap" }}>
                {p.cat}
              </span>
            )}
          </div>
          {i === projects.length - 1 && <HR />}
        </FadeIn>
      ))}

      {/* Stats grid */}
      <FadeIn delay={240}>
        <div style={{
          marginTop: 40,
          display: "grid",
          gridTemplateColumns: isMob ? "1fr 1fr" : "repeat(4,1fr)",
          gap: 8,
        }}>
          {[{ n: 4, label: "Projects" }, { n: 3, label: "Certifications" }, { n: 10, s: "+", label: "Bugs Fixed" }, { n: 2, label: "CTF Categories" }]
            .map(({ n, s = "", label }) => (
              <Card key={label} style={{ textAlign: "center", padding: "18px 10px" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28,
                  fontWeight: 700, color: C.text, lineHeight: 1, marginBottom: 5,
                  transition: "color 0.4s" }}>
                  <Counter to={n} suffix={s} />
                </div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 8,
                  letterSpacing: 2, color: C.textMid, textTransform: "uppercase" }}>
                  {label}
                </div>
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
  const { C } = useTheme();
  const bp = useBreakpoint();
  const isMob = bp === "mobile";
  const isDsk = bp === "desktop";
  const px = isMob ? "20px" : bp === "tablet" ? "32px" : "56px";
  const [form, setForm]       = useState({ name: "", email: "", msg: "" });
  const [sent, setSent]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(null);

  const send = () => {
    if (!form.name || !form.email || !form.msg) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setSent(true); }, 1600);
  };

  const inp = (k) => ({
    width: "100%", background: "transparent", border: "none",
    borderBottom: `1px solid ${focused === k ? C.text : C.border}`,
    color: C.text, fontFamily: "'DM Sans', sans-serif", fontSize: 14,
    padding: "10px 0", outline: "none", letterSpacing: 0.3,
    fontWeight: 300, transition: "border-color 0.18s",
  });

  return (
    <section id="contact" style={{ padding: `72px ${px} 60px` }}>
      <FadeIn>
        <MicroLabel>Contact</MicroLabel>
        <SecHeading>Let's Talk</SecHeading>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: C.textMid,
          fontWeight: 300, marginBottom: 40, maxWidth: 340, lineHeight: 1.9 }}>
          Open to internships, collaborations, and interesting problems. Drop a message.
        </p>
      </FadeIn>

      <div style={{
        display: "grid",
        gridTemplateColumns: isDsk ? "1fr 1fr" : "1fr",
        gap: isDsk ? 52 : 40,
      }}>

        {/* Form */}
        <FadeIn delay={60}>
          {sent ? (
            <div style={{ paddingTop: 32 }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 24,
                color: C.text, marginBottom: 12, fontStyle: "italic" }}>Message sent.</div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14,
                color: C.textMid, lineHeight: 1.85 }}>
                Thanks for reaching out. I'll get back to you shortly.
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              {[{ k: "name", label: "Your Name", type: "text" }, { k: "email", label: "Your Email", type: "email" }].map(f => (
                <div key={f.k}>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 8, letterSpacing: 3,
                    color: focused === f.k ? C.text : C.textMid, marginBottom: 5,
                    textTransform: "uppercase", transition: "color 0.18s" }}>{f.label}</div>
                  <input type={f.type} value={form[f.k]}
                    onChange={e => setForm(p => ({ ...p, [f.k]: e.target.value }))}
                    onFocus={() => setFocused(f.k)} onBlur={() => setFocused(null)}
                    style={inp(f.k)} />
                </div>
              ))}
              <div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 8, letterSpacing: 3,
                  color: focused === "msg" ? C.text : C.textMid, marginBottom: 5,
                  textTransform: "uppercase", transition: "color 0.18s" }}>Message</div>
                <textarea value={form.msg}
                  onChange={e => setForm(p => ({ ...p, msg: e.target.value }))}
                  rows={5} onFocus={() => setFocused("msg")} onBlur={() => setFocused(null)}
                  style={{ ...inp("msg"), resize: "none", display: "block" }} />
              </div>
              <button data-hover onClick={send}
                style={{ alignSelf: "flex-start", background: C.text, color: C.bg,
                  border: "none", padding: "11px 28px", borderRadius: 7,
                  fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 3,
                  cursor: "pointer", textTransform: "uppercase",
                  opacity: loading ? 0.6 : 1, transition: "opacity 0.25s" }}
                onMouseEnter={e => e.currentTarget.style.opacity = "0.68"}
                onMouseLeave={e => e.currentTarget.style.opacity = loading ? "0.6" : "1"}>
                {loading ? "Sending..." : "Send Message"}
              </button>
            </div>
          )}
        </FadeIn>

        {/* Links + location */}
        <FadeIn delay={120}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {[
              { label: "Email",    val: "shaloamaaron@gmail.com",       href: "mailto:shaloamaaron@gmail.com" },
              { label: "LinkedIn", val: "linkedin.com/in/shaloamaaron", href: "https://www.linkedin.com/in/shaloamaaron" },
            ].map((l, i, arr) => {
              const [h, setH] = useState(false);
              return (
                <a key={l.label} href={l.href} target="_blank" rel="noreferrer" data-hover
                  onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
                  style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    flexWrap: "wrap", gap: 8, padding: "17px 10px",
                    borderTop: `1px solid ${C.border}`,
                    ...(i === arr.length - 1 ? { borderBottom: `1px solid ${C.border}` } : {}),
                    borderRadius: 7, background: h ? C.bgCard : "transparent",
                    transition: "background 0.16s", textDecoration: "none",
                  }}>
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 8,
                    letterSpacing: 3, color: C.textMid, textTransform: "uppercase" }}>{l.label}</span>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13,
                    color: C.text, fontWeight: 300 }}>{l.val}</span>
                </a>
              );
            })}
            <Card style={{ marginTop: 18 }}>
              <MicroLabel mb={6}>Location</MicroLabel>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18,
                color: C.text, marginBottom: 5 }}>Chennai, India</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 8,
                color: C.warm, letterSpacing: 2 }}>Available for remote &amp; on-site internships</div>
            </Card>
          </div>
        </FadeIn>
      </div>
    </section>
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

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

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
      <div style={{
        background: C.bg, minHeight: "100vh", color: C.text,
        cursor: bp === "desktop" ? "none" : "auto",
        overflowX: "hidden", transition: "background 0.4s, color 0.4s",
      }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,700&family=DM+Sans:wght@300;400;500&family=DM+Mono:wght@400;500&display=swap');
          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
          html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
          body { overflow-x: hidden; -webkit-font-smoothing: antialiased; }
          ::selection { background: ${C.selBg}; color: ${C.selColor}; }
          ::-webkit-scrollbar { width: 3px; }
          ::-webkit-scrollbar-track { background: ${C.bg}; }
          ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 2px; }
          input, textarea { color: ${C.text} !important; background: transparent !important; -webkit-appearance: none; border-radius: 0; }
          input::placeholder, textarea::placeholder { color: ${C.warm}; }
          a { text-decoration: none; }
          section { border-bottom: 1px solid ${C.border}; }
          @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
          @keyframes scrollBounce {
            0%, 100% { transform: translateX(-50%) translateY(0); }
            50%       { transform: translateX(-50%) translateY(6px); }
          }
        `}</style>

        <ElegantCursor />
        <Nav active={active} scrollTo={scrollTo} />

        <main style={{ paddingTop: 60 }}>
          <HomeSection scrollTo={scrollTo} />
          <AboutSection />
          <WorkSection />
          <ContactSection />
        </main>

        <footer style={{
          padding: `16px ${px}`, display: "flex", justifyContent: "space-between",
          flexWrap: "wrap", gap: 6, fontFamily: "'DM Mono', monospace", fontSize: 8,
          color: C.warm, letterSpacing: 2, borderTop: `1px solid ${C.border}`,
        }}>
          <span>© 2026 Shaloam Aaron</span>
          <span>DR4FT</span>
          <span>Open to Internships</span>
        </footer>
      </div>
    </ThemeCtx.Provider>
  );
}
