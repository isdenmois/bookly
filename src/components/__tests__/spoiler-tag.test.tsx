import React from 'react';
import { Text } from 'react-native';
import { create, act } from 'react-test-renderer';
import { SpoilerText } from '../spoiler-tag';
import { lightTheme } from 'styles/themes';

it('SpoilerText hides and shows its contents', async () => {
  let tree: ReturnType<typeof create>;
  await act(async () => {
    tree = create(<SpoilerText>test</SpoilerText>);
  });

  const text = tree.root.findByType(Text);

  expect(text.props.style.backgroundColor).toBe(lightTheme.colors.textBody);

  await act(async () => {
    text.props.onPress();
  });

  expect(text.props.style.backgroundColor).toBe(lightTheme.colors.surfaceAlt);
});
