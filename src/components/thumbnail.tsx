import type { ResizeMode } from '@d11/react-native-fast-image';
import Image from '@d11/react-native-fast-image';

import { Avatar } from '@/components/avatar';

import { AutoSizeImage } from './auto-size-image';

const THUMBNAIL_URL = 'https://data.fantlab.ru/images/editions/big';
const getLURL = (id: string) => `https://s1.livelib.ru/boocover/${id}/200x305/d261/boocover.jpg`;

export function getThumbnailUrl(url: string) {
  if (+url) {
    return `${THUMBNAIL_URL}/${url}`;
  }

  if (url?.startsWith('l_')) {
    return getLURL(url.slice(2));
  }

  return url;
}

interface Props {
  url?: string;
  width?: number;
  height?: number;
  title?: string;
  auto?: 'height' | 'width';
  style?: any;
  resizeMode?: ResizeMode;
  cache?: boolean;
}

export function Thumbnail({ auto, style, title, width, height, url, resizeMode, cache }: Props) {
  if (!url) {
    return <Avatar style={style} width={width} height={height} title={title} />;
  }

  url = getThumbnailUrl(url);

  if (auto === 'height' || auto === 'width') {
    return <AutoSizeImage auto={auto} style={style} width={width} height={height ?? 0} url={url} cache={cache} />;
  }

  const source = { uri: url, cache: cache ? Image.cacheControl.immutable : Image.cacheControl.web };

  return <Image style={[style, { width, height }]} source={source} resizeMode={resizeMode} />;
}
