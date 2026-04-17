type TemplateContext = Record<string, unknown>;

const COMMENT_WRAPPED_CONTROL_REGEX =
  /<!--\s*(\{\{(?:#if\s+[^}]+|else|\/if)\}\})\s*-->/g;
const IF_BLOCK_REGEX =
  /\{\{#if\s+([^\s}]+)\s*\}\}([\s\S]*?)(?:\{\{else\}\}([\s\S]*?))?\{\{\/if\}\}/g;
const EACH_BLOCK_REGEX =
  /\{\{#each\s+([^\s}]+)\s*\}\}([\s\S]*?)\{\{\/each\}\}/g;
const VARIABLE_REGEX =
  /\{\{\s*(this(?:\.[a-zA-Z0-9_]+)*|[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)*)\s*\}\}/g;

export function renderEmailTemplate(
  template: string,
  data: TemplateContext,
): string {
  return renderBlock(normalizeControlComments(template), data, data);
}

function renderBlock(
  template: string,
  rootContext: TemplateContext,
  currentContext: unknown,
): string {
  const renderedConditionals = template.replace(
    IF_BLOCK_REGEX,
    (
      _match,
      conditionPath: string,
      truthyTemplate: string,
      falsyTemplate?: string,
    ) => {
      const conditionValue = resolveValue(
        conditionPath,
        rootContext,
        currentContext,
      );
      const selectedTemplate = isTruthy(conditionValue)
        ? truthyTemplate
        : (falsyTemplate ?? '');

      return renderBlock(selectedTemplate, rootContext, currentContext);
    },
  );

  const renderedLoops = renderedConditionals.replace(
    EACH_BLOCK_REGEX,
    (_match, collectionPath: string, innerTemplate: string) => {
      const collection = resolveValue(
        collectionPath,
        rootContext,
        currentContext,
      );

      if (!Array.isArray(collection) || collection.length === 0) {
        return '';
      }

      return collection
        .map((entry) => renderBlock(innerTemplate, rootContext, entry))
        .join('');
    },
  );

  return renderedLoops.replace(
    VARIABLE_REGEX,
    (_match, variablePath: string) => {
      const value = resolveValue(variablePath, rootContext, currentContext);

      if (value === null || value === undefined) {
        return '';
      }

      return escapeHtml(String(value));
    },
  );
}

function resolveValue(
  variablePath: string,
  rootContext: TemplateContext,
  currentContext: unknown,
): unknown {
  if (variablePath === 'this') {
    return currentContext;
  }

  if (variablePath.startsWith('this.')) {
    return readPath(currentContext, variablePath.slice(5).split('.'));
  }

  return readPath(rootContext, variablePath.split('.'));
}

function normalizeControlComments(template: string): string {
  return template.replace(
    COMMENT_WRAPPED_CONTROL_REGEX,
    (_match, expression: string) => expression,
  );
}

function isTruthy(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.length > 0;
  }

  return Boolean(value);
}

function readPath(source: unknown, pathSegments: string[]): unknown {
  return pathSegments.reduce<unknown>((currentValue, segment) => {
    if (
      currentValue === null ||
      currentValue === undefined ||
      typeof currentValue !== 'object'
    ) {
      return undefined;
    }

    return (currentValue as Record<string, unknown>)[segment];
  }, source);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
