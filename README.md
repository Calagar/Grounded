<img src="assets/grounded-logo.png" width="128" height="128" alt="Grounded logo">

# Grounded — NPC Behavior & Events

**0.5.3-alpha · A native NovelAI script for more consistent Text Adventure and Storyteller scenes.**

Grounded gives NovelAI a compact account of who is present, what NPCs are doing, who is talking to whom, what each person has learned, and how much story time has passed. Optional events and relationship pacing help the world keep moving while you control your own character.

**[Download the script](https://raw.githubusercontent.com/Calagar/Grounded/main/Grounded-NPC-Behavior-and-Events-v0.5.3-alpha.naiscript)** · **[Illustrated user guide](docs/User-Guide.md)** · **[What changed](CHANGELOG.md)** · **[Verification and known limits](docs/TEST-REPORT.md)**

## Install or update

1. Save the complete `.naiscript` file from the download link.
2. In NovelAI, open **User Scripts → Import**. Use **To My Account** for all stories or **To This Story** for one story. From the dashboard, imports go to account scripts.
3. Accept the update to the existing Grounded script. Keep one effective copy enabled; a story-specific copy can override the account version.
4. Save your story and reload its page. Open **Grounded** in the editor toolbar and check for **0.5.3-alpha**.
5. Under **Detailed settings → Character & world notes**, enter your player-controlled character name(s). Set **Character focus** between 2 and 12.

If you update through the Code tab, replace its entire contents with the [editor-only JavaScript](Grounded-EDITOR-ONLY-v0.5.3-alpha.js), set the Info version to `0.5.3-alpha`, and check the final source marker. Importing the complete file is simpler.

No Tampermonkey extension or personal API key is required. Existing script IDs and storage keys are preserved. Export a native story backup before changing scripts or rebuilding stored state.

## What it does

| Feature | How it helps |
| --- | --- |
| Scene tracker | Tracks evidenced presence, exits, activities and conversations. Refresh after manual edits; Clear starts tracking fresh at the current history point. |
| Group scenes | Supports a 2–12-character focus target, smaller conversation pairs and background tasks. Unnamed people receive temporary descriptive identities instead of words such as “Please” or “We'll.” |
| Individual knowledge | Distinguishes author information, private thoughts, witnessed actions and actual disclosures. Broad information such as “hospitality” does not establish a specific former job. |
| Perception and player control | Adds boundaries for distance, closed soundproof rooms, private music, player speech and voluntary player actions. |
| Experimental reply check | Buffers a proposed reply, asks a separate checker about unsupported knowledge or player control, then releases it, applies validated minimal edits, or holds the draft for review. |
| Story clock | Shows weekday, calendar date, relative story day, time, explicit UTC offset and elapsed time. Follows supported midnight, next-day, month and year transitions. |
| Events and relationships | Offers Quiet/Balanced/Active/Busy profiles, event requests, cooldowns and a drought guard. Gradual romance and established-romance-only controls are independent of realism. |
| NPC Lorebook archives | Optionally stores Grounded-managed NPC state and refreshes it with narrative history. Authored character entries remain separate. |
| Places and visual maps | Tracks POIs and explicit routes. Import an image, add sheets, drag markers, edit places and back up the layout as JSON. |
| History and pause | Reconciles supported state with Undo/Redo/Retry. Pause stops guidance and response checking without deleting stored data. |

![Story clock in the Grounded panel](docs/images/Grounded-guide-overview.png)

## A practical first session

Create a **Text Adventure** story in that mode from the start. Establish your location and describe a few NPCs performing clear activities. Open Grounded and refresh the scene tracker. Use **DO** for your actions or private thoughts and **SAY** for spoken words. A normal continuation can leave the player silent while NPCs and the environment respond.

For a larger scene, increase Character focus to 12 and establish all twelve people in the narrative. This is a focus target, not a guarantee that every continuation mentions everyone. Use **Change next NPC focus** to vary the conversation. Under **Who knows what**, inspect disclosures rather than assuming every active Lorebook fact is known to every NPC.

Enable random events and choose a world profile if you want more initiative. **Request event next** queues a direction for your next normal continuation; it does not generate automatically. Relationship controls slow new romance or restrict it to established partners.

## Time, archives and maps

Use explicit time evidence such as `[Time: 2026-12-31 23:50 UTC+02:00]`, “The next morning,” or “One year later.” **Set a time anchor** corrects known fields; **Rebuild story clock** replays supported narrative evidence. Ordinary continuations do not add a fixed number of minutes. Region labels do not automatically calculate daylight saving.

NPC and place Lorebook exports are opt-in. Grounded-managed state entries are disabled for normal keyword activation, avoiding automatic insertion of every archive and private note into context. Sync after manual edits; removed sources can leave inactive records for later restoration.

![Visual map with editable place markers](docs/images/Grounded-guide-map.png)

Under **POI map & places**, choose **Import map image** for PNG/JPEG/WebP, then drag markers to position them. Use **Add a place** and **Edit place details** for quick editing. **More map options** contains sheets, the sample map, route labels, exact coordinates and layout JSON import/export. Moving a marker edits the author map; it does not move a character in the narrative.

Images allow up to **8 MiB each / 12 MiB combined**, across up to eight sheets, subject to dimension and aspect-ratio checks. One 3.09 MiB PNG passed live import, save and reload. The maximum combined case is not yet established. Image contents are not automatically interpreted as places or routes, and backgrounds are not added to model context.

## Reply checking and alpha limitations

The optional reply check uses **one additional GLM 4.6 script-generation request per checked reply**, including when Xialong writes the main continuation. **Reply checking & token use → Extra model checks · optional** is off by default, including after updating from older default-on copies. Economy mode retains configured knowledge/player guidance without this extra request. Strict mode checks input/output allowance and delays display until review. Long evidence is shortened to fit the remaining input allowance; if the check still cannot run, the paid reply is inserted with a "not checked" warning. If a reply is held, a persistent notification explains why; **View held reply** lets you check it again, insert it or discard it. The 2026-12-04 token hotfix keeps version 0.5.3-alpha and the existing download filenames.

GLM 4.6 and Xialong received scoped Text Adventure checks. The checker has missed a player action and has overcorrected a harmless NPC reaction; its rules were subsequently narrowed. Neither model is guaranteed to follow every boundary. Detection is strongest with explicit English narrative evidence. The script does not infer a complete world simulation, calculate every consequence during a time skip, or make all NPCs perfectly autonomous.

For a bug report, include the version, model, story mode, relevant setting, your submitted input and the offending new output. Use a short fictional or redacted example. See the [complete guide](docs/User-Guide.md) for all controls and troubleshooting.

## License

Copyright © 2026 Adam Sas. Distributed under the [PolyForm Noncommercial License 1.0.0](LICENSE).
