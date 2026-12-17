// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import { Link, useParams } from "react-router-dom";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { extractHashtags, hashtagPath, splitHashtagSegments } from "@/lib/hashtags";

const { Avatar, Badge, Empty } = UI;
const { ArrowLeft } = Icons;

// Media343 - Hashtag (route: hashtag/:tag)
// Public posts containing a given hashtag, reverse-chronological (AC-028).

// Sample public posts across the service; newest first, same ordering contract as the
// home feed's explore tab. Only public posts belong here.
const POSTS = [
  {
    id: "p9",
    author: "Tomas Lindqvist",
    handle: "tlind",
    time: "18m",
    text: "Third attempt at the glaze and the kiln finally agreed with me. Matte oatmeal on stoneware, fired to 1240. #ceramics #kilnlife",
  },
  {
    id: "p8",
    author: "Naomi Okafor",
    handle: "naomiok",
    time: "52m",
    text: "Shipped the offline cache today. The reading app now survives the whole Jubilee line without a single blank screen. #shipit",
  },
  {
    id: "p7",
    author: "Priya Raghunathan",
    handle: "priyar",
    time: "2h",
    text: "Six hours on the Kyoto to Kanazawa line, mostly rice fields and tunnels. Best 4,600 yen I have spent this year. #slowtravel",
  },
  {
    id: "p6",
    author: "Mei-Lin Choo",
    handle: "meilin",
    time: "4h",
    text: "Sourdough log, week 11. Hydration 78 percent, twenty hour cold proof. The crumb is finally open. #bread",
  },
  {
    id: "p5",
    author: "Dan Whitlock",
    handle: "danw",
    time: "7h",
    text: "Cold swim at Brighton beach, 6.4 degrees. Lasted nine minutes, which is eight more than last week. #seaswimming",
  },
  {
    id: "p4",
    author: "Jonas Brandt",
    handle: "jbrandt",
    time: "9h",
    text: "Rebuilt the rear wheel on the commuter. 32 spokes, three cross, no wobble left in it. #bikes",
  },
  {
    id: "p3",
    author: "Sofia Marchetti",
    handle: "sofiam",
    time: "11h",
    text: "Bologna market at 7am beats any brunch menu I have ever read. Two euro of tortellini and a coffee standing up. #food",
  },
  {
    id: "p2",
    author: "Kwame Asante",
    handle: "kasante",
    time: "Yesterday 21:40",
    text: "Finished the double bass part for the December session. Three takes, kept the first one. #music",
  },
  {
    id: "p1",
    author: "Hiroko Tanabe",
    handle: "htanabe",
    time: "2 days ago",
    text: "Second kiln of the month, same oatmeal glaze, different clay body. #ceramics",
  },
];

export default function Screen() {
  const navigate = useNavigate();
  const { tag: rawTag } = useParams();
  const tag = decodeURIComponent(rawTag || "").toLowerCase();

  const t = {
    fg: brand.accentColor,
    muted: brand.neutralColor,
    primary: brand.primaryColor,
    bg: brand.backgroundColor,
    hair: "rgba(55,65,81,0.16)",
  };

  // Posts already list newest first (AC-028): filtering keeps that order.
  const posts = POSTS.filter((p) => extractHashtags(p.text).includes(tag));

  const renderText = (text) =>
    splitHashtagSegments(text).map((seg, i) =>
      seg.hashtag ? (
        <Link
          key={i}
          to={hashtagPath(seg.hashtag)}
          className="font-semibold underline underline-offset-4"
          style={{ color: t.fg }}
        >
          {seg.text}
        </Link>
      ) : (
        <React.Fragment key={i}>{seg.text}</React.Fragment>
      ),
    );

  return (
    <div
      className="mx-auto w-full max-w-[800px] px-4 py-5 sm:px-5"
      style={{ fontFamily: brand.fontBody, color: t.fg, backgroundColor: t.bg }}
    >
      <button
        type="button"
        onClick={() => navigate("home")}
        className="inline-flex items-center gap-2 text-sm"
        style={{ color: t.muted }}
      >
        <ArrowLeft size={14} aria-hidden="true" /> Back to feed
      </button>

      <h1
        className="mt-3 text-[30px] font-semibold leading-tight"
        style={{ fontFamily: brand.fontHeading }}
      >
        #{tag}
      </h1>
      <p className="mt-1 text-sm" style={{ color: t.muted }}>
        Public posts using this hashtag, newest first.
      </p>

      {posts.length ? (
        <ul className="mt-4 divide-y" style={{ borderColor: t.hair }}>
          {posts.map((p) => (
            <li key={p.id} className="flex gap-3 py-5">
              <Avatar name={p.author} className="h-10 w-10 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-sm font-semibold" style={{ color: t.fg }}>
                    {p.author}
                  </span>
                  <span className="text-xs" style={{ color: t.muted }}>
                    @{p.handle}
                  </span>
                  <span className="text-xs" style={{ color: t.muted }}>
                    {p.time}
                  </span>
                </p>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: t.primary }}>
                  {renderText(p.text)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6">
          <Empty
            title={"Nothing tagged #" + tag + " yet"}
            description="Be the first to use it. Add the hashtag to a post and it will show up here."
          />
        </div>
      )}
    </div>
  );
}
