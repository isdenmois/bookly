import _ from 'lodash';

import { t } from '@/services/i18n';
import type { BookExtended, ChildBook, Detail, EditionTranslators } from '@/types/book-extended';

import { api } from '../base/api';
import { thumbnailCodes } from './thumbnails';

const THUMBNAIL_ID = /(\d+)($|\?)/;

// The response is unvalidated remote JSON, hence `any` at the mapping boundary.
const response = {
  id: 'work_id',
  title: (w: any) => w.work_name || w.work_name_orig,
  author,
  authors: (w: any) => _.map(w.authors, (a: any) => ({ id: a.id.toString(), name: a.name })),
  // TODO: попробовать вытянуть без regexp
  thumbnail: (w: any) => w.image?.match(THUMBNAIL_ID)?.[1] || w.image || null,
  year: (w: any) => w.work_year_of_write || w.work_year,
  description: 'work_description',
  language: (w: any) => _.capitalize(w.lang),
  languageId: 'lang_code',
  originalTitle: 'work_name_orig',
  type: 'work_type_name',
  otherTitles,
  editionCount,
  genre,
  search,
  parent,
  children,
  editionIds,
  translators,
  editionTranslators,
  films,
  classification,
  avgRating,
  voters: 'val_voters',
};

export type Params = { bookId: string };

export default api.get<Params>('/work/:bookId/extended').response<BookExtended>(response);

function author(w: any) {
  return _.map(w.authors, (a: any) => a.name).join(', ');
}

function editionCount(work: any) {
  const paperBlocks = _.filter(work.editions_blocks, { block: 'paper' });
  const list = _.flatMap(paperBlocks, (block: any) => block?.list);

  return list.filter((i: any) => thumbnailCodes.includes(i.lang_code)).length;
}

function genre(w: any) {
  const g = _.find(w.classificatory?.genre_group, (g: any) => +g.genre_group_id === 1);

  return g ? _.map(g.genre, (t: any) => t.label).join(', ') : null;
}

function otherTitles(w: any) {
  const titles = [w.work_name].concat(w.work_name_alts);

  return _.filter(titles, _.identity).join('; ');
}

function search(w: any) {
  return _.flatten([w.work_name, w.work_name_orig, otherTitles(w)])
    .filter(_.identity)
    .map((t: string) => t.trim())
    .join(';')
    .toLowerCase();
}

function parent(w: any) {
  return _.flatMap(w.parents, (type: any) =>
    _.map(type, (group: any) => ({
      id: String(group?.[0]?.work_id),
      title: group?.[0]?.work_name,
      type: _.capitalize(group?.[0]?.work_type || '') || 'Другое',
    })),
  ).filter((p: any) => p.id);
}

function children(w: any): ChildBook[] {
  const parentAuthor = author(w);
  const result: ChildBook[] = [];
  const parents: ChildBook[] = [];
  let prev: ChildBook | null = null;
  let deep = 1;

  _.forEach(w.children, (c: any) => {
    const childAuthor = c.authors && author(c);
    const item: ChildBook = {
      id: c.work_id ? String(c.work_id) : '',
      title: c.work_name || c.work_name_alt || c.work_name_orig,
      type: _.capitalize(c.work_type) || 'Другое',
      year: c.work_year,
      author: childAuthor && parentAuthor !== childAuthor ? childAuthor : undefined,
    };

    if (!c.deep || c.deep <= 1) {
      result.push(item);
    } else if (c.deep > deep) {
      parents.unshift(prev as ChildBook);
      (prev as ChildBook).children = [item];
    } else if (c.deep < deep) {
      parents.shift();
      parents[0]?.children?.push(item);
    } else if (parents.length) {
      parents[0].children?.push(item);
    } else {
      result.push(item);
    }

    deep = c.deep || 1;
    prev = item;
  });

  return result;
}

const RUSSIAN_EDITIONS = 10;
const OTHER_EDITIONS = 80;

function getEditions(w: any, langId = RUSSIAN_EDITIONS): any[] {
  return w.editions_blocks?.[langId]?.list || [];
}

function editionIds(w: any): number[] {
  return [...getEditions(w, RUSSIAN_EDITIONS), ...getEditions(w, OTHER_EDITIONS)].map((el: any) => el.edition_id);
}

function editionTranslators(w: any): EditionTranslators {
  const translators = w.editions_info?.translators || [];
  const translatorNames: EditionTranslators = {};

  getEditions(w)
    .filter((e: any) => e.translators)
    .forEach((el: any) => {
      translatorNames[el.edition_id] = el.translators
        .split(',')
        .map((id: string) => translators.find((t: any) => t.id === id)?.name || '');
    });

  return translatorNames;
}

function translators(w: any): string[] {
  let translations = _.find(w.translations, { lang_id: 1 });
  translations = translations?.translations || [];
  translations = translations.map(getTranslation).filter((t: string | undefined) => t);

  return translations.sort();
}

function getTranslation(item: any): string | undefined {
  if (!item) return;
  const name = _.map(item.translators, 'short_name').join(', ');

  if (item.source_lang) {
    return t('common.translated', { name: name, lang: item.source_lang });
  }

  return name;
}

function films(w: any) {
  if (!w.films) return null;

  const films = _.flatten(Object.values(w.films)).map((f: any) => ({
    id: String(f.film_id),
    title: f.rusname || f.name,
    country: f.country,
    year: f.year,
  }));

  return _.orderBy(films, 'year', 'desc');
}

function classification(w: any): Detail[] | null {
  if (!w.classificatory?.total_count) return null;

  return _.map(w.classificatory.genre_group, (g: any) => {
    const title = +g.genre_group_id === 1 ? 'Жанр' : g.label;
    let genres: GenreDetail[];

    if (+g.genre_group_id === 3) {
      genres = _.flatMap(g.genre, (genre: any) => getPlaceGroupValues(genre));
    } else {
      genres = _.flatMap(g.genre, (genre: any) => getGroupValues(genre));
    }

    return { id: +g.genre_group_id, title, genres };
  });
}

type GenreDetail = Detail['genres'][number];

function getGroupValues(g: any, parentIds: number[] = []): GenreDetail[] {
  if (!g) return [];
  const id = +g.genre_id;
  const ids = parentIds.concat(id);

  const c = _.flatMap(g.genre, (genre: any) => getGroupValues(genre, ids));
  const title = g.percent && g.percent < 1 ? `${g.label} (${g.percent * 100}%)` : g.label;

  return [{ id, ids, title }].concat(c);
}

function getPlaceGroupValues(g: any, parentIds: number[] = [], parent: string | null = null): GenreDetail[] {
  if (!g) return [];
  const id = +g.genre_id;
  const ids = parentIds.concat(id);
  let title = parentIds.length > 1 ? [parent, g.label].join(', ') : g.label;

  const c = _.flatMap(g.genre, (genre: any) => getPlaceGroupValues(genre, ids, title));

  if (g.percent && g.percent < 1) {
    title = `${title} (${g.percent * 100}%)`;
  }

  return [{ id, ids, title }].concat(c);
}

function avgRating(work: any) {
  let rating = work.val_midmark_by_weight || work.val_midmark;

  if (!rating) return null;

  rating = Math.round(rating * 10) / 10;

  return `${rating} / 10`;
}
