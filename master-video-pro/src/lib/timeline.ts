export type Clip = {
  readonly chapter: string;
  readonly src: number;
  readonly frames: number;
  readonly from: number;
};
export type Word = { readonly text: string; readonly from: number };
export type Page = {
  readonly words: Word[];
  readonly from: number;
  readonly to: number;
};

/**
 * Maps moments of the original recording (seconds) onto the edited timeline.
 * `script` holds one caption page per line: "<source second> word ...", where
 * "_" stands for a space inside a word group.
 */
export const makeTimeline = (edl: Clip[], script: string, fps: number) => {
  const talkFrames = Math.max(...edl.map((c) => c.from + c.frames));
  const at = (src: number) => {
    const clip = edl.find((c) => src >= c.src && src < c.src + c.frames / fps);
    if (!clip) throw new Error(`Source time ${src} was cut out of the edit`);
    return clip.from + Math.round((src - clip.src) * fps);
  };
  const chapter = (name: string) => {
    const clips = edl.filter((c) => c.chapter === name);
    const last = clips[clips.length - 1];
    return { from: clips[0].from, to: last.from + last.frames };
  };
  const lines = script
    .trim()
    .split("\n")
    .map((line) =>
      [...line.matchAll(/(\d+\.\d+) (\S+)/g)].map((m) => ({
        text: m[2].replaceAll("_", " "),
        from: at(Number(m[1])),
      })),
    )
    .sort((a, b) => a[0].from - b[0].from);
  const pages: Page[] = lines.map((words, i) => {
    const next = lines[i + 1] ? lines[i + 1][0].from - 1 : talkFrames;
    return {
      words,
      from: words[0].from - 1,
      to: Math.min(next, words[words.length - 1].from + 30),
    };
  });
  return { at, chapter, pages, talkFrames };
};
