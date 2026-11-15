// src/components/HostSoundboard.tsx
'use client';

import React, { useState } from 'react';
import { audioManager, SoundCue } from '@/utils/audioManager';
import { Volume2, VolumeX, Play, Square, Music, Sliders, ChevronDown, ChevronUp } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip';

export const HostSoundboard: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMuted, setIsMuted] = useState(audioManager.getMuted());
  const [masterVol, setMasterVol] = useState(audioManager.getMasterVolume());
  const [activeCue, setActiveCue] = useState<SoundCue | null>(null);

  const soundCues: { cue: SoundCue; label: string; category: 'theme' | 'suspense' | 'action' | 'result' }[] = [
    { cue: 'intro', label: 'Theme Intro', category: 'theme' },
    { cue: 'contestant_entry', label: 'Guest Entry', category: 'theme' },
    { cue: 'fff_start', label: 'FFF Start', category: 'action' },
    { cue: 'fff_winner', label: 'FFF Winner', category: 'result' },
    { cue: 'question_reveal', label: 'Show Question', category: 'action' },
    { cue: 'suspense_loop', label: 'Suspense Drone', category: 'suspense' },
    { cue: 'clock_tick', label: 'Clock Ticking', category: 'suspense' },
    { cue: 'answer_select', label: 'Option Click', category: 'action' },
    { cue: 'answer_lock', label: 'Answer Lock', category: 'action' },
    { cue: 'answer_reveal', label: 'Tension Riser', category: 'suspense' },
    { cue: 'correct_answer', label: 'Correct Fanfare', category: 'result' },
    { cue: 'wrong_answer', label: 'Wrong Dissonance', category: 'result' },
    { cue: 'fifty_fifty', label: '50:50 Laser', category: 'action' },
    { cue: 'phone_dialing', label: 'Phone Dial', category: 'action' },
    { cue: 'phone_ring', label: 'Phone Ring', category: 'suspense' },
    { cue: 'prize_milestone', label: 'Prize Milestone', category: 'result' },
    { cue: 'final_winner', label: 'Grand Victory', category: 'result' },
  ];

  const handlePlay = (cue: SoundCue) => {
    setActiveCue(cue);
    audioManager.play(cue);
  };

  const handleStop = (cue: SoundCue) => {
    if (activeCue === cue) setActiveCue(null);
    audioManager.stop(cue);
  };

  const handleToggleMute = () => {
    const muted = audioManager.toggleMute();
    setIsMuted(muted);
  };

  const handleMasterVolChange = (val: number) => {
    setMasterVol(val);
    audioManager.setMasterVolume(val);
  };

  return (
    <TooltipProvider>
      <div className="bg-gradient-to-b from-[#081233] to-[#030617] border border-amber-500/40 rounded-xl p-2.5 shadow-xl text-white">
        {/* Top Header Controls with Collapsible Toggle */}
        <div className={`flex flex-wrap items-center justify-between gap-2 ${isExpanded ? 'pb-2 mb-2 border-b border-amber-500/30' : ''}`}>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-1.5 hover:text-amber-300 transition text-left cursor-pointer"
            >
              <Music className="w-3.5 h-3.5 text-amber-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Broadcast Soundboard ({soundCues.length} Cues)
              </h3>
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-amber-400 ml-1" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5 text-amber-400 ml-1" />
              )}
            </button>
            {!isExpanded && activeCue && (
              <span className="text-[10px] bg-emerald-950 border border-emerald-500/70 text-emerald-300 px-2 py-0.5 rounded font-mono flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Playing: {activeCue}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Master Slider */}
            <div className="flex items-center gap-1.5 w-24 sm:w-32">
              <span className="text-[9px] text-gray-400 font-bold uppercase">Vol</span>
              <Slider
                value={[masterVol * 100]}
                min={0}
                max={100}
                step={1}
                onValueChange={(val) => handleMasterVolChange(val[0] / 100)}
              />
              <span className="text-[9px] text-amber-300 font-mono w-6 text-right">
                {Math.round(masterVol * 100)}%
              </span>
            </div>

            {/* Mute Button */}
            <button
              type="button"
              onClick={handleToggleMute}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold border transition ${
                isMuted
                  ? 'bg-red-950 border-red-500 text-red-300'
                  : 'bg-blue-950 border-amber-400/60 text-amber-300 hover:bg-blue-900'
              }`}
            >
              {isMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
              <span>{isMuted ? 'MUTED' : 'LIVE'}</span>
            </button>

            {/* Stop All */}
            <button
              type="button"
              onClick={() => {
                setActiveCue(null);
                audioManager.stopAll();
              }}
              className="flex items-center gap-1 bg-red-950/80 hover:bg-red-800 border border-red-500/50 px-2 py-1 rounded-md text-[11px] font-bold text-red-200 transition"
            >
              <Square className="w-2.5 h-2.5" /> STOP ALL
            </button>

            {/* Quick Collapse / Expand Toggle Button */}
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#061230] hover:bg-[#091b48] border border-cyan-400/40 text-[10px] font-mono text-cyan-200 transition"
            >
              <span>{isExpanded ? 'Hide Cues' : 'Show Cues'}</span>
              {isExpanded ? <ChevronUp className="w-3 h-3 text-cyan-400" /> : <ChevronDown className="w-3 h-3 text-cyan-400" />}
            </button>
          </div>
        </div>

        {/* Expandable Sound Cue Grid */}
        {isExpanded && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-9 gap-1.5 text-xs animate-in fade-in duration-200">
            {soundCues.map(({ cue, label, category }) => {
              const isPlaying = activeCue === cue;

              let catColor = 'border-blue-500/30 text-blue-200';
              let activeBg = 'bg-blue-900';
              if (category === 'theme') {
                catColor = 'border-amber-400/40 text-amber-200';
                activeBg = 'bg-amber-900';
              } else if (category === 'suspense') {
                catColor = 'border-purple-400/40 text-purple-200';
                activeBg = 'bg-purple-900';
              } else if (category === 'result') {
                catColor = 'border-emerald-400/40 text-emerald-200';
                activeBg = 'bg-emerald-900';
              }

              return (
                <Tooltip key={cue}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => handlePlay(cue)}
                      className={`relative rounded-lg border p-1.5 text-left flex flex-col justify-between transition ${
                        isPlaying
                          ? `${activeBg} border-white shadow`
                          : `bg-[#04081c] ${catColor} hover:bg-[#081238]`
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="text-[9px] uppercase font-bold opacity-75">
                          {category}
                        </span>
                        {isPlaying ? (
                          <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        ) : (
                          <Play className="w-2.5 h-2.5 opacity-60" />
                        )}
                      </div>
                      <span className="font-bold text-[10px] md:text-[11px] truncate w-full text-white">
                        {label}
                      </span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Trigger audio cue: {label} ({category})</p>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
};
