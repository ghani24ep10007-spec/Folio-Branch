import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { StoryWorld } from '../lib/storyEngine';

interface NewStoryModalProps {
  open: boolean;
  onClose: () => void;
  onCreateWorld: (world: StoryWorld) => void;
}

export const NewStoryModal: React.FC<NewStoryModalProps> = ({ open, onClose, onCreateWorld }) => {
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('Literary Mystery');
  const [premise, setPremise] = useState('');
  const [openingSceneTitle, setOpeningSceneTitle] = useState('');
  const [location, setLocation] = useState('');
  const [starterItem, setStarterItem] = useState('Brass Pocket Notebook');
  const [companionName, setCompanionName] = useState('Julian Mercer');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !premise.trim()) return;

    const worldId = `custom_${Date.now()}`;
    const rootId = `${worldId}_scene_1`;
    const charId = `${worldId}_char_1`;
    const itemId = starterItem.trim().toLowerCase().replace(/\s+/g, '_') || 'pocket_notebook';

    const newWorld: StoryWorld = {
      id: worldId,
      title: title.trim(),
      subtitle: `${genre.trim()} · Custom Manuscript`,
      genre: genre.trim() || 'Interactive Fiction',
      premise: premise.trim(),
      rootSceneId: rootId,
      activeSceneId: rootId,
      visitedPath: [rootId],
      appliedChoiceKeys: [],
      inventory: [
        {
          id: itemId,
          name: starterItem.trim() || 'Brass Pocket Notebook',
          category: 'Tool',
          description: 'Carried at the start of the journey.',
          quantity: 1,
          acquiredAtSceneId: rootId,
        },
      ],
      characters: [
        {
          id: charId,
          name: companionName.trim() || 'Julian Mercer',
          role: 'Key Confidant',
          affinity: 50,
          stance: 'Neutral',
          lastNote: 'Observing your opening decision.',
          monogram: (companionName.trim() || 'JM')
            .split(/\s+/)
            .map((w) => w[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),
        },
      ],
      chatHistory: [
        {
          id: `chat_${worldId}_1`,
          role: 'model',
          text: `Manuscript initialized for "${title.trim()}". Use the Fast AI bar below the scene to branch the story or ask me for plot beats.`,
          model: 'gemini-4-hydrogen',
          timestamp: new Date().toISOString(),
        },
      ],
      scenes: {
        [rootId]: {
          id: rootId,
          parentId: null,
          title: openingSceneTitle.trim() || 'Opening Chapter',
          location: location.trim() || 'Threshold',
          prose: premise.trim(),
          imageUrl: '/src/assets/images/scene_velvet_parlor_1797163617824.jpg',
          imagePrompt: `${premise.trim()} Editorial gouache and ink wash storybook illustration.`,
          imageSize: '1K',
          createdAt: new Date().toISOString(),
          choices: [],
        },
      },
    };

    onCreateWorld(newWorld);
    setTitle('');
    setPremise('');
    setOpeningSceneTitle('');
    setLocation('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create new interactive fiction manuscript"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#E5E2DC] bg-white p-6 shadow-xl dark:border-[#2E3238] dark:bg-[#16181B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-serif text-xl font-semibold text-[#18181B] dark:text-[#F4F4F5]">
            New Story Manuscript
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close new story modal"
            className="rounded-lg p-1.5 text-[#71717A] hover:bg-[#F1EFEA] hover:text-[#18181B] transition-colors cursor-pointer dark:text-[#A1A1AA] dark:hover:bg-[#26292E] dark:hover:text-[#F4F4F5]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="new-story-title" className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                Story Title
              </label>
              <input
                id="new-story-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. The Amber Observatory"
                className="mt-1 w-full rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#111315] dark:text-[#F4F4F5]"
              />
            </div>

            <div>
              <label htmlFor="new-story-genre" className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                Genre
              </label>
              <input
                id="new-story-genre"
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#111315] dark:text-[#F4F4F5]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="new-story-scene" className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                Opening Scene Title
              </label>
              <input
                id="new-story-scene"
                type="text"
                value={openingSceneTitle}
                onChange={(e) => setOpeningSceneTitle(e.target.value)}
                placeholder="e.g. Rain at the Gate"
                className="mt-1 w-full rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#111315] dark:text-[#F4F4F5]"
              />
            </div>

            <div>
              <label htmlFor="new-story-location" className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                Setting Location
              </label>
              <input
                id="new-story-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. North Courtyard"
                className="mt-1 w-full rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#111315] dark:text-[#F4F4F5]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="new-story-premise" className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
              Opening Premise &amp; Scene Prose
            </label>
            <textarea
              id="new-story-premise"
              rows={3}
              required
              value={premise}
              onChange={(e) => setPremise(e.target.value)}
              placeholder="Write the opening situation for your interactive fiction..."
              className="mt-1 w-full rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#111315] dark:text-[#F4F4F5]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="new-story-item" className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                Starting Inventory Item
              </label>
              <input
                id="new-story-item"
                type="text"
                value={starterItem}
                onChange={(e) => setStarterItem(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#111315] dark:text-[#F4F4F5]"
              />
            </div>

            <div>
              <label htmlFor="new-story-char" className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                First Character
              </label>
              <input
                id="new-story-char"
                type="text"
                value={companionName}
                onChange={(e) => setCompanionName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#111315] dark:text-[#F4F4F5]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E5E2DC] px-4 py-2 text-xs font-medium text-[#52525B] hover:bg-[#F1EFEA] transition-colors cursor-pointer dark:border-[#2E3238] dark:text-[#A1A1AA] dark:hover:bg-[#26292E]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer dark:bg-[#2563EB]"
            >
              Create Manuscript
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
