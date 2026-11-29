import type { FC } from 'react';
import { useMemo } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import _ from 'lodash';

import { Icon } from '@/components/icon';
import { t } from '@/services';
import type Book from '@/store/book';
import type { BookExtended } from '@/types/book-extended';

interface Props {
  book: Book & BookExtended;
  title: string;
  onTitleChange: (title: string) => void;
  onSubmit?: () => void;
}

const TITLE_SEPARATOR = /\s*;\s*/g;

export const TitleEdit: FC<Props> = ({ book, title, onTitleChange, onSubmit }) => {
  const titles: string[] = useMemo(() => getTitles(book.otherTitles, book.title, book.originalTitle), []);
  const isLiveLib = book.id.startsWith('l_');

  return (
    <View>
      <TextInput
        style={styles.input}
        value={title}
        returnKeyType='done'
        placeholder={t('modal.enter-title')}
        onChangeText={onTitleChange}
        onSubmitEditing={onSubmit}
      />

      {!isLiveLib &&
        titles.map(title => (
          <TouchableOpacity key={title} style={styles.line} onPress={() => onTitleChange(title)}>
            <Icon name='chevron-right' size={14} color='textPrimary' />
            <Text style={styles.text}>{title}</Text>
          </TouchableOpacity>
        ))}
    </View>
  );
};

function getTitles(otherTitles: string, title: string, originalTitle: string) {
  const allTitles = [title].concat((otherTitles || '').split(TITLE_SEPARATOR));

  if (originalTitle) {
    allTitles.unshift(originalTitle);
  }

  return _.uniq(allTitles);
}

const styles = StyleSheet.create(theme => ({
  input: {
    fontSize: 18,
    color: theme.colors.textPrimary,
    paddingHorizontal: 0,
    paddingVertical: 10,
    margin: 0,
  },
  line: {
    flexDirection: 'row',
    paddingVertical: 10,
    alignItems: 'center',
  },
  text: {
    fontSize: 14,
    lineHeight: 16,
    color: theme.colors.textPrimary,
    marginLeft: 10,
  },
}));
