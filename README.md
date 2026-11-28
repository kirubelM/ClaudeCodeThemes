# ClaudeCodeThemes

Themes and small interface mods for Claude Code.

## paper-usage

A warm paper theme (light) and midnight ink theme (dark) with:

- Animated **sunset**, **aurora** and **snow** backdrops. Switch with `/scene sunset`, `/scene aurora` or `/scene snow`.
- iPhone-blue message bubbles for your messages, with softer bubbles for replies.
- A **usage band** above the prompt with progress bars for context fill, 5-hour and 7-day limits (when your plan reports them), and session cost.
- Optional quiet ambient sound and a soft chime when a reply finishes. Turn it on with the speaker button in the session's title bar.

Colors, backdrops and bubbles draw in the desktop and mobile apps. The usage band draws on every surface. Cost is an estimate, not a bill.

### Install

At the prompt of a Claude Code terminal session:

```
/plugin install paper-usage --marketplace kirubelM/ClaudeCodeThemes
```

From a shell:

```
claude plugin install paper-usage --marketplace kirubelM/ClaudeCodeThemes
```

In the desktop app, where `/plugin` does not run: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `kirubelM/ClaudeCodeThemes`, then **Add plugin**.

Answer `y` to add the marketplace, then choose a scope. If the repository is private, you need GitHub set up on your computer (an SSH key, or `gh auth login` then `gh auth setup-git`).

## License

MIT. See [LICENSE](LICENSE).
