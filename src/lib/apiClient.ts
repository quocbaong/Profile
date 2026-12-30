const PUBLIC_REVALIDATE_SECONDS = 60;
const FETCH_TIMEOUT_MS = 12000;
const RETRY_DELAY_MS = 800;
const RETRYABLE_STATUSES = new Set([502, 503, 504]);

function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || '';
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchPublicJson(
  url: string,
  options: { allowNotFound?: boolean; retries?: number; timeoutMs?: number } = {}
): Promise<Response | null> {
  const { allowNotFound = false, retries = 1, timeoutMs = FETCH_TIMEOUT_MS } = options;
  const isServer = typeof window === 'undefined';

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const init: RequestInit & { next?: { revalidate: number } } = {
        signal: controller.signal,
      };
      if (isServer) {
        init.next = { revalidate: PUBLIC_REVALIDATE_SECONDS };
      }

      const res = await fetch(url, init);
      clearTimeout(timeoutId);

      if (allowNotFound && res.status === 404) {
        return null;
      }

      if (res.ok) {
        return res;
      }

      if (RETRYABLE_STATUSES.has(res.status) && attempt < retries) {
        await sleep(RETRY_DELAY_MS * (attempt + 1));
        continue;
      }

      const httpErr = new Error(`HTTP ${res.status}`) as Error & { nonRetryable?: boolean };
      httpErr.nonRetryable = true;
      throw httpErr;
    } catch (err) {
      clearTimeout(timeoutId);
      const isNonRetryable =
        err instanceof Error && (err as Error & { nonRetryable?: boolean }).nonRetryable;
      if (!isNonRetryable && attempt < retries) {
        await sleep(RETRY_DELAY_MS * (attempt + 1));
        continue;
      }
      throw err;
    }
  }

  return null;
}

export function getProjectImageUrl(imagePath?: string): string {
  if (!imagePath) return '';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  if (imagePath.startsWith('/uploads')) {
    const apiBase = getApiBaseUrl();
    const host = apiBase.replace(/\/api\/?$/, '');
    return host ? `${host}${imagePath}` : imagePath;
  }
  return imagePath;
}

export async function fetchPublicProjects() {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return [];
  try {
    const res = await fetchPublicJson(`${baseUrl}/projects`);
    if (!res) return [];
    const json = await res.json();
    return json.data || [];
  } catch (err) {
    console.error('Error fetching projects from backend API:', err);
    return [];
  }
}

export async function fetchPublicProfile() {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return null;
  try {
    const res = await fetchPublicJson(`${baseUrl}/profile`, { allowNotFound: true });
    if (!res) return null;
    const json = await res.json();
    return json.data || null;
  } catch (err) {
    console.error('Error fetching profile from API:', err);
    return null;
  }
}

export async function fetchPublicServices() {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return [];
  try {
    const res = await fetchPublicJson(`${baseUrl}/services`);
    if (!res) return [];
    const json = await res.json();
    return json.data || [];
  } catch (err) {
    console.error('Error fetching services from API:', err);
    return [];
  }
}

export async function fetchPublicSkills() {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return [];
  try {
    const res = await fetchPublicJson(`${baseUrl}/skills`);
    if (!res) return [];
    const json = await res.json();
    return json.data || [];
  } catch (err) {
    console.error('Error fetching skills from API:', err);
    return [];
  }
}

export async function fetchPublicExperiences() {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return [];
  try {
    const res = await fetchPublicJson(`${baseUrl}/experiences`);
    if (!res) return [];
    const json = await res.json();
    return json.data || [];
  } catch (err) {
    console.error('Error fetching experiences from API:', err);
    return [];
  }
}

export async function submitContactForm(data: {
  name: string;
  lastname: string;
  email: string;
  subject: string;
  message: string;
}) {
  const baseUrl = getApiBaseUrl();
  const res = await fetch(`${baseUrl}/contact`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'Failed to submit contact message');
  }
  return json;
}
