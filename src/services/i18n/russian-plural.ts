const pluralize = require('pluralize-ru');

export default {
  name: 'ruplur',
  type: 'postProcessor',
  process(value: string, key: string, options: any) {
    if (!value.includes(';')) return value;

    return pluralize(options.count % 1 !== 0 ? 2 : Math.abs(options.count), ...value.split(';'));
  },
} as any;

const REG_EXP = /\$r\((.*?)(,.*?)?\)/gi;

export const rp: any = {
  name: 'rp',
  type: 'postProcessor',
  process(value: string, _: string, options: any, translator: any) {
    return value?.replace(REG_EXP, (s: string, key: string, count = ', count') =>
      translator.translate(key, { count: options[count.slice(2)], postProcess: 'ruplur' }),
    );
  },
};
