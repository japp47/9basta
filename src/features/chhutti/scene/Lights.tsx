import { Environment, Lightformer } from '@react-three/drei';
import { LIGHT } from '../colours';

/** Studio reflections and a little light from everywhere. Each scene adds its own lamps. */
export function Lights({ sky = 0.75 }: { sky?: number }) {
  return (
    <>
      <hemisphereLight args={[LIGHT.FILL, LIGHT.GROUND, sky]} />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={[LIGHT.ROOM]} />
        <Lightformer form="rect" intensity={3.2} color={LIGHT.SUN} position={[2.5, 3, 3]} scale={[4, 1.4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} color={LIGHT.FILL} position={[-5, 1, 2]} scale={[1.2, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="circle" intensity={2.4} color="#FFFFFF" position={[0, 2.4, 6]} scale={1.4} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.9} color={LIGHT.SUN} position={[0, -4, 3]} scale={[8, 0.7, 1]} target={[0, 0, 0]} />
      </Environment>
    </>
  );
}
