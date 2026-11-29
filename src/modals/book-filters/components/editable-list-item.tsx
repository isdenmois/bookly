import type { ReactNode } from 'react';
import React from 'react';
import { Text } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import _ from 'lodash';

import { ListItem } from '@/components';
import { t } from '@/services';

import { SelectList } from './select-list';

interface Props {
  children?: ReactNode;
  title: string;
  fields: any[] | Record<string, string>;
  labelKey?: string;
  value?: string;
  clearable?: boolean;
  onChange?: (value: string) => void;
}

export class EditableListItem extends React.Component<Props> {
  state = { edit: false };

  fields: Array<{ id: string; label: string }> | null = this.props.labelKey
    ? null
    : _.map(this.props.fields as any, (label: string, id: string) => ({ id, label }));

  get label(): string | undefined {
    const { fields, labelKey, value: id } = this.props;

    if (!labelKey) {
      if (this.fields) {
        return this.fields.find(field => field.id === id)?.label;
      }

      return id ? (fields as Record<string, string>)[id] : undefined;
    }

    const obj = _.find<any>(fields, { id } as any);

    return obj?.key ? t(obj.key) : obj?.[labelKey];
  }

  render() {
    const { title, value, clearable, labelKey } = this.props;
    const options = (this.fields || this.props.fields) as any[];
    const edit = this.state.edit;

    return (
      <ListItem
        label={edit ? undefined : title}
        value={value}
        clearable={clearable && !edit}
        onPress={edit ? undefined : this.startEdit}
        onChange={this.props.onChange}
      >
        {edit && (
          <SelectList
            title={title}
            labelKey={labelKey ?? 'label'}
            fields={options as any[]}
            value={value ?? ''}
            onChange={this.setValue}
            onClose={this.close}
          >
            {this.props.children}
          </SelectList>
        )}
        {!edit && <Text style={styles.value}>{this.label}</Text>}
      </ListItem>
    );
  }

  close = () => this.setState({ edit: false });

  setValue = (value: string) => {
    this.props.onChange?.(value);
    this.close();
  };

  startEdit = () => this.setState({ edit: true });
}

const styles = StyleSheet.create(theme => ({
  value: {
    fontSize: 16,
    color: theme.colors.textPrimary,
    flex: 1,
    textAlign: 'right',
  },
}));
