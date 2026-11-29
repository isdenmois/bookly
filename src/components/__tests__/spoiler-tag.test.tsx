import { Text } from 'react-native';
import { act, create } from 'react-test-renderer';

import { lightTheme } from '@/styles/themes';

import { SpoilerText } from '../spoiler-tag';

it('SpoilerText hides and shows its contents', async () => {
  let tree!: ReturnType<typeof create>;
  await act(async () => {
    // biome-ignore lint/correctness/noReactNativeRawText: SpoilerText renders its children inside a Text
    tree = create(<SpoilerText>test</SpoilerText>);
  });

  const text = tree.root.findByType(Text);

  expect(text.props.style.backgroundColor).toBe(lightTheme.colors.textBody);

  await act(async () => {
    text.props.onPress();
  });

  expect(text.props.style.backgroundColor).toBe(lightTheme.colors.surfaceAlt);
});
