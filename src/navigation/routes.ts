import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/core';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';

import type Book from '@/store/book';
import type { BookData } from '@/store/book';
import type List from '@/store/list';
import type Review from '@/store/review';
import type { BookExtended, EditionTranslators } from '@/types/book-extended';
import type { BookFilters, BookSort } from '@/types/book-filters';
import type { BOOK_STATUSES } from '@/types/book-statuses.enum';
import type { TopRateBook } from '@/types/top-rate';

export enum RootRoutes {
  Main = 'main',
  Modal = 'modal',
}

type RootParamList = {
  [RootRoutes.Main]: NavigatorScreenParams<MainParamList>;
  [RootRoutes.Modal]: NavigatorScreenParams<ModalParamList>;
};

export enum MainRoutes {
  Home = 'home',
  Search = 'search',
  ReadList = 'read-list',
  WishList = 'wish-list',
  Details = 'details',
  Editions = 'editions',
  BookSelect = 'book-select',
  Stat = 'stat',
  WorkList = 'work-list',
  TopRate = 'top-rate',
  Authors = 'authors',
  AuthorSearch = 'author-search',
  Settings = 'settings',
  Challenge = 'challenge',
  Lists = 'lists',
}

type MainParamList = {
  [MainRoutes.Home]: undefined;
  [MainRoutes.Search]: {
    query: string;
    source?: 'FantLab' | 'LiveLib';
    forceOpen?: boolean;
    fantlabId?: string;
    paper?: boolean;
  };
  [MainRoutes.ReadList]:
    | {
        filters?: Partial<BookFilters>;
        sort?: BookSort;
        readonly?: boolean;
        listId?: string;
        listName?: string;
      }
    | undefined;
  [MainRoutes.WishList]:
    | {
        filters?: Partial<BookFilters>;
        sort?: BookSort;
        readonly?: boolean;
        listId?: string;
        listName?: string;
      }
    | undefined;
  [MainRoutes.Details]: {
    bookId: string;
    extra?: Partial<BookData>;
    fantlabId?: string;
    initialTab?: string;
    targetBookId?: string;
  };
  [MainRoutes.Editions]: { editionIds: number[]; translators: EditionTranslators };
  [MainRoutes.BookSelect]: undefined;
  [MainRoutes.Stat]: undefined;
  [MainRoutes.WorkList]: { title: string; works: any[] };
  [MainRoutes.TopRate]: { books: TopRateBook[] };
  [MainRoutes.Authors]: undefined;
  [MainRoutes.AuthorSearch]: { query: string };
  [MainRoutes.Settings]: undefined;
  [MainRoutes.Challenge]: undefined;
  [MainRoutes.Lists]: undefined;
};

export type MainScreenProps<RouteName extends MainRoutes> = NativeStackScreenProps<
  MainParamList & ModalParamList,
  RouteName
>;
export type MainNavigationProp<RouteName extends MainRoutes> = NativeStackNavigationProp<
  MainParamList & ModalParamList,
  RouteName
>;

export enum ModalRoutes {
  ChangeStatus = 'change-status',
  BookSelect = 'book-select-modal',
  BookFilters = 'book-filters',
  ThumbnailSelect = 'thumbnail-select',
  ReviewWrite = 'review-write',
  FantlabLogin = 'fantlab-login',
  BookTitleEdit = 'book-title-edit',
  ScanIsbn = 'scan-isbn',
  ListAdd = 'list-add',
  ListEdit = 'list-edit',
  ListBookSelect = 'list-book-select',
  BookActions = 'book-actions',
  BookEditor = 'book-editor',
  SelectNextBook = 'select-next-book',
}

export type ModalParamList = {
  [ModalRoutes.ChangeStatus]: { book: Book; status?: BOOK_STATUSES };
  [ModalRoutes.BookSelect]: undefined;
  [ModalRoutes.BookFilters]: {
    filterFields: Array<keyof BookFilters>;
    filters: Partial<BookFilters>;
    setFilters: (filters: Partial<BookFilters>, sort: BookSort) => void;
    sort?: BookSort;
    sortFields?: string[];
  };
  [ModalRoutes.ThumbnailSelect]: { book: Book & BookExtended };
  [ModalRoutes.ReviewWrite]: { book: Book; review?: Review };
  [ModalRoutes.FantlabLogin]: { onSuccess: () => void; onClose: () => void };
  [ModalRoutes.BookTitleEdit]: { book: Book & BookExtended };
  [ModalRoutes.ScanIsbn]: { onScan: (query: string) => void };
  [ModalRoutes.ListAdd]: undefined;
  [ModalRoutes.ListEdit]: { list: List };
  [ModalRoutes.ListBookSelect]: { listId: string };
  [ModalRoutes.BookActions]: { bookId: string };
  [ModalRoutes.BookEditor]: { bookId: string };
  [ModalRoutes.SelectNextBook]: { bookId: string };
};

/** Both groups live in one stack navigator (`main-navigator.tsx`). */
export type AppParamList = MainParamList & ModalParamList;

export type ModalScreenProps<RouteName extends ModalRoutes> = NativeStackScreenProps<AppParamList, RouteName>;
export type ModalNavigationProp<RouteName extends ModalRoutes> = NativeStackNavigationProp<AppParamList, RouteName>;

export type ScreenProps = NativeStackScreenProps<RootParamList, RootRoutes.Main>;
export type ScreenNavigation = NativeStackNavigationProp<RootParamList, RootRoutes.Main>;

export enum HomeTabRoutes {
  Main = 'main',
  Bookshelves = 'bookshelves',
  Search = 'home-search',
  Profile = 'profile',
}

export type HomeTabParamList = {
  main: undefined;
  bookshelves: undefined;
  'home-search': undefined;
  profile: undefined;
};

export type HomeTabScreenProps<RouteName extends keyof HomeTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<HomeTabParamList, RouteName>,
  MainScreenProps<MainRoutes.Home>
>;

export const useNav = () => useNavigation<NativeStackNavigationProp<RootParamList, RootRoutes.Main>>();
