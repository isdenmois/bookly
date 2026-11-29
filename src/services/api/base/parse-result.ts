import _ from 'lodash';

import type { Schema } from './api';

type RemoteData = any;

export function parseResult(schema: Schema, response: unknown): Promise<unknown> {
  return Promise.resolve(response)
    .then(data => (schema.filterBefore ? filter(data, schema.filterBefore) : data))
    .then(data => (schema.response ? mapResult(schema.response, data) : data))
    .then(data => (schema.filter ? filter(data, schema.filter) : data));
}

function filter(data: unknown, fn: (item: any) => boolean) {
  if (Array.isArray(data)) {
    return _.filter(data, fn);
  }

  if (data && Array.isArray((data as { items?: unknown[] }).items)) {
    (data as { items: unknown[] }).items = _.filter((data as { items: unknown[] }).items, fn);
  }

  return data;
}

function mapResult(map: NonNullable<Schema['response']>, data: unknown): unknown {
  if (typeof map === 'function') {
    return map(data);
  }

  if (_.isArray(data)) {
    return _.map(data, obj => mapObject(map as Record<string, string | Function>, obj));
  }

  return mapObject(map as Record<string, string | Function>, data);
}

function mapObject(map: Record<string, string | Function>, data: RemoteData) {
  const result: Record<string, unknown> = {};

  _.forEach(map, (path, key) => {
    result[key] = _.isFunction(path) ? path(data) : _.get(data, path as string);
  });

  if (result.id) {
    result.id = String(result.id);
  }

  return result;
}
