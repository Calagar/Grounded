# Changelog

## 0.5.0-alpha

- Add an opt-in, story-local **POI map & places** panel that accepts arbitrary Unicode names and free-text place types across fantasy, modern, science-fiction and other settings.
- Discover explicit Location/Place/POI/Route headers and eligible authored Lorebook place entries. Keep authored entries unchanged. Never infer a route from a scene change alone.
- Add searchable place buttons, connected-place inspection, editable aliases, parent, notes, status, hidden flags and named knowledge scopes. Add one-way/two-way routes, access conditions and descriptive travel costs, including fictional units.
- Keep map selection and destination pins separate from movement, story edits and the story clock. Retain the current scene from the source narrative or an explicit author override. Record supported last-observed NPC evidence without claiming live positions.
- Exclude hidden map data from automatic context. Supply only a short current-place reference and eligible nearby facts scoped to named active characters; never paste the whole map into context.
- Rebuild automatic records on reload, history navigation and normal continuation boundaries. Persist manual map definitions separately, with 12-step map edit undo/redo, stable rename aliases, removal and restoration controls.
- Add optional, permission-controlled **Grounded Places** Lorebook export. Managed records remain disabled for automatic activation; removed sources become inactive records and retain stable IDs for restoration.
- Add local runtime checks for genre/Unicode independence, explicit connections, privacy, observations, UI callbacks, rename/history persistence, story isolation, authored-entry preservation and map-only context. No additional generation calls are introduced.
- In a separate NovelAI test window, verify a mixed-setting map, populated place/route editors, stable rename connections and aliases, destination pins, map edit undo/redo, actual disabled Lorebook archives, automatic source removal/restoration through story Undo/Redo, and persistence after page reload. No model generations are used for these interface checks.

## 0.4.0-alpha

- Add an opt-in **NPC Lorebook archive** with stable, per-character state entries in its own category. Preserve authored profiles.
- Separate the 2–12 active focus from the larger tracked cast. Keep managed entries storage-only and supply only active compact scene rows to context.
- Synchronize from narrative evidence after completed continuations, history navigation, reload and before a normal continuation. Add manual synchronization and pause controls.
- Keep reverted or removed people as inactive archives. Reuse the same entry IDs when restored. Scope recorded knowledge to the actual recipient and exclude the configured player and tracked location names.
- Check a 14-NPC fixture with 12 active context rows, stable identities through edits and history changes, reload, permission denial, authored-profile preservation and private knowledge locally.
- In a separate NovelAI test window, grant the archive permission and verify 14 actual Lorebook state entries with 12 active characters. Verify both scripts start successfully without model generations. Manual NPC synchronization refreshes the story clock before recording snapshot time.

## 0.3.9-alpha

### Calendar jumps and elapsed-time continuity

- Recognize explicit English jumps in weeks, months and years, compound durations such as “a year and six months”, transitions after scene headers and paragraph breaks, and headers such as `[Time skip: 1 year]`.
- Use calendar arithmetic for months and years when a date is known, including leap days and month-end clamping. Without a date, retain calendar duration without inventing an exact day count or fictional calendar length.
- Show accumulated elapsed time and the latest explicit transition in the panel. Include both in generation context and mark the transition as already applied. Instruct the model to preserve the new timeline without inventing player choices or off-screen developments during a skip.
- Save manual clock refreshes. Add **Rebuild from story text → Rebuild story clock** to reparse older jumps after an update or edit. Rebuilding replaces manual anchors at the current history point, while ordinary refresh preserves them.
- Check calendar arithmetic, quoted/future-time exclusions, paragraph transitions, unknown-date years, repeated refresh, edits, undo, legacy-clock rebuilding and the generated context locally. No additional live model generations are included in these checks.
- In a separate Chrome window and a new eight-NPC calendar fixture, verify that 2024-02-29 plus one year, one month and two weeks becomes 2025-04-11 with 407 elapsed days. Confirm that refresh, rebuild and page reload retain the same result. No model generation was used for this interface check.

## 0.3.8-alpha

Publish the recent fixes under a distinct version so installed copies can be identified and updated. The script ID and saved settings keys are unchanged.

Remove the superseded 0.3.7 download files from the default branch. The previous files remain available in Git history.

### Streaming, player boundary and tracker controls

- Clarify the player boundary after a GLM report of invented movement and an apology. Finding an NPC does not authorize approaching or addressing them; story history and Continue/Retry do not authorize a new player turn. Short continuations and silence are allowed. This instruction revision passed local checks and the NovelAI parser; it has not received an additional live generation test.
- Preserve each incoming response part and the matching token metadata when filtering internal state reports. Ordinary text parts are passed through, including names split across parts such as “J” and “ohn”.
- Include the configured player name in the final player-control instruction, exclude it from the NPC tracker and focus, and keep the player boundary active in knowledge-only configurations.
- Save refreshed tracker data and add **Clear scene tracker**. Clearing persists at the current history point and prevents older story text from immediately repopulating the tracker. New continuations can build a fresh cast.
- Exclude sentence words such as “No” and “Nothing” from inferred NPC names so phrases such as “No knock” cannot occupy a cast slot. Existing entries are removed when the tracker reloads or refreshes.
- In three live continuations in an eight-NPC story (two GLM 4.6 and one Xialong), names stayed intact, the test code remained private, and no new voluntary player actions or dialogue were added. Verify clear/reload persistence and manual refresh in the NovelAI interface. Correct a false “No” cast entry found during the test without additional generations.
- Verify output-array offsets, token metadata, partial-marker flushing, tracker rebuild and clear/reload with local regression checks. The stronger player instruction still depends on the generation model following it.

## 0.3.7-alpha

### Story time update

- Add a **Story time** panel for local time, date, numbered story days and explicit elapsed minutes.
- Read supported scene headers and English time transitions. Handle midnight, year changes and explicit UTC-offset changes.
- Add manual time anchors and a refresh button. Preserve history-aware state, and avoid counting a transition twice on refresh.
- Keep region names as labels and support explicit UTC offsets. Daylight-saving offsets require manual adjustment.
- Verify calendar calculations, edited transitions, repeated refresh and undo locally, and confirm script startup and panel controls in NovelAI.

### Scene tracker fix

- Populate a previously empty tracker from the recent story after scripts load, when starting a normal continuation and when restoring history with no saved cast.
- Add **Refresh scene tracker** to read the current story on demand.
- Recognize common past-tense actions, named visible reactions and interjections such as “Shion, however, takes a step.”
- Verify fresh eight-character detection locally and three named characters in the live user's scene, with no extra generations.

### Context and script export update

- Shorten overlapping instructions while retaining per-character knowledge, sound isolation, player control, NPC initiative, and ongoing consequences.
- In local GLM-4.6 tokenizer measurements, reduce the default context preview from 3,327 to 888 Grounded tokens and an eight-NPC fixture with a soundproof door from 3,958 to 1,201.
- Package the import and Code-tab files as compact JavaScript with a line-comment license footer. The refreshed download keeps the existing script ID and version.
- In three live runs of the compact build, the test code stayed private and the player kept control. One of the two Xialong runs inferred unsupported access to the code. The new code did not appear in the knowledge panel. The GLM 4.6 run showed no observed knowledge leak.

### First public release

#### Added

- Story-scoped scene tracking for presence, conversation groups, ongoing activities, and NPC-specific knowledge with provenance.
- A group-scene focus target of 2–12 characters, with eight by default, and a rotating NPC pair that can initiate an exchange or shared task.
- A **Scene tracker** panel with the current cast, **Change next NPC focus**, and a **Who knows what** section.
- Independent NPC tasks, searches, contact and messages, and 35 optional event templates.
- Four world profiles, per-story pause, collapsible settings, and controls for event cadence, violence, and relationships.

#### Fixed

- Keep scene bookkeeping out of the narrative. Grounded no longer requests state rows from the model, and recognizable older rows are excluded from the model's story context.
- Update the controls affected by **Brutal realism** without rebuilding or closing the entire panel.
- Reserve player dialogue and voluntary actions for the player. End the continuation at the next player decision.
- Keep private thoughts and conversations with their actual recipients and witnesses. Preserve full sound isolation for closed, intact soundproof barriers.
- Reject pronouns and words such as “neither” as candidate NPC names when extracting characters from prose.

#### Verified

- 61 local checks passed.
- Three live Xialong runs on 0.3.7-alpha produced clean continuations in an eight-NPC story. The tracker still showed eight characters and kept the private code scoped to its recipient.
- Both GLM 4.6 and Xialong passed live player-control, private-knowledge, and acoustic-isolation checks on earlier 0.3.x builds. The final bookkeeping change was tested live on Xialong.
