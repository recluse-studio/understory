import type { PreviewPassword, PreviewUnlock } from "./previewUnlock";
import type { OfficePreviewKind } from "@undrstrytools/shared/filePreview";
import type { PreviewFailure } from "./previewFailure";

export const OFFICE_PREVIEW_MAX_BYTES = 50 * 1024 * 1024;

export function officePreviewDownloadLimit(kind: OfficePreviewKind): number {
  return kind === "rtf" ? 8 * 1024 * 1024 : OFFICE_PREVIEW_MAX_BYTES;
}

export interface OfficeFileSource {
  readonly src: string;
  readonly name: string;
  readonly sizeBytes?: number;
  readonly allowLargeFile: boolean;
  readonly onLoadAnyway: () => void;
}
export const OFFICE_PREVIEW_MAX_ROWS = 250_000;
export const OFFICE_PREVIEW_MAX_COLUMNS = 1024;

/** Workbook settings used by the preview worker. */
export type WorkbookView = {
  /** The default cell style's widest digit, in CSS pixels. */
  readonly digitWidth: number;
  /** The theme's heading and body fonts, which chart text names as `+mj-lt` and `+mn-lt`. */
  readonly themeFonts: { readonly major: string; readonly minor: string };
};

export type OfficeWorkerRequest =
  | PreviewUnlock
  | { readonly type: "open"; readonly kind: OfficePreviewKind; readonly bytes: ArrayBuffer }
  | { readonly type: "sheet-page"; readonly sheet: number; readonly index: number }
  | { readonly type: "sheet-copy"; readonly sheet: number };

export type OfficeWorkerResult =
  | PreviewPassword
  | {
      readonly type: "document";
      readonly navigation: "page" | "slide";
      readonly pages: { title: string | undefined; html: string }[];
    }
  | ({ readonly type: "error" } & PreviewFailure)
  | {
      readonly type: "docx" | "xlsx" | "pptx";
      readonly bytes: ArrayBuffer;
      readonly truncated: boolean;
      /** For a workbook; undefined for other files. */
      readonly view: WorkbookView | undefined;
    }
  | {
      readonly type: "ods";
      readonly sheets: {
        name: string | undefined;
        rows: string[][];
        truncated: boolean;
        rowCount: number;
        columns: number;
        /** Zero-based sheet positions of the rows and columns shown, when some are hidden. */
        rowIndexes: number[] | undefined;
        columnIndexes: number[] | undefined;
      }[];
    }
  | {
      readonly type: "sheet-page";
      readonly sheet: number;
      readonly index: number;
      readonly rows: string[][];
    }
  | { readonly type: "sheet-copy"; readonly sheet: number; readonly text: string };
