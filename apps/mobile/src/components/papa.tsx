import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';

export type PapaPoseName = 'home' | 'r2' | 'r3' | 'over';

const POSES: Record<
  PapaPoseName,
  { pL: number; pR: number; pr: number; pupil: string; eyeWhite: string; blush: string; lidL: string; lidR: string; label: string }
> = {
  home: { pL: 90, pR: 174, pr: 9, pupil: '#13261A', eyeWhite: '#FFFFFF', blush: '#F29C8F', lidL: 'M56 56 H108 V84 Q82 76 56 88 Z', lidR: 'M140 56 H192 V74 Q166 66 140 78 Z', label: 'Papa the frog, smirking with a cocktail' },
  r2: { pL: 74, pR: 158, pr: 9, pupil: '#13261A', eyeWhite: '#FFFFFF', blush: '#F29C8F', lidL: 'M56 56 H108 V88 Q82 82 56 90 Z', lidR: 'M140 56 H192 V90 Q166 82 140 88 Z', label: 'Papa in a party hat, side-eyeing, holding two glasses' },
  r3: { pL: 88, pR: 160, pr: 10, pupil: '#EC4899', eyeWhite: '#FFE4F1', blush: '#F43F5E', lidL: 'M56 56 H108 V90 L56 70 Z', lidR: 'M140 56 H192 V70 L140 90 Z', label: 'Papa with devil horns and a flaming glass' },
  over: { pL: 90, pR: 174, pr: 9, pupil: '#13261A', eyeWhite: '#FFFFFF', blush: '#F29C8F', lidL: '', lidR: '', label: 'Papa beaming, holding a trophy' },
};

const INK = '#1F4D22';
const SKIN = '#6FCF5B';

/** Papa, the Hoppy Hour frog. Source: docs/design/PapaPose.dc.html (one SVG, one pose prop). */
export function Papa({ pose = 'home', size = 230 }: { pose?: PapaPoseName; size?: number }) {
  const p = POSES[pose];
  return (
    <Svg width={size} height={size} viewBox="0 0 260 260" accessibilityRole="image" accessibilityLabel={p.label}>
      <Defs>
        <ClipPath id="ppEyeL"><Circle cx="82" cy="82" r="21.5" /></ClipPath>
        <ClipPath id="ppEyeR"><Circle cx="166" cy="82" r="21.5" /></ClipPath>
      </Defs>
      <Ellipse cx="126" cy="238" rx="72" ry="10" fill="#000" opacity={0.35} />
      <Ellipse cx="124" cy="196" rx="74" ry="42" fill={SKIN} stroke={INK} strokeWidth={4} />
      {pose === 'r3' && (
        <>
          <Path d="M60 58 C48 46 44 30 50 16 C58 30 70 38 84 46 Z" fill="#F43F5E" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          <Path d="M188 58 C200 46 204 30 198 16 C190 30 178 38 164 46 Z" fill="#F43F5E" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        </>
      )}
      <Circle cx="82" cy="78" r="32" fill={SKIN} stroke={INK} strokeWidth={4} />
      <Circle cx="166" cy="78" r="32" fill={SKIN} stroke={INK} strokeWidth={4} />
      <Ellipse cx="124" cy="134" rx="98" ry="62" fill={SKIN} stroke={INK} strokeWidth={4} />
      <Circle cx="82" cy="78" r="29" fill={SKIN} />
      <Circle cx="166" cy="78" r="29" fill={SKIN} />
      <Ellipse cx="124" cy="196" rx="70" ry="30" fill={SKIN} />
      <Ellipse cx="124" cy="204" rx="46" ry="22" fill="#C3EE93" />
      {pose === 'r2' && (
        <G transform="rotate(14 124 70)">
          <Path d="M102 78 L124 16 L146 78 Z" fill="#E879F9" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          <Path d="M110 56 L138 56 M116 38 L132 38" stroke="#FACC15" strokeWidth={5} strokeLinecap="round" />
          <Circle cx="124" cy="14" r="8" fill="#FACC15" stroke={INK} strokeWidth={3} />
        </G>
      )}
      {pose !== 'over' ? (
        <>
          <Circle cx="82" cy="82" r="20" fill={p.eyeWhite} />
          <Circle cx="166" cy="82" r="20" fill={p.eyeWhite} />
          <Circle cx={p.pL} cy="88" r={p.pr} fill={p.pupil} />
          <Circle cx={p.pR} cy="87" r={p.pr} fill={p.pupil} />
          <Circle cx={p.pL} cy="88" r="3.6" fill="#13261A" />
          <Circle cx={p.pR} cy="87" r="3.6" fill="#13261A" />
          <G clipPath="url(#ppEyeL)"><Path d={p.lidL} fill="#5BBB49" stroke={INK} strokeWidth={4} /></G>
          <G clipPath="url(#ppEyeR)"><Path d={p.lidR} fill="#5BBB49" stroke={INK} strokeWidth={4} /></G>
          <Circle cx="82" cy="82" r="20" fill="none" stroke={INK} strokeWidth={3} />
          <Circle cx="166" cy="82" r="20" fill="none" stroke={INK} strokeWidth={3} />
        </>
      ) : (
        <>
          <Path d="M64 92 Q82 70 100 92" fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
          <Path d="M148 92 Q166 70 184 92" fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
        </>
      )}
      <Ellipse cx="60" cy="140" rx="13" ry="7" fill={p.blush} opacity={0.65} />
      <Ellipse cx="190" cy="136" rx="13" ry="7" fill={p.blush} opacity={0.65} />
      <Circle cx="112" cy="110" r="2.6" fill={INK} />
      <Circle cx="136" cy="110" r="2.6" fill={INK} />
      {pose === 'home' && (
        <>
          <Path d="M88 146 Q124 166 168 136" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
          <Path d="M162 128 L172 138" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <Path d="M188 148 L248 148 L218 182 Z" fill="#B8F35A" fillOpacity={0.35} stroke="#B8F35A" strokeWidth={3.5} strokeLinejoin="round" />
          <Circle cx="226" cy="160" r="6.5" fill={SKIN} stroke={INK} strokeWidth={2.5} />
          <Path d="M226 160 L238 138" stroke="#F2E6CF" strokeWidth={2.5} strokeLinecap="round" />
          <Path d="M218 182 V222 M202 224 H234" stroke="#B8F35A" strokeWidth={3.5} strokeLinecap="round" />
          <Ellipse cx="208" cy="200" rx="15" ry="11" fill={SKIN} stroke={INK} strokeWidth={3.5} />
        </>
      )}
      {pose === 'r2' && (
        <>
          <Path d="M84 138 Q124 186 168 134 Q124 154 84 138 Z" fill="#3B0D1E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <Ellipse cx="130" cy="158" rx="13" ry="5.5" fill="#F472B6" />
          <Rect x="190" y="150" width="20" height="28" rx="3" fill="#FB923C" fillOpacity={0.45} stroke="#FB923C" strokeWidth={3} />
          <Rect x="214" y="144" width="20" height="28" rx="3" fill="#FB923C" fillOpacity={0.45} stroke="#FB923C" strokeWidth={3} transform="rotate(10 224 158)" />
          <Ellipse cx="210" cy="186" rx="17" ry="12" fill={SKIN} stroke={INK} strokeWidth={3.5} />
        </>
      )}
      {pose === 'r3' && (
        <>
          <Path d="M76 134 Q124 190 174 130 Q124 158 76 134 Z" fill="#3B0D1E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <Path d="M98 145 L106 147 L101 157 Z M146 145 L154 142 L151 153 Z" fill="#FFFFFF" />
          <Path d="M202 162 H226 L222 196 H206 Z" fill="#F472B6" fillOpacity={0.35} stroke="#F472B6" strokeWidth={3} strokeLinejoin="round" />
          <Path d="M214 160 C202 148 208 134 213 122 C214 134 228 140 214 160 Z" fill="#FB923C" stroke="#F43F5E" strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M214 154 C210 148 212 142 214 138 C216 144 219 148 214 154 Z" fill="#FACC15" />
          <Ellipse cx="206" cy="196" rx="16" ry="11" fill={SKIN} stroke={INK} strokeWidth={3.5} />
        </>
      )}
      {pose === 'over' && (
        <>
          <Path d="M88 138 Q124 186 162 136 Z" fill="#3B0D1E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <Ellipse cx="126" cy="160" rx="13" ry="6" fill="#F472B6" />
          <Path d="M190 104 H238 V118 C238 140 226 150 214 150 C202 150 190 140 190 118 Z" fill="#FACC15" stroke="#7A5A00" strokeWidth={3.5} strokeLinejoin="round" />
          <Path d="M190 110 C178 110 178 128 192 130 M238 110 C250 110 250 128 236 130" fill="none" stroke="#7A5A00" strokeWidth={3.5} strokeLinecap="round" />
          <Path d="M214 114 L217 121 L224 122 L219 127 L220 134 L214 130 L208 134 L209 127 L204 122 L211 121 Z" fill="#FFF3B0" />
          <Rect x="209" y="150" width="10" height="16" fill="#FACC15" stroke="#7A5A00" strokeWidth={3} />
          <Rect x="196" y="166" width="36" height="11" rx="3" fill="#FACC15" stroke="#7A5A00" strokeWidth={3} />
          <Ellipse cx="206" cy="186" rx="16" ry="11" fill={SKIN} stroke={INK} strokeWidth={3.5} />
        </>
      )}
    </Svg>
  );
}
