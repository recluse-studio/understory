{
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );

  // Swatches
  const sw = (rows) =>
    rows
      .map(
        ([n, v, use]) =>
          `<div class="sw"><i style="background:${v}"></i><div><b>${n}</b>${v}<br>${use}</div></div>`,
      )
      .join("");
  $("#grounds").innerHTML = sw([
    ["hollow", "#070709", "terminal well"],
    ["ground", "#0b0b0e", "the page"],
    ["shade", "#111115", "code, tables"],
    ["lift", "#15151a", "fields, cards"],
    ["lift 2", "#1d1d23", "menus, boxes"],
    ["rise", "#26262d", "hover, chosen"],
  ]);
  $("#inks").innerHTML = sw([
    ["faint", "#4a4947", "gone away"],
    ["dim", "#7d7b78", "resting"],
    ["mid", "#9a9893", "secondary"],
    ["ink", "#c9c7c1", "reading"],
    ["bone", "#ecebe6", "chosen, waiting"],
  ]);
  $("#hues").innerHTML = sw([
    ["moss", "#7fb58a", "added lines"],
    ["ember", "#c8553d", "removed, delete"],
    ["lilac", "#b5a3e0", "search match"],
  ]);

  // The icon sheet: name, what it means in Understory, what it replaces
  const SHEET = [
    ["plus", "New thread, add", "Plus"],
    ["gear", "Settings", "Settings"],
    ["user", "Account", "User"],
    ["search", "Search, find", "Search"],
    ["lantern", "Command palette", "Command"],
    ["sidebar", "Toggle sidebar", "PanelLeft"],
    ["back", "Back", "ArrowLeft"],
    ["forward", "Forward", "ArrowRight"],
    ["down", "Open, more below", "ChevronDown"],
    ["more", "More actions", "Ellipsis"],
    ["x", "Close, deny", "X"],
    ["check", "Confirm, done", "Check"],
    ["send", "Send", "ArrowUp"],
    ["stop", "Stop the turn", "Square"],
    ["attach", "Attach", "Paperclip"],
    ["mic", "Voice input", "Mic"],
    ["effort-low", "Effort: low", "effort glyph"],
    ["effort-medium", "Effort: medium", "effort glyph"],
    ["effort-high", "Effort: high", "effort glyph"],
    ["effort-max", "Effort: max", "effort glyph"],
    ["plan", "Plan mode, a plan", "ListTodo"],
    ["spiderling", "Subagent", "Bot"],
    ["speech", "Chat, message", "MessageSquare"],
    ["speak", "Read aloud", "Volume2"],
    ["terminal", "Terminal", "SquareTerminal"],
    ["diff", "Diff", "FileDiff"],
    ["window", "Preview, browser", "AppWindow"],
    ["folder", "Project, files", "Folder"],
    ["page", "Read a file", "FileText"],
    ["quill", "Edit a file", "Pencil"],
    ["run", "Run a command", "Terminal"],
    ["globe", "Fetch the web", "Globe"],
    ["hammer", "Tool, maintenance", "Wrench"],
    ["image", "Image", "Image"],
    ["mist", "Thinking", "Brain"],
    ["web", "Workflows, integrations", "Workflow"],
    ["twig", "Branch, source control", "GitBranch"],
    ["commit", "Commit", "GitCommit"],
    ["push", "Push", "Upload"],
    ["pull", "Pull", "Download"],
    ["merge", "Pull request", "GitPullRequest"],
    ["mushroom", "Issue", "CircleDot"],
    ["rings", "Usage", "ChartNoAxesColumn"],
    ["sundial", "Scheduled tasks", "Clock"],
    ["log", "Archive", "Archive"],
    ["moon", "Snooze, appearance", "Moon"],
    ["sun", "Wake, daylight", "Sun"],
    ["pin", "Pin", "Pin"],
    ["copy", "Copy", "Copy"],
    ["out", "Open in editor", "ExternalLink"],
    ["link", "Link threads", "Link"],
    ["expand", "Expand", "Maximize2"],
    ["sift", "Filter", "Filter"],
    ["grip", "Drag", "GripVertical"],
    ["refresh", "Retry, refresh", "RefreshCw"],
    ["undo", "Undo", "Undo2"],
    ["bell", "Notifications", "Bell"],
    ["eyes", "Waiting on you", "status dot"],
    ["smoke", "A long job runs", "Loader"],
    ["dust", "Failed", "CircleAlert"],
    ["thorn", "Warning", "TriangleAlert"],
    ["sprout", "Update ready", "update pill"],
    ["strike", "Delete", "Trash2"],
    ["flag", "Long job elsewhere", "—"],
    ["reach", "Connections, remote", "Network"],
    ["phone", "Devices", "Smartphone"],
    ["key", "Secrets, sign-in", "KeyRound"],
    ["door", "Access", "Shield"],
    ["keys", "Keybindings", "Keyboard"],
    ["frame", "Snapshot", "Camera"],
    ["cauldron", "Labs, beta", "FlaskConical"],
    ["pulse", "Diagnostics", "Activity"],
    ["book", "Licences, docs", "BookOpen"],
    ["spider", "Agents, providers", "provider icon"],
    ["sycamore", "Worktrees", "GitFork"],
    ["storehouse", "Storage", "HardDrive"],
  ];
  $("#sheet").innerHTML = SHEET.map(
    ([n, m, r]) =>
      `<figure>${ico(n)}<figcaption>${esc(m)}<small>${ICONS[n][0] === "W" ? "W · " : ""}${esc(r)}</small></figcaption></figure>`,
  ).join("");
  $("#sz").innerHTML = [16, 20, 24, 48]
    .map(
      (s) =>
        `<span style="display:inline-flex;align-items:center;gap:.6rem;margin-right:1.4rem;font:.74rem var(--mono);color:var(--dim)">${["spider", "twig", "rings", "lantern"].map((n) => ico(n).replace('class="ico"', `class="ico" style="width:${s}px;height:${s}px;color:var(--bone)"`)).join("")}${s} px</span>`,
    )
    .join("");

  // Every part in apps/web/src/components/ui
  const PARTS = [
    [
      "alert-dialog",
      "The box. One sentence, an x at the upper right, a check at the lower right. Ember only on a destructive check.",
    ],
    [
      "alert",
      "One still line with one icon. No coloured panel. A warning shows the thorn, an error shows dust.",
    ],
    [
      "autocomplete, combobox, select",
      "A field that opens a menu beneath it. The chosen value is bone, and the others are ink.",
    ],
    [
      "badge",
      "Same places and counts. Drawn as mono text on a round lift capsule, its tone from brightness, never a colour fill.",
    ],
    [
      "button",
      "Fully round, in four kinds: primary bone, lift, quiet, and danger. An icon alone where the icon is known.",
    ],
    [
      "calendar",
      "Days in monospace on the ground. Today is bone, the chosen day sits on a rise circle, and other months are faint.",
    ],
    ["checkbox, radio-group, switch", "Lift wells with no outline. Chosen is bone."],
    [
      "collapsible, collapsible-section-header",
      "A down icon that turns, with the body fading in over 140 ms. Headers are dim mono, with no rule beneath.",
    ],
    [
      "color-picker",
      "Kept for theme editing. Swatches are round, with a rise ring for the chosen one.",
    ],
    [
      "command",
      "The palette: the lantern opens it. A raised surface at 20 px radius. Rows keep their words.",
    ],
    [
      "dialog, sheet",
      "Raised surface, 20 px radius, darkness beneath, fading in over 140 ms. Sheets on phones round their top corners only.",
    ],
    [
      "discovery-list, picker-row-content",
      "Rows on the ground with a fading hover. The icon comes first and the name is in ink.",
    ],
    [
      "draft-input, textarea, input, input-group, number-field",
      "Lift fill, 10 px radius, 16 px text and no outline. The focus ring appears only for the keyboard.",
    ],
    ["empty", "The existing words and actions, on the ground. Nothing is drawn behind them."],
    [
      "group, label",
      "Labels in mid ink, only where a field cannot be named by its icon. Groups separate by space.",
    ],
    ["kbd", "Mono 11 px on lift 2, 6 px radius."],
    [
      "menu",
      "Raised surface at 14 px radius. Rows have an icon and a word, a fading highlight, and gaps between groups instead of rules.",
    ],
    ["middle-truncate", "Unchanged. The ellipsis is dim."],
    ["panel-tab-close-button", "The x, dim until the tab is hovered."],
    [
      "popover, preview-card, tooltip, shared-tooltip",
      "Rise fill, 6 px radius for tooltips and 14 px for cards. Tooltips hold the words icons leave out and wait 600 ms.",
    ],
    ["qr-code", "Bone modules on the ground, inside a 14 px lift well."],
    ["refresh-icon", "The refresh icon. It turns once when pressed and never spins in a loop."],
    ["scroll-area", "A 6 px round thumb in dim ink, fading in while scrolling."],
    ["separator", "Same places. Drawn as a fade instead of a line."],
    [
      "sidebar",
      "A 10 px pane, 3 px from its neighbours. Rows are 6 px round with fading selection, and state is shown by brightness.",
    ],
    ["skeleton", "A still lift block with no shimmer, shown exactly when it is today."],
    ["spinner", "Same places and timing. Drawn as the smoke icon fading slowly, never spinning."],
    ["standalone-page", "The serif title, then one raised surface."],
    [
      "table",
      "Rows on shade with rounded ends and 4 px of space between them. No rules. Numbers align right.",
    ],
    [
      "toast, anchoredCopyToast",
      "Same triggers, words and buttons. A round capsule with a horizontal fade that fades in place and never slides.",
    ],
    ["toggle, toggle-group", "A round segmented well. The chosen segment sits on rise."],
    ["wizard", "Steps keep their marker. The step reached is bone, the rest dim."],
  ];
  $("#parts-table").innerHTML = PARTS.map(
    ([p, r]) => `<tr><td><code>${p}</code></td><td>${r}</td></tr>`,
  ).join("");

  // Every surface of the app
  const SURFACES = [
    [
      "Sidebar",
      "Sidebar.tsx, sidebar/",
      "Spider mark and the serif name at the top. Favicons are greyscale until hovered or selected. Thread state is shown by brightness and one icon. The utility row keeps its items, drawn with this set: gear, pull requests, issues, usage.",
    ],
    [
      "Workspace top bar",
      "WorkspacePageHeader.tsx, chat/ChatHeader.tsx",
      "No rule. A 24 px scroll fade beneath it. The thread name in mid ink, then icons.",
    ],
    [
      "Messages",
      "chat/TimelineUserMessageRow.tsx, TimelineAssistantRows.tsx",
      "The person's words sit in a lift bubble with an 18 px radius. The agent's prose sits on the ground in the serif. Copy appears on hover.",
    ],
    [
      "Work log",
      "chat/WorkLog.tsx, TimelineWorkEntryRow.tsx",
      "One icon and one dim mono line per action: page, quill, run, globe, hammer, spiderling, mist. Groups fold with the down icon.",
    ],
    [
      "Approvals and questions",
      "TimelinePendingApprovalRow.tsx, ComposerPendingUserInputPanel.tsx",
      "A lift card that breathes, with eyes, the question in words, x and check.",
    ],
    [
      "Plan, handoff, link and secret cards",
      "ProposedPlanCard.tsx, HandoffRequestCard.tsx, LinkRequestCard.tsx, SecretRequestCard.tsx",
      "Raised surfaces at 14 px radius, each led by its icon (plan, link, key). The one action is bone.",
    ],
    [
      "Banners",
      "ThreadErrorBanner.tsx, ProviderStatusBanner.tsx, ChatBannerLane.tsx",
      "Same place, words and actions. A lift surface with dust or the thorn, no colour fill.",
    ],
    [
      "System dividers",
      "TimelineSystemDivider.tsx",
      "A dim mono word between two fades, never a rule.",
    ],
    [
      "Composer",
      "chat/ChatComposer.tsx, ComposerSurface.tsx",
      "Raised surface at 18 px radius. Controls are icons only: attach, model, effort moon, plan, voice. Send is the bone circle and becomes stop while working, as today. The placeholder stays, in faint ink.",
    ],
    [
      "Code, tables, mermaid",
      "MarkdownCodeBlock.tsx, MarkdownTable.tsx, MermaidDiagram.tsx",
      "Shade wells at 10 px radius. Mermaid is drawn in bone lines on the ground. Syntax colour is sparing: bone keywords, moss strings, lilac numbers, serif italic comments.",
    ],
    [
      "Find bar, minimap",
      "ThreadFindBar.tsx, TimelineMinimap.tsx",
      "Find is a round field where it is today. Matches use lilac. The minimap is faint ticks with no track.",
    ],
    [
      "Right panel",
      "RightPanelTabs.tsx, ChatRightPanel.tsx",
      "Tabs are icons on a round well. A 10 px pane, 3 px from its neighbours, replaces the border.",
    ],
    [
      "Diff",
      "DiffPanel.tsx, diffs/",
      "Moss and ember at 9 percent behind added and removed lines. Hunk headers are dim mono. Files are rounded wells.",
    ],
    [
      "Terminal",
      "ThreadTerminalDrawer.tsx, terminal/",
      "The hollow ground. ANSI colours pulled toward the palette and lowered in strength. A bone cursor that does not blink.",
    ],
    [
      "Preview",
      "preview/, HtmlRenderFrame.tsx",
      "The page shows in a 14 px well. The address is mid mono.",
    ],
    [
      "Thread details",
      "chat/ThreadDetailsPanel.tsx",
      "Where every state can be read in full. Sections separate by space.",
    ],
    [
      "Command palette",
      "CommandPalette.tsx",
      "Opened by the lantern or ⌘K. A raised surface with rows of icon and name. It keeps its words.",
    ],
    [
      "Settings, all 28 pages",
      "routes/_chat.settings.*.tsx, settings/",
      "The one place where words lead. The page list is icon plus name. Rows are shade wells with rounded ends, and sections separate by space.",
    ],
    [
      "Pull requests and issues",
      "pullRequest/, issue/",
      "Rows with the merge or mushroom icon whose brightness carries the state. No coloured status chips.",
    ],
    [
      "Usage",
      "usage/",
      "Charts in bone lines with a fade beneath. One series in bone, the rest in dim. Figures in mono.",
    ],
    [
      "Workflows and scheduled tasks",
      "workflows/, settings scheduled-tasks",
      "The web icon and the sundial. Steps keep their existing layout.",
    ],
    [
      "Standalone pages",
      "routes/pair, connect, approve-agent, guest, welcome",
      "The serif title, then one raised surface.",
    ],
    [
      "Onboarding",
      "onboarding/",
      "Each existing step on the ground, its progress marker in bone and dim.",
    ],
    [
      "Voice",
      "VoiceInputPill.tsx, GlobalVoiceInputIndicator.tsx",
      "The same pill as a lift capsule, the microphone bright and still.",
    ],
    [
      "Images and media",
      "ExpandedImageDialog.tsx, media/",
      "A full-bleed hollow ground. Controls fade in on hover.",
    ],
    [
      "Quit hold",
      "QuitHoldOverlay.tsx",
      "The box over the hollow ground, filling with bone as the hold lasts.",
    ],
    [
      "Mobile thread list and chat",
      "apps/mobile/src",
      "Same tokens and icons. Sheets have 20 px tops. CompactBrandTitle shows the mark and the serif name.",
    ],
    [
      "Nitro",
      "apps/mobile-nitro",
      "The icon set as template images. The navigation bar keeps the mark and name already made.",
    ],
  ];
  $("#surfaces").innerHTML = SURFACES.map(
    ([s, f, r]) => `<tr><td>${esc(s)}</td><td><code>${esc(f)}</code></td><td>${esc(r)}</td></tr>`,
  ).join("");

  // Colour roles for the understory theme
  const ROLES = [
    ["canvas", "#0b0b0e", "the page"],
    ["chrome", "#09090c", "window chrome"],
    ["toolbar", "#0b0b0e", "top bar"],
    ["toolbarForeground", "#c9c7c1", ""],
    ["toolbarBorder", "transparent", "fade instead"],
    ["toolbarControl", "#15151a", ""],
    ["toolbarControlForeground", "#c9c7c1", ""],
    ["toolbarControlHover", "#1d1d23", ""],
    ["surface", "#111115", "shade"],
    ["surfaceRaised", "#15151a", "lift"],
    ["surfaceOverlay", "#1d1d23", "lift 2"],
    ["text", "#ecebe6", "bone"],
    ["textMuted", "#9a9893", "mid"],
    ["border", "transparent", "fade instead"],
    ["input", "#15151a", "lift"],
    ["focus", "rgb(236 235 230 / 50%)", "focus ring"],
    ["accent", "#ecebe6", "primary button"],
    ["accentForeground", "#0b0b0e", ""],
    ["secondary", "#1d1d23", ""],
    ["secondaryForeground", "#c9c7c1", ""],
    ["muted", "#15151a", ""],
    ["mutedForeground", "#7d7b78", "dim"],
    ["placeholder", "#4a4947", "faint"],
    ["secondaryLabel", "#9a9893", ""],
    ["iconMuted", "#7d7b78", ""],
    ["error", "#c8553d", "ember"],
    ["errorForeground", "#e8a493", ""],
    ["errorSurface", "#2a1511", ""],
    ["warning", "#b08a5a", ""],
    ["warningForeground", "#d9b98a", ""],
    ["warningSurface", "#1f1910", ""],
    ["update", "#9a9893", "the sprout"],
    ["updateForeground", "#ecebe6", ""],
    ["updateSurface", "#1d1d23", ""],
    ["accentSurface", "#1d1d23", ""],
    ["accentSurfaceForeground", "#ecebe6", ""],
    ["messageSurface", "#1d1d23", "person's bubble"],
    ["messageForeground", "#ecebe6", ""],
    ["messageAction", "#26262d", ""],
    ["messageActionForeground", "#c9c7c1", ""],
    ["messageActionHover", "#2e2e36", ""],
    ["codeBackground", "#111115", ""],
    ["codeForeground", "#c9c7c1", ""],
    ["searchMatchBackground", "#3a3352", "lilac, low"],
    ["searchMatchForeground", "#ecebe6", ""],
    ["searchMatchActiveBackground", "#b5a3e0", "lilac"],
    ["searchMatchActiveForeground", "#0b0b0e", ""],
    ["sidebar", "#09090c", "sidebar pane"],
    ["sidebarForeground", "#c9c7c1", ""],
    ["sidebarMutedForeground", "#7d7b78", ""],
    ["sidebarControlSurface", "#15151a", ""],
    ["sidebarRowHover", "#121216", ""],
    ["sidebarRowActive", "#17171c", ""],
    ["sidebarRowSelected", "#1d1d23", ""],
    ["sidebarBorder", "transparent", "fade instead"],
    ["terminalBackground", "#070709", "hollow"],
    ["terminalForeground", "#c9c7c1", ""],
    ["terminalCursor", "#ecebe6", ""],
    ["terminalSelection", "rgb(236 235 230 / 20%)", ""],
    ["terminalScrollbar", "rgb(236 235 230 / 12%)", ""],
    ["terminalScrollbarHover", "rgb(236 235 230 / 22%)", ""],
  ];
  $("#roles").innerHTML = ROLES.map(
    ([r, v, u]) =>
      `<tr><td><code>${r}</code></td><td><span style="display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:-2px;margin-right:.5rem;background:${v}"></span><code>${v}</code></td><td>${u}</td></tr>`,
  ).join("");
  const ts =
    "export const UNDERSTORY_DARK_THEME_COLORS: ThemeColors = {\n" +
    ROLES.map(([r, v]) => `  ${r}: "${v}",`).join("\n") +
    "\n};\n";
  $("#copy").addEventListener("click", async () => {
    const label = $("#copy span");
    try {
      await navigator.clipboard.writeText(ts);
      label.textContent = "Copied";
    } catch {
      label.textContent = "Copy refused here";
    }
    setTimeout(() => {
      label.textContent = "Copy as TypeScript";
    }, 1400);
  });

  // Icons by name
  document.querySelectorAll("i[data-i]").forEach((el) => {
    el.outerHTML = ico(el.dataset.i);
  });

  // Labels for stacked tables on phones
  document.querySelectorAll("table.stack").forEach((t) => {
    const heads = [...t.querySelectorAll("thead th")].map((th) => th.textContent);
    t.querySelectorAll("tbody tr").forEach((tr) =>
      [...tr.children].forEach((td, i) => {
        td.dataset.l = heads[i] || "";
      }),
    );
  });

  // The settle demo replays, gently
  const settle = $("#settle");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    setInterval(() => {
      settle.classList.remove("settle");
      void settle.offsetWidth;
      settle.classList.add("settle");
    }, 5000);

  // Screen render gallery filter pills
  const filterButtons = [...document.querySelectorAll(".render-pill[data-filter]")];
  const renderCards = [...document.querySelectorAll(".render-card[data-group]")];
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle("on", b === btn));
      renderCards.forEach((card) => {
        card.classList.toggle("is-hidden", target !== "all" && card.dataset.group !== target);
      });
    });
  });

  // Live reduced-motion preview toggle
  const rmToggle = $("#toggle-reduced-motion");
  if (rmToggle) {
    rmToggle.addEventListener("change", () => {
      document.body.classList.toggle("force-reduced-motion", rmToggle.checked);
    });
  }

  // Interactive Right Inspector tabs (Render 01)
  document.querySelectorAll("[data-inspector-tabs]").forEach((tabBar) => {
    const inspector = tabBar.closest(".wl-right");
    if (!inspector) return;
    const tabs = [...tabBar.querySelectorAll(".wl-rtab[data-tab]")];
    const panes = [...inspector.querySelectorAll("[data-inspector-pane]")];
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.dataset.tab;
        tabs.forEach((t) => t.classList.toggle("on", t === tab));
        panes.forEach((p) => {
          p.style.display = p.dataset.inspectorPane === key ? "flex" : "none";
        });
      });
    });
  });

  // Interactive two-click inline stop? arming (Woodland Drawers.swift convention)
  document.querySelectorAll("[data-arm-stop]").forEach((btn) => {
    const disarm = () => {
      btn.classList.remove("armed");
      btn.textContent = "x";
    };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!btn.classList.contains("armed")) {
        btn.classList.add("armed");
        btn.textContent = "stop?";
      } else {
        btn.textContent = "stopped";
        btn.classList.remove("armed");
        setTimeout(disarm, 1600);
      }
    });
    btn.closest(".wl-row")?.addEventListener("mouseleave", () => {
      if (btn.classList.contains("armed")) disarm();
    });
  });

  // Interactive Woodland New Thread Box (Render 02: Draft + x discard + check ready)
  const box = $("#demo-new-thread-box");
  if (box) {
    const projInput = $("#demo-box-project");
    const okBtn = $("#demo-box-ok");
    const resetBtn = $("#demo-box-reset");
    const statusEl = $("#demo-box-status");

    const syncBoxReady = () => {
      const ready = Boolean(projInput && projInput.value.trim().length > 0);
      okBtn.classList.toggle("ready", ready);
      okBtn.disabled = !ready;
      if (statusEl) {
        statusEl.textContent = ready
          ? "Ready · press ✓ to open thread (clear project name to see ✓ dim)"
          : "Project name required · ✓ stays dim until ready";
      }
    };

    box.querySelectorAll("[data-chip-group]").forEach((group) => {
      const chips = [...group.querySelectorAll(".wl-chip:not(.gone)")];
      chips.forEach((chip) => {
        chip.addEventListener("click", () => {
          chips.forEach((c) => c.classList.toggle("on", c === chip));
          syncBoxReady();
        });
      });
    });

    projInput?.addEventListener("input", syncBoxReady);
    okBtn?.addEventListener("click", () => {
      if (!okBtn.classList.contains("ready")) return;
      if (statusEl) statusEl.textContent = `Opened thread in ${projInput.value.trim()}`;
    });
    resetBtn?.addEventListener("click", () => {
      if (projInput) projInput.value = "understory";
      box.querySelectorAll("[data-chip-group]").forEach((group) => {
        const chips = [...group.querySelectorAll(".wl-chip:not(.gone)")];
        chips.forEach((c, idx) => c.classList.toggle("on", idx === 0));
      });
      syncBoxReady();
      if (statusEl) statusEl.textContent = "Draft discarded (x changes nothing)";
    });
    syncBoxReady();
  }

  // Interactive Typing-Pause breathing simulator (Render 03: Talk.swift convention)
  const typingInput = $("#demo-typing-input");
  const typingCard = $("#demo-typing-card");
  const typingState = $("#demo-typing-state");
  if (typingInput && typingCard) {
    let resumeTimer = null;
    typingInput.addEventListener("input", () => {
      typingCard.classList.add("typing-paused");
      if (typingState) typingState.textContent = "Held still while you type…";
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        typingCard.classList.remove("typing-paused");
        if (typingState) typingState.textContent = "Breathing calmly (waiting on you)";
      }, 1200);
    });
  }
}
