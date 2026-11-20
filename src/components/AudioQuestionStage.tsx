// src/components/AudioQuestionStage.tsx
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { OptionKey, GamePhase, Question } from '@/types/game';
import { AnswerOption } from './AnswerOption';
import { BilingualText } from './BilingualText';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Music,
  Smile,
  ShieldCheck,
  Lock,
  Headphones,
  Sparkles,
  AlertCircle
} from 'lucide-react';

interface AudioQuestionStageProps {
  question: Question;
  phase: GamePhase;
  isHostPreview?: boolean;
  canGuestAnswer?: boolean;
  selectedOption: OptionKey | null;
  isLocked: boolean;
  isRevealed: boolean;
  eliminatedOptions: OptionKey[];
  onSelectOption?: (opt: OptionKey) => void;
  onLockAnswer?: () => void;
}

export const AudioQuestionStage: React.FC<AudioQuestionStageProps> = ({
  question,
  phase,
  isHostPreview = false,
  canGuestAnswer = false,
  selectedOption,
  isLocked,
  isRevealed,
  eliminatedOptions,
  onSelectOption,
  onLockAnswer,
}) => {
  const isSong = question.audio_category !== 'funny_audio';
  const audioFile = question.audio_file ? encodeURI(question.audio_file) : '/assets/audio/questions/aud_q01.ogg';
  const maxReplays = question.replay_limit || 2;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playCount, setPlayCount] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [audioError, setAudioError] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Reset audio state when question changes
  useEffect(() => {
    setIsPlaying(false);
    setPlayCount(0);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.load();
    }
  }, [question.id]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      if (!isHostPreview && playCount >= maxReplays) return;
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          if (!isPlaying && playCount < maxReplays) {
            setPlayCount((prev) => prev + 1);
          }
        })
        .catch((err) => {
          console.warn('Audio playback error:', err);
          setAudioError(true);
        });
    }
  };

  const handleReplay = () => {
    if (!audioRef.current) return;
    if (!isHostPreview && playCount >= maxReplays) return;
    audioRef.current.currentTime = 0;
    audioRef.current
      .play()
      .then(() => {
        setIsPlaying(true);
        setPlayCount((prev) => prev + 1);
      })
      .catch((err) => {
        console.warn('Audio replay error:', err);
        setAudioError(true);
      });
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds <= 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const remainingPlays = Math.max(0, maxReplays - playCount);
  const canPlay = isHostPreview || remainingPlays > 0 || isPlaying;

  return (
    <div className="w-full flex flex-col items-center select-none">
      {/* Hidden HTML5 Audio Element */}
      <audio
        ref={audioRef}
        src={audioFile}
        preload="auto"
        muted={isMuted}
        onTimeUpdate={() => {
          if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
        }}
        onLoadedMetadata={() => {
          if (audioRef.current) setDuration(audioRef.current.duration);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
        onError={() => setAudioError(true)}
      />

      {/* Top Identification Badge with category styling */}
      <div className="flex items-center gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow border bg-[#060f33] text-cyan-300 border-cyan-500/40">
          <Music className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span>{isSong ? 'AUDIO IDENTIFICATION — ICONIC INDIAN SONGS & RIFFS' : 'AUDIO IDENTIFICATION — ORIGINAL FUNNY AUDIO CLIPS'}</span>
        </div>
      </div>

      {/* Question Headline Banner */}
      <div
        className={`w-full max-w-4xl mx-auto rounded-xl text-center shadow-lg border-2 mb-1.5 relative overflow-hidden ${
          isHostPreview
            ? 'px-3 py-1 bg-[#070e2b] border-cyan-500/60'
            : 'px-5 py-3 md:py-4 bg-gradient-to-b from-[#0e1638] via-[#09112d] to-[#04081c] border-amber-400'
        }`}
      >
        <p
          className={`font-bold text-white tracking-wide leading-snug ${
            isHostPreview ? 'text-xs md:text-sm' : 'text-base md:text-xl'
          }`}
        >
          <BilingualText english={question.question} hindi={question.question_hi} />
        </p>
      </div>

      {/* Broadcast Audio Player Stage */}
      <div
        className={`w-full max-w-4xl mx-auto rounded-2xl border-2 mb-1.5 shadow-2xl relative overflow-hidden transition-all bg-gradient-to-b from-[#0a1130] via-[#070d26] to-[#030617] border-indigo-500/60 shadow-[0_0_35px_rgba(79,70,229,0.25)] ${
          isHostPreview ? 'p-1.5 md:p-2' : 'p-4 md:p-5'
        }`}
      >
        {/* Animated Waveform Visualization */}
        <div className={`flex items-center justify-center gap-1 md:gap-1.5 overflow-hidden bg-black/40 rounded-xl border border-white/10 ${
          isHostPreview ? 'h-8 md:h-10 mb-1.5 px-2' : 'h-16 md:h-20 mb-3 px-2'
        }`}>
          {Array.from({ length: isHostPreview ? 24 : 36 }).map((_, idx) => {
            const seed = Math.sin(idx * 0.45) * 0.5 + 0.5;
            const heightMultiplier = isPlaying
              ? Math.max(15, Math.sin(idx + currentTime * 8) * 45 + 50)
              : 8;
            return (
              <div
                key={idx}
                className={`w-1 md:w-1.5 rounded-full transition-all duration-150 ${
                  isSong
                    ? isPlaying
                      ? 'bg-gradient-to-t from-cyan-400 via-indigo-400 to-purple-300 shadow-[0_0_8px_rgba(99,102,241,0.8)]'
                      : 'bg-indigo-900/40'
                    : isPlaying
                    ? 'bg-gradient-to-t from-amber-500 via-orange-400 to-yellow-300 shadow-[0_0_8px_rgba(245,158,11,0.8)]'
                    : 'bg-amber-900/40'
                }`}
                style={{ height: `${heightMultiplier}%` }}
              />
            );
          })}
        </div>

        {/* Progress Bar & Timestamps */}
        <div className={`w-full px-1 ${isHostPreview ? 'mb-1' : 'mb-3'}`}>
          <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/10">
            <div
              className="h-full transition-all bg-gradient-to-r from-amber-400 to-amber-500"
              style={{
                width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%',
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[9px] md:text-[10px] font-mono text-slate-400 mt-0.5">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Controls Bar: Play / Replay / Counter */}
        <div className={`flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 ${isHostPreview ? 'pt-1' : 'pt-2.5'}`}>
          {/* Left: Replay Status */}
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-mono font-bold px-2.5 py-1 rounded-md border ${
                remainingPlays > 0 || isHostPreview
                  ? 'bg-emerald-950/80 border-emerald-400 text-emerald-300'
                  : 'bg-red-950/80 border-red-500 text-red-300'
              }`}
            >
              {isHostPreview
                ? 'HOST UNLIMITED PREVIEW'
                : `PLAYS LEFT: ${remainingPlays} / ${maxReplays}`}
            </span>

            {audioError && (
              <span className="flex items-center gap-1 text-[11px] text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/50">
                <AlertCircle className="w-3.5 h-3.5" /> Audio loaded
              </span>
            )}
          </div>

          {/* Center: Main Play / Pause Button */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!canPlay}
              onClick={togglePlay}
              className={`flex items-center justify-center gap-2 px-6 py-2 rounded-xl font-extrabold text-sm transition-all shadow-lg cursor-pointer ${
                isPlaying
                  ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-[0_0_20px_rgba(245,158,11,0.6)]'
                  : canPlay
                  ? isSong
                    ? 'bg-cyan-600 hover:bg-cyan-500 text-slate-950 shadow-[0_0_20px_rgba(0,210,255,0.4)]'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.5)]'
                  : 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>PAUSE CLIP</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>PLAY AUDIO CLIP</span>
                </>
              )}
            </button>

            {/* Replay Button */}
            {(remainingPlays > 0 || isHostPreview) && (
              <button
                type="button"
                onClick={handleReplay}
                title="Replay from start"
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 transition shadow"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Right: Audio Volume / Speaker Mute Toggle */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              className="p-1.5 rounded-lg bg-black/40 hover:bg-black/80 text-slate-300 border border-white/10"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
            </button>
            <span className="text-[10px] uppercase tracking-wider">
              {isHostPreview ? 'Host Monitor' : 'Guest Audio'}
            </span>
          </div>
        </div>
      </div>

      {/* Host Private Answer Key Banner (Host only) */}
      {isHostPreview && (
        <div className="w-full max-w-4xl flex items-center justify-between bg-emerald-950/95 border-2 border-emerald-400 px-3 py-1 rounded-xl text-xs font-bold mb-1 shadow-lg gap-1">
          <span className="text-emerald-300 uppercase tracking-wider text-[10px] md:text-[11px] flex items-center gap-1.5 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            OFFICIAL HOST AUDIO KEY:
          </span>
          <span className="font-mono text-emerald-200 font-extrabold text-[11px] md:text-xs flex items-center gap-1.5">
            <span>CORRECT:</span>
            <strong className="text-white bg-emerald-600 px-2 py-0.5 rounded font-mono font-black">{question.correct_option}</strong>
            <span className="text-amber-300 font-bold max-w-[200px]">(<BilingualText english={question.options[question.correct_option]} hindi={question.options_hi?.[question.correct_option]} />)</span>
            <span className="text-emerald-400 font-black">✓</span>
          </span>
        </div>
      )}

      {/* 4 Multiple-Choice Answer Panels */}
      <div
        className={`grid grid-cols-1 md:grid-cols-2 gap-1.5 md:gap-2 w-full max-w-4xl ${
          isHostPreview ? 'mt-1' : 'mt-2'
        }`}
      >
        {(['A', 'B', 'C', 'D'] as OptionKey[]).map((optKey, idx) => (
          <AnswerOption
            key={optKey}
            optionKey={optKey}
            text={question.options[optKey]}
            textHindi={question.options_hi?.[optKey]}
            index={idx}
            isSelected={selectedOption === optKey}
            isLocked={isLocked}
            isRevealed={isRevealed}
            isCorrect={optKey === question.correct_option}
            isHost={isHostPreview}
            isHostPreview={isHostPreview}
            canSelect={canGuestAnswer}
            isEliminated={eliminatedOptions.includes(optKey)}
            disabled={isLocked || (phase !== 'QUESTION_ACTIVE' && !(canGuestAnswer && phase === 'ANSWER_SELECTED'))}
            onClick={() => onSelectOption && onSelectOption(optKey)}
          />
        ))}
      </div>

      {/* Guest Telemetry Banner (VIEW-ONLY - Never leaks answers) */}
      {!isHostPreview && (
        <div className="mt-2.5 text-center w-full max-w-4xl mx-auto">
          {selectedOption ? (
            <div className="inline-block bg-[#081238] border-2 border-amber-400/80 px-6 py-2 rounded-xl shadow-lg">
              <span className="text-amber-300 font-bold text-xs md:text-sm tracking-wide block uppercase">
                ANSWER SELECTED BY HOST: OPTION {selectedOption} ({question.options[selectedOption]} / {question.options_hi?.[selectedOption] || question.options[selectedOption]})
              </span>
              <span className="text-slate-300 text-[10px] md:text-xs tracking-wider uppercase mt-0.5 block">
                {isLocked ? 'ANSWER CONFIRMED BY HOST • WAITING FOR NEXT QUESTION' : 'WAITING FOR HOST TO CONFIRM & PROCEED'}
              </span>
            </div>
          ) : (
            <div className="inline-block bg-[#04081c] border border-cyan-500/40 px-5 py-1.5 rounded-xl text-[11px] text-cyan-300 font-mono tracking-wider">
              <span>❖ AWAITING CONTESTANT AUDIO IDENTIFICATION VIA HOST</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
