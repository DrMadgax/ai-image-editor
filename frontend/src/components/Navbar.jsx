import "./Navbar.css";

function Navbar({ mode, setMode }) {
  return (
    <div className="navbar">
      <h1>AI Image Studio</h1>

      <div className="mode-switch">
        <button
          className={mode === "generate" ? "active" : ""}
          onClick={() => setMode("generate")}
        >
          Generate
        </button>

        <button
          className={mode === "edit" ? "active" : ""}
          onClick={() => setMode("edit")}
        >
          Edit
        </button>

        <button
          className={mode === "analyze" ? "active" : ""}
          onClick={() => setMode("analyze")}
        >
          Analyze
        </button>
      </div>
    </div>
  );
}

export default Navbar;