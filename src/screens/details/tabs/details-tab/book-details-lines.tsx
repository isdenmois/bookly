import type { Insets } from 'react-native';
import { Alert, Text, ToastAndroid, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { Model } from '@nozbe/watermelondb';

import { Checkbox } from '@/components';
import { t } from '@/services';
import { database } from '@/store';

interface Props {
  description: string;
}

interface ViewListProps {
  title: string | number;
  value?: any;
}

interface ViewListTouchableProps extends ViewListProps {
  onPress?: () => void;
  onLongPress?: () => void;
}

interface ViewLineModelRemoveProps {
  warning: string;
  model: Model;
}

interface ViewLineActionProps {
  title: string;
  onPress?: () => void;
  onLongPress?: () => void;
}

interface ViewMultilineProps {
  title: string;
  items: string[];
  onPress?: (item: string) => void;
}

const hitSlop: Insets = { top: 20, right: 20, bottom: 20, left: 20 };

export const BookDescriptionLine = (props: Props) => {
  return (
    <View style={styles.descriptionRow}>
      <Text style={styles.headerTitle}>{t('details.desc')}</Text>
      <Text style={styles.value}>{props.description}</Text>
    </View>
  );
};

export const ViewLine = (props: ViewListProps) => {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{props.title}</Text>
      <Text style={styles.value}>{props.value}</Text>
    </View>
  );
};

export const ViewLineCheckbox = ({
  title,
  value,
  onToggle,
}: {
  title: string;
  value: boolean;
  onToggle: () => void;
}) => {
  return (
    <TouchableOpacity style={styles.checkboxRow} onPress={onToggle}>
      <Text style={styles.value}>{title}</Text>
      <Checkbox value={value} onValueChange={onToggle} />
    </TouchableOpacity>
  );
};

export const ViewLineTouchable = (props: ViewListTouchableProps) => {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{props.title}</Text>
      <TouchableOpacity onPress={props.onPress} onLongPress={props.onLongPress} hitSlop={hitSlop}>
        <Text style={styles.value}>{props.value}</Text>
      </TouchableOpacity>
    </View>
  );
};

export function ViewLineModelRemove(props: ViewLineModelRemoveProps) {
  const onPress = () => confirmRemoveModel(props.model, props.warning);

  return (
    <View style={styles.row}>
      <TouchableOpacity onPress={onPress} hitSlop={hitSlop}>
        <Text style={styles.dangerousText}>{props.warning}</Text>
      </TouchableOpacity>
    </View>
  );
}

export function ViewLineAction({ title, onPress, onLongPress }: ViewLineActionProps) {
  return (
    <View style={styles.row}>
      <TouchableOpacity onPress={onPress} onLongPress={onLongPress} hitSlop={hitSlop}>
        <Text style={styles.actionText}>{title}</Text>
      </TouchableOpacity>
    </View>
  );
}

export function ViewMultiline({ title, items, onPress }: ViewMultilineProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>

      {items.map(item => (
        <TouchableOpacity key={item} onPress={() => onPress?.(item)}>
          <Text style={styles.value}>{item}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export function confirm(title: string, message?: string) {
  return new Promise((resolve, reject) => {
    Alert.alert(message ? title : null, message || title, [
      { text: 'Отменить', style: 'cancel', onPress: reject },
      { text: 'OK', onPress: resolve, style: 'destructive' },
    ]);
  });
}

export function confirmRemoveModel(model: Model, warning: string) {
  confirm('Удаление', `Вы действительно хотите ${warning.toLowerCase()}? Это действие нельзя отменить`).then(() =>
    removeModel(model),
  );
}

function removeModel(model: any) {
  database.write(() => model.markAsDeleted()).then(() => ToastAndroid.show('Удалено из коллекции', ToastAndroid.LONG));
}

const styles = StyleSheet.create(theme => ({
  row: {
    marginBottom: 20,
  },
  checkboxRow: {
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  descriptionRow: {
    marginTop: 10,
    marginBottom: 20,
  },
  title: {
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  headerTitle: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginBottom: 10,
  },
  value: {
    color: theme.colors.textPrimary,
    fontSize: 18,
  },
  dangerousText: {
    color: theme.colors.danger,
    fontSize: 18,
  },
  actionText: {
    color: theme.colors.link,
    fontSize: 18,
  },
}));
