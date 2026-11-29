import { database } from '@/store';
import type List from '@/store/list';
import { useEvent } from '@/utils/use-event';
import { usePromise } from '@/utils/use-observable';

import { useFormState } from '../book-filters.form';
import { EditableListItem } from './editable-list-item';

function getAllLists() {
  const lists = database.collections.get<List>('lists');

  return lists.query().fetch();
}

export function BookInListFilter() {
  const lists = usePromise(getAllLists, [], []);
  const [list, setFilter] = useFormState('list');
  const setList = useEvent((value: string) => setFilter(lists.find(i => i.id === value)));

  return (
    <EditableListItem title='modal.list' fields={lists} labelKey='name' value={list?.id} onChange={setList} clearable />
  );
}
