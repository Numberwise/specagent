# {{title}}

<!-- SPEC-METADATA
specId: {{specId}}
type: story
status: {{status}}
owner: {{owner}}
labels: {{labels}}
-->

## User Story
<!-- FIELD-ANCHOR:userStory -->
{{userStory}}
<!-- /FIELD-ANCHOR:userStory -->

## Acceptance Criteria

<!-- LIST-ANCHOR:acceptanceCriteria -->
{{#each acceptanceCriteria}}
- [{{#if must}}MUST{{else}}SHOULD{{/if}}] {{text}} <!-- AC-ID:{{id}} -->
{{/each}}
<!-- /LIST-ANCHOR:acceptanceCriteria -->

## Technical Notes
<!-- FIELD-ANCHOR:technicalNotes -->
{{technicalNotes}}
<!-- /FIELD-ANCHOR:technicalNotes -->

## Estimates

### Story Points
<!-- FIELD-ANCHOR:estimates.storyPoints -->
{{estimates.storyPoints}}
<!-- /FIELD-ANCHOR:estimates.storyPoints -->

### Engineering Hours
<!-- FIELD-ANCHOR:estimates.engineeringHours -->
{{estimates.engineeringHours}}
<!-- /FIELD-ANCHOR:estimates.engineeringHours -->

---
_Last synced: {{lastSync}}_