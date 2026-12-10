import { assert, describe, it } from "@effect/vitest";

import {
  UNDRSTRY_CODE_DEVICE_TOOL_INSTRUCTIONS,
  UNDRSTRY_CODE_ORCHESTRATION_INSTRUCTIONS,
  undrstryAcpPromptWithInstructions,
  undrstryOrchestrationPrompt,
  undrstryOrchestrationSystemPrompt,
} from "./orchestrationInstructions.ts";

describe("Undrstry device instructions", () => {
  it("reach OpenCode and Cursor only when the session holds device access", () => {
    assert.include(
      undrstryOrchestrationSystemPrompt(true, true),
      UNDRSTRY_CODE_DEVICE_TOOL_INSTRUCTIONS,
    );
    assert.notInclude(undrstryOrchestrationSystemPrompt(true, false), "## Understory devices");
    assert.isUndefined(undrstryOrchestrationSystemPrompt(false, true));

    const firstRun = (hasDeviceTools: boolean) =>
      undrstryOrchestrationPrompt({
        prompt: "Check the login screen.",
        hasUndrstryMcp: true,
        hasDeviceTools,
        orchestrationDelivered: false,
        deviceInstructionsDelivered: false,
      });
    assert.include(firstRun(true), UNDRSTRY_CODE_DEVICE_TOOL_INSTRUCTIONS);
    assert.notInclude(firstRun(false), "## Understory devices");

    const laterRun = (deviceInstructionsDelivered: boolean) =>
      undrstryOrchestrationPrompt({
        prompt: "Check the login screen.",
        hasUndrstryMcp: true,
        hasDeviceTools: true,
        orchestrationDelivered: true,
        deviceInstructionsDelivered,
      });
    assert.include(laterRun(false), UNDRSTRY_CODE_DEVICE_TOOL_INSTRUCTIONS);
    assert.notInclude(laterRun(false), UNDRSTRY_CODE_ORCHESTRATION_INSTRUCTIONS.trim());
    assert.equal(laterRun(true), "Check the login screen.");

    // A provider's own guidance reaches a conversation that already had the rest.
    const providerRun = (providerInstructionsDelivered: boolean) =>
      undrstryOrchestrationPrompt({
        prompt: "Check the login screen.",
        hasUndrstryMcp: true,
        hasDeviceTools: false,
        orchestrationDelivered: true,
        deviceInstructionsDelivered: false,
        providerInstructions: "Mark awaited shells.",
        providerInstructionsDelivered,
      });
    assert.include(providerRun(false), "Mark awaited shells.");
    assert.notInclude(providerRun(false), UNDRSTRY_CODE_ORCHESTRATION_INSTRUCTIONS.trim());
    assert.equal(providerRun(true), "Check the login screen.");
  });

  it("reach ACP agents again when device access changes mid-thread", () => {
    const state = {
      interactionMode: "default",
      hasUndrstryMcp: true,
      hasDeviceTools: false,
    } as const;
    const withDevices = undrstryAcpPromptWithInstructions({
      prompt: "Check the login screen.",
      state: { ...state, hasDeviceTools: true },
      previousState: state,
    });
    assert.include(withDevices, UNDRSTRY_CODE_DEVICE_TOOL_INSTRUCTIONS);
    assert.equal(
      undrstryAcpPromptWithInstructions({ prompt: "Again.", state, previousState: state }),
      "Again.",
    );
    assert.notInclude(
      undrstryAcpPromptWithInstructions({ prompt: "Hi.", state }),
      "## Understory devices",
    );
    const withProxy = undrstryAcpPromptWithInstructions({
      prompt: "Render a chart.",
      state: { ...state, toolExposure: "deferred-proxy" },
    });
    assert.include(withProxy, "including `delegate_task`");
    assert.include(withProxy, "tool_call({ name, arguments })");
    assert.notInclude(undrstryAcpPromptWithInstructions({ prompt: "Hi.", state }), "tool_call(");
  });
});
