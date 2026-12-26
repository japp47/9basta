import type { ThingSound } from '@/features/bag3d/sound';
import ball from './photos/ball.webp';
import boots from './photos/boots.webp';
import bottle from './photos/bottle.webp';
import calculator from './photos/calculator.webp';
import camera from './photos/camera.webp';
import cap from './photos/cap.webp';
import charger from './photos/charger.webp';
import coffee from './photos/coffee.webp';
import flask from './photos/flask.webp';
import glasses from './photos/glasses.webp';
import gloves from './photos/gloves.webp';
import headphones from './photos/headphones.webp';
import keys from './photos/keys.webp';
import laddoos from './photos/laddoos.webp';
import laptop from './photos/laptop.webp';
import notebook from './photos/notebook.webp';
import powerbank from './photos/powerbank.webp';
import samosa from './photos/samosa.webp';
import shaker from './photos/shaker.webp';
import shoes from './photos/shoes.webp';
import thermos from './photos/thermos.webp';
import tiffin from './photos/tiffin.webp';
import towel from './photos/towel.webp';
import wallet from './photos/wallet.webp';

interface Thing {
  label: string;
  src: string;
  width: number;
  height: number;
  /** What it sounds like against the others. */
  sound: ThingSound;
}

/** Photos of real things people carry, cut out, at the size of the file. Never a drawing or a 3D model. */
export const THINGS = {
  ball: { label: 'Ball', src: ball, width: 380, height: 374, sound: 'soft' },
  boots: { label: 'Boots', src: boots, width: 441, height: 600, sound: 'soft' },
  bottle: { label: 'Bottle', src: bottle, width: 224, height: 620, sound: 'steel' },
  calculator: { label: 'Calculator', src: calculator, width: 251, height: 520, sound: 'wood' },
  camera: { label: 'Camera', src: camera, width: 560, height: 441, sound: 'wood' },
  cap: { label: 'Cap', src: cap, width: 560, height: 361, sound: 'soft' },
  charger: { label: 'Charger', src: charger, width: 600, height: 236, sound: 'soft' },
  coffee: { label: 'Coffee', src: coffee, width: 327, height: 520, sound: 'paper' },
  flask: { label: 'Flask', src: flask, width: 366, height: 560, sound: 'steel' },
  glasses: { label: 'Shades', src: glasses, width: 520, height: 204, sound: 'glass' },
  gloves: { label: 'Gloves', src: gloves, width: 600, height: 562, sound: 'soft' },
  headphones: { label: 'Headphones', src: headphones, width: 560, height: 330, sound: 'soft' },
  keys: { label: 'Keys', src: keys, width: 480, height: 409, sound: 'steel' },
  laddoos: { label: 'Laddoos', src: laddoos, width: 560, height: 523, sound: 'glass' },
  laptop: { label: 'Laptop', src: laptop, width: 640, height: 454, sound: 'wood' },
  notebook: { label: 'Notebook', src: notebook, width: 560, height: 502, sound: 'paper' },
  powerbank: { label: 'Power bank', src: powerbank, width: 480, height: 426, sound: 'wood' },
  samosa: { label: 'Samosa', src: samosa, width: 460, height: 358, sound: 'paper' },
  shaker: { label: 'Shaker', src: shaker, width: 273, height: 560, sound: 'glass' },
  shoes: { label: 'Shoes', src: shoes, width: 580, height: 465, sound: 'soft' },
  thermos: { label: 'Chai flask', src: thermos, width: 251, height: 620, sound: 'steel' },
  tiffin: { label: 'Tiffin', src: tiffin, width: 334, height: 640, sound: 'steel' },
  towel: { label: 'Towel', src: towel, width: 440, height: 540, sound: 'soft' },
  wallet: { label: 'Wallet', src: wallet, width: 460, height: 417, sound: 'soft' },
} as const satisfies Record<string, Thing>;
export type ThingId = keyof typeof THINGS;
