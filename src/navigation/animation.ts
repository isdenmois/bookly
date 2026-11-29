import type { StackAnimationName } from '@react-navigation/stack';

import { IS_E2E } from '@/services/config';

/**
 * E2E runs without screen transitions: Detox treats an in-flight animation as
 * "not idle", so every push, pop and modal dismissal would otherwise cost a
 * few hundred milliseconds. Tab switches are not animated by default.
 */
export const stackAnimation: StackAnimationName = IS_E2E ? 'none' : 'default';
