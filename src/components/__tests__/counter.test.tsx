import React from 'react';
import { render } from '@testing-library/react-native';
import { Counter } from '../counter';

it('Counter renders its value and label', async () => {
  const view = await render(<Counter value={10} label='Total' testID='counter' />);

  expect(view.getByText('10')).toBeTruthy();
  expect(view.getByText('Total')).toBeTruthy();
  expect(view.getByTestId('counter')).toBeTruthy();
});
