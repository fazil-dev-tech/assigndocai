/**
 * Extracts and compresses an image to a base64 jpeg format to save space.
 * 
 * @param {string|HTMLImageElement} imgResult The image source or element
 * @returns {Promise<string>} The compressed base64 image string
 */
export const extractImageBase64 = async (imgResult) => {
  if (!imgResult) return '';

  if (typeof imgResult === 'string' && imgResult.startsWith('data:')) {
    // If it's already a base64 string, let's compress it to save space
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 600;
        let w = img.width || 800;
        let h = img.height || 600;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = () => resolve(imgResult);
      img.src = imgResult;
    });
  }

  if (imgResult instanceof HTMLImageElement) {
    return new Promise((resolve) => {
      const toBase64 = () => {
        try {
          const canvas = document.createElement('canvas');
          const maxDim = 600;
          let w = imgResult.width || imgResult.naturalWidth || 800;
          let h = imgResult.height || imgResult.naturalHeight || 600;
          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(imgResult, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.7));
        } catch (e) { resolve(imgResult.src || ''); }
      };
      if (imgResult.complete) toBase64();
      else {
        imgResult.crossOrigin = 'anonymous';
        imgResult.onload = toBase64;
        imgResult.onerror = () => resolve(imgResult.src || '');
      }
    });
  }
  return imgResult?.src || '';
};
