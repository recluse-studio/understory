import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useGT } from "@undrstrytools/client-runtime/en";

import { AppRouteModal } from "../components/AppRouteModal";
import { SettingsScopeProvider } from "../components/settings/SettingsScopeContext";
import { WoodlandSettingsBox } from "../components/settings/WoodlandSettingsBox";
import {
  retainSettingsScope,
  validateSettingsRouteSearch,
} from "../components/settings/settingsScopeNavigation";

function SettingsContentLayout() {
  const gt = useGT();
  const [restoreSignal, setRestoreSignal] = useState(0);

  return (
    <AppRouteModal label={gt`Settings`} compact>
      <WoodlandSettingsBox
        key={restoreSignal}
        onRestored={() => setRestoreSignal((value) => value + 1)}
      />
    </AppRouteModal>
  );
}

function SettingsRouteLayout() {
  const rawSearch = Route.useSearch();
  const navigate = Route.useNavigate();
  const router = useRouter();
  return (
    <SettingsScopeProvider
      search={rawSearch}
      onChange={(next) => {
        void navigate({
          to: router.state.location.pathname,
          search: () => ({
            project: next.project,
            machine: next.machine,
            checkout: next.checkout,
          }),
          hash: "",
          resetScroll: false,
        });
      }}
    >
      <SettingsContentLayout />
    </SettingsScopeProvider>
  );
}

export const Route = createFileRoute("/_chat/settings")({
  validateSearch: validateSettingsRouteSearch,
  search: { middlewares: [retainSettingsScope] },
  component: SettingsRouteLayout,
});
