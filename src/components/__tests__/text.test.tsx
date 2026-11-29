import { render } from '@testing-library/react-native';

import { lightTheme } from '@/styles/themes';

import type { TextVariant } from '../text';
import { Text } from '../text';

describe('Text', () => {
  it.each<[TextVariant, number]>([
    ['display', 24],
    ['heading', 21],
    ['title', 20],
    ['body', 16],
    ['bodySm', 14],
    ['caption', 12],
    ['captionSm', 11],
    ['button', 16],
    ['tile', 18],
  ])('renders the %s variant', async (variant, expected) => {
    const view = await render(<Text testID='text' variant={variant} />);
    const style = view.getByTestId('text').props.style.flat();

    expect(style.reduce((acc: object, item: object) => Object.assign(acc, item), {}).fontSize).toBe(expected);
  });

  it('resolves semantic colours through the theme', async () => {
    const view = await render(<Text testID='text' color='textSecondary' />);
    const style = view.getByTestId('text').props.style.flat();

    expect(style.reduce((acc: object, item: object) => Object.assign(acc, item), {}).color).toBe(
      lightTheme.colors.textSecondary,
    );
  });
});
