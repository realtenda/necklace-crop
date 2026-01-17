
import React, { useState, useEffect } from 'react';
import { PendantImage, CropShape, Transform } from './types';
import EditorCanvas from './components/EditorCanvas';
import { Plus, Printer, Image as ImageIcon, Layout, X, ChevronRight, ChevronLeft } from 'lucide-react';
import Controls from './components/Controls';
import PrintPreview from './components/PrintPreview';

const App: React.FC = () => {
  const [images, setImages] = useState<PendantImage[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [isPrintMode, setIsPrintMode] = useState(false);

  const activeImage = images[selectedIndex];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // Fixed: Explicitly typed 'file' as 'File' to resolve 'unknown' type errors on lines 26 and 27
    const newImages: PendantImage[] = Array.from(files).map((file: File) => {
      const isFirst = images.length === 0;
      const baseTransform: Transform = isFirst ? { x: 0, y: 0, scale: 1, rotate: 0 } : { ...images[0].transform };
      
      return {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        src: URL.createObjectURL(file),
        shape: isFirst ? CropShape.CIRCLE : images[0].shape,
        widthCm: isFirst ? 2.5 : images[0].widthCm,
        heightCm: isFirst ? 2.5 : images[0].heightCm,
        transform: baseTransform,
      };
    });

    setImages(prev => [...prev, ...newImages]);
    if (images.length === 0) setSelectedIndex(0);
    else setSelectedIndex(images.length);
  };

  const updateActiveImage = (updates: Partial<PendantImage>) => {
    setImages(prev => prev.map((img, i) => i === selectedIndex ? { ...img, ...updates } : img));
  };

  const deleteActiveImage = () => {
    const newImages = images.filter((_, i) => i !== selectedIndex);
    setImages(newImages);
    setSelectedIndex(Math.max(0, selectedIndex - 1));
  };

  const inheritTransforms = () => {
    if (images.length < 2 || selectedIndex === 0) return;
    const first = images[0];
    updateActiveImage({
      shape: first.shape,
      widthCm: first.widthCm,
      heightCm: first.heightCm,
      transform: { ...first.transform }
    });
  };

  const print = () => {
    window.print();
  };

  if (isPrintMode) {
    return (
      <div className="min-h-screen bg-slate-100 py-10 px-4">
        <div className="fixed top-6 right-6 flex gap-3 no-print z-50">
          <button 
            onClick={() => setIsPrintMode(false)}
            className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-full font-bold shadow-xl hover:scale-105 transition-transform"
          >
            <X className="w-5 h-5" /> Exit Preview
          </button>
          <button 
            onClick={print}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full font-bold shadow-xl hover:scale-105 transition-transform"
          >
            <Printer className="w-5 h-5" /> Print Now
          </button>
        </div>
        <PrintPreview images={images} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-4 bg-slate-900 border-b border-slate-800 shadow-lg z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/40">
            <Layout className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            NECKLACE STUDIO
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-full text-sm font-semibold cursor-pointer transition-all border border-slate-700">
            <Plus className="w-4 h-4" /> Add Photos
            <input type="file" multiple accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
          <button 
            onClick={() => setIsPrintMode(true)}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-full text-sm font-bold shadow-lg shadow-blue-900/20 transition-all active:scale-95"
          >
            <Printer className="w-4 h-4" /> Preview Print
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Bar: Image List */}
        <div className="w-24 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-6 gap-4 overflow-y-auto">
          {images.map((img, idx) => (
            <button
              key={img.id}
              onClick={() => setSelectedIndex(idx)}
              className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                selectedIndex === idx ? 'border-blue-500 scale-110 shadow-lg shadow-blue-500/20' : 'border-slate-700 hover:border-slate-500 opacity-60 hover:opacity-100'
              }`}
            >
              <img src={img.src} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
          <label className="w-14 h-14 rounded-xl border-2 border-dashed border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-300 hover:border-slate-500 cursor-pointer transition-all">
            <Plus className="w-6 h-6" />
            <input type="file" multiple accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        {/* Center: Canvas Area */}
        <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center p-8 relative">
          {activeImage ? (
            <div className="w-full max-w-2xl flex flex-col items-center gap-6">
              <div className="flex justify-between w-full text-slate-400 text-xs font-mono">
                <span>PROJECT: {activeImage.name.toUpperCase()}</span>
                <span>IMAGE {selectedIndex + 1} OF {images.length}</span>
              </div>
              
              <div className="relative w-full">
                <EditorCanvas 
                  item={activeImage} 
                  onUpdateTransform={(t) => updateActiveImage({ transform: t })} 
                />
                
                {/* Quick Navigation Overlay */}
                {images.length > 1 && (
                  <>
                    <button 
                      onClick={() => setSelectedIndex(prev => Math.max(0, prev - 1))}
                      disabled={selectedIndex === 0}
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-black/70 disabled:opacity-0 transition-opacity"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <button 
                      onClick={() => setSelectedIndex(prev => Math.min(images.length - 1, prev + 1))}
                      disabled={selectedIndex === images.length - 1}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-black/70 disabled:opacity-0 transition-opacity"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center space-y-6">
              <div className="w-24 h-24 bg-slate-900 rounded-3xl flex items-center justify-center mx-auto border-2 border-slate-800 border-dashed">
                <ImageIcon className="w-10 h-10 text-slate-700" />
              </div>
              <div className="max-w-xs mx-auto">
                <h2 className="text-xl font-bold text-slate-300">No Image Selected</h2>
                <p className="text-slate-500 mt-2">Upload your pendant photos to start cropping and framing for print.</p>
              </div>
              <label className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold shadow-xl shadow-blue-900/30 cursor-pointer transition-all">
                <Plus className="w-5 h-5" /> Start New Project
                <input type="file" multiple accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          )}
        </div>

        {/* Right Bar: Controls */}
        <div className="w-80 border-l border-slate-800 bg-slate-900 shadow-2xl">
          {activeImage ? (
            <Controls 
              item={activeImage} 
              onUpdate={updateActiveImage} 
              onDelete={deleteActiveImage}
              onInherit={inheritTransforms}
              canInherit={selectedIndex > 0}
            />
          ) : (
            <div className="p-10 text-center text-slate-600 italic">
              Select an image to view edit controls
            </div>
          )}
        </div>
      </main>

      {/* Footer Info */}
      <footer className="bg-slate-900 px-8 py-2 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-500 uppercase tracking-[0.2em]">
        <span>Precision Pendant Tool v1.2</span>
        <span>A4 Layout Ready • High DPI Output</span>
      </footer>
    </div>
  );
};

export default App;
