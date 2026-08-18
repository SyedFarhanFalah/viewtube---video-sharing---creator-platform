import React from 'react';
import { CustomPlayer } from './CustomPlayer';
import { Video } from '../types';

interface VideoPlayerProps {
  video: Video;
  onEnded?: () => void;
  autoPlay?: boolean;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = (props) => {
  return <CustomPlayer {...props} />;
};

export default VideoPlayer;
