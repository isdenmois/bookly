import _ from 'lodash';

import { api } from '../base/api';

interface Params {
  bookId: string;
}

export interface FantlabThumnail {
  id: number;
  url: string;
}

export const thumbnailCodes = ['ru', 'en'];

// The response is unvalidated remote JSON, hence `any` at the mapping boundary.
function response(work: any): FantlabThumnail[] {
  const paperBlocks = _.filter(work.editions_blocks, { block: 'paper' });
  let list = _.flatMap(paperBlocks, (block: any) => block?.list);

  if (!list.length) {
    list = _.head<any>(Object.values(work.editions_blocks))?.list;
  }

  list = list.filter((i: any) => thumbnailCodes.includes(i.lang_code));

  if (!list.length) {
    return [];
  }

  return _.map(list, (edition: any) => ({
    id: edition.edition_id,
    url: edition.edition_id.toString(),
  }));
}

export default api.get<Params>('/work/:bookId/extended', true).response<FantlabThumnail[]>(response);
