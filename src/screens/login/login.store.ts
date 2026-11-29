import { useState } from 'react';
import { ToastAndroid } from 'react-native';

import { settings, syncService } from '@/services';
import { useEvent } from '@/utils/use-event';

export function useLoginStore() {
  const [login, setLogin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submit = useEvent(async () => {
    setSubmitting(true);
    const writableSettings: any = settings;

    try {
      writableSettings.userId = login;

      await syncService.sync();

      settings.set('userId', login);
    } catch (e) {
      ToastAndroid.show(e instanceof Error ? e.message : 'Не удалось войти', ToastAndroid.SHORT);

      writableSettings.userId = '';
    } finally {
      setLogin('');
      setSubmitting(false);
    }
  });

  return { login, setLogin, submit, submitting };
}
