/**
 * ARTWORK
 * -------
 * Every picture on the site that is not a member's own photo is drawn here:
 * the characters, the wedding couples, the poruwa scene, the gold ornaments
 * and the small icons. They are plain SVG, so they stay sharp at any size
 * and need no image files.
 */
import { useId, type CSSProperties, type ReactNode } from 'react'
import { cn } from '../lib/utils'

/* ------------------------------------------------------------------ characters */

const SKIN: [string, string][] = [
  ['#F3CDAA', '#E2B38C'],
  ['#E8B88D', '#D49F72'],
  ['#D49E70', '#BD875A'],
  ['#BB8559', '#A47048'],
]
const HAIR = ['#1f1611', '#2b1c15', '#38241a']
const GOLD = '#C9A24A'
const GOLD_LIGHT = '#ECD9A3'

export interface Look {
  gender: 'female' | 'male'
  skin: number
  hair: number
  hairStyle: 'long' | 'bun' | 'braid' | 'short' | 'side' | 'curly'
  outfit: 'saree' | 'osariya' | 'gown' | 'abaya' | 'shirt' | 'suit' | 'nilame' | 'veshti' | 'sherwani'
  /** Main cloth colour and its border or accent colour */
  main: string
  trim: string
  head?: 'hijab' | 'veil' | 'nilame' | 'turban' | 'kufi'
  headColor?: string
  beard?: 'beard' | 'mustache'
  glasses?: boolean
  pottu?: boolean
  headJewel?: boolean
  jasmine?: boolean
  garland?: boolean
  bouquet?: boolean
  jewellery?: boolean
}

function FemaleBody({ look, skin }: { look: Look; skin: string }) {
  const { main, trim, outfit } = look
  const wide = outfit === 'gown'
  const longSleeve = outfit === 'abaya'
  const sleeve = outfit === 'saree' ? trim : main
  return (
    <>
      {wide ? (
        <path d="M44 88 C48 83 72 83 76 88 L79 114 C91 138 101 168 102 184 C102 190 18 190 18 184 C19 168 29 138 41 114 Z" fill={main} />
      ) : (
        <path d="M44 88 C48 83 72 83 76 88 L80 118 C86 140 92 166 93 184 C93 189 27 189 27 184 C28 166 34 140 40 118 Z" fill={main} />
      )}
      {/* neckline */}
      {outfit !== 'abaya' && <path d="M51.500 84.300 Q60 96 68.500 84.300 Z" fill={skin} />}

      {outfit === 'saree' && (
        <>
          <path d="M40 118 L76 87 L80 92 L80 101 L44 131 Z" fill="#fff" opacity=".16" />
          <path d="M40 118 L76 87 M44 131 L80 101" stroke={trim} strokeWidth="2.200" fill="none" strokeLinecap="round" />
          <path d="M52 134 L49 178 M60 132 L60 178 M68 130 L71 178" stroke="#000" strokeWidth="1" opacity=".12" />
          <path d="M27.600 175 C45 180 75 180 92.400 175 L93 184 C93 189 27 189 27 184 Z" fill={trim} />
        </>
      )}

      {outfit === 'osariya' && (
        <>
          <ellipse cx="41" cy="93" rx="7.500" ry="6.500" fill={main} stroke={trim} strokeWidth="1" />
          <ellipse cx="79" cy="93" rx="7.500" ry="6.500" fill={main} stroke={trim} strokeWidth="1" />
          <path d="M40 118 L76 87 M44 131 L80 101" stroke={trim} strokeWidth="2.200" fill="none" strokeLinecap="round" />
          <path d="M39 116 Q44 124 49 117 Q54 125 59 117 Q64 125 69 117 Q74 124 81 116 L80 111 L40 111 Z" fill="#fff" stroke={trim} strokeWidth=".9" />
          <path d="M50 136 L46 174 M60 134 L60 174 M70 136 L74 174" stroke={trim} strokeWidth="1" opacity=".55" />
          <path d="M27.600 172 C45 177 75 177 92.400 172 L93 184 C93 189 27 189 27 184 Z" fill={trim} />
          <path d="M28 178 C45 183 75 183 92 178" stroke="#fff" strokeWidth="1" fill="none" opacity=".7" />
        </>
      )}

      {outfit === 'gown' && (
        <>
          <path d="M50.500 85 Q55 93 60 88.500 Q65 93 69.500 85" fill="none" stroke={trim} strokeWidth="1.200" />
          <path d="M41 113 Q60 121 79 113 L79.600 118 Q60 126 40.400 118 Z" fill={trim} />
          <path d="M19 180 q6 7 12 0 q6 7 12 0 q6 7 12 0 q6 7 12 0 q6 7 12 0 q6 7 12 0 q6 7 11 0 L102 184 C102 190 18 190 18 184 Z" fill="#fff" stroke={trim} strokeWidth=".9" />
          <path d="M48 126 L38 178 M60 124 L60 178 M72 126 L82 178" stroke={trim} strokeWidth="1" opacity=".8" />
        </>
      )}

      {outfit === 'abaya' && (
        <>
          <path d="M60 96 L60 182" stroke={trim} strokeWidth="1.400" />
          <path d="M55 104 q5 5 10 0 M55 116 q5 5 10 0 M55 128 q5 5 10 0" stroke={trim} strokeWidth="1.100" fill="none" />
          <path d="M27.600 174 C45 179 75 179 92.400 174 L93 184 C93 189 27 189 27 184 Z" fill={trim} />
          <path d="M28 169 C45 174 75 174 92 169" stroke={trim} strokeWidth="1" fill="none" opacity=".6" />
        </>
      )}

      {/* arms, with the hands meeting in front */}
      <path d="M44 92 C39 97 38 103 39 109" stroke={sleeve} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M76 92 C81 97 82 103 81 109" stroke={sleeve} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M39 109 C40 116 46 120 54 121" stroke={longSleeve ? main : skin} strokeWidth="6.500" fill="none" strokeLinecap="round" />
      <path d="M81 109 C80 116 74 120 66 121" stroke={longSleeve ? main : skin} strokeWidth="6.500" fill="none" strokeLinecap="round" />
      <circle cx="55.500" cy="121" r="4.200" fill={skin} />
      <circle cx="64.500" cy="121" r="4.200" fill={skin} />
      {look.jewellery && (
        <path d="M45 117.500 l2.500 5 M75 117.500 l-2.500 5" stroke={GOLD} strokeWidth="2" strokeLinecap="round" />
      )}
    </>
  )
}

function MaleBody({ look, skin }: { look: Look; skin: string }) {
  const { main, trim, outfit } = look
  const long = outfit === 'sherwani'
  return (
    <>
      {/* lower half */}
      {outfit === 'nilame' && (
        <>
          <path d="M38 132 C23 150 23 176 31 188 L89 188 C97 176 97 150 82 132 Z" fill="#FCF5E3" stroke={GOLD_LIGHT} strokeWidth="1" />
          <path d="M60 136 L60 186 M48 138 L43 186 M72 138 L77 186" stroke={GOLD_LIGHT} strokeWidth="1.200" />
          <path d="M30.500 180 L89.500 180 L89 188 L31 188 Z" fill={trim} />
        </>
      )}
      {outfit === 'veshti' && (
        <>
          <path d="M40 132 L80 132 L85 186 L35 186 Z" fill="#FFFAEE" stroke={GOLD_LIGHT} strokeWidth="1" />
          <rect x="57" y="132" width="6" height="54" fill={trim} />
          <path d="M35.600 179 L84.400 179 L85 186 L35 186 Z" fill={trim} />
          <ellipse cx="50" cy="188" rx="8" ry="3.500" fill={skin} />
          <ellipse cx="70" cy="188" rx="8" ry="3.500" fill={skin} />
        </>
      )}
      {(outfit === 'shirt' || outfit === 'suit' || outfit === 'sherwani') && (
        <>
          <path d="M42 132 L59 132 L57.500 184 L45 184 Z" fill={outfit === 'shirt' ? '#3a3340' : outfit === 'suit' ? main : '#F4EAD4'} />
          <path d="M61 132 L78 132 L75 184 L62.500 184 Z" fill={outfit === 'shirt' ? '#3a3340' : outfit === 'suit' ? main : '#F4EAD4'} />
          <ellipse cx="50" cy="187" rx="8.500" ry="4" fill={outfit === 'sherwani' ? trim : '#2a1c15'} />
          <ellipse cx="70" cy="187" rx="8.500" ry="4" fill={outfit === 'sherwani' ? trim : '#2a1c15'} />
        </>
      )}

      {/* torso */}
      <path
        d={long ? 'M38 97 C38 87 46 84 52 84 L68 84 C74 84 82 87 82 97 L85 166 L35 166 Z' : 'M38 97 C38 87 46 84 52 84 L68 84 C74 84 82 87 82 97 L80 136 L40 136 Z'}
        fill={main}
      />

      {outfit === 'shirt' && (
        <>
          <path d="M52 84 L60 93 L53.500 97 Z M68 84 L60 93 L66.500 97 Z" fill="#fff" opacity=".55" />
          <path d="M60 93 L60 135" stroke="#000" strokeWidth="1" opacity=".14" />
          <circle cx="60" cy="104" r="1.200" fill="#000" opacity=".25" />
          <circle cx="60" cy="116" r="1.200" fill="#000" opacity=".25" />
        </>
      )}
      {outfit === 'suit' && (
        <>
          <path d="M52 84 L68 84 L60 110 Z" fill="#fff" />
          <path d="M52 84 L60 110 L47 100 Z M68 84 L60 110 L73 100 Z" fill="#fff" opacity=".16" />
          <path d="M58 88 L62 88 L63.200 102 L60 106.500 L56.800 102 Z" fill={trim} />
          <circle cx="47" cy="103" r="3" fill="#fff" />
          <path d="M47 106 l-2.500 4" stroke="#5c8a5a" strokeWidth="1.500" strokeLinecap="round" />
        </>
      )}
      {outfit === 'nilame' && (
        <>
          <ellipse cx="40" cy="94" rx="9.500" ry="7.500" fill={main} stroke={trim} strokeWidth="1.200" />
          <ellipse cx="80" cy="94" rx="9.500" ry="7.500" fill={main} stroke={trim} strokeWidth="1.200" />
          <path d="M51 85 Q60 101 69 85 M48 87 Q60 110 72 87" stroke={trim} strokeWidth="1.600" fill="none" />
          <circle cx="60" cy="112" r="1.700" fill={trim} />
          <circle cx="60" cy="119" r="1.700" fill={trim} />
          <rect x="38.500" y="125" width="43" height="10" rx="3.500" fill={trim} />
          <circle cx="60" cy="130" r="3" fill={main} stroke="#fff" strokeWidth=".8" />
        </>
      )}
      {outfit === 'veshti' && (
        <>
          <path d="M53 84 Q60 91 67 84" stroke={trim} strokeWidth="1.500" fill="none" />
          <path d="M44 86 L52 84 L78 132 L70 134 Z" fill={trim} opacity=".9" />
          <path d="M60 92 L60 132" stroke={trim} strokeWidth="1" opacity=".5" />
        </>
      )}
      {outfit === 'sherwani' && (
        <>
          <path d="M53.500 81.500 h13 v5 h-13 z" fill={trim} />
          <path d="M60 87 L60 164" stroke={trim} strokeWidth="1.500" />
          {[96, 106, 116, 126].map((y) => (
            <circle key={y} cx="60" cy={y} r="1.800" fill={trim} />
          ))}
          <path d="M35.500 160 L84.500 160 L85 166 L35 166 Z" fill={trim} />
          <path d="M47 90 q4 4 8 0 M65 90 q4 4 8 0" stroke={trim} strokeWidth="1" fill="none" />
        </>
      )}

      {/* arms */}
      <path d="M41 94 C35 102 35 116 37 126" stroke={main} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M79 94 C85 102 85 116 83 126" stroke={main} strokeWidth="9" fill="none" strokeLinecap="round" />
      {(outfit === 'nilame' || outfit === 'sherwani' || outfit === 'suit') && (
        <path d="M33 123 l8.500 -1 M87 123 l-8.500 -1" stroke={outfit === 'suit' ? '#fff' : trim} strokeWidth="2.400" strokeLinecap="round" />
      )}
      <circle cx="37.500" cy="130" r="4.300" fill={skin} />
      <circle cx="82.500" cy="130" r="4.300" fill={skin} />
    </>
  )
}

/** The drawing itself, without an <svg> wrapper, so scenes can place several people. Box: x 0-120, y -10-194. */
export function CharacterG({ look }: { look: Look }) {
  const [skin, shade] = SKIN[look.skin % SKIN.length]
  const hair = HAIR[look.hair % HAIR.length]
  const f = look.gender === 'female'
  const covered = look.head === 'hijab'
  const hat = look.head === 'nilame' || look.head === 'turban' || look.head === 'kufi'
  const headColor = look.headColor ?? look.main

  const garland = Array.from({ length: 15 }, (_, i) => {
    const a = (Math.PI * i) / 14
    return { x: 60 - 14.5 * Math.cos(a), y: 87 + 44 * Math.sin(a), c: ['#FFFDF6', '#E9A23B', '#C2392F'][i % 3] }
  })

  return (
    <g>
      {look.head === 'veil' && <path d="M35 28 C17 70 14 134 22 166 L98 166 C106 134 103 70 85 28 C77 15 43 15 35 28 Z" fill="#fff" opacity=".78" stroke="#eadfc6" strokeWidth=".8" />}
      {f && !covered && look.hairStyle === 'long' && <path d="M29 50 C27 15 93 15 91 50 L94 102 C95 114 83 117 80 107 L78 78 L42 78 L40 107 C37 117 25 114 26 102 Z" fill={hair} />}
      {f && !covered && look.hairStyle === 'bun' && (
        <>
          <circle cx="60" cy="17" r="12.500" fill={hair} />
          {look.jasmine && Array.from({ length: 9 }, (_, i) => <circle key={i} cx={60 + 13 * Math.cos(Math.PI + (Math.PI * i) / 8)} cy={18 + 13 * Math.sin(Math.PI + (Math.PI * i) / 8)} r="2.300" fill="#FFFDF6" stroke="#eadfc6" strokeWidth=".5" />)}
        </>
      )}

      <rect x="53" y="72" width="14" height="17" rx="5" fill={shade} />
      {f ? <FemaleBody look={look} skin={skin} /> : <MaleBody look={look} skin={skin} />}

      {look.jewellery && f && !covered && (
        <>
          <path d="M50.500 86 Q60 97 69.500 86" stroke={GOLD} strokeWidth="1.700" fill="none" />
          <path d="M48 87 Q60 106 72 87" stroke={GOLD} strokeWidth="1.400" fill="none" />
          <circle cx="60" cy="100.500" r="2.300" fill={GOLD} />
        </>
      )}
      {look.garland && garland.map((g, i) => <circle key={i} cx={g.x} cy={g.y} r="3.100" fill={g.c} stroke="#00000014" strokeWidth=".5" />)}

      {covered && (
        <>
          <path d="M40 90 C34 100 40 110 60 112 C80 110 86 100 80 90 Z" fill={headColor} />
          <path d="M26 54 C25 15 95 15 94 54 C94 73 88 87 80 95 C74 101 46 101 40 95 C32 87 26 73 26 54 Z" fill={headColor} />
          <path d="M36 82 C48 94 72 94 84 82" stroke="#000" strokeWidth="1" fill="none" opacity=".1" />
        </>
      )}

      {/* head */}
      {!covered && (
        <>
          <circle cx="31.500" cy="56" r="5" fill={skin} />
          <circle cx="88.500" cy="56" r="5" fill={skin} />
        </>
      )}
      {covered ? <ellipse cx="60" cy="56" rx="22.500" ry="24" fill={skin} /> : <ellipse cx="60" cy="52" rx="29" ry="28" fill={skin} />}

      {/* hair in front */}
      {f && !covered && <path d="M31 53 C28 23 54 19 60 28 C66 19 92 23 89 53 C86 42 78 34 60 33 C42 34 34 42 31 53 Z" fill={hair} />}
      {f && !covered && look.hairStyle === 'braid' && (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ellipse key={i} cx={88 + (i % 2 ? 1.500 : -0.500)} cy={64 + i * 9} rx={7 - i * 0.5} ry="6.200" fill={hair} />
          ))}
          <rect x="85" y="115" width="6" height="3.500" rx="1.500" fill={look.trim} />
          {look.jasmine && [66, 84, 102].map((y) => <circle key={y} cx="93.500" cy={y} r="2.200" fill="#FFFDF6" stroke="#eadfc6" strokeWidth=".5" />)}
        </>
      )}
      {!f && !hat && look.hairStyle === 'short' && <path d="M31 51 C27 21 93 21 89 51 C88 43 84 37 78 34.500 C70 30.500 50 30.500 42 34.500 C36 37 32 43 31 51 Z" fill={hair} />}
      {!f && !hat && look.hairStyle === 'side' && <path d="M31 53 C25 23 80 11 90 44 C91 48 90 51 89 53 C86 41 76 33.500 62 34.500 C50 35.500 40 40 36 46 C34 48.500 32 51 31 53 Z" fill={hair} />}
      {!f && !hat && look.hairStyle === 'curly' && (
        <>
          <path d="M31 51 C28 26 92 26 89 51 C86 40 76 34 60 34 C44 34 34 40 31 51 Z" fill={hair} />
          {[
            [37, 37],
            [45, 29],
            [55, 25],
            [65, 25],
            [75, 29],
            [83, 37],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="8.500" fill={hair} />
          ))}
        </>
      )}
      {!f && hat && <path d="M31 46 q0 9 3 13 l2.500 -11 z M89 46 q0 9 -3 13 l-2.500 -11 z" fill={hair} />}

      {/* face */}
      <path d="M43.500 47.500 q5.500 -3.200 10.500 -1" stroke={hair} strokeWidth="1.700" fill="none" strokeLinecap="round" opacity=".85" />
      <path d="M66 46.500 q5 -2.200 10.500 1" stroke={hair} strokeWidth="1.700" fill="none" strokeLinecap="round" opacity=".85" />
      <ellipse cx="49" cy="56.500" rx="3.300" ry="4" fill="#2a1a14" />
      <ellipse cx="71" cy="56.500" rx="3.300" ry="4" fill="#2a1a14" />
      <circle cx="50.200" cy="55" r="1.200" fill="#fff" />
      <circle cx="72.200" cy="55" r="1.200" fill="#fff" />
      {f && <path d="M45.300 54.200 l-2.800 -2 M74.700 54.200 l2.800 -2" stroke="#2a1a14" strokeWidth="1.300" strokeLinecap="round" />}
      <ellipse cx="41.500" cy="65" rx="5.200" ry="3.200" fill="#E9837A" opacity=".42" />
      <ellipse cx="78.500" cy="65" rx="5.200" ry="3.200" fill="#E9837A" opacity=".42" />
      <path d="M59 60 q2.200 2.400 0 4" stroke={shade} strokeWidth="1.400" fill="none" strokeLinecap="round" />

      {look.beard === 'beard' && <path d="M32 58 C33 86 50 93.500 60 93.500 C70 93.500 87 86 88 58 C86 70 78 76.500 70 75.500 C66 71 54 71 50 75.500 C42 76.500 34 70 32 58 Z" fill={hair} />}
      {look.beard && <path d="M50 68.200 Q60 63.500 70 68.200 Q60 71.500 50 68.200 Z" fill={hair} />}
      {look.beard ? <path d="M54 71.500 q6 5 12 0 z" fill="#fff" /> : <path d="M52.500 67 q7.500 6.500 15 0" stroke={f ? '#B4453F' : '#8a3b2e'} strokeWidth="2.100" fill="none" strokeLinecap="round" />}

      {look.glasses && (
        <g stroke="#3a2a22" strokeWidth="1.500" fill="#ffffff22">
          <circle cx="49" cy="56.500" r="7" />
          <circle cx="71" cy="56.500" r="7" />
          <path d="M56 56 h8 M42 55 l-9 -2 M78 55 l9 -2" fill="none" />
        </g>
      )}

      {/* what is worn on the head */}
      {look.pottu && <circle cx="60" cy="45.500" r="1.900" fill="#B3202C" />}
      {look.headJewel && !covered && (
        <>
          <path d="M60 25 L60 38 M60 27 C50 28 40 34 33 47 M60 27 C70 28 80 34 87 47" stroke={GOLD} strokeWidth="1.400" fill="none" />
          <circle cx="60" cy="40.500" r="2.800" fill={GOLD} />
          <circle cx="60" cy="40.500" r="1.100" fill="#B3202C" />
          <circle cx="45" cy="30.500" r="2.200" fill={GOLD} />
          <circle cx="75" cy="30.500" r="2.200" fill={GOLD} />
        </>
      )}
      {look.jewellery && f && !covered && (
        <>
          <circle cx="31.500" cy="63" r="2.400" fill={GOLD} />
          <circle cx="88.500" cy="63" r="2.400" fill={GOLD} />
        </>
      )}
      {look.head === 'veil' && <path d="M46 29 Q60 20 74 29" stroke={GOLD} strokeWidth="2" fill="none" strokeLinecap="round" />}
      {look.head === 'nilame' && (
        <>
          <path d="M33 37 C28 14 46 5 60 5 C74 5 92 14 87 37 C79 31 70 29 60 29 C50 29 41 31 33 37 Z" fill={headColor} />
          <path d="M33 37 C41 31 50 29 60 29 C70 29 79 31 87 37 L86.500 31 C78 25.500 69 23.500 60 23.500 C51 23.500 42 25.500 33.500 31 Z" fill={GOLD} />
          <path d="M60 5 L56.500 -2 L60 -7 L63.500 -2 Z" fill={GOLD} />
          <circle cx="60" cy="15" r="3" fill={GOLD} />
          <circle cx="46" cy="18" r="1.500" fill={GOLD} />
          <circle cx="74" cy="18" r="1.500" fill={GOLD} />
        </>
      )}
      {look.head === 'turban' && (
        <>
          <path d="M30 43 C25 13 95 13 90 43 C82 35 72 31 60 31 C48 31 38 35 30 43 Z" fill={headColor} />
          <path d="M33 33 C46 22 70 20 88 30 M31 39 C46 28 72 25 89 37" stroke={GOLD} strokeWidth="1.500" fill="none" />
          <path d="M60 31 L56 22 L60 14 L64 22 Z" fill={GOLD} />
          <circle cx="60" cy="24" r="2" fill="#B3202C" />
        </>
      )}
      {look.head === 'kufi' && (
        <>
          <path d="M33 39 C31 16 89 16 87 39 C79 33 70 31 60 31 C50 31 41 33 33 39 Z" fill={headColor} />
          <path d="M33 39 C41 33 50 31 60 31 C70 31 79 33 87 39 L86.600 34 C78 28.500 69 27 60 27 C51 27 42 28.500 33.400 34 Z" fill={GOLD} opacity=".85" />
        </>
      )}

      {look.bouquet && (
        <g>
          <path d="M57.500 126 L56 138 M62.500 126 L64 138" stroke="#5c8a5a" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="50" cy="120" rx="6" ry="3" fill="#6f9b6a" transform="rotate(-28 50 120)" />
          <ellipse cx="70" cy="120" rx="6" ry="3" fill="#6f9b6a" transform="rotate(28 70 120)" />
          <circle cx="54" cy="118" r="5.200" fill="#F7D9D3" />
          <circle cx="66" cy="118" r="5.200" fill="#FFFDF6" />
          <circle cx="60" cy="113" r="5.600" fill="#F5E6B6" />
          <circle cx="60" cy="122" r="5.200" fill="#FFFDF6" />
          <circle cx="54" cy="118" r="1.500" fill="#E2A9A0" />
          <circle cx="66" cy="118" r="1.500" fill="#EADFC6" />
          <circle cx="60" cy="113" r="1.600" fill={GOLD} />
        </g>
      )}
    </g>
  )
}

/** A whole standing figure */
export function Character({ look, className, style }: { look: Look; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 -10 120 204" className={className} style={style} aria-hidden="true">
      <CharacterG look={look} />
    </svg>
  )
}

const PORTRAIT_BG = [
  ['#FBEFD3', '#F3DFAE'],
  ['#F9E6E1', '#F0CFC8'],
  ['#E9F1E6', '#D3E4D2'],
  ['#EEEAF6', '#DAD3EC'],
  ['#FCEBD8', '#F5D4B3'],
  ['#E6F0F3', '#CFE1E7'],
]

/** Head and shoulders, for profile cards. The background tint is picked from the same seed as the look. */
export function Portrait({ look, seed = 0, className }: { look: Look; seed?: number; className?: string }) {
  const id = useId()
  const [a, b] = PORTRAIT_BG[seed % PORTRAIT_BG.length]
  return (
    <svg viewBox="4 -12 112 126" preserveAspectRatio="xMidYMax meet" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x="-240" y="-260" width="600" height="420" fill={`url(#${id})`} />
      <circle cx="60" cy="52" r="50" fill="#fff" opacity=".35" />
      <CharacterG look={look} />
    </svg>
  )
}

export function hashOf(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const SAREE = ['#B5485A', '#2F6B5A', '#7A1C2E', '#C48A2C', '#4B5F9A', '#A0527C', '#D0694C', '#3F7C8A']
const SHIRT = ['#F4F0E6', '#BFD3E6', '#2F4B6E', '#7F9470', '#C9B08A', '#8E3B46', '#DCE5D3', '#44506B']
const SCARF = ['#EAD9C6', '#DCC6D4', '#C9D8D0', '#EBD3C2', '#D5D9EA']

/** An everyday look for a profile, always the same for the same ad number */
export function lookFor(p: { id: string; gender: 'female' | 'male'; religion?: string }): Look {
  const h = hashOf(p.id)
  const pick = (shift: number, n: number) => (h >>> shift) % n
  if (p.gender === 'female') {
    const scarf = p.religion === 'islam' && pick(8, 3) !== 0
    return {
      gender: 'female',
      skin: pick(0, 4),
      hair: pick(2, 3),
      hairStyle: (['long', 'bun', 'braid'] as const)[pick(4, 3)],
      outfit: scarf ? 'abaya' : 'saree',
      main: scarf ? SCARF[pick(10, SCARF.length)] : SAREE[pick(10, SAREE.length)],
      trim: scarf ? '#B98F33' : '#E5C772',
      head: scarf ? 'hijab' : undefined,
      headColor: scarf ? SCARF[pick(13, SCARF.length)] : undefined,
      pottu: p.religion === 'hindu' && pick(7, 2) === 0,
      jewellery: !scarf,
    }
  }
  return {
    gender: 'male',
    skin: pick(0, 4),
    hair: pick(2, 3),
    hairStyle: (['short', 'side', 'curly'] as const)[pick(4, 3)],
    outfit: 'shirt',
    main: SHIRT[pick(10, SHIRT.length)],
    trim: '#ffffff',
    beard: ([undefined, undefined, 'beard', 'mustache'] as const)[pick(6, 4)],
    glasses: pick(9, 5) === 0,
  }
}

export type WeddingStyle = 'kandyan' | 'tamil' | 'muslim' | 'christian'

/** Bride and groom in wedding dress, in four of the island's traditions */
export const WEDDING_LOOKS: Record<WeddingStyle, { bride: Look; groom: Look }> = {
  kandyan: {
    bride: { gender: 'female', skin: 1, hair: 0, hairStyle: 'bun', outfit: 'osariya', main: '#FBF3DF', trim: GOLD, headJewel: true, jewellery: true, jasmine: true, bouquet: true },
    groom: { gender: 'male', skin: 2, hair: 0, hairStyle: 'short', outfit: 'nilame', main: '#6E1423', trim: '#DDBB63', head: 'nilame', headColor: '#57111F' },
  },
  tamil: {
    bride: { gender: 'female', skin: 2, hair: 0, hairStyle: 'braid', outfit: 'saree', main: '#B3202C', trim: '#E7C770', pottu: true, headJewel: true, jewellery: true, jasmine: true, garland: true },
    groom: { gender: 'male', skin: 2, hair: 1, hairStyle: 'short', outfit: 'veshti', main: '#F5EAD0', trim: GOLD, head: 'turban', headColor: '#F3E3BC', beard: 'mustache', garland: true },
  },
  muslim: {
    bride: { gender: 'female', skin: 0, hair: 0, hairStyle: 'bun', outfit: 'abaya', main: '#F8ECE6', trim: '#C39A45', head: 'hijab', headColor: '#F1DDD3', bouquet: true },
    groom: { gender: 'male', skin: 1, hair: 0, hairStyle: 'short', outfit: 'sherwani', main: '#EFE3C9', trim: '#B98F33', head: 'kufi', headColor: '#FBF6EA', beard: 'beard' },
  },
  christian: {
    bride: { gender: 'female', skin: 1, hair: 1, hairStyle: 'bun', outfit: 'gown', main: '#FFFFFF', trim: '#E4D8C2', head: 'veil', jewellery: true, bouquet: true },
    groom: { gender: 'male', skin: 1, hair: 0, hairStyle: 'side', outfit: 'suit', main: '#27314A', trim: '#7A1C2E' },
  },
}

/** Two small portraits side by side in overlapping circles */
export function CoupleBadge({ style: kind, className }: { style: WeddingStyle; className?: string }) {
  const { bride, groom } = WEDDING_LOOKS[kind]
  return (
    <span className={cn('relative inline-flex', className)} aria-hidden="true">
      <span className="h-full w-[56%] overflow-hidden rounded-full border-2 border-paper bg-gold-tint">
        <Portrait look={bride} seed={1} className="h-full w-full" />
      </span>
      <span className="-ml-[12%] h-full w-[56%] overflow-hidden rounded-full border-2 border-paper bg-gold-tint">
        <Portrait look={groom} seed={0} className="h-full w-full" />
      </span>
    </span>
  )
}

/* ------------------------------------------------------------------ the poruwa scene */

/** The wedding stage: canopy, pillars, hanging jasmine, lamp. People are placed over it by WeddingScene. */
export function PoruwaBackdrop({ className, slice = false }: { className?: string; slice?: boolean }) {
  const id = useId()
  const scallops = Array.from({ length: 13 }, () => 'q10 15 20 0').join(' ')
  const strings = [
    [210, 46],
    [236, 28],
    [262, 14],
    [338, 14],
    [364, 28],
    [390, 46],
  ]
  return (
    <svg viewBox="0 0 600 400" preserveAspectRatio={slice ? 'xMidYMax slice' : 'xMidYMid meet'} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF9EA" />
          <stop offset="1" stopColor="#F4E6C4" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F3E2AB" />
          <stop offset=".5" stopColor="#C9A24A" />
          <stop offset="1" stopColor="#9A7420" />
        </linearGradient>
      </defs>
      <rect width="600" height="400" fill={`url(#${id}-sky)`} />

      {/* a faint turning mandala behind the canopy */}
      <g transform="translate(300 168)" opacity=".5">
        <g className="anim-spin-slow" fill="none" stroke="#D9BE78" strokeWidth="1">
          <circle r="158" />
          <circle r="110" />
          {Array.from({ length: 20 }, (_, i) => (
            <path key={i} transform={`rotate(${i * 18})`} d="M0 -110 C11 -126 11 -146 0 -158 C-11 -146 -11 -126 0 -110Z" />
          ))}
          {Array.from({ length: 20 }, (_, i) => (
            <path key={`b${i}`} transform={`rotate(${i * 18 + 9})`} d="M0 -66 C9 -82 9 -98 0 -110 C-9 -98 -9 -82 0 -66Z" />
          ))}
        </g>
      </g>

      {/* drapes */}
      <path d="M190 112 Q240 180 198 332 L190 332 Z M410 112 Q360 180 402 332 L410 332 Z" fill="#F7E4D0" opacity=".9" />
      <path d="M199 236 q8 4 4 14 M401 236 q-8 4 -4 14" stroke={GOLD} strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* canopy */}
      <path d="M170 110 Q300 -22 430 110 Z" fill="#FDF4DC" stroke={`url(#${id}-gold)`} strokeWidth="2.500" />
      <path d="M196 110 Q300 12 404 110" fill="none" stroke={GOLD_LIGHT} strokeWidth="1.500" />
      <path d="M232 110 Q300 52 368 110" fill="none" stroke={GOLD_LIGHT} strokeWidth="1.200" />
      <path d={`M170 110 ${scallops} Z`} fill="#7A1C2E" />
      <path d={`M170 110 ${scallops}`} fill="none" stroke={GOLD} strokeWidth="1.500" />
      <rect x="166" y="104" width="268" height="8" rx="3" fill={`url(#${id}-gold)`} />
      {/* finial with coconut flowers */}
      <path d="M290 44 Q300 56 310 44 Q312 32 300 30 Q288 32 290 44 Z" fill={`url(#${id}-gold)`} />
      <g stroke={GOLD} strokeWidth="1.400" fill="none" strokeLinecap="round">
        <path d="M300 30 Q298 16 286 9 M300 30 Q300 14 300 4 M300 30 Q302 16 314 9 M300 30 Q292 20 278 21 M300 30 Q308 20 322 21" />
      </g>
      {[
        [286, 9],
        [300, 4],
        [314, 9],
        [278, 21],
        [322, 21],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.600" fill="#FFFDF6" stroke={GOLD} strokeWidth=".8" />
      ))}

      {/* hanging jasmine */}
      {strings.map(([x, len], i) => (
        <g key={x} className="anim-sway" style={{ transformOrigin: `${x}px 118px`, animationDelay: `${i * -0.7}s` }}>
          <path d={`M${x} 118 v${len}`} stroke="#DCC88F" strokeWidth="1" />
          {Array.from({ length: Math.floor(len / 9) + 1 }, (_, k) => (
            <circle key={k} cx={x} cy={124 + k * 9} r="2.700" fill="#FFFDF6" stroke="#E6D7A8" strokeWidth=".6" />
          ))}
          <circle cx={x} cy={127 + len} r="3.400" fill="#F1B6A8" />
        </g>
      ))}

      {/* pillars */}
      {[176, 410].map((x) => (
        <g key={x}>
          <rect x={x} y="110" width="14" height="224" fill="#FFF9EA" stroke={GOLD} strokeWidth="1" />
          {Array.from({ length: 15 }, (_, k) => (
            <path key={k} d={`M${x} ${126 + k * 14} l14 -8`} stroke={GOLD_LIGHT} strokeWidth="2.200" />
          ))}
          <rect x={x - 3} y="110" width="20" height="7" rx="2" fill={`url(#${id}-gold)`} />
          <rect x={x - 3} y="326" width="20" height="8" rx="2" fill={`url(#${id}-gold)`} />
        </g>
      ))}

      {/* platform */}
      <ellipse cx="300" cy="386" rx="214" ry="9" fill="#6f4a10" opacity=".14" />
      <rect x="200" y="368" width="200" height="12" rx="4" fill="#B98F33" />
      <rect x="160" y="346" width="280" height="24" rx="5" fill={`url(#${id}-gold)`} />
      {Array.from({ length: 14 }, (_, k) => (
        <path key={k} d={`M${170 + k * 20} 366 q10 -22 20 0`} fill="#FFF6DC" opacity=".8" />
      ))}
      <rect x="150" y="332" width="300" height="15" rx="6" fill="#F6E7BD" stroke={GOLD} strokeWidth="1" />

      {/* a pot of coconut flowers */}
      <g transform="translate(98 300)">
        <g stroke="#B98F33" strokeWidth="1.600" fill="none" strokeLinecap="round">
          <path d="M20 26 Q12 2 -4 -8 M20 26 Q18 -4 14 -22 M20 26 Q24 -6 32 -24 M20 26 Q32 4 48 -6 M20 26 Q8 10 -8 12 M20 26 Q34 12 50 16" />
        </g>
        {[
          [-4, -8],
          [14, -22],
          [32, -24],
          [48, -6],
          [-8, 12],
          [50, 16],
          [6, 2],
          [36, 0],
        ].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="3" fill="#FFFDF6" stroke={GOLD} strokeWidth=".8" />
        ))}
        <path d="M2 30 Q0 58 12 76 L28 76 Q40 58 38 30 Q20 22 2 30 Z" fill={`url(#${id}-gold)`} />
        <path d="M4 44 Q20 52 36 44" stroke="#FFF6DC" strokeWidth="1.500" fill="none" opacity=".8" />
        <rect x="8" y="76" width="24" height="6" rx="2" fill="#9A7420" />
      </g>

      {/* the oil lamp */}
      <g transform="translate(486 232)">
        <path d="M14 -8 C6 4 8 16 14 20 C20 16 22 4 14 -8 Z" fill="#F4B740" className="anim-flicker" />
        <path d="M14 2 C11 9 12 15 14 17 C16 15 17 9 14 2 Z" fill="#FFF1B8" className="anim-flicker" />
        <path d="M0 20 Q14 30 28 20 L24 28 L4 28 Z" fill={`url(#${id}-gold)`} />
        <rect x="11.500" y="28" width="5" height="98" fill={`url(#${id}-gold)`} />
        <path d="M2 62 Q14 70 26 62 L23 68 L5 68 Z M4 96 Q14 103 24 96 L22 101 L6 101 Z" fill={`url(#${id}-gold)`} />
        <path d="M-2 150 Q14 118 30 150 Z" fill={`url(#${id}-gold)`} />
        <rect x="-6" y="148" width="40" height="6" rx="2" fill="#9A7420" />
      </g>
    </svg>
  )
}

/**
 * The couple on the poruwa. Each person is its own element so the wedding card can slide the groom in.
 * The box keeps the scene's 3:2 shape; with `tall` it fills a tall arch instead and crops the sides.
 */
export function WeddingScene({
  kind = 'kandyan',
  tall = false,
  className,
  brideClassName,
  groomClassName,
  children,
}: {
  kind?: WeddingStyle
  tall?: boolean
  className?: string
  brideClassName?: string
  groomClassName?: string
  children?: ReactNode
}) {
  const { bride, groom } = WEDDING_LOOKS[kind]
  // In the tall version the scene is scaled by height, so widths are measured against 150% of the height.
  const box: CSSProperties = tall ? { position: 'absolute', top: 0, bottom: 0, left: '50%', aspectRatio: '3 / 2', transform: 'translateX(-50%)' } : { position: 'absolute', inset: 0 }
  return (
    <div className={cn('relative overflow-hidden', !tall && 'aspect-[3/2]', className)}>
      <div style={box}>
        <PoruwaBackdrop className="absolute inset-0 h-full w-full" />
        <Character look={bride} className={cn('absolute', brideClassName)} style={{ left: '34.500%', top: '32.600%', width: '20%' }} />
        <div className={cn('absolute', groomClassName)} style={{ left: '45.500%', top: '32.600%', width: '20%' }}>
          <Character look={groom} className="block w-full" />
        </div>
        {children}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ ornaments */

export function Lotus({ className }: { className?: string }) {
  const petal = 'M0 -26 C7 -18 7 -7 0 0 C-7 -7 -7 -18 0 -26Z'
  return (
    <svg viewBox="-26 -28 52 36" className={className} fill="currentColor" aria-hidden="true">
      <g transform="rotate(-62)" opacity=".55">
        <path d={petal} transform="scale(.78)" />
      </g>
      <g transform="rotate(62)" opacity=".55">
        <path d={petal} transform="scale(.78)" />
      </g>
      <g transform="rotate(-32)" opacity=".8">
        <path d={petal} transform="scale(.92)" />
      </g>
      <g transform="rotate(32)" opacity=".8">
        <path d={petal} transform="scale(.92)" />
      </g>
      <path d={petal} />
      <path d="M-22 3 Q0 9 22 3" stroke="currentColor" strokeWidth="1.600" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/** A line, a lotus, a line: placed under section headings */
export function Divider({ className, align = 'center' }: { className?: string; align?: 'center' | 'left' }) {
  return (
    <div className={cn('flex items-center gap-3 text-gold', align === 'center' && 'justify-center', className)} aria-hidden="true">
      {align === 'center' && <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold sm:w-24" />}
      <Lotus className="h-6 w-9 flex-none" />
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold sm:w-24" />
    </div>
  )
}

/** A corner flourish. Turn it with rotate-90 / rotate-180 / -rotate-90 for the other corners. */
export function Flourish({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" aria-hidden="true">
      <path d="M4 96 C6 60 22 30 54 16 C68 10 84 7 96 4" />
      <path d="M22 60 C8 54 10 35 24 37 C34 39 34 51 26 51 C21 51 20 45 24 44" />
      <path d="M50 20 C46 6 62 0 68 10 C72 18 62 24 58 18 C56 14 60 11 63 13" />
      <path d="M9 78 C2 70 8 60 15 64 C20 67 17 74 13 72" />
      <path d="M74 9 C74 1 84 -1 86 5" />
      <path d="M30 45 C38 37 48 37 52 41 C44 47 36 49 30 45 Z" fill="currentColor" opacity=".45" stroke="none" />
      <path d="M62 23 C70 19 78 21 80 25 C72 29 66 29 62 23 Z" fill="currentColor" opacity=".45" stroke="none" />
      <path d="M12 88 C14 80 20 76 24 78 C22 84 18 88 12 88 Z" fill="currentColor" opacity=".45" stroke="none" />
      <circle cx="40" cy="30" r="1.800" fill="currentColor" stroke="none" />
      <circle cx="90" cy="12" r="1.800" fill="currentColor" stroke="none" />
      <circle cx="8" cy="52" r="1.800" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function Mandala({ className }: { className?: string }) {
  return (
    <svg viewBox="-100 -100 200 200" className={className} fill="none" stroke="currentColor" strokeWidth=".9" aria-hidden="true">
      <circle r="97" />
      <circle r="64" />
      <circle r="32" />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} transform={`rotate(${i * 22.5})`} d="M0 -64 C9 -77 9 -88 0 -97 C-9 -88 -9 -77 0 -64Z" />
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <path key={`b${i}`} transform={`rotate(${i * 22.5 + 11.25})`} d="M0 -32 C7 -44 7 -54 0 -64 C-7 -54 -7 -44 0 -32Z" />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <path key={`c${i}`} transform={`rotate(${i * 45})`} d="M0 0 C5 -10 5 -22 0 -32 C-5 -22 -5 -10 0 0Z" />
      ))}
    </svg>
  )
}

export function Rings({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 64 46" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F3E2AB" />
          <stop offset=".5" stopColor="#C9A24A" />
          <stop offset="1" stopColor="#8A6515" />
        </linearGradient>
      </defs>
      <circle cx="23" cy="27" r="15" fill="none" stroke={`url(#${id})`} strokeWidth="4.500" />
      <circle cx="41" cy="27" r="15" fill="none" stroke={`url(#${id})`} strokeWidth="4.500" />
      <path d="M41 3 l5 4.500 -5 6 -5 -6z" fill="#fff" stroke="#C9A24A" strokeWidth="1.200" strokeLinejoin="round" />
    </svg>
  )
}

export function Heart({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 22" className={className} style={style} fill="currentColor" aria-hidden="true">
      <path d="M12 21 C4 14.500 1 10.500 1 6.500 C1 3.200 3.600 1 6.500 1 C8.700 1 10.800 2.200 12 4.300 C13.200 2.200 15.300 1 17.500 1 C20.400 1 23 3.200 23 6.500 C23 10.500 20 14.500 12 21 Z" />
    </svg>
  )
}

/** The site emblem: two rings, the light they share, and a lotus bud above */
export function LogoMark({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F3E2AB" />
          <stop offset=".45" stopColor="#C9A24A" />
          <stop offset="1" stopColor="#8A6515" />
        </linearGradient>
      </defs>
      <path d="M32 26.730 A15 15 0 0 1 32 53.270 A15 15 0 0 1 32 26.730 Z" fill="#7A1C2E" />
      <circle cx="25" cy="40" r="15" fill="none" stroke={`url(#${id})`} strokeWidth="3.800" />
      <circle cx="39" cy="40" r="15" fill="none" stroke={`url(#${id})`} strokeWidth="3.800" />
      <g fill={`url(#${id})`}>
        <path d="M32 3 C37 9 37 16 32 21 C27 16 27 9 32 3 Z" />
        <path d="M32 21 C25 20 20 15 19 9 C25 10 30 14 32 21 Z" opacity=".85" />
        <path d="M32 21 C39 20 44 15 45 9 C39 10 34 14 32 21 Z" opacity=".85" />
      </g>
    </svg>
  )
}

/* ------------------------------------------------------------------ small icons */

function IconFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 56 56" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="28" cy="28" r="27" fill="#FAF1DC" stroke="#ECD9A3" strokeWidth="1" />
      {children}
    </svg>
  )
}

const W = '#7A1C2E'
const G = '#B98F33'

export const Icon = {
  languages: (p: { className?: string }) => (
    <IconFrame {...p}>
      <circle cx="20" cy="23" r="10" fill="#fff" stroke={G} strokeWidth="1.600" />
      <circle cx="37" cy="24" r="9" fill="#fff" stroke={G} strokeWidth="1.600" />
      <circle cx="28" cy="37" r="9.500" fill={W} />
      <text x="20" y="27.500" textAnchor="middle" fontSize="11" fontWeight="700" fill={W}>
        අ
      </text>
      <text x="37" y="28" textAnchor="middle" fontSize="10.500" fontWeight="700" fill={W}>
        A
      </text>
      <text x="28" y="41" textAnchor="middle" fontSize="10.500" fontWeight="700" fill="#fff">
        த
      </text>
    </IconFrame>
  ),
  privacy: (p: { className?: string }) => (
    <IconFrame {...p}>
      <path d="M28 12 L42 17 V27 C42 36 36 42 28 45 C20 42 14 36 14 27 V17 Z" fill="#fff" stroke={G} strokeWidth="1.800" />
      <path d="M28 37 C22 32.500 20.500 30 20.500 27.200 C20.500 25 22.200 23.500 24.200 23.500 C25.700 23.500 27.100 24.300 28 25.800 C28.900 24.300 30.300 23.500 31.800 23.500 C33.800 23.500 35.500 25 35.500 27.200 C35.500 30 34 32.500 28 37 Z" fill={W} />
    </IconFrame>
  ),
  horoscope: (p: { className?: string }) => (
    <IconFrame {...p}>
      <rect x="14" y="14" width="28" height="28" rx="2" fill="#fff" stroke={G} strokeWidth="1.800" />
      <path d="M14 14 L42 42 M42 14 L14 42 M28 14 L42 28 L28 42 L14 28 Z" stroke={G} strokeWidth="1.300" />
      <path d="M28 22.500 l1.700 3.600 4 .5 -2.900 2.700 .7 3.900 -3.500 -1.900 -3.500 1.900 .7 -3.900 -2.900 -2.700 4 -.5z" fill={W} />
    </IconFrame>
  ),
  family: (p: { className?: string }) => (
    <IconFrame {...p}>
      <path d="M13 28 L28 14 L43 28" stroke={G} strokeWidth="2" />
      <path d="M17 26 V42 H39 V26" fill="#fff" stroke={G} strokeWidth="1.800" />
      <path d="M28 39 C23 35 21.500 33 21.500 30.700 C21.500 28.900 22.900 27.600 24.600 27.600 C25.900 27.600 27.200 28.300 28 29.600 C28.800 28.300 30.100 27.600 31.400 27.600 C33.100 27.600 34.500 28.900 34.500 30.700 C34.500 33 33 35 28 39 Z" fill={W} />
    </IconFrame>
  ),
  search: (p: { className?: string }) => (
    <IconFrame {...p}>
      <circle cx="25" cy="25" r="11" fill="#fff" stroke={G} strokeWidth="2.200" />
      <path d="M33.500 33.500 L42 42" stroke={G} strokeWidth="3.400" />
      <path d="M25 31 C20.500 27.500 19.500 26 19.500 24 C19.500 22.500 20.700 21.400 22.100 21.400 C23.300 21.400 24.400 22 25 23.100 C25.600 22 26.700 21.400 27.900 21.400 C29.300 21.400 30.500 22.500 30.500 24 C30.500 26 29.500 27.500 25 31 Z" fill={W} />
    </IconFrame>
  ),
  write: (p: { className?: string }) => (
    <IconFrame {...p}>
      <rect x="14" y="13" width="23" height="30" rx="3" fill="#fff" stroke={G} strokeWidth="1.800" />
      <path d="M19 21 H32 M19 27 H32 M19 33 H27" stroke={G} strokeWidth="1.600" />
      <path d="M31 40 L42.500 24.500 L46 27.200 L34.500 42.500 L30 44 Z" fill={W} />
    </IconFrame>
  ),
  rings: (p: { className?: string }) => (
    <IconFrame {...p}>
      <circle cx="23" cy="31" r="9.500" stroke={G} strokeWidth="3" />
      <circle cx="33" cy="31" r="9.500" stroke={W} strokeWidth="3" />
      <path d="M33 14 l3.500 3.200 -3.500 4.300 -3.500 -4.300z" fill="#fff" stroke={G} strokeWidth="1.200" />
    </IconFrame>
  ),
  lamp: (p: { className?: string }) => (
    <IconFrame {...p}>
      <path d="M28 10 C23 17 24 24 28 27 C32 24 33 17 28 10 Z" fill="#F4B740" />
      <path d="M13 29 Q28 40 43 29 L38 37 Q28 42 18 37 Z" fill={G} />
      <rect x="25.500" y="38" width="5" height="5" fill={G} />
      <path d="M19 45 H37" stroke={G} strokeWidth="3" />
    </IconFrame>
  ),
  phone: (p: { className?: string }) => (
    <IconFrame {...p}>
      <rect x="19" y="11" width="18" height="34" rx="4" fill="#fff" stroke={G} strokeWidth="1.800" />
      <path d="M25 40.500 H31" stroke={G} strokeWidth="1.800" />
      <path d="M28 33 C23.500 29.500 22.500 28 22.500 26 C22.500 24.500 23.700 23.400 25.100 23.400 C26.300 23.400 27.400 24 28 25.100 C28.600 24 29.700 23.400 30.900 23.400 C32.300 23.400 33.500 24.500 33.500 26 C33.500 28 32.500 29.500 28 33 Z" fill={W} />
    </IconFrame>
  ),
}

export type IconName = keyof typeof Icon
