import React, { Component } from 'react';
import { api } from 'services';
import { BookItem, Fetcher, Screen } from 'components';
import Book from 'store/book';
import { MainRoutes, MainScreenProps } from 'navigation/routes';
import { StyleSheet } from 'react-native-unistyles';

type Props = MainScreenProps<MainRoutes.WorkList>;

export class WorkListScreen extends Component<Props> {
  map = new Map();
  constructor(props) {
    super(props);

    this.props.route.params.works.forEach(work => {
      this.map.set(work.bookId, work.extra);
    });
  }

  componentDidMount() {
    this.props.navigation.setOptions({ headerTitle: this.props.route.params.title });
  }

  render() {
    return (
      <Screen safeBottom>
        <Fetcher
          contentContainerStyle={styles.scroll}
          api={this.works}
          collection='books'
          emptyText='Книги не найдены'
          useFlatlist
        >
          {this.renderResult}
        </Fetcher>
      </Screen>
    );
  }

  renderResult = (book: Book) => {
    return <BookItem key={book.id} book={book} extra={this.map.get(book.id)} />;
  };

  works = () => {
    const w = this.props.route.params.works.map(work => work.bookId).join(',');

    return api.works({ w }).then(works => {
      works.forEach(work => {
        Object.assign(work, this.map.get(work.id));
      });

      return works;
    });
  };
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
});
