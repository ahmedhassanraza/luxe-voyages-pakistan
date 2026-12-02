"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Link2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { SmartImage } from "@/components/ui/smart-image";

export function ImageField({
  label,
  value,
  onChange,
  hint = "Paste an image URL or upload a file.",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  async function upload(file: File) {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      onChange(json.data.url);
      toast({ title: "Image uploaded" });
    } catch (err) {
      toast({ title: "Upload failed", description: (err as Error).message, tone: "error" });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex gap-2">
        <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-[2px] border border-line bg-sand">
          {value ? (
            <SmartImage src={value} alt="" sizes="56px" className="object-cover" />
          ) : (
            <Link2 className="absolute inset-0 m-auto h-4 w-4 text-ink/25" />
          )}
        </div>
        <div className="flex flex-1 gap-2">
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/kyoto.jpg"
            className="input h-11 flex-1 text-[11px]"
          />
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) upload(file);
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex h-11 shrink-0 items-center gap-1.5 rounded-[3px] border border-ink/10 px-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink/55 transition hover:border-gold hover:text-ink disabled:opacity-50"
          >
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
            Upload
          </button>
        </div>
      </div>
      <p className="mt-1 text-[9.5px] text-ink/30">{hint}</p>
    </div>
  );
}
