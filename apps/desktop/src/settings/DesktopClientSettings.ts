import * as NodeUtil from "node:util";
import { ClientSettingsSchema, type ClientSettings } from "@undrstrytools/contracts";
import { fromLenientJson } from "@undrstrytools/shared/schemaJson";
import { resolveSymlinkTarget } from "@undrstrytools/shared/symlink";
import { retiredClientFontKeys } from "@undrstrytools/shared/typography";
import * as Context from "effect/Context";
import * as SecureRandom from "effect/crypto/SecureRandom";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Path from "effect/Path";
import * as Schema from "effect/Schema";
import * as Semaphore from "effect/Semaphore";
import * as Struct from "effect/Struct";
import { applyEdits, modify } from "jsonc-parser";

import * as DesktopEnvironment from "../app/DesktopEnvironment.ts";

const decodeClientSettingsDocument = Schema.decodeEffect(
  fromLenientJson(Schema.Record(Schema.String, Schema.Unknown)),
);
const decodeClientSettingsValue = Schema.decodeUnknownEffect(ClientSettingsSchema);
const encodeClientSettingsValue = Schema.encodeEffect(ClientSettingsSchema);
const decodeClientSettingsJson = Effect.fnUntraced(function* (raw: string) {
  const document = yield* decodeClientSettingsDocument(raw);
  // Select the shape before validation so invalid legacy settings cannot become defaults.
  const wrapped = Object.hasOwn(document, "settings");
  const stored = wrapped ? document.settings : document;
  const settings = yield* decodeClientSettingsValue(stored);
  return { raw, wrapped, settings, retired: retiredClientFontKeys(stored) };
});
type SettingsDocument = Effect.Success<ReturnType<typeof decodeClientSettingsJson>>;

function updateDocument(
  current: SettingsDocument | null,
  next: ClientSettings,
  encoded: typeof ClientSettingsSchema.Encoded,
): string {
  if (!current) return JSON.stringify(encoded) + "\n";

  // A normal save can follow migration during startup. Patch the original document
  // so both writes preserve comments, legacy wrappers and fields from newer clients.
  let raw = current.raw;
  const replace = (key: string, value: unknown) => {
    const path = current.wrapped ? ["settings", key] : [key];
    raw = applyEdits(raw, modify(raw, path, value, {}));
  };
  for (const key of current.retired) replace(key, undefined);
  for (const key of Struct.keys(ClientSettingsSchema.fields)) {
    if (!NodeUtil.isDeepStrictEqual(current.settings[key], next[key])) replace(key, encoded[key]);
  }
  return raw;
}

export class DesktopClientSettingsReadError extends Schema.TaggedError<DesktopClientSettingsReadError>()(
  "DesktopClientSettingsReadError",
  {
    operation: Schema.Literals(["read-file", "decode-document"]),
    path: Schema.String,
    cause: Schema.Defect(),
  },
) {
  override get message(): string {
    return `Desktop client settings read failed during ${this.operation} at ${this.path}.`;
  }
}

const DesktopClientSettingsWriteOperation = Schema.Literals([
  "create-temporary-file-name",
  "resolve-symlink",
  "encode-document",
  "create-directory",
  "write-temporary-file",
  "replace-settings-file",
]);

export class DesktopClientSettingsWriteError extends Schema.TaggedError<DesktopClientSettingsWriteError>()(
  "DesktopClientSettingsWriteError",
  {
    operation: DesktopClientSettingsWriteOperation,
    path: Schema.String,
    cause: Schema.Defect(),
  },
) {
  override get message(): string {
    return `Desktop client settings write failed during ${this.operation} at ${this.path}.`;
  }
}

export class DesktopClientSettings extends Context.Service<
  DesktopClientSettings,
  {
    readonly get: Effect.Effect<Option.Option<ClientSettings>, DesktopClientSettingsReadError>;
    readonly set: (
      settings: ClientSettings,
    ) => Effect.Effect<void, DesktopClientSettingsWriteError>;
  }
>()("@undrstrytools/desktop/settings/DesktopClientSettings") {}

const readClientSettings = (
  fileSystem: FileSystem.FileSystem,
  settingsPath: string,
): Effect.Effect<Option.Option<SettingsDocument>, DesktopClientSettingsReadError> =>
  fileSystem.readFileString(settingsPath).pipe(
    Effect.asSome,
    Effect.catchTags({
      PlatformError: (cause) =>
        cause.reason._tag === "NotFound"
          ? Effect.succeed(Option.none<string>())
          : Effect.logWarning("Could not read desktop client settings.", cause).pipe(
              Effect.annotateLogs({ settingsPath }),
              Effect.andThen(
                Effect.fail(
                  new DesktopClientSettingsReadError({
                    operation: "read-file",
                    path: settingsPath,
                    cause,
                  }),
                ),
              ),
            ),
    }),
    Effect.flatMap(
      Option.match({
        onNone: () => Effect.succeed(Option.none<SettingsDocument>()),
        onSome: (raw) =>
          decodeClientSettingsJson(raw).pipe(
            Effect.asSome,
            Effect.catchTags({
              SchemaError: (cause) =>
                Effect.logWarning("Could not decode desktop client settings.", cause).pipe(
                  Effect.annotateLogs({ settingsPath }),
                  Effect.andThen(
                    Effect.fail(
                      new DesktopClientSettingsReadError({
                        operation: "decode-document",
                        path: settingsPath,
                        cause,
                      }),
                    ),
                  ),
                ),
            }),
          ),
      }),
    ),
  );

const writeClientSettings = Effect.fnUntraced(function* (input: {
  readonly fileSystem: FileSystem.FileSystem;
  readonly path: Path.Path;
  readonly settingsPath: string;
  readonly contents: string;
  readonly suffix: string;
}): Effect.fn.Return<void, DesktopClientSettingsWriteError> {
  const targetPath = yield* resolveSymlinkTarget(input.settingsPath).pipe(
    Effect.provideService(FileSystem.FileSystem, input.fileSystem),
    Effect.provideService(Path.Path, input.path),
    Effect.mapError(
      (cause) =>
        new DesktopClientSettingsWriteError({
          operation: "resolve-symlink",
          path: input.settingsPath,
          cause,
        }),
    ),
  );
  const directory = input.path.dirname(targetPath);
  const tempPath = `${targetPath}.${process.pid}.${input.suffix}.tmp`;
  yield* input.fileSystem.makeDirectory(directory, { recursive: true }).pipe(
    Effect.mapError(
      (cause) =>
        new DesktopClientSettingsWriteError({
          operation: "create-directory",
          path: directory,
          cause,
        }),
    ),
  );
  yield* Effect.gen(function* () {
    yield* input.fileSystem.writeFileString(tempPath, input.contents).pipe(
      Effect.mapError(
        (cause) =>
          new DesktopClientSettingsWriteError({
            operation: "write-temporary-file",
            path: tempPath,
            cause,
          }),
      ),
    );
    yield* input.fileSystem.rename(tempPath, targetPath).pipe(
      Effect.mapError(
        (cause) =>
          new DesktopClientSettingsWriteError({
            operation: "replace-settings-file",
            path: input.settingsPath,
            cause,
          }),
      ),
    );
  }).pipe(Effect.ensuring(input.fileSystem.remove(tempPath, { force: true }).pipe(Effect.ignore)));
});

export const make = Effect.gen(function* () {
  const environment = yield* DesktopEnvironment.DesktopEnvironment;
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const random = yield* SecureRandom.SecureRandom;

  const { clientSettingsPath: settingsPath } = environment;
  const lock = yield* Semaphore.make(1);
  let current: SettingsDocument | null = null;
  const encodeError = (cause: unknown) =>
    new DesktopClientSettingsWriteError({
      operation: "encode-document",
      path: settingsPath,
      cause,
    });
  const save = Effect.fnUntraced(function* (settings: ClientSettings) {
    const encoded = yield* encodeClientSettingsValue(settings).pipe(Effect.mapError(encodeError));
    const contents = yield* Effect.try({
      try: () => updateDocument(current, settings, encoded),
      catch: encodeError,
    });
    if (contents === current?.raw) return;
    const document = yield* decodeClientSettingsJson(contents).pipe(Effect.mapError(encodeError));
    const uuid = yield* random.uuidV4();
    yield* writeClientSettings({
      fileSystem,
      path,
      settingsPath,
      contents,
      suffix: uuid.replace(/-/g, ""),
    });
    current = document;
  });

  return DesktopClientSettings.of({
    get: readClientSettings(fileSystem, settingsPath).pipe(
      Effect.tap((document) => {
        current = Option.getOrNull(document);
        if (!current?.retired.length) return Effect.void;
        return save(current.settings).pipe(
          Effect.catch((cause) =>
            Effect.logWarning("Could not clear old font preferences.", cause),
          ),
        );
      }),
      Effect.map(Option.map((document) => document.settings)),
      lock.withPermits(1),
      Effect.withSpan("desktop.clientSettings.get"),
    ),
    set: Effect.fn("desktop.clientSettings.set")(function (settings) {
      return lock.withPermits(1)(save(settings));
    }),
  });
});

export const layer = Layer.effect(DesktopClientSettings, make);
