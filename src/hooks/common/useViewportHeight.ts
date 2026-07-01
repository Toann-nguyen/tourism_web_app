import { useEffect, useState } from 'react';

interface UseViewportHeightOptions {
  offset?: number;
  minHeight?: number;
  maxHeight?: number;
}

export function useViewportHeight(options: UseViewportHeightOptions = {}) {
  const { offset = 0, minHeight = 200, maxHeight } = options;
  const [height, setHeight] = useState<number>(0);

  useEffect(() => {
    const calculateHeight = () => {
      const viewportHeight = window.innerHeight;
      let calculatedHeight = viewportHeight - offset;

      // Apply min/max constraints
      if (minHeight) {
        calculatedHeight = Math.max(calculatedHeight, minHeight);
      }

      if (maxHeight) {
        calculatedHeight = Math.min(calculatedHeight, maxHeight);
      }

      setHeight(calculatedHeight);
    };

    // Calculate initial height
    calculateHeight();

    // Recalculate on resize
    window.addEventListener('resize', calculateHeight);

    return () => {
      window.removeEventListener('resize', calculateHeight);
    };
  }, [offset, minHeight, maxHeight]);

  return height;
}
