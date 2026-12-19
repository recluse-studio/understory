import { Platform } from "nitro-ui-core";
import { proseFontFamily } from "@undrstrytools/shared/understoryMobile";

export const readingFontFamily = proseFontFamily(Platform.OS);
export const monoFontFamily = Platform.OS === "ios" ? "ui-monospace" : "monospace";
