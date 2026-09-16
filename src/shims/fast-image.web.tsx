import React from 'react';
import { Image } from 'react-native';

// Web replacement for @d11/react-native-fast-image: plain react-native-web Image
// with the same static properties the native package exposes.
const FastImage: any = (props: any) => <Image {...props} />;

FastImage.resizeMode = {
  contain: 'contain',
  cover: 'cover',
  stretch: 'stretch',
  center: 'center',
};
FastImage.cacheControl = {
  immutable: 'immutable',
  web: 'web',
  cacheOnly: 'cacheOnly',
};
FastImage.priority = {
  low: 'low',
  normal: 'normal',
  high: 'high',
};
FastImage.preload = () => undefined;

export default FastImage;
