import React from "react";
import { Composition, continueRender, delayRender, staticFile } from "remotion";
import { Review, type VideoData } from "./Review";
import { Thumb, type ThumbProps } from "./Thumb";
import data from "./data.json";

const h = delayRender("font Phudu");
new FontFace("Phudu", `url(${staticFile("fonts/Phudu.ttf")})`, { weight: "100 900" })
  .load()
  .then((f) => {
    (document.fonts as unknown as { add: (x: FontFace) => void }).add(f);
    continueRender(h);
  })
  .catch((e) => {
    console.error(e);
    continueRender(h);
  });

type Entry = VideoData & { thumb?: ThumbProps };
const D = data as unknown as Record<string, Entry>;
// V1, V2... = video; W1, W2... = bản chạy chữ từng chữ; T1, T2... = thumbnail (1 khung)
export const RemotionRoot: React.FC = () => (
  <>
    {Object.entries(D).map(([id, d]) => (
      <React.Fragment key={id}>
        <Composition id={id} component={Review} defaultProps={{ data: d }} durationInFrames={Math.round(d.duration * 60)} fps={60} width={1080} height={1920} />
        <Composition id={id.replace("V", "W")} component={Review} defaultProps={{ data: d, wordByWord: true }} durationInFrames={Math.round(d.duration * 60)} fps={60} width={1080} height={1920} />
        {d.thumb ? (
          <Composition id={id.replace("V", "T")} component={Thumb} defaultProps={d.thumb} durationInFrames={1} fps={60} width={1080} height={1920} />
        ) : null}
      </React.Fragment>
    ))}
  </>
);
