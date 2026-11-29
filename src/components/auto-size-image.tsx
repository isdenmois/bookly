import React from 'react';

import type { OnLoadEvent, Source } from '@d11/react-native-fast-image';
import Image from '@d11/react-native-fast-image';

interface Props {
  url: string;
  auto: 'width' | 'height';
  height: number;
  width?: number;
  style?: any;
  cache?: boolean;
}

interface ImageSize {
  width: number;
  height: number;
}

const CACHE: Map<string, ImageSize> = new Map();

export class AutoSizeImage extends React.PureComponent<Props, ImageSize> {
  state: ImageSize = this.getInitialState();
  private _source: Source | null = null;
  private _style: any[] | null = null;

  get source() {
    if (!this._source || this.props.url !== this._source.uri) {
      this._source = {
        uri: this.props.url,
        cache: this.props.cache ? Image.cacheControl.immutable : Image.cacheControl.web,
      };
    }

    return this._source;
  }

  get style() {
    if (!this._style || this._style[1] !== this.state) {
      this._style = [this.props.style, this.state];
    }

    return this._style;
  }

  render() {
    return (
      <Image style={this.style} source={this.source} onLoad={this.setSize} resizeMode={Image.resizeMode.stretch} />
    );
  }

  getInitialState(): ImageSize {
    const cached = CACHE.get(this.props.url);

    if (cached) {
      return this.getImageSize(cached);
    }

    return { width: this.props.width ?? 0, height: this.props.height };
  }

  getImageSize(original: ImageSize): ImageSize {
    let { width, height } = this.props;

    if (this.props.auto === 'height') {
      height = (original.height * (width ?? 0)) / original.width;
    } else {
      width = (original.width * height) / original.height;
    }

    return { width: width ?? 0, height: height ?? 0 };
  }

  setSize = (event: OnLoadEvent) => {
    const { width, height } = event.nativeEvent;

    if (!CACHE.has(this.props.url)) {
      CACHE.set(this.props.url, { width, height });
    }

    const size = this.getImageSize({ width, height });

    if (size.height !== this.state.height || size.width !== this.state.width) {
      this.setState(size);
    }
  };
}
