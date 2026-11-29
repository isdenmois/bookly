const SANITIZE_REGEXP = /[^\wа-яА-Я]/g;

export function sanitizeLike(value: string) {
  return value.replace(SANITIZE_REGEXP, '_');
}
