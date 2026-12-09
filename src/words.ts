// Phrase timings from faster-whisper (tiny) word onsets on narration.mp3.
// The caption for a phrase appears at start + CAPTION_DELAY (never before
// the voice). Caption text is the script as written; two words were
// mis-heard by Whisper ("sigils" -> "chills", "traveller" -> "travel are")
// but their timings are still correct.
export type Phrase = {text: string; start: number; end: number};

export const PHRASES: Phrase[] = [
	{
		text: 'In the year of the violet comet, when the nebulae sang in colours no one had named, a hooded traveller crossed the edge of the known sky.',
		start: 0.0,
		end: 8.92,
	},
	{
		text: 'Her cloak was stitched from starlight, and every step she took left a sigil glowing on the dark.',
		start: 9.52,
		end: 15.82,
	},
	{
		text: 'The chrome towers of the Astral City rose before her, turning slowly, humming the old songs of the spheres.',
		start: 16.38,
		end: 23.76,
	},
	{
		text: 'She raised her hand, and the sigils answered, rings of light spinning, spelling the way home.',
		start: 24.42,
		end: 30.56,
	},
	{
		text: 'The gate of glass and neon opened. Beyond it, a thousand suns waited, patient as dreams.',
		start: 31.12,
		end: 37.82,
	},
	{
		text: 'She did not look back. The traveller walks on, and the stars, remember, walk with her.',
		start: 38.56,
		end: 44.86,
	},
];

// Caption appears this long AFTER the phrase starts being spoken (50-100 ms rule).
export const CAPTION_DELAY = 0.07;

// Narration ends at 44.86 s; the video holds 1.64 s of tail. Total 46.5 s.
export const TOTAL_SECONDS = 46.5;
