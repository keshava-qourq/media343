/**
 * US-008.1: the compose box a signed-in user writes a short text post in, with an
 * optional image attachment.
 *
 * AC-020: text within POST_TEXT_LIMIT characters publishes with the caller's
 * authorship and a timestamp.
 * AC-021: an attached image of an allowed type and size is carried along with the
 * post (object URL preview here; the real upload-to-S3-and-CDN happens once the
 * backend endpoint for this story exists -- there is none to call yet).
 * AC-022: empty text with no image, or either limit exceeded, is rejected with a
 * message explaining the limit; video attachments are never offered.
 */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";

const { Button, Textarea, Label } = UI;
const { Upload, X, AlertCircle } = Icons;

export const POST_TEXT_LIMIT = 280;
export const POST_IMAGE_MAX_BYTES = 5 * 1024 * 1024; // 5 MB
export const POST_IMAGE_ALLOWED_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];

export type ComposedPostImage = {
  name: string;
  url: string;
};

export type ComposedPost = {
  text: string;
  image: ComposedPostImage | null;
};

export type PostComposerProps = {
  authorName: string;
  authorHandle: string;
  onPublish: (post: ComposedPost) => void;
};

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  return Math.max(1, Math.round(bytes / 1024)) + " KB";
}

export function PostComposer({ authorName, authorHandle, onPublish }: PostComposerProps) {
  const { Avatar } = UI;
  const [draft, setDraft] = React.useState("");
  const [image, setImage] = React.useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = React.useState<string | null>(null);
  const [err, setErr] = React.useState("");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  const left = POST_TEXT_LIMIT - draft.length;

  const clearImage = () => {
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImage(null);
    setImagePreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0] ? e.target.files[0] : null;
    if (!file) return;
    if (!POST_IMAGE_ALLOWED_TYPES.includes(file.type)) {
      setErr("Images must be a PNG, JPEG, GIF or WEBP file.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (file.size > POST_IMAGE_MAX_BYTES) {
      setErr("Image must be 5MB or smaller.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setErr("");
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImage(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text && !image) {
      setErr("Write something or attach an image before posting.");
      return;
    }
    if (draft.length > POST_TEXT_LIMIT) {
      setErr(
        "Your post is " +
          (draft.length - POST_TEXT_LIMIT) +
          " characters over the " +
          POST_TEXT_LIMIT +
          " limit. Trim it to post.",
      );
      return;
    }
    setErr("");
    onPublish({
      text,
      image: image && imagePreviewUrl ? { name: image.name, url: imagePreviewUrl } : null,
    });
    setDraft("");
    clearImage();
  };

  return (
    <form data-testid="post-composer" onSubmit={submit} className="rounded-2xl border p-4">
      <h2 className="sr-only">Write a post</h2>
      <div className="flex gap-3">
        <Avatar name={authorName} className="h-10 w-10 shrink-0" />
        <div className="min-w-0 flex-1">
          <Label htmlFor="composer" className="text-xs">
            Post as @{authorHandle}
          </Label>
          <Textarea
            id="composer"
            data-testid="post-composer-text"
            rows={3}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (err) setErr("");
            }}
            placeholder="Kiln notes, a cold swim, anything. Add #hashtags so people can find it."
            aria-describedby="composer-help composer-count"
            className="mt-2 w-full text-sm"
          />
          <p id="composer-help" className="mt-2 text-xs">
            Text and one image. Video is not supported yet.
          </p>

          <label className="sr-only" htmlFor="composer-image">
            Attach an image
          </label>
          <input
            id="composer-image"
            data-testid="post-composer-image-input"
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            className="sr-only"
          />

          {image && imagePreviewUrl ? (
            <p
              data-testid="post-composer-image-preview"
              className="mt-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs"
            >
              <img
                src={imagePreviewUrl}
                alt={"Preview of " + image.name}
                className="h-5 w-5 rounded-full object-cover"
              />
              {image.name} <span>{formatSize(image.size)}</span>
              <button
                type="button"
                data-testid="post-composer-remove-image"
                aria-label={"Remove " + image.name + " from this post"}
                onClick={clearImage}
                className="rounded-full p-1"
              >
                <X size={12} />
              </button>
            </p>
          ) : null}

          {err ? (
            <p
              role="alert"
              data-testid="post-composer-error"
              className="mt-3 flex items-start gap-2 text-sm font-medium"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              {err}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              variant="secondary"
              data-testid="post-composer-attach"
              disabled={!!image}
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
            >
              <Upload size={14} aria-hidden="true" /> Attach image
            </Button>
            <div className="flex items-center gap-3">
              <span
                id="composer-count"
                data-testid="post-composer-count"
                aria-live="polite"
                className="text-xs"
                style={{ fontVariantNumeric: "tabular-nums", fontWeight: left < 20 ? 600 : 400 }}
              >
                {left < 0 ? Math.abs(left) + " over" : left + " left"}
              </span>
              <Button type="submit" data-testid="post-composer-submit">
                Post
              </Button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
