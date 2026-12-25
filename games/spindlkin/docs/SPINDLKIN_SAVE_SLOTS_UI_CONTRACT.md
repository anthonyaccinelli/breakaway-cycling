# Spindlkin homepage save-slot integration contract

The owner will supply the new 1920×1080 homepage SVG. Do NOT alter the original Illustrator art or invent replacement home graphics. The game engine exposes all actions needed for New Game, Continue, Load Game and a three-slot selector.

## Intended flow

- **New Game:** Show three slot choices; an occupied slot requires a separate confirmation step. Only pass the explicit overwrite flag after the player confirms. A backup of the replaced file is stored locally first.
- **Continue:** Reopen the last-played game file, then Route/Devices, without auto-starting a ride. A pending real ride recovery takes priority and blocks switching.
- **Load Game:** List Slot 1 / Slot 2 / Slot 3 with the saved date, Buddy, discovered-species count, and egg count. Disable empty slots. The controller restores the chosen snapshot and reloads the game modules before entering Route.
- **Automatic save:** The existing game still writes its established progress keys. The current slot mirrors these keys periodically and on pagehide.
- **Legacy migration:** Existing collections, XP, Buddy and eggs are copied to Slot 1 on initial setup and an original save backup is retained, without deleting or modifying the active keys.
- **Ride separation:** Raw ride history and live recoverable recorder checkpoints stay in IndexedDB and remain separate from the three game slots. No game-slot action may change FTMS resistance, sensor pairings, historical ride files, or the original 170px overlay.
- **Local only:** Slots live in this browser profile and origin. Clearing site data removes local saves; use portable JSON exports for backup. Different Vercel URL hostnames have separate local storage.

## JavaScript bridge exposed by standalone.ts

The API is available as window.spindlkinSaveSlots after initialization:

    const save = window.spindlkinSaveSlots;
    save.list();                   // three occupied/empty summaries
    save.active();                 // active SlotId 1 / 2 / 3
    save.continueGame();           // opens Route (or reloads after switching)
    save.newGame(2);               // new Slot 2, must be empty
    save.newGame(2, true);         // only after explicit overwrite confirmation
    save.loadGame(1);              // loads occupied Slot 1
    save.exportSlot(1);            // V3 portable JSON
    save.importSlot(3, json);      // import into empty Slot 3
    save.importSlot(3, json, true); // import with confirmed overwrite
    save.flush();                  // force active-slot save snapshot

Each row from list() has id, occupied, active, lastPlayed, createdAt, savedAt, discoveredSpecies, ownedEggs and buddyId. On a button action, catch errors and show an appropriately styled notice. New / Load triggers one full page reload and bypasses the welcome layer once; Continue closes the layer without a reload if already on the active slot.

## Acceptance criteria for the new homepage artwork

1. The homepage calls these actions through invisible hit targets rather than changing the gameplay engine or editing progress keys itself.
2. A full slot never gets silently overwritten; an empty slot cannot be loaded.
3. A real recorded ride or unresolved checkpoint blocks all slot changes. Ride history is shared and not reset by New Game.
4. Player backups survive normal preview refreshes. All UI controls must work without a trainer to test the home screen.
5. The new home screen must preserve the authored dimensions, game version build marker, and the stable integration preview origin.
