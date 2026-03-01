'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, SkipBack, SkipForward } from 'lucide-react';

interface AudioPlayerProps {
  bookId?: number;
  chapterId?: number;
}

interface AudioTrack {
  id: string;
  title: string;
  url: string;
}

export default function AudioPlayer({ bookId, chapterId }: AudioPlayerProps) {
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const fetchAudio = async () => {
      try {
        const params = new URLSearchParams();
        if (bookId) params.append('bookId', bookId.toString());
        if (chapterId) params.append('chapterId', chapterId.toString());

        const response = await fetch(`/api/bible-content?${params}`);
        const data = await response.json();

        const audioTracks: AudioTrack[] = [];

        if (data.bookIntroAudio) {
          audioTracks.push({
            id: 'book-intro',
            title: 'Book Introduction',
            url: data.bookIntroAudio,
          });
        }

        if (data.chapterIntroAudio) {
          audioTracks.push({
            id: 'chapter-intro',
            title: 'Chapter Introduction',
            url: data.chapterIntroAudio,
          });
        }

        if (data.chapterAudio) {
          audioTracks.push({
            id: 'chapter',
            title: 'Chapter Audio',
            url: data.chapterAudio,
          });
        }

        if (data.chapterPrayerAudio) {
          audioTracks.push({
            id: 'chapter-prayer',
            title: 'Chapter Prayer',
            url: data.chapterPrayerAudio,
          });
        }

        if (data.bookPrayerAudio) {
          audioTracks.push({
            id: 'book-prayer',
            title: 'Book Prayer',
            url: data.bookPrayerAudio,
          });
        }

        setTracks(audioTracks);
      } catch (error) {
        console.error('Error fetching audio:', error);
      }
    };

    fetchAudio();
  }, [bookId, chapterId]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      if (currentTrackIndex < tracks.length - 1) {
        setCurrentTrackIndex(currentTrackIndex + 1);
        setTimeout(() => {
          if (audioRef.current) {
            audioRef.current.play();
            setIsPlaying(true);
          }
        }, 100);
      }
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentTrackIndex, tracks.length]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
    setIsMuted(vol === 0);
  };

  const toggleMute = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.volume = volume;
        setIsMuted(false);
      } else {
        audioRef.current.volume = 0;
        setIsMuted(true);
      }
    }
  };

  const skipTrack = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && currentTrackIndex > 0) {
      setCurrentTrackIndex(currentTrackIndex - 1);
      setIsPlaying(false);
      setCurrentTime(0);
    } else if (direction === 'next' && currentTrackIndex < tracks.length - 1) {
      setCurrentTrackIndex(currentTrackIndex + 1);
      setIsPlaying(false);
      setCurrentTime(0);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.padStart(2, '0')}`;
  };

  if (tracks.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-4">
      <div className="max-w-4xl mx-auto">
        {/* Glassmorphism Audio Player */}
        <div className="relative bg-blue-400/20 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-300/10 via-cyan-300/10 to-sky-400/10 pointer-events-none" />
          
          <div className="relative p-4 sm:p-6">
            {/* Track Selection */}
            {tracks.length > 1 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {tracks.map((track, index) => (
                  <button
                    key={track.id}
                    onClick={() => {
                      setCurrentTrackIndex(index);
                      setIsPlaying(false);
                      setCurrentTime(0);
                    }}
                    className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${
                      currentTrackIndex === index
                        ? 'bg-blue-500/60 text-white shadow-lg shadow-blue-500/30 scale-105 border border-white/30'
                        : 'bg-white/20 text-blue-900 hover:bg-white/30 border border-white/20'
                    }`}
                  >
                    {track.title}
                  </button>
                ))}
              </div>
            )}

            {/* Current Track Title */}
            <div className="text-center mb-4">
              <h3 className="text-sm sm:text-base font-semibold text-blue-900/90 drop-shadow-sm">
                {tracks[currentTrackIndex]?.title}
              </h3>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <input
                type="range"
                min="0"
                max={duration || 0}
                value={currentTime}
                onChange={handleSeek}
                className="w-full h-2 bg-white/30 rounded-full appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, rgb(59 130 246 / 0.7) 0%, rgb(59 130 246 / 0.7) ${
                    (currentTime / duration) * 100
                  }%, rgb(255 255 255 / 0.3) ${(currentTime / duration) * 100}%, rgb(255 255 255 / 0.3) 100%)`,
                }}
              />
              <div className="flex justify-between text-xs text-blue-900/70 mt-1 drop-shadow-sm">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between gap-4">
              {/* Skip Previous */}
              <button
                onClick={() => skipTrack('prev')}
                disabled={currentTrackIndex === 0}
                className="p-2 rounded-full bg-white/20 text-blue-900 hover:bg-white/30 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed hover:scale-110 active:scale-95 border border-white/20"
              >
                <SkipBack className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Play/Pause */}
              <button
                onClick={togglePlay}
                className="p-4 rounded-full bg-gradient-to-br from-blue-500/60 to-cyan-500/60 text-white hover:from-blue-500/70 hover:to-cyan-500/70 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-110 active:scale-95 border border-white/30"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6 sm:w-7 sm:h-7" />
                ) : (
                  <Play className="w-6 h-6 sm:w-7 sm:h-7 ml-0.5" />
                )}
              </button>

              {/* Skip Next */}
              <button
                onClick={() => skipTrack('next')}
                disabled={currentTrackIndex === tracks.length - 1}
                className="p-2 rounded-full bg-white/20 text-blue-900 hover:bg-white/30 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed hover:scale-110 active:scale-95 border border-white/20"
              >
                <SkipForward className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Volume Control - Hidden on mobile */}
              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={toggleMute}
                  className="p-2 rounded-full bg-white/20 text-blue-900 hover:bg-white/30 transition-all duration-300 hover:scale-110 active:scale-95 border border-white/20"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-5 h-5" />
                  ) : (
                    <Volume2 className="w-5 h-5" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-20 h-2 bg-white/30 rounded-full appearance-none cursor-pointer slider"
                  style={{
                    background: `linear-gradient(to right, rgb(59 130 246 / 0.6) 0%, rgb(59 130 246 / 0.6) ${
                      (isMuted ? 0 : volume) * 100
                    }%, rgb(255 255 255 / 0.3) ${(isMuted ? 0 : volume) * 100}%, rgb(255 255 255 / 0.3) 100%)`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Audio Element */}
          <audio
            ref={audioRef}
            src={tracks[currentTrackIndex]?.url}
            onLoadedMetadata={() => {
              if (audioRef.current) {
                setDuration(audioRef.current.duration);
              }
            }}
          />
        </div>
      </div>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgb(59 130 246), rgb(34 211 238));
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(59, 130, 246, 0.4);
          border: 2px solid white;
          transition: all 0.3s ease;
        }

        .slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.6);
        }

        .slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgb(59 130 246), rgb(34 211 238));
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(59, 130, 246, 0.4);
          border: 2px solid white;
          transition: all 0.3s ease;
        }

        .slider::-moz-range-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.6);
        }
      `}</style>
    </div>
  );
}
