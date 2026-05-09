import React, { useRef } from 'react';
import Cropper, { ReactCropperElement } from 'react-cropper';
import 'cropperjs/dist/cropper.css';
import { Button } from './ui/button';

interface PhotoCropperProps {
  image: string;
  onCrop: (croppedImageBlob: Blob) => void;
  onCancel: () => void;
}

export function PhotoCropper({ image, onCrop, onCancel }: PhotoCropperProps) {
  const cropperRef = useRef<ReactCropperElement>(null);

  const handleCrop = () => {
    const cropper = cropperRef.current?.cropper;
    if (cropper) {
      cropper.getCroppedCanvas({
        width: 400,
        height: 400,
      }).toBlob((blob) => {
        if (blob) {
          onCrop(blob);
        }
      }, 'image/jpeg', 0.8);
    }
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-md border bg-muted">
        <Cropper
          src={image}
          style={{ height: 400, width: '100%' }}
          initialAspectRatio={1}
          aspectRatio={1}
          guides={false}
          ref={cropperRef}
          viewMode={1}
          background={false}
        />
      </div>
      <div className="flex gap-2 justify-end">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleCrop}>Crop & Save</Button>
      </div>
    </div>
  );
}
