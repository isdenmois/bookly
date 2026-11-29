import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Fetcher, Icon, Thumbnail } from '@/components';
import { api } from '@/services';
import type { FantlabThumnail } from '@/services/api/fantlab/thumbnails';
import type Book from '@/store/book';
import type { BookExtended } from '@/types/book-extended';

interface Props {
  book: Book & BookExtended;
  selected: string;
  onSelect: (value: string) => void;
}

const OBSERVE_FIELDS = ['bookId'];

export class ThumbnailList extends React.PureComponent<Props> {
  additional = getAdditional(this.props.book.lid ?? '');

  render() {
    const book = this.props.book;

    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content} horizontal>
        <Fetcher
          observe={OBSERVE_FIELDS}
          api={api.thumbnails}
          bookId={book.id}
          selected={this.props.selected}
          additional={this.additional}
          notSendRequest={book.editionCount === 0}
        >
          {this.renderThumbnail}
        </Fetcher>
      </ScrollView>
    );
  }

  renderThumbnail = (thumbnail: FantlabThumnail) => {
    const isSelected = thumbnail.url === this.props.selected;
    const onPress: any = isSelected ? null : () => this.props.onSelect(thumbnail.url);

    return (
      <TouchableOpacity key={thumbnail.id} style={styles.thumbnail} onPress={onPress}>
        <Thumbnail url={thumbnail.url} auto='width' height={120} />
        {isSelected && (
          <View style={styles.check}>
            <Icon name='check' size={12} color='textInverse' />
          </View>
        )}
      </TouchableOpacity>
    );
  };
}

function getAdditional(lid: string): any[] | undefined {
  if (lid) {
    lid = `l_${lid}`;

    return [{ id: lid, url: lid }];
  }

  return undefined;
}

const styles = StyleSheet.create(theme => ({
  container: {
    borderTopColor: theme.colors.border,
    borderTopWidth: 0.5,
    marginTop: 25,
  },
  content: {
    flexDirection: 'row',
    paddingVertical: 15,
    paddingRight: 15,
  },
  thumbnail: {
    marginLeft: 15,
    position: 'relative',
  },
  check: {
    borderRadius: 50,
    backgroundColor: theme.colors.primary,
    position: 'absolute',
    padding: 4,
    top: 5,
    right: 5,
  },
}));
