<img src="assets/grounded-logo.png" width="128" height="128" alt="Grounded logo">

# Grounded for NovelAI

Grounded adds NPC continuity and scene direction to NovelAI. It tracks who is present, which characters are interacting, what they are doing, and what they have actually learned. It can steer the next continuation toward a specific NPC-to-NPC exchange while leaving the player in control of their own character.

**Current release: 0.4.0-alpha.** This update adds an optional persistent NPC Lorebook archive, up to 12 active NPCs with additional tracked characters stored separately, and history-aware state synchronization. See the [changelog](CHANGELOG.md).

## Install

1. Download [Grounded 0.4.0-alpha](Grounded-NPC-Behavior-and-Events-v0.4.0-alpha.naiscript). Use the file's **Download raw file** button on GitHub.
2. In NovelAI, open **User Scripts → Import**. Choose **To This Story** for one story or **To My Account** for all stories.
3. Enable Grounded and open its panel in the story editor. If NovelAI offers to update an existing copy, accept the update and keep one Grounded instance active in the story.
4. To update an existing copy manually, replace the entire **Code** tab with the complete [editor-only JavaScript](Grounded-EDITOR-ONLY-v0.4.0-alpha.js). Check that the final line is `// GROUNDED_FULL_SOURCE_END: 0.4.0-alpha` before saving. Also set **Info → Version** to **0.4.0-alpha**. Look for `[Grounded 0.4.0-alpha] Ready.` in **Logs** after saving.

Grounded is a native NovelAI script. It requires no browser companion, API key, or extra model calls.

## Features

| Feature | What it does |
| --- | --- |
| **Larger scenes and NPC initiative** | Set a focus target of 2–12 characters, with eight by default. Grounded can steer a pair of existing NPCs toward a brief exchange or shared task while other groups continue in the background. |
| **Scene tracker** | Shows present and absent characters, inferred conversation groups, ongoing activities, and the next NPC pair. Use **Change next NPC focus** to offer the model a different pair. |
| **Who knows what** | Shows information recorded for individual characters and how they learned it. Private thoughts and conversations stay scoped to established witnesses or recipients. A closed, fully soundproof boundary blocks speech, muffled voices, and knocks from the other side. |
| **Living world and optional events** | NPCs can pursue independent work, search, contact one another, and send or receive messages through credible channels. Thirty-five optional event templates apply the selected cadence, categories, and stakes. |
| **Character continuity** | Guidance carries established emotions, relationships, injuries, obligations, and consequences forward from the supplied story context. NPCs act on their own motives and information. |
| **Player control** | The user supplies the player character's dialogue and voluntary choices. Grounded directs the model to stop the narrative when the next decision belongs to the player. |
| **Story-specific controls** | Choose Quiet, Balanced, Active, or Busy, pause Grounded for one story, or expand the detailed settings. The panel includes event pacing, violence and consequences, relationship options, and optional context notes. |
| **Story time** | Track explicit dates, local times, numbered story days and elapsed-time transitions. Set a manual time anchor and UTC offset, refresh from the story, and keep the clock aligned with history. |

## NPC Lorebook archive

Open **Grounded → NPC Lorebook archive → Enable NPC Lorebook archive** and allow **lorebookEdit**. This is opt-in and saved separately for each story. Enabling sets the scene focus target to 12; you can adjust it afterward. The focus is a pacing target, not a model capacity guarantee.

Grounded creates one state entry per recognized NPC in **Grounded NPC States**. Each record contains inferred presence, active focus, conversation group, activity, a story-clock snapshot and individually sourced knowledge. It does not invent a biography, emotions or relationships. Your authored character profiles are unchanged.

The archive can retain up to 256 recognized NPC states in a scene snapshot. Only the most recently evidenced present characters, up to the configured 2–12 focus target, are included as compact scene rows. Managed Lorebook state entries stay **disabled for keyword activation**: they store data without loading every archive or duplicating private knowledge in context. Their disabled appearance does not mean synchronization is off.

Synchronization runs after completed continuations, on undo/redo/retry/history jumps, on script reload and before the next normal continuation. Use **Sync NPC archives now** after manual text edits. Current state is rebuilt from the narrative; removed or reverted characters remain inactive archives so redo can restore them. **Pause NPC archive** stops automatic updates for this story.

NPC detection uses explicit English narrative evidence and can need correction. Configure the player name to exclude the player. A tracked location is not evidence that an absent NPC is currently there. Lorebook storage strengthens continuity; it does not guarantee that the model respects player control or knowledge boundaries.

## Story time and time zones

Open **Grounded → Story time** to see the current date or story day, local time and UTC offset. **Refresh story time** rereads the story. The clock advances when a supported transition establishes elapsed time. The panel also shows accumulated elapsed time and the latest recognized transition. These are supplied to the model as already applied, so a year-long skip remains part of the current timeline.

Supported transitions include `One year later,`, `A year has passed.`, `After a year and six months,`, `Two weeks later,`, and `[Time skip: 1 year]`. Transitions can follow a scene header or start a new paragraph. Calendar months and years use the known date, including leap days and month-end clamping. If no date is established, Grounded retains the calendar duration instead of assuming 30-day months, 365-day years, or a fictional calendar.

Other supported examples include a scene header such as `[Location: Depot | 2026-12-31 | 23:50 UTC+02:00]`, a transition such as `Twenty minutes later, Mira returns.`, and a fictional header such as `[Festival | Day 2 | Morning]`. Refreshing the same text keeps the elapsed time stable. Changing only the offset, for example `[Time zone: UTC-05:00]`, converts the local time while preserving the instant.

To supply or correct the time, open **Set a time anchor**, enter the date as **YYYY-MM-DD**, local time as **HH:mm** and an offset such as **+02:00**, then press **Set story time**. A region name can be recorded as a label. Enter the appropriate offset when daylight saving changes. Region labels such as **America/New_York** do not calculate daylight saving automatically.

After updating from an older clock parser or editing older time jumps, open **Rebuild from story text → Rebuild story clock** to reparse the whole narrative. This replaces manual clock anchors at the current history point and leaves story text unchanged. Ordinary **Refresh story time** preserves anchors and saves its result.

Unknown dates and times stay unspecified until the story or a manual anchor establishes them. Time parsing supports explicit English transitions and numeric headers. Dialogue, future plans and references such as “one year ago” do not advance the clock. General recaps, Memory or Lorebook entries, and unsupported phrasing can require a manual anchor. The clock does not calculate character ages, relationship changes or events during a skip. The clock adds a short continuity instruction to the generation context. The new panel and script startup were checked in NovelAI, and the calendar calculations were tested locally.

## How tracking works

Grounded reads the available narrative and looks for explicit evidence about named characters, actions, and information paths. It stores the resulting scene and event progression with the story's history, so undo and retry can return to earlier state. It adds the current scene, a possible NPC focus, and perception rules to the model's context for the next normal continuation.

When a story has no stored cast, Grounded reads its recent text after loading to populate the tracker. **Refresh scene tracker** rebuilds and saves the tracker from the recent text without generating. **Clear scene tracker** empties the cast, groups, focus and recorded knowledge for this point in story history. After clearing, new continuations rebuild the cast. Use Refresh to reread the existing story explicitly. Both controls wait until generation finishes.

Enter the player character's name under **Detailed settings → Character & world notes → Player-controlled character name(s)**. Separate multiple names with commas or semicolons. Grounded excludes those names from the NPC tracker and focus pairs, and repeats the named player boundary at the end of its context instructions.

Recognition includes past-tense actions, full names, visible reactions and short interjections between a name and its action. In a live check of the earlier tracker fix, refreshing recognized Benimaru, Rimuru and Shion in the current scene, with activities and an NPC focus pair.

Grounded keeps this bookkeeping in the panel. The model is asked to write prose and dialogue only. Recognizable bookkeeping from earlier builds is filtered from the model's context when scene tracking is active.

The fallback that extracts names and activities is tuned for straightforward English prose. Group size is a pacing target, and subtle or off-screen facts can be missed if the available text does not establish them. The model still writes the story, so review important decisions and knowledge boundaries as you play.

## Tested models

| Model | Live Text Adventure checks |
| --- | --- |
| **Xialong** | Two live runs with the shorter prompt kept the secret code and left the player's dialogue and voluntary actions to the player. In one run, an NPC made an unsupported claim about who had access to the code. |
| **GLM 4.6** | One live run with the same input kept the secret code and left the player's dialogue and voluntary actions to the player. |

The eight-NPC tracker retained all eight characters. The new code used for the test did not appear in **Who knows what**. Grounded's visible instructions occupied about **985 tokens** in the live contexts when counted with the GLM-4.6 tokenizer. The NovelAI **User Script** count can also reflect model-specific system text. Long story notes and scene state can increase the context cost.

## License

Copyright © 2026 Adam Sas. Distributed under the [PolyForm Noncommercial License 1.0.0](LICENSE).
