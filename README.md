# Orbit – Send Money Section

A fully interactive "Send Money" UI section for the Orbit fintech app, built with vanilla HTML, CSS, and JavaScript. No frameworks or dependencies.

---

## Project Structure

```
Orbit Send Section/
├── index.html          # Markup — phone UI + flag scatter
├── styles.css          # All styling
├── script.js           # Physics simulation + phone UI interactivity
└── assets/
    ├── Send bg.png         # Background card for the phone wrapper
    ├── phone-send.png      # Static reference screenshot (unused at runtime)
    ├── Profile img/        # Recipient avatar SVGs
    │   ├── Lina Johnson.svg
    │   ├── Sophia Garcia.svg
    │   ├── Frame 316.svg
    │   ├── Frame 316-1.svg
    │   └── Frame 316-2.svg
    └── Currencies/         # Country flag & crypto icon SVGs (50+ files)
```

---

## Features

### Phone UI
- **Send to** — displays the current recipient's avatar, name, and handle. Clicking **Change** cycles through 5 recipients and swaps the avatar image.
- **Select Currency** — four tabs (NGN, USD, EUR, USDT). Clicking a tab updates the active highlight, the currency symbol in the amount field, and recalculates the fee.
- **Amount input** — large text field; formats to 2 decimal places on blur; fees update live as you type.
- **Message input** — free-text field with an emoji picker (15 emojis, click ☺ to open).
- **Fees & Duration** — fee is calculated as a percentage of the entered amount (NGN 0.5%, USD/EUR 1%, USDT free). Duration is always Instant.
- **Send button** — clears the amount and message fields immediately, shows a "Sending…" state for 1 second, then confirms "Sent $X.XX to Name ✓" for 2 seconds before resetting.

### Flag Physics
Currency flag circles scatter across the bottom of the section with gravity, bounce, friction, and circle-to-circle collision. Each circle is draggable — releasing a dragged circle re-enters it into the simulation with the throw velocity applied.

---

## Fee Rates

| Currency | Rate  |
|----------|-------|
| NGN      | 0.5%  |
| USD      | 1.0%  |
| EUR      | 1.0%  |
| USDT     | Free  |

---

## Usage

Open `index.html` directly in a browser — no build step or server required.

```bash
open index.html
```

---

## Design Reference

UI matches the [Orbit Figma file](https://www.figma.com/design/1tc7z6u1jahaZtvGCuVMnS/Orbit?node-id=510-203) — node `510:203`. Typography uses [General Sans](https://www.fontshare.com/fonts/general-sans) loaded via Fontshare.

---

## Notes

- The recipient avatar image is fetched from a temporary Figma asset URL and will expire after 7 days. Replace `assets/Profile img/Lina Johnson.svg` as the permanent source (already wired in the HTML).
- Flag circles are sourced from `assets/Currencies/` — adding or removing SVG files from that folder and mirroring the change in the `.flag-scatter` section of `index.html` is all that's needed to update the physics playground.
