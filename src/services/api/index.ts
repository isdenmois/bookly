import { FANTLAB_ROOT_URL, FANTLAB_URL, LIVELIB_URL, SYNC_SETTINGS_URL, SYNC_URL } from '@/services/config';

import authorsSchema from './fantlab/authors';
import bookSchema from './fantlab/book';
import editionSchema from './fantlab/edition';
import editionsSchema from './fantlab/editions';
import loginSchema from './fantlab/login';
import markWorkSchema from './fantlab/mark-work';
import reviewListSchema from './fantlab/review-list';
import reviewVoteSchema from './fantlab/review-vote';
import searchBooksSchema from './fantlab/search-books';
import searchEditionsSchema from './fantlab/search-editions';
import similarSchema from './fantlab/similar';
import thumbnailsSchema from './fantlab/thumbnails';
import worksSchema from './fantlab/works';
import lBookSchema from './livelib/book';
import lBooksSearchSchema from './livelib/books-search';
import lReviewsSchema from './livelib/review-list';
import fetchChangesSchema from './sync/fetch-changes';
import getSettingsSchema from './sync/get-settings';
import pushChangesSchema from './sync/push-changes';
import removeDeletedSchema from './sync/remove-deleted';
import saveSettingsSchema from './sync/save-settings';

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
