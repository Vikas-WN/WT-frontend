# WebTrak UI identity

Colours, type, sizes and parts are in [design/DESIGN_SYSTEM.md](design/DESIGN_SYSTEM.md). Use `WebTrakBrand` for the name and blue fan, or `WebTrakMark` for just the fan. Both use the same three theme colours and need no frame.

- Knot remains blue with gold loops. Its SVG is shared by the interactive pet, loaders, and error states. Preserve all moods, seasonal accessories, pointer tracking, drag behavior and reduced-motion support.

## Profile cover

Personal, directory and colleague profiles share a compact WebKnot cover. The purple photo fills the available width. The browser draws the slogan and the company mark separately to keep them sharp on high-density screens. The loading shell reserves the same space. Below 560px of card width the caption moves up to clear the wordmark and avatar.

## Companions and motion

The picker in Settings and the companion menu share six static portraits. The live vector companion handles walking, gaze, dragging, sleep and celebrations. Keep the movement inside the workspace, clear of the navigation rail. Respect reduced motion for both automatic movement and interactions. Keep speech bubbles and floating chat controls out of the workspace.

Right-click, long-press or press Shift+F10 with the companion focused to open the controls. Movement pauses while the menu is open. Escape closes it. Choose **Pin here** to stop wandering and drag to move the pin. The browser remembers the relative position across reloads, screen sizes and sidebar changes. **Let wander** restores automatic walks. Select a portrait in Settings to bring back a hidden companion.

## Responsive navigation and live counts

The sidebar and header share `.wt-header-row`, a 56px row plus the device's top inset. Home shows the brand once. Other pages show the section when there is room and keep the current page visible first.

The button beside the page name switches between a 232px sidebar and a 60px rail of icons with tooltips. The device remembers the width and closed groups. Below 1024px the same spot opens a drawer. Escape closes it and returns focus to the menu button.

When search is enabled, use the field, the magnifying glass on small screens, or Cmd/Ctrl+K. The dialog keeps keyboard focus until it closes. Sidebar links prepare their route after a short hover or keyboard focus.

Successful API writes announce a data revision. Active badge queries and Home updates refresh after writes, navigation and cross-tab changes. Counts also refresh on focus and every 30 seconds. Unread notifications clear when read; approval and overdue counters represent unresolved work, so viewing a page does not erase those counts.

## Suggested next engagement features

1. **A personal Today queue:** combine upcoming meetings, overdue learning, pending approvals and unfinished time entries; each item opens the exact action.
2. **Peer recognition:** a small, optional kudos card tied to a project milestone, with recipient control over public visibility.
3. **Focus sessions:** a quiet timer connected to a selected project, with an explicit review before adding logged time.
4. **Team rituals:** opt-in weekly check-ins, lightweight polls and celebration RSVPs rather than competitive employee rankings.
5. **Personalized shortcuts:** let users pin frequent actions and arrange their own Home cards; preserve their layout across devices through preferences.
