import { ListItem } from '@/components';
import { useEvent } from '@/utils/use-event';

import type { BookFormState } from '../book-filters.form';
import { useForm } from '../book-filters.form';

export function BookYearFilter() {
  const { form, submit, useValue } = useForm();
  const onChange = useEvent((value: string) => setYear(form, value));
  const year = useValue('year');

  return (
    <ListItem
      label='year'
      keyboardType='numeric'
      value={year ? String(year) : undefined}
      onChange={onChange}
      onSubmit={submit}
      clearable
    />
  );
}

function setYear(form: BookFormState, value: string) {
  if (!value || +value) {
    form.set('year', +value || undefined);
    form.set('date', undefined);
  }
}
