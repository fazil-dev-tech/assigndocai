export const DEVICE_CAPABILITIES = {
  isLowEnd: false,
  supportsWebGL: true,
  prefersReducedMotion: false
};

export function checkDeviceCapabilities() {
  if (typeof window === 'undefined') return DEVICE_CAPABILITIES;
  
  // Check for reduced motion preference
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  DEVICE_CAPABILITIES.prefersReducedMotion = mediaQuery.matches;
  
  // Basic WebGL detection
  try {
    const canvas = document.createElement('canvas');
    DEVICE_CAPABILITIES.supportsWebGL = !!(window.WebGLRenderingContext && 
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch (e) {
    DEVICE_CAPABILITIES.supportsWebGL = false;
  }
  
  // Heuristic for low-end device (e.g., low memory or low core count)
  if (navigator.deviceMemory && navigator.deviceMemory < 4) {
    DEVICE_CAPABILITIES.isLowEnd = true;
  }
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) {
    DEVICE_CAPABILITIES.isLowEnd = true;
  }
  
  return DEVICE_CAPABILITIES;
}
