
import React, { useRef, useEffect } from 'react';
import { PendantImage } from '../types';
import { drawCropShape } from '../utils/canvasUtils';

interface PrintPreviewProps {
  images: PendantImage[];
}

const PrintItemCanvas: React.FC<{ item: PendantImage }> = ({ item }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Use high DPI for print (300 DPI)
    // 1 cm = 300 / 2.54 = ~118.11 pixels
    const DPI_FACTOR = 118.11;
    const pxW = item.widthCm * DPI_FACTOR;
    const pxH = item.heightCm * DPI_FACTOR;

    canvas.width = pxW;
    canvas.height = pxH;

    const img = new Image();
    img.src = item.src;
    img.onload = () => {
      ctx.save();
      
      // Draw Clip
      drawCropShape(ctx, item.shape, 0, 0, pxW, pxH);
      ctx.clip();

      // We need to scale the transforms to match the print resolution
      // The editor 800x800 size needs to be translated.
      // Easiest way: User transforms are in "logical editor pixels".
      // Let's assume editor size (400) is roughly 1:1 with cm for transform scale purposes.
      const editorReferenceSize = 400; 
      const editorToPrintScale = pxW / editorReferenceSize;

      ctx.translate(pxW / 2 + (item.transform.x * (pxW/400)), pxH / 2 + (item.transform.y * (pxH/400)));
      ctx.rotate((item.transform.rotate * Math.PI) / 180);
      ctx.scale(item.transform.scale * editorToPrintScale, item.transform.scale * editorToPrintScale);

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

      // Thin hairline for cutting if necessary
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      drawCropShape(ctx, item.shape, 0, 0, pxW, pxH);
      ctx.stroke();
    };
  }, [item]);

  return (
    <div className="flex flex-col items-center">
      <canvas 
        ref={canvasRef} 
        style={{ width: `${item.widthCm}cm`, height: `${item.heightCm}cm` }}
        className="shadow-sm border border-slate-100"
      />
      <span className="text-[10px] text-slate-400 mt-1">{item.widthCm}x{item.heightCm}cm</span>
    </div>
  );
};

const PrintPreview: React.FC<PrintPreviewProps> = ({ images }) => {
  return (
    <div className="print-page bg-white shadow-2xl mx-auto flex flex-wrap content-start gap-8 p-12">
      {images.map((img) => (
        <PrintItemCanvas key={img.id} item={img} />
      ))}
      
      {images.length === 0 && (
        <div className="w-full h-full flex items-center justify-center border-2 border-dashed border-slate-200 rounded-xl text-slate-400 italic">
          No images added to print.
        </div>
      )}
    </div>
  );
};

export default PrintPreview;
