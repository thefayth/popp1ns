export type PerspectiveSphereFit = {
  distance: number;
  near: number;
  far: number;
};

export function fitPerspectiveSphere(
  radius: number,
  verticalFovDegrees: number,
  aspect: number,
  padding?: number,
): PerspectiveSphereFit;

export function sphericalCameraPosition(
  distance: number,
  polar: number,
  azimuth: number,
): [number, number, number];

export function stableStringHash(value: string): number;
export function stableUnitInterval(value: string, salt?: number): number;
