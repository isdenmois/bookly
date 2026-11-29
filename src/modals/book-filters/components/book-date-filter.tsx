import { useMemo, useState } from 'react';

import { Calendar } from '@/components';
import { formatDate } from '@/utils/date';
import { useEvent } from '@/utils/use-event';

import { useForm } from '../book-filters.form';
import { OpenableListItem } from './openable-list-item';

export function formatPeriod(period?: { from?: Date; to?: Date } | null) {
  const value = period || ({} as { from?: Date; to?: Date });
  const { from, to } = value;

  return from && to ? `${formatDate(from)} - ${formatDate(to)}` : '';
}

export function BookDateFilter() {
  const { form, useValue } = useForm();
  const date = formatPeriod(useValue('date'));
  const today = useMemo(() => new Date(), []);

  const [startDate, setStartDate] = useState<Date | undefined>(form.date?.from);
  const [endDate, setEndDate] = useState<Date | undefined>(form.date?.to);

  const setDate = useEvent((from: Date, to: Date) => {
    form.set('date', { from, to });
    form.set('year', undefined);
  });
  const onChange = useEvent(({ startDate, endDate }: { startDate: Date; endDate?: Date }) => {
    setStartDate(startDate);
    setEndDate(startDate);

    if (endDate) {
      setDate(startDate, endDate);
    }
  });

  const clear = useEvent(() => form.set('date', undefined));
  const resetState = useEvent(() => {
    setStartDate(undefined);
    setEndDate(undefined);
  });

  return (
    <OpenableListItem title='modal.date' viewValue={date} onClear={clear} onClose={resetState}>
      <Calendar startDate={startDate} endDate={endDate} maxDate={today} onChange={onChange} />
    </OpenableListItem>
  );
}
