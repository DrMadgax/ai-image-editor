import "./PromptPanel.css";

function PromptPanel({
  mode,
  prompt,
  setPrompt,
  onGenerate,
  onEdit,
  onAnalyze,
  loading,
}) {
  return (
    <div className="panel">
      <h2>Controls</h2>

      {(mode === "generate" || mode === "edit") && (
        <textarea
          placeholder="Enter prompt..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      )}

      {mode === "generate" && (
        <button onClick={onGenerate}>
          {loading ? "Generating..." : "Generate Image"}
        </button>
      )}

      {mode === "edit" && (
        <button onClick={onEdit}>
          {loading ? "Editing..." : "Edit Image"}
        </button>
      )}

      {mode === "analyze" && (
        <button onClick={onAnalyze}>
          {loading ? "Analyzing..." : "Analyze Image"}
        </button>
      )}
    </div>
  );
}

export default PromptPanel;