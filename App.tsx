import React, { useState, useCallback } from 'react';
import { SCENE_DATA } from './constants';
import type { Scene } from './types';
import { ProcessingState } from './types';
import SceneCard from './components/SceneCard';
import VideoPlayer from './components/VideoPlayer';
import { generateImage } from './services/geminiService';
import { generateSpeech } from './services/geminiService';
import { createAudioUrlFromBase64PCM } from './utils/audio';
import { SparklesIcon, FilmIcon, CheckCircleIcon } from './components/IconComponents';

const App: React.FC = () => {
  const [scenes, setScenes] = useState<Scene[]>(SCENE_DATA);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [isVideoGenerating, setIsVideoGenerating] = useState(false);
  const [isPlayerVisible, setIsPlayerVisible] = useState(false);


  const handleGenerateImage = useCallback(async (sceneId: number, prompt: string) => {
    setScenes(prevScenes =>
      prevScenes.map(scene =>
        scene.id === sceneId ? { ...scene, imageState: ProcessingState.LOADING } : scene
      )
    );
    setGlobalError(null);

    try {
      const imageUrl = await generateImage(prompt);
      setScenes(prevScenes =>
        prevScenes.map(scene =>
          scene.id === sceneId
            ? { ...scene, imageState: ProcessingState.GENERATED, imageUrl }
            : scene
        )
      );
    } catch (error) {
      console.error("Image generation failed:", error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      setGlobalError(`Failed to generate image for scene ${sceneId}. Please ensure your API key is configured correctly. Error: ${errorMessage}`);
      setScenes(prevScenes =>
        prevScenes.map(scene =>
          scene.id === sceneId ? { ...scene, imageState: ProcessingState.ERROR } : scene
        )
      );
    }
  }, []);

  const handleGenerateAllImages = useCallback(async () => {
    setIsGeneratingAll(true);
    setGlobalError(null);

    let currentScenes = scenes;

    for (const scene of scenes) {
      if (scene.imageState !== ProcessingState.GENERATED) {
        try {
          setScenes(prev => prev.map(s => s.id === scene.id ? { ...s, imageState: ProcessingState.LOADING } : s));
          const imageUrl = await generateImage(scene.visuals);
          const newScenes = currentScenes.map(s => s.id === scene.id ? { ...s, imageState: ProcessingState.GENERATED, imageUrl } : s);
          setScenes(newScenes);
          currentScenes = newScenes;
        } catch (error) {
          console.error(`Failed to generate image for scene ${scene.id}:`, error);
          const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
          setGlobalError(`Failed during 'Generate All' for scene ${scene.id}. Error: ${errorMessage}`);
          setScenes(prev => prev.map(s => s.id === scene.id ? { ...s, imageState: ProcessingState.ERROR } : s));
          setIsGeneratingAll(false);
          return;
        }
      }
    }
    setIsGeneratingAll(false);
  }, [scenes]);

  const handleCreateVideo = useCallback(async () => {
    setIsVideoGenerating(true);
    setGlobalError(null);
    let currentScenes = scenes;

    for (const scene of scenes) {
        if (scene.audioState !== ProcessingState.GENERATED) {
            try {
                setScenes(prev => prev.map(s => s.id === scene.id ? { ...s, audioState: ProcessingState.LOADING } : s));
                const audioBase64 = await generateSpeech(scene.script);
                const audioUrl = createAudioUrlFromBase64PCM(audioBase64);
                const newScenes = currentScenes.map(s => s.id === scene.id ? { ...s, audioState: ProcessingState.GENERATED, audioUrl } : s);
                setScenes(newScenes);
                currentScenes = newScenes;
            } catch (error) {
                console.error(`Failed to generate audio for scene ${scene.id}:`, error);
                const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
                setGlobalError(`Failed during audio generation for scene ${scene.id}. Error: ${errorMessage}`);
                setScenes(prev => prev.map(s => s.id === scene.id ? { ...s, audioState: ProcessingState.ERROR } : s));
                setIsVideoGenerating(false);
                return;
            }
        }
    }

    setIsVideoGenerating(false);
    setIsPlayerVisible(true);
  }, [scenes]);

  const allImagesGenerated = scenes.every(s => s.imageState === ProcessingState.GENERATED);

  return (
    <>
      <div className="min-h-screen bg-brand-bg text-text-primary font-sans">
        <main className="container mx-auto px-4 py-8 md:py-12">
          <header className="text-center mb-10 md:mb-16">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
              Java Virtual Threads Explained
            </h1>
            <p className="mt-4 text-lg md:text-xl text-text-secondary max-w-3xl mx-auto">
              An AI-powered storyboard for a 3:30 minute tech explainer video targeting Java Developers.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
              <button
                onClick={handleGenerateAllImages}
                disabled={isGeneratingAll || allImagesGenerated}
                className="w-full sm:w-auto bg-accent disabled:bg-gray-500 disabled:cursor-not-allowed hover:bg-accent-hover text-white font-bold py-3 px-6 rounded-full inline-flex items-center justify-center transition-all duration-200 transform hover:scale-105"
              >
                {isGeneratingAll ? <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div><span>Generating...</span></> :
                 allImagesGenerated ? <><CheckCircleIcon className="w-5 h-5 mr-2" /><span>All Images Ready</span></> :
                 <><SparklesIcon className="w-5 h-5 mr-2" /><span>Generate All Images</span></>
                }
              </button>
              <button
                onClick={handleCreateVideo}
                disabled={!allImagesGenerated || isVideoGenerating}
                className="w-full sm:w-auto bg-green-600 disabled:bg-gray-500 disabled:cursor-not-allowed hover:bg-green-700 text-white font-bold py-3 px-6 rounded-full inline-flex items-center justify-center transition-all duration-200 transform hover:scale-105"
              >
                {isVideoGenerating ? <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div><span>Preparing Audio...</span></> :
                 <><FilmIcon className="w-5 h-5 mr-2" /><span>Create Video Preview</span></>
                }
              </button>
            </div>
          </header>

          {globalError && (
            <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative mb-8" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{globalError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-8 md:gap-12">
            {scenes.map(scene => (
              <SceneCard
                key={scene.id}
                scene={scene}
                onGenerateImage={handleGenerateImage}
              />
            ))}
          </div>
        </main>
      </div>
      {isPlayerVisible && <VideoPlayer scenes={scenes} onClose={() => setIsPlayerVisible(false)} />}
    </>
  );
};

export default App;
