import { useState, useRef, useEffect, useCallback } from "react";
import RoomAIHomepage from "./RoomAIHomepage";

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [mode, setMode] = useState("home");
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [drawing, setDrawing] = useState(false);
  const [brushSize, setBrushSize] = useState(25);
  const [dragOver, setDragOver] = useState(false);
  const [history, setHistory] = useState([]);
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));
  const [currentUser, setCurrentUser] = useState(localStorage.getItem("username") || "");
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const canvasRef = useRef();
  const localImgRef = useRef();
  const imageUrlRef = useRef(null);
  const canvasReadyRef = useRef(false);
  const fileInputRef = useRef();
  const [selectedRoom, setSelectedRoom] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("");

  const menu = [
    { key: "home",     label: "Home",     icon: "/room_logo.png" },
    { key: "generate", label: "Generate", icon: "/add.png" },
    { key: "edit",     label: "Edit",     icon: "/edit.png" },
    { key: "analyze",  label: "Analyze",  icon: "/analyze.png" },
    { key: "history",  label: "History",  icon: "/history.png" },
  ];

  const GALLERY_EXAMPLES = [
    { src: "/examples/living_modern.png",        label: "Modern Living Room" },
    { src: "/examples/bedroom_rustic.png",       label: "Rustic Bedroom" },
    { src: "/examples/kitchen_contemporary.png", label: "Contemporary Kitchen" },
    { src: "/examples/bathroom_asian.png",       label: "Asian Bathroom" },
    { src: "/examples/dining_traditional.png",   label: "Traditional Dining" },
    { src: "/examples/terrace_tropical.png",     label: "Tropical Terrace" },
  ];

  const ROOM_TYPES = {
    bathroom: "bathroom, wet room, tiles, sink, toilet, clean surfaces",
    bedroom:  "bedroom, bed, pillows, wardrobe, nightstand, cozy sleeping space",
    dining:   "dining room, dining table, chairs, chandelier, formal eating area",
    kitchen:  "kitchen, countertops, cabinets, appliances, cooking space, island",
    living:   "living room, sofa, coffee table, television area, lounge space",
    terrace:  "terrace, outdoor space, patio furniture, open air, garden view",
  };

  const STYLE_TYPES = {
    asian:        "asian style, zen, bamboo, minimalist, natural materials, calm palette, japanese interior",
    contemporary: "contemporary style, sleek, neutral tones, clean lines, modern fixtures, understated elegance",
    modern:       "modern style, minimalist, open plan, neutral colors, geometric shapes, functional furniture",
    rustic:       "rustic style, wood beams, stone walls, warm earthy tones, vintage furniture, cozy farmhouse",
    traditional:  "traditional style, classic furniture, rich wood tones, ornate details, symmetrical layout",
    tropical:     "tropical style, lush plants, natural wood, bright colors, rattan furniture, open airy feel",
  };

  const STYLE_COLORS = {
    asian:        "#7eb8c8",
    contemporary: "#a78bfa",
    modern:       "#60a5fa",
    rustic:       "#d97706",
    traditional:  "#c8a96e",
    tropical:     "#34d399",
  };

  useEffect(() => {
    setResult(null);
    setAnalysisResult(null);
    setPrompt("");
    setLoading(false);
    if (mode === "generate" || mode === "home") {
      setImage(null);
      imageUrlRef.current = null;
      canvasReadyRef.current = false;
    }
  }, [mode]);

  useEffect(() => {
    if (!loggedIn) return;
    authFetch("http://localhost:3000/history")
      .then(r => r.json())
      .then(items => setHistory(items))
      .catch(() => {});
  }, [loggedIn]);

  // ── Canvas ──────────────────────────────────────────────────────────────────
  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    canvasReadyRef.current = true;
  }, []);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canvasReadyRef.current) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const tmp = document.createElement("canvas");
    tmp.width = canvas.width; tmp.height = canvas.height;
    tmp.getContext("2d").drawImage(canvas, 0, 0);
    canvas.width = rect.width; canvas.height = rect.height;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(tmp, 0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    window.addEventListener("resize", resizeCanvas);
    return () => window.removeEventListener("resize", resizeCanvas);
  }, [resizeCanvas]);

  useEffect(() => {
    if (mode === "edit") setTimeout(resizeCanvas, 300);
  }, [sidebarOpen, resizeCanvas, mode]);

  const getImageBounds = useCallback(() => {
    const canvas = canvasRef.current;
    const imgEl = localImgRef.current;
    if (!imgEl || !canvas) return null;
    const cW = canvas.width, cH = canvas.height;
    const nW = imgEl.naturalWidth, nH = imgEl.naturalHeight;
    if (!nW || !nH) return null;
    const scale = Math.min(cW / nW, cH / nH);
    const rW = nW * scale, rH = nH * scale;
    return { offsetX: (cW - rW) / 2, offsetY: (cH - rH) / 2, renderedW: rW, renderedH: rH };
  }, []);

  const getMaskForAPI = useCallback(() => {
    const canvas = canvasRef.current;
    const bounds = getImageBounds();
    const imgEl = localImgRef.current;
    if (!bounds || !imgEl) return canvas.toDataURL("image/png");
    const { offsetX, offsetY, renderedW, renderedH } = bounds;
    const exp = document.createElement("canvas");
    exp.width = imgEl.naturalWidth; exp.height = imgEl.naturalHeight;
    exp.getContext("2d").drawImage(canvas, offsetX, offsetY, renderedW, renderedH, 0, 0, exp.width, exp.height);
    return exp.toDataURL("image/png");
  }, [getImageBounds]);

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const toBase64 = async (url) => {
    const blob = await (await fetch(url)).blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  };

  const authFetch = (url, options = {}) => fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${localStorage.getItem("token")}`,
      ...options.headers,
    },
  });

  const saveToHistory = async (item) => {
    try {
      let imageData = item.image;
      if (item.image) imageData = await toBase64(item.image);
      const res = await authFetch("http://localhost:3000/history", {
        method: "POST",
        body: JSON.stringify({ ...item, image: imageData }),
      });
      const data = await res.json();
      setHistory(prev => [{ ...item, image: imageData, _id: data.id }, ...prev].slice(0, 50));
    } catch (err) {
      console.log("save error:", err);
      alert("Failed to save to history");
    }
  };

  const timestamp = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  // ── Handlers ─────────────────────────────────────────────────────────────────
  const handleGenerate = async () => {
    setLoading(true);
    try {
      const parts = [];
      if (selectedRoom) parts.push(ROOM_TYPES[selectedRoom]);
      if (selectedStyle) parts.push(STYLE_TYPES[selectedStyle]);
      if (prompt) parts.push(prompt);
      const fullPrompt = parts.join(", ");
      const res = await fetch("http://localhost:3000/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: fullPrompt }),
      });
      const data = await res.json();
      setImage(data.image + "?t=" + Date.now());
    } catch {
      alert("Generation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async () => {
    const url = imageUrlRef.current;
    if (!url) return alert("Upload image first");
    setLoading(true);
    try {
      const mask = getMaskForAPI();
      const imageBase64 = await toBase64(url);
      const res = await fetch("http://localhost:3000/edit", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, mask, image: imageBase64 }),
      });
      const data = await res.json();
      setResult(data.image + "?t=" + Date.now());
    } catch {
      alert("Edit failed");
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    const url = imageUrlRef.current;
    if (!url) return alert("Upload image first");
    setLoading(true);
    setAnalysisResult(null);
    try {
      const imageBase64 = await toBase64(url);
      const res = await fetch("http://localhost:3000/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: imageBase64 }),
      });
      const data = await res.json();
      setAnalysisResult(data);
    } catch {
      alert("Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    try {
      const res = await fetch("http://localhost:3000/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });
      const data = await res.json();
      if (!res.ok) return setLoginError(data.error);
      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.username);
      setCurrentUser(data.username);
      setLoggedIn(true);
      setLoginError("");
    } catch {
      setLoginError("Could not connect to server");
    }
  };

  const handleRegister = async () => {
    if (!loginData.username || !loginData.password)
      return setLoginError("Please fill in all fields");
    try {
      const res = await fetch("http://localhost:3000/register", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });
      const data = await res.json();
      if (!res.ok) return setLoginError(data.error);
      setLoginError("");
      setAuthMode("login");
      setLoginData({ username: "", password: "" });
    } catch {
      setLoginError("Could not connect to server");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setLoggedIn(false);
    setCurrentUser("");
  };

  const handleAction = () => {
    if (mode === "generate") return handleGenerate();
    if (mode === "edit") return handleEdit();
    if (mode === "analyze") return handleAnalyze();
  };

  const handleRestore = (item) => {
    setMode(item.mode);
    setTimeout(() => {
      setImage(item.image);
      imageUrlRef.current = item.image;
      if (item.prompt) setPrompt(item.prompt);
      if (item.analysis) setAnalysisResult(item.analysis);
    }, 0);
  };

  const handleDeleteHistory = async (id) => {
    try {
      await authFetch(`http://localhost:3000/history/${id}`, { method: "DELETE" });
      setHistory(prev => prev.filter(item => item._id !== id));
    } catch {
      alert("Failed to delete");
    }
  };

  // ── Drawing ──────────────────────────────────────────────────────────────────
  const getXY = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const paintAt = (e) => {
    if (!canvasReadyRef.current) return;
    const { x, y } = getXY(e);
    const bounds = getImageBounds();
    if (bounds) {
      const { offsetX, offsetY, renderedW, renderedH } = bounds;
      if (x < offsetX || x > offsetX + renderedW || y < offsetY || y > offsetY + renderedH) return;
    }
    const ctx = canvasRef.current.getContext("2d");
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(x, y, Number(brushSize), 0, Math.PI * 2);
    ctx.fill();
  };

  const startDrawing = (e) => { if (mode !== "edit" || loading) return; setDrawing(true); paintAt(e); };
  const stopDrawing = () => setDrawing(false);
  const onMouseMove = (e) => { if (!drawing) return; paintAt(e); };

  const clearMask = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const processFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    imageUrlRef.current = url;
    setImage(url);
    setResult(null);
    setAnalysisResult(null);
    canvasReadyRef.current = false;
    if (mode === "edit") setTimeout(initCanvas, 80);
  };

  const handleImageUpload = (e) => processFile(e.target.files[0]);
  const handleDrop = (e) => { e.preventDefault(); setDragOver(false); processFile(e.dataTransfer.files[0]); };

  // ── Sub-components ───────────────────────────────────────────────────────────
  const UploadZone = () => (
    <div
      onClick={() => fileInputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      style={{
        marginTop: "12px",
        border: `2px dashed ${dragOver ? "#888" : "#2a2a2a"}`,
        borderRadius: "12px", padding: "18px 12px",
        textAlign: "center", cursor: "pointer",
        background: dragOver ? "#1a1a1a" : "#0f0f0f",
        transition: "all 0.2s",
      }}
    >
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} style={{ display: "none" }} />
      <div style={{ fontSize: "24px", marginBottom: "6px" }}>{image ? "🖼️" : "☁️"}</div>
      <div style={{ fontSize: "13px", color: image ? "#bbb" : "#555", fontWeight: 500 }}>
        {image ? "Image loaded · click to replace" : "Click to upload"}
      </div>
      {!image && <div style={{ fontSize: "11px", color: "#333", marginTop: "4px" }}>or drag & drop</div>}
    </div>
  );

  function AnalysisCards({ result }) {
    if (!result) return null;
    const cards = [
      { label: "ROOM TYPE", value: result.room_type || "—", icon: "⬡", accent: "#7eb8c8", glow: "rgba(126,184,200,0.15)" },
      { label: "ROOM STYLE", value: result.style || "—",   icon: "✦", accent: "#c8a96e", glow: "rgba(200,169,110,0.15)" },
    ];
    return (
      <div style={{ marginTop: "20px", display: "flex", gap: "14px" }}>
        {cards.map((card) => (
          <div key={card.label} style={{
            flex: 1, minHeight: "140px", background: "#0a0a0a",
            border: `1px solid ${card.accent}44`, borderRadius: "16px",
            padding: "22px 20px", position: "relative", overflow: "hidden",
            boxShadow: `0 0 40px ${card.glow}`,
          }}>
            <div style={{ position: "absolute", top: "-30px", right: "-30px", width: "120px", height: "120px", borderRadius: "50%", background: card.glow, filter: "blur(30px)", pointerEvents: "none" }} />
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
              <span style={{ fontSize: "18px", color: card.accent }}>{card.icon}</span>
              <span style={{ fontSize: "10px", fontWeight: "700", letterSpacing: "2.5px", color: card.accent, textTransform: "uppercase" }}>{card.label}</span>
            </div>
            <div style={{ fontSize: "24px", fontWeight: "300", color: "#f0f0f0", letterSpacing: "0.5px", lineHeight: 1.2, fontFamily: "Georgia, 'Times New Roman', serif", textTransform: "capitalize" }}>{card.value}</div>
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "2px", background: `linear-gradient(90deg, transparent, ${card.accent}, transparent)` }} />
          </div>
        ))}
      </div>
    );
  }

  function HistoryTab({ history, onRestore, onDelete }) {
    const [hoveredId, setHoveredId] = useState(null);
    if (history.length === 0) return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "300px", color: "#333", gap: "10px" }}>
        <div style={{ fontSize: "32px" }}><img src="history.png" alt="" /></div>
        <div style={{ fontSize: "13px", letterSpacing: "1px" }}>No history yet</div>
      </div>
    );
    return (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "12px" }}>
        {history.map((item, i) => (
          <div key={item._id || i} style={{ position: "relative", borderRadius: "12px", overflow: "hidden" }}
            onMouseEnter={() => setHoveredId(item._id || i)}
            onMouseLeave={() => setHoveredId(null)}
          >
            <img src={item.image} onClick={() => onRestore(item)} style={{ width: "100%", height: "300px", objectFit: "cover", cursor: "pointer", display: "block", border: "1px solid #1f1f1f", borderRadius: "12px" }} />
            <button onClick={() => onDelete(item._id)} style={{ position: "absolute", top: "8px", right: "8px", background: "rgba(0,0,0,0.7)", border: "1px solid #333", color: "#fff", borderRadius: "6px", padding: "4px 8px", cursor: "pointer", fontSize: "14px", opacity: hoveredId === (item._id || i) ? "1" : "0", transition: "opacity 0.15s" }}>
              <img src="delete.png" alt="delete" />
            </button>
            <div style={{ position: "absolute", bottom: "8px", left: "8px", background: "rgba(0,0,0,0.7)", borderRadius: "6px", padding: "3px 8px", fontSize: "10px", color: "#aaa", letterSpacing: "1px", textTransform: "uppercase" }}>{item.mode}</div>
          </div>
        ))}
      </div>
    );
  }

  const Overlay = () => (
    <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px", zIndex: 20 }}>
      <div style={{ width: "36px", height: "36px", borderRadius: "50%", border: "2px solid #333", borderTop: "2px solid #c8a96e", animation: "spin 1s linear infinite" }} />
      <span style={{ color: "#888", fontSize: "12px", letterSpacing: "2px", textTransform: "uppercase" }}>Processing</span>
    </div>
  );

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div style={{ background: "#0b0b0b", minHeight: "100vh", color: "white" }}>

      {/* ── Sidebar ── */}
      <div style={{
        width: sidebarOpen ? "320px" : "80px", height: "100vh",
        background: "linear-gradient(180deg, #111 0%, #0d0d0d 100%)",
        borderRight: "1px solid #1f1f1f", padding: "20px 10px",
        position: "fixed", display: "flex", flexDirection: "column",
        transition: "width 0.25s", zIndex: 100,
        // Hide entirely on home:
        transform: mode === "home" ? "translateX(-100%)" : "translateX(0)",
        pointerEvents: mode === "home" ? "none" : "auto",
      }}>

        {/* Logo — clicking navigates to home */}
        <div
          onClick={() => setMode("home")}
          style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "30px", justifyContent: "center", cursor: "pointer" }}
        >
          <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "#1f1f1f", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <img src="room_logo.png" height="50px" alt="logo" />
          </div>
          {sidebarOpen && <span style={{ fontWeight: "600", fontSize: "40px" }}>Room AI</span>}
        </div>

        {/* Divider */}
        <div style={{ height: "1px", background: "#1f1f1f", marginBottom: "30px" }} />

        {/* Nav menu */}
        <div style={{ flex: 1 }}>
          {menu.map(item => (
            <div key={item.key} onClick={() => setMode(item.key)} style={{
              display: "flex", alignItems: "center", gap: "12px",
              padding: "12px", marginBottom: "8px", borderRadius: "10px", cursor: "pointer",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              background: mode === item.key ? "#ffffff" : "transparent",
              color: mode === item.key ? "#000" : "#aaa",
              transition: "background 0.15s",
              fontSize: "25px", fontFamily: "Inter", fontWeight: "500",
            }}>
              <div style={{ width: "22px", textAlign: "center", flexShrink: 0 }}>
                <img src={item.icon} alt={item.label} style={{ width: "20px", height: "20px", objectFit: "contain", filter: mode === item.key ? "invert(1)" : "none" }} />
              </div>
              {sidebarOpen && <span>{item.label}</span>}
            </div>
          ))}
        </div>

        {/* User info + logout */}
        {loggedIn && (
          <div style={{ marginTop: "10px", marginBottom: "20px" }}>
            {sidebarOpen && (
              <div style={{ fontSize: "16px", color: "#070707", marginBottom: "6px", textAlign: "center", border: "1px solid #ae0d0d", borderRadius: "8px", backgroundColor: "#ffffff", padding: "12px", fontWeight: "650", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                <img src="account.png" style={{ filter: "invert(1)", height: "30px" }} alt="" />
                {currentUser}
              </div>
            )}
            <button
              onClick={handleLogout}
              onMouseEnter={e => e.currentTarget.style.background = "#b91c1c"}
              onMouseLeave={e => e.currentTarget.style.background = "#ef4444"}
              style={{ width: "100%", backgroundColor: "#ef4444", border: "1px solid #ae0d0d", color: "#ffffff", borderRadius: "8px", padding: "8px", cursor: "pointer", fontSize: "18px", transition: "background 0.15s", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
            >
              <img src="logout.png" style={{ height: "20px" }} alt="" />
              {sidebarOpen && "Logout"}
            </button>
          </div>
        )}

        {/* Collapse toggle */}
        <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: "#1a1a1a", border: "none", color: "#aaa", borderRadius: "8px", padding: "6px 10px", cursor: "pointer" }}>
          <img src="menu.png" alt="menu" />
        </button>

      </div>
      {/* ── End Sidebar ── */}

      {/* ── Main content ── */}
      <div style={{
        marginLeft: mode === "home" ? "0" : sidebarOpen ? "320px" : "80px",
        padding: mode === "home" ? "0" : "30px",
        transition: "margin-left 0.25s"
      }}>
        <div className="row">

          {/* Left panel — hidden on home */}
          {mode !== "home" && (
            <div className="col-md-3">

              {mode === "generate" && (
                <>
                  <div style={{ marginBottom: "20px" }}>
                    <div style={{ fontSize: "21px", color: "#555", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "10px", fontWeight: "600" }}>Room Type</div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
                      {Object.keys(ROOM_TYPES).map(room => (
                        <button key={room} onClick={() => setSelectedRoom(selectedRoom === room ? "" : room)} style={{ padding: "10px 0", borderRadius: "20px", cursor: "pointer", fontSize: "20px", fontWeight: "600", textTransform: "capitalize", border: "none", transition: "all 0.2s", width: "100%", background: selectedRoom === room ? "linear-gradient(135deg, #ffffff, #e0e0e0)" : "#1a1a1a", color: selectedRoom === room ? "#000" : "#666", boxShadow: selectedRoom === room ? "0 0 12px rgba(255,255,255,0.25), 0 2px 8px rgba(0,0,0,0.4)" : "none", transform: selectedRoom === room ? "scale(1.05)" : "scale(1)", letterSpacing: "0.3px" }}>
                          {room}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: "16px" }}>
                    <div style={{ fontSize: "21px", color: "#555", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "10px", fontWeight: "600" }}>Style</div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
                      {Object.keys(STYLE_TYPES).map(style => (
                        <button key={style} onClick={() => setSelectedStyle(selectedStyle === style ? "" : style)} style={{ padding: "10px 0", borderRadius: "20px", cursor: "pointer", fontSize: "20px", fontWeight: "600", textTransform: "capitalize", border: "none", transition: "all 0.2s", width: "100%", background: selectedStyle === style ? STYLE_COLORS[style] : "#1a1a1a", color: selectedStyle === style ? "#000" : "#666", boxShadow: selectedStyle === style ? `0 0 14px ${STYLE_COLORS[style]}88, 0 2px 8px rgba(0,0,0,0.4)` : "none", transform: selectedStyle === style ? "scale(1.05)" : "scale(1)", letterSpacing: "0.3px" }}>
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    style={{ width: "100%", height: "280px", padding: "18px", fontSize: "20px", lineHeight: "1.5", background: "#111", color: "white", border: "1px solid #2a2a2a", borderRadius: "10px", resize: "none" }}
                    placeholder="Any additional details..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                  />
                </>
              )}

              {mode === "edit" && (
                <textarea
                  style={{ width: "100%", height: "180px", padding: "18px", fontSize: "20px", lineHeight: "1.5", background: "#111", color: "white", border: "1px solid #2a2a2a", borderRadius: "10px", resize: "none" }}
                  placeholder="Describe your edit..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              )}

              {(mode === "edit" || mode === "analyze") && <UploadZone />}

              {mode === "edit" && (
                <>
                  <div style={{ marginTop: "14px", color: "#aaa", fontSize: "13px" }}>Brush size: {brushSize}px</div>
                  <input type="range" min="5" max="80" value={brushSize} onChange={(e) => setBrushSize(e.target.value)} style={{ width: "100%" }} />
                  <button className="btn btn-secondary w-100 mt-2" onClick={clearMask}>Clear Mask</button>
                </>
              )}

              {mode !== "history" && (
                <button className="btn btn-light w-100 mt-3" onClick={handleAction} disabled={loading} style={{ fontSize: "16px", fontWeight: "600", padding: "14px", letterSpacing: "1px" }}>
                  {loading ? "Processing..." : mode.toUpperCase()}
                </button>
              )}

            </div>
          )}

          {/* Right panel — full width on home */}
          <div className={mode === "home" ? "col-md-12" : "col-md-9"}>

            {/* ── Home ── */}
            {mode === "home" && (
              <RoomAIHomepage
                onGetStarted={() => setMode("generate")}
                loggedIn={loggedIn}
                currentUser={currentUser}
                onLogout={handleLogout}
                onLogin={() => setLoggedIn(false)} // triggers the login modal by forcing loggedIn=false
              />
            )}

            {/* ── Generate ── */}
            {mode === "generate" && (
              <>
                <div style={{ position: "relative", width: "100%", height: "700px", borderRadius: "16px", border: "1px solid #2a2a2a", background: "#111", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {image ? <img src={image} style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : <span style={{ color: "#555" }}>Your generated image will appear here</span>}
                  {loading && <Overlay />}
                </div>

                {image && !loading && (
                  <button onClick={() => saveToHistory({ mode: "generate", prompt, image, time: timestamp() })} onMouseEnter={e => e.currentTarget.style.background = "#e0e0e0"} onMouseLeave={e => e.currentTarget.style.background = "#ffffff"} style={{ marginTop: "12px", width: "100%", background: "#ffffff", color: "#000", border: "none", borderRadius: "8px", padding: "10px 16px", cursor: "pointer", fontSize: "16px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", transition: "background 0.15s" }}>
                    <img src="save.png" height="20px" alt="" /> Save to History
                  </button>
                )}

                <div style={{ marginTop: "30px" }}>
                  <div style={{ fontSize: "21px", color: "#555", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "14px", fontWeight: "700" }}>Example Rooms</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "10px" }}>
                    {GALLERY_EXAMPLES.map((item, i) => (
                      <div key={i} style={{ position: "relative", borderRadius: "12px", overflow: "hidden", cursor: "pointer" }}
                        onMouseEnter={e => { e.currentTarget.querySelector(".gallery-overlay").style.opacity = "1"; e.currentTarget.querySelector("img").style.transform = "scale(1.05)"; }}
                        onMouseLeave={e => { e.currentTarget.querySelector(".gallery-overlay").style.opacity = "0"; e.currentTarget.querySelector("img").style.transform = "scale(1)"; }}
                      >
                        <img src={item.src} style={{ width: "100%", height: "160px", objectFit: "cover", display: "block", borderRadius: "12px", border: "1px solid #1f1f1f", transition: "transform 0.3s" }} />
                        <div className="gallery-overlay" style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 60%)", borderRadius: "12px", opacity: 0, transition: "opacity 0.2s", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "12px" }}>
                          <div style={{ fontSize: "12px", color: "#fff", fontWeight: "600", marginBottom: "6px" }}>{item.label}</div>
                          <button onClick={() => { setImage(item.src); imageUrlRef.current = item.src; window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ width: "100%", padding: "6px", background: "white", color: "black", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "11px", fontWeight: "600" }}>
                            Use as reference
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* ── Edit ── */}
            {mode === "edit" && (
              <>
                <div style={{ position: "relative", width: "100%", height: "700px", borderRadius: "16px", border: "1px solid #2a2a2a", background: "#111", overflow: "hidden" }}>
                  {image && (
                    <img ref={localImgRef} src={image} draggable={false} onDragStart={(e) => e.preventDefault()} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "contain", pointerEvents: "none" }} />
                  )}
                  <canvas ref={canvasRef} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", opacity: 0.45, cursor: loading ? "not-allowed" : "crosshair", zIndex: 10 }}
                    onMouseDown={startDrawing} onMouseMove={onMouseMove} onMouseUp={stopDrawing} onMouseLeave={stopDrawing}
                  />
                  {!image && (
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#555" }}>Upload an image to start masking</div>
                  )}
                  {loading && <Overlay />}
                </div>

                <div style={{ marginTop: "30px" }}>
                  <div style={{ fontSize: "21px", color: "#555", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "14px", fontWeight: "700" }}>Example Rooms</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "10px" }}>
                    {GALLERY_EXAMPLES.map((item, i) => (
                      <div key={i} style={{ position: "relative", borderRadius: "12px", overflow: "hidden", cursor: "pointer" }}
                        onMouseEnter={e => { e.currentTarget.querySelector(".gallery-overlay").style.opacity = "1"; e.currentTarget.querySelector("img").style.transform = "scale(1.05)"; }}
                        onMouseLeave={e => { e.currentTarget.querySelector(".gallery-overlay").style.opacity = "0"; e.currentTarget.querySelector("img").style.transform = "scale(1)"; }}
                      >
                        <img src={item.src} style={{ width: "100%", height: "160px", objectFit: "cover", display: "block", borderRadius: "12px", border: "1px solid #1f1f1f", transition: "transform 0.3s" }} />
                        <div className="gallery-overlay" style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 60%)", borderRadius: "12px", opacity: 0, transition: "opacity 0.2s", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "12px" }}>
                          <div style={{ fontSize: "12px", color: "#fff", fontWeight: "600", marginBottom: "6px" }}>{item.label}</div>
                          <button onClick={async () => {
                            const blob = await (await fetch(item.src)).blob();
                            const base64 = await new Promise(res => { const r = new FileReader(); r.onloadend = () => res(r.result); r.readAsDataURL(blob); });
                            const response = await fetch("http://localhost:3000/upload-reference", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: base64 }) });
                            const data = await response.json();
                            imageUrlRef.current = data.url;
                            setImage(data.url);
                            setResult(null);
                            setAnalysisResult(null);
                            canvasReadyRef.current = false;
                            setTimeout(initCanvas, 80);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }} style={{ width: "100%", padding: "6px", background: "white", color: "black", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "11px", fontWeight: "600" }}>
                            Use as reference
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ marginTop: "20px", width: "100%", height: "700px", borderRadius: "16px", border: "1px solid #2a2a2a", background: "#111", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                  {result ? <img src={result} style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : <span style={{ color: "#555" }}>Edited result will appear here</span>}
                </div>

                {result && !loading && (
                  <button onClick={() => saveToHistory({ mode: "edit", prompt, image: result, time: timestamp() })} onMouseEnter={e => e.currentTarget.style.background = "#e0e0e0"} onMouseLeave={e => e.currentTarget.style.background = "#ffffff"} style={{ marginTop: "12px", width: "100%", background: "#ffffff", color: "#000", border: "none", borderRadius: "8px", padding: "10px 16px", cursor: "pointer", fontSize: "16px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", transition: "background 0.15s" }}>
                    <img src="save.png" height="20px" alt="" /> Save to History
                  </button>
                )}
              </>
            )}

            {/* ── Analyze ── */}
            {mode === "analyze" && (
              <>
                <div style={{ position: "relative", width: "100%", height: "600px", borderRadius: "16px", border: "1px solid #2a2a2a", background: "#111", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {image ? <img src={image} style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : <span style={{ color: "#555" }}>Upload an image to analyze</span>}
                  {loading && <Overlay />}
                </div>

                {analysisResult && <AnalysisCards result={analysisResult} />}

                {analysisResult && !loading && (
                  <button onClick={() => saveToHistory({ mode: "analyze", prompt: "", image: imageUrlRef.current, analysis: analysisResult, time: timestamp() })} onMouseEnter={e => e.currentTarget.style.background = "#e0e0e0"} onMouseLeave={e => e.currentTarget.style.background = "#ffffff"} style={{ marginTop: "12px", width: "100%", background: "#ffffff", color: "#000", border: "none", borderRadius: "8px", padding: "10px 16px", cursor: "pointer", fontSize: "16px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", transition: "background 0.15s" }}>
                    <img src="save.png" height="20px" alt="" /> Save to History
                  </button>
                )}
              </>
            )}

            {/* ── History ── */}
            {mode === "history" && (
              <div>
                <div style={{ fontSize: "11px", letterSpacing: "2px", color: "#444", textTransform: "uppercase", marginBottom: "16px" }}>
                  {history.length} {history.length === 1 ? "item" : "items"}
                </div>
                <HistoryTab history={history} onRestore={handleRestore} onDelete={handleDeleteHistory} />
              </div>
            )}

          </div>
        </div>

        {/* ── Login modal ── */}
        {!loggedIn && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }}>
            <div style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: "16px", padding: "40px", width: "340px" }}>
              <div style={{ textAlign: "center", marginBottom: "28px" }}>
                <div style={{ fontSize: "22px", fontWeight: "600", marginBottom: "6px" }}>Room AI</div>
                <div style={{ fontSize: "13px", color: "#555" }}>{authMode === "login" ? "Sign in to continue" : "Create an account"}</div>
              </div>

              <div style={{ display: "flex", background: "#0f0f0f", borderRadius: "8px", padding: "4px", marginBottom: "24px" }}>
                {["login", "register"].map(tab => (
                  <button key={tab} onClick={() => { setAuthMode(tab); setLoginError(""); }} style={{ flex: 1, padding: "8px", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "500", transition: "all 0.15s", background: authMode === tab ? "white" : "transparent", color: authMode === tab ? "black" : "#555" }}>
                    {tab === "login" ? "Sign In" : "Register"}
                  </button>
                ))}
              </div>

              <div style={{ marginBottom: "14px" }}>
                <label style={{ fontSize: "11px", color: "#555", letterSpacing: "1px", textTransform: "uppercase" }}>Username</label>
                <input type="text" value={loginData.username} onChange={e => setLoginData(p => ({ ...p, username: e.target.value }))} style={{ width: "100%", marginTop: "6px", padding: "10px 14px", background: "#0f0f0f", border: "1px solid #2a2a2a", borderRadius: "8px", color: "white", fontSize: "14px", outline: "none" }} placeholder="Enter username" />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ fontSize: "11px", color: "#555", letterSpacing: "1px", textTransform: "uppercase" }}>Password</label>
                <input type="password" value={loginData.password} onChange={e => setLoginData(p => ({ ...p, password: e.target.value }))} onKeyDown={e => e.key === "Enter" && (authMode === "login" ? handleLogin() : handleRegister())} style={{ width: "100%", marginTop: "6px", padding: "10px 14px", background: "#0f0f0f", border: "1px solid #2a2a2a", borderRadius: "8px", color: "white", fontSize: "14px", outline: "none" }} placeholder="Enter password" />
              </div>

              {loginError && <div style={{ fontSize: "12px", color: "#e05c5c", marginBottom: "14px", textAlign: "center" }}>{loginError}</div>}

              {authMode === "register" && <div style={{ fontSize: "11px", color: "#444", marginBottom: "14px", textAlign: "center" }}>After registering, sign in with your new account</div>}

              <button onClick={authMode === "login" ? handleLogin : handleRegister} style={{ width: "100%", padding: "11px", background: "white", color: "black", border: "none", borderRadius: "8px", fontWeight: "600", fontSize: "14px", cursor: "pointer" }}>
                {authMode === "login" ? "Sign In" : "Create Account"}
              </button>
            </div>
          </div>
        )}

      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}