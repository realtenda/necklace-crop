
import React, { useState, useRef } from 'react';
import { PendantImage, CropShape, Transform } from '../types';
import { Circle, Heart, Square, RotateCcw, Copy, Trash2, Sparkles, Loader2 } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

interface ControlsProps {
  item: PendantImage;
  onUpdate: (updates: Partial<PendantImage>) => void;
  onDelete: () => void;
  onInherit: () => void;
  canInherit: boolean;
}

const Controls: React.FC<ControlsProps> = ({ item, onUpdate, onDelete, onInherit, canInherit }) => {
  const [isDetecting, setIsDetecting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const shapes = [
    { id: CropShape.CIRCLE, icon: <Circle className="w-5 h-5" />, label: 'Circle' },
    { id: CropShape.OVAL, icon: <div className="w-6 h-4 border-2 border-current rounded-full" />, label: 'Oval' },
    { id: CropShape.HEART, icon: <Heart className="w-5 h-5" />, label: 'Heart' },
    { id: CropShape.SQUARE, icon: <Square className="w-5 h-5" />, label: 'Square' },
    { id: CropShape.RECTANGLE, icon: <div className="w-6 h-4 border-2 border-current" />, label: 'Rect' },
  ];

  const handleTransformChange = (key: keyof Transform, val: number) => {
    onUpdate({
      transform: {
        ...item.transform,
        [key]: val,
      }
    });
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleAutoDetect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsDetecting(true);
    try {
      const base64Data = await fileToBase64(file);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: { mimeType: file.type, data: base64Data } },
              { text: "Analyze this necklace pendant or frame. Identify the closest matching geometric shape from this list: CIRCLE, HEART, OVAL, SQUARE, RECTANGLE. Also estimate the width and height ratio if possible, or assume 2.5cm as standard. Return a JSON object." }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              shape: {
                type: Type.STRING,
                description: "The detected shape matching one of: CIRCLE, HEART, OVAL, SQUARE, RECTANGLE",
              },
              widthCm: {
                type: Type.NUMBER,
                description: "Estimated width in cm (default to 2.5 if unclear)",
              },
              heightCm: {
                type: Type.NUMBER,
                description: "Estimated height in cm (default to 2.5 if unclear)",
              }
            },
            required: ["shape", "widthCm", "heightCm"]
          }
        }
      });

      const result = JSON.parse(response.text || '{}');
      
      // Map string back to Enum
      let detectedShape = CropShape.CIRCLE;
      if (Object.values(CropShape).includes(result.shape as CropShape)) {
        detectedShape = result.shape as CropShape;
      }

      onUpdate({
        shape: detectedShape,
        widthCm: result.widthCm || 2.5,
        heightCm: result.heightCm || 2.5,
      });

    } catch (error) {
      console.error("Detection failed:", error);
      alert("Failed to detect shape. Please try again with a clearer photo.");
    } finally {
      setIsDetecting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6 bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-slate-700 h-full overflow-y-auto">
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pendant Shape</label>
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isDetecting}
            className="flex items-center gap-1.5 text-[10px] font-bold text-blue-400 hover:text-blue-300 transition-colors uppercase tracking-widest bg-blue-500/10 px-2 py-1 rounded-md border border-blue-500/20"
          >
            {isDetecting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
            {isDetecting ? 'Detecting...' : 'Magic Detect'}
          </button>
          <input 
            type="file" 
            accept="image/*" 
            ref={fileInputRef} 
            onChange={handleAutoDetect} 
            className="hidden" 
          />
        </div>
        <div className="grid grid-cols-5 gap-2">
          {shapes.map((s) => (
            <button
              key={s.id}
              onClick={() => onUpdate({ shape: s.id })}
              className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                item.shape === s.id 
                ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-900/40' 
                : 'bg-slate-700 border-slate-600 text-slate-400 hover:border-slate-500'
              }`}
            >
              {s.icon}
              <span className="text-[10px] mt-1">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Width (cm)</label>
          <input 
            type="number" 
            step="0.1"
            value={item.widthCm}
            onChange={(e) => onUpdate({ widthCm: parseFloat(e.target.value) || 0.1 })}
            className="w-full mt-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Height (cm)</label>
          <input 
            type="number" 
            step="0.1"
            value={item.heightCm}
            onChange={(e) => onUpdate({ heightCm: parseFloat(e.target.value) || 0.1 })}
            className="w-full mt-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Scale</label>
            <span className="text-xs text-blue-400">{item.transform.scale.toFixed(2)}x</span>
          </div>
          <input 
            type="range" min="0.1" max="5" step="0.01" 
            value={item.transform.scale}
            onChange={(e) => handleTransformChange('scale', parseFloat(e.target.value))}
            className="w-full accent-blue-500"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rotation</label>
            <span className="text-xs text-blue-400">{item.transform.rotate}°</span>
          </div>
          <input 
            type="range" min="-180" max="180" step="1" 
            value={item.transform.rotate}
            onChange={(e) => handleTransformChange('rotate', parseInt(e.target.value))}
            className="w-full accent-blue-500"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 mt-auto pt-6 border-t border-slate-700">
        {canInherit && (
          <button 
            onClick={onInherit}
            className="flex items-center justify-center gap-2 w-full py-2.5 bg-slate-700 hover:bg-slate-600 rounded-xl text-sm font-medium transition-colors"
          >
            <Copy className="w-4 h-4" /> Inherit Transforms
          </button>
        )}
        <button 
          onClick={() => onUpdate({ transform: { x: 0, y: 0, scale: 1, rotate: 0 }})}
          className="flex items-center justify-center gap-2 w-full py-2.5 bg-slate-700 hover:bg-slate-600 rounded-xl text-sm font-medium transition-colors"
        >
          <RotateCcw className="w-4 h-4" /> Reset Edits
        </button>
        <button 
          onClick={onDelete}
          className="flex items-center justify-center gap-2 w-full py-2.5 bg-red-900/30 hover:bg-red-900/50 text-red-400 rounded-xl text-sm font-medium transition-colors"
        >
          <Trash2 className="w-4 h-4" /> Remove Image
        </button>
      </div>
    </div>
  );
};

export default Controls;
