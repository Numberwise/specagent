# {{title}}

<!-- SPEC-METADATA
specId: {{specId}}
type: feature
status: {{status}}
owner: {{owner}}
labels: {{labels}}
-->

## Summary
<!-- FIELD-ANCHOR:summary -->
{{summary}}
<!-- /FIELD-ANCHOR:summary -->

## Rationale
<!-- FIELD-ANCHOR:rationale -->
{{rationale}}
<!-- /FIELD-ANCHOR:rationale -->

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

## Dependencies

<!-- LIST-ANCHOR:dependencies -->
{{#each dependencies}}
- {{this}}
{{/each}}
<!-- /LIST-ANCHOR:dependencies -->

## Estimates

### Engineering Hours
<!-- FIELD-ANCHOR:estimates.engineeringHours -->
{{estimates.engineeringHours}}
<!-- /FIELD-ANCHOR:estimates.engineeringHours -->

### Design Hours
<!-- FIELD-ANCHOR:estimates.designHours -->
{{estimates.designHours}}
<!-- /FIELD-ANCHOR:estimates.designHours -->

### Complexity
<!-- FIELD-ANCHOR:estimates.complexity -->
{{estimates.complexity}}
<!-- /FIELD-ANCHOR:estimates.complexity -->

---
_Last synced: {{lastSync}}_