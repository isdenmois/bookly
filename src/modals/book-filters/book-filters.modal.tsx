import React from 'react';
import { ScrollView } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import _ from 'lodash';

import type { ModalRoutes, ModalScreenProps } from '@/navigation/routes';
import { t } from '@/services';
import type { BookSort, BookFilters as IBookFilters } from '@/types/book-filters';
import { Form, FormDialog, SubmitButton } from '@/utils/form';

import { BookAuthorFilter } from './components/book-author-filter';
import { BookDateFilter } from './components/book-date-filter';
import { BookInListFilter } from './components/book-in-list-filter';
import { BookIsLiveLibFilter } from './components/book-is-livelib-filter';
import { FormBookListSort } from './components/book-list-sort';
import { BookPaperFilter } from './components/book-paper-filter';
import { BookRatingFilter } from './components/book-rating-filter';
import { BookReadAsAudioFilter } from './components/book-read-as-audio-filter';
import { BookTitleFilter } from './components/book-title-fitler';
import { BookTypeFilter } from './components/book-type-filter';
import { BookYearFilter } from './components/book-year-filter';

const FILTER_COMPONENTS_MAP: Partial<Record<keyof IBookFilters, React.ComponentType<any>>> = {
  title: BookTitleFilter,
  year: BookYearFilter,
  author: BookAuthorFilter,
  type: BookTypeFilter,
  date: BookDateFilter,
  rating: BookRatingFilter,
  paper: BookPaperFilter,
  isLiveLib: BookIsLiveLibFilter,
  list: BookInListFilter,
  audio: BookReadAsAudioFilter,
};

type Props = ModalScreenProps<ModalRoutes.BookFilters>;

export class BookFiltersModal extends React.Component<Props> {
  initial = Object.assign({}, this.props.route.params.filters, { sort: this.props.route.params.sort });

  render() {
    const { filterFields, sortFields } = this.props.route.params;

    return (
      <Form defaultValues={this.initial} onSubmit={this.save}>
        <FormDialog style={styles.modalStyle} title='modal.filters'>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.filters}>
            {!!sortFields && <FormBookListSort fields={sortFields} />}

            {_.map(filterFields, this.renderFilter)}
          </ScrollView>

          <SubmitButton style={styles.buttonRow} label={t('button.apply')} />
        </FormDialog>
      </Form>
    );
  }

  renderFilter = (field: keyof IBookFilters) => {
    const Component = FILTER_COMPONENTS_MAP[field];

    if (!Component) return null;

    return <Component key={field} status={this.props.route.params.filters.status} onApply={this.save} />;
  };

  close = () => this.props.navigation.goBack();
  save = (form: Partial<IBookFilters> & { sort?: BookSort }) => {
    const fields = this.props.route.params.filterFields;

    this.props.route.params.setFilters(getFilters(form, fields), form.sort ?? { field: 'title', desc: false });

    this.close();
  };
}

function getFilters(form: Partial<IBookFilters>, fields: Array<keyof IBookFilters>): Partial<IBookFilters> {
  const filters: Partial<IBookFilters> = _.pick(form, fields.concat('status'));

  if (filters.title) {
    filters.title = filters.title.trim();
  }

  return _.omitBy(filters, isEmpty);
}
function isEmpty(value: unknown) {
  return value === null || value === undefined || value === '';
}

const styles = StyleSheet.create({
  modalStyle: {
    paddingBottom: 10,
  },
  scroll: {
    flexGrow: 0,
    marginBottom: 15,
  },
  filters: {
    paddingHorizontal: 20,
  },
  buttonRow: {
    alignItems: 'center',
    paddingBottom: 5,
  },
});
