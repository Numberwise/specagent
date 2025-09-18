# {{title}}

<!-- SPEC-METADATA
specId: {{specId}}
type: theme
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

## Objectives

<!-- LIST-ANCHOR:objectives -->
{{#each objectives}}
- {{this}}
{{/each}}
<!-- /LIST-ANCHOR:objectives -->

## Key Results

<!-- LIST-ANCHOR:keyResults -->
{{#each keyResults}}
### Result {{@index}}
**Result:** {{result}}  
**How to Measure:** {{measurement}}
{{/each}}
<!-- /LIST-ANCHOR:keyResults -->

## Scope

### Included
<!-- LIST-ANCHOR:scope.included -->
{{#each scope.included}}
- {{this}}
{{/each}}
<!-- /LIST-ANCHOR:scope.included -->

### Excluded
<!-- LIST-ANCHOR:scope.excluded -->
{{#each scope.excluded}}
- {{this}}
{{/each}}
<!-- /LIST-ANCHOR:scope.excluded -->

---
_Last synced: {{lastSync}}_