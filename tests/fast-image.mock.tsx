import React from 'react';
import { Image } from 'react-native';

// Runtime stub for @d11/react-native-fast-image used by jest (types still come from the real package).
const FastImage = (props: any) => <Image {...props} />;

(FastImage as any).resizeMode = {
  contain: 'contain',
  cover: 'cover',
  stretch: 'stretch',
  center: 'center',
};
(FastImage as any).cacheControl = {
  immutable: 'immutable',
  web: 'web',
  cacheOnly: 'cacheOnly',
};
(FastImage as any).priority = {
  low: 'low',
  normal: 'normal',
  high: 'high',
};
(FastImage as any).preload = () => undefined;

export default FastImage;
