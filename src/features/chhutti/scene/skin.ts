import { MeshStandardMaterial, ShaderChunk, Vector2, type WebGLProgramParametersWithUniforms } from 'three';
import type { SkinMaps } from './useHand';

/** How far light creeps round into the shadow side, per colour. Red goes furthest: that is what makes skin look alive. */
const CREEP = /* glsl */ `
  float facing = dot( geometryNormal, directLight.direction );
  vec3 creep = vec3( 0.34, 0.13, 0.07 );
  vec3 soft = clamp( ( vec3( facing ) + creep ) / ( ( 1.0 + creep ) * ( 1.0 + creep ) ), 0.0, 1.0 ) * directLight.color;
`;
/** The line in three.js's lighting that is swapped for the soft version. skin.test.ts fails if an update moves it. */
const CHUNK = 'lights_physical_pars_fragment';
export const LIT_BY = 'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );';
export const softLight = (): string => ShaderChunk[CHUNK].replace(LIT_BY, CREEP + LIT_BY.replace('irradiance', 'soft'));

/** The arm sinks into the dark below the wrist, so the hands are what you see. In the hand's own units. */
const FADE = { FROM: '-0.35', TO: '-1.9', DARKEST: '0.08' } as const;

/** Skin for a hand you see up close. `tone` runs from the light picture (0) to the dark one (1). */
export function createSkin(maps: SkinMaps, tone: number): MeshStandardMaterial {
  const material = new MeshStandardMaterial({ map: maps.light, normalMap: maps.normal, normalScale: new Vector2(0.7, 0.7), roughness: 0.55 });
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uDark = { value: maps.dark };
    shader.uniforms.uTone = { value: tone };
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAlong;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlong = position.y;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uDark;\nuniform float uTone;\nvarying float vAlong;')
      .replace(
        '#include <map_fragment>',
        `diffuseColor.rgb *= mix( texture2D( map, vMapUv ).rgb, texture2D( uDark, vMapUv ).rgb, uTone );
        diffuseColor.rgb *= mix( ${FADE.DARKEST}, 1.0, smoothstep( ${FADE.TO}, ${FADE.FROM}, vAlong ) );`,
      )
      .replace(`#include <${CHUNK}>`, softLight());
  };
  return material;
}
