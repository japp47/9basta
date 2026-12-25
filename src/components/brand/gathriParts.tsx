import type { ReactNode } from 'react';
import type { CityId } from '@/constants/catalog';

export const GATHRI_MOODS = ['calm', 'happy', 'wink', 'wide', 'sleepy', 'out'] as const;
export type GathriMood = (typeof GATHRI_MOODS)[number];
export type GathriMotif = CityId | 'none';

interface PartColours {
  color: string;
  bg: string;
  accent: string;
}

const STROKE = { fill: 'none', strokeWidth: 4.5, strokeLinecap: 'round' } as const;

/** Eyes per mood. Record<GathriMood, …> makes the compiler ask for every new mood. */
export const GATHRI_EYES: Record<GathriMood, (c: PartColours) => ReactNode> = {
  calm: ({ bg }) => (
    <g fill={bg}>
      <ellipse cx="47" cy="86" rx="6" ry="8" />
      <ellipse cx="73" cy="86" rx="6" ry="8" />
    </g>
  ),
  happy: ({ bg }) => (
    <g {...STROKE} stroke={bg}>
      <path d="M41 89 Q47 79 53 89" />
      <path d="M67 89 Q73 79 79 89" />
    </g>
  ),
  wink: ({ bg }) => (
    <g>
      <ellipse cx="47" cy="86" rx="6" ry="8" fill={bg} />
      <path d="M67 88 Q73 82 79 88" {...STROKE} stroke={bg} />
    </g>
  ),
  wide: ({ bg, color }) => (
    <g>
      <ellipse cx="47" cy="86" rx="8.5" ry="10.5" fill={bg} />
      <ellipse cx="73" cy="86" rx="8.5" ry="10.5" fill={bg} />
      <circle cx="49" cy="89" r="3.6" fill={color} />
      <circle cx="75" cy="89" r="3.6" fill={color} />
    </g>
  ),
  sleepy: ({ bg }) => (
    <g {...STROKE} stroke={bg}>
      <path d="M41 86 Q47 92 53 86" />
      <path d="M67 86 Q73 92 79 86" />
    </g>
  ),
  out: ({ bg }) => (
    <g {...STROKE} stroke={bg}>
      <path d="M42 81 L52 91 M52 81 L42 91" />
      <path d="M68 81 L78 91 M78 81 L68 91" />
    </g>
  ),
};

const JPR_WINDOW_ROWS: ReadonlyArray<{ y: number; xs: readonly number[] }> = [
  { y: 99, xs: [52, 58, 64] },
  { y: 107, xs: [43, 49, 55, 61, 67, 73] },
  { y: 115, xs: [35, 41, 47, 53, 59, 65, 71, 77, 83] },
  { y: 124, xs: [28, 34, 40, 46, 52, 58, 64, 70, 76, 82, 88] },
];
const BLR_COLUMNS = [31, 40, 49, 58, 67, 76, 85] as const;
const KNP_WINDOWS = [24, 35, 46, 57] as const;

/** A landmark per city, drawn inside Gathri's body. A new city needs one here. */
export const GATHRI_MOTIFS: Record<CityId, (c: PartColours) => ReactNode> = {
  lko: ({ color, accent }) => (
    <g fill={accent}>
      <path d="M30 136 V112 Q30 100 40 98 Q50 86 60 84 Q70 86 80 98 Q90 100 90 112 V136 Z" />
      <path d="M46 136 V116 Q46 104 60 100 Q74 104 74 116 V136 Z" fill={color} />
      <rect x="59" y="78" width="2" height="7" />
      <circle cx="60" cy="77" r="2.5" />
      <rect x="22" y="104" width="5" height="32" />
      <rect x="93" y="104" width="5" height="32" />
    </g>
  ),
  jpr: ({ color, accent }) => (
    <g>
      <path d="M24 136 V120 H32 V112 H40 V104 H48 V96 H72 V104 H80 V112 H88 V120 H96 V136 Z" fill={accent} />
      <g fill={color}>
        {JPR_WINDOW_ROWS.flatMap((row) =>
          row.xs.map((x) => <rect key={`${row.y}-${x}`} x={x} y={row.y} width="4" height="6" rx="2" />),
        )}
      </g>
    </g>
  ),
  knp: ({ color, accent }) => (
    <g>
      <g fill={accent}>
        <path d="M18 136 V118 L30 109 V118 L42 109 V118 L54 109 V118 L66 109 V136 Z" />
        <rect x="73" y="97" width="9" height="39" />
        <rect x="87" y="105" width="7" height="31" />
        <circle cx="78" cy="91" r="3.5" />
        <circle cx="85" cy="87" r="2.5" />
        <circle cx="91" cy="99" r="2.5" />
      </g>
      <g fill={color}>
        {KNP_WINDOWS.map((x) => (
          <rect key={x} x={x} y="124" width="5" height="6" />
        ))}
      </g>
    </g>
  ),
  del: ({ accent }) => (
    <g fill={accent}>
      <path d="M38 136 V102 H82 V136 H70 V119 Q60 107 50 119 V136 Z" />
      <rect x="34" y="96" width="52" height="6" />
      <rect x="46" y="91" width="28" height="5" />
      <path d="M53 91 Q60 84 67 91 Z" />
      <rect x="14" y="132" width="92" height="4" />
    </g>
  ),
  bom: ({ accent }) => (
    <g>
      <g fill={accent}>
        <path d="M57 95 H63 L66 126 H54 Z" />
        <rect x="12" y="126" width="96" height="3" />
      </g>
      <g stroke={accent} strokeWidth="1.4" fill="none">
        <path d="M60 99 L22 126 M60 102 L33 126 M60 105 L44 126 M60 99 L98 126 M60 102 L87 126 M60 105 L76 126" />
        <path d="M12 133 Q18 130 24 133 T36 133 T48 133 T60 133 T72 133 T84 133 T96 133 T108 133" strokeWidth="2.2" />
      </g>
    </g>
  ),
  blr: ({ color, accent }) => (
    <g>
      <g fill={accent}>
        <path d="M47 108 Q47 94 60 92 Q73 94 73 108 Z" />
        <rect x="59" y="85" width="2" height="8" />
        <rect x="24" y="108" width="72" height="28" />
      </g>
      <g fill={color}>
        {BLR_COLUMNS.map((x) => (
          <rect key={x} x={x} y="114" width="4" height="22" />
        ))}
      </g>
    </g>
  ),
};
