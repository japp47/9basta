import { ContactShadows, Environment, Float, Lightformer } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { BagModel } from './BagModel';
import { BAG, CAMERA, LIGHT_COLOUR } from './constants';
import { JaaliModel } from './JaaliModel';
import type { BagModelSpec } from './model';
import type { Opener } from './opener';
import { OpenStage } from './OpenStage';
import type { Turntable } from './turntable';

export interface BagSceneProps {
  model: BagModelSpec;
  turntable: Turntable;
  mode: 'hero' | 'builder';
  ambient: boolean;
  isActive: boolean;
  opener?: Opener;
}

/** WebGL scene for the bag. Lazy-loaded: three.js only downloads on pages that show it. */
export default function BagScene({ model, turntable, mode, ambient, isActive, opener }: BagSceneProps) {
  const isHero = mode === 'hero';
  const motion = { turntable, animateEntrance: isHero && ambient, ambient, opener };
  const bag =
    model.kind === 'jaali' ? <JaaliModel colour={model.colour} charms={model.charms} {...motion} /> : <BagModel colour={model.colour} patch={model.patch} name={model.name} showTag={model.showTag} {...motion} />;
  return (
    <Canvas
      frameloop={isActive ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ position: [...CAMERA.POSITION], fov: CAMERA.FOV }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 5]} intensity={1.5} />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} color={LIGHT_COLOUR.WARM_FILL} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 3, 4]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} color={LIGHT_COLOUR.WARM_RIM} position={[-5, 0, 1]} rotation-y={Math.PI / 2} scale={[4, 4, 1]} />
        <Lightformer form="rect" intensity={0.8} position={[5, 1, -2]} rotation-y={-Math.PI / 2} scale={[4, 4, 1]} />
      </Environment>

      <Float enabled={isHero && ambient} speed={1.6} rotationIntensity={0.12} floatIntensity={0.35} floatingRange={[-0.05, 0.05]}>
        {opener ? (
          <OpenStage opener={opener} turntable={turntable} ambient={ambient}>
            {bag}
          </OpenStage>
        ) : (
          bag
        )}
      </Float>

      <ContactShadows position={[0, -BAG.HEIGHT / 2 - 0.05, 0]} opacity={0.38} scale={5} blur={2.6} far={2.5} resolution={512} frames={isHero && ambient ? Infinity : 40} />
    </Canvas>
  );
}
