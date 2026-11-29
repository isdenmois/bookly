import React from 'react';
import { Linking, Text, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Thumbnail } from '@/components';
import { t } from '@/services';
import type { Edition } from '@/services/api/fantlab/editions';
import { thousandsSeparator } from '@/utils/number-format';

interface Props {
  edition: Edition;
  translators: string[];
}

export class EditionCard extends React.PureComponent<Props> {
  get title() {
    const edition = this.props.edition;

    if (edition.published) {
      return edition.isbns.join(', ') || 'Без ISBN';
    }

    return 'Издание запланировано';
  }

  get translators() {
    const translators = this.props.translators;

    if (translators) {
      return translators.join(', ');
    }

    return 'Переводчик не указан';
  }

  get pageCount() {
    const count = this.props.edition.pages;
    return t('pages', { postProcess: 'ruplur', count });
  }

  render() {
    const edition = this.props.edition;

    return (
      <View style={styles.card}>
        <View style={styles.thumbnail}>
          <TouchableOpacity activeOpacity={0.5} onPress={this.openEditionPage}>
            <Thumbnail width={76} height={117} url={edition.thumbnail ?? undefined} />
          </TouchableOpacity>
          <View style={styles.yearBlock}>
            <Text style={styles.yearText}>{edition.year}</Text>
          </View>
        </View>

        <View style={styles.info}>
          <Text style={styles.title}>{this.title}</Text>
          <Text style={styles.description}>{this.translators}</Text>
          <Text style={styles.description}>{this.pageCount}</Text>
          <Text style={styles.description}>
            {thousandsSeparator(edition.copies)} {t('copies')}
          </Text>
        </View>
      </View>
    );
  }

  openEditionPage = () => Linking.openURL(`https:${this.props.edition.url}`);
}

const styles = StyleSheet.create(theme => ({
  card: {
    flexDirection: 'row',
    marginBottom: 20,
    marginHorizontal: 10,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  info: {
    flex: 1,
  },
  title: {
    color: theme.colors.textPrimary,
    marginBottom: 10,
    fontFamily: theme.fonts.medium,
  },
  thumbnail: {
    marginRight: 20,
    position: 'relative',
  },
  description: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 10,
  },
  yearBlock: {
    backgroundColor: theme.colors.highlight,
    borderTopLeftRadius: 5,
    padding: 2,
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  yearText: { color: theme.colors.highlightContrast, fontSize: 16 },
}));
