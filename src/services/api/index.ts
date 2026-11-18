import { FANTLAB_URL, FANTLAB_ROOT_URL, SYNC_URL, LIVELIB_URL, SYNC_SETTINGS_URL } from 'services/config';

import fetchChangesSchema from './sync/fetch-changes';
import pushChangesSchema from './sync/push-changes';
import removeDeletedSchema from './sync/remove-deleted';
import getSettingsSchema from './sync/get-settings';
import saveSettingsSchema from './sync/save-settings';

import searchBooksSchema from './fantlab/search-books';
import bookSchema from './fantlab/book';
import thumbnailsSchema from './fantlab/thumbnails';
import similarSchema from './fantlab/similar';
import reviewListSchema from './fantlab/review-list';
import markWorkSchema from './fantlab/mark-work';
import loginSchema from './fantlab/login';
import editionsSchema from './fantlab/editions';
import reviewVoteSchema from './fantlab/review-vote';
import searchEditionsSchema from './fantlab/search-editions';
import editionSchema from './fantlab/edition';
import worksSchema from './fantlab/works';
import authorsSchema from './fantlab/authors';

import lBooksSearchSchema from './livelib/books-search';
import lBookSchema from './livelib/book';
import lReviewsSchema from './livelib/review-list';

export class API {
  // Sync
  fetchChanges = fetchChangesSchema.create(SYNC_URL);
  pushChanges = pushChangesSchema.create(SYNC_URL);
  removeDeleted = removeDeletedSchema.create(SYNC_URL);
  getSettings = getSettingsSchema.create(SYNC_SETTINGS_URL);
  saveSettings = saveSettingsSchema.create(SYNC_SETTINGS_URL);

  // Fantlab
  searchBooks = searchBooksSchema.create(FANTLAB_URL);
  book = bookSchema.create(FANTLAB_URL);
  thumbnails = thumbnailsSchema.create(FANTLAB_URL);
  similar = similarSchema.create(FANTLAB_URL);
  reviewList = reviewListSchema.create(FANTLAB_URL);
  markWork = markWorkSchema.create(FANTLAB_ROOT_URL);
  login = loginSchema.create(FANTLAB_URL);
  edition = editionSchema.create(FANTLAB_URL);
  editions = editionsSchema.create(FANTLAB_URL);
  searchEditions = searchEditionsSchema.create(FANTLAB_URL);
  works = worksSchema.create(FANTLAB_URL);
  authors = authorsSchema.create(FANTLAB_URL);

  reviewVote = reviewVoteSchema.create(FANTLAB_ROOT_URL);

  // LiveLib
  lBooksSearch = lBooksSearchSchema.create(LIVELIB_URL);
  lBook = lBookSchema.create(LIVELIB_URL);
  lReviews = lReviewsSchema.create(LIVELIB_URL);
}

export const api: API = new API();
