export function patchMethod(obj: any, method: string, callback: Function) {
  const original = obj[method];

  obj[method] = (...args: unknown[]) => {
    original.apply(obj, args);
    callback.apply(obj, args);
  };
}
