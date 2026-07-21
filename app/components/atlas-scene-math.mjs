const DEG_TO_RAD = Math.PI / 180;

function positiveFinite(value, fallback) {
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

/**
 * Fit a perspective camera around a sphere while honoring the narrower of the
 * vertical and horizontal fields of view. The returned distance frames the
 * same asset consistently at portrait, square, and landscape aspect ratios.
 */
export function fitPerspectiveSphere(radius, verticalFovDegrees, aspect, padding = 1) {
  const safeRadius = positiveFinite(radius, 1);
  const safeAspect = positiveFinite(aspect, 1);
  const safePadding = positiveFinite(padding, 1);
  const verticalFov = positiveFinite(verticalFovDegrees, 35) * DEG_TO_RAD;
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * safeAspect);
  const limitingHalfAngle = Math.min(verticalFov, horizontalFov) / 2;
  const distance = (safeRadius / Math.sin(limitingHalfAngle)) * safePadding;

  return {
    distance,
    near: Math.max(0.01, distance - safeRadius * 1.65),
    far: distance + safeRadius * 8,
  };
}

/** Convert a camera orbit expressed as polar/azimuth angles into XYZ. */
export function sphericalCameraPosition(distance, polar, azimuth) {
  const radial = positiveFinite(distance, 1);
  const sinPolar = Math.sin(polar);
  return [
    radial * sinPolar * Math.sin(azimuth),
    radial * Math.cos(polar),
    radial * sinPolar * Math.cos(azimuth),
  ];
}

/** A stable unsigned FNV-1a hash for public atlas identifiers. */
export function stableStringHash(value) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** A deterministic value in the inclusive range [0, 1]. */
export function stableUnitInterval(value, salt = 0) {
  return stableStringHash(`${salt}:${value}`) / 0xffffffff;
}
