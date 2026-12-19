# Appearance

Open **Settings → Appearance** and choose **Light** or **Dark**. Each app or browser saves the choice on this device and keeps it when you reconnect.

Understory keeps your previous light or dark appearance when it can. Otherwise it uses your device’s appearance once, with Dark as the fallback. Changing the device setting later leaves Understory as you set it.

On web and desktop, choose **Change appearance** in the command palette. To switch immediately, press `Cmd+Option+Shift+A` on macOS or `Ctrl+Alt+Shift+A` on Windows and Linux.

## Text

Understory uses a serif font for writing and replies and a monospace font for controls, code and the terminal. To make text larger, use your browser or desktop zoom controls, or adjust text size on your phone.

## Composer context

Git-backed projects show branch and worktree controls below the composer before the first message. Turn on **Settings → Appearance → Composer context** (web and desktop) to keep those controls visible after the thread starts.

## Math

Turn on **Settings → Appearance → Render math** (per device) to render LaTeX in agent replies and Markdown previews on web, desktop, and mobile.

- Supports `$…$`, `$$…$$`, `\(…\)`, `\[…\]`, and fenced `math` blocks outside of code.
- Currency like `$5 and $10` stays plain text; use `\$` to escape other literal dollar signs.
- Copying a formula or exporting a table preserves the raw TeX. The composer and sent prompts do not typeset math.

## Motion

Sidebars, the workspace panel and the terminal drawer open in place. When several requests are waiting, only the oldest visible question can brighten. It waits for two quiet seconds and stays still while you type or record. Turn on Reduce Motion in your system settings to keep it still.
