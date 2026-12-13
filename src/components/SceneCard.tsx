import React, { useState } from 'react';
import { Expand, Image as ImageIcon, Loader2, Lock, Sparkles, Wand2 } from 'lucide-react';
import type {
  CharacterRelation,
  ImageSizeOption,
  InventoryItem,
  SceneNode,
} from '../lib/storyEngine';
import { isChoiceAvailable } from '../lib/storyEngine';

interface SceneCardProps {
  scene: SceneNode;
  sceneIndex: number;
  isActive: boolean;
  inventory: InventoryItem[];
  characters: CharacterRelation[];
  isGeneratingImage: boolean;
  imageError: string | null;
  onSelectChoice: (choiceId: string) => void;
  onJumpToScene: (sceneId: string) => void;
  onOpenLightbox: (scene: SceneNode) => void;
  onGenerateIllustration: (sceneId: string, prompt: string, size: ImageSizeOption) => void;
}

const IMAGE_SIZES: ImageSizeOption[] = ['1K', '2K', '4K'];

export const SceneCard: React.FC<SceneCardProps> = ({
  scene,
  sceneIndex,
  isActive,
  inventory,
  characters,
  isGeneratingImage,
  imageError,
  onSelectChoice,
  onJumpToScene,
  onOpenLightbox,
  onGenerateIllustration,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [showArtControls, setShowArtControls] = useState(false);
  const [selectedSize, setSelectedSize] = useState<ImageSizeOption>(scene.imageSize || '1K');
  const [customPrompt, setCustomPrompt] = useState(scene.imagePrompt);

  const paragraphs = scene.prose
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article
      aria-label={`Scene ${sceneIndex + 1}: ${scene.title}`}
      className={`border-b border-[#E5E2DC] pb-10 dark:border-[#26292E] ${
        isActive ? 'opacity-100' : 'opacity-85 hover:opacity-100 transition-opacity'
      }`}
    >
      {scene.branchLabel && (
        <p className="mb-3 text-xs font-medium text-[#1E40AF] dark:text-[#93C5FD]">
          Chosen path: {scene.branchLabel}
        </p>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A] dark:text-[#A1A1AA]">
          <span className="font-mono tabular-nums font-medium text-[#18181B] dark:text-[#E4E4E7]">
            Scene {String(sceneIndex + 1).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span>{scene.location}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{scene.imageSize || '1K'} artwork</span>
          {scene.isAiGenerated && (
            <>
              <span aria-hidden="true">·</span>
              <span>AI branched</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!isActive && (
            <button
              type="button"
              onClick={() => onJumpToScene(scene.id)}
              className="text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer whitespace-nowrap shrink-0 dark:text-[#93C5FD]"
            >
              Return to scene
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowArtControls((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E2DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F1EFEA] transition-colors cursor-pointer whitespace-nowrap shrink-0 dark:border-[#2E3238] dark:bg-[#1E2126] dark:text-[#F4F4F5] dark:hover:bg-[#26292E]"
          >
            <Wand2 className="h-3.5 w-3.5 text-[#1E40AF] dark:text-[#60A5FA]" aria-hidden="true" />
            <span>{showArtControls ? 'Hide Art Studio' : 'Illustrate Scene'}</span>
          </button>
        </div>
      </div>

      {/* Illustrated Scene Frame */}
      <div className="relative mb-6 overflow-hidden rounded-xl border border-[#E5E2DC] bg-[#F1EFEA] dark:border-[#26292E] dark:bg-[#1A1D21]">
        {!imgFailed && scene.imageUrl ? (
          <div className="relative aspect-[4/3] w-full overflow-hidden">
            <img
              src={scene.imageUrl}
              alt={`${scene.title} — ${scene.location}`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/65 via-black/25 to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-4">
              <p className="text-xs font-medium text-white/90 line-clamp-1">
                {scene.location}
              </p>
              <button
                type="button"
                onClick={() => onOpenLightbox(scene)}
                aria-label={`Inspect illustration for ${scene.title}`}
                className="inline-flex items-center gap-1.5 rounded-md bg-black/55 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs hover:bg-black/75 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inspect</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-[#EAE6DF] via-[#F1EFEA] to-[#E2DDD5] p-6 text-center dark:from-[#1B1E23] dark:via-[#16181B] dark:to-[#22262C]">
            <ImageIcon className="mb-2 h-8 w-8 text-[#71717A]" aria-hidden="true" />
            <p className="font-serif text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              {scene.title}
            </p>
            <p className="mt-1 max-w-md text-xs text-[#71717A] dark:text-[#A1A1AA]">
              Use Illustrate Scene above to render high-resolution scene art.
            </p>
          </div>
        )}

        {isGeneratingImage && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white backdrop-blur-xs">
            <Loader2 className="mb-2 h-6 w-6 animate-spin" aria-hidden="true" />
            <p className="text-sm font-medium">
              Painting {selectedSize} scene card illustration...
            </p>
          </div>
        )}
      </div>

      {/* Nano Banana 3 Illustration Controls (1K / 2K / 4K) */}
      {showArtControls && (
        <div className="mb-6 rounded-xl border border-[#E5E2DC] bg-white p-4 dark:border-[#26292E] dark:bg-[#1A1D21]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Scene Illustration Generator
              </h3>
              <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                Choose output resolution and refine the scene prompt.
              </p>
            </div>

            <div
              role="group"
              aria-label="Illustration resolution"
              className="flex items-center gap-1 rounded-lg bg-[#F1EFEA] p-1 dark:bg-[#111315]"
            >
              {IMAGE_SIZES.map((sizeOption) => {
                const active = selectedSize === sizeOption;
                return (
                  <button
                    key={sizeOption}
                    type="button"
                    onClick={() => setSelectedSize(sizeOption)}
                    className={`rounded-md px-3 py-1 text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#18181B] shadow-xs dark:bg-[#26292E] dark:text-[#F4F4F5]'
                        : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                    }`}
                  >
                    {sizeOption}
                  </button>
                );
              })}
            </div>
          </div>

          <label htmlFor={`art-prompt-${scene.id}`} className="sr-only">
            Illustration prompt for {scene.title}
          </label>
          <textarea
            id={`art-prompt-${scene.id}`}
            rows={3}
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="Describe lighting, characters, architecture, and mood..."
            className="w-full rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#111315] dark:text-[#F4F4F5] dark:focus:border-[#60A5FA]"
          />

          {imageError && isActive && (
            <p role="alert" className="mt-2 text-xs font-medium text-[#B91C1C] dark:text-[#F87171]">
              {imageError}
            </p>
          )}

          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={isGeneratingImage || !customPrompt.trim()}
              onClick={() => {
                setImgFailed(false);
                onGenerateIllustration(scene.id, customPrompt.trim(), selectedSize);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0 dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
            >
              {isGeneratingImage ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Render {selectedSize} Scene Card</span>
            </button>
          </div>
        </div>
      )}

      <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
        {scene.title}
      </h2>

      <div className="mt-4 space-y-4 text-[16px] leading-[1.72] text-[#27272A] dark:text-[#D4D4D8]">
        {paragraphs.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>

      {scene.stateSummary && scene.stateSummary.length > 0 && (
        <p className="mt-4 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
          Ledger update: {scene.stateSummary.join(' · ')}
        </p>
      )}

      {isActive && scene.choices.length > 0 && (
        <div className="mt-7 space-y-2.5">
          <h3 className="font-sans text-xs font-semibold tracking-wide text-[#52525B] dark:text-[#A1A1AA]">
            Branching Decisions
          </h3>
          <div className="space-y-2">
            {scene.choices.map((choice) => {
              const availability = isChoiceAvailable(choice, inventory, characters);
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={!availability.available}
                  onClick={() => onSelectChoice(choice.id)}
                  className={`flex w-full items-start justify-between gap-4 rounded-xl border px-4 py-3.5 text-left transition-all ${
                    availability.available
                      ? 'border-[#E5E2DC] bg-white hover:border-[#1E40AF]/60 hover:bg-[#F8F7F4] cursor-pointer dark:border-[#2E3238] dark:bg-[#1A1D21] dark:hover:border-[#60A5FA]/60 dark:hover:bg-[#22262C]'
                      : 'border-[#E5E2DC]/60 bg-[#F1EFEA]/60 opacity-65 cursor-not-allowed dark:border-[#26292E] dark:bg-[#16181B]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {choice.label}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {availability.available ? choice.summary : availability.reason}
                    </span>
                  </div>
                  {!availability.available ? (
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#71717A]" aria-hidden="true" />
                  ) : (
                    <span className="mt-0.5 text-xs font-semibold text-[#1E40AF] shrink-0 dark:text-[#93C5FD]">
                      Choose
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </article>
  );
};
