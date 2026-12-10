import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName = 'close' | 'back' | 'shuffle' | 'info' | 'userPlus' | 'plus' | 'play' | 'lock' | 'cards' | 'tap' | 'minus' | 'eye';

/** Stroke icons from the design (24×24 grid, round caps). Decorative: hidden from VoiceOver. */
export function Icon({ name, size = 22, color, strokeWidth = 2.4 }: { name: IconName; size?: number; color: string; strokeWidth?: number }) {
  const common = { fill: 'none', stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...common} />}
      {name === 'back' && <Path d="M15 5l-7 7 7 7" {...common} />}
      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...common} />}
      {name === 'minus' && <Path d="M5 12h14" {...common} />}
      {name === 'eye' && (
        <>
          <Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" {...common} />
          <Circle cx="12" cy="12" r="3" {...common} />
        </>
      )}
      {name === 'shuffle' && (
        <>
          <Path d="M3 7h3.5c2 0 3.2.9 4.3 2.6l2.4 4.8c1.1 1.7 2.3 2.6 4.3 2.6H21" {...common} />
          <Path d="M3 17h3.5c1.4 0 2.4-.4 3.2-1.3M14.3 8.3C15.1 7.4 16.1 7 17.5 7H21" {...common} />
          <Path d="M18 4l3 3-3 3M18 14l3 3-3 3" {...common} />
        </>
      )}
      {name === 'info' && (
        <>
          <Circle cx="12" cy="12" r="9.5" {...common} />
          <Path d="M12 11v6M12 7.5h.01" {...common} />
        </>
      )}
      {name === 'userPlus' && (
        <>
          <Circle cx="9.5" cy="8" r="4" {...common} />
          <Path d="M2.5 20.5c.6-3.6 3.4-6 7-6s6.4 2.4 7 6M19 8v6M16 11h6" {...common} />
        </>
      )}
      {name === 'play' && <Path d="M8 5.5v13l10.5-6.5z" fill={color} />}
      {name === 'lock' && (
        <>
          <Rect x="5" y="10.5" width="14" height="10" rx="2.5" {...common} />
          <Path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" {...common} />
        </>
      )}
      {name === 'cards' && (
        <>
          <Rect x="8" y="3" width="12" height="16" rx="2.5" transform="rotate(10 14 11)" {...common} />
          <Rect x="4" y="5" width="12" height="16" rx="2.5" {...common} />
        </>
      )}
      {name === 'tap' && (
        <Path
          d="M9 11V5.5a1.8 1.8 0 0 1 3.6 0V11M12.6 10V8.8a1.8 1.8 0 0 1 3.6 0V11M16.2 10.5a1.8 1.8 0 0 1 3.6 0v3.8c0 4-2.7 7.2-6.8 7.2-2.8 0-4.4-1.3-5.8-3.4L4.6 14a1.7 1.7 0 0 1 2.7-2L9 13.8"
          {...common}
        />
      )}
    </Svg>
  );
}
