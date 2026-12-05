# Changelog

## Unreleased — fixes

- Reply check: shorten older story evidence to fit the remaining input allowance instead of withholding the reply. If the check still cannot fit, or output allowance runs out mid-reply, insert the already generated reply with a visible "not checked" warning.
- Held replies: View held reply can now check the (editable) draft again and insert it, insert it without checking, or discard it.
- Story clock: place names in `[Location:]`, `[Place:]`, `[Scene:]`, `[POI:]` and `[Route:]` fields are no longer read as times ("Midnight Diner", "Night Owl Club", "Gate 3 pm").
- Story clock: an earlier wall-clock header without a date (23:00 → `[Time: 07:00]`) moves to the next day instead of running the clock backwards.
- Story clock: recognize "Twenty-five minutes later", "An hour and a half later" and "Two and a half hours later".
- Maps: fit portrait images by height instead of rejecting them (for example 1300×1400), and read JPEG dimensions after large EXIF/ICC/XMP metadata.
- Share the current story clock with Resonance through script messaging (script storage is separate per script). Requires Resonance Native Bridge 0.9.5-alpha.
- Context hooks no longer throw when no Grounded run is active and the host sends no continuity ID.
- Build: work after a version bump and update every version string from the earlier build. `npm test` no longer rewrites `docs/LOCAL-TEST-RESULTS.json`; use `npm run test:report`.

## 0.5.3-alpha — token-check hotfix, 2026-12-04

This in-place hotfix keeps the version and download filenames unchanged.

- Make the extra reply checker opt-in, with economy mode as the default after updating from older default-on copies. Configured knowledge and player guidance continue without a separate review request.
- Check script output allowance before starting a strict turn and again before reviewing it. Fit the request to available tokens and estimate uncached input using the actual review model.
- Show a persistent explanation if a strict turn cannot start or a proposed reply is held. Keep the saved draft under Reply checking & token use → View held reply.
- Move the optional checker and its status beside the main controls. The existing scene tracker and map remain unchanged.

## 0.5.3-alpha — 2026-12-04

This release promotes the tested 0.5.3-dev.3 implementation with an alpha version label. The previous public release was 0.3.9-alpha. Script identity and existing storage keys remain unchanged.

### Added

- An experimental, separately configurable reply check for NPC information access and player control. New prose is buffered for one additional GLM 4.6 review request, then released, minimally corrected through validated exact edits, or retained as a held draft for author review. The extra request adds allowance use and display latency.
- Individual knowledge/perception guidance distinguishes private author facts, internal thoughts, actual disclosures and broad versus specific information. Closed soundproof spaces and private music remain separate from audible sources.
- Story day, weekday, full calendar date, local time and UTC-offset display; partial manual anchors and clearer elapsed-time evidence. Midnight, next-day, overnight and long-skip handling preserve unknown dates and expire stale presence/tasks where supported.
- Optional NPC Lorebook state archives, with a 2–12 active focus target and inactive historical records. Managed archive entries stay disabled for ordinary keyword activation; authored character entries remain separate.
- POI/place and explicit-route tracking, optional managed place archives, visual map sheets, local PNG/JPEG/WebP backgrounds, draggable/keyboard-adjustable markers, quick place editing and layout JSON backup/restore. Maps work with arbitrary story settings and custom place types.
- Event status, manual request/cancel controls and a drought guard to avoid long waits for a direction. Gradual relationship pacing and established-romance-only controls are independent of realism.
- A detailed English [illustrated guide](docs/User-Guide.md), public runtime tests and a [verification report](docs/TEST-REPORT.md).

### Fixed and improved

- Preserve a persistent JSX map mount while controls/details update, addressing missing mount callbacks during dragging and editing. Geometry changes cancel an uncommitted drag.
- Raise image limits to 8 MiB each / 12 MiB combined, retaining dimension and aspect-ratio checks. A 3.09 MiB PNG passed actual import, save and reload.
- Give unnamed people descriptive temporary identities; reject reported false names such as Please, We'll, Just and Got while retaining legitimate names such as Will, May and Grace. Support clearer shared actions, separate rooms and paired returns.
- Improve player-boundary instructions for repeated speech, assumed acceptance, unsolicited actions and DO/SAY handling. Narrow reply checking to reduce unnecessary changes to ordinary NPC reactions.
- Correct reactive preset/focus controls, tracker reset behavior, clock/offset arithmetic and conditional or recalled information being mistaken for new knowledge.
- Keep accepted prose authoritative for scene/event progression. Hold review failures without silently releasing unchecked text, retain the latest unresolved draft, and ignore late results after history navigation.

### Alpha notes

Local verification: 14 suites / 107 reported groups and the cached NovelAI parser pass. Scoped GLM/Xialong observations, map interactions and image reload tests are described in the report. Earlier player-action misses and overcorrection remain relevant limitations; the model is not guaranteed to follow every boundary. Maximum combined image storage and unrestricted prose understanding are not established. The alpha label reflects these limits.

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

