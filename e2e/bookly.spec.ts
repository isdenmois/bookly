import {
  expectShelves,
  goBack,
  launchFreshApp,
  login,
  openTab,
  searchFor,
  searchSource,
  waitForServerBook,
} from './helpers';

/**
 * One user journey through the app, in a single app session.
 *
 * The blocks run top to bottom and each one picks up the state left by the
 * previous one; the comments spell out which books the shelves must hold at
 * that point (fixture in stubs/db.json: read 355, wish 289 + 589, now 293).
 */
describe('Bookly', () => {
  beforeAll(async () => {
    await launchFreshApp();
  });

  it('keeps an unknown user on the login screen', async () => {
    await element(by.id('loginField')).typeText('nobody');
    await element(by.id('submitButton')).tap();

    await expect(element(by.id('loginField'))).toBeVisible();
    await expect(element(by.id('homeScreen'))).not.toBeVisible();
  });

  it('logs the seeded user in', async () => {
    await login('e2e');
  });

  describe('home', () => {
    it('shows the book that is currently being read', async () => {
      await expect(element(by.id('currentBookTitle'))).toHaveText('Противостояние');
    });

    it('finishing the current book moves it to the read shelf', async () => {
      await element(by.id('iFinishedButton')).tap();
      await expect(element(by.id('changeStatusModal'))).toBeVisible();

      // The stars are zero-based: star-4 sets a rating of 5
      await element(by.id('star-4')).tap();
      await element(by.id('applyButton')).tap();

      // No current book left, so the placeholder offers to select one
      await expect(element(by.id('bookSelectButton'))).toBeVisible();
      await waitForServerBook('293', { status: 'r', rating: 5 });

      // read = 355 + 293, wish = 289 + 589
      await expectShelves({ read: 2, wish: 2 });
      await openTab('home');

      await element(by.id('homeScreen')).scrollTo('bottom');
      await expect(element(by.id('readBook293'))).toBeVisible();
      await element(by.id('homeScreen')).scrollTo('top');
    });

    it('starts reading a book taken from the wish list', async () => {
      await element(by.id('bookSelectButton')).tap();
      await expect(element(by.id('bookSelectModal'))).toBeVisible();
      await expect(element(by.id('bookToSelect289'))).toBeVisible();
      await expect(element(by.id('bookToSelect589'))).toBeVisible();

      await element(by.id('bookToSelect289')).tap();
      await element(by.id('doSelectBook')).tap();

      await expect(element(by.id('currentBookTitle'))).toHaveText('Кэрри');
      await waitForServerBook('289', { status: 'n' });

      // 289 left the wish list; the read shelf did not change
      await expectShelves({ read: 2, wish: 1 });
      await openTab('home');
    });

    it('opens the current book from the home screen', async () => {
      await element(by.id('currentThumbnail')).tap();
      await expect(element(by.id('details289'))).toBeVisible();
      await goBack();
    });
  });

  // Fantlab stub: Spellslinger -> 111, Charmcaster -> 333.
  // Livelib stub: Shadowblack -> l_222.
  describe('search', () => {
    it('finds a book on FantLab', async () => {
      await openTab('search');
      await searchSource('FantLab');
      await searchFor('Spellslinger');

      await expect(element(by.id('bookItem111'))).toBeVisible();
      await expect(element(by.id('bookItem333'))).not.toBeVisible();
      await expect(element(by.id('bookIteml_222'))).not.toBeVisible();
      await goBack();
    });

    it('replaces the previous result on a new query', async () => {
      await openTab('search');
      await searchFor('Charmcaster');

      await expect(element(by.id('bookItem333'))).toBeVisible();
      await expect(element(by.id('bookItem111'))).not.toBeVisible();
      await expect(element(by.id('bookIteml_222'))).not.toBeVisible();
      await goBack();
    });

    it('searches the same query on LiveLib', async () => {
      await openTab('search');
      await searchSource('FantLab');
      await searchFor('Shadowblack');
      await expect(element(by.id('bookIteml_222'))).not.toBeVisible();

      // The results screen has its own source switch: it re-runs the query
      await element(by.id('sourceToggler')).tap();
      await expect(element(by.id('sourceTogglerText'))).toHaveText('LiveLib');

      await expect(element(by.id('bookIteml_222'))).toBeVisible();
      await expect(element(by.id('bookItem111'))).not.toBeVisible();
      await expect(element(by.id('bookItem333'))).not.toBeVisible();
      await goBack();
    });
  });

  describe('add book', () => {
    // 289 became the current book above, so only 589 is still in the wish list
    it('adds a book from the search results', async () => {
      await expectShelves({ read: 2, wish: 1 });

      await openTab('search');
      await searchSource('FantLab');
      await searchFor('Spellslinger');
      await expect(element(by.id('bookItem111'))).toBeVisible();

      await element(by.id('changeStatusButton111')).tap();
      await expect(element(by.id('changeStatusModal'))).toBeVisible();
      await element(by.id('applyButton')).tap();

      // Applying leaves us on the pushed results screen; step back to the tabs
      await goBack();
      await expectShelves({ read: 2, wish: 2 });
    });

    it('adds a book from its details screen', async () => {
      await openTab('search');
      await searchFor('Charmcaster');
      await expect(element(by.id('bookItem333'))).toBeVisible();

      await element(by.id('bookItem333')).tap();
      await expect(element(by.id('details333'))).toBeVisible();

      await element(by.id('detailsStatusButton')).tap();
      await expect(element(by.id('changeStatusModal'))).toBeVisible();
      await element(by.id('applyButton')).tap();

      // Applying closes the modal onto details; unwind details -> results -> tabs
      await goBack();
      await goBack();
      await expectShelves({ read: 2, wish: 3 });
    });
  });

  describe('lists', () => {
    // read = 293 + 355, wish = 111 + 333 + 589
    it('shows the read books', async () => {
      await element(by.id('readCount')).tap();

      await expect(element(by.id('bookItem293'))).toBeVisible();
      await expect(element(by.id('bookItem355'))).toBeVisible();
      await expect(element(by.id('bookItem111'))).not.toBeVisible();

      await goBack();
    });

    it('shows the wish list', async () => {
      await element(by.id('wishCount')).tap();

      await expect(element(by.id('bookItem111'))).toBeVisible();
      await expect(element(by.id('bookItem333'))).toBeVisible();
      await expect(element(by.id('bookItem589'))).toBeVisible();
      await expect(element(by.id('bookItem293'))).not.toBeVisible();
      await expect(element(by.id('bookItem355'))).not.toBeVisible();
    });
  });
});
