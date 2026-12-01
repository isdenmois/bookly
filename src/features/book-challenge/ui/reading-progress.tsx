import type { FC } from 'react';
import { useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';
import { Circle, Svg, Text } from 'react-native-svg';
import { useUnistyles } from 'react-native-unistyles';

import { useStore } from '@nanostores/react';

import { $readBooksCountByChallenge } from '@/entities/book';
import { $challengeCount } from '@/entities/settings';
import { useEvent } from '@/utils/use-event';

import { getReadingProgress } from '../lib';

const STROKE_WIDTH = 10;
let priorSize = 139;

export const ReadingProgress: FC = () => {
  const readCount = useStore($readBooksCountByChallenge);
  const challengeCount = useStore($challengeCount);
  const { theme } = useUnistyles();

  const [size, setSize] = useState<number>(priorSize);

  const center = size / 2;
  const radius = size / 2 - STROKE_WIDTH / 2;
  const circumference = 2 * Math.PI * radius;

  const { filled, overflow } = getReadingProgress(readCount, challengeCount);
  const offset = (1 - filled) * circumference;
  const overflowLength = overflow * circumference;
  const labelColor = overflow > 0 ? theme.colors.accent : theme.colors.textPrimary;
  const onLayout = useEvent((e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;

    if (width > 0 && size !== width) {
      priorSize = width;
      setSize(priorSize);
    }
  });

  return (
    <View onLayout={onLayout}>
      <Svg width={size} height={size}>
        <Circle
          stroke={theme.colors.surfaceMuted}
          cx={center}
          cy={center}
          r={radius}
          strokeWidth={STROKE_WIDTH}
          fill='transparent'
        />

        <Circle
          stroke={theme.colors.primary}
          cx={center}
          cy={center}
          r={radius}
          strokeWidth={STROKE_WIDTH}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          fill='transparent'
          transform={`rotate(-90 ${center} ${center})`}
        />

        {overflow > 0 && (
          <Circle
            stroke={theme.colors.accent}
            cx={center}
            cy={center}
            r={radius}
            strokeWidth={STROKE_WIDTH}
            strokeDasharray={`${overflowLength} ${circumference}`}
            fill='transparent'
            transform={`rotate(-90 ${center} ${center})`}
          />
        )}

        <Text
          x={center}
          y={center}
          fontSize={24}
          textAnchor='middle'
          stroke={labelColor}
          fill={labelColor}
          strokeWidth='1px'
          dy='.3em'
        >
          {`${readCount} / ${challengeCount}`}
        </Text>
      </Svg>
    </View>
  );
};
