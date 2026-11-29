import { ToastAndroid } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import _ from 'lodash';

import { ModalRoutes } from '@/navigation/routes';
import { openModal } from '@/services/navigation';
import { settings } from '@/services/settings';

import type { ApiFunction, Schema } from './api';
import { createFetchParams } from './create-params';
import { createUrl, getUrlParams } from './create-url';
import { parseResult } from './parse-result';

const cacheStore = new Map<string, unknown>();

if (__DEV__) {
  AsyncStorage.getItem('DEV_API_CACHE')
    .then(cache => JSON.parse(cache || '{}'))
    .then(cache => {
      _.forEach(cache, (value, url) => cacheStore.set(url, value));
    });
}

export function clearCache() {
  cacheStore.clear();
  AsyncStorage.removeItem('DEV_API_CACHE');
  ToastAndroid.show('Очищен API Cache', ToastAndroid.SHORT);
}

export function removeFromCache(url: string) {
  for (const key of cacheStore.keys()) {
    if (key.includes(url)) {
      cacheStore.delete(key);
    }
  }

  if (__DEV__) {
    const cache: Record<string, unknown> = {};

    cacheStore.forEach((value, u) => {
      cache[u] = value;
    });
    AsyncStorage.setItem('DEV_API_CACHE', JSON.stringify(cache));
  }
}

export function createApi<Fn extends (...args: any[]) => any, Out>(
  baseUrl: string,
  schema: Schema,
): ApiFunction<Fn, Out> {
  return ((...args: Parameters<Fn>) => {
    const query = createQuery(schema.url, schema.query, args);
    const body = schema.body ? schema.body.apply(null, args) : (args[0] as any)?.body;
    const url = `${schema.baseUrl || baseUrl}${createUrl(schema.url, query || {})}`;

    return sendReq(schema, body, url);
  }) as ApiFunction<Fn, Out>;
}

function createQuery(url: string, query: Schema['query'], args: unknown[]) {
  if (typeof query === 'function') {
    return query.apply(null, args) as Record<string, unknown>;
  }

  const urlParams = getUrlParams(url).concat('page');
  const first = (args[0] || {}) as Record<string, unknown>;

  if (Array.isArray(query)) {
    return _.pick(first, query.concat(urlParams));
  }

  const result: Record<string, unknown> = _.pick(first, urlParams);

  _.forEach(query as Record<string, string | ((value: unknown) => unknown)> | undefined, (value, key) => {
    if (!first[key] && !first[value as string]) return;

    if (typeof value === 'function') {
      result[key] = value(first[key]);
    } else {
      result[key] = first[value];
    }
  });

  return result;
}

function sendReq(schema: Schema, body: unknown, url: string) {
  if (schema.cache && cacheStore.has(url)) {
    return parseResult(schema, cacheStore.get(url));
  }

  return fetchData(url, schema, body)
    .then(r => !schema.notParse && r.json())
    .then((data: unknown) => {
      if (schema.cache) {
        cacheStore.set(url, data);
      }

      if (schema.cache && __DEV__) {
        const cache: Record<string, unknown> = {};

        cacheStore.forEach((value, u) => {
          cache[u] = value;
        });
        AsyncStorage.setItem('DEV_API_CACHE', JSON.stringify(cache));
      }

      return data;
    })
    .then(response => parseResult(schema, response));
}

function fetchData(url: string, schema: Schema, body: unknown): Promise<Response> {
  if (schema.needAuth && !settings.fantlabAuth) {
    return auth(url, schema, body);
  }

  return fetch(url, createFetchParams(schema, body)).then(r => handleErrors(r, schema, body, url));
}

function handleErrors(response: Response, schema: Schema, body: unknown, url: string): Response | Promise<never> {
  if (!response.ok && schema.needAuth) {
    return auth(url, schema, body) as unknown as Promise<never>;
  }

  if (!response.ok) {
    // TODO: show errors
    const error = _.includes(response.headers.get('content-type'), 'application/json')
      ? response.json()
      : response.text();

    return error.then(e => Promise.reject(e));
  }

  return response;
}

function auth(url: string, schema: Schema, body: unknown): Promise<Response> {
  return new Promise((resolve, onClose) => {
    const onSuccess = () => fetchData(url, schema, body).then(resolve);

    openModal(ModalRoutes.FantlabLogin, { onSuccess, onClose });
  });
}
