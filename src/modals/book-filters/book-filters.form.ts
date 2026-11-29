import type { BookFilters, BookSort } from '@/types/book-filters';
import { getForm } from '@/utils/form';

export type BookForm = Partial<BookFilters> & {
  sort?: BookSort;
};
export type BookFormState = ReturnType<typeof useForm>['form'];

const { useForm, useFormState, useFormValue } = getForm<BookForm>();

export { useForm, useFormState, useFormValue };
