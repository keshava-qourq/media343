// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataList } from "@/blocks";
import { api } from "@/api/client";
import { clearSessionToken } from "@/lib/api";

const { Button, Input, Textarea, Label, Badge, Avatar, Separator, Tabs, Empty } = UI;

const { Search, X, Home, Clock, Upload, ArrowLeft, AlertCircle, CheckCircle } = Icons;

const ME = { name: "Hannah Vogel", handle: "hvogel" };
const LIMIT = 280;
// Allowed post image types and size mirror the avatar upload limits (AC-021, AC-022):
// video attachments are not offered in this version.
const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const formatBytes = (bytes) =>
  bytes >= 1024 * 1024
    ? (bytes / (1024 * 1024)).toFixed(1) + " MB"
    : Math.max(1, Math.round(bytes / 1024)) + " KB";

const POSTS = [
  {
    id: "p9",
    author: "Tomas Lindqvist",
    handle: "tlind",
    time: "18m",
    text: "Third attempt at the glaze and the kiln finally agreed with me. Matte oatmeal on stoneware, fired to 1240. #ceramics #kilnlife",
    image: "glaze-test-03.jpg",
    imageAlt: "Three stoneware cups cooling on a kiln shelf, matte oatmeal glaze.",
    likes: 42,
    comments: 6,
    reposts: 3,
  },
  {
    id: "p8",
    author: "Naomi Okafor",
    handle: "naomiok",
    time: "52m",
    text: "Shipped the offline cache today. The reading app now survives the whole Jubilee line without a single blank screen. #shipit",
    likes: 128,
    comments: 14,
    reposts: 11,
  },
  {
    id: "p7",
    author: "Priya Raghunathan",
    handle: "priyar",
    time: "2h",
    repostedBy: "Dan Whitlock",
    repostedByHandle: "danw",
    text: "Six hours on the Kyoto to Kanazawa line, mostly rice fields and tunnels. Best 4,600 yen I have spent this year. #slowtravel",
    likes: 310,
    comments: 22,
    reposts: 41,
  },
  {
    id: "p6",
    author: "Mei-Lin Choo",
    handle: "meilin",
    time: "4h",
    text: "Sourdough log, week 11. Hydration 78 percent, twenty hour cold proof. The crumb is finally open. #bread",
    image: "crumb-week-11.jpg",
    imageAlt: "Half a sourdough loaf on a board, showing an open irregular crumb.",
    likes: 64,
    comments: 9,
    reposts: 2,
  },
  {
    id: "p5",
    author: "Dan Whitlock",
    handle: "danw",
    time: "7h",
    text: "Cold swim at Brighton beach, 6.4 degrees. Lasted nine minutes, which is eight more than last week. #seaswimming",
    likes: 51,
    comments: 7,
    reposts: 1,
  },
  {
    id: "p4",
    author: "Jonas Brandt",
    handle: "jbrandt",
    time: "9h",
    text: "Rebuilt the rear wheel on the commuter. 32 spokes, three cross, no wobble left in it. #bikes",
    likes: 23,
    comments: 4,
    reposts: 0,
  },
  {
    id: "p3",
    author: "Sofia Marchetti",
    handle: "sofiam",
    time: "11h",
    edited: true,
    text: "Bologna market at 7am beats any brunch menu I have ever read. Two euro of tortellini and a coffee standing up. #food",
    likes: 89,
    comments: 12,
    reposts: 5,
  },
  {
    id: "p2",
    author: "Kwame Asante",
    handle: "kasante",
    time: "Yesterday 21:40",
    text: "Finished the double bass part for the December session. Three takes, kept the first one. #music",
    likes: 37,
    comments: 3,
    reposts: 2,
  },
];

const PEOPLE = [
  {
    id: "u1",
    name: "Jonas Brandt",
    handle: "jbrandt",
    bio: "Wheelbuilder in Utrecht. Commuting, touring, far too many spokes.",
    followers: "1,204",
  },
  {
    id: "u2",
    name: "Sofia Marchetti",
    handle: "sofiam",
    bio: "Market cook. Writing about Emilia-Romagna one stall at a time.",
    followers: "8,431",
  },
  {
    id: "u3",
    name: "Kwame Asante",
    handle: "kasante",
    bio: "Double bass, Accra and London. Session work and late rehearsals.",
    followers: "2,977",
  },
  {
    id: "u4",
    name: "Elena Fischer",
    handle: "efischer",
    bio: "Bookbinder. Repairing paperbacks nobody else wants to save.",
    followers: "613",
  },
  {
    id: "u5",
    name: "Marcus Oyelaran",
    handle: "moyel",
    bio: "Trail runner and map hoarder. Peak District most weekends.",
    followers: "4,106",
  },
  {
    id: "u6",
    name: "Hiroko Tanabe",
    handle: "htanabe",
    bio: "Ceramicist in Mashiko. Glaze notes, kiln logs, slow progress.",
    followers: "15,882",
  },
];

export default function Screen() {
  const navigate = useNavigate();
  const t = {
    fg: brand.accentColor,
    muted: brand.neutralColor,
    primary: brand.primaryColor,
    bg: brand.backgroundColor,
    hair: "rgba(55,65,81,0.16)",
    tint: "rgba(55,65,81,0.05)",
  };
  const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const ringStyle = { "--tw-ring-color": t.fg, "--tw-ring-offset-color": t.bg };

  const [tab, setTab] = React.useState("following");
  const [posts, setPosts] = React.useState(POSTS);
  const [follows, setFollows] = React.useState(["tlind", "naomiok", "priyar", "meilin", "danw"]);
  const [draft, setDraft] = React.useState("");
  const [img, setImg] = React.useState(null);
  const [err, setErr] = React.useState("");
  const [toast, setToast] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [tag, setTag] = React.useState(null);
  const [feedState, setFeedState] = React.useState("stale");
  const [tries, setTries] = React.useState(0);
  const [confirmOut, setConfirmOut] = React.useState(false);
  const fileInputRef = React.useRef(null);

  const handleFile = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErr("Images must be a PNG, JPEG or WebP file.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErr("Images must be at most 5MB. Trim it to post.");
      return;
    }
    setErr("");
    const reader = new FileReader();
    reader.onload = () => {
      setImg({
        name: file.name,
        size: formatBytes(file.size),
        previewUrl: String(reader.result || ""),
      });
    };
    reader.readAsDataURL(file);
  };

  const signOut = () => {
    // Revoke the session token (AC-011) and clear it locally either way, so a
    // logout call that fails to reach the server never leaves a stale token
    // behind to be reused.
    api.POST("/auth/logout", {}).catch(() => {});
    clearSessionToken();
    navigate("sign-in");
  };

  React.useEffect(() => {
    if (feedState !== "loading") return;
    const id = setTimeout(() => setFeedState(tries >= 2 ? "ready" : "error"), 700);
    return () => clearTimeout(id);
  }, [feedState, tries]);

  React.useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 3400);
    return () => clearTimeout(id);
  }, [toast]);

  const refresh = () => {
    setTries((n) => n + 1);
    setFeedState("loading");
  };

  const publish = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text && !img) {
      setErr("Write something or attach an image before posting.");
      return;
    }
    if (draft.length > LIMIT) {
      setErr(
        "Your post is " +
          (draft.length - LIMIT) +
          " characters over the 280 limit. Trim it to post.",
      );
      return;
    }
    setErr("");
    setPosts([
      {
        id: "n" + Date.now(),
        author: ME.name,
        handle: ME.handle,
        time: "Just now",
        text: text,
        image: img ? img.name : null,
        imageSrc: img ? img.previewUrl : null,
        imageAlt: img ? "Image attached by @" + ME.handle + ", stored in Amazon S3." : null,
        likes: 0,
        comments: 0,
        reposts: 0,
        fresh: true,
      },
      ...posts,
    ]);
    setDraft("");
    setImg(null);
    setTag(null);
    setTab("following");
    setToast("Posted. It is at the top of your feed.");
  };

  const toggleLike = (id) =>
    setPosts(
      posts.map((p) =>
        p.id === id ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p,
      ),
    );
  const toggleRepost = (id) =>
    setPosts(
      posts.map((p) =>
        p.id === id
          ? { ...p, reposted: !p.reposted, reposts: p.reposts + (p.reposted ? -1 : 1) }
          : p,
      ),
    );
  const follow = (person) => {
    setFollows([...follows, person.handle]);
    setToast("Following @" + person.handle + ". New posts will land in your feed.");
  };
  const unfollow = (handle) => {
    setFollows(follows.filter((h) => h !== handle));
    setToast("Unfollowed @" + handle + ". Their posts have left your feed.");
  };

  const q = query.trim().toLowerCase();
  const mine = (p) => p.handle === ME.handle;
  const homePosts = posts.filter(
    (p) =>
      mine(p) ||
      follows.includes(p.handle) ||
      (p.repostedByHandle && follows.includes(p.repostedByHandle)),
  );
  const tagged = tag ? posts.filter((p) => p.text.toLowerCase().includes("#" + tag)) : [];
  const explorePosts = posts.filter(
    (p) => !q || p.text.toLowerCase().includes(q) || p.author.toLowerCase().includes(q),
  );
  const peopleHits = PEOPLE.filter(
    (u) =>
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.handle.includes(q.replace("@", "")) ||
      u.bio.toLowerCase().includes(q),
  );
  const suggestions = peopleHits.filter((u) => !follows.includes(u.handle));
  const left = LIMIT - draft.length;

  const chips = Array.from(
    new Set((draft.match(/#[A-Za-z0-9_]+/g) || []).map((s) => s.toLowerCase())),
  );

  const Pill = ({ onClick, active, label, aria, pressed }) => (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      aria-label={aria}
      className={
        "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-xs font-medium transition-colors duration-150 " +
        ring
      }
      style={{
        borderColor: active ? t.fg : t.hair,
        backgroundColor: active ? t.fg : "transparent",
        color: active ? t.bg : t.primary,
        fontVariantNumeric: "tabular-nums",
        ...ringStyle,
      }}
    >
      {label}
    </button>
  );

  const renderText = (text) =>
    text.split(/(#[A-Za-z0-9_]+)/g).map((part, i) =>
      part.charAt(0) === "#" ? (
        <button
          key={i}
          type="button"
          onClick={() => {
            setTag(part.slice(1).toLowerCase());
            setConfirmOut(false);
          }}
          className={"font-semibold underline underline-offset-4 rounded " + ring}
          style={{ color: t.fg, ...ringStyle }}
        >
          {part}
        </button>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      ),
    );

  const Post = ({ p }) => (
    <li
      className="flex gap-3 py-5"
      style={p.fresh ? { animation: "m343-rise 300ms cubic-bezier(0.4,0,0.2,1) both" } : undefined}
    >
      <div className="flex flex-col items-center">
        <Avatar name={p.author} className="h-10 w-10 shrink-0" />
        <span
          aria-hidden="true"
          className="mt-2 w-px flex-1 rounded-full"
          style={{ backgroundColor: t.hair }}
        />
      </div>
      <div className="min-w-0 flex-1">
        {p.repostedBy ? (
          <p className="mb-1 text-xs" style={{ color: t.muted }}>
            Reposted by {p.repostedBy}
          </p>
        ) : null}
        <p className="flex flex-wrap items-baseline gap-x-2">
          <button
            type="button"
            onClick={() => navigate("profile")}
            className={"text-sm font-semibold rounded hover:underline underline-offset-4 " + ring}
            style={{ color: t.fg, ...ringStyle }}
          >
            {p.author}
          </button>
          <span className="text-xs" style={{ color: t.muted }}>
            @{p.handle}
          </span>
          <span className="text-xs" style={{ color: t.muted }}>
            {p.time}
          </span>
          {p.edited ? (
            <span className="text-xs" style={{ color: t.muted }}>
              Edited
            </span>
          ) : null}
          {mine(p) ? <Badge className="text-xs">You</Badge> : null}
        </p>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: t.primary }}>
          {renderText(p.text)}
        </p>
        {p.image ? (
          <figure
            className="mt-3 overflow-hidden rounded-xl border"
            style={{ borderColor: t.hair }}
          >
            {p.imageSrc ? (
              <img src={p.imageSrc} alt={p.imageAlt} className="w-full h-auto" />
            ) : (
              <div
                className="flex h-32 items-center justify-center gap-2"
                style={{ backgroundColor: t.tint, color: t.muted }}
              >
                <Upload size={16} aria-hidden="true" />
                <span className="text-xs">{p.image}</span>
              </div>
            )}
            <figcaption className="px-4 py-2 text-xs" style={{ color: t.muted }}>
              {p.imageAlt}
            </figcaption>
          </figure>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-2">
          <Pill
            pressed={!!p.liked}
            active={p.liked}
            onClick={() => toggleLike(p.id)}
            label={(p.liked ? "Liked " : "Like ") + p.likes}
            aria={(p.liked ? "Remove your like from " : "Like ") + "post by " + p.author}
          />
          <Pill
            pressed={!!p.reposted}
            active={p.reposted}
            onClick={() => toggleRepost(p.id)}
            label={(p.reposted ? "Reposted " : "Repost ") + p.reposts}
            aria={(p.reposted ? "Undo repost of " : "Repost ") + "post by " + p.author}
          />
          <Pill
            onClick={() => navigate("post-detail")}
            label={"Replies " + p.comments}
            aria={"Open replies to post by " + p.author}
          />
        </div>
      </div>
    </li>
  );

  const Skeleton = () => (
    <ul className="divide-y" style={{ borderColor: t.hair }} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <li
          key={i}
          className="flex gap-3 py-5"
          style={{
            animation: "m343-pulse 1200ms cubic-bezier(0.4,0,0.2,1) infinite",
            animationDelay: i * 150 + "ms",
          }}
        >
          <div className="h-10 w-10 shrink-0 rounded-full" style={{ backgroundColor: t.tint }} />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-40 rounded-full" style={{ backgroundColor: t.tint }} />
            <div className="h-3 w-full rounded-full" style={{ backgroundColor: t.tint }} />
            <div className="h-3 w-2/3 rounded-full" style={{ backgroundColor: t.tint }} />
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className="mx-auto w-full max-w-[800px] px-4 py-5 sm:px-5"
      style={{ fontFamily: brand.fontBody, color: t.fg, backgroundColor: t.bg }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setConfirmOut(false);
      }}
    >
      <style>{`@keyframes m343-rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes m343-pulse{0%,100%{opacity:.45}50%{opacity:.9}}@media (prefers-reduced-motion:reduce){*{animation:none!important;transition-duration:1ms!important}}`}</style>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1
            className="text-[30px] font-semibold leading-tight"
            style={{ fontFamily: brand.fontHeading }}
          >
            Home
          </h1>
          <p className="mt-1 text-sm" style={{ color: t.muted }}>
            Newest first, from the{" "}
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{follows.length}</span>{" "}
            {follows.length === 1 ? "account" : "accounts"} you follow. Signed in as @{ME.handle}.
          </p>
        </div>
        <Button
          variant="secondary"
          className={ring}
          style={ringStyle}
          onClick={() => setConfirmOut(true)}
        >
          Sign out
        </Button>
      </header>

      {confirmOut ? (
        <div
          role="dialog"
          aria-label="Confirm sign out"
          className="mt-4 rounded-2xl border p-4"
          style={{ borderColor: t.fg, animation: "m343-rise 200ms cubic-bezier(0.4,0,0.2,1) both" }}
        >
          <h2 className="text-base font-semibold">Sign out of Media343?</h2>
          <p className="mt-1 text-sm" style={{ color: t.muted }}>
            Your session ends here. You will need your email and password to get back in.
          </p>
          <div className="mt-3 flex gap-2">
            <Button
              className={ring}
              style={{ backgroundColor: t.fg, color: t.bg, ...ringStyle }}
              onClick={signOut}
            >
              Sign out
            </Button>
            <Button
              variant="secondary"
              className={ring}
              style={ringStyle}
              onClick={() => setConfirmOut(false)}
            >
              Stay signed in
            </Button>
          </div>
        </div>
      ) : null}

      {toast ? (
        <p
          role="status"
          className="mt-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm"
          style={{
            borderColor: t.hair,
            backgroundColor: t.tint,
            animation: "m343-rise 200ms cubic-bezier(0.4,0,0.2,1) both",
          }}
        >
          <CheckCircle size={16} aria-hidden="true" />
          {toast}
        </p>
      ) : null}

      <form
        onSubmit={publish}
        className="mt-5 rounded-2xl border p-4"
        style={{ borderColor: t.fg }}
      >
        <h2 className="sr-only">Write a post</h2>
        <div className="flex gap-3">
          <Avatar name={ME.name} className="h-10 w-10 shrink-0" />
          <div className="min-w-0 flex-1">
            <Label htmlFor="composer" className="text-xs" style={{ color: t.muted }}>
              Post as @{ME.handle}
            </Label>
            <Textarea
              id="composer"
              rows={3}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (err) setErr("");
              }}
              placeholder="Kiln notes, a cold swim, anything. Add #hashtags so people can find it."
              aria-describedby="composer-help composer-count"
              className={"mt-2 w-full text-sm " + ring}
              style={{ borderColor: t.hair, ...ringStyle }}
            />
            <p id="composer-help" className="mt-2 text-xs" style={{ color: t.muted }}>
              Text and one image. Video is not supported yet.
            </p>

            {chips.length ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {chips.map((c) => (
                  <li
                    key={c}
                    className="rounded-full border px-3 py-1 text-xs"
                    style={{ borderColor: t.hair, color: t.primary }}
                  >
                    {c}
                  </li>
                ))}
              </ul>
            ) : null}

            {img ? (
              <p
                className="mt-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs"
                style={{ borderColor: t.hair }}
              >
                <Upload size={14} aria-hidden="true" />
                {img.name} <span style={{ color: t.muted }}>{img.size}</span>
                <button
                  type="button"
                  aria-label={"Remove " + img.name + " from this post"}
                  onClick={() => setImg(null)}
                  className={"rounded-full p-1 " + ring}
                  style={ringStyle}
                >
                  <X size={12} />
                </button>
              </p>
            ) : null}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              aria-label="Attach image"
              onChange={handleFile}
            />

            {err ? (
              <p
                role="alert"
                className="mt-3 flex items-start gap-2 text-sm font-medium"
                style={{ color: t.fg }}
              >
                <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                {err}
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <Button
                type="button"
                variant="secondary"
                className={ring}
                style={ringStyle}
                disabled={!!img}
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
              >
                <Upload size={14} aria-hidden="true" /> Attach image
              </Button>
              <div className="flex items-center gap-3">
                <span
                  id="composer-count"
                  aria-live="polite"
                  className="text-xs"
                  style={{
                    fontVariantNumeric: "tabular-nums",
                    color: left < 0 ? t.fg : t.muted,
                    fontWeight: left < 20 ? 600 : 400,
                  }}
                >
                  {left < 0 ? Math.abs(left) + " over" : left + " left"}
                </span>
                <Button
                  type="submit"
                  className={ring}
                  style={{ backgroundColor: t.fg, color: t.bg, ...ringStyle }}
                >
                  Post
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>

      {tag ? (
        <section className="mt-6" aria-label={"Posts tagged hashtag " + tag}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Posts tagged #{tag}</h2>
            <Button
              variant="secondary"
              className={ring}
              style={ringStyle}
              onClick={() => setTag(null)}
            >
              <ArrowLeft size={14} aria-hidden="true" /> Back to feed
            </Button>
          </div>
          <p className="mt-1 text-sm" style={{ color: t.muted }}>
            Public posts using this hashtag, newest first.
          </p>
          {tagged.length ? (
            <ul className="mt-2 divide-y" style={{ borderColor: t.hair }}>
              {tagged.map((p) => (
                <Post key={p.id} p={p} />
              ))}
            </ul>
          ) : (
            <div className="mt-4">
              <Empty
                title={"Nothing tagged #" + tag + " yet"}
                description="Be the first to use it. Add the hashtag to a post and it will show up here."
              />
            </div>
          )}
        </section>
      ) : (
        <>
          <div className="mt-6">
            <Tabs
              tabs={[
                { key: "following", label: "Following" },
                { key: "explore", label: "Explore" },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>

          {tab === "following" ? (
            <section role="region" aria-label="Posts from accounts you follow" className="mt-4">
              {feedState === "stale" ? (
                <div
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3"
                  style={{ borderColor: t.hair, backgroundColor: t.tint }}
                >
                  <p className="flex items-center gap-2 text-xs" style={{ color: t.primary }}>
                    <Clock size={14} aria-hidden="true" /> Showing posts loaded at 14:32.
                  </p>
                  <Button variant="secondary" className={ring} style={ringStyle} onClick={refresh}>
                    Refresh feed
                  </Button>
                </div>
              ) : null}
              {feedState === "error" ? (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3"
                  style={{ borderColor: t.fg }}
                >
                  <p className="flex items-start gap-2 text-xs" style={{ color: t.primary }}>
                    <AlertCircle size={14} className="mt-0.5" aria-hidden="true" /> We could not
                    reach Media343 to refresh. Your draft is safe and the posts below are from
                    14:32.
                  </p>
                  <Button variant="secondary" className={ring} style={ringStyle} onClick={refresh}>
                    Try again
                  </Button>
                </div>
              ) : null}

              {feedState === "loading" ? (
                <Skeleton />
              ) : homePosts.length ? (
                <ul className="divide-y" style={{ borderColor: t.hair }}>
                  {homePosts.map((p) => (
                    <Post key={p.id} p={p} />
                  ))}
                </ul>
              ) : (
                <div className="mt-4">
                  <Empty
                    title="Your feed is waiting on people"
                    description="Follow a few accounts and their posts arrive here, newest first. Nothing is ranked or promoted."
                    action={
                      <Button
                        className={ring}
                        style={{ backgroundColor: t.fg, color: t.bg, ...ringStyle }}
                        onClick={() => setTab("explore")}
                      >
                        Find people to follow
                      </Button>
                    }
                  />
                </div>
              )}
            </section>
          ) : (
            <section role="region" aria-label="Explore posts and people" className="mt-4 space-y-5">
              <div>
                <Label htmlFor="explore-search">Search posts, hashtags and people</Label>
                <div className="relative mt-2">
                  <Search
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: t.muted }}
                  />
                  <Input
                    id="explore-search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="#ceramics, sourdough, @sofiam"
                    className={"w-full pl-10 text-sm " + ring}
                    style={{ borderColor: t.hair, ...ringStyle }}
                  />
                </div>
              </div>

              {follows.length ? (
                <div>
                  <h2 className="text-xs font-semibold">Accounts you follow</h2>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {follows.map((h) => (
                      <li
                        key={h}
                        className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs"
                        style={{ borderColor: t.hair }}
                      >
                        @{h}
                        <button
                          type="button"
                          aria-label={"Unfollow @" + h}
                          onClick={() => unfollow(h)}
                          className={"rounded-full p-1 transition-colors duration-150 " + ring}
                          style={ringStyle}
                        >
                          <X size={12} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {!peopleHits.length && !explorePosts.length ? (
                <Empty
                  title={'Nothing matches "' + query + '"'}
                  description="Try a shorter word, or search a hashtag such as #bread or #slowtravel."
                  action={
                    <Button
                      variant="secondary"
                      className={ring}
                      style={ringStyle}
                      onClick={() => setQuery("")}
                    >
                      Clear search
                    </Button>
                  }
                />
              ) : (
                <>
                  <div>
                    <h2 className="text-base font-semibold">People to follow</h2>
                    <p className="mt-1 mb-2 text-sm" style={{ color: t.muted }}>
                      Public accounts posting this week.
                    </p>
                    <DataList
                      items={suggestions.map((u) => ({
                        id: u.id,
                        title: u.name,
                        subtitle: "@" + u.handle,
                        meta: u.bio,
                        badge: u.followers + " followers",
                      }))}
                      layout="rows"
                      emptyText={
                        query
                          ? "No new people match that search. The rest are already in your following list."
                          : "You follow everyone we have to suggest right now."
                      }
                      actions={[{ key: "follow", label: "Follow" }]}
                      onAction={(key, item) => {
                        const u = PEOPLE.find((x) => x.id === item.id);
                        if (u) follow(u);
                      }}
                      onItemClick={() => navigate("profile")}
                    />
                  </div>

                  <div>
                    <h2 className="text-base font-semibold">Recent public posts</h2>
                    <p className="mt-1 text-sm" style={{ color: t.muted }}>
                      Everyone on Media343, newest first, whether you follow them or not.
                    </p>
                    {explorePosts.length ? (
                      <ul className="mt-2 divide-y" style={{ borderColor: t.hair }}>
                        {explorePosts.map((p) => (
                          <Post key={p.id} p={p} />
                        ))}
                      </ul>
                    ) : (
                      <div className="mt-3">
                        <Empty
                          title="No posts match that search"
                          description="Only the people results above matched. Try a hashtag instead."
                        />
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>
          )}
        </>
      )}

      <div className="mt-8">
        <Separator />
      </div>
      <p className="py-4 text-xs" style={{ color: t.muted }}>
        Media343 is free to use. No ads, no subscriptions, nothing to pay for.
      </p>
    </div>
  );
}
