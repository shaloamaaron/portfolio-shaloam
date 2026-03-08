import { useState, useEffect, useRef, createContext, useContext } from "react";

// ── THEME ─────────────────────────────────────────────────────────────────────
const LIGHT = {
  bg: "#f5f2ee", bgCard: "#ede9e3", bgNav: "rgba(245,242,238,0.93)",
  text: "#1a1714", textMid: "#6b6560", warm: "#b8b0a6",
  border: "#e0d9d0", borderDark: "#c8bfb4",
  scrollThumb: "#e0d9d0", scrollTrack: "#f5f2ee",
  selBg: "#1a1714", selColor: "#f5f2ee",
};
const DARK = {
  bg: "#0e0d0c", bgCard: "#191714", bgNav: "rgba(14,13,12,0.95)",
  text: "#f0ebe4", textMid: "#6a6460", warm: "#3a3530",
  border: "#252220", borderDark: "#2e2b27",
  scrollThumb: "#252220", scrollTrack: "#0e0d0c",
  selBg: "#f0ebe4", selColor: "#0e0d0c",
};

const ThemeCtx = createContext({ C: LIGHT, dark: false, toggle: () => {} });
const useTheme = () => useContext(ThemeCtx);

const PAGES = ["HOME", "ABOUT", "WORK", "CONTACT"];

// Shared spacing tokens — everything derived from these
const SP = {
  pagePad: "0px 64px",          // horizontal page padding
  pageTop: "120px",             // top padding (below fixed nav)
  pageBottom: "96px",           // bottom padding
  sectionGap: "80px",           // vertical gap between sections
  cardPad: "24px 28px",         // padding inside cards
  cardGap: "12px",              // gap between cards in a grid
  colGap: "64px",               // gap between two-col grids
  rowPad: "36px 0",             // vertical padding for list rows
  tagGap: "8px",                // gap between tags
  labelMb: "12px",              // margin below section labels
  headMb: "48px",               // margin below page headings
  R: "8px",                     // border radius
};

// ── CURSOR ────────────────────────────────────────────────────────────────────
const ElegantCursor = () => {
  const { C } = useTheme();
  const dot = useRef({ x: -100, y: -100 });
  const ring = useRef({ x: -100, y: -100 });
  const dotEl = useRef();
  const ringEl = useRef();
  const raf = useRef();

  useEffect(() => {
    const onMove = (e) => { dot.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener("mousemove", onMove);
    const animate = () => {
      ring.current.x += (dot.current.x - ring.current.x) * 0.12;
      ring.current.y += (dot.current.y - ring.current.y) * 0.12;
      if (dotEl.current) { dotEl.current.style.left = dot.current.x - 4 + "px"; dotEl.current.style.top = dot.current.y - 4 + "px"; }
      if (ringEl.current) { ringEl.current.style.left = ring.current.x - 18 + "px"; ringEl.current.style.top = ring.current.y - 18 + "px"; }
      raf.current = requestAnimationFrame(animate);
    };
    raf.current = requestAnimationFrame(animate);
    return () => { window.removeEventListener("mousemove", onMove); cancelAnimationFrame(raf.current); };
  }, []);

  return (
    <>
      <div ref={dotEl} style={{ position: "fixed", width: 8, height: 8, borderRadius: "50%", background: C.text, pointerEvents: "none", zIndex: 99999, transition: "background 0.4s" }} />
      <div ref={ringEl} style={{ position: "fixed", width: 36, height: 36, borderRadius: "50%", border: `1.5px solid ${C.text}`, opacity: 0.28, pointerEvents: "none", zIndex: 99998, transition: "border-color 0.4s" }} />
    </>
  );
};

// ── THEME TOGGLE ──────────────────────────────────────────────────────────────
const ThemeToggle = () => {
  const { C, dark, toggle } = useTheme();
  return (
    <div onClick={toggle} title={dark ? "Switch to light" : "Switch to dark"} style={{ width: 40, height: 22, borderRadius: 11, background: dark ? C.borderDark : C.borderDark, position: "relative", cursor: "none", transition: "background 0.4s", flexShrink: 0, border: `1px solid ${C.border}` }}>
      <div style={{ position: "absolute", top: 3, left: dark ? 20 : 3, width: 14, height: 14, borderRadius: "50%", background: C.text, transition: "left 0.32s cubic-bezier(0.4,0,0.2,1), background 0.4s" }} />
    </div>
  );
};

// ── SHARED UI ─────────────────────────────────────────────────────────────────
const Line = ({ style = {} }) => {
  const { C } = useTheme();
  return <div style={{ height: 1, background: C.border, width: "100%", transition: "background 0.4s", ...style }} />;
};

const Tag = ({ children }) => {
  const { C } = useTheme();
  return (
    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 2, color: C.textMid, border: `1px solid ${C.border}`, padding: "5px 11px", textTransform: "uppercase", borderRadius: SP.R, transition: "all 0.4s", display: "inline-block" }}>
      {children}
    </span>
  );
};

const Label = ({ children, style = {} }) => {
  const { C } = useTheme();
  return <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 4, color: C.textMid, textTransform: "uppercase", marginBottom: SP.labelMb, transition: "color 0.4s", ...style }}>{children}</div>;
};

const PageHeading = ({ children, style = {} }) => {
  const { C } = useTheme();
  return <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(38px, 5.5vw, 68px)", fontWeight: 400, letterSpacing: -1, lineHeight: 1.05, color: C.text, marginBottom: SP.headMb, transition: "color 0.4s", ...style }}>{children}</h2>;
};

const Card = ({ children, style = {} }) => {
  const { C } = useTheme();
  return (
    <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: SP.R, padding: SP.cardPad, transition: "all 0.4s", ...style }}>
      {children}
    </div>
  );
};

const FadeIn = ({ children, delay = 0, style = {} }) => {
  const ref = useRef();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.08 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(18px)", transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`, ...style }}>
      {children}
    </div>
  );
};

// ── HOME ──────────────────────────────────────────────────────────────────────
const HomePage = ({ goTo }) => {
  const { C } = useTheme();
  const [tick, setTick] = useState(0);
  const [fade, setFade] = useState(true);
  const roles = ["Cybersecurity Student", "Front-End Developer", "UI/UX Designer", "CTF Competitor"];

  useEffect(() => {
    const id = setInterval(() => {
      setFade(false);
      setTimeout(() => { setTick(t => t + 1); setFade(true); }, 340);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", padding: `${SP.pageTop} 64px ${SP.pageBottom}`, position: "relative" }}>

      <FadeIn delay={0}>
        <Label style={{ marginBottom: "40px" }}>Portfolio — 2025</Label>
      </FadeIn>

      <FadeIn delay={100}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(56px, 10vw, 116px)", fontWeight: 400, lineHeight: 0.95, color: C.text, letterSpacing: -3, transition: "color 0.4s" }}>
          Shaloam
        </h1>
      </FadeIn>
      <FadeIn delay={170}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(56px, 10vw, 116px)", fontWeight: 700, fontStyle: "italic", lineHeight: 0.95, color: C.text, letterSpacing: -3, marginBottom: "40px", transition: "color 0.4s" }}>
          Aaron.
        </h1>
      </FadeIn>

      <FadeIn delay={250}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "36px" }}>
          <div style={{ width: 28, height: 1, background: C.borderDark, transition: "background 0.4s", flexShrink: 0 }} />
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: C.textMid, letterSpacing: 2, minWidth: 280, textTransform: "uppercase", opacity: fade ? 1 : 0, transition: "opacity 0.34s ease, color 0.4s" }}>
            {roles[tick % roles.length]}
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={330}>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, lineHeight: 1.9, color: C.textMid, maxWidth: 400, marginBottom: "48px", fontWeight: 300, transition: "color 0.4s" }}>
          Cybersecurity engineering undergraduate based in Chennai, India.
          I build interfaces, break systems, and design with purpose.
        </p>
      </FadeIn>

      <FadeIn delay={410}>
        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={() => goTo("WORK")} style={{ background: C.text, color: C.bg, border: "none", padding: "13px 32px", fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 3, cursor: "none", textTransform: "uppercase", borderRadius: SP.R, transition: "all 0.4s" }}
            onMouseEnter={e => e.currentTarget.style.opacity = "0.72"}
            onMouseLeave={e => e.currentTarget.style.opacity = "1"}>
            View Work
          </button>
          <button onClick={() => goTo("CONTACT")} style={{ background: "transparent", color: C.text, border: `1px solid ${C.borderDark}`, padding: "13px 32px", fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 3, cursor: "none", textTransform: "uppercase", borderRadius: SP.R, transition: "all 0.3s" }}
            onMouseEnter={e => { e.currentTarget.style.background = C.text; e.currentTarget.style.color = C.bg; e.currentTarget.style.borderColor = C.text; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.text; e.currentTarget.style.borderColor = C.borderDark; }}>
            Contact
          </button>
        </div>
      </FadeIn>

      {/* Bottom strip */}
      <div style={{ position: "absolute", bottom: "40px", left: "64px", right: "64px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        {["Chennai, India", "B.E. CSE (Cybersecurity) · 2023–2027", "Open to Internships"].map(t => (
          <div key={t} style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: C.warm, letterSpacing: 2, transition: "color 0.4s" }}>{t}</div>
        ))}
      </div>
    </div>
  );
};

// ── ABOUT ─────────────────────────────────────────────────────────────────────
const AboutPage = () => {
  const { C } = useTheme();
  const skills = [
    { cat: "Languages & Web",    items: ["HTML5 (Basics)", "CSS3 (Basics)", "JavaScript (Basics)", "SQL (Basics)"] },
    { cat: "Design & Prototyping", items: ["Figma", "Framer", "Responsive Design", "Mobile-First"] },
    { cat: "Developer Tools",    items: ["Git", "GitHub", "VS Code", "WordPress"] },
    { cat: "Cybersecurity",      items: ["Security Fundamentals", "OSINT", "CTF — Web, Crypto, Forensics"] },
  ];
  const strengths = ["Analytical Mindset", "Fast Learner", "Cross-Functional Collaboration", "Disciplined Time Management", "Effective Communicator", "Intellectual Curiosity"];
  const certs = [
    { org: "Deloitte", name: "Cyber Job Simulation" },
    { org: "Google",   name: "Foundations of UX Design" },
    { org: "Novitech", name: "UI/UX Design" },
  ];

  return (
    <div style={{ padding: `${SP.pageTop} 64px ${SP.pageBottom}` }}>

      {/* Heading */}
      <FadeIn>
        <Label>About</Label>
        <PageHeading>Who I Am</PageHeading>
      </FadeIn>

      {/* Two-col: Bio + Skills */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: SP.colGap, marginBottom: SP.sectionGap }}>

        {/* Left — Bio + Education */}
        <FadeIn delay={80}>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, lineHeight: 2, color: C.textMid, fontWeight: 300, marginBottom: "28px", transition: "color 0.4s" }}>
            I'm a Cybersecurity Engineering undergraduate at New Prince Shri Bhavani College of Engineering and Technology, Chennai, graduating in 2027. I sit at the intersection of security, design, and development — comfortable analysing systems and building clean interfaces.
          </p>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, lineHeight: 2, color: C.textMid, fontWeight: 300, marginBottom: "36px", transition: "color 0.4s" }}>
            My internship at iStudio Technologies gave me hands-on front-end experience on real-world projects. Outside the classroom, I compete in CTF challenges and design high-fidelity interfaces that prioritise clarity and usability.
          </p>

          <Line style={{ marginBottom: "28px" }} />
          <Label>Education</Label>

          <div style={{ display: "flex", flexDirection: "column", gap: SP.cardGap }}>
            <Card>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, color: C.text, marginBottom: "6px", transition: "color 0.4s" }}>B.E. Computer Science & Engineering</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: C.textMid, marginBottom: "4px", transition: "color 0.4s" }}>Cybersecurity Specialisation · CGPA 7.2/10</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: C.warm, transition: "color 0.4s" }}>New Prince Shri Bhavani College · 2023–2027</div>
            </Card>
            <Card>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, color: C.text, marginBottom: "6px", transition: "color 0.4s" }}>Higher Secondary Certificate</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: C.textMid, marginBottom: "4px", transition: "color 0.4s" }}>State Board · Aggregate 72%</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: C.warm, transition: "color 0.4s" }}>2023</div>
            </Card>
          </div>
        </FadeIn>

        {/* Right — Skills + Strengths */}
        <FadeIn delay={160}>
          <Label>Skills</Label>
          <div style={{ display: "flex", flexDirection: "column", gap: "24px", marginBottom: SP.sectionGap }}>
            {skills.map((s, i) => (
              <div key={s.cat}>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 2, color: C.text, marginBottom: "10px", textTransform: "uppercase", transition: "color 0.4s" }}>{s.cat}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: SP.tagGap }}>
                  {s.items.map(item => <Tag key={item}>{item}</Tag>)}
                </div>
                {i < skills.length - 1 && <Line style={{ marginTop: "24px" }} />}
              </div>
            ))}
          </div>

          <Line style={{ marginBottom: "28px", marginTop: "8px" }} />
          <Label>Core Strengths</Label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: SP.tagGap }}>
            {strengths.map(s => (
              <div key={s} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.textMid, padding: "6px 14px", background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: SP.R, transition: "all 0.4s" }}>{s}</div>
            ))}
          </div>
        </FadeIn>
      </div>

      {/* Certifications */}
      <FadeIn delay={240}>
        <Line style={{ marginBottom: "36px" }} />
        <Label>Certifications</Label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: SP.cardGap }}>
          {certs.map(c => (
            <Card key={c.name}>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: C.textMid, letterSpacing: 2, marginBottom: "10px", textTransform: "uppercase", transition: "color 0.4s" }}>{c.org}</div>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, color: C.text, transition: "color 0.4s" }}>{c.name}</div>
            </Card>
          ))}
        </div>
      </FadeIn>
    </div>
  );
};

// ── WORK ──────────────────────────────────────────────────────────────────────
const WorkPage = () => {
  const { C } = useTheme();
  const [hovered, setHovered] = useState(null);

  const projects = [
    { id: "01", title: "Cybersecurity Practice Lab", cat: "Security", year: "2024–25",
      desc: "Competed in Capture The Flag (CTF) challenges spanning OSINT, web vulnerabilities, and cryptography. Maintained detailed write-ups of solutions and attack methodologies as a reusable knowledge base.",
      tags: ["CTF", "OSINT", "Cryptography", "Web Exploitation"] },
    { id: "02", title: "UI/UX Design Portfolio", cat: "Design", year: "2024–25",
      desc: "Designed multiple high-fidelity web interfaces in Figma and Framer, applying user-centred design principles and accessibility best practices. Iterated on layouts based on usability heuristics.",
      tags: ["Figma", "Framer", "UX Research", "Accessibility"] },
    { id: "03", title: "Personal Web Development Projects", cat: "Development", year: "2023–25",
      desc: "Built responsive, performance-optimised websites from scratch using HTML, CSS, and JavaScript. Applied mobile-first design patterns and semantic HTML to improve SEO readiness and accessibility.",
      tags: ["HTML5", "CSS3", "JavaScript", "Mobile-First"] },
    { id: "04", title: "iStudio Technologies Internship", cat: "Internship", year: "Jun–Jul 2025",
      desc: "Developed responsive web pages improving cross-device compatibility. Collaborated with senior developers, integrated third-party APIs, and resolved 10+ front-end bugs across Chrome, Firefox, and Safari.",
      tags: ["HTML5", "CSS3", "JavaScript", "API Integration", "QA"] },
  ];

  return (
    <div style={{ padding: `${SP.pageTop} 64px ${SP.pageBottom}` }}>
      <FadeIn>
        <Label>Work</Label>
        <PageHeading>Selected Projects</PageHeading>
      </FadeIn>

      <div style={{ display: "flex", flexDirection: "column" }}>
        {projects.map((p, i) => (
          <FadeIn key={p.id} delay={i * 70}>
            <div
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              style={{
                borderTop: `1px solid ${C.border}`,
                display: "grid", gridTemplateColumns: "64px 1fr 140px",
                gap: "40px", alignItems: "start", cursor: "none",
                transition: "all 0.22s ease",
                background: hovered === i ? C.bgCard : "transparent",
                margin: hovered === i ? "0 -20px" : "0",
                padding: hovered === i ? `${SP.rowPad.split(" ")[0]} 20px` : SP.rowPad,
                borderRadius: hovered === i ? SP.R : 0,
              }}>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: C.warm, letterSpacing: 2, paddingTop: 4, transition: "color 0.4s" }}>{p.id}</div>
              <div>
                <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 500, color: C.text, letterSpacing: -0.5, marginBottom: "12px", transition: "color 0.4s" }}>{p.title}</h3>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, lineHeight: 1.85, color: C.textMid, fontWeight: 300, maxWidth: 540, marginBottom: "16px", transition: "color 0.4s" }}>{p.desc}</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: SP.tagGap }}>{p.tags.map(t => <Tag key={t}>{t}</Tag>)}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: C.textMid, letterSpacing: 2, marginBottom: "8px", textTransform: "uppercase", transition: "color 0.4s" }}>{p.cat}</div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: C.warm, transition: "color 0.4s" }}>{p.year}</div>
              </div>
            </div>
            {i === projects.length - 1 && <Line />}
          </FadeIn>
        ))}
      </div>
    </div>
  );
};

// ── CONTACT ───────────────────────────────────────────────────────────────────
const ContactPage = () => {
  const { C } = useTheme();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const send = () => {
    if (!form.name || !form.email || !form.message) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setSent(true); }, 1800);
  };

  const inputBase = {
    width: "100%", background: "transparent", border: "none",
    borderBottom: `1px solid ${C.border}`, color: C.text,
    fontFamily: "'DM Sans', sans-serif", fontSize: 14,
    padding: "14px 0", outline: "none", letterSpacing: 0.4,
    fontWeight: 300, transition: "border-color 0.2s, color 0.4s",
  };

  const links = [
    { label: "Email",    val: "shaloamaaron@gmail.com",       href: "mailto:shaloamaaron@gmail.com" },
    { label: "LinkedIn", val: "linkedin.com/in/shaloamaaron", href: "https://www.linkedin.com/in/shaloamaaron" },
  ];

  return (
    <div style={{ padding: `${SP.pageTop} 64px ${SP.pageBottom}` }}>
      <FadeIn>
        <Label>Contact</Label>
        <PageHeading>Let's Talk</PageHeading>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: C.textMid, fontWeight: 300, marginBottom: SP.sectionGap, maxWidth: 380, lineHeight: 1.85, transition: "color 0.4s" }}>
          Open to internships, collaborations, and interesting problems. Drop a message.
        </p>
      </FadeIn>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: SP.colGap }}>

        {/* Form */}
        <FadeIn delay={80}>
          {sent ? (
            <div style={{ paddingTop: "48px" }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 30, color: C.text, marginBottom: "16px", fontStyle: "italic", transition: "color 0.4s" }}>Message sent.</div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: C.textMid, lineHeight: 1.85, transition: "color 0.4s" }}>Thanks for reaching out. I'll get back to you shortly.</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
              {[{ key: "name", label: "Your Name", type: "text" }, { key: "email", label: "Your Email", type: "email" }].map(f => (
                <div key={f.key}>
                  <Label style={{ marginBottom: "8px" }}>{f.label}</Label>
                  <input type={f.type} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} style={inputBase}
                    onFocus={e => e.target.style.borderBottomColor = C.text}
                    onBlur={e => e.target.style.borderBottomColor = C.border} />
                </div>
              ))}
              <div>
                <Label style={{ marginBottom: "8px" }}>Message</Label>
                <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} rows={5}
                  style={{ ...inputBase, resize: "none", display: "block" }}
                  onFocus={e => e.target.style.borderBottomColor = C.text}
                  onBlur={e => e.target.style.borderBottomColor = C.border} />
              </div>
              <button onClick={send} style={{ alignSelf: "flex-start", background: C.text, color: C.bg, border: "none", padding: "13px 36px", borderRadius: SP.R, fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 3, cursor: "none", textTransform: "uppercase", opacity: loading ? 0.6 : 1, transition: "all 0.4s" }}>
                {loading ? "Sending..." : "Send Message"}
              </button>
            </div>
          )}
        </FadeIn>

        {/* Links + Location */}
        <FadeIn delay={160}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {links.map((l, i) => (
              <a key={l.label} href={l.href} target="_blank" rel="noreferrer"
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px 16px", borderTop: `1px solid ${C.border}`, textDecoration: "none", borderRadius: SP.R, transition: "background 0.18s", ...(i === links.length - 1 ? { borderBottom: `1px solid ${C.border}` } : {}) }}
                onMouseEnter={e => e.currentTarget.style.background = C.bgCard}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 3, color: C.textMid, textTransform: "uppercase", transition: "color 0.4s" }}>{l.label}</span>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.text, fontWeight: 300, transition: "color 0.4s" }}>{l.val}</span>
              </a>
            ))}

            <Card style={{ marginTop: "28px" }}>
              <Label>Location</Label>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: C.text, marginBottom: "8px", transition: "color 0.4s" }}>Chennai, India</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: C.warm, letterSpacing: 2, transition: "color 0.4s" }}>Available for remote & on-site internships</div>
            </Card>
          </div>
        </FadeIn>
      </div>
    </div>
  );
};

// ── APP SHELL ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("HOME");
  const [transitioning, setTransitioning] = useState(false);
  const [dark, setDark] = useState(false);
  const C = dark ? DARK : LIGHT;

  const goTo = (dest) => {
    if (dest === page) return;
    setTransitioning(true);
    setTimeout(() => { setPage(dest); setTransitioning(false); window.scrollTo(0, 0); }, 260);
  };

  return (
    <ThemeCtx.Provider value={{ C, dark, toggle: () => setDark(d => !d) }}>
      <div style={{ background: C.bg, minHeight: "100vh", color: C.text, cursor: "none", overflowX: "hidden", transition: "background 0.4s, color 0.4s" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,700&family=DM+Sans:wght@300;400;500&family=DM+Mono:wght@400;500&display=swap');
          * { box-sizing: border-box; margin: 0; padding: 0; }
          ::selection { background: ${C.selBg}; color: ${C.selColor}; }
          ::-webkit-scrollbar { width: 3px; }
          ::-webkit-scrollbar-track { background: ${C.scrollTrack}; }
          ::-webkit-scrollbar-thumb { background: ${C.scrollThumb}; }
          input, textarea { color: ${C.text}; background: transparent; }
          input::placeholder, textarea::placeholder { color: ${C.warm}; font-family: 'DM Sans', sans-serif; font-weight: 300; }
          a { cursor: none; }
          button { cursor: none; }
        `}</style>

        <ElegantCursor />

        {/* ── NAV ── */}
        <nav style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 200,
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "0 64px", height: "72px",
          background: C.bgNav, backdropFilter: "blur(14px)",
          borderBottom: `1px solid ${C.border}`,
          transition: "background 0.4s, border-color 0.4s",
        }}>
          {/* DR4FT logo */}
          <div onClick={() => goTo("HOME")} style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: 18, fontWeight: 700,
            letterSpacing: 3, cursor: "none",
            color: C.text, transition: "color 0.4s",
            textTransform: "uppercase",
          }}>
            DR4FT
          </div>

          {/* Nav links + toggle */}
          <div style={{ display: "flex", gap: "40px", alignItems: "center" }}>
            {PAGES.map(p => (
              <div key={p} onClick={() => goTo(p)} style={{
                fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 3,
                color: page === p ? C.text : C.textMid,
                cursor: "none", textTransform: "uppercase",
                borderBottom: page === p ? `1px solid ${C.text}` : "1px solid transparent",
                paddingBottom: 2, transition: "color 0.2s, border-color 0.2s",
              }}
                onMouseEnter={e => { if (page !== p) e.currentTarget.style.color = C.text; }}
                onMouseLeave={e => { if (page !== p) e.currentTarget.style.color = C.textMid; }}>
                {p}
              </div>
            ))}
            <ThemeToggle />
          </div>

          {/* Right label */}
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: C.warm, letterSpacing: 2, transition: "color 0.4s" }}>
            Chennai · IN
          </div>
        </nav>

        {/* ── PAGE ── */}
        <div style={{ opacity: transitioning ? 0 : 1, transform: transitioning ? "translateY(10px)" : "none", transition: "opacity 0.26s ease, transform 0.26s ease" }}>
          {page === "HOME"    && <HomePage goTo={goTo} />}
          {page === "ABOUT"   && <AboutPage />}
          {page === "WORK"    && <WorkPage />}
          {page === "CONTACT" && <ContactPage />}
        </div>

        {/* ── FOOTER ── */}
        <footer style={{
          borderTop: `1px solid ${C.border}`, padding: "20px 64px",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          fontFamily: "'DM Mono', monospace", fontSize: 9,
          color: C.warm, letterSpacing: 2, transition: "all 0.4s",
        }}>
          <span>© 2025 Shaloam Aaron</span>
          <span>DR4FT</span>
          <span>Open to Internships</span>
        </footer>
      </div>
    </ThemeCtx.Provider>
  );
}
