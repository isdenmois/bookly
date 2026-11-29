import _ from 'lodash';

import { settings } from '@/services/settings';

const PARAMS_REGEX = /:[{]?([\w]+)[}]?/g;
const DELIMITERS = /[:{}]+/g;

type UrlParams = Record<string, unknown>;

/**
 * Создает URL строку.
 */
export function createUrl(url: string, params: UrlParams) {
  if (url.includes(':userId')) {
    url = url.replace(':userId', settings.userId || '');
  }

  const [replacedUrl, rest] = replaceUrlParams(url, params);

  return _.isEmpty(rest) ? replacedUrl : `${replacedUrl}?${queryParams(rest)}`;
}

export function getUrlParams(url: string): string[] {
  return _.uniq((url.match(PARAMS_REGEX) || []).map(str => str.replace(DELIMITERS, '')));
}

/**
 * Заменяет параметры в URL
 */
function replaceUrlParams(url: string, params: UrlParams): [string, UrlParams] {
  const urlParams: string[] = getUrlParams(url);

  urlParams.forEach(param => {
    url = url.replace(new RegExp(`:[{]?${param}[}]?`, 'g'), String(params[param]));
  });

  return [url, _.omit(params, urlParams)];
}

/**
 * Формирует query-params
 */
export function queryParams(params: UrlParams) {
  return Object.keys(params)
    .map(key => {
      const value = params[key];

      if (Array.isArray(value)) {
        const k = `${key}[]`;
        const v = value.map(encodeURIComponent).join(`&${k}=`);

        return `${k}=${v}`;
      }

      return `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`;
    })
    .join('&');
}
