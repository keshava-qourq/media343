// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";
import {
  POST_TEXT_LIMIT,
  POST_IMAGE_MAX_BYTES,
  POST_IMAGE_ALLOWED_TYPES,
} from "@/blocks/post-composer";

const { Button, Textarea, Label, Avatar, Empty } = UI;

const { Check, X, FileText, Trash, Edit, Upload, ArrowLeft, AlertCircle, CheckCircle } = Icons;

// Media343 - Post (route: post-detail)
// Single post, threaded replies, like / repost / report, author edit + delete.

const CURRENT_USER = { name: "Nadia Reyes", handle: "nadia.reyes" };

const INITIAL_POST = {
  name: "Leila Okonkwo",
  handle: "leila.builds",
  time: "14 Dec 2026, 21:12",
  rel: "yesterday",
  body: "Spent the weekend rewiring the greenhouse sensors. The soil probes report every four minutes now instead of once an hour, and the pump finally shuts itself off. #gardening #arduino",
  image: { name: "greenhouse-wiring.jpg", size: "1.4 MB" },
  likes: 142,
  reposts: 18,
  edited: false,
};

const INITIAL_COMMENTS = [
  {
    id: "c1",
    name: "Marcus Vinter",
    handle: "mvinter",
    time: "2h ago",
    mine: false,
    body: "The four-minute cadence is the part that matters. I ran mine hourly for a whole season and never once caught the morning dry-out.",
    replies: [
      {
        id: "c1r1",
        name: "Leila Okonkwo",
        handle: "leila.builds",
        time: "1h ago",
        mine: false,
        body: "That dip at 07:40 is exactly what the hourly readings were eating. #arduino",
        replies: [],
      },
    ],
  },
  {
    id: "c2",
    name: "Priya Nandakumar",
    handle: "priya.n",
    time: "3h ago",
    mine: false,
    body: "Which probes did you settle on? The capacitive ones I bought drifted badly after a month in wet soil.",
    replies: [
      {
        id: "c2r1",
        name: "Nadia Reyes",
        handle: "nadia.reyes",
        time: "2h ago",
        mine: true,
        body: "Stainless ones from the shop on Zeedijk. Two seasons in, no drift worth recalibrating for.",
        replies: [],
      },
    ],
  },
  {
    id: "c3",
    name: "Jonas Weill",
    handle: "jonasw",
    time: "5h ago",
    mine: false,
    body: "Does the pump cutoff run off the board itself or a separate relay? Asking before I cook another Uno.",
    replies: [],
  },
  {
    id: "c4",
    name: "Sofia Marchetti",
    handle: "sofia.m",
    time: "7h ago",
    mine: false,
    body: "Keeping this for the allotment build in March. #gardening",
    replies: [],
  },
];

const REPORT_REASONS = [
  { value: "spam", label: "Spam or a scam" },
  { value: "harassment", label: "Harassment or hate" },
  { value: "graphic", label: "Violent or graphic content" },
  { value: "impersonation", label: "Impersonation" },
  { value: "other", label: "Something else" },
];

const MAX = POST_TEXT_LIMIT;

function formatImageSize(bytes) {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  return Math.max(1, Math.round(bytes / 1024)) + " KB";
}

const alpha = (hex, a) =>
  "rgba(" +
  parseInt(hex.slice(1, 3), 16) +
  "," +
  parseInt(hex.slice(3, 5), 16) +
  "," +
  parseInt(hex.slice(5, 7), 16) +
  "," +
  a +
  ")";

function PostText({ text, size }) {
  const parts = String(text).split(/(#[A-Za-z0-9_]+)/g);
  return (
    <p
      className={(size === "sm" ? "text-[14px] " : "text-[16px] ") + "mt-[8px] leading-[1.6]"}
      style={{ color: brand.accentColor }}
    >
      {parts.map((p, i) =>
        p.charAt(0) === "#" ? (
          <button
            key={i}
            type="button"
            onClick={() => navigate("home")}
            className="rounded-[4px] font-medium underline underline-offset-2 transition-opacity duration-150 hover:opacity-70"
            style={{
              color: brand.primaryColor,
              transitionTimingFunction: "cubic-bezier(0.4,0,0.2,1)",
            }}
          >
            {p}
          </button>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        ),
      )}
    </p>
  );
}

export default function Screen() {
  const navigate = useNavigate();
  const line = alpha(brand.accentColor, 0.12);
  const soft = alpha(brand.accentColor, 0.04);

  const [view, setView] = React.useState("ready"); // ready | loading | error | deleted
  const [post, setPost] = React.useState(INITIAL_POST);
  const [comments, setComments] = React.useState(INITIAL_COMMENTS);
  const [liked, setLiked] = React.useState(false);
  const [reposted, setReposted] = React.useState(false);
  const [panel, setPanel] = React.useState(null); // edit | report
  const [reported, setReported] = React.useState(false);
  const [confirmPost, setConfirmPost] = React.useState(false);
  const [confirmComment, setConfirmComment] = React.useState(null);
  const [notice, setNotice] = React.useState(null);
  const [draft, setDraft] = React.useState("");
  const [replyTo, setReplyTo] = React.useState(null);
  const [replyDraft, setReplyDraft] = React.useState("");
  const confirmRef = React.useRef(null);

  // AC-024: whether the signed-in user may edit this post is decided by the server's
  // own notion of who is signed in (GET /me), compared against the post's author, not
  // by anything the page is told to pretend.
  const [me, setMe] = React.useState(null);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await api.GET("/me");
      if (!cancelled && data) setMe(data);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const isAuthor = !!me && !!me.handle && me.handle === post.handle;

  // AC-023: editing within the same limits as creation (text length, image type and size).
  const [editBody, setEditBody] = React.useState(post.body);
  const [editImageAction, setEditImageAction] = React.useState("keep"); // keep | remove | replace
  const [editImageFile, setEditImageFile] = React.useState(null);
  const [editError, setEditError] = React.useState("");
  const editFileInputRef = React.useRef(null);

  React.useEffect(() => {
    if (confirmPost && confirmRef.current) confirmRef.current.focus();
  }, [confirmPost]);

  const total = comments.reduce((n, c) => n + 1 + c.replies.length, 0);
  const over = draft.length > MAX;
  const replyOver = replyDraft.length > MAX;
  const editOver = editBody.length > MAX;

  const openEdit = () => {
    setEditBody(post.body);
    setEditImageAction("keep");
    setEditImageFile(null);
    setEditError("");
    if (editFileInputRef.current) editFileInputRef.current.value = "";
    setPanel("edit");
    setConfirmPost(false);
  };

  const handleEditFileChange = (e) => {
    const file = e.target.files && e.target.files[0] ? e.target.files[0] : null;
    if (!file) return;
    if (!POST_IMAGE_ALLOWED_TYPES.includes(file.type)) {
      setEditError("Images must be a PNG, JPEG, GIF or WEBP file.");
      if (editFileInputRef.current) editFileInputRef.current.value = "";
      return;
    }
    if (file.size > POST_IMAGE_MAX_BYTES) {
      setEditError("Image must be 5MB or smaller.");
      if (editFileInputRef.current) editFileInputRef.current.value = "";
      return;
    }
    setEditError("");
    setEditImageFile(file);
  };

  const saveEdit = (e) => {
    e.preventDefault();
    const text = editBody.trim();
    const willHaveImage =
      editImageAction === "remove"
        ? false
        : editImageAction === "replace"
          ? !!editImageFile
          : !!post.image;
    if (!text && !willHaveImage) {
      setEditError("Write something or attach an image before posting.");
      return;
    }
    if (editBody.length > MAX) {
      setEditError(
        "Your post is " +
          (editBody.length - MAX) +
          " characters over the " +
          MAX +
          " limit. Trim it to post.",
      );
      return;
    }
    setEditError("");
    setPost({
      ...post,
      body: text,
      edited: true,
      image:
        editImageAction === "remove"
          ? null
          : editImageAction === "replace" && editImageFile
            ? { name: editImageFile.name, size: formatImageSize(editImageFile.size) }
            : post.image,
    });
    setPanel(null);
    setNotice("Post updated. It shows as edited wherever it appears.");
  };

  const esc = (e) => {
    if (e.key === "Escape") {
      setPanel(null);
      setConfirmPost(false);
      setConfirmComment(null);
      setReplyTo(null);
    }
  };

  const addComment = (e) => {
    e.preventDefault();
    if (!draft.trim() || over) return;
    setComments(
      [
        {
          id: "n" + Date.now(),
          name: CURRENT_USER.name,
          handle: CURRENT_USER.handle,
          time: "just now",
          mine: true,
          body: draft.trim(),
          replies: [],
        },
      ].concat(comments),
    );
    setDraft("");
    setNotice("Your reply is in the thread. Leila gets a notification.");
  };

  const addReply = (parentId) => {
    if (!replyDraft.trim() || replyOver) return;
    setComments(
      comments.map((c) =>
        c.id === parentId
          ? {
              ...c,
              replies: c.replies.concat({
                id: "r" + Date.now(),
                name: CURRENT_USER.name,
                handle: CURRENT_USER.handle,
                time: "just now",
                mine: true,
                body: replyDraft.trim(),
                replies: [],
              }),
            }
          : c,
      ),
    );
    setReplyDraft("");
    setReplyTo(null);
    setNotice("Reply posted under @" + comments.find((c) => c.id === parentId).handle + ".");
  };

  const removeComment = (id) => {
    setComments(
      comments
        .filter((c) => c.id !== id)
        .map((c) => ({ ...c, replies: c.replies.filter((r) => r.id !== id) })),
    );
    setConfirmComment(null);
    setNotice("Reply deleted. It is gone from the thread for everyone.");
  };

  const pill = (active) => ({
    minHeight: 44,
    borderRadius: 999,
    border: "1px solid " + (active ? brand.primaryColor : line),
    backgroundColor: active ? brand.primaryColor : "transparent",
    color: active ? brand.backgroundColor : brand.accentColor,
    transition:
      "background-color 150ms cubic-bezier(0.4,0,0.2,1), border-color 150ms cubic-bezier(0.4,0,0.2,1)",
  });

  const quiet = {
    minHeight: 44,
    borderRadius: 999,
    border: "1px solid " + line,
    color: brand.accentColor,
    transition: "background-color 150ms cubic-bezier(0.4,0,0.2,1)",
  };

  const renderComment = (c, nested) => (
    <li
      key={c.id}
      className="m343-in pt-[16px]"
      style={{ borderTop: nested ? "none" : "1px solid " + line }}
    >
      <div className="flex gap-[12px]">
        <Avatar name={c.name} className="h-[36px] w-[36px] shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-[8px] gap-y-[4px]">
            <button
              type="button"
              onClick={() => navigate("profile")}
              className="rounded-[4px] text-[14px] font-semibold hover:underline"
              style={{ color: brand.accentColor }}
            >
              {c.name}
            </button>
            <span className="text-[12px]" style={{ color: brand.neutralColor }}>
              @{c.handle}
            </span>
            <span className="text-[12px] tabular-nums" style={{ color: brand.neutralColor }}>
              {c.time}
            </span>
            {c.mine ? (
              <span
                className="rounded-full px-[8px] py-[2px] text-[12px]"
                style={{ border: "1px solid " + line, color: brand.neutralColor }}
              >
                You
              </span>
            ) : null}
          </div>
          <PostText text={c.body} size="sm" />
          <div className="mt-[8px] flex flex-wrap items-center gap-[8px]">
            <button
              type="button"
              onClick={() => {
                setReplyTo(replyTo === c.id ? null : c.id);
                setReplyDraft("");
              }}
              className="rounded-full px-[12px] text-[12px] hover:bg-[color:var(--m343-soft)]"
              style={{ ...quiet, minHeight: 32 }}
              aria-expanded={replyTo === c.id}
            >
              Reply
            </button>
            {c.mine ? (
              <button
                type="button"
                onClick={() => setConfirmComment(c.id)}
                className="flex items-center gap-[4px] rounded-full px-[12px] text-[12px] hover:bg-[color:var(--m343-soft)]"
                style={{ ...quiet, minHeight: 32 }}
              >
                <Trash size={12} aria-hidden="true" /> Delete
              </button>
            ) : null}
          </div>

          {confirmComment === c.id ? (
            <div
              role="group"
              aria-label="Confirm deleting your reply"
              className="m343-in mt-[12px] rounded-[8px] p-[12px]"
              style={{ border: "1px solid " + line, backgroundColor: soft }}
            >
              <p className="text-[14px]" style={{ color: brand.accentColor }}>
                Delete your reply? It leaves the thread for everyone who can see this post.
              </p>
              <div className="mt-[12px] flex gap-[8px]">
                <Button
                  size="sm"
                  onClick={() => removeComment(c.id)}
                  style={{
                    backgroundColor: brand.primaryColor,
                    color: brand.backgroundColor,
                    borderRadius: 999,
                  }}
                >
                  Delete reply
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setConfirmComment(null)}
                  style={{ borderRadius: 999 }}
                >
                  Keep it
                </Button>
              </div>
            </div>
          ) : null}

          {replyTo === c.id ? (
            <form
              className="m343-in mt-[12px]"
              onSubmit={(e) => {
                e.preventDefault();
                addReply(c.id);
              }}
            >
              <Label
                htmlFor={"reply-" + c.id}
                className="text-[12px]"
                style={{ color: brand.neutralColor }}
              >
                Reply to @{c.handle}
              </Label>
              <Textarea
                id={"reply-" + c.id}
                rows={2}
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
                placeholder={"Keep it to " + MAX + " characters."}
                className="mt-[4px] w-full text-[14px]"
                style={{ borderRadius: 8, borderColor: replyOver ? brand.primaryColor : line }}
              />
              {replyOver ? (
                <p
                  className="mt-[4px] flex items-center gap-[4px] text-[12px] font-medium"
                  style={{ color: brand.primaryColor }}
                >
                  <AlertCircle size={12} aria-hidden="true" /> {replyDraft.length - MAX} characters
                  over the limit. Trim it to post.
                </p>
              ) : null}
              <div className="mt-[8px] flex items-center gap-[8px]">
                <Button
                  type="submit"
                  size="sm"
                  disabled={!replyDraft.trim() || replyOver}
                  style={{
                    backgroundColor: brand.primaryColor,
                    color: brand.backgroundColor,
                    borderRadius: 999,
                    opacity: !replyDraft.trim() || replyOver ? 0.45 : 1,
                  }}
                >
                  Post reply
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setReplyTo(null)}
                  style={{ borderRadius: 999 }}
                >
                  Cancel
                </Button>
                <span
                  className="ml-auto text-[12px] tabular-nums"
                  style={{ color: brand.neutralColor }}
                >
                  {MAX - replyDraft.length}
                </span>
              </div>
            </form>
          ) : null}

          {c.replies.length ? (
            <ul
              className="mt-[16px] space-y-[16px] pl-[16px]"
              style={{ borderLeft: "1px solid " + line }}
            >
              {c.replies.map((r) => renderComment(r, true))}
            </ul>
          ) : null}
        </div>
      </div>
    </li>
  );

  return (
    <div
      className="m343 mx-auto w-full max-w-[800px] px-[16px] py-[20px]"
      style={{
        fontFamily: brand.fontBody,
        backgroundColor: brand.backgroundColor,
        "--m343-soft": soft,
        "--m343-primary": brand.primaryColor,
      }}
      onKeyDown={esc}
    >
      <style>{`
        .m343 :is(button,a,input,textarea,select,[tabindex]):focus-visible{outline:2px solid var(--m343-primary);outline-offset:2px;border-radius:8px}
        @keyframes m343in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
        .m343-in{animation:m343in 200ms cubic-bezier(0.4,0,0.2,1)}
        @media (prefers-reduced-motion: reduce){.m343-in{animation:none}.m343 *{transition-duration:0.01ms !important}}
      `}</style>

      <button
        type="button"
        onClick={() => navigate("home")}
        className="mb-[16px] flex items-center gap-[4px] rounded-full px-[12px] py-[8px] text-[14px] transition-colors duration-150 hover:bg-[color:var(--m343-soft)]"
        style={{ color: brand.neutralColor, border: "1px solid " + line }}
      >
        <ArrowLeft size={14} aria-hidden="true" /> Back to home
      </button>

      <header className="mb-[20px]">
        <h1
          className="text-[30px] font-semibold leading-[1.2]"
          style={{ fontFamily: brand.fontHeading, color: brand.accentColor }}
        >
          Post
        </h1>
        <p className="mt-[4px] text-[14px]" style={{ color: brand.neutralColor }}>
          <span className="tabular-nums">{total}</span> replies, newest first. Posted by {post.name}
          .
        </p>
      </header>

      <div aria-live="polite">
        {notice ? (
          <div
            className="m343-in mb-[16px] flex items-start gap-[8px] rounded-[8px] px-[12px] py-[10px]"
            style={{ border: "1px solid " + line, backgroundColor: soft }}
          >
            <CheckCircle
              size={16}
              aria-hidden="true"
              style={{ color: brand.primaryColor, marginTop: 2 }}
            />
            <p className="flex-1 text-[14px]" style={{ color: brand.accentColor }}>
              {notice}
            </p>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss this message"
              className="rounded-full p-[4px]"
            >
              <X size={14} aria-hidden="true" style={{ color: brand.neutralColor }} />
            </button>
          </div>
        ) : null}
      </div>

      {view === "loading" ? (
        <div aria-busy="true" className="space-y-[16px]">
          <div className="rounded-[8px] p-[20px]" style={{ border: "1px solid " + line }}>
            <div className="flex gap-[12px]">
              <div
                className="h-[40px] w-[40px] animate-pulse rounded-full"
                style={{ backgroundColor: soft }}
              />
              <div className="flex-1 space-y-[8px]">
                <div
                  className="h-[12px] w-1/3 animate-pulse rounded-full"
                  style={{ backgroundColor: soft }}
                />
                <div
                  className="h-[12px] w-full animate-pulse rounded-full"
                  style={{ backgroundColor: soft }}
                />
                <div
                  className="h-[12px] w-4/5 animate-pulse rounded-full"
                  style={{ backgroundColor: soft }}
                />
              </div>
            </div>
          </div>
          <p className="text-[12px]" style={{ color: brand.neutralColor }}>
            Loading the conversation.
          </p>
        </div>
      ) : view === "error" ? (
        <div className="rounded-[8px] p-[20px]" style={{ border: "1px solid " + line }}>
          <h2
            className="flex items-center gap-[8px] text-[16px] font-semibold"
            style={{ color: brand.accentColor }}
          >
            <AlertCircle size={16} aria-hidden="true" /> The thread stopped loading
          </h2>
          <p className="mt-[8px] text-[14px]" style={{ color: brand.neutralColor }}>
            The connection dropped partway through fetching the replies. The post itself is fine.
            Anything you typed is still in the box below.
          </p>
          <Button
            className="mt-[16px]"
            onClick={() => setView("ready")}
            style={{
              backgroundColor: brand.primaryColor,
              color: brand.backgroundColor,
              borderRadius: 999,
            }}
          >
            Load the thread again
          </Button>
        </div>
      ) : view === "deleted" ? (
        <Empty
          title="Post deleted"
          description="It is off your profile, out of every feed and out of search, along with its 142 likes and 18 reposts. The replies went with it."
          action={
            <Button
              onClick={() => navigate("home")}
              style={{
                backgroundColor: brand.primaryColor,
                color: brand.backgroundColor,
                borderRadius: 999,
              }}
            >
              Back to home
            </Button>
          }
        />
      ) : (
        <>
          <article
            className="rounded-[8px] p-[20px]"
            style={{ border: "1px solid " + line }}
            aria-label={"Post by " + post.name}
          >
            <div className="flex items-start gap-[12px]">
              <Avatar name={post.name} className="h-[44px] w-[44px] shrink-0" />
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => navigate("profile")}
                  className="block rounded-[4px] text-[16px] font-semibold hover:underline"
                  style={{ color: brand.accentColor }}
                >
                  {post.name}
                </button>
                <p className="text-[12px] tabular-nums" style={{ color: brand.neutralColor }}>
                  @{post.handle} <span className="px-[4px]">·</span> {post.time}
                  {post.edited ? (
                    <span
                      className="ml-[8px] rounded-full px-[8px] py-[2px]"
                      style={{ border: "1px solid " + line }}
                    >
                      Edited
                    </span>
                  ) : null}
                </p>
              </div>
              {isAuthor ? (
                <div className="flex shrink-0 gap-[8px]">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      if (panel === "edit") {
                        setPanel(null);
                      } else {
                        openEdit();
                      }
                    }}
                    style={{ borderRadius: 999 }}
                  >
                    <Edit size={14} aria-hidden="true" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setConfirmPost(true);
                      setPanel(null);
                    }}
                    style={{ borderRadius: 999 }}
                  >
                    <Trash size={14} aria-hidden="true" /> Delete
                  </Button>
                </div>
              ) : null}
            </div>

            {panel === "edit" ? (
              <div
                className="m343-in mt-[16px] rounded-[8px] p-[16px]"
                style={{ border: "1px solid " + line, backgroundColor: soft }}
              >
                <h2 className="text-[16px] font-semibold" style={{ color: brand.accentColor }}>
                  Edit your post
                </h2>
                <p className="mb-[12px] mt-[4px] text-[12px]" style={{ color: brand.neutralColor }}>
                  Same limits as posting: {MAX} characters, one image. Everywhere it appears it will
                  be marked as edited.
                </p>
                <form onSubmit={saveEdit}>
                  <Label htmlFor="edit-post-body" className="text-[12px]">
                    Post text
                  </Label>
                  <Textarea
                    id="edit-post-body"
                    rows={3}
                    value={editBody}
                    onChange={(e) => {
                      setEditBody(e.target.value);
                      if (editError) setEditError("");
                    }}
                    className="mt-[4px] w-full text-[14px]"
                    style={{ borderRadius: 8, borderColor: editOver ? brand.primaryColor : line }}
                  />
                  <p
                    className="mt-[4px] text-[12px] tabular-nums"
                    style={{ color: brand.neutralColor }}
                  >
                    {MAX - editBody.length} characters left
                  </p>

                  {post.image && editImageAction !== "replace" ? (
                    <div
                      className="mt-[12px] flex flex-wrap items-center gap-[8px] rounded-[8px] px-[12px] py-[10px]"
                      style={{ border: "1px solid " + line }}
                    >
                      <FileText
                        size={16}
                        aria-hidden="true"
                        style={{ color: brand.neutralColor }}
                      />
                      <span className="text-[14px]" style={{ color: brand.accentColor }}>
                        {editImageAction === "remove" ? "Image removed" : post.image.name}
                      </span>
                      {editImageAction !== "remove" ? (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setEditImageAction("replace");
                              setEditError("");
                            }}
                            style={{ borderRadius: 999 }}
                          >
                            Replace image
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => setEditImageAction("remove")}
                            style={{ borderRadius: 999 }}
                          >
                            Remove image
                          </Button>
                        </>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => setEditImageAction("keep")}
                          style={{ borderRadius: 999 }}
                        >
                          Keep image
                        </Button>
                      )}
                    </div>
                  ) : null}

                  {editImageAction === "replace" ? (
                    <div className="mt-[12px]">
                      <label className="sr-only" htmlFor="edit-post-image">
                        Attach an image
                      </label>
                      <input
                        id="edit-post-image"
                        ref={editFileInputRef}
                        type="file"
                        onChange={handleEditFileChange}
                      />
                      {editImageFile ? (
                        <p className="mt-[4px] text-[12px]" style={{ color: brand.neutralColor }}>
                          {editImageFile.name}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  {editOver || editError ? (
                    <p
                      role="alert"
                      className="mt-[8px] flex items-center gap-[4px] text-[12px] font-medium"
                      style={{ color: brand.primaryColor }}
                    >
                      <AlertCircle size={12} aria-hidden="true" />{" "}
                      {editError ||
                        editBody.length -
                          MAX +
                          " characters over the " +
                          MAX +
                          " limit. Trim it to post."}
                    </p>
                  ) : null}

                  <div className="mt-[12px] flex items-center gap-[8px]">
                    <Button
                      type="submit"
                      disabled={editOver}
                      style={{
                        backgroundColor: brand.primaryColor,
                        color: brand.backgroundColor,
                        borderRadius: 999,
                        opacity: editOver ? 0.45 : 1,
                      }}
                    >
                      Save changes
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setPanel(null)}
                      style={{ borderRadius: 999 }}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </div>
            ) : (
              <PostText text={post.body} />
            )}

            {post.image && panel !== "edit" ? (
              <div
                className="mt-[12px] flex items-center gap-[8px] rounded-[8px] px-[12px] py-[10px]"
                style={{ border: "1px solid " + line }}
              >
                <FileText size={16} aria-hidden="true" style={{ color: brand.neutralColor }} />
                <span className="text-[14px]" style={{ color: brand.accentColor }}>
                  {post.image.name}
                </span>
                <span className="text-[12px] tabular-nums" style={{ color: brand.neutralColor }}>
                  {post.image.size}
                </span>
              </div>
            ) : null}

            {confirmPost ? (
              <div
                role="group"
                aria-label="Confirm deleting this post"
                className="m343-in mt-[16px] rounded-[8px] p-[16px]"
                style={{ border: "1px solid " + brand.primaryColor }}
              >
                <h2 className="text-[16px] font-semibold" style={{ color: brand.accentColor }}>
                  Delete this post?
                </h2>
                <p className="mt-[4px] text-[14px]" style={{ color: brand.neutralColor }}>
                  It comes off your profile, out of every feed and out of search, along with its{" "}
                  {post.likes} likes and {post.reposts} reposts. This cannot be undone.
                </p>
                <div className="mt-[16px] flex gap-[8px]">
                  <Button
                    ref={confirmRef}
                    onClick={() => {
                      setConfirmPost(false);
                      setView("deleted");
                    }}
                    style={{
                      backgroundColor: brand.primaryColor,
                      color: brand.backgroundColor,
                      borderRadius: 999,
                    }}
                  >
                    Delete post
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => setConfirmPost(false)}
                    style={{ borderRadius: 999 }}
                  >
                    Keep post
                  </Button>
                </div>
              </div>
            ) : null}

            <p
              className="mt-[16px] flex flex-wrap gap-x-[16px] text-[12px] tabular-nums"
              style={{ color: brand.neutralColor }}
            >
              <span>{post.likes + (liked ? 1 : 0)} likes</span>
              <span>{post.reposts + (reposted ? 1 : 0)} reposts</span>
              <span>{total} replies</span>
            </p>

            <div
              className="mt-[12px] flex flex-wrap gap-[8px] pt-[12px]"
              style={{ borderTop: "1px solid " + line }}
            >
              <button
                type="button"
                aria-pressed={liked}
                onClick={() => {
                  setLiked(!liked);
                  setNotice(
                    liked ? "Like removed." : "Liked. Leila will see it in her notifications.",
                  );
                }}
                className="flex items-center gap-[8px] px-[16px] text-[14px] font-medium hover:bg-[color:var(--m343-soft)]"
                style={pill(liked)}
              >
                {liked ? <Check size={14} aria-hidden="true" /> : null}
                {liked ? "Liked" : "Like"}
              </button>
              <button
                type="button"
                aria-pressed={reposted}
                onClick={() => {
                  setReposted(!reposted);
                  setNotice(
                    reposted
                      ? "Repost undone. It is out of your followers' feeds."
                      : "Reposted to your followers, credited to Leila.",
                  );
                }}
                className="flex items-center gap-[8px] px-[16px] text-[14px] font-medium hover:bg-[color:var(--m343-soft)]"
                style={pill(reposted)}
              >
                {reposted ? (
                  <Check size={14} aria-hidden="true" />
                ) : (
                  <Upload size={14} aria-hidden="true" />
                )}
                {reposted ? "Reposted" : "Repost"}
              </button>
              {!isAuthor ? (
                <button
                  type="button"
                  onClick={() => {
                    if (reported) {
                      setPanel(null);
                      setNotice(
                        "You reported this post on 14 Dec. Report MR-2291 is still open, so we did not file a second one.",
                      );
                    } else {
                      setPanel(panel === "report" ? null : "report");
                    }
                  }}
                  aria-expanded={panel === "report"}
                  className="ml-auto flex items-center gap-[8px] px-[16px] text-[14px] hover:bg-[color:var(--m343-soft)]"
                  style={quiet}
                >
                  <AlertCircle size={14} aria-hidden="true" />
                  {reported ? "Reported" : "Report post"}
                </button>
              ) : null}
            </div>

            {panel === "report" ? (
              <div
                className="m343-in mt-[16px] rounded-[8px] p-[16px]"
                style={{ border: "1px solid " + line, backgroundColor: soft }}
              >
                <h2 className="text-[16px] font-semibold" style={{ color: brand.accentColor }}>
                  Report this post
                </h2>
                <p className="mb-[12px] mt-[4px] text-[12px]" style={{ color: brand.neutralColor }}>
                  A Media343 reviewer reads every report. Leila is not told who reported her.
                </p>
                <DataForm
                  fields={[
                    {
                      key: "reason",
                      label: "Reason",
                      type: "select",
                      required: true,
                      options: REPORT_REASONS,
                    },
                    {
                      key: "details",
                      label: "What should the reviewer know?",
                      type: "textarea",
                      placeholder: "Optional. Anything that helps a person decide.",
                    },
                  ]}
                  submitLabel="Send report"
                  successMessage="Report sent."
                  onSubmit={() => {
                    setReported(true);
                    setPanel(null);
                    setNotice(
                      "Report sent, reference MR-2291. The moderation team usually answers within a day.",
                    );
                  }}
                />
              </div>
            ) : null}
          </article>

          <section className="mt-[20px]">
            <h2 className="text-[16px] font-semibold" style={{ color: brand.accentColor }}>
              Join the conversation
            </h2>
            <form className="mt-[12px]" onSubmit={addComment}>
              <Label
                htmlFor="new-comment"
                className="text-[12px]"
                style={{ color: brand.neutralColor }}
              >
                Your reply as @{CURRENT_USER.handle}
              </Label>
              <Textarea
                id="new-comment"
                rows={3}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Answer Leila, or add what you tried."
                className="mt-[4px] w-full text-[16px]"
                style={{ borderRadius: 8, borderColor: over ? brand.primaryColor : line }}
              />
              {over ? (
                <p
                  className="mt-[4px] flex items-center gap-[4px] text-[12px] font-medium"
                  style={{ color: brand.primaryColor }}
                >
                  <AlertCircle size={12} aria-hidden="true" /> {draft.length - MAX} characters over
                  the {MAX} limit. Shorten it and it will post.
                </p>
              ) : null}
              <div className="mt-[12px] flex items-center gap-[12px]">
                <Button
                  type="submit"
                  disabled={!draft.trim() || over}
                  style={{
                    backgroundColor: brand.primaryColor,
                    color: brand.backgroundColor,
                    borderRadius: 999,
                    minHeight: 44,
                    opacity: !draft.trim() || over ? 0.45 : 1,
                  }}
                >
                  Post reply
                </Button>
                <span className="text-[12px] tabular-nums" style={{ color: brand.neutralColor }}>
                  {MAX - draft.length} characters left
                </span>
              </div>
            </form>
          </section>

          <section className="mt-[20px]">
            <h2
              className="mb-[16px] text-[16px] font-semibold"
              style={{ color: brand.accentColor }}
            >
              Replies{" "}
              <span className="tabular-nums font-normal" style={{ color: brand.neutralColor }}>
                ({total})
              </span>
            </h2>
            {comments.length === 0 ? (
              <Empty
                title="No replies yet"
                description="Nobody has answered this post. Be the first: the box above posts straight into the thread."
              />
            ) : (
              <ul className="space-y-[16px]">{comments.map((c) => renderComment(c, false))}</ul>
            )}
          </section>
        </>
      )}

      <div className="mt-[32px] pt-[16px]" style={{ borderTop: "1px solid " + line }}>
        <p className="text-[12px]" style={{ color: brand.neutralColor }}>
          Prototype states
        </p>
        <div className="mt-[8px] flex flex-wrap gap-[8px]">
          {[
            { k: "ready", l: "Loaded" },
            { k: "loading", l: "Loading" },
            { k: "error", l: "Load failed" },
            { k: "deleted", l: "After delete" },
          ].map((s) => (
            <button
              key={s.k}
              type="button"
              aria-pressed={view === s.k}
              onClick={() => setView(s.k)}
              className="rounded-full px-[12px] py-[8px] text-[12px] hover:bg-[color:var(--m343-soft)]"
              style={{
                border: "1px solid " + (view === s.k ? brand.primaryColor : line),
                color: view === s.k ? brand.primaryColor : brand.neutralColor,
                fontWeight: view === s.k ? 600 : 400,
              }}
            >
              {s.l}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
