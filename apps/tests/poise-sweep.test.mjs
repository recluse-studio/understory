import * as NodeAssert from "node:assert/strict";
import * as NodeChildProcess from "node:child_process";
import * as NodePath from "node:path";
import * as NodeTest from "node:test";
import {
  validateSettingsBudget,
  validateMenuBudget,
  validateConfirmation,
  validateEmptyState,
} from "../../poise-ui/src/index.js";

const APPS_DIR = NodePath.resolve(import.meta.dirname, "..");

NodeTest.test("Poise settings budget stays within limits for Appearance", () => {
  const res = validateSettingsBudget({
    sections: [
      {
        title: "Appearance",
        controls: [
          { label: "Theme", hint: "Choose Light or Dark." },
          { label: "Density", hint: "Switch between Comfortable and Compact spacing." },
          {
            label: "Environment labels and composer context",
            hint: "Show or hide extra workspace context.",
          },
        ],
      },
    ],
    hasResetToDefaults: true,
  });
  NodeAssert.deepEqual(res.problems, []);
});

NodeTest.test("Poise secondary menus stay flat and capped", () => {
  const res = validateMenuBudget({
    items: [
      { title: "Rename thread" },
      { title: "Pin thread" },
      { title: "Archive thread" },
      { title: "Delete thread" },
    ],
    hasNestedSubmenus: false,
  });
  NodeAssert.deepEqual(res.problems, []);
});

NodeTest.test("Poise confirmations and empty states follow calm copy rules", () => {
  const confirm = validateConfirmation({
    title: "Delete scheduled task?",
    consequence: "Removes this scheduled task from the environment.",
    recovery: "This cannot be undone.",
    confirmTitle: "Delete task",
  });
  NodeAssert.deepEqual(confirm.problems, []);

  const empty = validateEmptyState({
    title: "Start a new thread",
    message: "Pick a project and describe what you want to build or fix.",
    actionTitle: "New thread",
  });
  NodeAssert.deepEqual(empty.problems, []);
});

NodeTest.test("poise audit --check passes when POISE_CLI is configured", () => {
  const poiseBin = process.env.POISE_CLI;
  if (!poiseBin) return;
  NodeChildProcess.execFileSync(poiseBin, ["audit", APPS_DIR, "--profile", "app", "--check"], {
    stdio: "inherit",
  });
});
