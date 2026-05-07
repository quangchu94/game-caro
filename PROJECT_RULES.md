# Webase Caro Project Rules

This file is the source of truth for future sessions. Read it before making code or design changes.

## Project Goal

Build a browser-based Caro game where a human plays against the computer.

The game must feel similar to `vibe.j2team.org_caro.png`: dark background, focused board layout, orange `X`, cyan/blue `O`, clear status text, and a simple replay control.

## Technical Rules

- Use only plain HTML5, CSS, and vanilla JavaScript.
- Do not add frameworks, build tools, package managers, bundlers, or special game libraries.
- The finished game should run by opening `index.html` directly in a browser.
- Keep the project small and easy to inspect:
  - `index.html` for markup.
  - `styles.css` for styling.
  - `script.js` for game logic.
- Do not introduce external network dependencies such as CDN fonts, icon libraries, remote images, or analytics.
- Prefer readable, direct code over clever abstractions.
- Keep code comments short and only where they explain non-obvious logic.

## Game Rules

- This is Caro/Gomoku-style gameplay on a square grid.
- Human and computer alternate turns.
- The player who moves first in a game uses `X`.
- The player who moves second in a game uses `O`.
- In the first game, the computer moves first and uses `X`.
- After a game ends, the losing side moves first in the next game and uses `X`.
- If the game is a draw, keep the same first player for the next game.
- A player wins by placing 5 consecutive marks horizontally, vertically, or diagonally.
- A move is valid only on an empty cell.
- No move is allowed after the game ends.
- The game must support restarting the match without reloading the page.
- If the board fills and nobody wins, show a draw state.

## AI Rules

- The computer player must be implemented in vanilla JavaScript.
- The AI should be deterministic enough to feel stable, but may use light random tie-breaking so repeated games are not identical.
- The AI must prioritize:
  1. Winning immediately when possible.
  2. Blocking the human's immediate win.
  3. Creating or extending strong lines.
  4. Blocking strong human threats.
  5. Playing near existing marks instead of choosing distant empty cells.
- Keep AI responsive in the browser. Avoid exhaustive full-board search that can freeze the UI.

## UI And Visual Rules

- Match the reference image direction:
  - Dark navy/blue page background.
  - Large centered game area.
  - Board with subtle border and dark cells.
  - Orange/red accent for `X`.
  - Cyan/blue accent for `O`.
  - Status text above the board.
  - A visible `Chơi lại` restart button.
- The first screen should be the playable game, not a landing page.
- Do not use decorative cards, marketing sections, or tutorial text.
- Keep controls minimal and practical.
- Use responsive sizing so the board remains usable on desktop and mobile.
- Make cells square and prevent layout shifts when marks appear.
- Ensure text never overlaps the board or controls.

## Accessibility And Interaction

- The board should be playable with pointer/mouse input.
- Use buttons or elements with appropriate labels for interactive controls.
- Provide clear visual feedback for:
  - Hovered cells.
  - Last move.
  - Winning line.
  - Game over state.
- Status text must clearly say whose turn it is and who won/lost/drew.

## Quality Checklist

Before considering the task complete:

- Open the game in a browser or run a simple local static server if needed.
- Verify the first player uses `X` and the second player uses `O`.
- Verify the first game starts with the computer.
- Verify the losing side starts the next game.
- Verify 5 in a row wins in all 4 directions.
- Verify occupied cells cannot be overwritten.
- Verify restart clears the board and status.
- Verify the UI resembles the provided screenshot.
- Verify the layout works at common desktop and mobile widths.

## Future Session Reminder

When starting a new implementation session:

1. Read this file first.
2. Inspect existing project files before editing.
3. Preserve the plain HTML/CSS/JavaScript approach.
4. Keep changes focused on the Caro game experience.
