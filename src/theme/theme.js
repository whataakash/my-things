export const colors = {
  surface: '#FAF8F5',
  surfaceDim: '#F4F1EC',
  surfaceLowest: '#FFFFFF',
  surfaceContainer: '#EDE8E1',
  surfaceHigh: '#E7E2DA',
  surfaceHighest: '#E1DBD2',
  onSurface: '#1B1C1D',
  onSurfaceVariant: '#44474E',

  primary: '#3E5A80',
  onPrimary: '#FFFFFF',
  primaryContainer: '#D8E2FF',
  onPrimaryContainer: '#001A41',

  secondary: '#4F616E',
  secondaryContainer: '#D2E5F5',
  onSecondaryContainer: '#0B1D29',

  activeBg: '#D4E8D4',
  activeText: '#103814',
  warningBg: '#FFDDB8',
  warningText: '#2B1700',
  expiredBg: '#E8E2DD',
  expiredText: '#201A17',
  errorBg: '#FFDAD6',
  error: '#BA1A1A',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 28,
  full: 9999,
};

export const typography = {
  headline: { fontSize: 24, fontWeight: '600', color: colors.onSurface },
  titleLg: { fontSize: 20, fontWeight: '600', color: colors.onSurface },
  titleMd: { fontSize: 16, fontWeight: '500', color: colors.onSurface },
  titleSm: { fontSize: 14, fontWeight: '500', color: colors.onSurface },
  bodyMd: { fontSize: 14, fontWeight: '400', color: colors.onSurfaceVariant },
  bodySm: { fontSize: 12, fontWeight: '400', color: colors.onSurfaceVariant },
  labelMd: { fontSize: 12, fontWeight: '500', color: colors.onSurface },
};
