import React, { ReactNode } from 'react';
import _ from 'lodash';
import { Text } from 'react-native';
import { ListItem } from 'components';
import { SelectList } from './select-list';
import { t } from 'services';
import { StyleSheet } from 'react-native-unistyles';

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

  fields = this.props.labelKey ? null : _.map(this.props.fields, (label, id) => ({ id, label }));

  get label() {
    const { fields, labelKey, value: id } = this.props;
    if (!labelKey) {
      return fields[id];
    }
    const obj = _.find<any>(fields, { id } as any);

    return obj?.key ? t(obj.key) : obj?.[labelKey];
  }

  render() {
    const { title, value, clearable, labelKey } = this.props;
    const options = this.fields || this.props.fields;
    const edit = this.state.edit;

    return (
      <ListItem
        label={edit ? null : title}
        value={value}
        clearable={clearable && !edit}
        onPress={edit ? null : this.startEdit}
        onChange={this.props.onChange}
      >
        {edit && (
          <SelectList
            title={title}
            labelKey={labelKey}
            fields={options as any[]}
            value={value}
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

  setValue = value => {
    this.props.onChange(value);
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
