import React from 'react';
import _ from 'lodash';
import { Text, TouchableOpacity, View } from 'react-native';
import { t } from 'services';
import { Icon } from 'components/icon';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
  children?: React.ReactNode;
  title: string;
  fields: any[];
  value: string;
  labelKey: string;
  onChange: (id: string) => void;
  onClose: () => void;
}

export class SelectList extends React.PureComponent<Props> {
  render() {
    return (
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={this.props.onClose}>
            <Text style={styles.title}>{t(this.props.title)}</Text>
          </TouchableOpacity>
          {this.props.children}
        </View>
        {this.renderList()}
      </View>
    );
  }

  renderList() {
    const { fields, value } = this.props;
    const labelKey = this.props.labelKey || 'label';

    return _.map(fields, field => (
      <TouchableOpacity key={field.id} style={styles.row} onPress={() => this.props.onChange(field.id)}>
        <Icon name={value === field.id ? 'check-circle' : 'circle'} size={18} color='textPrimary' />
        <Text style={styles.optionText}>{field.key ? t(field.key) : field[labelKey]}</Text>
      </TouchableOpacity>
    ));
  }
}

const styles = StyleSheet.create(theme => ({
  container: {
    flex: 1,
    alignItems: 'stretch',
    marginBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
  },
  title: {
    fontSize: 16,
    color: theme.colors.textPrimary,
    paddingVertical: 15,
  },
  optionText: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    marginLeft: 10,
  },
}));
