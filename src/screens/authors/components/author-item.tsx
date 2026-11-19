import React from 'react';
import { Text, View, TouchableOpacity, ToastAndroid } from 'react-native';
import Author, { createAuthor } from 'store/author';
import { Thumbnail, TouchIcon } from 'components';
import { getNavigation, database } from 'services';
import { MainRoutes } from 'navigation/routes';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
  author: Author;
}

const getUrl = author => `https://data.fantlab.ru/images/autors/small/${author.id}`;

export function AuthorItem({ author }: Props) {
  const icon = author.fav ? 'times' : 'plus';
  const color = author.fav ? 'danger' : 'star';
  const toggle = () => toggleAuthorFav(author);
  const search = author.fav ? () => getNavigation().push(MainRoutes.Search, { query: author.name }) : null;
  const CMP: any = author.fav ? TouchableOpacity : View;

  return (
    <View style={styles.wrap}>
      <CMP style={styles.thumbnail} onPress={search}>
        <Thumbnail cache style={styles.image} width={50} height={70} title={author.name} url={getUrl(author)} />
      </CMP>

      <View style={styles.row}>
        <CMP style={styles.details} onPress={search}>
          <Text style={styles.text}>{author.name}</Text>
          <Text style={styles.add}>{getAdd(author)}</Text>
        </CMP>

        <TouchIcon name={icon} color={color} size={20} onPress={toggle} style={styles.icon} />
      </View>
    </View>
  );
}

async function toggleAuthorFav(author: Author) {
  const fav = author.fav ? null : true;
  const add = getAdd(author);

  try {
    if (author.collection) {
      await author.setFav(fav, add);
    } else {
      await createAuthor(database, { id: author.id, name: author.name, add, fav });
    }
  } catch (e) {
    ToastAndroid.show('Не удалось выполнить действи: ' + e?.message, ToastAndroid.LONG);
  }
}

function getAdd(author) {
  return author.add || author.__orig?.add;
}

const styles = StyleSheet.create(theme => ({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: 15,
    paddingBottom: 2,
  },
  thumbnail: {
    backgroundColor: theme.colors.surface,
    elevation: 4,
    borderRadius: 5,
    borderBottomRightRadius: 0,
    borderWidth: 0.5,
    borderRightWidth: 2,
    borderTopColor: theme.colors.borderSoft,
    borderLeftColor: theme.colors.borderMedium,
    borderBottomColor: 'transparent',
    borderEndWidth: 0,
  },
  image: {
    borderRadius: 5,
  },
  row: {
    flexDirection: 'row',
    borderBottomRightRadius: 5,
    borderTopRightRadius: 5,
    backgroundColor: theme.colors.surface,
    elevation: 4,
    flex: 1,
    alignItems: 'center',
  },
  details: {
    flex: 1,
    paddingLeft: 15,
    paddingVertical: 10,
  },
  text: {
    color: theme.colors.textPrimary,
    fontSize: 16,
  },
  add: {
    color: theme.colors.textPrimary,
    fontSize: 12,
  },
  icon: {
    paddingRight: 10,
  },
}));
