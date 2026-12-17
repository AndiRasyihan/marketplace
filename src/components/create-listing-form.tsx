"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, EMAIL_PATTERN } from "@/lib/listing";
import { BUCKET, supabase } from "@/lib/supabase";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

type Errors = Partial<Record<"photo" | "title" | "price" | "email" | "category" | "form", string>>;

export default function CreateListingForm() {
  const router = useRouter();
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "uploading" | "saving">("idle");

  function pickPhoto(file: File | undefined) {
    if (!file) return;
    if (!TYPES.includes(file.type)) {
      setErrors((e) => ({ ...e, photo: "Use a JPG, PNG, WebP or GIF image." }));
      return;
    }
    if (file.size > MAX_BYTES) {
      setErrors((e) => ({ ...e, photo: "That photo is over 5 MB. Try a smaller one." }));
      return;
    }
    setErrors((e) => ({ ...e, photo: undefined }));
    setPhoto(file);
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(file);
    });
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const title = String(data.get("title") ?? "").trim();
    const description = String(data.get("description") ?? "").trim();
    const priceText = String(data.get("price") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const category = String(data.get("category") ?? "");
    const price = Number(priceText);

    const next: Errors = {};
    if (!photo) next.photo = "Add a photo of the item.";
    if (!title) next.title = "Give your listing a title.";
    if (priceText === "" || !Number.isFinite(price) || price < 0) next.price = "Enter a price of 0 or more.";
    if (!EMAIL_PATTERN.test(email)) next.email = "Enter an email buyers can reach you at.";
    if (!CATEGORIES.some((c) => c.id === category)) next.category = "Pick a category.";
    setErrors(next);
    if (Object.keys(next).length > 0 || !photo) return;

    setStatus("uploading");
    const ext = photo.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;
    const upload = await supabase.storage.from(BUCKET).upload(path, photo, { contentType: photo.type });
    if (upload.error) {
      setStatus("idle");
      setErrors({ form: "The photo didn't upload. Check your connection and try again." });
      return;
    }

    setStatus("saving");
    const { data: row, error } = await supabase
      .from("listings")
      .insert({ title, description, price: Math.round(price * 100) / 100, category, seller_email: email, image_path: path })
      .select("id")
      .single();
    if (error || !row) {
      setStatus("idle");
      setErrors({ form: "Your listing wasn't saved. Please try again." });
      return;
    }
    router.push(`/listings/${row.id}?created=1`);
  }

  const busy = status !== "idle";
  const fieldError = (key: keyof Errors) =>
    errors[key] ? (
      <p id={`${key}-error`} className="mt-1.5 text-sm text-red-700">
        {errors[key]}
      </p>
    ) : null;
  const inputClass = "h-11 bg-white text-base";

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div>
        <span id="photo-label" className="text-sm font-semibold text-slate-900">
          Photo
        </span>
        <label
          htmlFor="photo"
          className={`mt-1.5 flex aspect-[4/3] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed bg-white transition-colors duration-200 hover:bg-slate-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary ${
            errors.photo ? "border-red-400" : "border-slate-300"
          }`}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- local blob preview, not optimizable
            <img src={preview} alt="Selected photo preview" className="h-full w-full object-cover" />
          ) : (
            <>
              <ImagePlus className="size-10 text-slate-500" aria-hidden="true" />
              <span className="mt-2 font-semibold text-slate-800">Add a photo</span>
              <span className="text-sm text-slate-600">JPG, PNG, WebP or GIF, up to 5 MB</span>
            </>
          )}
          <input
            id="photo"
            type="file"
            accept={TYPES.join(",")}
            aria-labelledby="photo-label"
            aria-describedby={errors.photo ? "photo-error" : undefined}
            className="sr-only"
            onChange={(e) => pickPhoto(e.target.files?.[0])}
          />
        </label>
        {preview && <p className="mt-1.5 text-sm text-slate-600">Click the photo to choose a different one.</p>}
        {fieldError("photo")}
      </div>

      <div>
        <Label htmlFor="title" className="font-semibold text-slate-900">Title</Label>
        <Input id="title" name="title" maxLength={80} placeholder="e.g. Mountain bike, barely used" aria-invalid={!!errors.title} aria-describedby={errors.title ? "title-error" : undefined} className={`mt-1.5 ${inputClass}`} />
        {fieldError("title")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="price" className="font-semibold text-slate-900">Price (USD)</Label>
          <Input id="price" name="price" type="number" inputMode="decimal" min={0} step="0.01" placeholder="0 for free" aria-invalid={!!errors.price} aria-describedby={errors.price ? "price-error" : undefined} className={`mt-1.5 ${inputClass}`} />
          {fieldError("price")}
        </div>
        <div>
          <Label htmlFor="category" className="font-semibold text-slate-900">Category</Label>
          <select
            id="category"
            name="category"
            defaultValue=""
            aria-invalid={!!errors.category}
            aria-describedby={errors.category ? "category-error" : undefined}
            className="mt-1.5 h-11 w-full cursor-pointer rounded-lg border border-input bg-white px-2.5 text-base text-slate-900 focus-visible:border-ring focus-visible:outline-3 focus-visible:outline-ring/50 aria-invalid:border-destructive"
          >
            <option value="" disabled>
              Choose one
            </option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          {fieldError("category")}
        </div>
      </div>

      <div>
        <Label htmlFor="description" className="font-semibold text-slate-900">
          Description <span className="font-normal text-slate-600">(optional)</span>
        </Label>
        <Textarea id="description" name="description" maxLength={1000} rows={4} placeholder="Condition, size, pickup details..." className="mt-1.5 bg-white text-base" />
      </div>

      <div>
        <Label htmlFor="email" className="font-semibold text-slate-900">Your email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : "email-hint"} className={`mt-1.5 ${inputClass}`} />
        {errors.email ? fieldError("email") : (
          <p id="email-hint" className="mt-1.5 text-sm text-slate-600">
            Buyers never see it. Their messages are stored for you instead.
          </p>
        )}
      </div>

      {errors.form && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {errors.form}
        </p>
      )}

      <Button type="submit" disabled={busy} className="h-12 w-full cursor-pointer rounded-lg text-base font-semibold">
        {busy && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
        {status === "uploading" ? "Uploading photo..." : status === "saving" ? "Publishing..." : "Publish listing"}
      </Button>
    </form>
  );
}
