import { PerformanceMonitor } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { logger } from '@/lib/logger';

interface WarmUpProps {
  onWarm: () => void;
  onStruggle: () => void;
}

/**
 * Put last in a scene. Builds its shaders in the background, so the first frame does not freeze the page, and then
 * watches the frame rate.
 */
export function WarmUp({ onWarm, onStruggle }: WarmUpProps) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    let isCurrent = true;
    gl.compileAsync(scene, camera)
      .catch((error: unknown) => logger.error('[chhutti] shaders failed to warm up', { error }))
      .finally(() => {
        if (isCurrent) onWarm();
      });
    return () => {
      isCurrent = false;
    };
  }, [gl, scene, camera, onWarm]);

  return <PerformanceMonitor onDecline={onStruggle} />;
}
