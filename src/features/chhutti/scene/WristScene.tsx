import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import { MathUtils, type Group, type Mesh } from 'three';
import { LIGHT, SKIN_TONE } from '../colours';
import type { Bell } from './bell';
import { Lights } from './Lights';
import { createSkin } from './skin';
import { BAND, HAND, throwUp } from './stage';
import type { Turn } from './turn';
import { useHand, useSkinMaps } from './useHand';
import { useSceneClock } from './useSceneClock';
import { WarmUp } from './WarmUp';
import { Wristband } from './Wristband';

export interface WristSceneProps {
  bell: Bell;
  turn: Turn;
  /** After signing: the camera pulls back and the whole hand goes up. */
  isPresent: boolean;
  ambient: boolean;
  isActive: boolean;
}

/** Close shows the band and the hand above it, as big as the space allows. Far shows the whole raised hand. Shares of the view. */
const SHOT = { CLOSE: { perHeight: 0.6, perWidth: 0.95, band: -0.24 }, FAR: { scale: 0.44, y: 0.44 } } as const;
const PULL_BACK = 4;
const SWAY = 0.55;

function Wrist({ bell, turn, isPresent, ambient }: Omit<WristSceneProps, 'isActive'>) {
  const hand = useHand();
  const maps = useSkinMaps();
  const skin = useMemo(() => createSkin(maps, SKIN_TONE), [maps]);
  const { width, height } = useThree((state) => state.viewport);
  const invalidate = useThree((state) => state.invalidate);
  const body = useRef<Group>(null);
  const wrist = useRef<Group>(null);
  const palm = useRef<Mesh>(null);
  const shot = useRef(isPresent ? 1 : 0);
  const close = Math.min(height * SHOT.CLOSE.perHeight, width * SHOT.CLOSE.perWidth);

  useEffect(() => invalidate(), [invalidate, isPresent]);
  useEffect(() => () => skin.dispose(), [skin]);

  useFrame(({ clock }, delta) => {
    if (!body.current || !wrist.current) return;
    const step = Math.min(delta, 0.05);
    shot.current = ambient ? MathUtils.damp(shot.current, isPresent ? 1 : 0, PULL_BACK, step) : Number(isPresent);
    const since = bell.since();
    const time = ambient ? clock.elapsedTime : 0;
    const scale = MathUtils.lerp(close, SHOT.FAR.scale * height, shot.current);
    const closeY = SHOT.CLOSE.band * height - BAND.Y * scale;
    const farY = SHOT.FAR.y * height - HAND.TIP * scale;
    const wave = isPresent ? Math.sin(time * 5) * 0.09 * shot.current : 0;
    body.current.scale.setScalar(scale);
    body.current.position.y = MathUtils.lerp(closeY, farY, shot.current) + (isPresent ? (throwUp(since, 0.5) - 1) * 0.2 : 0) + Math.sin(time * 1.1) * 0.012;
    body.current.rotation.z = -0.08 + wave;
    wrist.current.rotation.y = turn.step(step) + (turn.isDragging ? 0 : Math.sin(time * 0.75) * SWAY * (1 - shot.current * 0.6));
    if (palm.current?.morphTargetInfluences) palm.current.morphTargetInfluences[0] = (1 - shot.current) * 0.75 + Math.sin(time * 0.9) * 0.1;
  });

  return (
    <group ref={body}>
      <group ref={wrist}>
        <mesh ref={palm} args={[hand, skin]} />
        <Wristband />
      </group>
    </group>
  );
}

/** One wrist, close up, wearing the band. */
export default function WristScene({ isActive, ambient, ...rest }: WristSceneProps) {
  const { frameloop, dpr, onWarm, onStruggle } = useSceneClock({ isActive, ambient });
  return (
    <Canvas
      frameloop={frameloop}
      dpr={dpr}
      camera={{ position: [0, 0, 6], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
    >
      <Lights sky={0.5} />
      <directionalLight position={[3, 2.4, 3]} intensity={2.2} color={LIGHT.SUN} />
      <directionalLight position={[-2.4, 1.6, -2.6]} intensity={4.2} color={LIGHT.LAMP} />
      <directionalLight position={[-4, 0.4, 2]} intensity={0.6} color={LIGHT.FILL} />
      <Suspense fallback={null}>
        <Wrist ambient={ambient} {...rest} />
        <WarmUp onWarm={onWarm} onStruggle={onStruggle} />
      </Suspense>
    </Canvas>
  );
}
