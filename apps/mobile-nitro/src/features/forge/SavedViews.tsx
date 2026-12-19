import { useAtomValue } from "@effect/atom-react";
import {
  type SavedViewIdentity,
  savedViewNameError,
} from "@undrstrytools/client-runtime/saved-views";
import { msg } from "@undrstrytools/shared/en";
import { useState } from "react";

import { m as mNow, useMessages } from "../../i18n/messages.ts";
import { randomUUID } from "../../platform/native.ts";
import type { Preferences } from "../../state/preferences.logic.ts";
import { preferencesAtom, readPreferences, savePreferences } from "../../state/preferences.ts";
import { FilterMenuChip } from "../../ui/MenuChips.tsx";
import type { NavigationFilter } from "../../ui/NavigationBar.tsx";
import { alert, prompt } from "../../ui/uikit.ts";

type Identity = typeof SavedViewIdentity.Type;
function persistViews<View extends Identity>(
  transform: (views: ReadonlyArray<View>) => ReadonlyArray<View>,
) {
  const current = readPreferences().issueSavedViews as ReadonlyArray<View>;
  return savePreferences({ issueSavedViews: transform(current) } as Partial<Preferences>);
}

/** apps/mobile's SavedViewsMenu: apply, save, update, rename and delete a list's views. */
export function SavedViewsChip<Scope extends object>(props: {
  readonly scope: Scope;
  readonly matches: (view: Scope, scope: Scope) => boolean;
  readonly suggestedName: string;
  readonly onApply: (view: Scope & Identity) => void;
}) {
  type View = Scope & Identity;
  const m = useMessages();
  const views = useAtomValue(preferencesAtom).issueSavedViews as ReadonlyArray<View>;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedView =
    views.find((view) => view.id === selectedId) ??
    views.find((view) => props.matches(view, props.scope));
  const modified = selectedView !== undefined && !props.matches(selectedView, props.scope);
  // apps/mobile's text prompt; an invalid name explains itself in an alert.
  const editName = async (view?: View) => {
    const value = await prompt({
      title: view ? m(msg`Rename issue view`) : m(msg`Save issue view`),
      initialValue: view?.name ?? props.suggestedName,
      confirmText: m(msg("Save")),
    });
    if (value === undefined) return;
    const error = savedViewNameError(value, readPreferences().issueSavedViews, view?.id, mNow);
    if (error) {
      alert(mNow(msg("Could not save view")), error);
      return;
    }
    const id = view?.id ?? randomUUID();
    const name = value.trim();
    await persistViews<View>((current) =>
      view
        ? current.map((item) => (item.id === view.id ? { ...item, name } : item))
        : [...current, { ...props.scope, id, name }],
    );
    setSelectedId(id);
  };
  const items: NavigationFilter[] = [
    ...views.map((view) => ({
      id: `apply:${view.id}`,
      title: view.name,
      group: m(msg({ context: "saved filter views menu" })`Views`),
      on: selectedView?.id === view.id && !modified,
    })),
    { id: "save", title: m(msg("Save current view…")), group: "", on: false },
    ...(selectedView
      ? [
          ...(modified
            ? [{ id: "update", title: m(msg("Update saved view")), group: "", on: false }]
            : []),
          { id: "rename", title: m(msg("Rename view…")), group: "", on: false },
          { id: "delete", title: m(msg("Delete view")), group: "", on: false },
        ]
      : []),
  ];
  return (
    <FilterMenuChip
      label={
        selectedView
          ? `${selectedView.name}${modified ? " *" : ""}`
          : m(msg({ context: "saved filter views menu" })`Views`)
      }
      active={selectedView !== undefined}
      accessibilityTitle={m(msg`Saved issue views`)}
      items={items}
      onSelect={(id) => {
        const view = views.find((item) => `apply:${item.id}` === id);
        if (view) {
          setSelectedId(view.id);
          props.onApply(view);
        } else if (id === "save") void editName();
        else if (id === "rename" && selectedView) void editName(selectedView);
        else if (id === "update" && selectedView)
          void persistViews<View>((current) =>
            current.map((item) =>
              item.id === selectedView.id ? { ...item, ...props.scope } : item,
            ),
          );
        else if (id === "delete" && selectedView) {
          setSelectedId(null);
          void persistViews<View>((current) =>
            current.filter((item) => item.id !== selectedView.id),
          );
        }
      }}
    />
  );
}
