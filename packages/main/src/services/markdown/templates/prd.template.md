# {{title}}

<!-- SPEC-METADATA
specId: {{specId}}
type: prd
status: {{status}}
owner: {{owner}}
labels: {{labels}}
-->

## Summary
<!-- FIELD-ANCHOR:summary -->
{{summary}}
<!-- /FIELD-ANCHOR:summary -->

## Goals
<!-- FIELD-ANCHOR:goals -->
{{goals}}
<!-- /FIELD-ANCHOR:goals -->

## User Personas

<!-- LIST-ANCHOR:userPersonas -->
{{#each userPersonas}}
### {{name}}
<!-- FIELD-ANCHOR:userPersonas.{{@index}}.description -->
{{description}}
<!-- /FIELD-ANCHOR:userPersonas.{{@index}}.description -->

**Needs:**
<!-- LIST-ANCHOR:userPersonas.{{@index}}.needs -->
{{#each needs}}
- {{this}}
{{/each}}
<!-- /LIST-ANCHOR:userPersonas.{{@index}}.needs -->
{{/each}}
<!-- /LIST-ANCHOR:userPersonas -->

## Requirements

<!-- LIST-ANCHOR:requirements -->
{{#each requirements}}
### {{title}} ({{priority}})
<!-- FIELD-ANCHOR:requirements.{{id}}.description -->
{{description}}
<!-- /FIELD-ANCHOR:requirements.{{id}}.description -->

**ID:** {{id}}  
**Priority:** {{priority}}
{{/each}}
<!-- /LIST-ANCHOR:requirements -->

## Success Metrics

<!-- LIST-ANCHOR:successMetrics -->
{{#each successMetrics}}
### {{metric}}
**Target:** {{target}}  
**How to Measure:** {{measurement}}
{{/each}}
<!-- /LIST-ANCHOR:successMetrics -->

## Constraints

<!-- LIST-ANCHOR:constraints -->
{{#each constraints}}
- {{this}}
{{/each}}
<!-- /LIST-ANCHOR:constraints -->

## Timeline

<!-- LIST-ANCHOR:timeline.phases -->
{{#each timeline.phases}}
### Phase {{@index}}: {{name}}
**Duration:** {{duration}}

**Deliverables:**
<!-- LIST-ANCHOR:timeline.phases.{{@index}}.deliverables -->
{{#each deliverables}}
- {{this}}
{{/each}}
<!-- /LIST-ANCHOR:timeline.phases.{{@index}}.deliverables -->
{{/each}}
<!-- /LIST-ANCHOR:timeline.phases -->

---
_Last synced: {{lastSync}}_