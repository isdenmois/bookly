import type { ComponentProps, ReactNode } from 'react';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { View } from 'react-native';

import { Button, Dialog } from '@/components';
import { useEvent } from '@/utils/use-event';

import type { State } from './state';
import { createState } from './state';

const FormContext = createContext<IFormContext<any> | null>(null);

interface FormProps<T> {
  defaultValues: T;
  onSubmit: (form: T) => void;
  children: ReactNode;
}

interface IFormContext<T> {
  state: State<T>;
  form: State<T>;
  useValue<K extends keyof T>(field: K, defaultValue?: T[K]): T[K];
  submit: () => void;
}

export function Form<T>({ defaultValues, onSubmit, children }: FormProps<T>) {
  const form = useMemo(() => {
    const [state, useValue] = createState<T>(defaultValues);
    const submit = () => onSubmit(state.getState());

    return { state, form: state, useValue, submit };
  }, []);

  return <FormContext.Provider value={form}>{children}</FormContext.Provider>;
}

export function getForm<T>() {
  return {
    useFormValue<K extends keyof T>(field: K, defaultValue?: T[K]) {
      return useFormValue<T, K>(field, defaultValue);
    },
    useFormState<K extends keyof T>(field: K, defaultValue?: T[K]) {
      return useFormState<T, K>(field, defaultValue);
    },
    useForm() {
      return useForm<T>();
    },
  };
}

export function useFormValue<T, K extends keyof T>(field: K, defaultValue?: T[K]) {
  const { useValue } = useForm<T>();

  return useValue(field, defaultValue);
}

export function useFormState<T, K extends keyof T>(field: K, defaultValue?: T[K]) {
  const form = useForm<T>();
  const { useValue, state } = form;

  const value = useValue<K>(field, defaultValue);
  const setValue = useEvent((newValue: T[K]) => state.set(field, newValue));

  return [value, setValue, form] as const;
}

export function useForm<T = {}>(): IFormContext<T> {
  const context = useContext(FormContext);

  if (!context) {
    throw new Error('Form context is not available');
  }

  return context as IFormContext<T>;
}

type FormDialogProps = Omit<ComponentProps<typeof Dialog>, 'onApply'>;
export function FormDialog(props: FormDialogProps) {
  const changed = useRef(false);
  const { state, submit } = useForm();

  useEffect(() => {
    return state.watchAll(() => (changed.current = true));
  }, [state]);

  return <Dialog {...props} onApply={changed.current ? submit : undefined} />;
}

interface SubmitButtonProps {
  style?: StyleProp<ViewStyle>;
  label: string;
}

export function SubmitButton({ style, label }: SubmitButtonProps) {
  const [changed, setChanged] = useState(false);
  const { state, submit } = useForm();

  useEffect(() => {
    return state.watchAll(() => setChanged(true));
  }, [state]);

  if (!changed) return null;

  return (
    <View style={style}>
      <Button label={label} onPress={submit} />
    </View>
  );
}
