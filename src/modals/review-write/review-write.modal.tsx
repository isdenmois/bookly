import React from 'react';
import { ScrollView, TextInput, ToastAndroid } from 'react-native';
import { createReview } from 'store/review';
import { dbAction } from 'services/db';
import { database } from 'store';
import { ModalRoutes, ModalScreenProps } from 'navigation/routes';
import { t } from 'services';
import { Button, Dialog } from 'components';
import { StyleSheet } from 'react-native-unistyles';

type Props = ModalScreenProps<ModalRoutes.ReviewWrite>;

interface State {
  changed: boolean;
  body: string;
}

const NUMBER_OF_LINES = 10;

export class ReviewWriteModal extends React.Component<Props, State> {
  state = { changed: false, body: this.props.route.params.review ? this.props.route.params.review.body : '' };

  buttonTitle = t(this.props.route.params.review ? 'button.update' : 'button.add');

  render() {
    const changed = this.state.changed && Boolean(this.state.body);

    return (
      <Dialog style={styles.dialog} title={this.props.route.params.book.title} onApply={changed && this.save}>
        <ScrollView style={styles.scroll}>
          <TextInput
            style={styles.text}
            placeholder={t('modal.enter-review')}
            value={this.state.body}
            onChangeText={this.setBody}
            numberOfLines={NUMBER_OF_LINES}
            multiline
          />
        </ScrollView>

        <Button
          disabled={!changed}
          label={this.buttonTitle}
          style={styles.button}
          textStyle={styles.buttonText}
          onPress={this.save}
        />
      </Dialog>
    );
  }

  setBody = body => this.setState({ body, changed: true });

  save = () => {
    if (this.props.route.params.review) {
      this.updateReview();
    } else {
      this.createReview();
    }

    this.props.navigation.goBack();
  };

  async updateReview() {
    await this.props.route.params.review.setBody(this.state.body);

    ToastAndroid.show(t('modal.review-updated'), ToastAndroid.SHORT);
  }

  @dbAction async createReview() {
    const record = await createReview(database, this.props.route.params.book, this.state.body);

    ToastAndroid.show(t('modal.review-added'), ToastAndroid.SHORT);

    return record;
  }
}

const styles = StyleSheet.create(theme => ({
  dialog: {
    paddingHorizontal: 15,
    paddingVertical: 15,
    overflow: 'hidden',
  },
  scroll: {
    borderColor: theme.colors.border,
    borderWidth: 0.5,
    borderRadius: 10,
  },
  text: {
    fontSize: 14,
    paddingVertical: 8,
    paddingHorizontal: 8,
    textAlignVertical: 'top',
    color: theme.colors.textPrimary,
  },
  button: {
    marginTop: 20,
  },
  buttonText: {
    flex: 1,
  },
}));
