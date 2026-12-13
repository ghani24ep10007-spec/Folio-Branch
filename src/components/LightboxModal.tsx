import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import type { SceneNode } from '../lib/storyEngine';

interface LightboxModalProps {
  scene: SceneNode | null;
  onClose: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({ scene, onClose }) => {
  useEffect(() => {
    if (!scene) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scene, onClose]);

  if (!scene) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Illustration inspection: ${scene.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-8 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#111315] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
          <div className="min-w-0">
            <h2 className="truncate font-serif text-lg font-semibold">{scene.title}</h2>
            <p className="truncate text-xs text-white/70">
              {scene.location} · <span className="font-mono tabular-nums">{scene.imageSize || '1K'}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close illustration lightbox"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 text-white/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-hidden bg-black">
          <img
            src={scene.imageUrl}
            alt={`${scene.title} full resolution illustration`}
            referrerPolicy="no-referrer"
            className="mx-auto max-h-[75vh] w-auto object-contain"
          />
        </div>

        <div className="border-t border-white/10 px-5 py-3 text-xs text-white/75">
          {scene.imagePrompt}
        </div>
      </div>
    </div>
  );
};
