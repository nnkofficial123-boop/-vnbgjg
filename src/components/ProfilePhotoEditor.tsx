import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  Check,
  FlipHorizontal2,
  RotateCcw,
  RotateCw,
  Sun,
  Upload,
  X,
  ZoomIn,
} from 'lucide-react';
import { readImageFileAsDataUrl } from '../utils/accountStorage';

type FilterPreset = 'none' | 'cool' | 'mono' | 'warm';

const FILTER_PRESETS: { id: FilterPreset; label: string; cssFilter: string }[] = [
  { id: 'none', label: 'Original', cssFilter: '' },
  { id: 'cool', label: 'Electric Blue', cssFilter: 'saturate(1.15) hue-rotate(-6deg)' },
  { id: 'mono', label: 'Crisp B&W', cssFilter: 'grayscale(1)' },
  { id: 'warm', label: 'Warm Glow', cssFilter: 'sepia(0.24) saturate(1.18)' },
];

interface ProfilePhotoEditorProps {
  sourceImageUrl: string;
  onSave: (editedDataUrl: string) => void;
  onCancel: () => void;
}

export function ProfilePhotoEditor({
  sourceImageUrl,
  onSave,
  onCancel,
}: ProfilePhotoEditorProps) {
  const [imageSrc, setImageSrc] = useState(sourceImageUrl);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [filterPreset, setFilterPreset] = useState<FilterPreset>('none');
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; startOx: number; startOy: number } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setImageSrc(sourceImageUrl);
    setZoom(1);
    setRotation(0);
    setFlipX(false);
    setOffsetX(0);
    setOffsetY(0);
    setBrightness(100);
    setContrast(100);
    setFilterPreset('none');
    setErrorMsg(null);
  }, [sourceImageUrl]);

  const drawFrame = (
    canvas: HTMLCanvasElement,
    img: HTMLImageElement,
    size: number,
    options: {
      zoom: number;
      rotation: number;
      flipX: boolean;
      offsetX: number;
      offsetY: number;
      brightness: number;
      contrast: number;
      filterPreset: FilterPreset;
      showCircularMask: boolean;
    }
  ) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = size;
    canvas.height = size;
    ctx.clearRect(0, 0, size, size);

    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, size, size);

    const preset = FILTER_PRESETS.find((p) => p.id === options.filterPreset);
    const filterString = [
      `brightness(${options.brightness}%)`,
      `contrast(${options.contrast}%)`,
      preset?.cssFilter || '',
    ]
      .filter(Boolean)
      .join(' ');

    ctx.save();
    ctx.filter = filterString;

    // Fit shortest side cleanly inside canvas square before zoom
    const rad = (options.rotation * Math.PI) / 180;
    const isQuarterTurn = Math.abs(options.rotation % 180) === 90;
    const effW = isQuarterTurn ? img.height : img.width;
    const effH = isQuarterTurn ? img.width : img.height;
    const baseScale = Math.max(size / effW, size / effH);
    const totalScale = baseScale * options.zoom;

    const scaledOffsetX = (options.offsetX / 240) * size;
    const scaledOffsetY = (options.offsetY / 240) * size;

    ctx.translate(size / 2 + scaledOffsetX, size / 2 + scaledOffsetY);
    ctx.rotate(rad);
    ctx.scale((options.flipX ? -1 : 1) * totalScale, totalScale);

    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();

    if (options.showCircularMask) {
      ctx.save();
      ctx.fillStyle = 'rgba(9, 13, 22, 0.58)';
      ctx.beginPath();
      ctx.rect(0, 0, size, size);
      ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2, true);
      ctx.fill();

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  };

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      loadedImageRef.current = img;
      if (previewCanvasRef.current) {
        drawFrame(previewCanvasRef.current, img, 240, {
          zoom,
          rotation,
          flipX,
          offsetX,
          offsetY,
          brightness,
          contrast,
          filterPreset,
          showCircularMask: true,
        });
      }
    };
    img.onerror = () => {
      setErrorMsg('Unable to render the selected photo.');
    };
    img.src = imageSrc;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageSrc]);

  useEffect(() => {
    const img = loadedImageRef.current;
    const canvas = previewCanvasRef.current;
    if (!img || !canvas) return;
    drawFrame(canvas, img, 240, {
      zoom,
      rotation,
      flipX,
      offsetX,
      offsetY,
      brightness,
      contrast,
      filterPreset,
      showCircularMask: true,
    });
  }, [zoom, rotation, flipX, offsetX, offsetY, brightness, contrast, filterPreset]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startOx: offsetX,
      startOy: offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const maxPan = Math.max(40, 110 * zoom);
    setOffsetX(Math.max(-maxPan, Math.min(maxPan, dragStartRef.current.startOx + dx)));
    setOffsetY(Math.max(-maxPan, Math.min(maxPan, dragStartRef.current.startOy + dy)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setFlipX(false);
    setOffsetX(0);
    setOffsetY(0);
    setBrightness(100);
    setContrast(100);
    setFilterPreset('none');
  };

  const handleFileSwap = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const nextUrl = await readImageFileAsDataUrl(file);
      setImageSrc(nextUrl);
      handleReset();
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load image.');
    }
  };

  const handleSave = () => {
    const img = loadedImageRef.current;
    if (!img) return;
    const exportCanvas = document.createElement('canvas');
    drawFrame(exportCanvas, img, 240, {
      zoom,
      rotation,
      flipX,
      offsetX,
      offsetY,
      brightness,
      contrast,
      filterPreset,
      showCircularMask: false,
    });
    onSave(exportCanvas.toDataURL('image/jpeg', 0.88));
  };

  return (
    <div className="mt-4 space-y-5">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <p className="text-xs font-semibold text-sky-300">Profile Picture Editor</p>
          <p className="text-[11px] text-slate-400">
            Drag photo to reposition, zoom, rotate, flip, or apply lighting filters.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/15 bg-[#0b1120] px-2.5 py-1 text-xs text-slate-300 hover:border-white/30 hover:text-white"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back</span>
        </button>
      </div>

      {errorMsg && (
        <p role="alert" className="text-xs font-medium text-rose-300">
          {errorMsg}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        {/* Interactive Crop Canvas */}
        <div className="flex flex-col items-center justify-center gap-3 md:col-span-5">
          <div className="relative rounded-xl border border-sky-400/35 bg-[#090d16] p-2 shadow-[0_0_24px_rgba(56,189,248,0.22)]">
            <canvas
              ref={previewCanvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="h-[220px] w-[220px] touch-none cursor-grab rounded-lg active:cursor-grabbing"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSwap}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#0b1120] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/50"
            >
              <Upload className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              <span>Replace Photo</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#0b1120] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/30 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Editing Controls */}
        <div className="space-y-4 md:col-span-7">
          {/* Transform Buttons: Rotate & Flip */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#0b1120] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/50"
            >
              <RotateCw className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              <span>Rotate 90°</span>
            </button>
            <button
              type="button"
              onClick={() => setFlipX((f) => !f)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                flipX
                  ? 'border-sky-400 bg-sky-400/15 text-sky-200'
                  : 'border-white/15 bg-[#0b1120] text-slate-200 hover:border-sky-400/50'
              }`}
            >
              <FlipHorizontal2 className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              <span>Flip Horizontal</span>
            </button>
          </div>

          {/* Zoom Slider */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="photo-zoom-slider" className="inline-flex items-center gap-1.5 text-slate-300">
                <ZoomIn className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                <span>Zoom</span>
              </label>
              <span className="font-mono text-sky-300 tabular-nums">{zoom.toFixed(2)}×</span>
            </div>
            <input
              id="photo-zoom-slider"
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="mt-1.5 h-2 w-full cursor-pointer accent-sky-400"
            />
          </div>

          {/* Brightness & Contrast Sliders */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="photo-brightness-slider" className="inline-flex items-center gap-1.5 text-slate-300">
                  <Sun className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                  <span>Brightness</span>
                </label>
                <span className="font-mono text-slate-300 tabular-nums">{brightness}%</span>
              </div>
              <input
                id="photo-brightness-slider"
                type="range"
                min={70}
                max={130}
                step={2}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="mt-1.5 h-2 w-full cursor-pointer accent-sky-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="photo-contrast-slider" className="text-slate-300">
                  Contrast
                </label>
                <span className="font-mono text-slate-300 tabular-nums">{contrast}%</span>
              </div>
              <input
                id="photo-contrast-slider"
                type="range"
                min={70}
                max={135}
                step={2}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="mt-1.5 h-2 w-full cursor-pointer accent-sky-400"
              />
            </div>
          </div>

          {/* Color Filter Presets */}
          <div>
            <p className="text-xs font-medium text-slate-300">Filter Tone</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {FILTER_PRESETS.map((preset) => {
                const active = filterPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setFilterPreset(preset.id)}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-sky-400 bg-sky-400/15 text-sky-200'
                        : 'border-white/10 bg-[#0b1120] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[42px] rounded-lg border border-white/15 bg-[#0b1120] px-4 py-2 text-xs font-medium text-slate-300 hover:border-white/30 hover:text-white"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-sky-400 px-5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300"
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Apply Edited Photo</span>
        </button>
      </div>
    </div>
  );
}
