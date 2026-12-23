import { useRef, useState } from "react";
import { Stage, Layer, Rect, Image as KonvaImage } from "react-konva";
import "./ImageCanvas.css";

function ImageCanvas({
  image,
  setImage,
  selection,
  setSelection,
  setImageFile,
}) {
  const [imgObj, setImgObj] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const stageRef = useRef();

  // 📌 Upload image
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);

    const imageUrl = URL.createObjectURL(file);
    setImage(imageUrl);

    const img = new window.Image();
    img.src = imageUrl;
    img.onload = () => {
      setImgObj(img);
    };
  };

  // 📌 Mouse down (start selection)
  const handleMouseDown = (e) => {
    if (!imgObj) return;

    const pos = e.target.getStage().getPointerPosition();

    setSelection({
      x: pos.x,
      y: pos.y,
      width: 0,
      height: 0,
    });

    setIsDrawing(true);
  };

  // 📌 Mouse move (draw rectangle)
  const handleMouseMove = (e) => {
    if (!isDrawing || !selection) return;

    const pos = e.target.getStage().getPointerPosition();

    setSelection({
      ...selection,
      width: pos.x - selection.x,
      height: pos.y - selection.y,
    });
  };

  // 📌 Mouse up (finish selection)
  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  return (
    <div className="panel">
      {/* Upload */}
      <input
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="upload-input"
      />

      {/* Canvas Container */}
      <div className="canvas-container">
        <Stage
          width={700}
          height={400}
          ref={stageRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className="stage"
        >
          <Layer>
            {imgObj && (
              <KonvaImage image={imgObj} width={700} height={400} />
            )}

            {selection && (
              <Rect
                x={selection.x}
                y={selection.y}
                width={selection.width}
                height={selection.height}
                stroke="#22d3ee"
                strokeWidth={2}
                dash={[6, 4]}
              />
            )}
          </Layer>
        </Stage>
      </div>

      {/* Selection info */}
      {selection && (
        <div className="selection-info">
          <p>
            <strong>Selection:</strong>
          </p>
          <p>X: {Math.round(selection.x)}</p>
          <p>Y: {Math.round(selection.y)}</p>
          <p>W: {Math.round(selection.width)}</p>
          <p>H: {Math.round(selection.height)}</p>
        </div>
      )}
    </div>
  );
}

export default ImageCanvas;