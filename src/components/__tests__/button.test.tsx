import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '../button';
import { lightTheme } from 'styles/themes';

describe('Button', () => {
  it('renders its label and calls onPress', async () => {
    const onPress = jest.fn();
    const view = await render(<Button label='Superb' onPress={onPress} />);

    await fireEvent.press(view.getByText('Superb'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress while disabled', async () => {
    const onPress = jest.fn();
    const view = await render(<Button label='Nope' disabled onPress={onPress} testID='disabledButton' />);

    expect(view.getByTestId('disabledButton').props.accessibilityState).toEqual({ disabled: true });
    expect(onPress).not.toHaveBeenCalled();
  });

  it('uses the primary colour from the theme', async () => {
    const view = await render(<Button label='Themed' />);
    const container = view.getByText('Themed').parent;
    const raw = container?.props.style;
    const style = Object.assign({}, ...(Array.isArray(raw) ? raw.flat(Infinity) : [raw]));

    expect(style.backgroundColor).toBe(lightTheme.colors.primary);
  });
});
