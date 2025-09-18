import { Box, Card, Text, TextInput, Textarea, Stack, Grid, Badge, Group, Progress, Table, Select, SegmentedControl, NumberInput, Checkbox } from '@mantine/core';
import { IconCheck, IconAlertTriangle, IconTarget, IconUsers, IconCalendar, IconTrendingUp } from '@tabler/icons-react';
import { useState } from 'react';
import { DocumentWithAI } from './DocumentWithAI';
import classes from './ProductContent.module.css';

interface ProductContentProps {
  selectedNode: any;
}

export function ProductContent({ selectedNode }: ProductContentProps) {
  if (!selectedNode) {
    return (
      <Box className={classes.emptyState}>
        <Text size="lg" c="dimmed" ta="center">
          Select an item from the strategy cascade to begin
        </Text>
      </Box>
    );
  }

  // Render different content based on node type
  const renderContent = () => {
    switch (selectedNode.type) {
      case 'northstar':
        return (
          <DocumentWithAI documentType="northstar" currentData={selectedNode}>
            <NorthStarContent node={selectedNode} />
          </DocumentWithAI>
        );
      case 'prd':
        return (
          <DocumentWithAI documentType="prd" currentData={selectedNode}>
            <PRDContent node={selectedNode} />
          </DocumentWithAI>
        );
      case 'theme':
        return (
          <DocumentWithAI documentType="theme" currentData={selectedNode}>
            <ThemeContent node={selectedNode} />
          </DocumentWithAI>
        );
      case 'feature':
        return (
          <DocumentWithAI documentType="feature" currentData={selectedNode}>
            <FeatureContent node={selectedNode} />
          </DocumentWithAI>
        );
      case 'story':
        return (
          <DocumentWithAI documentType="story" currentData={selectedNode}>
            <StoryContent node={selectedNode} />
          </DocumentWithAI>
        );
      default:
        return null;
    }
  };

  return renderContent();
}

function NorthStarContent({ node }: { node: any }) {
  const [inputMetrics, setInputMetrics] = useState([
    { metric: 'Activation Rate', definition: '% of users who complete onboarding', importance: 'Converts signups into value' },
    { metric: 'Retention Rate', definition: '% of users who return after 30 days', importance: 'Ensures long-term growth' },
    { metric: 'Revenue per User', definition: 'Average revenue per customer per month', importance: 'Links usage to financial sustainability' }
  ]);

  return (
    <Stack gap="md" className={classes.container}>
      {/* Section 1: Purpose & Context */}
      <Card>
        <Text className={classes.cardTitle}>1. Purpose & Context</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="Why this document exists"
            placeholder="Briefly explain why your team/company needs a North Star"
            minRows={2}
          />
          <Textarea
            label="Company Mission/Vision"
            placeholder="Insert your company's mission and vision statement"
            minRows={2}
          />
        </Stack>
      </Card>

      {/* Section 2: North Star Statement */}
      <Card>
        <Text className={classes.cardTitle}>2. North Star Statement</Text>
        <Stack gap="md" mt="md">
          <Box className={classes.northStarBox}>
            <IconTarget size={24} color="var(--app-accent)" />
            <Textarea
              label="Our North Star is"
              value={node.subtitle}
              placeholder="Insert metric/outcome here (e.g., 'Weekly Active Teams collaborating on projects')"
              minRows={2}
              styles={{ input: { fontWeight: 600, fontSize: '16px' } }}
            />
          </Box>
          <Textarea
            label="This metric represents value because"
            placeholder="• Reason 1\n• Reason 2\n• Reason 3"
            minRows={4}
          />
        </Stack>
      </Card>

      {/* Section 3: Definition of Success */}
      <Card>
        <Text className={classes.cardTitle}>3. Definition of Success</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="If we achieve our North Star, success will look like"
            placeholder="• Quantitative goal (e.g., 1M active users within 3 years)\n• Qualitative outcome (e.g., recognized as #1 solution)\n• Time horizon: 3-5 years"
            minRows={4}
          />
          <Grid>
            <Grid.Col span={6}>
              <NumberInput
                label="Target Value"
                placeholder="1000000"
                thousandSeparator=","
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <Select
                label="Time Horizon"
                data={['1 year', '2 years', '3 years', '5 years']}
                defaultValue="3 years"
              />
            </Grid.Col>
          </Grid>
        </Stack>
      </Card>

      {/* Section 4: Inputs & Drivers */}
      <Card>
        <Text className={classes.cardTitle}>4. Inputs & Drivers</Text>
        <Text size="sm" c="dimmed" mt="xs">The following input metrics drive our North Star forward:</Text>
        <Table mt="md">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Input Metric</Table.Th>
              <Table.Th>Definition</Table.Th>
              <Table.Th>Why it Matters</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {inputMetrics.map((item, index) => (
              <Table.Tr key={index}>
                <Table.Td>
                  <TextInput
                    value={item.metric}
                    onChange={(e) => {
                      const updated = [...inputMetrics];
                      updated[index].metric = e.currentTarget.value;
                      setInputMetrics(updated);
                    }}
                    variant="unstyled"
                  />
                </Table.Td>
                <Table.Td>
                  <TextInput
                    value={item.definition}
                    onChange={(e) => {
                      const updated = [...inputMetrics];
                      updated[index].definition = e.currentTarget.value;
                      setInputMetrics(updated);
                    }}
                    variant="unstyled"
                  />
                </Table.Td>
                <Table.Td>
                  <TextInput
                    value={item.importance}
                    onChange={(e) => {
                      const updated = [...inputMetrics];
                      updated[index].importance = e.currentTarget.value;
                      setInputMetrics(updated);
                    }}
                    variant="unstyled"
                  />
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>

      {/* Section 5: Strategic Principles */}
      <Card>
        <Text className={classes.cardTitle}>5. Strategic Principles</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="To guide prioritization and trade-offs, we follow these principles"
            placeholder="1. Prioritize long-term engagement over short-term growth\n2. User experience always comes first\n3. Build for scale from day one"
            minRows={5}
          />
        </Stack>
      </Card>

      {/* Section 6: Implications for Teams */}
      <Card>
        <Text className={classes.cardTitle}>6. Implications for Teams</Text>
        <Stack gap="md" mt="md">
          <Textarea label="Product" placeholder="Example initiatives aligned to North Star" minRows={2} />
          <Textarea label="Marketing" placeholder="Campaigns or positioning aligned to North Star" minRows={2} />
          <Textarea label="Sales" placeholder="Targets or strategies tied to North Star" minRows={2} />
          <Textarea label="Operations" placeholder="Process improvements supporting North Star" minRows={2} />
        </Stack>
      </Card>

      {/* Section 7: Measurement & Tracking */}
      <Card>
        <Text className={classes.cardTitle}>7. Measurement & Tracking</Text>
        <Stack gap="md" mt="md">
          <Grid>
            <Grid.Col span={4}>
              <TextInput label="Owner" placeholder="Who is responsible for tracking/reporting" />
            </Grid.Col>
            <Grid.Col span={4}>
              <Select
                label="Cadence"
                data={['Daily', 'Weekly', 'Bi-weekly', 'Monthly', 'Quarterly']}
                defaultValue="Weekly"
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <TextInput label="Tools" placeholder="Dashboards, analytics platforms" />
            </Grid.Col>
          </Grid>
        </Stack>
      </Card>
    </Stack>
  );
}

function PRDContent({ node }: { node: any }) {
  const [milestones, setMilestones] = useState([
    { milestone: 'Draft complete', owner: '', targetDate: '', notes: '' },
    { milestone: 'Design approved', owner: '', targetDate: '', notes: '' },
    { milestone: 'Development start', owner: '', targetDate: '', notes: '' },
    { milestone: 'Beta release', owner: '', targetDate: '', notes: '' },
    { milestone: 'GA launch', owner: '', targetDate: '', notes: '' }
  ]);

  return (
    <Stack gap="md" className={classes.container}>
      {/* Section 1: Overview */}
      <Card>
        <Text className={classes.cardTitle}>1. Overview</Text>
        <Stack gap="md" mt="md">
          <Grid>
            <Grid.Col span={6}>
              <TextInput label="Product/Feature Name" value={node.title} readOnly />
            </Grid.Col>
            <Grid.Col span={3}>
              <TextInput label="Author" placeholder="Name" />
            </Grid.Col>
            <Grid.Col span={3}>
              <TextInput label="Version" placeholder="v0.1" />
            </Grid.Col>
          </Grid>
          <Textarea
            label="Purpose"
            placeholder="Brief summary of what this PRD covers, why the product/feature is needed, and who it is for."
            minRows={3}
          />
        </Stack>
      </Card>

      {/* Section 2: Background & Context */}
      <Card>
        <Text className={classes.cardTitle}>2. Background & Context</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="Problem Statement"
            placeholder="What user or business problem are we solving?"
            minRows={2}
          />
          <Textarea
            label="Business Context"
            placeholder="Why this is important now, relevant trends, strategic alignment."
            minRows={2}
          />
          <Textarea
            label="Related Documents"
            placeholder="Links to strategy, North Star, design docs, etc."
            minRows={2}
          />
        </Stack>
      </Card>

      {/* Section 3: Goals & Non-Goals */}
      <Card>
        <Text className={classes.cardTitle}>3. Goals & Non-Goals</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="Goals"
            placeholder="• Goal 1: measurable outcome\n• Goal 2\n• Goal 3"
            minRows={4}
          />
          <Textarea
            label="Non-Goals"
            placeholder="• Explicitly call out what is NOT included in scope"
            minRows={3}
          />
        </Stack>
      </Card>

      {/* Section 4: User Stories & Use Cases */}
      <Card>
        <Text className={classes.cardTitle}>4. User Stories & Use Cases</Text>
        <Stack gap="md" mt="md">
          <TextInput
            label="Primary Users"
            placeholder="Who is this for? Personas or roles."
          />
          <Textarea
            label="User Stories"
            placeholder="• As a [user], I want [capability], so that [benefit].\n• As a [user], I want [capability], so that [benefit]."
            minRows={4}
          />
          <Textarea
            label="Use Cases / Scenarios"
            placeholder="1. Describe example workflow 1\n2. Describe example workflow 2"
            minRows={4}
          />
        </Stack>
      </Card>

      {/* Section 5: Requirements */}
      <Card>
        <Text className={classes.cardTitle}>5. Requirements</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="Functional Requirements"
            placeholder="• FR1: System must allow...\n• FR2: User can...\n• FR3: Integration with..."
            minRows={4}
          />
          <Textarea
            label="Non-Functional Requirements"
            placeholder="• Performance, reliability, scalability\n• Compliance, accessibility\n• Security requirements"
            minRows={4}
          />
        </Stack>
      </Card>

      {/* Section 6: Success Metrics */}
      <Card>
        <Text className={classes.cardTitle}>6. Success Metrics</Text>
        <Stack gap="md" mt="md">
          <Text size="sm" c="dimmed">We will consider this product/feature successful if:</Text>
          <Textarea
            placeholder="• Metric 1: e.g., ≥ XX% adoption by target users within 3 months\n• Metric 2: Reduction in support tickets by YY%\n• Metric 3: Increase in revenue, retention, engagement, etc."
            minRows={4}
          />
        </Stack>
      </Card>

      {/* Section 7: Dependencies & Risks */}
      <Card>
        <Text className={classes.cardTitle}>7. Dependencies & Risks</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="Dependencies"
            placeholder="Tech, teams, third-party services"
            minRows={3}
          />
          <Textarea
            label="Risks"
            placeholder="Potential issues and their mitigations"
            minRows={3}
          />
        </Stack>
      </Card>

      {/* Section 8: Timeline / Milestones */}
      <Card>
        <Text className={classes.cardTitle}>8. Timeline / Milestones</Text>
        <Table mt="md">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Milestone</Table.Th>
              <Table.Th>Owner</Table.Th>
              <Table.Th>Target Date</Table.Th>
              <Table.Th>Notes</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {milestones.map((item, index) => (
              <Table.Tr key={index}>
                <Table.Td>
                  <TextInput
                    value={item.milestone}
                    onChange={(e) => {
                      const updated = [...milestones];
                      updated[index].milestone = e.currentTarget.value;
                      setMilestones(updated);
                    }}
                    variant="unstyled"
                  />
                </Table.Td>
                <Table.Td>
                  <TextInput
                    value={item.owner}
                    onChange={(e) => {
                      const updated = [...milestones];
                      updated[index].owner = e.currentTarget.value;
                      setMilestones(updated);
                    }}
                    variant="unstyled"
                    placeholder="Name"
                  />
                </Table.Td>
                <Table.Td>
                  <TextInput
                    value={item.targetDate}
                    onChange={(e) => {
                      const updated = [...milestones];
                      updated[index].targetDate = e.currentTarget.value;
                      setMilestones(updated);
                    }}
                    variant="unstyled"
                    placeholder="YYYY-MM-DD"
                  />
                </Table.Td>
                <Table.Td>
                  <TextInput
                    value={item.notes}
                    onChange={(e) => {
                      const updated = [...milestones];
                      updated[index].notes = e.currentTarget.value;
                      setMilestones(updated);
                    }}
                    variant="unstyled"
                    placeholder="Notes"
                  />
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>

      {/* Section 9: Open Questions */}
      <Card>
        <Text className={classes.cardTitle}>9. Open Questions</Text>
        <Stack gap="md" mt="md">
          <Textarea
            placeholder="• What needs clarification?\n• What assumptions are we making?"
            minRows={4}
          />
        </Stack>
      </Card>
    </Stack>
  );
}

function ThemeContent({ node }: { node: any }) {
  const [themeMilestones, setThemeMilestones] = useState([
    { milestone: 'Kick-off', owner: '', targetDate: '', notes: '' },
    { milestone: 'Design complete', owner: '', targetDate: '', notes: '' },
    { milestone: 'Development', owner: '', targetDate: '', notes: '' },
    { milestone: 'Release', owner: '', targetDate: '', notes: '' }
  ]);

  return (
    <Stack gap="md" className={classes.container}>
      {/* Section 1: Overview */}
      <Card>
        <Text className={classes.cardTitle}>1. Overview</Text>
        <Stack gap="md" mt="md">
          <Grid>
            <Grid.Col span={6}>
              <TextInput label="Theme/Epic Name" value={node.title} readOnly />
            </Grid.Col>
            <Grid.Col span={3}>
              <TextInput label="Author" placeholder="Name" />
            </Grid.Col>
            <Grid.Col span={3}>
              <Select
                label="Status"
                data={['Draft', 'In Progress', 'Done']}
                defaultValue="In Progress"
              />
            </Grid.Col>
          </Grid>
          <Textarea
            label="Summary"
            placeholder="One or two sentences that capture the purpose and scope of this theme/epic."
            minRows={2}
          />
        </Stack>
      </Card>

      {/* Section 2: Context & Rationale */}
      <Card>
        <Text className={classes.cardTitle}>2. Context & Rationale</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="Why now?"
            placeholder="Explain the reason for prioritizing this theme/epic."
            minRows={2}
          />
          <Textarea
            label="Connection to strategy"
            placeholder="How it aligns with the North Star, goals, or OKRs."
            minRows={2}
          />
          <Textarea
            label="Background"
            placeholder="Relevant context or user pain points."
            minRows={2}
          />
          <Box className={classes.alignmentBox}>
            <IconTrendingUp size={20} />
            <Text size="sm">Current Alignment Score:</Text>
            <Badge color={node.alignment >= 80 ? 'green' : 'yellow'} size="lg">
              {node.alignment}%
            </Badge>
          </Box>
        </Stack>
      </Card>

      {/* Section 3: Goals & Non-Goals */}
      <Card>
        <Text className={classes.cardTitle}>3. Goals & Non-Goals</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="Goals"
            placeholder="• Goal 1: measurable outcome or improvement\n• Goal 2\n• Goal 3"
            minRows={4}
          />
          <Textarea
            label="Non-Goals"
            placeholder="• Clearly state what is not in scope, to avoid confusion"
            minRows={3}
          />
        </Stack>
      </Card>

      {/* Section 4: User Stories / Use Cases */}
      <Card>
        <Text className={classes.cardTitle}>4. User Stories / Use Cases</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="User Stories"
            placeholder="• As a [user/persona], I want [capability], so that [benefit].\n• As a [user/persona], I want [capability], so that [benefit]."
            minRows={4}
          />
          <Textarea
            label="Example Scenarios"
            placeholder="1. Describe a real-world flow this enables.\n2. Describe another usage scenario."
            minRows={4}
          />
        </Stack>
      </Card>

      {/* Section 5: High-Level Requirements */}
      <Card>
        <Text className={classes.cardTitle}>5. High-Level Requirements</Text>
        <Stack gap="md" mt="md">
          <Textarea
            placeholder="• Requirement 1: feature or capability\n• Requirement 2\n• Requirement 3"
            minRows={4}
          />
          <Text size="xs" c="dimmed">Optional: break into functional vs. non-functional requirements if needed.</Text>
        </Stack>
      </Card>

      {/* Section 6: Dependencies & Risks */}
      <Card>
        <Text className={classes.cardTitle}>6. Dependencies & Risks</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="Dependencies"
            placeholder="Other teams, systems, or initiatives that impact delivery."
            minRows={3}
          />
          <Textarea
            label="Risks"
            placeholder="Key risks and mitigations."
            minRows={3}
          />
        </Stack>
      </Card>

      {/* Section 7: Milestones / Timeline */}
      <Card>
        <Text className={classes.cardTitle}>7. Milestones / Timeline</Text>
        <Table mt="md">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Milestone</Table.Th>
              <Table.Th>Owner</Table.Th>
              <Table.Th>Target Date</Table.Th>
              <Table.Th>Notes</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {themeMilestones.map((item, index) => (
              <Table.Tr key={index}>
                <Table.Td>
                  <TextInput
                    value={item.milestone}
                    onChange={(e) => {
                      const updated = [...themeMilestones];
                      updated[index].milestone = e.currentTarget.value;
                      setThemeMilestones(updated);
                    }}
                    variant="unstyled"
                  />
                </Table.Td>
                <Table.Td>
                  <TextInput
                    value={item.owner}
                    onChange={(e) => {
                      const updated = [...themeMilestones];
                      updated[index].owner = e.currentTarget.value;
                      setThemeMilestones(updated);
                    }}
                    variant="unstyled"
                    placeholder="Name"
                  />
                </Table.Td>
                <Table.Td>
                  <TextInput
                    value={item.targetDate}
                    onChange={(e) => {
                      const updated = [...themeMilestones];
                      updated[index].targetDate = e.currentTarget.value;
                      setThemeMilestones(updated);
                    }}
                    variant="unstyled"
                    placeholder="YYYY-MM-DD"
                  />
                </Table.Td>
                <Table.Td>
                  <TextInput
                    value={item.notes}
                    onChange={(e) => {
                      const updated = [...themeMilestones];
                      updated[index].notes = e.currentTarget.value;
                      setThemeMilestones(updated);
                    }}
                    variant="unstyled"
                    placeholder="Notes"
                  />
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>

      {/* Section 8: Success Metrics */}
      <Card>
        <Text className={classes.cardTitle}>8. Success Metrics</Text>
        <Stack gap="md" mt="md">
          <Text size="sm" c="dimmed">We will consider this epic successful if:</Text>
          <Textarea
            placeholder="• Metric 1: e.g., adoption rate, engagement improvement, % of users impacted\n• Metric 2\n• Metric 3"
            minRows={4}
          />
        </Stack>
      </Card>

      {/* Section 9: Open Questions */}
      <Card>
        <Text className={classes.cardTitle}>9. Open Questions</Text>
        <Stack gap="md" mt="md">
          <Textarea
            placeholder="• What still needs clarification?\n• Any assumptions we are making?"
            minRows={4}
          />
        </Stack>
      </Card>

      {/* Features in this Theme */}
      <Card>
        <Text className={classes.cardTitle}>Features in this Theme</Text>
        <Stack gap="xs" mt="md">
          {node.children?.map((feature: any) => (
            <Group key={feature.id} justify="space-between" p="sm" className={classes.featureItem}>
              <Text size="sm">{feature.title}</Text>
              <Group gap="xs">
                <Badge size="xs" color={feature.alignment >= 80 ? 'green' : 'yellow'}>
                  {feature.alignment}%
                </Badge>
                <Text size="xs" c="dimmed">{feature.subtitle}</Text>
              </Group>
            </Group>
          ))}
        </Stack>
      </Card>
    </Stack>
  );
}

function FeatureContent({ node }: { node: any }) {
  const [userFlow, setUserFlow] = useState([
    { step: 'Step 1', description: 'Describe what the user does' },
    { step: 'Step 2', description: 'System response' },
    { step: 'Step 3', description: 'Next user action' }
  ]);

  return (
    <Stack gap="md" className={classes.container}>
      {/* Section 1: Overview */}
      <Card>
        <Text className={classes.cardTitle}>1. Overview</Text>
        <Stack gap="md" mt="md">
          <Grid>
            <Grid.Col span={6}>
              <TextInput label="Feature Name" value={node.title} readOnly />
            </Grid.Col>
            <Grid.Col span={3}>
              <TextInput label="Author" placeholder="Name" />
            </Grid.Col>
            <Grid.Col span={3}>
              <Select
                label="Status"
                data={['Draft', 'In Progress', 'Done']}
                defaultValue="In Progress"
              />
            </Grid.Col>
          </Grid>
          <Textarea
            label="Summary"
            placeholder="One or two sentences that capture the purpose of this feature."
            minRows={2}
          />
        </Stack>
      </Card>

      {/* Section 2: Background */}
      <Card>
        <Text className={classes.cardTitle}>2. Background</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="Problem"
            placeholder="What user or business problem does this feature solve?"
            minRows={2}
          />
          <Textarea
            label="Context"
            placeholder="Why is this feature important? Link to epic/theme or strategy."
            minRows={2}
          />
          {node.alignment && (
            <Box className={classes.alignmentBox}>
              <IconTrendingUp size={20} />
              <Text size="sm">North Star Alignment:</Text>
              <Badge color={node.alignment >= 80 ? 'green' : 'yellow'} size="lg">
                {node.alignment}%
              </Badge>
            </Box>
          )}
        </Stack>
      </Card>

      {/* Section 3: Goals & Non-Goals */}
      <Card>
        <Text className={classes.cardTitle}>3. Goals & Non-Goals</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="Goals"
            placeholder="• Goal 1: clear, measurable outcome\n• Goal 2"
            minRows={3}
          />
          <Textarea
            label="Non-Goals"
            placeholder="• Explicitly state what is out of scope for this feature"
            minRows={2}
          />
        </Stack>
      </Card>

      {/* Section 4: User Story */}
      <Card>
        <Text className={classes.cardTitle}>4. User Story</Text>
        <Stack gap="md" mt="md">
          <Textarea
            placeholder="As a [persona], I want [capability], so that [benefit]."
            minRows={2}
            styles={{ input: { fontStyle: 'italic' } }}
          />
        </Stack>
      </Card>

      {/* Section 5: Detailed Requirements */}
      <Card>
        <Text className={classes.cardTitle}>5. Detailed Requirements</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="Functional Requirements"
            placeholder="• FR1: System must allow user to...\n• FR2: System must validate...\n• FR3: Edge cases and constraints"
            minRows={4}
          />
          <Textarea
            label="Non-Functional Requirements"
            placeholder="• Performance, usability, security\n• Compliance, accessibility\n• Technical constraints"
            minRows={3}
          />
        </Stack>
      </Card>

      {/* Section 6: User Flow / Interaction */}
      <Card>
        <Text className={classes.cardTitle}>6. User Flow / Interaction</Text>
        <Stack gap="sm" mt="md">
          {userFlow.map((item, index) => (
            <Group key={index} gap="sm" align="flex-start">
              <TextInput
                value={item.step}
                onChange={(e) => {
                  const updated = [...userFlow];
                  updated[index].step = e.currentTarget.value;
                  setUserFlow(updated);
                }}
                style={{ width: '100px' }}
                fw={600}
              />
              <Textarea
                value={item.description}
                onChange={(e) => {
                  const updated = [...userFlow];
                  updated[index].description = e.currentTarget.value;
                  setUserFlow(updated);
                }}
                style={{ flex: 1 }}
                minRows={1}
                autosize
              />
            </Group>
          ))}
          <Text size="xs" c="dimmed" mt="xs">Optional: include wireframes or mockups</Text>
        </Stack>
      </Card>

      {/* Section 7: Dependencies */}
      <Card>
        <Text className={classes.cardTitle}>7. Dependencies</Text>
        <Stack gap="md" mt="md">
          <Textarea
            placeholder="• Other features, APIs, services\n• Teams or 3rd parties needed"
            minRows={3}
          />
        </Stack>
      </Card>

      {/* Section 8: Acceptance Criteria */}
      <Card>
        <Text className={classes.cardTitle}>8. Acceptance Criteria</Text>
        <Stack gap="md" mt="md">
          <Textarea
            placeholder="• AC1: Given X, when Y, then Z happens.\n• AC2: Specific scenario that proves the requirement works.\n• AC3: Negative case handling."
            minRows={4}
          />
        </Stack>
      </Card>

      {/* Section 9: Success Metrics */}
      <Card>
        <Text className={classes.cardTitle}>9. Success Metrics</Text>
        <Stack gap="md" mt="md">
          <Text size="sm" c="dimmed">This feature will be considered successful if:</Text>
          <Textarea
            placeholder="• Metric 1: adoption, engagement, or performance threshold\n• Metric 2"
            minRows={3}
          />
        </Stack>
      </Card>

      {/* Section 10: Open Questions */}
      <Card>
        <Text className={classes.cardTitle}>10. Open Questions</Text>
        <Stack gap="md" mt="md">
          <Textarea
            placeholder="• Unresolved items or assumptions"
            minRows={3}
          />
        </Stack>
      </Card>

      {/* User Stories in this Feature */}
      <Card>
        <Text className={classes.cardTitle}>User Stories in this Feature</Text>
        <Stack gap="xs" mt="md">
          {node.children?.map((story: any) => (
            <Group key={story.id} justify="space-between" p="sm" className={classes.storyItem}>
              <Text size="sm">{story.title}</Text>
              <Group gap="xs">
                <Badge size="xs" variant="light">In Progress</Badge>
                {story.alignment && (
                  <Badge size="xs" color={story.alignment >= 80 ? 'green' : 'yellow'}>
                    {story.alignment}%
                  </Badge>
                )}
              </Group>
            </Group>
          ))}
        </Stack>
      </Card>
    </Stack>
  );
}

function StoryContent({ node }: { node: any }) {
  const [dod, setDod] = useState([
    { item: 'Code implemented', checked: false },
    { item: 'Unit/integration tests written and passing', checked: false },
    { item: 'QA tested and signed off', checked: false },
    { item: 'Documentation updated', checked: false },
    { item: 'Released to production', checked: false }
  ]);

  return (
    <Stack gap="md" className={classes.container}>
      {/* Section 1: Story Overview */}
      <Card>
        <Text className={classes.cardTitle}>1. Story Overview</Text>
        <Stack gap="md" mt="md">
          <Grid>
            <Grid.Col span={6}>
              <TextInput label="Story Title" value={node.title} readOnly />
            </Grid.Col>
            <Grid.Col span={3}>
              <TextInput label="Author" placeholder="Name" />
            </Grid.Col>
            <Grid.Col span={3}>
              <Select
                label="Status"
                data={['Draft', 'In Progress', 'Done']}
                defaultValue="In Progress"
              />
            </Grid.Col>
          </Grid>
          <TextInput
            label="Linked Epic / Feature"
            placeholder="Reference ID or link"
          />
        </Stack>
      </Card>

      {/* Section 2: User Story Statement */}
      <Card>
        <Text className={classes.cardTitle}>2. User Story Statement</Text>
        <Stack gap="md" mt="md">
          <Textarea
            placeholder="As a [persona], I want [capability], so that [benefit]."
            value="As a project manager, I want a visual health indicator for all my projects, so that I can quickly identify which projects need immediate attention without diving into individual project details."
            minRows={2}
            styles={{ input: { fontStyle: 'italic', fontSize: '16px' } }}
          />
          <Text size="sm" c="dimmed">Example: As a sales manager, I want to export leads to CSV, so that I can share them with external partners.</Text>
        </Stack>
      </Card>

      {/* Section 3: Acceptance Criteria */}
      <Card>
        <Text className={classes.cardTitle}>3. Acceptance Criteria</Text>
        <Stack gap="md" mt="md">
          <Text size="sm" c="dimmed">The story is complete when the following are true:</Text>
          <Textarea
            placeholder="• AC1: Given X, when Y, then Z happens\n• AC2: Negative case handling\n• AC3: Edge case coverage"
            minRows={4}
          />
        </Stack>
      </Card>

      {/* Section 4: Detailed Notes */}
      <Card>
        <Text className={classes.cardTitle}>4. Detailed Notes</Text>
        <Stack gap="md" mt="md">
          <Textarea
            placeholder="• Any technical notes, assumptions, or clarifications\n• Relevant UI/UX considerations\n• Error states and messaging"
            minRows={4}
          />
        </Stack>
      </Card>

      {/* Section 5: Dependencies */}
      <Card>
        <Text className={classes.cardTitle}>5. Dependencies</Text>
        <Stack gap="md" mt="md">
          <Textarea
            placeholder="• Other features, APIs, services, or teams required for this story"
            minRows={3}
          />
        </Stack>
      </Card>

      {/* Section 6: Definition of Done */}
      <Card>
        <Text className={classes.cardTitle}>6. Definition of Done (DoD)</Text>
        <Stack gap="md" mt="md">
          <Text size="sm" c="dimmed">This story is considered "done" when:</Text>
          <Stack gap="xs">
            {dod.map((item, index) => (
              <Checkbox
                key={index}
                label={item.item}
                checked={item.checked}
                onChange={(event) => {
                  const updated = [...dod];
                  updated[index].checked = event.currentTarget.checked;
                  setDod(updated);
                }}
              />
            ))}
          </Stack>
        </Stack>
      </Card>

      {/* Section 7: Open Questions */}
      <Card>
        <Text className={classes.cardTitle}>7. Open Questions</Text>
        <Stack gap="md" mt="md">
          <Textarea
            placeholder="• List anything that still needs clarification or stakeholder input"
            minRows={3}
          />
        </Stack>
      </Card>

      {/* Alignment Analysis */}
      <Card>
        <Text className={classes.cardTitle}>Alignment Analysis</Text>
        <Grid mt="md">
          <Grid.Col span={3}>
            <Card className={classes.alignmentCard}>
              <Box className={classes.alignmentIcon}>
                <IconCheck size={20} />
              </Box>
              <Text size="xs" c="dimmed" ta="center" mt="sm">North Star</Text>
              <Text size="xl" fw={700} ta="center" c="green">{node.alignment || 94}%</Text>
            </Card>
          </Grid.Col>
          <Grid.Col span={3}>
            <Card className={classes.alignmentCard}>
              <Box className={classes.alignmentIcon}>
                <IconCheck size={20} />
              </Box>
              <Text size="xs" c="dimmed" ta="center" mt="sm">Theme</Text>
              <Text size="xl" fw={700} ta="center" c="green">91%</Text>
            </Card>
          </Grid.Col>
          <Grid.Col span={3}>
            <Card className={classes.alignmentCard}>
              <Box className={classes.alignmentIcon}>
                <IconAlertTriangle size={20} />
              </Box>
              <Text size="xs" c="dimmed" ta="center" mt="sm">Technical</Text>
              <Text size="xl" fw={700} ta="center" c="yellow">78%</Text>
            </Card>
          </Grid.Col>
          <Grid.Col span={3}>
            <Card className={classes.alignmentCard}>
              <Box className={classes.alignmentIcon}>
                <IconCheck size={20} />
              </Box>
              <Text size="xs" c="dimmed" ta="center" mt="sm">User Value</Text>
              <Text size="xl" fw={700} ta="center" c="green">96%</Text>
            </Card>
          </Grid.Col>
        </Grid>
      </Card>
    </Stack>
  );
}