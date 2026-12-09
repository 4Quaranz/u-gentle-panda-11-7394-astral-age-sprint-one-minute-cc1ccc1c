import React from 'react';
import {Composition} from 'remotion';
import {AstralAgeVideo} from './AstralAgeVideo';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="AstralAgeVideo"
				component={AstralAgeVideo}
				durationInFrames={1395}
				fps={30}
				width={1080}
				height={1920}
			/>
		</>
	);
};
