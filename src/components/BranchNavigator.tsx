import React from 'react';
import { BookOpen, GitBranch, Moon, Plus, RotateCcw, Sun } from 'lucide-react';
import { buildBranchTree, type BranchTreeNode, type StoryWorld } from '../lib/storyEngine';

interface BranchNavigatorProps {
  worlds: StoryWorld[];
  activeWorld: StoryWorld;
  darkMode: boolean;
  onSelectWorld: (worldId: string) => void;
  onJumpToScene: (sceneId: string) => void;
  onResetWorld: () => void;
  onOpenNewStory: () => void;
  onToggleDarkMode: () => void;
}

const TreeNodeRow: React.FC<{
  node: BranchTreeNode;
  onJumpToScene: (sceneId: string) => void;
}> = ({ node, onJumpToScene }) => {
  return (
    <li>
      <button
        type="button"
        onClick={() => onJumpToScene(node.scene.id)}
        style={{ paddingLeft: `${10 + node.depth * 14}px` }}
        className={`group flex w-full items-start gap-2 rounded-md py-2 pr-2.5 text-left text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E40AF] ${
          node.isActive
            ? 'bg-[#1E40AF]/10 font-semibold text-[#1E40AF] dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
            : node.isOnActivePath
              ? 'text-[#18181B] hover:bg-[#E5E2DC]/50 dark:text-[#E4E4E7] dark:hover:bg-[#26292E]'
              : 'text-[#71717A] hover:bg-[#E5E2DC]/40 hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#26292E] dark:hover:text-[#F4F4F5]'
        }`}
      >
        <GitBranch
          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
            node.isActive
              ? 'text-[#1E40AF] dark:text-[#60A5FA]'
              : 'text-[#A1A1AA] group-hover:text-[#52525B] dark:text-[#52525B]'
          }`}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate">{node.scene.title}</span>
          <span className="mt-0.5 block truncate text-[11px] font-normal text-[#71717A] dark:text-[#71717A]">
            {node.scene.location}
          </span>
        </span>
      </button>

      {node.children.length > 0 && (
        <ul className="mt-0.5 space-y-0.5">
          {node.children.map((child) => (
            <TreeNodeRow key={child.scene.id} node={child} onJumpToScene={onJumpToScene} />
          ))}
        </ul>
      )}
    </li>
  );
};

export const BranchNavigator: React.FC<BranchNavigatorProps> = ({
  worlds,
  activeWorld,
  darkMode,
  onSelectWorld,
  onJumpToScene,
  onResetWorld,
  onOpenNewStory,
  onToggleDarkMode,
}) => {
  const tree = buildBranchTree(activeWorld);
  const totalScenes = Object.keys(activeWorld.scenes).length;

  return (
    <aside
      aria-label="Story worlds and branch map"
      className="flex h-full flex-col justify-between bg-[#F1EFEA]/70 p-4 dark:bg-[#16181B]"
    >
      <div className="space-y-6 overflow-y-auto pr-1">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-sans text-xs font-semibold tracking-wide text-[#52525B] dark:text-[#A1A1AA]">
              Story Manuscripts
            </h2>
            <button
              type="button"
              onClick={onOpenNewStory}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#1E40AF] hover:bg-[#1E40AF]/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 dark:text-[#93C5FD] dark:hover:bg-[#60A5FA]/10"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Story</span>
            </button>
          </div>

          <div className="space-y-1.5">
            {worlds.map((world) => {
              const selected = world.id === activeWorld.id;
              return (
                <button
                  key={world.id}
                  type="button"
                  onClick={() => onSelectWorld(world.id)}
                  className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#1E40AF]/30 bg-white text-[#18181B] shadow-xs dark:border-[#60A5FA]/40 dark:bg-[#1E2126] dark:text-[#F4F4F5]'
                      : 'border-transparent bg-transparent text-[#52525B] hover:bg-white/60 dark:text-[#A1A1AA] dark:hover:bg-[#1E2126]/60'
                  }`}
                >
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#1E40AF] dark:text-[#60A5FA]" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{world.title}</span>
                    <span className="mt-0.5 block truncate text-xs text-[#71717A] dark:text-[#A1A1AA]">
                      {world.genre} · <span className="tabular-nums">{Object.keys(world.scenes).length}</span> scenes
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-[#E5E2DC] pt-5 dark:border-[#26292E]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-sans text-xs font-semibold tracking-wide text-[#52525B] dark:text-[#A1A1AA]">
              Branch Map
            </h2>
            <span className="font-mono text-[11px] tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
              {activeWorld.visitedPath.length}/{totalScenes}
            </span>
          </div>

          {tree ? (
            <ul className="space-y-0.5">
              <TreeNodeRow node={tree} onJumpToScene={onJumpToScene} />
            </ul>
          ) : (
            <p className="text-xs text-[#71717A]">No scenes mapped yet.</p>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E5E2DC] pt-4 dark:border-[#26292E]">
        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex items-center gap-2 rounded-md border border-[#E5E2DC] bg-white px-3 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F8F7F4] transition-colors cursor-pointer whitespace-nowrap shrink-0 dark:border-[#2E3238] dark:bg-[#1E2126] dark:text-[#F4F4F5] dark:hover:bg-[#26292E]"
        >
          {darkMode ? (
            <>
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Light</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dark</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onResetWorld}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-xs font-medium text-[#52525B] hover:bg-[#E5E2DC]/60 hover:text-[#18181B] transition-colors cursor-pointer whitespace-nowrap shrink-0 dark:text-[#A1A1AA] dark:hover:bg-[#26292E] dark:hover:text-[#F4F4F5]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>
    </aside>
  );
};
