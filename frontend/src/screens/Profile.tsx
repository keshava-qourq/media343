// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";

const {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Input,
  Textarea,
  Label,
  Select,
  Badge,
  Avatar,
  Separator,
  Tabs,
  Empty,
} = UI;

const {
  Check,
  X,
  ChevronRight,
  ChevronDown,
  Home,
  FileText,
  Trash,
  Edit,
  Upload,
  ArrowLeft,
  AlertCircle,
  CheckCircle,
} = Icons;

// Media343 - Profile. US-006: "me" is real data loaded through GET /me and saved
// through PUT /me (handle, display name, bio, avatar). The other sample profile below
// (lenakraus) belongs to a different story (viewing someone else's profile) and has no
// endpoint yet, so it stays sample data for that side of the switcher only.
const PEOPLE = {
  lenakraus: {
    key: "lenakraus",
    name: "Lena Kraus",
    handle: "lenakraus",
    bio: "Transit maps, platform signage and far too much filter coffee. Drawing the Leipzig night network one line at a time.",
    joined: "Joined August 2025",
    followers: 1284,
    following: 312,
  },
};

const LENA_POSTS = [
  {
    id: "p-401",
    when: "14 Dec, 09:12",
    text: "Repainted the Line 11 night map so the curves stop lying about distance. Straight lines, honest angles. #transitdesign",
    likes: 86,
    liked: false,
    replies: 12,
  },
  {
    id: "p-398",
    when: "13 Dec, 18:40",
    text: "Platform signage at Leipzig Hbf uses three weights of the same typeface on one board. I counted twice.",
    likes: 44,
    liked: true,
    replies: 5,
    image: { file: "hbf-platform-9.jpg", meta: "1600 x 1200, stored in Amazon S3" },
  },
  {
    id: "p-392",
    when: "12 Dec, 08:05",
    text: "Reading week again: doors that say push, handles that say pull. The classics hold up. #designnotes",
    likes: 128,
    liked: false,
    replies: 21,
    edited: true,
  },
  {
    id: "p-389",
    when: "11 Dec, 21:33",
    text: "If your timetable PDF needs pinch-zoom on a phone, it is not a timetable yet. #a11y",
    likes: 203,
    liked: false,
    replies: 34,
  },
  {
    id: "p-383",
    when: "10 Dec, 07:58",
    text: "Snow on the tracks, trams running anyway. Five minutes late and nobody on board complained.",
    likes: 61,
    liked: false,
    replies: 4,
  },
];

const MY_POSTS = [
  {
    id: "m-77",
    when: "15 Dec, 10:21",
    text: "Shipped the handle rename flow this morning. Three people had already taken @miranda. Fair enough.",
    likes: 19,
    liked: false,
    replies: 3,
  },
  {
    id: "m-74",
    when: "13 Dec, 16:02",
    text: "Weeknote: cut 40 lines from the onboarding copy. It reads faster and says exactly the same thing.",
    likes: 54,
    liked: true,
    replies: 8,
    edited: true,
  },
  {
    id: "m-70",
    when: "09 Dec, 12:45",
    text: "Ferment log, day nine: the starter is finally pulling its weight. #baking",
    likes: 31,
    liked: false,
    replies: 5,
  },
];

const REASONS = [
  { value: "", label: "Choose a reason" },
  { value: "spam", label: "Spam or scams" },
  { value: "harassment", label: "Harassment or bullying" },
  { value: "hate", label: "Hate speech" },
  { value: "graphic", label: "Violent or graphic content" },
  { value: "impersonation", label: "Impersonation" },
  { value: "other", label: "Something else" },
];

const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
};

export default function Screen() {
  const navigate = useNavigate();
  const fg = brand.accentColor;
  const muted = brand.neutralColor;
  const primary = brand.primaryColor;
  const line = rgba(brand.accentColor, 0.14);
  const tint = rgba(brand.accentColor, 0.04);
  const num = { fontVariantNumeric: "tabular-nums" };

  const [who, setWho] = React.useState("lenakraus");
  const [tab, setTab] = React.useState("posts");
  const [loading, setLoading] = React.useState(true);
  const [following, setFollowing] = React.useState(false);
  const [blocked, setBlocked] = React.useState(false);
  const [confirmBlock, setConfirmBlock] = React.useState(false);
  const [menu, setMenu] = React.useState(false);
  const [report, setReport] = React.useState(null); // {reason, note, error}
  const [reported, setReported] = React.useState(false);
  const [posts, setPosts] = React.useState({ lenakraus: LENA_POSTS, me: MY_POSTS });
  const [editPost, setEditPost] = React.useState(null); // {id, text, error}
  const [removing, setRemoving] = React.useState(null);

  // AC-015 / AC-016 / AC-017: "me" is the signed-in user's own profile, loaded for real
  // through GET /me rather than sample data.
  const [me, setMe] = React.useState(null);
  const [meLoading, setMeLoading] = React.useState(true);
  const [meError, setMeError] = React.useState("");
  const [form, setForm] = React.useState({ handle: "", name: "", bio: "" });
  const [errs, setErrs] = React.useState({});
  const [avatarFile, setAvatarFile] = React.useState(null);
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState("");
  const menuRef = React.useRef(null);
  const avatarInputRef = React.useRef(null);

  const loadMe = React.useCallback(async () => {
    setMeLoading(true);
    setMeError("");
    const { data, error } = await api.GET("/me");
    setMeLoading(false);
    if (error || !data) {
      setMeError("We could not load your profile. Try again.");
      return;
    }
    setMe(data);
    setForm({
      handle: data.handle || "",
      name: data.displayName || "",
      bio: data.bio || "",
    });
  }, []);

  React.useEffect(() => {
    loadMe();
  }, [loadMe]);

  React.useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 420);
    return () => clearTimeout(t);
  }, [who]);

  const mine = who === "me";
  const person = mine
    ? {
        name: (me && me.displayName) || "Add a display name",
        handle: (me && me.handle) || "",
        bio: (me && me.bio) || "",
        avatarUrl: me && me.avatarUrl,
        joined: "",
        followers: 0,
        following: 0,
      }
    : PEOPLE.lenakraus;
  const list = posts[who];
  const followers = person.followers + (!mine && following ? 1 : 0);

  const go = (key) => {
    setWho(key);
    setTab("posts");
    setMenu(false);
    setConfirmBlock(false);
    setReport(null);
    setEditPost(null);
    setRemoving(null);
  };

  const toggleLike = (id) =>
    setPosts((p) => ({
      ...p,
      [who]: p[who].map((x) =>
        x.id === id ? { ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) } : x,
      ),
    }));

  const savePost = () => {
    const text = editPost.text.trim();
    if (!text)
      return setEditPost({
        ...editPost,
        error: "A post needs text. Write something, or delete the post instead.",
      });
    if (text.length > 280)
      return setEditPost({
        ...editPost,
        error: "That is " + text.length + " characters. Trim it to 280 or fewer.",
      });
    setPosts((p) => ({
      ...p,
      me: p.me.map((x) => (x.id === editPost.id ? { ...x, text, edited: true } : x)),
    }));
    setEditPost(null);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    const next = {};
    const h = form.handle.trim().replace(/^@/, "");
    if (!h) next.handle = "Pick a handle. It is how people find you.";
    else if (!/^[A-Za-z0-9_]{3,15}$/.test(h))
      next.handle = "Handles use letters, numbers and underscores, 3 to 15 characters.";
    if (!form.name.trim()) next.name = "Add a display name. It sits above your handle.";
    if (form.bio.length > 160)
      next.bio = "Your bio is " + form.bio.length + " characters. Trim it to 160 or fewer.";
    setErrs(next);
    if (Object.keys(next).length) {
      setSaved("");
      return;
    }
    setSaving(true);
    setSaved("");
    // AC-015 / AC-016 / AC-017: one save, through the generated client, carries the
    // handle, display name, bio and (when chosen) the avatar file. The server is the
    // one that knows whether a handle is already taken, so its answer is what the form
    // shows back, not anything decided here.
    const body = new FormData();
    body.append("handle", h);
    body.append("displayName", form.name.trim());
    body.append("bio", form.bio.trim());
    if (avatarFile) body.append("avatar", avatarFile);
    const { data, error, response } = await api.PUT("/me", { body });
    setSaving(false);
    if (error || !data) {
      const status = response && response.status;
      const message =
        (error && (error.detail || error.message)) ||
        (status === 409
          ? "@" + h + " is taken. Try another handle."
          : status === 422
            ? "That handle is invalid. Use letters, numbers and underscores, 3 to 15 characters."
            : "We could not save your profile. Try again.");
      setErrs({ handle: message });
      return;
    }
    setMe(data);
    setForm({ handle: data.handle || "", name: data.displayName || "", bio: data.bio || "" });
    setAvatarFile(null);
    setSaved(
      "@" +
        (data.handle || h) +
        " is updated. Anyone opening your profile sees it now" +
        (data.avatarUrl ? ", avatar included." : "."),
    );
  };

  const sendReport = (e) => {
    e.preventDefault();
    if (!report.reason)
      return setReport({ ...report, error: "Pick a reason so moderators know what to look for." });
    setReported(true);
    setReport(null);
  };

  const renderText = (text) =>
    text.split(/(#[A-Za-z0-9]+)/g).map((part, i) =>
      part.charAt(0) === "#" ? (
        <span key={i} className="font-medium" style={{ color: primary }}>
          {part}
        </span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      ),
    );

  const chip = (active) => ({
    borderColor: active ? primary : line,
    backgroundColor: active ? primary : "transparent",
    color: active ? brand.backgroundColor : muted,
  });

  return (
    <div
      className="m343 mx-auto w-full max-w-[800px] px-5 py-5"
      style={{ fontFamily: brand.fontBody, color: fg, backgroundColor: brand.backgroundColor }}
    >
      <style>{`
        .m343 :focus-visible { outline: 2px solid ${primary}; outline-offset: 2px; border-radius: 8px; }
        @keyframes m343in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
        @keyframes m343pulse { 0%,100% { opacity: .5; } 50% { opacity: .25; } }
        .m343-in { animation: m343in 200ms cubic-bezier(0.4,0,0.2,1); }
        .m343-skel { animation: m343pulse 1200ms cubic-bezier(0.4,0,0.2,1) infinite; }
        @media (prefers-reduced-motion: reduce) {
          .m343-in, .m343-skel { animation: none; }
          .m343 * { transition-duration: 1ms !important; }
        }
      `}</style>

      <div className="mb-4 flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={() => navigate("home")}>
          <ArrowLeft size={14} aria-hidden="true" /> Home feed
        </Button>
        <Button variant="ghost" size="sm" onClick={() => go(mine ? "lenakraus" : "me")}>
          {mine ? "Back to @lenakraus" : "Your profile"}
        </Button>
      </div>

      {/* Profile header */}
      <section
        className="rounded-[16px] border p-5"
        style={{ borderColor: line, backgroundColor: tint }}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 gap-4">
            <Avatar
              name={person.name}
              src={mine ? person.avatarUrl : undefined}
              className="h-16 w-16 shrink-0"
            />
            <div className="min-w-0">
              <h1
                className="text-[30px] font-semibold leading-tight"
                style={{ fontFamily: brand.fontHeading }}
              >
                {person.name}
              </h1>
              <p
                className="mt-1 flex flex-wrap items-center gap-2 text-sm"
                style={{ color: muted }}
              >
                <span
                  className="rounded-full border px-3 py-1"
                  style={{ borderColor: line, color: fg }}
                >
                  @{person.handle || "no-handle-yet"}
                </span>
                {person.joined ? <span>{person.joined}</span> : null}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {mine ? (
              <Button variant="secondary" onClick={() => setTab("edit")}>
                <Edit size={14} aria-hidden="true" /> Edit profile
              </Button>
            ) : (
              <React.Fragment>
                <Button
                  onClick={() => setFollowing(!following)}
                  aria-pressed={following}
                  disabled={blocked}
                  className="min-h-[44px] rounded-full px-5"
                  style={
                    following || blocked
                      ? {
                          backgroundColor: "transparent",
                          color: blocked ? muted : fg,
                          border: "1px solid " + line,
                        }
                      : {
                          backgroundColor: primary,
                          color: brand.backgroundColor,
                          border: "1px solid " + primary,
                        }
                  }
                >
                  {following ? (
                    <React.Fragment>
                      <Check size={14} aria-hidden="true" /> Following
                    </React.Fragment>
                  ) : (
                    "Follow"
                  )}
                </Button>
                <div
                  className="relative"
                  ref={menuRef}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setMenu(false);
                      const b = menuRef.current && menuRef.current.querySelector("button");
                      if (b) b.focus();
                    }
                  }}
                >
                  <Button
                    variant="secondary"
                    aria-expanded={menu}
                    aria-haspopup="true"
                    className="min-h-[44px]"
                    onClick={() => setMenu(!menu)}
                  >
                    More <ChevronDown size={14} aria-hidden="true" />
                  </Button>
                  {menu ? (
                    <div
                      className="m343-in absolute right-0 z-10 mt-2 w-56 overflow-hidden rounded-[12px] border"
                      style={{
                        borderColor: line,
                        backgroundColor: brand.backgroundColor,
                        boxShadow: "0 8px 20px " + rgba(brand.accentColor, 0.12),
                      }}
                    >
                      <button
                        type="button"
                        className="flex w-full min-h-[44px] items-center gap-2 px-4 text-left text-sm transition-colors duration-150"
                        onClick={() => {
                          setMenu(false);
                          setConfirmBlock(true);
                        }}
                      >
                        <X size={14} aria-hidden="true" /> {blocked ? "Unblock" : "Block"} @
                        {person.handle}
                      </button>
                      <Separator />
                      <button
                        type="button"
                        className="flex w-full min-h-[44px] items-center gap-2 px-4 text-left text-sm transition-colors duration-150"
                        onClick={() => {
                          setMenu(false);
                          setReport(reported ? null : { reason: "", note: "", error: "" });
                        }}
                      >
                        <AlertCircle size={14} aria-hidden="true" /> Report this account
                      </button>
                    </div>
                  ) : null}
                </div>
              </React.Fragment>
            )}
          </div>
        </div>

        <p className="mt-4 max-w-[62ch] text-base leading-relaxed">{person.bio}</p>

        <ul className="mt-4 flex flex-wrap gap-5 text-sm" style={{ ...num, color: muted }}>
          <li>
            <span className="text-base font-semibold" style={{ color: fg }}>
              {followers.toLocaleString("en-GB")}
            </span>{" "}
            followers
          </li>
          <li>
            <span className="text-base font-semibold" style={{ color: fg }}>
              {person.following.toLocaleString("en-GB")}
            </span>{" "}
            following
          </li>
          <li>
            <span className="text-base font-semibold" style={{ color: fg }}>
              {list.length}
            </span>{" "}
            posts
          </li>
        </ul>
      </section>

      {/* Confirm block / unblock */}
      {confirmBlock ? (
        <Card
          className="m343-in mt-4"
          role="alertdialog"
          aria-label={(blocked ? "Confirm unblock" : "Confirm block") + " " + person.handle}
        >
          <CardContent className="space-y-3 p-5">
            <p className="text-base font-semibold">
              {blocked ? "Unblock @" + person.handle + "?" : "Block @" + person.handle + "?"}
            </p>
            <p className="max-w-[62ch] text-sm" style={{ color: muted }}>
              {blocked
                ? "You will see their posts again and either of you can follow or reply."
                : "They cannot follow you or reply to your posts, and neither of you sees the other's posts. If you follow them now, that follow ends."}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => {
                  setBlocked(!blocked);
                  if (!blocked) setFollowing(false);
                  setConfirmBlock(false);
                }}
                style={{ backgroundColor: primary, color: brand.backgroundColor }}
                className="min-h-[44px]"
              >
                {blocked ? "Unblock @" + person.handle : "Block @" + person.handle}
              </Button>
              <Button
                variant="secondary"
                className="min-h-[44px]"
                onClick={() => setConfirmBlock(false)}
              >
                Keep things as they are
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Report form */}
      {report ? (
        <Card className="m343-in mt-4" role="dialog" aria-label={"Report @" + person.handle}>
          <CardHeader className="p-5 pb-0">
            <CardTitle className="text-base">Report @{person.handle}</CardTitle>
            <CardDescription className="text-sm" style={{ color: muted }}>
              Moderators read every report. They see the reason and your note, not your identity.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <form onSubmit={sendReport} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="rep-reason">Reason</Label>
                <Select
                  id="rep-reason"
                  value={report.reason}
                  options={REASONS}
                  className="max-w-sm"
                  onChange={(e) => setReport({ ...report, reason: e.target.value, error: "" })}
                  aria-describedby={report.error ? "rep-error" : undefined}
                />
                {report.error ? (
                  <p
                    id="rep-error"
                    role="alert"
                    className="flex items-center gap-2 text-xs"
                    style={{ color: primary }}
                  >
                    <AlertCircle size={12} aria-hidden="true" />
                    {report.error}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1">
                <Label htmlFor="rep-note">What should we look at? (optional)</Label>
                <Textarea
                  id="rep-note"
                  rows={3}
                  value={report.note}
                  onChange={(e) => setReport({ ...report, note: e.target.value })}
                  placeholder="Point us at a post or a pattern you have seen."
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="submit"
                  className="min-h-[44px]"
                  style={{ backgroundColor: primary, color: brand.backgroundColor }}
                >
                  Send report
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="min-h-[44px]"
                  onClick={() => setReport(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {reported && !report ? (
        <div
          className="m343-in mt-4 flex items-start gap-3 rounded-[12px] border p-4"
          role="status"
          style={{ borderColor: line, backgroundColor: tint }}
        >
          <CheckCircle size={16} aria-hidden="true" />
          <p className="text-sm">
            <span className="font-medium">Report MR-4827 is with moderators.</span>{" "}
            <span style={{ color: muted }}>
              You have already reported @{person.handle}, so choosing report again adds to that one
              report instead of opening another.
            </span>
          </p>
        </div>
      ) : null}

      {/* Tabs for your own profile */}
      {mine ? (
        <div className="mt-5">
          <Tabs
            tabs={[
              { key: "posts", label: "Posts" },
              { key: "edit", label: "Edit profile" },
            ]}
            active={tab}
            onChange={(k) => {
              setTab(k);
              setSaved("");
            }}
          />
        </div>
      ) : null}

      {/* Edit profile */}
      {mine && tab === "edit" ? (
        <section className="m343-in mt-4" aria-labelledby="edit-h">
          <h2 id="edit-h" className="sr-only">
            Edit your profile
          </h2>

          {meLoading ? (
            <p
              role="status"
              className="rounded-[16px] border p-5 text-sm"
              style={{ borderColor: line }}
            >
              Loading your profile...
            </p>
          ) : meError ? (
            <div
              className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border p-5"
              style={{ borderColor: line }}
            >
              <p
                role="alert"
                className="flex items-center gap-2 text-sm"
                style={{ color: primary }}
              >
                <AlertCircle size={14} aria-hidden="true" />
                {meError}
              </p>
              <Button type="button" variant="secondary" className="min-h-[44px]" onClick={loadMe}>
                Try again
              </Button>
            </div>
          ) : (
            <form
              onSubmit={saveProfile}
              className="space-y-5 rounded-[16px] border p-5"
              style={{ borderColor: line }}
              noValidate
            >
              <div className="space-y-1">
                <Label htmlFor="f-handle">@handle</Label>
                <p className="text-xs" style={{ color: muted }}>
                  Letters, numbers and underscores, 3 to 15 characters.
                </p>
                <Input
                  id="f-handle"
                  value={form.handle}
                  className="max-w-sm"
                  aria-invalid={!!errs.handle}
                  aria-describedby={errs.handle ? "e-handle" : undefined}
                  onChange={(e) => {
                    setForm({ ...form, handle: e.target.value });
                    setSaved("");
                  }}
                />
                {errs.handle ? (
                  <p
                    id="e-handle"
                    role="alert"
                    className="flex items-center gap-2 text-xs"
                    style={{ color: primary }}
                  >
                    <AlertCircle size={12} aria-hidden="true" />
                    {errs.handle}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1">
                <Label htmlFor="f-name">Display name</Label>
                <Input
                  id="f-name"
                  value={form.name}
                  className="max-w-sm"
                  aria-invalid={!!errs.name}
                  aria-describedby={errs.name ? "e-name" : undefined}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    setSaved("");
                  }}
                />
                {errs.name ? (
                  <p
                    id="e-name"
                    role="alert"
                    className="flex items-center gap-2 text-xs"
                    style={{ color: primary }}
                  >
                    <AlertCircle size={12} aria-hidden="true" />
                    {errs.name}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1">
                <Label htmlFor="f-bio">Bio</Label>
                <p className="text-xs" style={{ color: muted }}>
                  Up to 160 characters, shown under your name.
                </p>
                <Textarea
                  id="f-bio"
                  rows={3}
                  value={form.bio}
                  aria-invalid={!!errs.bio}
                  aria-describedby={errs.bio ? "e-bio" : "c-bio"}
                  onChange={(e) => {
                    setForm({ ...form, bio: e.target.value });
                    setSaved("");
                  }}
                />
                <p id="c-bio" className="text-xs" style={{ ...num, color: muted }}>
                  {form.bio.length} of 160
                </p>
                {errs.bio ? (
                  <p
                    id="e-bio"
                    role="alert"
                    className="flex items-center gap-2 text-xs"
                    style={{ color: primary }}
                  >
                    <AlertCircle size={12} aria-hidden="true" />
                    {errs.bio}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1">
                <span className="block text-sm font-medium">Avatar</span>
                <div className="flex flex-wrap items-center gap-3">
                  {/* AC-017: the avatar shown is the URL the server returns, never a
                    local preview of the chosen file and never the storage key. */}
                  <Avatar
                    name={form.name || person.name}
                    src={person.avatarUrl}
                    className="h-12 w-12"
                  />
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/png,image/jpeg"
                    className="sr-only"
                    aria-label="Avatar file"
                    onChange={(e) => {
                      const file = e.target.files && e.target.files[0];
                      setAvatarFile(file || null);
                      setSaved("");
                    }}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    className="min-h-[44px]"
                    onClick={() => avatarInputRef.current && avatarInputRef.current.click()}
                  >
                    <Upload size={14} aria-hidden="true" /> Choose a photo
                  </Button>
                  <p className="text-xs" style={{ color: muted }}>
                    {avatarFile
                      ? avatarFile.name + " is ready. It uploads to Amazon S3 when you save."
                      : "JPEG or PNG, up to 4 MB."}
                  </p>
                </div>
              </div>
              <Separator />
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  disabled={saving}
                  className="min-h-[44px] px-5"
                  style={{ backgroundColor: primary, color: brand.backgroundColor }}
                >
                  {saving ? "Saving..." : "Save profile"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-[44px]"
                  onClick={() => {
                    setForm({
                      handle: (me && me.handle) || "",
                      name: (me && me.displayName) || "",
                      bio: (me && me.bio) || "",
                    });
                    setErrs({});
                    setAvatarFile(null);
                    setSaved("");
                  }}
                >
                  Undo changes
                </Button>
                {saved ? (
                  <span role="status" className="flex items-center gap-2 text-sm">
                    <CheckCircle size={14} aria-hidden="true" />
                    {saved}
                  </span>
                ) : null}
              </div>
            </form>
          )}
        </section>
      ) : null}

      {/* Posts */}
      {!mine || tab === "posts" ? (
        <section className="mt-5" aria-labelledby="posts-h">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="posts-h" className="text-base font-semibold">
              {mine ? "Your posts" : "Posts"}
            </h2>
            <p className="text-xs" style={{ color: muted }}>
              Newest first
            </p>
          </div>

          {loading ? (
            <ul className="mt-4 space-y-5" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <li key={i} className="m343-skel flex gap-3">
                  <span
                    className="h-10 w-10 shrink-0 rounded-full"
                    style={{ backgroundColor: tint }}
                  />
                  <span className="flex-1 space-y-2">
                    <span
                      className="block h-3 w-40 rounded-full"
                      style={{ backgroundColor: tint }}
                    />
                    <span
                      className="block h-4 w-full rounded-full"
                      style={{ backgroundColor: tint }}
                    />
                    <span
                      className="block h-4 w-3/5 rounded-full"
                      style={{ backgroundColor: tint }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          ) : blocked ? (
            <div className="mt-4">
              <Empty
                title={"You blocked @" + person.handle}
                description="Their posts, replies and likes stay hidden from you, and they cannot follow you or reply to yours."
                action={
                  <Button
                    className="min-h-[44px]"
                    variant="secondary"
                    onClick={() => setConfirmBlock(true)}
                  >
                    Unblock @{person.handle}
                  </Button>
                }
              />
            </div>
          ) : list.length === 0 ? (
            <div className="mt-4">
              <Empty
                title="Nothing on your profile yet"
                description="Posts you publish show up here, newest first, for anyone who opens your profile."
                action={
                  <Button
                    className="min-h-[44px]"
                    style={{ backgroundColor: primary, color: brand.backgroundColor }}
                    onClick={() => navigate("home")}
                  >
                    Write your first post
                  </Button>
                }
              />
            </div>
          ) : (
            <ul className="mt-2">
              {list.map((p, i) => (
                <li key={p.id} className="m343-in relative flex gap-3 py-5">
                  {i < list.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="absolute left-[19px] top-14 bottom-0 w-px"
                      style={{ backgroundColor: line }}
                    />
                  ) : null}
                  <Avatar name={person.name} className="h-10 w-10 shrink-0" />
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-baseline gap-2 text-sm">
                      <span className="font-semibold">{person.name}</span>
                      <span style={{ color: muted }}>@{person.handle}</span>
                      <span style={{ ...num, color: muted }}>{p.when}</span>
                      {p.edited ? <Badge>Edited</Badge> : null}
                    </div>

                    {editPost && editPost.id === p.id ? (
                      <div
                        className="space-y-2 rounded-[12px] border p-4"
                        style={{ borderColor: line }}
                      >
                        <Label htmlFor={"edit-" + p.id}>Edit your post</Label>
                        <Textarea
                          id={"edit-" + p.id}
                          rows={3}
                          value={editPost.text}
                          aria-invalid={!!editPost.error}
                          aria-describedby={editPost.error ? "edit-err-" + p.id : "count-" + p.id}
                          onChange={(e) =>
                            setEditPost({ ...editPost, text: e.target.value, error: "" })
                          }
                        />
                        <p
                          id={"count-" + p.id}
                          className="text-xs"
                          style={{ ...num, color: muted }}
                        >
                          {editPost.text.length} of 280
                        </p>
                        {editPost.error ? (
                          <p
                            id={"edit-err-" + p.id}
                            role="alert"
                            className="flex items-center gap-2 text-xs"
                            style={{ color: primary }}
                          >
                            <AlertCircle size={12} aria-hidden="true" />
                            {editPost.error}
                          </p>
                        ) : null}
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="min-h-[44px]"
                            style={{ backgroundColor: primary, color: brand.backgroundColor }}
                            onClick={savePost}
                          >
                            Save changes
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="min-h-[44px]"
                            onClick={() => setEditPost(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="max-w-[62ch] text-base leading-relaxed">{renderText(p.text)}</p>
                    )}

                    {p.image ? (
                      <div
                        className="flex items-center gap-3 rounded-[12px] border p-3"
                        style={{ borderColor: line, backgroundColor: tint }}
                      >
                        <FileText size={16} aria-hidden="true" />
                        <div>
                          <p className="text-sm">{p.image.file}</p>
                          <p className="text-xs" style={{ ...num, color: muted }}>
                            {p.image.meta}
                          </p>
                        </div>
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        aria-pressed={p.liked}
                        onClick={() => toggleLike(p.id)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm transition-colors duration-150"
                        style={{
                          ...chip(p.liked),
                          transitionTimingFunction: "cubic-bezier(0.4,0,0.2,1)",
                        }}
                      >
                        <CheckCircle size={14} aria-hidden="true" />
                        {p.liked ? "Liked" : "Like"}
                        <span style={num}>{p.likes}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate("post-detail")}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm transition-colors duration-150"
                        style={{ borderColor: line, color: muted }}
                      >
                        <span style={num}>{p.replies}</span> replies
                        <ChevronRight size={14} aria-hidden="true" />
                      </button>
                      {mine ? (
                        <React.Fragment>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="min-h-[44px]"
                            onClick={() => {
                              setRemoving(null);
                              setEditPost({ id: p.id, text: p.text, error: "" });
                            }}
                          >
                            <Edit size={14} aria-hidden="true" /> Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="min-h-[44px]"
                            onClick={() => {
                              setEditPost(null);
                              setRemoving(p.id);
                            }}
                          >
                            <Trash size={14} aria-hidden="true" /> Delete
                          </Button>
                        </React.Fragment>
                      ) : null}
                    </div>

                    {removing === p.id ? (
                      <div
                        className="m343-in flex flex-wrap items-center justify-between gap-3 rounded-[12px] border p-4"
                        role="alertdialog"
                        aria-label="Confirm delete post"
                        style={{ borderColor: line, backgroundColor: tint }}
                      >
                        <p className="max-w-[48ch] text-sm">
                          Delete this post? It goes from your profile, every feed and search, along
                          with its likes and reposts.
                        </p>
                        <span className="flex gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            className="min-h-[44px]"
                            onClick={() => setRemoving(null)}
                          >
                            Keep post
                          </Button>
                          <Button
                            size="sm"
                            className="min-h-[44px]"
                            style={{ backgroundColor: primary, color: brand.backgroundColor }}
                            onClick={() => {
                              setPosts((s) => ({ ...s, me: s.me.filter((x) => x.id !== p.id) }));
                              setRemoving(null);
                            }}
                          >
                            Delete post
                          </Button>
                        </span>
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}
    </div>
  );
}
