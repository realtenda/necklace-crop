
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { PendantImage, CropShape, Transform } from '../types';
import { drawCropShape } from '../utils/canvasUtils';

interface EditorCanvasProps {
  item: PendantImage;
  onUpdateTransform: (transform: Transform) => void;
}

const EditorCanvas: React.FC<EditorCanvasProps> = ({ item, onUpdateTransform }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

  // Load image
  useEffect(() => {
    const i = new Image();
    i.src = item.src;
    i.onload = () => setImg(i);
  }, [item.src]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    // 1. Draw Background (Dark checkerboard)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, width, height);

    // 2. Setup "Safe Area" (The Crop Zone)
    const padding = 40;
    const cropSize = Math.min(width, height) - padding * 2;
    const cropX = (width - cropSize) / 2;
    const cropY = (height - cropSize) / 2;

    // We keep a specific aspect ratio for the crop based on cm dimensions
    const ratio = item.widthCm / item.heightCm;
    let drawW = cropSize;
    let drawH = cropSize;
    if (ratio > 1) drawH = cropSize / ratio;
    else drawW = cropSize * ratio;

    const finalCropX = (width - drawW) / 2;
    const finalCropY = (height - drawH) / 2;

    // 3. Draw Image with Clip
    ctx.save();
    
    // Create Clip Path
    drawCropShape(ctx, item.shape, finalCropX, finalCropY, drawW, drawH);
    ctx.clip();

    // Draw Image with transforms
    ctx.translate(width / 2 + item.transform.x, height / 2 + item.transform.y);
    ctx.rotate((item.transform.rotate * Math.PI) / 180);
    ctx.scale(item.transform.scale, item.transform.scale);

    // Draw centered image
    const imgRatio = img.width / img.height;
    let imgDrawW, imgDrawH;
    if (imgRatio > 1) {
      imgDrawW = 400;
      imgDrawH = 400 / imgRatio;
    } else {
      imgDrawH = 400;
      imgDrawW = 400 * imgRatio;
    }
    ctx.drawImage(img, -imgDrawW / 2, -imgDrawH / 2, imgDrawW, imgDrawH);
    
    ctx.restore();

    // 4. Draw Overlay (UI helpers)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    drawCropShape(ctx, item.shape, finalCropX, finalCropY, drawW, drawH);
    ctx.stroke();

    // Dim area outside crop
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    drawCropShape(ctx, item.shape, finalCropX, finalCropY, drawW, drawH);
    ctx.fill('evenodd');

  }, [img, item]);

  useEffect(() => {
    draw();
  }, [draw]);

  // Interaction handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastMousePos.x;
    const dy = e.clientY - lastMousePos.y;

    onUpdateTransform({
      ...item.transform,
      x: item.transform.x + dx,
      y: item.transform.y + dy,
    });
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleWheel = (e: React.WheelEvent) => {
    const scaleFactor = 1.1;
    const newScale = e.deltaY < 0 
      ? item.transform.scale * scaleFactor 
      : item.transform.scale / scaleFactor;
    
    onUpdateTransform({
      ...item.transform,
      scale: Math.max(0.1, Math.min(10, newScale)),
    });
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full aspect-square bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-700 cursor-move"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      <canvas 
        ref={canvasRef}
        width={800}
        height={800}
        className="w-full h-full object-contain"
      />
      <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full text-xs text-white pointer-events-none">
        Drag to move • Scroll to zoom
      </div>
    </div>
  );
};

export default EditorCanvas;
