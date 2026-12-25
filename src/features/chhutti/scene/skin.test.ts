import { ShaderChunk } from 'three';
import { LIT_BY, softLight } from './skin';

describe('Skin', () => {
  it('still finds the line to soften in three.js', () => {
    expect(ShaderChunk.lights_physical_pars_fragment).toContain(LIT_BY);
    expect(softLight()).toContain('reflectedLight.directDiffuse += soft *');
  });
});
