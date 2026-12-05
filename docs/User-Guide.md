# Grounded — illustrated development guide

For **Grounded 0.5.3-alpha**. This illustrated guide covers the public alpha release, including experimental response checking. See the [release notes](../CHANGELOG.md) for changes and the [verification report](TEST-REPORT.md) for known limits.

## 1. What Grounded does

Grounded supplies continuity and NPC direction to NovelAI. Its panel follows people, interactions, activities, individual knowledge, story time and optional places. It asks NPCs to have their own goals while preserving the player's next choice.

The world advances when you submit a normal continuation. Grounded does not run a real-time simulation while you are away. A selected focus or event is a direction for the model, not proof that the action occurred. Scene recognition uses explicit English narrative evidence and can miss ambiguous language.

## 2. Install or update

1. Download the complete [importable script](../Grounded-NPC-Behavior-and-Events-v0.5.3-alpha.naiscript). Do not copy a partial preview.
2. Open NovelAI's right sidebar, choose **Advanced → Edit User Scripts**, and select **Import**. The account menu also has **User Scripts**.
3. Choose **To This Story** for a trial in one story. **To My Account** makes the script available across stories. Keep development trials in a separate story.
4. If updating the same script in the same scope, choose **Replace**. Check the displayed current/imported versions first.
5. Enable the script. Its log should show **[Grounded 0.5.3-alpha] Ready**.
6. Open **Grounded** above the DO/SAY controls. Settings are saved for the current story.

![Story time in the Grounded panel during the fictional audit](images/Grounded-guide-overview.png)

*Actual NovelAI interface using fictional audit data. The test report identifies which build revisions received each live check.*

For manual repair, replace the entire Code tab with the [editor-only JavaScript](../Grounded-EDITOR-ONLY-v0.5.3-alpha.js), check its final version sentinel, and update the Info version to match. Do not mix an import manifest with a partial code fragment. Keep a story backup before changing scripts or rebuilding stored state.

## 3. Start a Text Adventure

Create the story as **Text Adventure** from the beginning. Use a separate story for Storyteller experiments instead of repeatedly changing the mode of one test narrative.

Write a short opening that establishes a place and observable NPC activity:

```text
[Location: Meridian Hotel — Reception Hall]
[Time: 2026-12-24 23:50 UTC+02:00]
Mara waits by the refreshment table. Lena arranges tickets.
Soren folds programs beside Lena. Nora carries a tray of glasses.
Vera and Dorian work in the separate security office.
The office's closed, intact soundproof door has no audio connection to the hall.
```

In **Detailed settings → Character & world notes**, enter your protagonist under **Player-controlled character name(s)**. Use commas or semicolons for multiple controlled names. This excludes those names from NPC focus and strengthens the player boundary. Other character notes are optional; you do not need to maintain a knowledge ledger manually.

Use **DO** for your actions and private thoughts, **SAY** for spoken words, and an empty continuation when only the NPC/environment side should advance. Explicitly distinguish thought from speech when both appear in an action. Earlier player dialogue is history, not permission for the model to invent another utterance.

## 4. Read and refresh the scene tracker

Expand **Scene tracker**. The heading identifies the tracked place and present count; the cast lists last evidenced activity and interaction. **Character focus in group scenes** accepts 2–12. A focus of 12 allows a larger active cast; it does not force twelve people into a small scene or guarantee twelve simultaneous exchanges in each response.

![The scene tracker and its refresh/reset controls](images/Grounded-guide-tracker.png)

Scroll inside the panel to reach the rest of a large cast and its controls:

![The lower cast, offscreen office occupants and tracker controls](images/Grounded-guide-tracker-controls.png)

| Control or label | Use it for |
| --- | --- |
| Refresh scene tracker | Reread current story evidence after manual edits, or populate an empty tracker without generating. |
| Clear scene tracker | Clear derived cast, groups, focus and tracked knowledge at this history point. This does not erase the story. |
| Change next NPC focus | Choose another eligible NPC focus for the next continuation. It does not generate immediately. |
| Who knows what | Inspect information assigned to individual NPCs; a missing entry does not establish that the model knows nothing about that person. |
| Present / away | Last recognized presence in the tracked scene, not a live location service. |

A name mentioned in quoted dialogue is not automatically present. Explicit separate/remote room activities are kept away from the local scene. Another table or corner within the same room does not by itself mean departure. Ambiguous spatial descriptions still require clear narrative evidence.

Unnamed people can use descriptive temporary identities such as an unknown man, woman or stranger. They do not need Lorebook profiles. A later explicit introduction can establish a proper name. Ambiguous strangers may not be safely matched across places; temporary identities are not persistent named-character archive entries.

If the tracker is wrong, correct the narrative and refresh. **Exclude non-character names from the tracker** is an optional fallback for recurring false names. It does not designate a player or grant knowledge.

## 5. Knowledge, perception and the experimental reply check

**Prevent metagaming · automatic knowledge rules** separates author/Memory/Lorebook facts from what each NPC actually learned. It considers presence, attention, distance, barriers and credible messages. A later arrival does not grant earlier conversation access. A closed intact soundproof door passes no sound. Established supernatural senses need their own range and conditions.

Broad information stays broad: knowing that someone worked in hospitality does not establish that they were a chef or bodyguard. A private DO thought is not spoken disclosure. Individual corrections are available under Character & world notes when needed, but normal use does not require filling them in.

![Knowledge checking and held-reply controls in Detailed settings](images/Grounded-guide-knowledge.png)

**Reply checking & token use → Extra model checks · optional** is off by default. Updating an older default-on copy requires a fresh opt-in; later explicit choices persist. Economy mode keeps configured knowledge/player guidance without an extra model request. Enabling the checker adds a GLM 4.6 request even when Xialong writes the story. It checks unsupported knowledge and newly invented player speech/actions. The illustration above shows the earlier control position.

The response is buffered while this runs. A supported reply is released; a minimally repairable problem can receive exact replacements. When the remaining input allowance is too small, older story evidence is shortened (keeping your background notes and the latest exchange) so the check still fits. If even the shortest check does not fit, or output allowance runs out mid-reply, the reply is inserted with a visible "not checked" warning instead of being lost. If the check fails or cannot produce a safe minimal edit, the proposed reply is withheld.

If the story does not gain a reply, inspect the persistent notification and choose **View held reply** under Reply checking & token use. The dialog shows the latest held draft, which you can edit, then **Check again and insert**, **Insert without checking** (added to the end of the story) or **Discard held reply**. Nothing is inserted without one of these choices. A newer held reply replaces the previous held slot. Failed persistent storage leaves only a current-session copy, so copy needed text before closing that session. Cancelling a generation can also leave a partial held draft. When strict mode stops before starting because allowance is too low, no new draft has been generated. Wait for allowance or switch extra checks off for economy mode.

Checking costs an additional script-generation request and delays display. NovelAI applies separate script input/output allowances; repeated requests can exhaust them. Do not repeatedly press Send while a request is pending. Turning off checking restores ordinary output streaming; turning off knowledge boundaries or pausing Grounded also bypasses this gate.

This is a model-based check, not a guarantee of perfect knowledge isolation or player control. It can miss a problem or alter/reject legitimate wording. It checks new output and does not rewrite earlier accepted story text. See the [actual results and remaining failures](TEST-REPORT.md).

## 6. Follow days, dates and time zones

**Story time** displays the calendar date/weekday when known, relative Story day, local clock, explicit UTC offset and recognized elapsed time. Story day starts at 1 unless an established day number or manual anchor changes it.

Establish time naturally or with a header:

```text
[Time: 2026-12-24 23:50 UTC+02:00]
Ten minutes later, the hall clock reaches midnight.
The following morning, the staff return to the hall.
One year later, the hotel hosts another reception.
```

Supported transitions include explicit intervals, next/following days and mornings, overnight, midnight and calendar month/year jumps. Calendar arithmetic handles year boundaries and leap days. An unknown starting date remains unknown. A date-only transition can establish a day boundary without inventing an exact number of elapsed hours.

Grounded does not add a fixed minute count to every reply. A zone-only conversion preserves the same instant and elapsed duration. UTC/GMT mean zero offset. A region name is a label, not an automatic daylight-saving database: supply the correct offset and change it when needed.

| Control | Effect |
| --- | --- |
| Refresh story time | Reread narrative evidence while preserving the applicable manual anchor. |
| Set a time anchor → Set story time | Establish/correct day, date, time or offset. Blank fields retain current values; saving starts a new elapsed baseline. |
| Rebuild from story text → Rebuild story clock | Replay the narrative and replace manual anchoring at the current history point. Useful after editing older jumps or updating the parser. |

Long skips expire unconfirmed presence and old tasks/conversations while retaining individual knowledge. The clock does not invent skipped events, ages, relationships or offscreen disclosures. Unsupported temporal wording may require an explicit anchor.

## 7. NPC initiative, events and relationship pacing

Choose **Quiet**, **Balanced**, **Active** or **Busy** to adjust initiative/event pacing, then tune the detailed controls if needed. **Living world · independent NPC activity** lets the model develop plausible NPC tasks and interactions independently of random-event rolls. It still develops only during a generated continuation.

**Random events** has its own switch. The panel reports why it is off, cooling down or ready. Chance, quiet-turn cooldown, categories and stakes constrain event directions. **Request event next** queues one direction for your next normal continuation; **Cancel event request** clears it. Neither button generates text.

**Prevent long event droughts** bounds eligible quiet stretches. With 30% chance and a three-turn cooldown, a direction is supplied no later than the seventh eligible completed continuation. At 0%, automatic events remain off. A requested event can bypass chance/cooldown once, but not disabled categories or stakes restrictions. A held, cancelled or control-only reply does not consume normal completed-response progress.

**Realistic NPC behavior** asks for independent goals, limits, refusal and consequences. **Gradual relationships · no instant romance** works separately: courtesy, gifts, fame and performance do not automatically create love. **Established romance only** preserves existing relationships while blocking new romantic partners. These are instructions and checks around generation, not a relationship simulation with guaranteed outcomes.

Violence intensity and **Allow new lethal outcomes** are separate controls. Lethal outcomes require the appropriate violence level. The presets do not establish consent, erase injuries or give the protagonist plot armor.

## 8. Store NPC state in the Lorebook

Expand **NPC Lorebook archive** and choose **Enable NPC Lorebook archive**. Grant the script's Lorebook-editing request if you want this feature. **Sync NPC archives now** updates recognized state after manual source changes. **Pause NPC archive** stops archive synchronization without pausing all of Grounded.

Managed state entries are disabled for normal keyword activation. They are storage, not a second universally shared character biography. Active focus uses at most 12 NPCs; additional recognized named people can remain archived. Authored profiles stay separate. Removed/reverted source state becomes inactive so redo can restore it. Temporary unnamed identities are excluded from persistent named archives.

## 9. Use POIs and the visual map

Enable **POI map & places** when you want location management. The map is story-independent: use modern rooms, fantasy settlements, spacecraft or custom place types. It is an author aid; inspecting a hidden place does not teach it to NPCs or move the player there.

![A map sheet with fictional locations and editable markers](images/Grounded-guide-map.png)

*The bundled sample image was imported through the local-file picker. Fictional hotel locations were positioned manually for demonstration; the background does not establish their geography.*

Use **Add a place** in the visual map for everyday additions. Select a place to inspect or edit it. Drag a marker to reposition it; Escape cancels a drag. Keyboard movement and explicit percentage coordinates are available. Map zoom changes the view, not travel time.

For an external map, choose **Import map image**, import a local PNG/JPEG/WebP, and place the markers yourself. Grounded does not automatically identify locations or paths from image pixels. The alpha release allows up to 8 MiB per image and 12 MiB combined across up to eight sheets; one 3.09 MiB PNG passed live import and reload, while the maximum limits remain untested. **More map options → Try sample map** provides a built-in starting point.

Advanced place/route fields can record aliases, hierarchy, travel notes, access and individual knowledge scopes. Routes are explicit connections, not automatic pathfinding or time advancement. Hidden author places remain distinct from NPC-accessible knowledge.

**Export map layout JSON** saves sheets, positions and embedded backgrounds. Importing that JSON restores visual layout with place-name references; it is not a complete story or Lorebook backup. Story Undo/Redo restores source-derived places/routes; visual positions are author layout and have separate map-edit history. Use a full native .story export for a complete story backup.

Optional POI Lorebook storage edits only Grounded-managed entries. Existing authored places are not a free target for cleanup or rewriting.

## 10. Pause, history and troubleshooting

**Pause Grounded for this story** stops its generation guidance and response checking for that story. It does not uninstall the script or delete saved data. Undo/Redo and Retry follow narrative history; map layout has its own author-edit behavior.

| Symptom | First action |
| --- | --- |
| No tracked scene | Add explicit NPC activity, then Refresh scene tracker. Verify Grounded is enabled and unpaused. |
| Wrong people or stale activities | Correct the current source, refresh, and check explicit place/skip evidence. Use exclusions only for persistent false names. |
| Player dialogue/action was invented | Set controlled names, use the intended DO/SAY mode, keep checking enabled, and report the exact new passage. No build promises perfect model compliance. |
| Reply seems missing | Wait for completion, inspect knowledge-check status, then View held reply. Do not confuse a visible Send control with finished script callbacks. |
| Clock is wrong | Establish an explicit anchor; rebuild after editing older time evidence. Do not expect automatic IANA/DST conversion. |
| No random events | Check the switch, nonzero chance, cooldown, enabled categories and status. Request event next queues a direction but does not guarantee its realization. |
| Archive/map will not save | Check permissions and the visible error. Export needed data before closing a session with failed persistent storage. |
| Initialization syntax error | Reimport the complete file or replace the entire editor body. Do not paste only a selected range or leave a partial comment. |

When reporting a problem, include Grounded version, main model, Text Adventure/Storyteller mode, the relevant setting, your last submitted input and the offending new output. Use fictional/redacted examples rather than private story exports whenever possible.
