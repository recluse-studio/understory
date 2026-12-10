// @effect-diagnostics nodeBuiltinImport:off globalTimers:off globalDate:off - This host-side fixture creates an isolated local Undrstry environment.
import * as NodeChildProcess from "node:child_process";
import * as NodeFSP from "node:fs/promises";
import * as NodePath from "node:path";
import * as NodeSqlite from "node:sqlite";
import * as NodeUtil from "node:util";

const execFile = NodeUtil.promisify(NodeChildProcess.execFile);

const SHOWCASE_PROJECT_ID = "undrstrycode";
const SHOWCASE_THREAD_ID = "remote-command-center";

export const SHOWCASE_SCENES = [
  "threads",
  "thread",
  "terminal",
  "review",
  "environments",
  "agent-activity",
] as const;
export type ShowcaseScene = (typeof SHOWCASE_SCENES)[number];

const MODEL_SELECTION = JSON.stringify({ instanceId: "codex", model: "gpt-5.4" });
const PROJECT_SCRIPTS = JSON.stringify([
  {
    id: "dev",
    name: "Dev",
    command: "pnpm dev",
    icon: "play",
    runOnWorktreeCreate: false,
  },
  {
    id: "test",
    name: "Tests",
    command: "pnpm test",
    icon: "test",
    runOnWorktreeCreate: false,
  },
]);

const SHOWCASE_TERMINAL_PROMPT =
  "\u001b[1;32m→\u001b[0m \u001b[1;36mundrstrycode\u001b[0m \u001b[1;34mgit:(\u001b[1;31mfeat/remote-command-center\u001b[1;34m)\u001b[0m \u001b[1;33m✗\u001b[0m ";

const SHOWCASE_TERMINAL_BUFFER = [
  `${SHOWCASE_TERMINAL_PROMPT}vpr dev`,
  "",
  "  \u001b[1;32mVITE\u001b[0m \u001b[32mv7.1.1\u001b[0m  \u001b[2mready in\u001b[0m \u001b[1m1.24s\u001b[0m",
  "",
  "  \u001b[32m→\u001b[0m  \u001b[2mLocal:\u001b[0m    \u001b[4;36mhttp://127.0.0.1:5173/\u001b[0m",
  "  \u001b[32m→\u001b[0m  \u001b[2mNetwork:\u001b[0m  \u001b[4;36mhttp://192.168.1.24:5173/\u001b[0m",
  "  \u001b[32m→\u001b[0m  \u001b[2mProject:\u001b[0m  \u001b[1mundrstrycode\u001b[0m \u001b[2m(~/Code/undrstrycode)\u001b[0m",
  "",
  "  \u001b[32m✓ 612 passed\u001b[0m   \u001b[33m△ 2 warnings\u001b[0m   \u001b[31m✗ 0 failed\u001b[0m",
  "",
  "  \u001b[42;30m READY \u001b[0m \u001b[2mwatching for changes, press\u001b[0m \u001b[1mq\u001b[0m \u001b[2mto quit\u001b[0m",
  "",
  SHOWCASE_TERMINAL_PROMPT,
].join("\r\n");

const BASE_ENVIRONMENT_PRESENCE = `export function environmentLabel(count: number): string {
  return \`${"${count}"} environments\`;
}
`;

const UPDATED_ENVIRONMENT_PRESENCE = `const PULSE = ["✦", "✧", "·", "✧"] as const;

export function environmentLabel(connected: number, total: number, frame: number): string {
  const pulse = PULSE[frame % PULSE.length];
  return \`${"${pulse} ${connected}/${total}"} ready\`;
}
`;

const REMOTE_HANDOFF_CARD = `import { View, Text } from "react-native";

export function RemoteHandoffCard(props: { machine: string; latencyMs: number }) {
  return (
    <View className="rounded-2xl bg-surface-2 p-4">
      <Text className="font-semibold">Ready on {props.machine}</Text>
      <Text className="text-success">Handoff in {props.latencyMs}ms</Text>
    </View>
  );
}
`;

const PROJECT_FAVICONS = {
  undrstrycode: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <rect width="128" height="128" rx="10" fill="#09090B"/>
  <defs><mask id="m"><image href="data:image/png;base64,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" x="10" y="10" width="108" height="108"/></mask></defs>
  <rect width="128" height="128" fill="#B8793E" mask="url(#m)"/>
</svg>`,
  react: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="15" fill="#20232a"/>
  <g fill="none" stroke="#61dafb" stroke-width="2.8"><ellipse cx="32" cy="32" rx="25" ry="9"/><ellipse cx="32" cy="32" rx="25" ry="9" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="25" ry="9" transform="rotate(120 32 32)"/></g>
  <circle cx="32" cy="32" r="4.8" fill="#61dafb"/>
</svg>`,
  linux: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="15" fill="#f7c948"/>
  <ellipse cx="32" cy="35" rx="17" ry="22" fill="#202124"/>
  <ellipse cx="32" cy="40" rx="12" ry="14" fill="#f5f5f2"/>
  <circle cx="27" cy="24" r="5" fill="white"/><circle cx="37" cy="24" r="5" fill="white"/>
  <circle cx="28" cy="25" r="2"/><circle cx="36" cy="25" r="2"/>
  <path d="M27 31l5-4 5 4-5 4z" fill="#f28c28"/><path d="M16 55h14l-7-5zM34 55h14l-7-5z" fill="#f28c28"/>
</svg>`,
} as const;

export const SHOWCASE_PROJECTS = [
  {
    id: "undrstrycode",
    title: "Understory",
    directory: "undrstrycode",
    repositoryUrl: "https://github.com/pingdotgg/undrstrycode.git",
    favicon: PROJECT_FAVICONS.undrstrycode,
  },
  {
    id: "react",
    title: "React",
    directory: "react",
    repositoryUrl: "https://github.com/facebook/react.git",
    favicon: PROJECT_FAVICONS.react,
  },
  {
    id: "linux",
    title: "Linux",
    directory: "linux",
    repositoryUrl: "https://github.com/torvalds/linux.git",
    favicon: PROJECT_FAVICONS.linux,
  },
] as const;

export const SHOWCASE_ENVIRONMENTS = [
  {
    id: "moonbase-terminal",
    label: "Moonbase Terminal",
    projectIds: ["undrstrycode"],
  },
  {
    id: "suspense-station",
    label: "Suspense Station",
    projectIds: ["react"],
  },
  {
    id: "kernel-cabin",
    label: "Kernel Cabin",
    projectIds: ["linux"],
  },
] as const;

export const SHOWCASE_THREADS = [
  {
    id: SHOWCASE_THREAD_ID,
    projectId: "undrstrycode",
    title: "Make remote coding feel local ✦",
    branch: "feat/remote-command-center",
    minutesAgo: 3,
    request:
      "Give Understory a remote-first command center. Make three machines feel one tap away, keep agent work in sync, and make every handoff feel instant.",
    response:
      "Understory now treats every machine like it is right here in the room. ✦\n\n- Moonbase, Suspense Station, and Kernel Cabin stay live together\n- Terminal state follows you without losing a single line\n- Agent work remains perfectly in sync across devices\n- Handoffs land before your train of thought can wander\n\nI also ran the changed workspace: **612 tests passed**.",
  },
  {
    id: "pocket-command-center",
    projectId: "undrstrycode",
    title: "Put the command center in your pocket",
    branch: "feat/pocket-command-center",
    minutesAgo: 21,
    state: "approval" as const,
    request: "Make switching between desktop, phone, and tablet feel like one continuous session.",
    response:
      "The handoff flow preserves the selected thread, terminal buffer, and working diff. The final motion treatment is ready for approval.",
  },
  {
    id: "buttery-suspense",
    projectId: "react",
    title: "Make Suspense transitions buttery",
    branch: "perf/buttery-suspense",
    minutesAgo: 12,
    state: "working" as const,
    request:
      "Trace the last few dropped frames in nested Suspense transitions and make them disappear.",
    response: null,
  },
  {
    id: "hydration-haikus",
    projectId: "react",
    title: "Turn hydration warnings into haikus",
    branch: "dev/hydration-haikus",
    minutesAgo: 44,
    request:
      "Keep hydration errors precise, but make the development copy unexpectedly delightful.",
    response:
      "The diagnostics still lead with the exact mismatch and component stack. A tiny optional haiku now closes the expanded explanation.",
    snoozeMinutes: 90,
  },
  {
    id: "beautiful-boot",
    projectId: "linux",
    title: "Make boot logs oddly beautiful",
    branch: "feat/beautiful-boot",
    minutesAgo: 34,
    state: "plan" as const,
    request:
      "Design a clearer boot timeline that remains useful over serial and never hides kernel detail.",
    response:
      "The plan groups milestones without changing the underlying log stream, preserves plain-text output, and adds zero work to the hot path.",
  },
  {
    id: "patient-penguins",
    projectId: "linux",
    title: "Teach penguins to wait patiently",
    branch: "feat/patient-penguins",
    minutesAgo: 52,
    request: "Make delayed work easier to follow without adding noise to the scheduler trace.",
    response:
      "Delayed work now carries a concise reason through the trace, so the wait is legible without changing scheduling behavior.",
    snoozeMinutes: 8 * 60,
  },
  {
    id: "handoff-haptics",
    projectId: "undrstrycode",
    title: "Tune the handoff haptics",
    branch: "feat/handoff-haptics",
    minutesAgo: 5 * 60,
    settled: true,
    request: "Give the desktop-to-phone handoff a haptic that lands with the animation.",
    response:
      "The handoff now taps once as the thread lands and stays silent on failure, so the phone never celebrates a handoff that did not happen.",
  },
  {
    id: "streaming-shell",
    projectId: "react",
    title: "Stream the shell before the data",
    branch: "feat/streaming-shell",
    minutesAgo: 28 * 60,
    settled: true,
    request: "Get the app shell painted before any data request resolves.",
    response:
      "The shell now flushes on first byte and the data boundaries hydrate underneath it, so the first paint no longer waits on the slowest query.",
  },
  {
    id: "quieter-oom",
    projectId: "linux",
    title: "Make the OOM killer explain itself",
    branch: "feat/quieter-oom",
    minutesAgo: 2 * 24 * 60,
    settled: true,
    request: "Make out-of-memory kills legible without adding a single allocation to the hot path.",
    response:
      "Kills now report the winning heuristic and the runner-up alongside the usual dump, assembled entirely from data the path already had.",
  },
] as const;

function minutesBefore(now: number, minutes: number): string {
  return new Date(now - minutes * 60_000).toISOString();
}

async function runGit(workspaceRoot: string, args: ReadonlyArray<string>): Promise<void> {
  await execFile("git", [...args], {
    cwd: workspaceRoot,
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: "Alex Rivera",
      GIT_AUTHOR_EMAIL: "alex@lumen.test",
      GIT_COMMITTER_NAME: "Alex Rivera",
      GIT_COMMITTER_EMAIL: "alex@lumen.test",
    },
  });
}

async function initializeRepository(input: {
  readonly workspaceRoot: string;
  readonly repositoryUrl: string;
  readonly commitMessage: string;
}): Promise<void> {
  await runGit(input.workspaceRoot, ["init", "-b", "main"]);
  await runGit(input.workspaceRoot, ["remote", "add", "origin", input.repositoryUrl]);
  await runGit(input.workspaceRoot, ["add", "."]);
  await runGit(input.workspaceRoot, ["commit", "-m", input.commitMessage]);
}

async function seedUndrstryCodeWorkspace(workspaceRoot: string): Promise<void> {
  await NodeFSP.mkdir(NodePath.join(workspaceRoot, "apps/mobile/src/features/home"), {
    recursive: true,
  });
  await NodeFSP.writeFile(
    NodePath.join(workspaceRoot, "package.json"),
    `${JSON.stringify({ name: "undrstrycode", private: true, scripts: { test: "vp test" } }, null, 2)}\n`,
  );
  await NodeFSP.writeFile(
    NodePath.join(workspaceRoot, "favicon.svg"),
    PROJECT_FAVICONS.undrstrycode,
  );
  await NodeFSP.writeFile(
    NodePath.join(workspaceRoot, "apps/mobile/src/features/home/environmentPresence.ts"),
    BASE_ENVIRONMENT_PRESENCE,
  );
  await initializeRepository({
    workspaceRoot,
    repositoryUrl: "https://github.com/pingdotgg/undrstrycode.git",
    commitMessage: "Show connected environments",
  });
  await runGit(workspaceRoot, ["checkout", "-b", "feat/remote-command-center"]);
  await NodeFSP.writeFile(
    NodePath.join(workspaceRoot, "apps/mobile/src/features/home/environmentPresence.ts"),
    UPDATED_ENVIRONMENT_PRESENCE,
  );
  await NodeFSP.writeFile(
    NodePath.join(workspaceRoot, "apps/mobile/src/features/home/RemoteHandoffCard.tsx"),
    REMOTE_HANDOFF_CARD,
  );
}

async function seedCompanionWorkspace(input: {
  readonly workspaceRoot: string;
  readonly title: string;
  readonly repositoryUrl: string;
  readonly favicon: string;
}): Promise<void> {
  await NodeFSP.mkdir(input.workspaceRoot, { recursive: true });
  await NodeFSP.writeFile(NodePath.join(input.workspaceRoot, "favicon.svg"), input.favicon);
  await NodeFSP.writeFile(
    NodePath.join(input.workspaceRoot, "README.md"),
    `# ${input.title}\n\nSeeded by the Understory mobile screenshot harness.\n`,
  );
  await initializeRepository({
    workspaceRoot: input.workspaceRoot,
    repositoryUrl: input.repositoryUrl,
    commitMessage: `Seed ${input.title} workspace`,
  });
}

function insertThread(
  database: NodeSqlite.DatabaseSync,
  now: number,
  input: {
    readonly id: string;
    readonly projectId: string;
    readonly title: string;
    readonly branch: string;
    readonly minutesAgo: number;
    readonly state?: "working" | "approval" | "plan";
    readonly settled?: boolean;
    readonly snoozeMinutes?: number;
    readonly workspaceRoot: string;
  },
): void {
  const turnId = `${input.id}-turn`;
  const updatedAt = minutesBefore(now, input.minutesAgo);
  const isWorking = input.state === "working";
  const snoozedUntil =
    input.snoozeMinutes === undefined
      ? null
      : new Date(now + input.snoozeMinutes * 60_000).toISOString();
  const snoozedAt =
    input.snoozeMinutes === undefined
      ? null
      : minutesBefore(now, Math.max(1, Math.floor(input.minutesAgo / 2)));
  database
    .prepare(
      `INSERT INTO projection_threads (
        thread_id, project_id, title, model_selection_json, runtime_mode, interaction_mode,
        branch, worktree_path, latest_turn_id, latest_user_message_at, pending_approval_count,
        pending_user_input_count, has_actionable_proposed_plan, created_at, updated_at,
        archived_at, deleted_at, settled_override, settled_at, snoozed_until, snoozed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, NULL, NULL, ?, ?, ?, ?)`,
    )
    .run(
      input.id,
      input.projectId,
      input.title,
      MODEL_SELECTION,
      "full-access",
      input.state === "plan" ? "plan" : "default",
      input.branch,
      input.workspaceRoot,
      turnId,
      minutesBefore(now, input.minutesAgo + 1),
      input.state === "approval" ? 1 : 0,
      input.state === "plan" ? 1 : 0,
      minutesBefore(now, input.minutesAgo + 120),
      updatedAt,
      input.settled ? "settled" : null,
      input.settled ? updatedAt : null,
      snoozedUntil,
      snoozedAt,
    );
  database
    .prepare(
      `INSERT INTO projection_thread_sessions (
        thread_id, status, provider_name, provider_instance_id, provider_session_id,
        provider_thread_id, runtime_mode, active_turn_id, last_error, updated_at
      ) VALUES (?, ?, 'Codex', 'codex', NULL, NULL, 'full-access', ?, NULL, ?)`,
    )
    .run(input.id, isWorking ? "running" : "ready", isWorking ? turnId : null, updatedAt);
}

// V2 still owns projection_projects; upsert project rows without deleting them with V1 thread data.
const SEEDED_V1_TABLES = [
  "projection_thread_messages",
  "projection_thread_sessions",
  "projection_threads",
] as const;

const SEEDED_PROJECTION_TABLES = [...SEEDED_V1_TABLES, "projection_projects"] as const;

const SEEDED_THREAD_COLUMNS = ["snoozed_until", "snoozed_at"] as const;

function hasSeedableSchema(dbPath: string): boolean {
  let database: NodeSqlite.DatabaseSync;
  try {
    database = new NodeSqlite.DatabaseSync(dbPath, { readOnly: true });
  } catch {
    return false;
  }
  try {
    const tableCount = database
      .prepare(
        `SELECT COUNT(*) AS count FROM sqlite_master WHERE type = 'table' AND name IN (${SEEDED_PROJECTION_TABLES.map(() => "?").join(", ")})`,
      )
      .get(...SEEDED_PROJECTION_TABLES) as { count: number };
    if (tableCount.count !== SEEDED_PROJECTION_TABLES.length) return false;

    const threadColumns = database.prepare("PRAGMA table_info(projection_threads)").all() as Array<{
      name: string;
    }>;
    const threadColumnNames = new Set(threadColumns.map((column) => column.name));
    return SEEDED_THREAD_COLUMNS.every((column) => threadColumnNames.has(column));
  } catch {
    return false;
  } finally {
    database.close();
  }
}

async function waitForSeedableSchema(dbPath: string, timeoutMs = 60_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (hasSeedableSchema(dbPath)) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`The environment server did not migrate ${dbPath} within ${timeoutMs}ms.`);
}

function seedDatabase(
  dbPath: string,
  workspaceRoots: ReadonlyMap<string, string>,
  projects: ReadonlyArray<(typeof SHOWCASE_PROJECTS)[number]>,
  threads: ReadonlyArray<(typeof SHOWCASE_THREADS)[number]>,
  now: number,
): void {
  // The running server writes migrations/projections concurrently; wait for its lock instead of failing SQLITE_BUSY.
  const database = new NodeSqlite.DatabaseSync(dbPath, { timeout: 30_000 });
  try {
    database.exec("BEGIN IMMEDIATE");
    for (const table of SEEDED_V1_TABLES) {
      database.exec(`DELETE FROM ${table}`);
    }
    const insertProject = database.prepare(
      `INSERT OR REPLACE INTO projection_projects (
          project_id, title, workspace_root, default_model_selection_json, scripts_json,
          created_at, updated_at, deleted_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, NULL)`,
    );
    for (const [index, project] of projects.entries()) {
      const workspaceRoot = workspaceRoots.get(project.id);
      if (!workspaceRoot) throw new Error(`Missing workspace root for ${project.id}.`);
      const latestThreadMinutes = Math.min(
        ...threads
          .filter((thread) => thread.projectId === project.id)
          .map((thread) => thread.minutesAgo),
      );
      insertProject.run(
        project.id,
        project.title,
        workspaceRoot,
        MODEL_SELECTION,
        PROJECT_SCRIPTS,
        minutesBefore(now, 60 * 24 * (90 - index * 12)),
        minutesBefore(now, latestThreadMinutes),
      );
    }

    for (const thread of threads) {
      const workspaceRoot = workspaceRoots.get(thread.projectId);
      if (!workspaceRoot) throw new Error(`Missing workspace root for ${thread.projectId}.`);
      insertThread(database, now, {
        ...thread,
        ...("state" in thread ? { state: thread.state } : {}),
        workspaceRoot,
      });
    }

    const insertMessage = database.prepare(
      `INSERT INTO projection_thread_messages (
        message_id, thread_id, turn_id, role, text, is_streaming, attachments_json,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 0, NULL, ?, ?)`,
    );
    for (const thread of threads) {
      const turnId = `${thread.id}-turn`;
      const requestTime = minutesBefore(now, thread.minutesAgo + 5);
      insertMessage.run(
        `${thread.id}-request`,
        thread.id,
        turnId,
        "user",
        thread.request,
        requestTime,
        requestTime,
      );
      if (thread.response !== null) {
        const responseTime = minutesBefore(now, thread.minutesAgo);
        insertMessage.run(
          `${thread.id}-answer`,
          thread.id,
          turnId,
          "assistant",
          thread.response,
          responseTime,
          responseTime,
        );
      }
    }

    database.exec("COMMIT");
  } catch (error) {
    // Failed BEGIN or automatic rollback leaves no transaction; preserve the original error if rollback fails.
    try {
      database.exec("ROLLBACK");
    } catch {}
    throw error;
  } finally {
    database.close();
  }
}

export async function seedShowcaseEnvironment(input: {
  readonly baseDir: string;
  readonly projectIds?: ReadonlyArray<string>;
  readonly now?: number;
}): Promise<{ readonly dbPath: string; readonly workspaceRoot: string }> {
  const now = input.now ?? Date.now();
  const selectedProjectIds = new Set(
    input.projectIds ?? SHOWCASE_PROJECTS.map((project) => project.id),
  );
  const projects = SHOWCASE_PROJECTS.filter((project) => selectedProjectIds.has(project.id));
  if (projects.length === 0) throw new Error("At least one showcase project must be selected.");
  const threads = SHOWCASE_THREADS.filter((thread) => selectedProjectIds.has(thread.projectId));
  const workspaceBase = NodePath.join(input.baseDir, "workspace");
  const workspaceRoots = new Map(
    projects.map(
      (project) => [project.id, NodePath.join(workspaceBase, project.directory)] as const,
    ),
  );
  const primaryProject =
    projects.find((project) => project.id === SHOWCASE_PROJECT_ID) ?? projects[0];
  if (!primaryProject) throw new Error("The primary showcase workspace is not configured.");
  const workspaceRoot = workspaceRoots.get(primaryProject.id);
  if (!workspaceRoot) throw new Error("The primary showcase workspace is not configured.");
  const dbPath = NodePath.join(input.baseDir, "userdata", "statev2.sqlite");
  if (primaryProject.id === SHOWCASE_PROJECT_ID) {
    await seedUndrstryCodeWorkspace(workspaceRoot);
  }
  await Promise.all(
    projects
      .filter((project) => project.id !== SHOWCASE_PROJECT_ID)
      .map(async (project) => {
        const projectWorkspaceRoot = workspaceRoots.get(project.id);
        if (!projectWorkspaceRoot) throw new Error(`Missing workspace root for ${project.id}.`);
        await seedCompanionWorkspace({
          workspaceRoot: projectWorkspaceRoot,
          title: project.title,
          repositoryUrl: project.repositoryUrl,
          favicon: project.favicon,
        });
      }),
  );
  // Listening precedes migration completion; wait for the schema before reseeding.
  await waitForSeedableSchema(dbPath);
  seedDatabase(dbPath, workspaceRoots, projects, threads, now);

  const terminalDirectory = NodePath.join(input.baseDir, "userdata", "logs", "terminals");
  if (selectedProjectIds.has(SHOWCASE_PROJECT_ID)) {
    const safeThreadId = Buffer.from(SHOWCASE_THREAD_ID).toString("base64url");
    await NodeFSP.mkdir(terminalDirectory, { recursive: true });
    await NodeFSP.writeFile(
      NodePath.join(terminalDirectory, `terminal_${safeThreadId}.log`),
      SHOWCASE_TERMINAL_BUFFER,
    );
  }
  return { dbPath, workspaceRoot };
}
