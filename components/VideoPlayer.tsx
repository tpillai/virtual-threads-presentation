import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Scene } from '../types';
import { PlayIcon, PauseIcon, CloseIcon } from './IconComponents';

interface VideoPlayerProps {
  scenes: Scene[];
  onClose: () => void;
}

const formatTime = (seconds: number): string => {
    const floorSeconds = Math.floor(seconds);
    const min = Math.floor(floorSeconds / 60);
    const sec = floorSeconds % 60;
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
};


const VideoPlayer: React.FC<VideoPlayerProps> = ({ scenes, onClose }) => {
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const audioRef = useRef<HTMLAudioElement>(null);
  const progressIntervalRef = useRef<number | null>(null);

  const currentScene = scenes[currentSceneIndex];
  const totalDuration = scenes.reduce((acc, scene) => acc + scene.duration, 0);

  const handleNextScene = useCallback(() => {
    if (currentSceneIndex < scenes.length - 1) {
      setCurrentSceneIndex(currentSceneIndex + 1);
    } else {
      setIsPlaying(false);
    }
  }, [currentSceneIndex, scenes.length]);

  useEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl) return;

    if (isPlaying) {
      audioEl.play().catch(e => console.error("Audio play failed:", e));
    } else {
      audioEl.pause();
    }
  }, [isPlaying, currentSceneIndex]);

  useEffect(() => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }

    if (isPlaying) {
        progressIntervalRef.current = window.setInterval(() => {
            if (audioRef.current) {
                const elapsedDurationInPastScenes = scenes.slice(0, currentSceneIndex).reduce((acc, scene) => acc + scene.duration, 0);
                const currentAudioTime = audioRef.current.currentTime || 0;
                const totalElapsedTime = elapsedDurationInPastScenes + currentAudioTime;
                
                setCurrentTime(totalElapsedTime);
                setProgress((totalElapsedTime / totalDuration) * 100);
            }
        }, 250);
    }

    return () => {
        if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
        }
    };
  }, [isPlaying, currentSceneIndex, scenes, totalDuration]);
  
  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const bar = e.currentTarget;
    const rect = bar.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const timeInSeconds = totalDuration * percentage;

    let cumulativeDuration = 0;
    let targetSceneIndex = 0;
    for (let i = 0; i < scenes.length; i++) {
        if (timeInSeconds < cumulativeDuration + scenes[i].duration) {
            targetSceneIndex = i;
            break;
        }
        cumulativeDuration += scenes[i].duration;
    }
    
    const timeIntoScene = timeInSeconds - cumulativeDuration;
    
    setCurrentSceneIndex(targetSceneIndex);
    
    // Defer setting current time until after scene transition
    setTimeout(() => {
        if (audioRef.current) {
            audioRef.current.currentTime = timeIntoScene;
        }
    }, 0);
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex flex-col items-center justify-center p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="relative w-full max-w-5xl aspect-video bg-black rounded-lg shadow-2xl overflow-hidden flex items-center justify-center">
        {currentScene.imageUrl ? (
          <img src={currentScene.imageUrl} alt={currentScene.visuals} className="w-full h-full object-contain" />
        ) : (
            <div className="text-white text-2xl">Visual for Scene {currentScene.id}</div>
        )}
        
        <div className="absolute bottom-0 left-0 right-0 p-4 text-center bg-gradient-to-t from-black/80 to-transparent">
            <p className="text-white text-xl md:text-2xl font-semibold p-2 rounded text-shadow-lg">{currentScene.script}</p>
        </div>

        {currentScene.audioUrl && (
          <audio
            ref={audioRef}
            src={currentScene.audioUrl}
            onEnded={handleNextScene}
            autoPlay={isPlaying}
            key={currentScene.id}
          />
        )}
      </div>

      <div className="w-full max-w-5xl mt-4">
        <div 
          className="w-full bg-gray-600 rounded-full h-2.5 cursor-pointer group"
          onClick={handleProgressBarClick}
        >
          <div className="bg-accent h-2.5 rounded-full relative" style={{ width: `${progress}%` }}>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
        </div>

        <div className="flex justify-between items-center mt-2 text-white font-mono text-sm">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(totalDuration)}</span>
        </div>
        
        <div className="flex justify-center items-center mt-2 space-x-8">
           <button onClick={() => setIsPlaying(!isPlaying)} className="text-white hover:text-accent transition-colors" aria-label={isPlaying ? 'Pause' : 'Play'}>
            {isPlaying ? <PauseIcon className="w-8 h-8"/> : <PlayIcon className="w-8 h-8"/>}
          </button>
           <button onClick={onClose} className="text-white hover:text-accent transition-colors" aria-label="Close player">
            <CloseIcon className="w-8 h-8"/>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
