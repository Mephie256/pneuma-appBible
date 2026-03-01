'use client';

import { Play, Pause, Volume2, VolumeX, SkipForward, SkipBack, Loader2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface AudioPlayerProps {
  bookName: string;
  chapter: number;
  testament: string;
  isDark?: boolean;
}

interface AudioData {
  bookIntroAudio?: string;
  chapterIntroAudio?: string;
  chapterAudio?: string;
  chapterPrayerAudio?: string;
  bookPrayerAudio?: string;
}

export default function AudioPlayer({ bookName, chapter, testament, isDark = false }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioData, setAudioData] = useState<AudioData>({});
  const [currentTrack, setCurrentTrack] = useState<'chapter' | 'bookIntro' | 'chapterIntro' | 'chapterPrayer' | 'bookPrayer'>('chapter');

  // Fetch audio URLs from the API
  useEffect(() => {
    const fetchAudioUrls = async () => {
      try {
        // Fetch book introduction (includes book audio and book prayer audio)
        const bookIntroRes = await fetch(`/api/introduction?type=book_introduction&book=${encodeURIComponent(bookName)}`);
        const bookIntroData = await bookIntroRes.json();

        // Fetch chapter introduction (includes chapter intro audio, chapter audio, and chapter prayer audio)
        const chapterIntroRes = await fetch(`/api/introduction?type=chapter_introduction&book=${encodeURIComponent(bookName)}&chapter=${chapter}`);
        const chapterIntroData = await chapterIntroRes.json();

        setAudioData({
          bookIntroAudio: bookIntroData.audio_url,
          chapterIntroAudio: chapterIntroData.audio_url,
          chapterAudio: chapterIntroData.chapter_audio_url,
          chapterPrayerAudio: chapterIntroData.closing_prayer_audio_url,
          bookPrayerAudio: bookIntroData.closing_prayer_audio_url,
        });
      } catch (err) {
        console.error('Failed to fetch audio URLs:', err);
      }
    };

    fetchAudioUrls();
  }, [bookName, chapter]);

  const getCurrentAudioUrl = (): string | null => {
    switch (currentTrack) {
      case 'bookIntro':
        return audioData.bookIntroAudio || null;
      case 'chapterIntro':
        return audioData.chapterIntroAudio || null;
      case 'chapter':
        return audioData.chapterAudio || null;
      case 'chapterPrayer':
        return audioData.chapterPrayerAudio || null;
      case 'bookPrayer':
        return audioData.bookPrayerAudio || null;
      default:
        return null;
    }
  };

  const currentAudioUrl = getCurrentAudioUrl();

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);
    const handleLoadStart = () => {
      setIsLoading(true);
      setError(null);
    };
    const handleCanPlay = () => setIsLoading(false);
    const handleError = () => {
      setIsLoading(false);
      setError('Audio file not available');
      setIsPlaying(false);
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('loadstart', handleLoadStart);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('error', handleError);
    };
  }, [currentAudioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume / 100;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    // Reset when chapter or track changes
    setIsPlaying(false);
    setCurrentTime(0);
    setError(null);
  }, [bookName, chapter, currentTrack]);

  const togglePlay = () => {
    if (!audioRef.current || !currentAudioUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {
        setError('Failed to play audio');
      });
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = Number(e.target.value);
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const skipForward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.min(
        audioRef.current.currentTime + 10,
        duration
      );
    }
  };

  const skipBackward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(
        audioRef.current.currentTime - 10,
        0
      );
    }
  };

  const formatTime = (time: number): string => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getTrackLabel = (): string => {
    switch (currentTrack) {
      case 'bookIntro':
        return 'Book Introduction';
      case 'chapterIntro':
        return `Chapter ${chapter} Introduction`;
      case 'chapter':
        return `Chapter ${chapter}`;
      case 'chapterPrayer':
        return `Chapter ${chapter} Prayer`;
      case 'bookPrayer':
        return 'Book Closing Prayer';
      default:
        return `Chapter ${chapter}`;
    }
  };

  const accentColor = testament === 'OT' ? '#f59e0b' : '#818cf8';

  // Check if any audio is available
  const hasAnyAudio = Object.values(audioData).some(url => !!url);

  if (!hasAnyAudio) {
    return null; // Don't show player if no audio is available
  }

  return (
    <>
      <div
        className="audio-player-container"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 50,
        }}
      >
        {currentAudioUrl && <audio ref={audioRef} src={currentAudioUrl} preload="metadata" />}

        <div className="audio-player-content">
          {error && (
            <div className="audio-error">
              {error}
            </div>
          )}

          {/* Track Selection Buttons */}
          <div className="track-selection">
            {audioData.bookIntroAudio && (
              <button
                onClick={() => setCurrentTrack('bookIntro')}
                className={`track-button ${currentTrack === 'bookIntro' ? 'active' : ''}`}
              >
                Book Intro
              </button>
            )}
            {audioData.chapterIntroAudio && (
              <button
                onClick={() => setCurrentTrack('chapterIntro')}
                className={`track-button ${currentTrack === 'chapterIntro' ? 'active' : ''}`}
              >
                Ch. {chapter} Intro
              </button>
            )}
            {audioData.chapterAudio && (
              <button
                onClick={() => setCurrentTrack('chapter')}
                className={`track-button ${currentTrack === 'chapter' ? 'active' : ''}`}
              >
                Chapter {chapter}
              </button>
            )}
            {audioData.chapterPrayerAudio && (
              <button
                onClick={() => setCurrentTrack('chapterPrayer')}
                className={`track-button ${currentTrack === 'chapterPrayer' ? 'active' : ''}`}
              >
                Ch. Prayer
              </button>
            )}
            {audioData.bookPrayerAudio && (
              <button
                onClick={() => setCurrentTrack('bookPrayer')}
                className={`track-button ${currentTrack === 'bookPrayer' ? 'active' : ''}`}
              >
                Book Prayer
              </button>
            )}
          </div>

          {/* Main Player Controls */}
          <div className="player-controls">
            {/* Play/Pause Button */}
            <button
              onClick={togglePlay}
              disabled={isLoading || !currentAudioUrl}
              className="play-button"
              title={!currentAudioUrl ? 'No audio for this section' : isPlaying ? 'Pause' : 'Play'}
            >
              {isLoading ? (
                <Loader2 size={22} className="spin" />
              ) : isPlaying ? (
                <Pause size={22} fill="white" />
              ) : (
                <Play size={22} fill="white" style={{ marginLeft: 2 }} />
              )}
            </button>

            {/* Skip Controls */}
            <div className="skip-controls">
              <button
                onClick={skipBackward}
                disabled={isLoading || !currentAudioUrl}
                className="skip-button"
                title="Skip back 10s"
              >
                <SkipBack size={18} />
              </button>
              <button
                onClick={skipForward}
                disabled={isLoading || !currentAudioUrl}
                className="skip-button"
                title="Skip forward 10s"
              >
                <SkipForward size={18} />
              </button>
            </div>

            {/* Progress Bar & Info */}
            <div className="progress-section">
              <div className="progress-bar-container">
                <span className="time-label">{formatTime(currentTime)}</span>
                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleSeek}
                  disabled={!duration || !currentAudioUrl}
                  className="progress-slider"
                  style={{
                    background: `linear-gradient(to right, #60a5fa ${(currentTime / (duration || 100)) * 100}%, rgba(96, 165, 250, 0.2) ${(currentTime / (duration || 100)) * 100}%)`,
                  }}
                />
                <span className="time-label">{formatTime(duration)}</span>
              </div>
              <div className="track-info">
                {bookName} • {getTrackLabel()}
              </div>
            </div>

            {/* Volume Controls */}
            <div className="volume-controls">
              <button
                onClick={toggleMute}
                className="volume-button"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(Number(e.target.value));
                  setIsMuted(false);
                }}
                className="volume-slider"
                style={{
                  background: `linear-gradient(to right, #60a5fa ${volume}%, rgba(96, 165, 250, 0.2) ${volume}%)`,
                }}
                title="Volume"
              />
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .audio-player-container {
          background: linear-gradient(135deg, rgba(96, 165, 250, 0.12) 0%, rgba(147, 197, 253, 0.08) 100%);
          backdrop-filter: blur(24px) saturate(180%);
          -webkit-backdrop-filter: blur(24px) saturate(180%);
          border-top: 1px solid rgba(96, 165, 250, 0.25);
          box-shadow: 0 -8px 32px rgba(59, 130, 246, 0.15);
        }

        .audio-player-content {
          max-width: 1400px;
          margin: 0 auto;
          padding: 16px 20px 20px;
        }

        @media (max-width: 768px) {
          .audio-player-content {
            padding: 12px 16px 16px;
          }
        }

        .audio-error {
          padding: 8px 14px;
          margin-bottom: 12px;
          border-radius: 10px;
          background: rgba(239, 68, 68, 0.12);
          border: 1px solid rgba(239, 68, 68, 0.3);
          font-size: 13px;
          color: #ef4444;
          text-align: center;
          font-weight: 500;
        }

        .track-selection {
          display: flex;
          gap: 6px;
          margin-bottom: 16px;
          flex-wrap: wrap;
          justify-content: center;
        }

        @media (max-width: 640px) {
          .track-selection {
            gap: 4px;
            margin-bottom: 12px;
          }
        }

        .track-button {
          padding: 6px 16px;
          border-radius: 20px;
          background: rgba(96, 165, 250, 0.08);
          color: #3b82f6;
          border: 1.5px solid rgba(96, 165, 250, 0.25);
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          white-space: nowrap;
        }

        .track-button:hover {
          transform: translateY(-2px);
          background: rgba(96, 165, 250, 0.15);
          border-color: rgba(96, 165, 250, 0.4);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
        }

        .track-button.active {
          background: rgba(59, 130, 246, 0.85);
          color: white;
          border-color: rgba(96, 165, 250, 0.5);
          box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
        }

        @media (max-width: 640px) {
          .track-button {
            padding: 5px 12px;
            font-size: 11px;
          }
        }

        .player-controls {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        @media (max-width: 768px) {
          .player-controls {
            flex-wrap: wrap;
            gap: 12px;
          }
        }

        .play-button {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.7) 0%, rgba(96, 165, 250, 0.6) 100%);
          color: white;
          border: 2px solid rgba(255, 255, 255, 0.3);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 16px rgba(59, 130, 246, 0.4);
        }

        .play-button:hover:not(:disabled) {
          transform: scale(1.08);
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.85) 0%, rgba(96, 165, 250, 0.75) 100%);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.5);
        }

        .play-button:active:not(:disabled) {
          transform: scale(0.98);
        }

        .play-button:disabled {
          cursor: not-allowed;
          opacity: 0.4;
          background: rgba(156, 163, 175, 0.3);
        }

        @media (max-width: 640px) {
          .play-button {
            width: 48px;
            height: 48px;
          }
        }

        .skip-controls {
          display: flex;
          gap: 10px;
          flex-shrink: 0;
        }

        @media (max-width: 640px) {
          .skip-controls {
            gap: 6px;
          }
        }

        .skip-button {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: rgba(96, 165, 250, 0.12);
          color: #3b82f6;
          border: 1px solid rgba(96, 165, 250, 0.25);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .skip-button:hover:not(:disabled) {
          background: rgba(96, 165, 250, 0.2);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
        }

        .skip-button:disabled {
          cursor: not-allowed;
          opacity: 0.4;
        }

        @media (max-width: 640px) {
          .skip-button {
            width: 36px;
            height: 36px;
          }
        }

        .progress-section {
          flex: 1;
          min-width: 0;
        }

        @media (max-width: 768px) {
          .progress-section {
            order: 3;
            width: 100%;
          }
        }

        .progress-bar-container {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }

        .time-label {
          font-size: 12px;
          color: #60a5fa;
          font-weight: 600;
          min-width: 42px;
          font-variant-numeric: tabular-nums;
        }

        @media (max-width: 640px) {
          .time-label {
            font-size: 11px;
            min-width: 38px;
          }
        }

        .progress-slider {
          flex: 1;
          height: 6px;
          border-radius: 3px;
          appearance: none;
          cursor: pointer;
          transition: all 0.2s;
        }

        .progress-slider:hover {
          height: 8px;
        }

        .progress-slider:disabled {
          cursor: not-allowed;
          opacity: 0.4;
        }

        .progress-slider::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3b82f6, #60a5fa);
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(59, 130, 246, 0.4);
          border: 2px solid white;
          transition: all 0.2s;
        }

        .progress-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.6);
        }

        .progress-slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3b82f6, #60a5fa);
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 8px rgba(59, 130, 246, 0.4);
          transition: all 0.2s;
        }

        .progress-slider::-moz-range-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.6);
        }

        .track-info {
          font-size: 13px;
          font-weight: 600;
          color: #3b82f6;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        @media (max-width: 640px) {
          .track-info {
            font-size: 12px;
          }
        }

        .volume-controls {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        @media (max-width: 768px) {
          .volume-controls {
            display: none;
          }
        }

        .volume-button {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: rgba(96, 165, 250, 0.12);
          color: #3b82f6;
          border: 1px solid rgba(96, 165, 250, 0.25);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .volume-button:hover {
          background: rgba(96, 165, 250, 0.2);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
        }

        .volume-slider {
          width: 90px;
          height: 6px;
          border-radius: 3px;
          appearance: none;
          cursor: pointer;
          transition: all 0.2s;
        }

        .volume-slider:hover {
          height: 8px;
        }

        .volume-slider::-webkit-slider-thumb {
          appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3b82f6, #60a5fa);
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(59, 130, 246, 0.4);
          border: 2px solid white;
          transition: all 0.2s;
        }

        .volume-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }

        .volume-slider::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3b82f6, #60a5fa);
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 6px rgba(59, 130, 246, 0.4);
          transition: all 0.2s;
        }

        .volume-slider::-moz-range-thumb:hover {
          transform: scale(1.2);
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </>
  );
}
