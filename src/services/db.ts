import { database } from '@/store';

export function dbAction(target: any, name: string, descriptor: PropertyDescriptor) {
  const method = descriptor.value as (...args: any[]) => unknown;

  descriptor.value = function (this: unknown, ...args: any[]): Promise<unknown> {
    return database.write(async () => method.apply(this, args) as Promise<unknown>);
  };
}
