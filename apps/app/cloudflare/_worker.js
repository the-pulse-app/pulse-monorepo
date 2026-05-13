const DEFAULT_API_URL =
  'https://pulse-monorepo-567909891624.us-central1.run.app';
const DEFAULT_SITE_NAME = 'Pulse';
const DEFAULT_DESCRIPTION =
  'Descubrí actividades, eventos y experiencias en Pulse.';
const DEFAULT_IMAGE_PATH =
  '/assets/assets/icon.6344d3c0a02b71612fd96df8db16e859.png';

const ACTIVITY_PATH_PATTERN = /^\/activity\/([^/]+)\/?$/;
const OPEN_GRAPH_TAGS = [
  'og:title',
  'og:description',
  'og:image',
  'og:image:secure_url',
  'og:site_name',
  'og:url',
  'og:type',
  'twitter:card',
  'twitter:title',
  'twitter:description',
  'twitter:image',
];
const OPEN_GRAPH_META_PATTERN = new RegExp(
  `<meta\\b(?=[^>]*(?:property|name)=["'](?:${OPEN_GRAPH_TAGS.join('|')})["'])[^>]*>\\s*`,
  'gi',
);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const activityId = getActivityId(url);

    if (!activityId || !shouldInjectPreview(request)) {
      return env.ASSETS.fetch(request);
    }

    const assetResponse = await fetchHtmlAsset(request, env, url);
    const contentType = assetResponse.headers.get('content-type') ?? '';

    if (!contentType.includes('text/html')) {
      return assetResponse;
    }

    const activity = await fetchActivity(activityId, env);
    if (!activity) {
      return assetResponse;
    }

    const html = await assetResponse.text();
    const previewHtml = injectActivityPreview(html, {
      title: getString(activity.title) || DEFAULT_SITE_NAME,
      description: buildDescription(activity),
      image: getActivityImage(activity) || getDefaultImageUrl(url),
      url: url.toString(),
    });

    const headers = new Headers(assetResponse.headers);
    headers.delete('content-length');
    headers.delete('content-encoding');
    headers.delete('etag');
    headers.set('content-type', 'text/html; charset=utf-8');

    return new Response(previewHtml, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers,
    });
  },
};

function getActivityId(url) {
  const match = url.pathname.match(ACTIVITY_PATH_PATTERN);
  return match ? decodeURIComponent(match[1]) : null;
}

function shouldInjectPreview(request) {
  if (request.method !== 'GET') {
    return false;
  }

  const accept = request.headers.get('accept') ?? '';
  return accept.includes('text/html') || accept.includes('*/*');
}

async function fetchHtmlAsset(request, env, url) {
  const response = await env.ASSETS.fetch(request);
  const contentType = response.headers.get('content-type') ?? '';

  if (response.ok && contentType.includes('text/html')) {
    return response;
  }

  const indexUrl = new URL('/index.html', url);
  return env.ASSETS.fetch(new Request(indexUrl, request));
}

async function fetchActivity(activityId, env) {
  const apiUrl = new URL(
    env.EXPO_PUBLIC_API_URL || env.API_URL || DEFAULT_API_URL,
  );
  apiUrl.pathname = `${apiUrl.pathname.replace(/\/$/, '')}/activities/${encodeURIComponent(
    activityId,
  )}`;

  try {
    const response = await fetch(apiUrl.toString(), {
      headers: { accept: 'application/json' },
      cf: { cacheTtl: 300, cacheEverything: true },
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch {
    return null;
  }
}

function injectActivityPreview(html, preview) {
  const metaTags = buildMetaTags(preview);
  const htmlWithoutExistingPreviewTags = html.replace(
    OPEN_GRAPH_META_PATTERN,
    '',
  );

  return htmlWithoutExistingPreviewTags.replace(
    /<head([^>]*)>/i,
    `<head$1>\n${metaTags}`,
  );
}

function buildMetaTags(preview) {
  const description = preview.description || DEFAULT_DESCRIPTION;
  const tags = [
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', DEFAULT_SITE_NAME],
    ['property', 'og:title', preview.title],
    ['property', 'og:description', description],
    ['property', 'og:url', preview.url],
    ['name', 'twitter:card', preview.image ? 'summary_large_image' : 'summary'],
    ['name', 'twitter:title', preview.title],
    ['name', 'twitter:description', description],
  ];

  if (preview.image) {
    tags.push(['property', 'og:image', preview.image]);
    tags.push(['property', 'og:image:secure_url', preview.image]);
    tags.push(['name', 'twitter:image', preview.image]);
  }

  return tags
    .map(
      ([attributeName, attributeValue, content]) =>
        `  <meta ${attributeName}="${escapeAttribute(attributeValue)}" content="${escapeAttribute(
          content,
        )}" />`,
    )
    .join('\n');
}

function buildDescription(activity) {
  const description = stripHtml(getString(activity.description));
  if (description) {
    return truncate(description, 180);
  }

  return DEFAULT_DESCRIPTION;
}

function getActivityImage(activity) {
  if (Array.isArray(activity.images)) {
    const image = activity.images.map(getString).find(Boolean);
    if (image) {
      return image;
    }
  }

  return getString(activity.banner);
}

function getDefaultImageUrl(url) {
  return new URL(DEFAULT_IMAGE_PATH, url.origin).toString();
}

function getString(value) {
  if (typeof value === 'string') {
    return value.trim();
  }

  if (!value || typeof value !== 'object') {
    return '';
  }

  for (const key of ['url', 'publicUrl', 'src']) {
    const nestedValue = value[key];
    if (typeof nestedValue === 'string' && nestedValue.trim()) {
      return nestedValue.trim();
    }
  }

  return '';
}

function stripHtml(value) {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(value, maxLength) {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength - 1).trim()}...`;
}

function escapeAttribute(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
