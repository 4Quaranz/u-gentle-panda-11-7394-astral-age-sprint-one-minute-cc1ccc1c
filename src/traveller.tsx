import React from 'react';

// The hooded traveller — one original character, drawn as SVG, reused in
// every scene so the viewer meets the same figure in shot one and again at
// the end. viewBox 0 0 200 360. Poses: 'stand' (front, hood up, eyes
// glowing), 'walk' (same figure, slight forward lean, cloak sway handled
// by the parent), 'raise' (right arm lifted, palm open, orb of light),
// 'back' (seen from behind, hood and cloak only, walking away).
export const Traveller: React.FC<{
	pose?: 'stand' | 'walk' | 'raise' | 'back';
	glow?: string;
}> = ({pose = 'stand', glow = '#7DF9FF'}) => {
	const lean = pose === 'walk' ? 4 : 0;
	return (
		<svg width="200" height="360" viewBox="0 0 200 360" style={{display: 'block', overflow: 'visible'}}>
			<defs>
				<linearGradient id="cloakGrad" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#2A1650" />
					<stop offset="55%" stopColor="#1B0F38" />
					<stop offset="100%" stopColor="#0D0620" />
				</linearGradient>
				<linearGradient id="hoodGrad" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0%" stopColor="#3B2370" />
					<stop offset="100%" stopColor="#170B32" />
				</linearGradient>
				<linearGradient id="rimGrad" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0%" stopColor="#B388FF" />
					<stop offset="50%" stopColor="#7DF9FF" />
					<stop offset="100%" stopColor="#FF7AD9" />
				</linearGradient>
				<radialGradient id="orbGrad" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0%" stopColor="#FFFFFF" />
					<stop offset="45%" stopColor={glow} />
					<stop offset="100%" stopColor={glow} stopOpacity="0" />
				</radialGradient>
			</defs>
			<g transform={`rotate(${lean} 100 200)`}>
				{/* cloak */}
				<path
					d="M100 128 L148 158 C160 210 168 280 172 348 C150 356 128 352 100 352 C72 352 50 356 28 348 C32 280 40 210 52 158 Z"
					fill="url(#cloakGrad)"
					stroke="url(#rimGrad)"
					strokeWidth="2.5"
				/>
				{/* cloak folds */}
				<path d="M78 170 C74 230 72 290 74 348" stroke="#4A2E8A" strokeWidth="3" fill="none" opacity="0.7" />
				<path d="M122 170 C126 230 128 290 126 348" stroke="#4A2E8A" strokeWidth="3" fill="none" opacity="0.7" />
				<path d="M100 180 C100 240 100 300 100 350" stroke="#3B2370" strokeWidth="2.5" fill="none" opacity="0.6" />
				{/* raised arm + orb */}
				{pose === 'raise' && (
					<g>
						<path d="M148 160 C168 140 178 118 182 92" stroke="#2A1650" strokeWidth="16" fill="none" strokeLinecap="round" />
						<path d="M148 160 C168 140 178 118 182 92" stroke="url(#rimGrad)" strokeWidth="2" fill="none" opacity="0.8" />
						<circle cx="184" cy="84" r="34" fill="url(#orbGrad)" />
						<circle cx="184" cy="84" r="12" fill="#FFFFFF" />
						<circle cx="184" cy="84" r="20" fill="none" stroke={glow} strokeWidth="2" opacity="0.9" />
					</g>
				)}
				{/* hood */}
				<path
					d="M100 8 C66 8 44 40 42 84 C41 108 48 128 62 140 C74 150 88 154 100 154 C112 154 126 150 138 140 C152 128 159 108 158 84 C156 40 134 8 100 8 Z"
					fill="url(#hoodGrad)"
					stroke="url(#rimGrad)"
					strokeWidth="2.5"
				/>
				{/* face shadow + glowing eyes (front poses only) */}
				{pose !== 'back' && (
					<g>
						<ellipse cx="100" cy="98" rx="27" ry="32" fill="#05030C" />
						<circle cx="89" cy="94" r="4.5" fill={glow} />
						<circle cx="111" cy="94" r="4.5" fill={glow} />
						<circle cx="89" cy="94" r="9" fill={glow} opacity="0.25" />
						<circle cx="111" cy="94" r="9" fill={glow} opacity="0.25" />
					</g>
				)}
				{/* hood point */}
				<path d="M100 8 C96 0 104 0 100 8" fill="#3B2370" />
				{/* chest sigil */}
				<g opacity="0.95">
					<circle cx="100" cy="212" r="16" fill="none" stroke={glow} strokeWidth="2" />
					<path d="M100 200 L104 212 L100 224 L96 212 Z" fill={glow} />
					<circle cx="100" cy="212" r="4" fill="#FFFFFF" />
				</g>
				{/* hem glow */}
				<path d="M28 348 C60 356 140 356 172 348" stroke={glow} strokeWidth="2.5" fill="none" opacity="0.55" />
			</g>
		</svg>
	);
};
