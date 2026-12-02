'use client';

import { ImagePlus, Star, Trash, LoaderCircle } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { errorMessage, uploadImage } from '@/lib/api';
import { mediaUrl } from '@/lib/format';
import { cn } from '@/lib/utils';

const MAX_MB = 5;

/** Uploads to POST /uploads and keeps an ordered list of URLs; the first one is the cover. */
export function PhotoUploader({ value, onChange, max = 8 }: { value: string[]; onChange: (next: string[]) => void; max?: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(0);

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, max - value.length);
    const ok = list.filter((f) => {
      if (!f.type.startsWith('image/')) {
        toast.error(`${f.name} isn’t an image.`);
        return false;
      }
      if (f.size > MAX_MB * 1024 * 1024) {
        toast.error(`${f.name} is larger than ${MAX_MB} MB.`);
        return false;
      }
      return true;
    });
    setPending((p) => p + ok.length);
    let next = [...value];
    for (const file of ok) {
      try {
        const res = await uploadImage(file);
        next = [...next, res.url];
        onChange(next);
      } catch (err) {
        toast.error(errorMessage(err, 'Upload failed.'));
      } finally {
        setPending((p) => p - 1);
      }
    }
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((url, i) => (
          <div key={url} className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-surface-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mediaUrl(url) ?? ''} alt="" className="size-full object-cover" />
            {i === 0 && (
              <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10.5px] font-medium text-white backdrop-blur">
                Cover
              </span>
            )}
            <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
              {i > 0 && (
                <button
                  type="button"
                  onClick={() => onChange([url, ...value.filter((u) => u !== url)])}
                  className="grid size-7 place-items-center rounded-full bg-white/90 text-fg shadow"
                  aria-label="Make cover"
                  title="Make cover"
                >
                  <Star className="size-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onChange(value.filter((u) => u !== url))}
                className="grid size-7 place-items-center rounded-full bg-white/90 text-danger shadow"
                aria-label="Remove photo"
              >
                <Trash className="size-3.5" />
              </button>
            </div>
          </div>
        ))}
        {Array.from({ length: pending }, (_, i) => (
          <div key={`p${i}`} className="skeleton grid aspect-square place-items-center rounded-xl">
            <LoaderCircle className="relative z-10 size-5 animate-spin text-muted" />
          </div>
        ))}
        {value.length + pending < max && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void add(e.dataTransfer.files);
            }}
            className={cn(
              'flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong bg-surface text-muted transition-colors hover:border-accent hover:text-accent',
            )}
          >
            <ImagePlus className="size-5" />
            <span className="text-[12px] font-medium">Add photos</span>
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          void add(e.target.files);
          e.target.value = '';
        }}
      />
      <p className="mt-2 text-[12.5px] text-muted">JPG or PNG, up to {MAX_MB} MB each. The first photo is the cover.</p>
    </div>
  );
}
