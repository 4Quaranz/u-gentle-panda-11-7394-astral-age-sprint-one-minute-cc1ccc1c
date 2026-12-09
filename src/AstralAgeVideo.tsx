import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame} from 'remotion';
import {Traveller} from './traveller';
import {CAPTION_DELAY, PHRASES, TOTAL_SECONDS} from './words';

const FPS = 30;

const INK = '#0B0620';
const CYAN = '#7DF9FF';
const VIOLET = '#B388FF';
const PINK = '#FF7AD9';
const GOLD = '#FFD76A';

function mulberry32(seed: number) {
	let a = seed;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function smoothstep(x: number): number {
	const c = Math.max(0, Math.min(1, x));
	return c * c * (3 - 2 * c);
}

// Fade in at [a, a+0.3], fade out at [b-0.3, b]. Returns 0 outside [a, b].
function sceneFade(time: number, a: number, b: number): number {
	if (time < a || time > b) return 0;
	return Math.min(
		interpolate(time, [a, a + 0.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
		interpolate(time, [b - 0.3, b], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
	);
}

// ---------- sky ----------

type Star = {x: number; y: number; r: number; ph: number; sp: number; c: string};
const STARS: Star[] = (() => {
	const rnd = mulberry32(11);
	const cols = ['#FFFFFF', '#FFFFFF', '#BFE9FF', '#E3C6FF', '#FFD6F2'];
	return Array.from({length: 150}, () => ({
		x: rnd() * 1080,
		y: rnd() * 1920,
		r: 1.5 + rnd() * 3.5,
		ph: rnd() * Math.PI * 2,
		sp: 0.6 + rnd() * 2.2,
		c: cols[Math.floor(rnd() * cols.length)],
	}));
})();

const Stars: React.FC<{time: number; top?: number; bottom?: number; count?: number}> = ({time, top = 0, bottom = 1920, count = 150}) => (
	<>
		{STARS.slice(0, count).map((s, i) => {
			if (s.y < top || s.y > bottom) return null;
			const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * s.sp + s.ph));
			return (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: s.x,
						top: s.y,
						width: s.r * 2,
						height: s.r * 2,
						borderRadius: '50%',
						background: s.c,
						opacity: tw,
						boxShadow: `0 0 ${s.r * 4}px ${s.c}`,
					}}
				/>
			);
		})}
	</>
);

const Nebula: React.FC<{time: number; hue: 'violet' | 'magenta' | 'teal'}> = ({time, hue}) => {
	const blobs =
		hue === 'violet'
			? [
					{left: -200, top: 80, size: 900, c: 'rgba(124,58,237,0.55)'},
					{left: 420, top: 620, size: 800, c: 'rgba(219,39,119,0.4)'},
					{left: -120, top: 1300, size: 760, c: 'rgba(56,189,248,0.32)'},
			  ]
			: hue === 'magenta'
			  ? [
						{left: -160, top: 200, size: 880, c: 'rgba(219,39,119,0.5)'},
						{left: 380, top: 900, size: 820, c: 'rgba(124,58,237,0.45)'},
						{left: -100, top: 1400, size: 700, c: 'rgba(255,122,217,0.3)'},
					]
			  : [
						{left: -180, top: 120, size: 860, c: 'rgba(45,212,191,0.4)'},
						{left: 400, top: 700, size: 780, c: 'rgba(124,58,237,0.42)'},
						{left: -140, top: 1350, size: 720, c: 'rgba(56,189,248,0.3)'},
					];
	return (
		<>
			{blobs.map((b, i) => (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: b.left + Math.sin(time * 0.12 + i * 2.1) * 26,
						top: b.top + Math.cos(time * 0.1 + i * 1.7) * 20,
						width: b.size,
						height: b.size,
						borderRadius: '50%',
						background: `radial-gradient(circle, ${b.c} 0%, rgba(0,0,0,0) 68%)`,
					}}
				/>
			))}
		</>
	);
};

// ---------- chrome title ----------

const ChromeTitle: React.FC<{text: string; size: number; top: number; popAt: number; frame: number; sub?: string; subAt?: number}> = ({text, size, top, popAt, frame, sub, subAt = 0}) => {
	const pop = (at: number) => spring({frame: frame - Math.round(at * FPS), fps: FPS, config: {damping: 13, stiffness: 200}});
	const subIn = sub ? interpolate(frame / FPS, [subAt, subAt + 0.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
	return (
		<div style={{position: 'absolute', top, left: 0, width: 1080, textAlign: 'center'}}>
			<div style={{display: 'inline-block', transform: `scale(${Math.max(0.01, pop(popAt))})`}}>
				<span
					style={{
						fontSize: size,
						fontWeight: 900,
						letterSpacing: 6,
						background: 'linear-gradient(180deg, #FFFFFF 0%, #D9F6FF 30%, #8E9BB5 48%, #F8FAFF 52%, #7DF9FF 68%, #B388FF 100%)',
						WebkitBackgroundClip: 'text',
						backgroundClip: 'text',
						color: 'transparent',
						textShadow: '0 0 42px rgba(125,249,255,0.45)',
						lineHeight: 1,
					}}
				>
					{text}
				</span>
			</div>
			{sub && (
				<div style={{marginTop: 18, fontSize: 30, fontWeight: 700, letterSpacing: 10, color: '#EDE9FE', opacity: subIn, textShadow: '0 2px 18px rgba(179,136,255,0.8)'}}>
					{sub}
				</div>
			)}
		</div>
	);
};

// ---------- sigil ----------

const Sigil: React.FC<{size: number; color?: string; opacity?: number; rotate?: number}> = ({size, color = CYAN, opacity = 1, rotate = 0}) => (
	<div style={{width: size, height: size, opacity, transform: `rotate(${rotate}deg)`}}>
		<svg width={size} height={size} viewBox="0 0 100 100">
			<circle cx="50" cy="50" r="46" fill="none" stroke={color} strokeWidth="2.5" />
			<circle cx="50" cy="50" r="34" fill="none" stroke={color} strokeWidth="1.5" opacity="0.7" />
			<path d="M50 12 L62 50 L50 88 L38 50 Z" fill="none" stroke={color} strokeWidth="2" />
			<path d="M12 50 L88 50" stroke={color} strokeWidth="2" />
			<circle cx="50" cy="50" r="7" fill={color} />
			<text x="50" y="34" textAnchor="middle" fontSize="13" fill={color}>✦</text>
		</svg>
	</div>
);

// ---------- chrome towers ----------

const CHROME =
	'linear-gradient(180deg, #F8FAFF 0%, #C7D2E8 28%, #7C8DB0 46%, #E8F4FF 55%, #9FB4D8 72%, #5B6B8C 100%)';

const Tower: React.FC<{x: number; w: number; h: number; y: number; windows?: number}> = ({x, w, h, y, windows = 8}) => {
	const rnd = mulberry32(Math.round(x));
	const wins = Array.from({length: windows}, (_, i) => ({
		left: 12 + rnd() * (w - 28),
		top: 18 + rnd() * (h - 40),
		c: rnd() > 0.5 ? CYAN : GOLD,
	}));
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: w,
				height: h,
				background: CHROME,
				clipPath: 'polygon(12% 0, 88% 0, 100% 100%, 0 100%)',
				boxShadow: '0 0 60px rgba(125,249,255,0.25)',
			}}
		>
			{wins.map((wn, i) => (
				<div key={i} style={{position: 'absolute', left: wn.left, top: wn.top, width: 8, height: 8, borderRadius: '50%', background: wn.c, boxShadow: `0 0 10px ${wn.c}`}} />
			))}
		</div>
	);
};

// ---------- main ----------

const KEY_COLORS: Record<string, string> = {
	violet: '#C4B5FD',
	comet: '#F0ABFC',
	starlight: '#7DF9FF',
	sigil: '#7DF9FF',
	sigils: '#7DF9FF',
	chrome: '#E2E8F0',
	astral: '#C4B5FD',
	rings: '#FFD76A',
	light: '#FFD76A',
	gate: '#FF7AD9',
	suns: '#FFD76A',
	stars: '#7DF9FF',
	traveller: '#E9D5FF',
	neon: '#FF7AD9',
};

export const AstralAgeVideo: React.FC = () => {
	const frame = useCurrentFrame();
	const time = frame / FPS;

	// caption: exactly one phrase, shown only after it starts being spoken
	const phraseIdx = PHRASES.findIndex((p) => time >= p.start + CAPTION_DELAY && time < p.end + 0.12);
	const phrase = phraseIdx >= 0 ? PHRASES[phraseIdx] : null;
	const captionPop = phrase
		? spring({frame: frame - Math.round((phrase.start + CAPTION_DELAY) * FPS), fps: FPS, config: {damping: 15, stiffness: 260}})
		: 0;
	const captionFade = phrase ? interpolate(time, [phrase.end, phrase.end + 0.12], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;

	// scene fades (0.4 s crossfades)
	const s1 = sceneFade(time, 0, 9.52);
	const s2 = sceneFade(time, 9.52, 16.38);
	const s3 = sceneFade(time, 16.38, 24.42);
	const s4 = sceneFade(time, 24.42, 31.12);
	const s5 = sceneFade(time, 31.12, 38.56);
	const s6 = time >= 38.56 ? interpolate(time, [38.56, 38.96], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;

	// S1: comet drift
	const cometX = interpolate(time, [0.5, 9.0], [620, 980], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const cometY = interpolate(time, [0.5, 9.0], [220, 320], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const cometOp = interpolate(time, [0.5, 1.2, 8.2, 9.0], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	// S1: traveller gentle float
	const floatY = Math.sin(time * 1.4) * 10;

	// S2: traveller walks left -> right; sigils appear where she passed
	const walkX = interpolate(time, [9.52, 16.0], [120, 760], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const sway = Math.sin(time * 5) * 2.5;
	const FOOTPRINTS = [190, 300, 410, 520, 630, 740];
	const footAt = (i: number) => 10.1 + i * 1.0;

	// S3: slow zoom + rotating ring + bobbing pyramid
	const zoom = interpolate(time, [16.38, 24.42], [1, 1.07], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const ringRot = time * 28;
	const pyramidY = 300 + Math.sin(time * 1.1) * 14;

	// S4: expanding rings from the raised hand (hand at ~ (640, 640) in scene coords)
	const RINGS = [0, 1, 2, 3].map((k) => {
		const at = 25.0 + k * 1.0;
		const p = smoothstep((time - at) / 2.4);
		return {scale: 0.15 + p * 3.2, op: time < at ? 0 : (1 - p) * 0.95};
	});

	// S5: gate doors slide open 31.9 -> 34.3 (a crack of light is already
	// visible in the still sampled at 32.0 s)
	const doorOpen = interpolate(time, [31.9, 34.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const gateGlow = interpolate(time, [31.9, 34.3], [0.25, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	// S6: traveller walks away, shrinking; end title fades in
	const awayScale = interpolate(time, [38.56, 46.5], [1.15, 0.8], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const awayY = interpolate(time, [38.56, 46.5], [1180, 1060], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const endTitleIn = interpolate(time, [40.6, 41.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const endLineIn = interpolate(time, [41.8, 42.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	return (
		<AbsoluteFill style={{background: INK, fontFamily: 'Arial, Helvetica, sans-serif', overflow: 'hidden'}}>
			{/* ===== S1: first shot — traveller under the violet nebula ===== */}
			<div style={{opacity: s1}}>
				<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0B0620 0%, #2A1052 45%, #4A1D6B 75%, #1B0F38 100%)'}} />
				<Nebula time={time} hue="violet" />
				<Stars time={time} />
				{/* ringed planet */}
				<div style={{position: 'absolute', left: 700, top: 420, width: 260, height: 260, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FBCFE8 0%, #C084FC 45%, #6D28D9 100%)', boxShadow: '0 0 80px rgba(192,132,252,0.7)'}} />
				<div style={{position: 'absolute', left: 610, top: 500, width: 440, height: 100, borderRadius: '50%', border: '12px solid rgba(226,232,240,0.4)', transform: 'rotate(-18deg)'}} />
				{/* violet comet */}
				<div style={{position: 'absolute', left: cometX, top: cometY, opacity: cometOp, transform: 'rotate(-24deg)', transformOrigin: 'left center'}}>
					<div style={{width: 320, height: 7, borderRadius: 4, background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, #E9D5FF 70%, #FFFFFF 100%)', boxShadow: '0 0 24px #C4B5FD'}} />
					<div style={{position: 'absolute', left: 300, top: -8, width: 22, height: 22, borderRadius: '50%', background: '#FFFFFF', boxShadow: '0 0 30px #FFFFFF'}} />
				</div>
				{/* ground glow */}
				<div style={{position: 'absolute', left: 140, top: 1560, width: 800, height: 120, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(125,249,255,0.35) 0%, rgba(0,0,0,0) 70%)'}} />
				{/* traveller, large, centre */}
				<div style={{position: 'absolute', left: 300, top: 980 + floatY, transform: 'scale(2.3)', transformOrigin: 'top left'}}>
					<Traveller pose="stand" />
				</div>
				<ChromeTitle text="ASTRAL AGE" size={118} top={300} popAt={0.9} frame={frame} sub="EPISODE ONE · THE VIOLET COMET" subAt={1.9} />
			</div>

			{/* ===== S2: the walk — sigils bloom where she steps ===== */}
			<div style={{opacity: s2}}>
				<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0A0A2E 0%, #1E1B4B 50%, #312E81 80%, #0D0620 100%)'}} />
				<Nebula time={time} hue="teal" />
				<Stars time={time} />
				<div style={{position: 'absolute', left: 0, top: 1420, width: 1080, height: 6, background: 'linear-gradient(90deg, rgba(125,249,255,0) 0%, rgba(125,249,255,0.7) 50%, rgba(125,249,255,0) 100%)'}} />
				{FOOTPRINTS.map((x, i) => {
					const op = time >= footAt(i) ? interpolate(time, [footAt(i), footAt(i) + 0.5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
					const pulse = 0.75 + 0.25 * Math.sin(time * 3 + i);
					return (
						<div key={i} style={{position: 'absolute', left: x - 34, top: 1560, opacity: op * pulse}}>
							<Sigil size={68} color={i % 2 === 0 ? CYAN : VIOLET} rotate={i * 24} />
						</div>
					);
				})}
				<div style={{position: 'absolute', left: walkX, top: 1080, transform: `scale(1.5) rotate(${sway}deg)`, transformOrigin: 'top left'}}>
					<Traveller pose="walk" />
				</div>
				<div style={{position: 'absolute', top: 330, left: 0, width: 1080, textAlign: 'center', fontSize: 44, fontWeight: 800, color: '#EDE9FE', letterSpacing: 4, textShadow: '0 2px 24px rgba(125,249,255,0.7)'}}>
					every step leaves a sigil
				</div>
			</div>

			{/* ===== S3: the chrome towers of the Astral City ===== */}
			<div style={{opacity: s3}}>
				<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #070B26 0%, #1E1B4B 55%, #312E81 100%)', transform: `scale(${zoom})`, transformOrigin: '540px 960px'}}>
					<Nebula time={time} hue="violet" />
					<Stars time={time} bottom={1500} />
					{/* floating chrome pyramid */}
					<div
						style={{
							position: 'absolute',
							left: 390,
							top: pyramidY,
							width: 300,
							height: 260,
							background: 'linear-gradient(180deg, #FFFFFF 0%, #C7D2E8 40%, #5B6B8C 100%)',
							clipPath: 'polygon(50% 0, 100% 100%, 0 100%)',
							boxShadow: '0 0 70px rgba(125,249,255,0.5)',
						}}
					/>
					<div style={{position: 'absolute', left: 470, top: pyramidY + 90, width: 140, height: 60, borderRadius: '50%', border: `3px solid ${CYAN}`, boxShadow: `0 0 24px ${CYAN}`, opacity: 0.85}} />
					{/* towers */}
					<Tower x={60} w={150} h={620} y={900} windows={6} />
					<Tower x={250} w={180} h={820} y={700} windows={10} />
					<Tower x={480} w={200} h={1020} y={500} windows={12} />
					<Tower x={720} w={170} h={760} y={760} windows={9} />
					<Tower x={900} w={130} h={560} y={960} windows={6} />
					{/* rotating ring around the central tower */}
					<div
						style={{
							position: 'absolute',
							left: 340,
							top: 780,
							width: 480,
							height: 150,
							borderRadius: '50%',
							border: `6px solid rgba(125,249,255,0.75)`,
							boxShadow: `0 0 40px ${CYAN}`,
							transform: `rotate(${ringRot}deg) scaleY(0.32)`,
							transformOrigin: 'center',
						}}
					/>
					<div style={{position: 'absolute', left: 0, top: 1500, width: 1080, height: 420, background: 'linear-gradient(180deg, rgba(11,6,32,0) 0%, #0B0620 60%)'}} />
				</div>
				<div style={{position: 'absolute', top: 240, left: 0, width: 1080, textAlign: 'center', fontSize: 46, fontWeight: 900, color: '#FFFFFF', letterSpacing: 5, textShadow: '0 2px 26px rgba(125,249,255,0.8)'}}>
					THE ASTRAL CITY
				</div>
			</div>

			{/* ===== S4: the raised hand — rings of light ===== */}
			<div style={{opacity: s4}}>
				<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #1B0F38 0%, #4C1D95 50%, #831843 100%)'}} />
				<Nebula time={time} hue="magenta" />
				<Stars time={time} />
				{/* expanding sigil rings from the raised hand */}
				{RINGS.map((r, i) => (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: 640 - 90 * r.scale,
							top: 620 - 90 * r.scale,
							width: 180 * r.scale,
							height: 180 * r.scale,
							borderRadius: '50%',
							border: `8px solid ${i % 2 === 0 ? GOLD : CYAN}`,
							boxShadow: `0 0 50px ${i % 2 === 0 ? GOLD : CYAN}`,
							opacity: r.op,
						}}
					/>
				))}
				<div style={{position: 'absolute', left: 600, top: 560, opacity: interpolate(time, [25.6, 26.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
					<Sigil size={90} color={GOLD} rotate={time * 20} />
				</div>
				<div style={{position: 'absolute', left: 330, top: 860, transform: 'scale(2.1)', transformOrigin: 'top left'}}>
					<Traveller pose="raise" glow={GOLD} />
				</div>
				<div style={{position: 'absolute', top: 240, left: 0, width: 1080, textAlign: 'center', fontSize: 44, fontWeight: 800, color: '#FDE68A', letterSpacing: 4, textShadow: '0 2px 24px rgba(255,215,106,0.8)'}}>
					the sigils answer
				</div>
			</div>

			{/* ===== S5: the gate of glass and neon ===== */}
			<div style={{opacity: s5}}>
				<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0B0620 0%, #2E1065 55%, #0B0620 100%)'}} />
				<Stars time={time} />
				{/* light pouring from the gate */}
				<div
					style={{
						position: 'absolute',
						left: 190,
						top: 520,
						width: 700,
						height: 900,
						background: 'radial-gradient(ellipse, rgba(255,240,200,0.95) 0%, rgba(255,122,217,0.55) 45%, rgba(0,0,0,0) 75%)',
						opacity: gateGlow,
					}}
				/>
				{/* suns beyond the gate */}
				{[0, 1, 2, 3, 4].map((k) => {
					const sx = 300 + k * 120;
					const sy = 780 + (k % 2) * 90;
					const sr = 34 + (k % 3) * 14;
					const c = k % 2 === 0 ? GOLD : PINK;
					return (
						<div
							key={k}
							style={{
								position: 'absolute',
								left: sx - sr,
								top: sy - sr,
								width: sr * 2,
								height: sr * 2,
								borderRadius: '50%',
								background: `radial-gradient(circle, #FFFFFF 0%, ${c} 55%, rgba(0,0,0,0) 100%)`,
								boxShadow: `0 0 60px ${c}`,
								opacity: gateGlow,
							}}
						/>
					);
				})}
				{/* gate frame + sliding doors */}
				<div
					style={{
						position: 'absolute',
						left: 190,
						top: 480,
						width: 700,
						height: 980,
						borderRadius: '350px 350px 0 0',
						border: `10px solid ${PINK}`,
						boxShadow: `0 0 60px ${PINK}, inset 0 0 60px rgba(255,122,217,0.5)`,
					}}
				/>
				<div style={{position: 'absolute', left: 200 + -340 * doorOpen, top: 490, width: 340, height: 960, background: 'linear-gradient(180deg, #312E81 0%, #1E1B4B 100%)', borderRight: `6px solid ${CYAN}`, opacity: 0.96}} />
				<div style={{position: 'absolute', left: 540 + 340 * doorOpen, top: 490, width: 340, height: 960, background: 'linear-gradient(180deg, #312E81 0%, #1E1B4B 100%)', borderLeft: `6px solid ${CYAN}`, opacity: 0.96}} />
				{/* traveller before the gate */}
				<div style={{position: 'absolute', left: 420, top: 1180, transform: 'scale(1.35)', transformOrigin: 'top left'}}>
					<Traveller pose="stand" glow={PINK} />
				</div>
				<div style={{position: 'absolute', top: 240, left: 0, width: 1080, textAlign: 'center', fontSize: 44, fontWeight: 800, color: '#FBCFE8', letterSpacing: 4, textShadow: '0 2px 24px rgba(255,122,217,0.8)'}}>
					a thousand suns wait
				</div>
			</div>

			{/* ===== S6: the traveller walks on — same figure, last shot ===== */}
			<div style={{opacity: s6}}>
				<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #070B26 0%, #2A1052 55%, #0B0620 100%)'}} />
				<Nebula time={time} hue="violet" />
				<Stars time={time} count={150} />
				<div style={{position: 'absolute', left: 140, top: 1560, width: 800, height: 120, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(179,136,255,0.35) 0%, rgba(0,0,0,0) 70%)'}} />
				<div style={{position: 'absolute', left: 440, top: awayY, transform: `scale(${awayScale})`, transformOrigin: 'top center'}}>
					<Traveller pose="back" />
				</div>
				<div style={{position: 'absolute', top: 300, left: 0, width: 1080, textAlign: 'center', opacity: endTitleIn}}>
					<span
						style={{
							fontSize: 72,
							fontWeight: 900,
							letterSpacing: 8,
							background: 'linear-gradient(180deg, #FFFFFF 0%, #D9F6FF 30%, #8E9BB5 48%, #F8FAFF 52%, #7DF9FF 68%, #B388FF 100%)',
							WebkitBackgroundClip: 'text',
							backgroundClip: 'text',
							color: 'transparent',
							textShadow: '0 0 36px rgba(125,249,255,0.45)',
						}}
					>
						ASTRAL AGE
					</span>
				</div>
				<div style={{position: 'absolute', top: 420, left: 0, width: 1080, textAlign: 'center', fontSize: 38, fontWeight: 700, color: '#EDE9FE', letterSpacing: 3, opacity: endLineIn, textShadow: '0 2px 18px rgba(179,136,255,0.8)'}}>
					The traveller walks on.
				</div>
			</div>

			{/* ===== caption: ONE short phrase at a time, small, at the bottom, never
			    covering the main visual, appearing only after the words start. ===== */}
			{phrase && (
				<div style={{position: 'absolute', top: 1700, left: 70, width: 940, display: 'flex', justifyContent: 'center', opacity: captionFade, transform: `scale(${Math.max(0.6, captionPop)})`, zIndex: 20}}>
					<div style={{background: 'rgba(2,8,20,0.55)', borderRadius: 22, padding: '14px 28px', textAlign: 'center'}}>
						{phrase.text.split(' ').map((w, i) => {
							const clean = w.toLowerCase().replace(/[^a-z]/g, '');
							const color = KEY_COLORS[clean] ?? '#FFFFFF';
							return (
								<span key={i} style={{display: 'inline-block', fontSize: 32, fontWeight: 800, lineHeight: 1.4, color, marginRight: 9, textShadow: '0 2px 10px rgba(0,0,0,0.85)'}}>
									{w}
								</span>
							);
						})}
					</div>
				</div>
			)}
		</AbsoluteFill>
	);
};

export {TOTAL_SECONDS};
