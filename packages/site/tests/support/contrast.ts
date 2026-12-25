/** The relative luminance of an `rgb()` color, as WCAG defines it. */
function luminance(color: string): number {
  const [red, green, blue] = color.match(/\d+/gu)!.map((channel) => {
    const value = Number(channel) / 255;

    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** The contrast ratio of two opaque `rgb()` colors, as WCAG defines it. */
export function contrast(first: string, second: string): number {
  const [dark, light] = [luminance(first), luminance(second)].sort(
    (a, b) => a - b,
  ) as [number, number];

  return (light + 0.05) / (dark + 0.05);
}
