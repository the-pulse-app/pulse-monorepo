'use client';

import React, { type SyntheticEvent } from 'react';

import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type Crop,
  type PixelCrop,
} from 'react-image-crop';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
} from '@/components/ui/dialog';

import 'react-image-crop/dist/ReactCrop.css';
import { CropIcon, Trash2Icon } from 'lucide-react';

// Define the FileWithPreview type
export interface FileWithPreview extends File {
  preview: string;
}

interface ImageCropperProps {
  dialogOpen: boolean;
  setDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  selectedFile: FileWithPreview | null;
  setSelectedFile: React.Dispatch<React.SetStateAction<FileWithPreview | null>>;
  onCrop?: (croppedImage: Blob | File) => void;
  aspect?: number;
}

export function ImageCropper({
  dialogOpen,
  setDialogOpen,
  selectedFile,
  setSelectedFile,
  onCrop,
  aspect = 1,
}: ImageCropperProps) {
  const imgRef = React.useRef<HTMLImageElement | null>(null);

  const [crop, setCrop] = React.useState<Crop>();
  const [completedCrop, setCompletedCrop] = React.useState<PixelCrop>();

  function onImageLoad(e: SyntheticEvent<HTMLImageElement>) {
    if (aspect) {
      const { width, height } = e.currentTarget;
      setCrop(centerAspectCrop(width, height, aspect));
    }
  }

  async function getCroppedBlob(
    image: HTMLImageElement,
    cropArea: PixelCrop,
  ): Promise<Blob> {
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    canvas.width = cropArea.width * scaleX;
    canvas.height = cropArea.height * scaleY;

    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      ctx.drawImage(
        image,
        cropArea.x * scaleX,
        cropArea.y * scaleY,
        cropArea.width * scaleX,
        cropArea.height * scaleY,
        0,
        0,
        cropArea.width * scaleX,
        cropArea.height * scaleY,
      );
    }

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', 0.95);
    });
    if (!blob) {
      throw new Error('No se pudo recortar la imagen.');
    }
    return blob;
  }

  async function onCropAction() {
    try {
      if (!imgRef.current || !completedCrop?.width || !completedCrop.height) {
        throw new Error('No se pudo recortar la imagen.');
      }
      const croppedBlob = await getCroppedBlob(imgRef.current, completedCrop);
      if (onCrop) {
        onCrop(croppedBlob);
      }
      setDialogOpen(false);
    } catch {
      alert('¡Algo salió mal!');
    }
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogContent className="p-0 gap-0 w-[96vw] max-w-[96vw] h-[92vh] max-h-[92vh] overflow-hidden grid-rows-[1fr_auto]">
        <div className="p-4 md:p-6 min-h-0 overflow-hidden flex justify-center items-center">
          <ReactCrop
            crop={crop}
            onChange={(_, percentCrop) => setCrop(percentCrop)}
            onComplete={setCompletedCrop}
            aspect={aspect}
            className="max-h-full max-w-full"
          >
            <img
              ref={imgRef}
              className="max-w-full max-h-full object-contain block"
              alt="Recortador de imagen"
              src={selectedFile?.preview}
              onLoad={onImageLoad}
              style={{ width: 'auto', height: 'auto' }}
            />
          </ReactCrop>
        </div>
        <DialogFooter className="p-4 md:p-6 pt-0 justify-center">
          <DialogClose asChild>
            <Button
              size={'sm'}
              type="reset"
              className="w-fit"
              variant={'outline'}
              onClick={() => {
                setSelectedFile(null);
              }}
            >
              <Trash2Icon className="mr-1.5 size-4" />
              Cancelar
            </Button>
          </DialogClose>
          <Button
            type="submit"
            size={'sm'}
            className="w-fit"
            onClick={onCropAction}
          >
            <CropIcon className="mr-1.5 size-4" />
            Recortar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Helper function to center the crop
export function centerAspectCrop(
  mediaWidth: number,
  mediaHeight: number,
  aspect: number,
  coverage = 100,
): Crop {
  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: coverage,
      },
      aspect,
      mediaWidth,
      mediaHeight,
    ),
    mediaWidth,
    mediaHeight,
  );
}

// Legacy interface for backward compatibility
export interface CropConstraints {
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  aspectRatio?: number;
  fixedRatio?: boolean;
}

export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}
