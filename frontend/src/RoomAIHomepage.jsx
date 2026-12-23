import { useState, useEffect, useRef } from "react";

const STYLES = {
  modern:       { label: "Modern",       bg: "linear-gradient(160deg, #1a1a28, #2d2d44)" },
  rustic:       { label: "Rustic",       bg: "linear-gradient(160deg, #3d2008, #6b3f1f)" },
  asian:        { label: "Asian",        bg: "linear-gradient(160deg, #0d2a2e, #1a4a50)" },
  traditional:  { label: "Traditional",  bg: "linear-gradient(160deg, #2a1f10, #4a3520)" },
  contemporary: { label: "Contemporary", bg: "linear-gradient(160deg, #1a1426, #2e2042)" },
  tropical:     { label: "Tropical",     bg: "linear-gradient(160deg, #0a2a1a, #1a4a2e)" },
};

function useFadeIn() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

function FadeIn({ children, delay = 0, duration = 0.7, y = 28, style = {} }) {
  const [ref, visible] = useFadeIn();
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "none" : `translateY(${y}px)`,
      transition: `opacity ${duration}s ease ${delay}s, transform ${duration}s ease ${delay}s`,
      ...style,
    }}>
      {children}
    </div>
  );
}

export default function RoomAIHomepage({ onGetStarted, loggedIn, currentUser, onLogout, onLogin }) {
  const [scrolled, setScrolled] = useState(false);
  const [hoveredStyle, setHoveredStyle] = useState(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div style={{ background: "#080808", color: "#f0f0f0", fontFamily: "'DM Sans', sans-serif", overflowX: "hidden", minHeight: "100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(0.8)} }
        .nav-link { text-decoration: none; color: #888; font-size: 13px; letter-spacing: 0.5px; transition: color 0.2s; }
        .nav-link:hover { color: #f0f0f0; }
        .feature-card { background: #0f0f0f; padding: 40px 32px; border-right: 0.5px solid #1f1f1f; position: relative; overflow: hidden; transition: background 0.3s; cursor: default; }
        .feature-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; background: transparent; transition: background 0.3s; }
        .feature-card:hover { background: #141414; }
        .feature-card:hover::before { background: linear-gradient(90deg, transparent, #c8a96e, transparent); }
        .how-step { display: flex; gap: 24px; padding: 28px 0; border-bottom: 0.5px solid #1f1f1f; cursor: default; transition: background 0.2s; }
        .how-step:first-child { border-top: 0.5px solid #1f1f1f; }
        .how-step-num { font-family: 'Cormorant Garamond', serif; font-size: 32px; font-weight: 300; color: #555; min-width: 40px; line-height: 1; padding-top: 2px; transition: color 0.2s; }
        .how-step:hover .how-step-num { color: #c8a96e; }
        .how-step-title { font-size: 16px; font-weight: 500; margin-bottom: 8px; transition: color 0.2s; }
        .how-step:hover .how-step-title { color: #c8a96e; }
        .style-card { border-radius: 12px; overflow: hidden; position: relative; height: 200px; border: 0.5px solid #1f1f1f; cursor: pointer; transition: transform 0.3s; }
        .style-card:hover { transform: translateY(-4px); }
        .style-fill { width: 100%; height: 100%; transition: transform 0.4s; }
        .style-card:hover .style-fill { transform: scale(1.06); }
        .footer-link { text-decoration: none; color: #555; font-size: 12px; transition: color 0.2s; }
        .footer-link:hover { color: #888; }
        .btn-primary { background: white; color: #000; border: none; padding: 14px 32px; border-radius: 10px; font-size: 14px; font-weight: 500; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: opacity 0.2s, transform 0.2s; letter-spacing: 0.3px; }
        .btn-primary:hover { opacity: 0.88; transform: translateY(-1px); }
        .btn-ghost { background: transparent; color: #888; border: 0.5px solid #2a2a2a; padding: 14px 32px; border-radius: 10px; font-size: 14px; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: color 0.2s, border-color 0.2s; letter-spacing: 0.3px; }
        .btn-ghost:hover { color: #f0f0f0; border-color: #444; }
        .hg-cell { border-radius: 14px; overflow: hidden; position: relative; border: 0.5px solid #1f1f1f; cursor: pointer; }
        .hg-img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.55s cubic-bezier(0.25,0.46,0.45,0.94); }
        .hg-cell:hover .hg-img { transform: scale(1.06); }
        .hg-overlay { position: absolute; inset: 0; opacity: 0; background: rgba(0,0,0,0.25); transition: opacity 0.4s ease; }
        .hg-cell:hover .hg-overlay { opacity: 1; }
        .hg-label-wrap { position: absolute; bottom: 0; left: 0; right: 0; padding: 40px 14px 14px; background: linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%); transform: translateY(6px); transition: transform 0.4s ease; }
        .hg-cell:hover .hg-label-wrap { transform: translateY(0); }
        .hg-label { display: inline-flex; align-items: center; gap: 6px; background: rgba(0,0,0,0.65); backdrop-filter: blur(8px); border: 0.5px solid rgba(255,255,255,0.1); border-radius: 5px; padding: 5px 10px; font-size: 10px; color: #ccc; letter-spacing: 1.8px; text-transform: uppercase; }
        .hg-dot { width: 5px; height: 5px; border-radius: 50%; background: #c8a96e; flex-shrink: 0; }
      `}</style>

      {/* ── NAV ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "22px 60px",
        borderBottom: scrolled ? "0.5px solid #1f1f1f" : "0.5px solid transparent",
        backdropFilter: scrolled ? "blur(18px)" : "none",
        background: scrolled ? "rgba(8,8,8,0.8)" : "transparent",
        transition: "all 0.4s",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "#1f1f1f", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Cormorant Garamond', serif", fontSize: 18, color: "#c8a96e", fontWeight: 600 }}>R</div>
          <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 600, letterSpacing: 0.5 }}>Room AI</span>
        </div>
        <div style={{ display: "flex", gap: 30, marginLeft:220 }}>
          {["Features", "How it works", "Styles"].map(l => (
            <a key={l} href={`#${l.toLowerCase().replace(/ /g, "-")}`} className="nav-link">{l}</a>
          ))}
        </div>
        {loggedIn ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              display: "flex", alignItems: "center", gap: 8,
              border: "0.5px solid #2a2a2a", borderRadius: 8,
              padding: "7px 14px", fontSize: 13, color: "#888",
            }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#1f1f1f", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#c8a96e", fontWeight: 600 }}>
                {currentUser?.[0]?.toUpperCase()}
              </div>
              {currentUser}
            </div>
            <button
              className="btn-ghost"
              onClick={onLogout}
              style={{ padding: "9px 22px", fontSize: 13 }}
            >
              Sign Out
            </button>
            <button className="btn-primary" onClick={onGetStarted} style={{ padding: "9px 22px", fontSize: 13 }}>
              Go to App →
            </button>
          </div>
        ) : (
          <button className="btn-primary" onClick={onLogin} style={{ padding: "9px 22px", fontSize: 13 }}>
            Sign In →
          </button>
        )}
      </nav>

      {/* ── HERO ── */}
      <section style={{ position: "relative", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "120px 40px 80px", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -60%)", width: 700, height: 500, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(200,169,110,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: "30%", left: "30%", transform: "translate(-50%,-50%)", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(126,184,200,0.05) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, border: "0.5px solid #2a2a2a", borderRadius: 20, padding: "7px 16px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#888", marginBottom: 36, backdropFilter: "blur(8px)", background: "rgba(255,255,255,0.02)" }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#c8a96e", animation: "pulse 2s ease-in-out infinite" }} />
          AI-Powered Interior Design
        </div>

        <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(56px, 8vw, 100px)", fontWeight: 300, lineHeight: 1.05, letterSpacing: -1, marginBottom: 28, maxWidth: 900 }}>
          Reimagine every<br /><em style={{ fontStyle: "italic", color: "#c8a96e" }}>room,</em> effortlessly
        </h1>

        <p style={{ fontSize: 16, color: "#888", lineHeight: 1.7, maxWidth: 480, marginBottom: 48, fontWeight: 300 }}>
          Generate, edit, and analyze interior spaces with AI. From a prompt to a stunning room in seconds.
        </p>

        <div style={{ display: "flex", gap: 14, alignItems: "center", justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn-primary" onClick={onGetStarted}>Start Designing →</button>
          <button className="btn-ghost">View Gallery</button>
        </div>

        {/* Hero image grid */}
        <div style={{ position: "relative", marginTop: 72, width: "100%", maxWidth: 900 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 10, height: 420 }}>
            <div className="hg-cell" style={{ gridRow: "span 2" }}>
              <img className="hg-img" src="/examples/living_modern.png" alt="Modern living room" style={{ height: "100%" }} />
              <div className="hg-overlay" />
              <div className="hg-label-wrap"><div className="hg-label"><div className="hg-dot" />Modern Living</div></div>
            </div>
            <div className="hg-cell">
              <img className="hg-img" src="/examples/bedroom_rustic.png" alt="Rustic bedroom" style={{ height: "100%" }} />
              <div className="hg-overlay" />
              <div className="hg-label-wrap"><div className="hg-label"><div className="hg-dot" />Rustic Bedroom</div></div>
            </div>
            <div className="hg-cell">
              <img className="hg-img" src="/examples/bathroom_asian.png" alt="Asian bathroom" style={{ height: "100%" }} />
              <div className="hg-overlay" />
              <div className="hg-label-wrap"><div className="hg-label"><div className="hg-dot" />Asian Bathroom</div></div>
            </div>
            <div className="hg-cell" style={{ gridColumn: "span 2" }}>
              <img className="hg-img" src="/examples/kitchen_contemporary.png" alt="Contemporary kitchen" style={{ height: "100%" }} />
              <div className="hg-overlay" />
              <div className="hg-label-wrap"><div className="hg-label"><div className="hg-dot" />Contemporary Kitchen</div></div>
            </div>
          </div>
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 160, background: "linear-gradient(to top, #080808 0%, transparent 100%)", pointerEvents: "none" }} />
        </div>
      </section>

      {/* ── STATS STRIP ── */}
      <div style={{ display: "flex", justifyContent: "center", borderTop: "0.5px solid #1f1f1f", borderBottom: "0.5px solid #1f1f1f" }}>
        {[["6+", "Room Types"], ["6+", "Design Styles"], ["3", "AI Modes"], ["∞", "Possibilities"]].map(([num, label], i) => (
          <FadeIn key={label} delay={i * 0.1} style={{ flex: 1, maxWidth: 220 }}>
            <div style={{ padding: "40px 24px", textAlign: "center", borderRight: i < 3 ? "0.5px solid #1f1f1f" : "none" }}>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 42, fontWeight: 300, lineHeight: 1 }}>
                {num.replace("+", "")}<span style={{ color: "#c8a96e" }}>{num.includes("+") ? "+" : ""}</span>
              </div>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, textTransform: "uppercase", marginTop: 8 }}>{label}</div>
            </div>
          </FadeIn>
        ))}
      </div>

      {/* ── FEATURES ── */}
      <section id="features" style={{ padding: "100px 60px" }}>
        <FadeIn>
          <div style={{ maxWidth: 560, marginBottom: 64 }}>
            <div style={{ fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: "#c8a96e", marginBottom: 16 }}>What's inside</div>
            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(36px, 4vw, 52px)", fontWeight: 300, lineHeight: 1.15, marginBottom: 20 }}>
              Three powerful modes.<br />One seamless workspace.
            </h2>
            <p style={{ fontSize: 14, color: "#888", lineHeight: 1.7, fontWeight: 300 }}>
              Every tool you need to take a room from idea to reality — generation, editing, and analysis all in one place.
            </p>
          </div>
        </FadeIn>
        <FadeIn delay={0.15}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", border: "0.5px solid #1f1f1f", borderRadius: 16, overflow: "hidden" }}>
            {[
              { icon: "✦", name: "Generate", desc: "Describe your dream room — or pick a type and style — and watch it materialize in seconds. Combine room types, design styles, and custom details.", tag: "Text → Image" },
              { icon: "⬡", name: "Edit", desc: "Upload any room photo and paint a mask over what you want to change. Describe the replacement and let AI do the rest — pixel-perfect inpainting.", tag: "Mask & Inpaint" },
              { icon: "◈", name: "Analyze", desc: "Upload a room image and get instant AI analysis — room type detection, style classification, and design insights at a glance.", tag: "Vision AI" },
            ].map((f, i) => (
              <div key={f.name} className="feature-card" style={{ borderRight: i < 2 ? "0.5px solid #1f1f1f" : "none" }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: "rgba(200,169,110,0.08)", border: "0.5px solid rgba(200,169,110,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: 24 }}>{f.icon}</div>
                <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 12 }}>{f.name}</div>
                <p style={{ fontSize: 13, color: "#888", lineHeight: 1.75, fontWeight: 300 }}>{f.desc}</p>
                <div style={{ marginTop: 20, fontSize: 10, letterSpacing: "1.5px", textTransform: "uppercase", color: "#c8a96e" }}>{f.tag}</div>
              </div>
            ))}
          </div>
        </FadeIn>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" style={{ padding: "100px 60px", background: "#0f0f0f", borderTop: "0.5px solid #1f1f1f", borderBottom: "0.5px solid #1f1f1f" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
          <FadeIn>
            <div>
              <div style={{ fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: "#c8a96e", marginBottom: 16 }}>How it works</div>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(36px, 4vw, 52px)", fontWeight: 300, lineHeight: 1.15, marginBottom: 48 }}>
                From idea to<br />interior in seconds
              </h2>
              <div>
                {[
                  { n: "01", title: "Pick your room & style", desc: "Choose from 6 room types and 6 curated design styles — or combine them freely." },
                  { n: "02", title: "Describe your vision", desc: "Add any extra details — materials, colors, mood. The AI understands natural language." },
                  { n: "03", title: "Generate & save", desc: "Your room appears in seconds. Save it to your history, then iterate or start fresh." },
                ].map((s, i) => (
                  <div key={s.n} className="how-step">
                    <div className="how-step-num">{s.n}</div>
                    <div>
                      <div className="how-step-title">{s.title}</div>
                      <p style={{ fontSize: 13, color: "#888", lineHeight: 1.7, fontWeight: 300 }}>{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div style={{ borderRadius: 16, overflow: "hidden", border: "0.5px solid #1f1f1f" }}>
              <div style={{ background: "#0a0a0a", padding: 20 }}>
                <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
                  {["#333", "#333", "#333"].map((c, i) => <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />)}
                </div>
                <div style={{ background: "#111", borderRadius: 10, padding: 20, border: "0.5px solid #1f1f1f" }}>
                  <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "#555", marginBottom: 12 }}>Style</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
                    {["Modern", "Rustic", "Asian", "Tropical"].map((s, i) => (
                      <div key={s} style={{ padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 500, background: i === 0 ? "white" : "transparent", color: i === 0 ? "#000" : "#888", border: i === 0 ? "none" : "0.5px solid #2a2a2a" }}>{s}</div>
                    ))}
                  </div>
                  <div style={{ background: "#0a0a0a", border: "0.5px solid #2a2a2a", borderRadius: 8, padding: 14, fontSize: 12, color: "#888", marginBottom: 14, lineHeight: 1.6 }}>
                    Bright open space, floor-to-ceiling windows, warm oak flooring...
                  </div>
                  <button style={{ background: "white", color: "#000", border: "none", padding: 10, borderRadius: 8, fontSize: 12, fontWeight: 600, width: "100%", fontFamily: "'DM Sans', sans-serif", cursor: "default" }}>GENERATE</button>
                  <div style={{ marginTop: 16, borderRadius: 10, overflow: "hidden", height: 160, position: "relative", background: "linear-gradient(135deg, #1a1a2e 0%, #0f3460 40%, #533483 100%)", display: "flex", alignItems: "flex-end" }}>
                    <div style={{ background: "rgba(0,0,0,0.7)", padding: "8px 12px", fontSize: 10, letterSpacing: "1.5px", textTransform: "uppercase", color: "#bbb", width: "100%" }}>
                      Generated · Modern Living Room
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── STYLES SHOWCASE ── */}
      <section id="styles" style={{ padding: "100px 60px" }}>
        <FadeIn>
          <div style={{ fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: "#c8a96e", marginBottom: 16 }}>Design styles</div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(36px, 4vw, 52px)", fontWeight: 300, lineHeight: 1.15 }}>
            Six distinct aesthetics,<br />endlessly combined
          </h2>
        </FadeIn>
        <FadeIn delay={0.15}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10, marginTop: 48 }}>
            {Object.entries(STYLES).map(([key, { label, bg }]) => (
              <div key={key} className="style-card" onMouseEnter={() => setHoveredStyle(key)} onMouseLeave={() => setHoveredStyle(null)}>
                <div className="style-fill" style={{ background: bg }} />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "30px 12px 12px", background: "linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 100%)", fontSize: 11, letterSpacing: "1.5px", textTransform: "uppercase", color: "#ccc", fontWeight: 500 }}>
                  {label}
                </div>
              </div>
            ))}
          </div>
        </FadeIn>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: "120px 60px", textAlign: "center", borderTop: "0.5px solid #1f1f1f", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 600, height: 400, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(200,169,110,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />
        <FadeIn>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(40px, 5vw, 64px)", fontWeight: 300, lineHeight: 1.15, marginBottom: 24, position: "relative", zIndex: 1 }}>
            Your perfect room is<br /><em style={{ fontStyle: "italic", color: "#c8a96e" }}>one prompt away</em>
          </h2>
          <p style={{ fontSize: 15, color: "#888", marginBottom: 40, position: "relative", zIndex: 1, fontWeight: 300 }}>
            Join thousands of designers and homeowners reimagining their spaces.
          </p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", position: "relative", zIndex: 1 }}>
            <button className="btn-primary" onClick={onGetStarted}>Start Designing →</button>
          </div>
        </FadeIn>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: "0.5px solid #1f1f1f", padding: "40px 60px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 600, color: "#888" }}>Room AI</span>
        <div style={{ display: "flex", gap: 28 }}>
          {["Features", "How it works", "Privacy", "Terms"].map(l => (
            <a key={l} href="#" className="footer-link">{l}</a>
          ))}
        </div>
        <span style={{ fontSize: 11, color: "#333" }}>© 2026 Room AI</span>
      </footer>
    </div>
  );
}