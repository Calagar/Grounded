# Grounded 0.5.3-alpha — verification and known limits

Date: 2026-12-04. This alpha release is the tested 0.5.3-dev.3 runtime with its version label changed. Release preparation checks normalized source parity; it does not introduce new behavior. All live testing used separate disposable stories.

## Local checks

The release-labeled build passed all 14 runtime suites / 107 reported groups on 2026-12-04. They cover scene/anonymous identity tracking, clock controls/calendar arithmetic, continuity, events, archives, knowledge review, map interactions, visual-map storage, POIs and output cleanliness. Simulated review decisions test plumbing, not actual model compliance. The cached NovelAI parser (3.35.1) accepted the complete import and editor-only code. Documentation links and normalized parity with the tested runtime also passed.

## Knowledge, player control and group scenes

Scoped GLM 4.6 and Xialong Text Adventure observations established working background review and corrected insertion after an initial blocking request failed during editor generation. A later Xialong response kept private information but included an unwanted player glance. GLM later respected an explicitly disclosed occupation, but the checker unnecessarily changed an innocent NPC reaction. Narrower rules subsequently passed one GLM response unchanged. Complete compliance is not established.

The separate audit tracker displayed twelve people in the hall and two away in a separate office after a presence correction. Conservative English parsing can still miss appositive introductions or assign incomplete activities. A focus target is not a guaranteed crowd simulation.

## Visual-map interactions

The dev.3 surface retains its mount callback instead of replacing its JSX subtree on every change. In the actual NovelAI audit, three pointer drags, zoom changes and editing an existing place's notes completed without a captured missing-mount-callback error. After save and reload, marker coordinates remained X 36.3338%, Y 13.3333%. Local tests additionally cover delayed initial mounting, repeated drags without remounting, filtering, pause/re-enable, geometry cancellation and failed saves.

## PNG import and storage

A valid 1200 × 900 RGB PNG of 3,241,953 bytes (3.09 MiB) decoded, saved and survived reload. This proves one image above the earlier 2 MiB limit; it does not prove the full 8 MiB per-image / 12 MiB combined case. Other dimension, aspect-ratio and storage constraints remain. Earlier checks also covered a small PNG, keyboard movement and layout JSON export/reimport; those were not all repeated on dev.3.

## Context cost and compatibility

Reply checking adds one GLM 4.6 script request per checked reply, even with Xialong as the main model. It introduces latency and uses script allowance. Earlier combined User Script counts included other script/system content and are not an isolated measurement of Grounded's token use. Resonance Native Bridge 0.9.4-alpha derives its memories from accepted document text; scoped interoperation was checked.

## Installation, backups and scope

The development versions were installed account-wide at the user's request after the audit. Exported installed source bodies matched the local tested files, and versions persisted enabled after reloading the account script manager. This publication changes the release labels; existing installed development labels are not silently rewritten.

The completed audit story was fully exported, its ID/document/script storage were verified locally, then it was deleted and its temporary tab closed. Personal stories were not used for testing. Raw logs and story backups are not part of this public package.
