# Grounded 0.5.3-alpha — verification and known limits

Updated: 2026-12-04. The original alpha release promoted the tested runtime with a changed version label. The in-place token hotfix below adds allowance handling and opt-in checking while retaining version 0.5.3-alpha. All live testing uses separate stories.

## In-place token hotfix — 2026-12-04

Built from public commit 691b7184492335f464f6b1eb43e78048dbac9338. Changes are limited to optional review settings/migration, allowance estimation, review failure notifications and related controls, tests and documentation. Seven existing scene functions match the public baseline exactly; the scope hashes are recorded in HOTFIX-SCOPE.json.

All 14 local suites / 113 reported groups pass. Coverage includes 27-token output exhaustion, reduced 400-token requests, insufficient uncached input, depletion during a response, fresh opt-in migration, retained drafts and notification failures. The host mock requires the explicit review model during token estimation. The cached NovelAI parser 3.35.1 accepts the import and editor body.

The exact public artifact was imported and enabled only in a separate Text Adventure story. With extra checks on, a GLM 4.6 DO continuation completed review and inserted prose at 17:38:59.787 UTC; a Xialong SAY continuation did so at 17:39:58.531 UTC. Both used one GLM checker request and a validated replacement. The exported installed source body matches the hotfix import. The complete test story was exported before the temporary story copy was disabled, restoring the account development copy.

These observations verify the allowance-estimation and insertion path for two turns. They do not prove semantic compliance: the checker removed a claimed caller name/gender that could have been supplied during the new phone call, so conservative overcorrection remains possible. Strict mode can deliberately hold unresolved drafts; economy mode makes no extra semantic review request. Quota exhaustion and warning failures were tested locally, not induced live.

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
