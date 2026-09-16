import React from 'react';
import { render } from '@testing-library/react-native';
import { TextL, TextM, TextS, TextXL, TextXs } from '../text';

describe('Text', () => {
  it.each([
    ['Xs', TextXs, 11],
    ['S', TextS, 12],
    ['M', TextM, 16],
    ['L', TextL, 21],
    ['XL', TextXL, 20],
  ])('renders %s size', async (title, Component, expected) => {
    const style = (await render(<Component testID='text' />)).getByTestId('text').props.style;

    expect(style[0].fontSize).toBe(expected);
  });
});
