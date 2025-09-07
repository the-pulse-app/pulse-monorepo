import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from './button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './dialog';
import { Slider } from './slider';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

export interface CropConstraints {
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  aspectRatio?: number; // width/height ratio, e.g., 16/9
  fixedRatio?: boolean; // if true, maintains exact aspect ratio
}

export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ImageCropProps {
  imageFile: File;
  isOpen: boolean;
  onClose: () => void;
  onCrop: (croppedImageBlob: Blob, cropArea: CropArea) => void;
  constraints?: CropConstraints;
  initialCrop?: Partial<CropArea>;
}

export function ImageCrop({
  imageFile,
  isOpen,
  onClose,
  onCrop,
  constraints = {},
  initialCrop,
}: ImageCropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cropCanvasRef = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [cropArea, setCropArea] = useState<CropArea>({
    x: 50,
    y: 50,
    width: 200,
    height: 200,
  });
  const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 });

  // Default constraints
  const { maxWidth = 800, maxHeight = 600, aspectRatio } = constraints;

  // Load image when file changes
  useEffect(() => {
    if (!imageFile) return;

    const img = new Image();
    const objectUrl = URL.createObjectURL(imageFile);

    img.onload = () => {
      setImage(img);

      // Set initial crop area based on image size and constraints
      const initialWidth = Math.min(img.width * 0.8, maxWidth);
      const initialHeight = aspectRatio
        ? initialWidth / aspectRatio
        : Math.min(img.height * 0.8, maxHeight);

      setCropArea({
        x: (img.width - initialWidth) / 2,
        y: (img.height - initialHeight) / 2,
        width: initialWidth,
        height: initialHeight,
        ...initialCrop,
      });

      // Center image
      if (canvasRef.current) {
        const canvas = canvasRef.current;
        setImagePosition({
          x: (canvas.width - img.width) / 2,
          y: (canvas.height - img.height) / 2,
        });
      }
    };

    img.src = objectUrl;

    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile, maxWidth, maxHeight, aspectRatio, initialCrop]);

  // Draw canvas
  const drawCanvas = useCallback(() => {
    if (!image || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Save context
    ctx.save();

    // Apply zoom and translation
    ctx.scale(zoom, zoom);
    ctx.translate(imagePosition.x / zoom, imagePosition.y / zoom);

    // Draw image
    ctx.drawImage(image, 0, 0);

    // Restore context
    ctx.restore();

    // Draw crop overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Clear crop area
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillRect(
      imagePosition.x + cropArea.x * zoom,
      imagePosition.y + cropArea.y * zoom,
      cropArea.width * zoom,
      cropArea.height * zoom,
    );

    // Reset composite operation
    ctx.globalCompositeOperation = 'source-over';

    // Draw crop area border
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(
      imagePosition.x + cropArea.x * zoom,
      imagePosition.y + cropArea.y * zoom,
      cropArea.width * zoom,
      cropArea.height * zoom,
    );

    // Draw crop handles
    const handleSize = 8;
    const handles = [
      // Corners
      {
        x: imagePosition.x + cropArea.x * zoom - handleSize / 2,
        y: imagePosition.y + cropArea.y * zoom - handleSize / 2,
      },
      {
        x:
          imagePosition.x +
          (cropArea.x + cropArea.width) * zoom -
          handleSize / 2,
        y: imagePosition.y + cropArea.y * zoom - handleSize / 2,
      },
      {
        x: imagePosition.x + cropArea.x * zoom - handleSize / 2,
        y:
          imagePosition.y +
          (cropArea.y + cropArea.height) * zoom -
          handleSize / 2,
      },
      {
        x:
          imagePosition.x +
          (cropArea.x + cropArea.width) * zoom -
          handleSize / 2,
        y:
          imagePosition.y +
          (cropArea.y + cropArea.height) * zoom -
          handleSize / 2,
      },
    ];

    ctx.fillStyle = '#ffffff';
    handles.forEach((handle) => {
      ctx.fillRect(handle.x, handle.y, handleSize, handleSize);
    });
  }, [image, zoom, imagePosition, cropArea]);

  // Update canvas when dependencies change
  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  // Canvas resize handler
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        const canvas = canvasRef.current;
        const parent = canvas.parentElement;
        if (parent) {
          canvas.width = parent.clientWidth;
          canvas.height = parent.clientHeight;
          drawCanvas();
        }
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawCanvas]);

  // Mouse event handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if click is within crop area
    const cropX = imagePosition.x + cropArea.x * zoom;
    const cropY = imagePosition.y + cropArea.y * zoom;
    const cropWidth = cropArea.width * zoom;
    const cropHeight = cropArea.height * zoom;

    if (
      x >= cropX &&
      x <= cropX + cropWidth &&
      y >= cropY &&
      y <= cropY + cropHeight
    ) {
      setIsDragging(true);
      setDragStart({ x: x - cropX, y: y - cropY });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Update crop position
    const newX = (x - dragStart.x - imagePosition.x) / zoom;
    const newY = (y - dragStart.y - imagePosition.y) / zoom;

    setCropArea((prev) => ({
      ...prev,
      x: Math.max(0, Math.min(newX, (image?.width || 0) - prev.width)),
      y: Math.max(0, Math.min(newY, (image?.height || 0) - prev.height)),
    }));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Zoom handlers
  const handleZoomChange = (newZoom: number[]) => {
    setZoom(newZoom[0]);
  };

  const zoomIn = () => setZoom((prev) => Math.min(prev + 0.1, 3));
  const zoomOut = () => setZoom((prev) => Math.max(prev - 0.1, 0.5));

  // Reset function
  const handleReset = () => {
    setZoom(1);
    setImagePosition({ x: 0, y: 0 });
    if (image) {
      const initialWidth = Math.min(image.width * 0.8, maxWidth);
      const initialHeight = aspectRatio
        ? initialWidth / aspectRatio
        : Math.min(image.height * 0.8, maxHeight);

      setCropArea({
        x: (image.width - initialWidth) / 2,
        y: (image.height - initialHeight) / 2,
        width: initialWidth,
        height: initialHeight,
      });
    }
  };

  // Crop function
  const handleCropImage = async () => {
    if (!image || !cropCanvasRef.current) return;

    const cropCanvas = cropCanvasRef.current;
    const ctx = cropCanvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to crop area size
    cropCanvas.width = cropArea.width;
    cropCanvas.height = cropArea.height;

    // Draw cropped image
    ctx.drawImage(
      image,
      cropArea.x,
      cropArea.y,
      cropArea.width,
      cropArea.height,
      0,
      0,
      cropArea.width,
      cropArea.height,
    );

    // Convert to blob
    cropCanvas.toBlob(
      (blob) => {
        if (blob) {
          onCrop(blob, cropArea);
          onClose();
        }
      },
      'image/jpeg',
      0.9,
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Recortar Imagen</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col space-y-4">
          {/* Canvas Container */}
          <div
            className="relative bg-gray-100 rounded-lg overflow-hidden"
            style={{ height: '400px' }}
          >
            <canvas
              ref={canvasRef}
              className="w-full h-full cursor-move"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            />
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between space-x-4">
            {/* Zoom Controls */}
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={zoomOut}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <div className="flex items-center space-x-2 min-w-[200px]">
                <span className="text-sm text-gray-500">Zoom:</span>
                <Slider
                  value={[zoom]}
                  onValueChange={handleZoomChange}
                  min={0.5}
                  max={3}
                  step={0.1}
                  className="flex-1"
                />
                <span className="text-sm text-gray-500 min-w-[40px]">
                  {Math.round(zoom * 100)}%
                </span>
              </div>
              <Button variant="outline" size="sm" onClick={zoomIn}>
                <ZoomIn className="h-4 w-4" />
              </Button>
            </div>

            {/* Reset Button */}
            <Button variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Restablecer
            </Button>
          </div>

          {/* Crop Info */}
          <div className="text-sm text-gray-500 text-center">
            Área de recorte: {Math.round(cropArea.width)} ×{' '}
            {Math.round(cropArea.height)} px
            {aspectRatio && (
              <span className="ml-2">(Ratio: {aspectRatio.toFixed(2)})</span>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleCropImage}>Recortar Imagen</Button>
        </DialogFooter>

        {/* Hidden canvas for cropping */}
        <canvas ref={cropCanvasRef} className="hidden" />
      </DialogContent>
    </Dialog>
  );
}
