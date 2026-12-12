import { useAtomValue } from "@effect/atom-react";
import type { EnvironmentId } from "@undrstrytools/contracts";
import { Atom } from "effect/reactivity";
import { useGT } from "@undrstrytools/client-runtime/en";

import { Dialog, DialogPopup } from "~/components/ui/dialog";
import { appAtomRegistry } from "~/rpc/atomRegistry";
import { useAccessEnvironment } from "~/components/settings/useAccessEnvironment";

const requestAtom = Atom.make<{ readonly environmentId: EnvironmentId | null } | null>(null).pipe(
  Atom.keepAlive,
  Atom.withLabel("mcp:use-in-another-app"),
);

/** Opens the dialog for `environmentId`, or for the one Sharing & access picks when null. */
export function openUseInAnotherApp(environmentId: EnvironmentId | null): void {
  appAtomRegistry.set(requestAtom, { environmentId });
}

const close = () => appAtomRegistry.set(requestAtom, null);

/** Hosted once at the root, so Cmd-K and Settings can open it from anywhere. */
export function UseInAnotherAppDialogHost() {
  const request = useAtomValue(requestAtom);
  return request === null ? null : <UseInAnotherAppDialog requested={request.environmentId} />;
}

function UseInAnotherAppDialog({ requested }: { readonly requested: EnvironmentId | null }) {
  const { environment, label } = useAccessEnvironment(requested);
  const gt = useGT();
  const title = `${gt`Use Understory in another app (MCP)`} · ${label ?? "Understory"}`;
  return (
    <Dialog open onOpenChange={(open) => (open ? undefined : close())}>
      <DialogPopup>
        <h2 className="text-base font-medium">{title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {environment === null
            ? gt`Connect to an environment first.`
            : gt`Undrstry Connect is not available in this build.`}
        </p>
      </DialogPopup>
    </Dialog>
  );
}
