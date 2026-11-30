<img src="assets/grounded-logo.png" width="128" height="128" alt="Grounded logo">

# Grounded for NovelAI

Grounded adds NPC continuity and scene direction to NovelAI. It tracks who is present, which characters are interacting, what they are doing, and what they have actually learned. It can steer the next continuation toward a specific NPC-to-NPC exchange while leaving the player in control of their own character.

**Current release: 0.3.7-alpha.** See the [changelog](CHANGELOG.md).

## Install

1. Download [Grounded 0.3.7-alpha](Grounded-NPC-Behavior-and-Events-v0.3.7-alpha.naiscript). Use the file's **Download raw file** button on GitHub.
2. In NovelAI, open **User Scripts → Import**. Choose **To This Story** for one story or **To My Account** for all stories.
3. Enable Grounded and open its panel in the story editor. If upgrading, accept the update and keep one Grounded instance active in the story.
4. If you need to paste the script into NovelAI's editor manually, use the complete [editor-only JavaScript](Grounded-EDITOR-ONLY-v0.3.7-alpha.js) in the **Code** tab.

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

## How tracking works

Grounded reads the available narrative and looks for explicit evidence about named characters, actions, and information paths. It stores the resulting scene and event progression with the story's history, so undo and retry can return to earlier state. It adds the current scene, a possible NPC focus, and perception rules to the model's context for the next normal continuation.

Version 0.3.7 keeps this bookkeeping in the panel. The model is asked to write prose and dialogue only. Recognizable bookkeeping from earlier builds is filtered from the model's context when scene tracking is active.

The fallback that extracts names and activities is tuned for straightforward English prose. Group size is a pacing target, and subtle or off-screen facts can be missed if the available text does not establish them. The model still writes the story, so review important decisions and knowledge boundaries as you play.

## Tested models

| Model | Live Text Adventure checks |
| --- | --- |
| **Xialong** | Grounded 0.3.7-alpha was tested across three runs in an eight-NPC scene. No new bookkeeping rows appeared, the panel still showed eight characters, and the private code remained assigned to its recipient. Earlier builds also passed player-turn and soundproof-door checks. |
| **GLM 4.6** | Earlier 0.3.x builds were tested live for player control, private knowledge, scene tracking, and soundproof isolation. The 0.3.7 output cleanup has been tested locally, with the latest live pass performed on Xialong. |

The 0.3.7 build passed 61 local checks covering script behavior, settings, history, tracking, NPC knowledge, and output cleanup.

## License

Copyright © 2026 Adam Sas. Distributed under the [PolyForm Noncommercial License 1.0.0](LICENSE).
