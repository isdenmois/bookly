import React from 'react';
import { Text } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import Tag from 'bbcode-to-react/lib/tag';

export class SpoilerTag extends Tag {
  toReact() {
    return <SpoilerText>{super.getComponents()}</SpoilerText>;
  }
}

export const SpoilerText = (props: { children: React.ReactNode }) => {
  const [spoiler, toggleSpoiler] = React.useState(true);
  const { theme } = useUnistyles();
  const backgroundColor = spoiler ? theme.colors.textBody : theme.colors.surfaceAlt;

  return (
    <Text style={{ backgroundColor, color: theme.colors.textBody }} onPress={() => toggleSpoiler(prev => !prev)}>
      {props.children}
    </Text>
  );
};
