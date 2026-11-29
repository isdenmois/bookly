import { useMemo } from 'react';

import _ from 'lodash';

import { TouchIcon } from '@/components';
import { useEvent } from '@/utils/use-event';

import { useFormState } from '../book-filters.form';
import { EditableListItem } from './editable-list-item';

const FIELDS = [
  { id: 'date', key: 'modal.date' },
  { id: 'title', key: 'modal.title' },
  { id: 'rating', key: 'modal.rating' },
  { id: 'author', key: 'author' },
  { id: 'id', name: 'id' },
  { id: 'createdAt', key: 'modal.by-add' },
];

interface Props {
  title?: string;
  fields: string[];
  value: any;
  onChange: (params: any) => void;
}

export function BookListSort({ title, fields, value, onChange }: Props) {
  const toggleDesc = useEvent(() => {
    onChange({ field: value.field, desc: !value.desc });
  });

  const setField = useEvent((field: string) => onChange({ field, desc: value.desc }));
  const listFields: any = useMemo(() => _.pickBy(FIELDS, f => fields.includes(f.id)), [fields]);

  return (
    <EditableListItem
      title={title || 'modal.sort'}
      fields={listFields}
      value={value.field}
      labelKey='name'
      onChange={setField}
    >
      <TouchIcon
        name={value.desc ? 'sort-alpha-up' : 'sort-alpha-down'}
        paddingVertical={15}
        paddingLeft={15}
        size={18}
        color='textPrimary'
        onPress={toggleDesc}
      />
    </EditableListItem>
  );
}

export function FormBookListSort({ fields }: { fields: string[] }) {
  const [value, onChange] = useFormState('sort');

  return <BookListSort fields={fields} value={value} onChange={onChange} />;
}
