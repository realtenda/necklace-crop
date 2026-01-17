
export enum CropShape {
  CIRCLE = 'CIRCLE',
  HEART = 'HEART',
  OVAL = 'OVAL',
  SQUARE = 'SQUARE',
  RECTANGLE = 'RECTANGLE'
}

export interface Transform {
  x: number;
  y: number;
  scale: number;
  rotate: number;
}

export interface PendantImage {
  id: string;
  name: string;
  src: string;
  shape: CropShape;
  widthCm: number;
  heightCm: number;
  transform: Transform;
}

export interface AppState {
  images: PendantImage[];
  selectedIndex: number;
  isPrintMode: boolean;
}
