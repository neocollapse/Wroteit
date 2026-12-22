/** Gross amounts are integer minor currency units, before processing fees and taxes. */
export const PLATFORM_FEE_BPS = 1000;
export const AUTHOR_SHARE_BPS = 9000;

export function splitRevenue(grossMinor: number) {
  if (!Number.isSafeInteger(grossMinor) || grossMinor < 0) {
    throw new RangeError('Gross amount must be a nonnegative safe integer.');
  }
  // Round the platform fee to the nearest minor unit, ties upward.
  const platformFeeMinor = Math.floor(grossMinor / 10) + (grossMinor % 10 >= 5 ? 1 : 0);
  return { grossMinor, platformFeeMinor, authorShareMinor: grossMinor - platformFeeMinor };
}
