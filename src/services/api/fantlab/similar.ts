import _ from 'lodash';

import { BOOK_TYPES } from '@/types/book-types';

import { api } from '../base/api';

const THUMBNAIL_ID = /(\d+)($|\?)/;
const types: string[] = [BOOK_TYPES.novel, BOOK_TYPES.story, BOOK_TYPES.shortstory];

interface Params {
  bookId: string;
}

// The response is unvalidated remote JSON, hence `any` at the mapping boundary.
const response = {
  id: 'id',
  title: 'name',
  author: (r: any) => _.map(r.creators?.authors, (a: any) => a.name).join(', '),
  thumbnail: (r: any) => r.image?.match(THUMBNAIL_ID)?.['1'] || null,
  type: 'name_type',
};

export default api
  .get<Params>('/work/:bookId/similars', true)
  .filterBefore(row => row?.type === 'work' && types.includes(row.name_type_icon))
  .response<BookSimilar[]>(response);

export interface BookSimilar {
  id: string;
  title: string;
  author: string;
  type: string;
  thumbnail: string;
}
