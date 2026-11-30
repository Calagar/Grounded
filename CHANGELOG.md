# Changelog

## 0.3.7-alpha · First public release

### Added

- Story-scoped scene tracking for presence, conversation groups, ongoing activities, and NPC-specific knowledge with provenance.
- A group-scene focus target of 2–12 characters, with eight by default, and a rotating NPC pair that can initiate an exchange or shared task.
- A **Scene tracker** panel with the current cast, **Change next NPC focus**, and a **Who knows what** section.
- Independent NPC tasks, searches, contact and messages, and 35 optional event templates.
- Four world profiles, per-story pause, collapsible settings, and controls for event cadence, violence, and relationships.

### Fixed

- Keep scene bookkeeping out of the narrative. Grounded no longer requests state rows from the model, and recognizable older rows are excluded from the model's story context.
- Update the controls affected by **Brutal realism** without rebuilding or closing the entire panel.
- Reserve player dialogue and voluntary actions for the player. End the continuation at the next player decision.
- Keep private thoughts and conversations with their actual recipients and witnesses. Preserve full sound isolation for closed, intact soundproof barriers.
- Reject pronouns and words such as “neither” as candidate NPC names when extracting characters from prose.

### Verified

- 61 local checks passed.
- Three live Xialong runs on 0.3.7-alpha produced clean continuations in an eight-NPC story. The tracker still showed eight characters and kept the private code scoped to its recipient.
- Both GLM 4.6 and Xialong passed live player-control, private-knowledge, and acoustic-isolation checks on earlier 0.3.x builds. The final bookkeeping change was tested live on Xialong.
