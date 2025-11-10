import React from 'react';
import type { Scene } from '../types';
import { ProcessingState } from '../types';
import { LoadingSpinnerIcon, SparklesIcon, RetryIcon, CameraIcon } from './IconComponents';

interface SceneCardProps {
  scene: Scene;
  onGenerateImage: (sceneId: number, prompt: string) => void;
}

const ImagePanel: React.FC<SceneCardProps> = ({ scene, onGenerateImage }) => {
  const handleGenerateClick = () => {
    onGenerateImage(scene.id, scene.visuals);
  };

  switch (scene.imageState) {
    case ProcessingState.LOADING:
      return (
        <div className="flex flex-col items-center justify-center h-full bg-gray-800/50 p-6 rounded-lg">
          <LoadingSpinnerIcon className="w-12 h-12 text-accent" />
          <p className="mt-4 text-text-secondary animate-pulse">Generating visual concept...</p>
        </div>
      );
    case ProcessingState.GENERATED:
      return (
        <div className="relative group w-full h-full">
          <img src={scene.imageUrl} alt={scene.visuals} className="w-full h-full object-cover rounded-lg transition-transform duration-300 group-hover:scale-105" />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center rounded-lg">
            <button
              onClick={handleGenerateClick}
              className="bg-accent hover:bg-accent-hover text-white font-bold py-2 px-4 rounded-full inline-flex items-center transition-transform duration-200 transform hover:scale-110"
            >
              <RetryIcon className="w-5 h-5 mr-2" />
              Regenerate
            </button>
          </div>
        </div>
      );
    case ProcessingState.ERROR:
       return (
        <div className="flex flex-col items-center justify-center h-full bg-red-900/30 p-6 rounded-lg border border-red-700">
          <p className="text-red-300 text-center mb-4">Image generation failed.</p>
          <button
            onClick={handleGenerateClick}
            className="bg-accent hover:bg-accent-hover text-white font-bold py-2 px-4 rounded-full inline-flex items-center"
          >
            <RetryIcon className="w-5 h-5 mr-2" />
            Try Again
          </button>
        </div>
      );
    case ProcessingState.IDLE:
    default:
      return (
        <div className="flex flex-col items-center justify-center h-full bg-gray-800/50 p-6 rounded-lg border-2 border-dashed border-border-color">
          <CameraIcon className="w-16 h-16 text-gray-500 mb-4" />
          <p className="text-text-secondary text-center mb-6">Generate an AI visual for this scene.</p>
          <button
            onClick={handleGenerateClick}
            className="bg-accent hover:bg-accent-hover text-white font-bold py-3 px-6 rounded-full inline-flex items-center transition-transform duration-200 transform hover:scale-105"
          >
            <SparklesIcon className="w-5 h-5 mr-2" />
            Generate Image
          </button>
        </div>
      );
  }
};

const SceneCard: React.FC<SceneCardProps> = ({ scene, onGenerateImage }) => {
  return (
    <article className="bg-card-bg rounded-xl shadow-2xl overflow-hidden border border-border-color grid grid-cols-1 lg:grid-cols-2">
      <div className="p-6 md:p-8 flex flex-col">
        <div className="flex items-baseline mb-4">
          <span className="bg-accent text-white text-sm font-bold px-3 py-1 rounded-full">{scene.time}</span>
          <h2 className="text-xl font-semibold ml-4 text-white">Scene {scene.id}</h2>
        </div>
        <div className="space-y-4 flex-grow">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary mb-2">Visuals</h3>
            <p className="text-text-primary">{scene.visuals}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary mb-2">Script (V.O.)</h3>
            <p className="text-text-secondary italic">"{scene.script}"</p>
          </div>
        </div>
      </div>
      <div className="bg-black/20 min-h-[300px] lg:min-h-0 flex items-center justify-center">
        <ImagePanel scene={scene} onGenerateImage={onGenerateImage} />
      </div>
    </article>
  );
};

export default SceneCard;
