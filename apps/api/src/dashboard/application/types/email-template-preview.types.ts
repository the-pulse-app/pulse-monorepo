export type EmailTemplatePreviewScenarioSummary = {
  id: string;
  label: string;
  description: string;
};

export type EmailTemplatePreviewDefinitionSummary = {
  id: string;
  title: string;
  description: string;
  defaultScenarioId: string;
  scenarios: EmailTemplatePreviewScenarioSummary[];
};

export type EmailTemplatePreviewResult = {
  templateId: string;
  title: string;
  description: string;
  scenarioId: string;
  scenarioLabel: string;
  html: string;
};
