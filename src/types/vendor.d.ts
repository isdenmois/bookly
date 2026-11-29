declare module 'hoist-non-react-statics' {
  import type { ComponentType } from 'react';

  function hoistNonReactStatics<T extends ComponentType<any>, S extends object>(target: T, source: S): T;

  export = hoistNonReactStatics;
}

declare module 'bbcode-to-react/lib/parser';
declare module 'bbcode-to-react/lib/tag';
