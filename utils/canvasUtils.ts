
import { CropShape } from '../types';

export const drawCropShape = (
  ctx: CanvasRenderingContext2D,
  shape: CropShape,
  x: number,
  y: number,
  w: number,
  h: number
) => {
  ctx.beginPath();
  switch (shape) {
    case CropShape.CIRCLE:
      ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
      break;
    case CropShape.OVAL:
      ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      break;
    case CropShape.SQUARE:
    case CropShape.RECTANGLE:
      ctx.rect(x, y, w, h);
      break;
    case CropShape.HEART:
      drawHeart(ctx, x, y, w, h);
      break;
  }
  ctx.closePath();
};

const drawHeart = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
  const topCurveHeight = h * 0.3;
  ctx.moveTo(x + w / 2, y + topCurveHeight);
  // Top left curve
  ctx.bezierCurveTo(
    x + w / 2, y, 
    x, y, 
    x, y + topCurveHeight
  );
  // Bottom left curve
  ctx.bezierCurveTo(
    x, y + (h + topCurveHeight) / 2, 
    x + w / 2, y + (h + topCurveHeight) / 2, 
    x + w / 2, y + h
  );
  // Bottom right curve
  ctx.bezierCurveTo(
    x + w / 2, y + (h + topCurveHeight) / 2, 
    x + w, y + (h + topCurveHeight) / 2, 
    x + w, y + topCurveHeight
  );
  // Top right curve
  ctx.bezierCurveTo(
    x + w, y, 
    x + w / 2, y, 
    x + w / 2, y + topCurveHeight
  );
};
