import { memo, useRef, useState } from 'react';
import { Linking, Text, ToastAndroid, TouchableOpacity, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import _ from 'lodash';

import { ExpandableText, Icon, Thumbnail } from '@/components';
import { useCoordinator } from '@/components/coordinator/coordinator-context';
import { api } from '@/services';
import type { RemoteReview as IRemoteReview } from '@/services/api/fantlab/review-list';
import { parser } from '@/utils/bbcode';
import { formatDate } from '@/utils/date';

import { confirm } from '../../details-tab/book-details-lines';

interface Props {
  review: IRemoteReview;
}

const FANTLAB_USER_URL = 'https://fantlab.ru/user';
const LIVELIB_USER_URL = 'https://www.livelib.ru/reader/';

export const RemoteReview = memo<Props>(({ review }) => {
  const { theme } = useUnistyles();
  const rootRef = useRef<any>(null);
  const scrollContext = useCoordinator();

  const [isLiked, setIsLiked] = useState(false);
  const likes = isLiked ? review.likes + 1 : review.likes;
  const isLivelib = isReviewFromLiveLib(review);
  const LikeComponent: any = !isLivelib && !isLiked ? TouchableOpacity : View;

  const openUserPage = () => {
    const prefix = isLivelib ? LIVELIB_USER_URL : FANTLAB_USER_URL;

    Linking.openURL(prefix + review.userId);
  };

  const vote = async () => {
    await confirm('Вы действительно хотите поставить лайк этому отзыву?');

    try {
      setIsLiked(true);

      await api.reviewVote(review.id.replace(/^f_/, ''));

      ToastAndroid.show('Лайк поставлен', ToastAndroid.SHORT);
    } catch (e) {
      setIsLiked(false);

      console.error(e);

      ToastAndroid.show('Не удалось поставить лайк', ToastAndroid.SHORT);
    }
  };

  const scrollToElement = () => {
    rootRef.current?.measureLayout(
      scrollContext.getRoot(),
      (left: number, top: number) => {
        scrollContext.scrollTo(Math.floor(top - scrollContext.headerHeight / 2), true);
      },
      _.noop,
    );
  };

  return (
    <View style={styles.container} onLayout={_.noop} ref={rootRef}>
      <View style={styles.dataRow}>
        <View style={styles.mainInfo}>
          <TouchableOpacity style={styles.userInfo} onPress={openUserPage}>
            <Thumbnail style={styles.avatar} url={review.userAvatar} width={32} height={32} title={review.user} />
            <Text style={styles.user}>{review.user}</Text>
          </TouchableOpacity>
          <Text style={styles.date}>{isLivelib ? review.date : formatDate(review.date)}</Text>
        </View>
        <Icon style={styles.icon} name='star' size={16} color='textPrimary' iconStyle='regular' />
        <Text style={styles.rating}>{review.rating}</Text>

        <LikeComponent style={styles.like} onPress={vote}>
          <Icon
            style={styles.icon}
            name='heart'
            size={16}
            color={isLiked ? theme.colors.danger : theme.colors.textPrimary}
            iconStyle={isLiked ? 'solid' : 'regular'}
          />
          <Text style={styles.rating}>{likes}</Text>
        </LikeComponent>
      </View>

      <ExpandableText onShrink={scrollToElement}>{parser.toReact(review.body)}</ExpandableText>
    </View>
  );
});

const isReviewFromLiveLib = (review: IRemoteReview): boolean => {
  return typeof review.id === 'string' && review.id.startsWith('l_');
};

const styles = StyleSheet.create(theme => ({
  container: {
    marginTop: 15,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    borderRadius: 16,
  },
  user: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    marginLeft: 10,
    lineHeight: 14,
    fontFamily: theme.fonts.medium,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  date: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    marginLeft: 10,
    lineHeight: 12,
  },
  rating: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    marginLeft: 3,
  },
  icon: {
    marginLeft: 10,
  },
  like: {
    flexDirection: 'row',
  },
}));
