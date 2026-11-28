"use client";
/**
 * Links and videos on a page (F-162). A link shows its title, a short
 * address and a QR code the room can scan. A video shows a still frame (or a
 * play card) and plays when clicked: while presenting with an audience
 * window open it plays there, on the projector, and the presenter's screen
 * says so, so the sound never plays twice.
 */
import { useContext, useState } from "react";
import type { LinkBlock, VideoBlock } from "@/model/types";
import type { Theme } from "@/theme/types";
import { Qr } from "./Qr";
import { useLive, VideoControl } from "./LiveContext";
import { embedUrl, shortAddress, videoInfo } from "@/library/files";

export function LinkView({ block, theme }: { block: LinkBlock; theme: Theme }) {
  const qr = block.qr !== false && Boolean(block.url);
  return (
    <div className={`b-link${qr ? " with-qr" : ""}`}>
      <div className="b-link-text">
        <span className="b-link-title" style={{ fontFamily: theme.fonts.heading }}>{block.title || "Link"}</span>
        {block.url ? <a className="b-link-url" href={block.url} target="_blank" rel="noreferrer">{shortAddress(block.url)}</a> : <span className="b-link-url muted">Add the address</span>}
      </div>
      {qr && (
        <div className="b-link-qr">
          <Qr url={block.url} size={360} label={`QR code for ${shortAddress(block.url)}`} />
        </div>
      )}
    </div>
  );
}

export function VideoView({ block }: { block: VideoBlock; theme: Theme }) {
  const live = useLive();
  const control = useContext(VideoControl);
  const [local, setLocal] = useState(false);
  const info = videoInfo(block.url);
  const embed = embedUrl(block.url);
  const onScreen = live.playing === block.id;
  // Presenting: the presenter starts it; the audience window plays it (or this screen, when there is none).
  const playsHere = control || live.screen === "audience" ? onScreen && (live.screen === "audience" || !live.audienceOpen) : local;
  const elsewhere = onScreen && live.screen !== "audience" && live.audienceOpen;

  if (playsHere && embed) {
    return (
      <div className="b-video">
        <iframe src={embed} title={block.title || "Video"} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
        {control && <button className="b-video-stop" onClick={() => control.play(null)}>Stop</button>}
      </div>
    );
  }
  const start = () => {
    if (!block.url) return;
    if (!embed) return void window.open(block.url, "_blank", "noopener");
    if (control) control.play(block.id);
    else setLocal(true);
  };
  return (
    <button className="b-video card-like" onClick={start} aria-label={`Play video: ${block.title || "video"}`} style={info.still ? { backgroundImage: `url(${info.still})` } : undefined}>
      <span className="b-video-play" aria-hidden="true">▶</span>
      <span className="b-video-title">{block.title || (block.url ? "Video" : "Add the video's link")}</span>
      {elsewhere && <span className="b-video-note">Playing on the audience screen · <span role="link" onClick={(e) => { e.stopPropagation(); control?.play(null); }}>Stop</span></span>}
      {block.url && !embed && <span className="b-video-note">Opens in its own tab</span>}
    </button>
  );
}
