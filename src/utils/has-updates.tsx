import _ from 'lodash';

const valuesKey = Symbol('key');

export function hasUpdates(
  cmp: { props: unknown; state?: unknown; [valuesKey]?: Record<string, unknown> },
  newProps: object,
  newState: object,
  paths: Array<string>,
) {
  if (cmp.props === newProps) return true;

  cmp[valuesKey] = cmp[valuesKey] || {};
  const props = cmp[valuesKey];
  let updates = false;
  let i: number;
  const length = paths.length;
  let path: string;
  let value: unknown;

  for (i = length; i-- !== 0; ) {
    path = paths[i];
    value = _.get(newProps, path);

    if (updates === false) {
      updates = props[path] !== value;
    }

    props[path] = value;
  }

  return updates || (!!cmp.state && hasStateUpdates(cmp.state, newState));
}

export function hasStateUpdates(state: object, newState: object) {
  if (state === newState) return true;

  const keys = Object.keys(state);
  const length = keys.length;
  let i: number, key: string;

  if (Object.keys(newState).length !== length) return false;

  for (i = length; i-- !== 0; ) {
    key = keys[i];

    if ((state as Record<string, unknown>)[key] !== (newState as Record<string, unknown>)[key]) {
      return false;
    }
  }

  return true;
}
