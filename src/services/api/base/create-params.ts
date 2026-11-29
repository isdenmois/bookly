import { settings } from '@/services/settings';

import type { RequestRedirect, Schema } from './api';
import { queryParams } from './create-url';

export function createFetchParams(schema: Schema, body: unknown): RequestInit {
  const headers: Record<string, string> = { ...schema.headers };

  headers['User-Agent'] = 'LiveLib/4.0.5/15040005 (SM-G965F; Android 8.0.0; API 26)';

  if (schema.needAuth || (schema.passiveAuth && settings.fantlabAuth)) {
    headers.Cookie = `fl_s=${settings.fantlabAuth}`;
  }

  const params: RequestInit & { redirect?: RequestRedirect } = {
    method: schema.method,
    headers,
  };

  if (schema.redirect) {
    params.redirect = schema.redirect;
  }

  if (body && headers['Content-Type'] === 'application/json') {
    params.body = JSON.stringify(body);
  }

  if (body && headers['Content-Type'] === 'application/x-www-form-urlencoded') {
    params.body = queryParams(body as Record<string, unknown>);
  }

  return params;
}
