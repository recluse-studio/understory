import * as Exit from "effect/Exit";
import * as Schema from "effect/Schema";

import { UndrstryProjectFile, UNDRSTRY_PROJECT_FILE_SCHEMA_URL } from "@undrstrytools/contracts";

import { fromLenientJson } from "./schemaJson.ts";

export const UndrstryProjectFileFromJson = fromLenientJson(UndrstryProjectFile);

const decodeUndrstryProjectFile = Schema.decodeExit(UndrstryProjectFileFromJson);

export function parseUndrstryProjectFile(contents: string): UndrstryProjectFile | null {
  const decoded = decodeUndrstryProjectFile(contents);
  return Exit.isSuccess(decoded) ? decoded.value : null;
}

export function buildUndrstryProjectFileJsonSchema(): Record<string, unknown> {
  const document = Schema.toJsonSchemaDocument(UndrstryProjectFile, { onExcessProperty: "error" });
  const jsonSchema: Record<string, unknown> = {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    $id: UNDRSTRY_PROJECT_FILE_SCHEMA_URL,
    ...document.schema,
  };
  if (document.definitions && Object.keys(document.definitions).length > 0) {
    jsonSchema.$defs = document.definitions;
  }
  return jsonSchema;
}
