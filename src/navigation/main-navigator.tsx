import { useUnistyles } from 'react-native-unistyles';

import {
  createNativeStackNavigator,
  type NativeStackHeaderBackProps,
  type NativeStackNavigationOptions,
} from '@react-navigation/native-stack';

import { headerBackImage } from '@/components/screen-header';
import { BookActionsModal } from '@/modals/book-actions';
import { BookEditorModal } from '@/modals/book-editor/book-editor.modal';
import { BookFiltersModal } from '@/modals/book-filters/book-filters.modal';
import { BookSelectModal } from '@/modals/book-select/book-select.modal';
import { BookTitleEditModal } from '@/modals/book-title-edit/book-title-edit.modal';
import { ChangeStatusModal } from '@/modals/change-status/change-status.modal';
import { FantlabLoginModal } from '@/modals/fantlab-login/fantlab-login.modal';
import { ListAddModal } from '@/modals/list-add.modal';
import { ListBookSelectModal } from '@/modals/list-book-select.modal';
import { ListEditModal } from '@/modals/list-edit.modal';
import { ReviewWriteModal } from '@/modals/review-write/review-write.modal';
import { ScanIsbnModal } from '@/modals/scan-isbn/scan-isbn.modal';
import { SelectNextBook } from '@/modals/select-next-book';
import { ThumbnailSelectModal } from '@/modals/thumbnail-select/thumbnail-select.modal';
import { AuthorSearchScreen } from '@/screens/authors/author-search.screen';
import { AuthorsScreen } from '@/screens/authors/authors.screen';
import { ReadListScreen } from '@/screens/book-list/read-list.screen';
import { WishListScreen } from '@/screens/book-list/wish-list.screen';
import { BookSelectScreen } from '@/screens/book-select/book-select.screen';
import { ChallengeScreen } from '@/screens/challenge/challenge.screen';
import { DetailsScreen } from '@/screens/details/details.screen';
import { EditionsListScreen } from '@/screens/editions/editions.screen';
import { HomeScreen } from '@/screens/home/home.screen';
import { ListsScreen } from '@/screens/lists/lists.screen';
import { SearchScreen } from '@/screens/search/search.screen';
import { SettingsScreen } from '@/screens/settings/settings.screen';
import { StatScreen } from '@/screens/stat/stat.screen';
import { TopRateScreen } from '@/screens/top-rate/top-rate.screen';
import { WorkListScreen } from '@/screens/work-list/work-list.screen';
import { t } from '@/services';

import { modalAnimation, stackAnimation } from './animation';
import { type AppParamList, MainRoutes, ModalRoutes } from './routes';

const Stack = createNativeStackNavigator<AppParamList>();

/** Back arrow of the JS header: keep it only where there is somewhere to go back to. */
const headerLeft = ({ canGoBack, tintColor }: NativeStackHeaderBackProps) =>
  canGoBack ? headerBackImage({ tintColor }) : null;

export function MainNavigator() {
  const { theme } = useUnistyles();

  return (
    <Stack.Navigator id='main'>
      <Stack.Group
        screenOptions={{
          headerTintColor: theme.colors.textPrimary,
          headerBackVisible: false,
          headerLeft,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: stackAnimation,
        }}
      >
        <Stack.Screen name={MainRoutes.Home} component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name={MainRoutes.Search} component={SearchScreen} options={{ headerShown: false }} />
        <Stack.Screen name={MainRoutes.ReadList} component={ReadListScreen} options={{ headerShown: false }} />
        <Stack.Screen name={MainRoutes.WishList} component={WishListScreen} options={{ headerShown: false }} />
        <Stack.Screen name={MainRoutes.Details} component={DetailsScreen} options={{ headerShown: false }} />
        <Stack.Screen
          name={MainRoutes.Editions}
          component={EditionsListScreen}
          options={{ headerTitle: t('headers.editions') }}
        />
        <Stack.Screen
          name={MainRoutes.BookSelect}
          component={BookSelectScreen}
          options={{ headerTitle: t('headers.book-select') }}
        />
        <Stack.Screen name={MainRoutes.Stat} component={StatScreen} options={{ headerTitle: t('nav.stat') }} />
        <Stack.Screen name={MainRoutes.WorkList} component={WorkListScreen} />
        <Stack.Screen name={MainRoutes.TopRate} component={TopRateScreen} options={{ headerTitle: t('top.compare') }} />
        <Stack.Screen name={MainRoutes.Authors} component={AuthorsScreen} options={{ headerShown: false }} />
        <Stack.Screen name={MainRoutes.AuthorSearch} component={AuthorSearchScreen} options={{ headerShown: false }} />
        <Stack.Screen
          name={MainRoutes.Settings}
          component={SettingsScreen}
          options={{ headerTitle: t('nav.settings') }}
        />
        <Stack.Screen
          name={MainRoutes.Challenge}
          component={ChallengeScreen}
          options={{ headerTitle: t('nav.challenge') }}
        />
        <Stack.Screen name={MainRoutes.Lists} component={ListsScreen} options={{ headerTitle: t('headers.lists') }} />
      </Stack.Group>

      <Stack.Group screenOptions={modalOptions}>
        <Stack.Screen name={ModalRoutes.ChangeStatus} component={ChangeStatusModal} />
        <Stack.Screen name={ModalRoutes.BookSelect} component={BookSelectModal} />
        <Stack.Screen name={ModalRoutes.BookFilters} component={BookFiltersModal} />
        <Stack.Screen name={ModalRoutes.ThumbnailSelect} component={ThumbnailSelectModal} />
        <Stack.Screen name={ModalRoutes.ReviewWrite} component={ReviewWriteModal} />
        <Stack.Screen name={ModalRoutes.FantlabLogin} component={FantlabLoginModal} />
        <Stack.Screen name={ModalRoutes.BookTitleEdit} component={BookTitleEditModal} />
        <Stack.Screen name={ModalRoutes.ScanIsbn} component={ScanIsbnModal} />
        <Stack.Screen name={ModalRoutes.ListAdd} component={ListAddModal} />
        <Stack.Screen name={ModalRoutes.ListEdit} component={ListEditModal} />
        <Stack.Screen name={ModalRoutes.ListBookSelect} component={ListBookSelectModal} />
        <Stack.Screen name={ModalRoutes.BookActions} component={BookActionsModal} />
        <Stack.Screen name={ModalRoutes.BookEditor} component={BookEditorModal} />
        <Stack.Screen name={ModalRoutes.SelectNextBook} component={SelectNextBook} />
      </Stack.Group>
    </Stack.Navigator>
  );
}

const modalOptions: NativeStackNavigationOptions = {
  presentation: 'transparentModal',
  headerShown: false,
  animation: modalAnimation,
  contentStyle: {
    backgroundColor: 'transparent',
  },
};
