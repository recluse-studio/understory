#!/usr/bin/env node

// Android masks a 72dp safe area inside 108dp, so the spider is inset on a full-bleed void background.

import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import * as Console from "effect/Console";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Path from "effect/Path";
import * as Schema from "effect/Schema";
import sharp from "sharp";

const ADAPTIVE_CANVAS = 432;
const MARK_FRACTION = 0.6;
const VOID = { r: 9, g: 9, b: 11, alpha: 1 };
const OUTPUT_DIRECTORY = "apps/mobile/assets";

export class AndroidIconRenderError extends Schema.TaggedError<AndroidIconRenderError>()(
  "AndroidIconRenderError",
  { layer: Schema.String, cause: Schema.Defect() },
) {}

const renderMark = (layer: string, source: string, size: number) =>
  Effect.tryPromise({
    try: async () => {
      const markSize = Math.round(size * MARK_FRACTION);
      const mark = await sharp(source).resize(markSize, markSize).png().toBuffer();
      const offset = Math.round((size - markSize) / 2);
      return sharp({
        create: {
          width: size,
          height: size,
          channels: 4,
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        },
      })
        .composite([{ input: mark, left: offset, top: offset }])
        .png()
        .toBuffer();
    },
    catch: (cause) => new AndroidIconRenderError({ layer, cause }),
  });

const renderBackground = (size: number) =>
  Effect.tryPromise({
    try: () =>
      sharp({ create: { width: size, height: size, channels: 4, background: VOID } })
        .png()
        .toBuffer(),
    catch: (cause) => new AndroidIconRenderError({ layer: "background", cause }),
  });

const exportAndroidIcons = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const repositoryRoot = path.resolve(import.meta.dirname, "..");
  const brand = (file: string) => path.join(repositoryRoot, "assets", "understory", file);
  const background = yield* renderBackground(ADAPTIVE_CANVAS);
  const outputs = [
    [
      "android-icon-foreground.png",
      yield* renderMark("foreground", brand("understory-spider.png"), ADAPTIVE_CANVAS),
    ],
    [
      "android-icon-mark.png",
      yield* renderMark("monochrome", brand("understory-spider-white.png"), ADAPTIVE_CANVAS),
    ],
    ["android-icon-background-dev.png", background],
    ["android-icon-background-nightly.png", background],
  ] as const;
  for (const [name, contents] of outputs) {
    yield* fs.writeFile(path.join(repositoryRoot, OUTPUT_DIRECTORY, name), contents);
    yield* Console.log(`wrote ${OUTPUT_DIRECTORY}/${name}`);
  }
});

if (import.meta.main) {
  exportAndroidIcons.pipe(Effect.provide(NodeServices.layer), NodeRuntime.runMain);
}
