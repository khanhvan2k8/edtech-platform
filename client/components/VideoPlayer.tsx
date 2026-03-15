"use client";
import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Maximize, Settings, SkipForward, SkipBack } from 'lucide-react';

interface VideoPlayerProps {
    src: string;
    onProgress?: (progress: { watchedTime: number, duration: number, percentage: number }) => void;
    onEnded?: () => void;
    initialTime?: number;
}

export default function VideoPlayer({ src, onProgress, onEnded, initialTime = 0 }: VideoPlayerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [showControls, setShowControls] = useState(true);
    const [currentTime, setCurrentTime] = useState(0);
    const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (videoRef.current && initialTime > 0) {
            videoRef.current.currentTime = initialTime;
        }
    }, [src, initialTime]);

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            const current = videoRef.current.currentTime;
            const total = videoRef.current.duration;
            const percentage = (current / total) * 100;
            setProgress(percentage);
            setCurrentTime(current);

            if (onProgress) {
                onProgress({
                    watchedTime: current,
                    duration: total,
                    percentage
                });
            }
        }
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setDuration(videoRef.current.duration);
        }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const time = (parseFloat(e.target.value) / 100) * duration;
        if (videoRef.current) {
            videoRef.current.currentTime = time;
            setProgress(parseFloat(e.target.value));
        }
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseFloat(e.target.value);
        setVolume(value);
        if (videoRef.current) {
            videoRef.current.volume = value;
            setIsMuted(value === 0);
        }
    };

    const toggleMute = () => {
        if (videoRef.current) {
            const nextMute = !isMuted;
            setIsMuted(nextMute);
            videoRef.current.muted = nextMute;
        }
    };

    const handlePlaybackRateChange = (rate: number) => {
        setPlaybackRate(rate);
        if (videoRef.current) {
            videoRef.current.playbackRate = rate;
        }
    };

    const toggleFullScreen = () => {
        if (videoRef.current) {
            if (videoRef.current.requestFullscreen) {
                videoRef.current.requestFullscreen();
            }
        }
    };

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    const handleMouseMove = () => {
        setShowControls(true);
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
        controlsTimeoutRef.current = setTimeout(() => {
            if (isPlaying) setShowControls(false);
        }, 3000);
    };

    return (
        <div
            className="relative group bg-black rounded-2xl overflow-hidden shadow-2xl aspect-video"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => isPlaying && setShowControls(false)}
        >
            <video
                ref={videoRef}
                src={src}
                className="w-full h-full cursor-pointer"
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={onEnded}
                onClick={togglePlay}
                playsInline
            />

            {/* Overlay Controls */}
            <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}>

                {/* Center Play/Pause Button */}
                <div className="absolute inset-0 flex items-center justify-center">
                    {!isPlaying && (
                        <button
                            onClick={togglePlay}
                            className="p-6 bg-blue-600/90 text-white rounded-full hover:scale-110 transition-transform shadow-3xl"
                        >
                            <Play size={40} fill="currentColor" />
                        </button>
                    )}
                </div>

                {/* Bottom Controls */}
                <div className="absolute bottom-0 left-0 right-0 p-6 space-y-4">
                    {/* Progress Bar */}
                    <div className="relative w-full h-1.5 group/progress mb-2">
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={progress}
                            onChange={handleSeek}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        <div className="absolute inset-0 bg-white/20 rounded-full"></div>
                        <div
                            className="absolute inset-y-0 left-0 bg-blue-500 rounded-full transition-all duration-100"
                            style={{ width: `${progress}%` }}
                        >
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg scale-0 group-hover/progress:scale-100 transition-transform"></div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between text-white">
                        <div className="flex items-center space-x-6">
                            <button onClick={togglePlay} className="hover:text-blue-400 transition-colors">
                                {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
                            </button>

                            <div className="flex items-center space-x-2 group/volume">
                                <button onClick={toggleMute} className="hover:text-blue-400 transition-colors">
                                    {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
                                </button>
                                <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.1"
                                    value={isMuted ? 0 : volume}
                                    onChange={handleVolumeChange}
                                    className="w-0 group-hover/volume:w-20 transition-all duration-300 h-1 accent-blue-500 cursor-pointer"
                                />
                            </div>

                            <div className="text-sm font-medium tabular-nums">
                                {formatTime(currentTime)} / {formatTime(duration)}
                            </div>
                        </div>

                        <div className="flex items-center space-x-6">
                            <div className="relative group/speed">
                                <button className="text-sm font-bold px-2 py-1 bg-white/10 rounded hover:bg-white/20 transition-colors">
                                    {playbackRate}x
                                </button>
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 p-2 bg-gray-900 border border-gray-800 rounded-lg shadow-xl opacity-0 scale-95 group-hover/speed:opacity-100 group-hover/speed:scale-100 transition-all pointer-events-none group-hover/speed:pointer-events-auto flex flex-col space-y-1">
                                    {[0.5, 1, 1.25, 1.5, 2].map(rate => (
                                        <button
                                            key={rate}
                                            onClick={() => handlePlaybackRateChange(rate)}
                                            className={`px-4 py-1.5 text-xs rounded hover:bg-blue-600 transition-colors ${playbackRate === rate ? 'text-blue-400' : 'text-gray-300'}`}
                                        >
                                            {rate}x
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <button onClick={toggleFullScreen} className="hover:text-blue-400 transition-colors">
                                <Maximize size={22} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
