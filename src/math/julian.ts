export const J2000_JULIAN_DATE = 2_451_545
export const UNIX_EPOCH_JULIAN_DATE = 2_440_587.5
export const MILLISECONDS_PER_DAY = 86_400_000

export const dateToJulianDate = (date: Date): number =>
  UNIX_EPOCH_JULIAN_DATE + date.getTime() / MILLISECONDS_PER_DAY

export const timestampToJulianDate = (timestampMs: number): number =>
  UNIX_EPOCH_JULIAN_DATE + timestampMs / MILLISECONDS_PER_DAY

export const julianDateToTimestamp = (julianDate: number): number =>
  (julianDate - UNIX_EPOCH_JULIAN_DATE) * MILLISECONDS_PER_DAY
