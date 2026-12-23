import "./ResultPanel.css";

function ResultPanel({ mode, resultImage, analysis, loading }) {
  return (
    <div className="panel">
      {loading && <p>Processing...</p>}

      {mode === "generate" && resultImage && (
        <img src={resultImage} alt="generated" />
      )}

      {mode === "edit" && resultImage && (
        <img src={resultImage} alt="edited" />
      )}

      {mode === "analyze" && analysis && (
        <div className="result-card">
          <p>Room: {analysis.room_type}</p>
          <p>Style: {analysis.style}</p>
        </div>
      )}
    </div>
  );
}

export default ResultPanel;