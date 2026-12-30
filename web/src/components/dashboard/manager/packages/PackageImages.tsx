"use client";

import { useState, type ChangeEvent, type DragEvent } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";

import { uploadImageToImgBB } from "@/lib/upload-image";
import { Label } from "@/components/ui/label";

type Props = {
  images: string[];
  onAddUploadedImages: (urls: string[]) => void;
  onRemoveImage: (index: number) => void;
  onUploadingChange?: (uploading: boolean) => void;
};

export default function PackageImages({
  images,
  onAddUploadedImages,
  onRemoveImage,
  onUploadingChange,
}: Props) {
  const [uploading, setUploading] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadFiles = async (fileList: FileList | null) => {
    const files = Array.from(fileList ?? []);
    if (files.length === 0 || uploading) return;

    try {
      setUploading(true);
      setUploadingCount(files.length);
      onUploadingChange?.(true);
      setUploadError(null);

      const results = await Promise.allSettled(
        files.map((file) => uploadImageToImgBB(file))
      );

      const uploadedUrls = results
        .filter(
          (res): res is PromiseFulfilledResult<string> =>
            res.status === "fulfilled"
        )
        .map((res) => res.value);

      const failed = results.find(
        (res): res is PromiseRejectedResult => res.status === "rejected"
      );

      if (uploadedUrls.length > 0) {
        onAddUploadedImages(uploadedUrls);
      }

      if (failed) {
        setUploadError(
          failed.reason instanceof Error
            ? failed.reason.message
            : "Some images failed to upload."
        );
      }
    } finally {
      setUploading(false);
      setUploadingCount(0);
      onUploadingChange?.(false);
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    await uploadFiles(selected);
    e.target.value = "";
  };

  const handleDragOver = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    if (!uploading) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    await uploadFiles(e.dataTransfer.files);
  };

  return (
    <section className="space-y-3 border-t border-[#E9DFD1] pt-5">
      <div className="flex items-center justify-between">
        <Label htmlFor="pkg-image-upload" className="text-[#44382E]">
          Package Images *
        </Label>
        {images.length > 0 && (
          <span className="text-xs text-[#6F655B]">
            {images.length} {images.length === 1 ? "photo" : "photos"} added
          </span>
        )}
      </div>

      <label
        htmlFor="pkg-image-upload"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-5 py-7 text-center transition-colors ${
          uploading
            ? "cursor-wait border-[#B77945]/50 bg-[#F7F5EF]"
            : isDragging
              ? "cursor-copy border-[#B77945] bg-[#F5EBDD]/60"
              : "cursor-pointer border-[#E2D6C5] bg-[#F7F5EF]/60 hover:border-[#B77945] hover:bg-[#F7F5EF]"
        }`}
      >
        <div className="flex size-11 items-center justify-center rounded-full bg-white text-[#B77945] shadow-xs">
          {uploading ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <ImagePlus size={20} />
          )}
        </div>

        {uploading ? (
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-[#302821]">
              Uploading {uploadingCount}{" "}
              {uploadingCount === 1 ? "image" : "images"}...
            </p>
            <p className="text-xs text-[#6F655B]">
              Please wait while your photos are saved
            </p>
          </div>
        ) : (
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-[#302821]">
              Click to upload{" "}
              <span className="font-normal text-[#6F655B]">
                or drag and drop
              </span>
            </p>
            <p className="text-xs text-[#6F655B]">
              PNG, JPG, WebP up to 5MB each • First photo is used as cover
            </p>
          </div>
        )}

        <input
          id="pkg-image-upload"
          type="file"
          accept="image/*"
          multiple
          disabled={uploading}
          onChange={handleFileChange}
          className="sr-only"
        />
      </label>

      {uploadError && (
        <p className="text-xs font-medium text-[#B5472E]">{uploadError}</p>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((url, index) => (
            <div
              key={`${url}-${index}`}
              className="group relative overflow-hidden rounded-xl border border-[#E9DFD1] bg-white"
            >
              <img
                src={url}
                alt={`Package image ${index + 1}`}
                className="h-28 w-full object-cover transition-transform duration-200 group-hover:scale-105"
              />

              {index === 0 && (
                <span className="absolute bottom-2 left-2 rounded-full bg-[#302821]/80 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                  Cover
                </span>
              )}

              <button
                type="button"
                disabled={uploading}
                onClick={() => onRemoveImage(index)}
                aria-label="Remove image"
                className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-[#302821]/85 text-white transition-colors hover:bg-[#B5472E] disabled:opacity-50"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
