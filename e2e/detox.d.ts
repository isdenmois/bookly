/// <reference types="detox" />

/**
 * Detox overrides the global `expect` at runtime with its own matchers, but its
 * typings only describe that facade as `Detox.Expect` and do not augment Jest.
 * This adds the Detox element matchers to Jest's matcher interface so the e2e
 * suite type-checks with its global `expect`, while keeping the rest of Jest's
 * matchers (`.not`, `toBe`, …) available.
 */
declare global {
  namespace jest {
    interface Matchers<R, T = {}> {
      toBeVisible(pct?: number): R;
      /** @deprecated Use `.not.toBeVisible()` instead. */
      toBeNotVisible(): R;
      toExist(): R;
      /** @deprecated Use `.not.toExist()` instead. */
      toNotExist(): R;
      toBeFocused(): R;
      /** @deprecated Use `.not.toBeFocused()` instead. */
      toBeNotFocused(): R;
      toHaveText(text: string | RegExp): R;
      toHaveLabel(label: string): R;
      toHaveId(id: string): R;
      toHaveToggleValue(value: boolean): R;
      toHaveValue(value: unknown): R;
      toHaveSliderPosition(position: number, tolerance?: number): R;
    }
  }
}

export {};
