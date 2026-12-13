import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, GitBranch, Loader2, MessageSquare, Users, Zap } from 'lucide-react';
import { BranchNavigator } from './components/BranchNavigator';
import { CompanionChat } from './components/CompanionChat';
import { LightboxModal } from './components/LightboxModal';
import { LiveLedger } from './components/LiveLedger';
import { NewStoryModal } from './components/NewStoryModal';
import { SceneCard } from './components/SceneCard';
import { StudioHeader, type MobilePane } from './components/StudioHeader';
import { cloneSeedWorld, SEED_WORLDS } from './data/seedStories';
import {
  appendAiScene,
  applyInventoryEffects,
  exportStoryMarkdown,
  jumpToScene,
  selectPrewrittenChoice,
  updateSceneIllustration,
  type ChatMessage,
  type ChatModelOption,
  type ChatRolePreset,
  type ImageSizeOption,
  type SceneNode,
  type StoryWorld,
} from './lib/storyEngine';

const STORAGE_KEY = 'folio_branch_studio_v1';

interface StoredState {
  worlds: StoryWorld[];
  activeWorldId: string;
  darkMode: boolean;
}

function loadInitialState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredState;
      if (Array.isArray(parsed.worlds) && parsed.worlds.length > 0 && parsed.activeWorldId) {
        return parsed;
      }
    }
  } catch {
    // Fallback to deterministic seed data
  }
  return {
    worlds: SEED_WORLDS.map((w) => cloneSeedWorld(w.id)),
    activeWorldId: SEED_WORLDS[0].id,
    darkMode: false,
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);
  const [worlds, setWorlds] = useState<StoryWorld[]>(initial.worlds);
  const [activeWorldId, setActiveWorldId] = useState<string>(initial.activeWorldId);
  const [darkMode, setDarkMode] = useState<boolean>(initial.darkMode);

  const [mobilePane, setMobilePane] = useState<MobilePane>('canvas');
  const [rightTab, setRightTab] = useState<'ledger' | 'chat'>('ledger');
  const [lightboxScene, setLightboxScene] = useState<SceneNode | null>(null);
  const [newStoryOpen, setNewStoryOpen] = useState(false);

  const [customAction, setCustomAction] = useState('');
  const [isContinuing, setIsContinuing] = useState(false);
  const [continueError, setContinueError] = useState<string | null>(null);

  const [generatingImageSceneId, setGeneratingImageSceneId] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const [chatModel, setChatModel] = useState<ChatModelOption>('gemini-4-hydrogen');
  const [chatRole, setChatRole] = useState<ChatRolePreset>('director');
  const [isChatSending, setIsChatSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const activeSceneBottomRef = useRef<HTMLDivElement | null>(null);

  const activeWorld = useMemo(
    () => worlds.find((w) => w.id === activeWorldId) ?? worlds[0],
    [worlds, activeWorldId]
  );

  const pathScenes = useMemo(
    () =>
      activeWorld.visitedPath
        .map((id) => activeWorld.scenes[id])
        .filter((s): s is SceneNode => Boolean(s)),
    [activeWorld]
  );

  const activeScene = activeWorld.scenes[activeWorld.activeSceneId];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    try {
      const payload: StoredState = { worlds, activeWorldId, darkMode };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [worlds, activeWorldId, darkMode]);

  const updateActiveWorld = (updater: (world: StoryWorld) => StoryWorld) => {
    setWorlds((prev) =>
      prev.map((w) => (w.id === activeWorld.id ? updater(w) : w))
    );
  };

  const handleHeaderPaneSelect = (pane: MobilePane) => {
    setMobilePane(pane);
    if (pane === 'ledger') setRightTab('ledger');
    if (pane === 'chat') setRightTab('chat');
  };

  const handleSelectChoice = (choiceId: string) => {
    setContinueError(null);
    updateActiveWorld((world) => selectPrewrittenChoice(world, choiceId));
    setTimeout(() => {
      activeSceneBottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 60);
  };

  const handleJumpToScene = (sceneId: string) => {
    setContinueError(null);
    updateActiveWorld((world) => jumpToScene(world, sceneId));
    setMobilePane('canvas');
  };

  const handleResetWorld = () => {
    setContinueError(null);
    setImageError(null);
    setChatError(null);
    const isSeed = SEED_WORLDS.some((s) => s.id === activeWorld.id);
    if (isSeed) {
      updateActiveWorld(() => cloneSeedWorld(activeWorld.id));
    } else {
      updateActiveWorld((w) => ({
        ...w,
        activeSceneId: w.rootSceneId,
        visitedPath: [w.rootSceneId],
        appliedChoiceKeys: [],
      }));
    }
  };

  const handleExportMarkdown = () => {
    const markdown = exportStoryMarkdown(activeWorld);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeWorld.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleContinueWithFastAi = async (e: React.FormEvent) => {
    e.preventDefault();
    const action = customAction.trim();
    if (!action || isContinuing) return;

    setIsContinuing(true);
    setContinueError(null);

    try {
      const response = await fetch('/api/story/continue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storyTitle: activeWorld.title,
          worldPremise: activeWorld.premise,
          recentScenes: pathScenes.map((s) => ({
            title: s.title,
            location: s.location,
            prose: s.prose,
            chosenLabel: s.branchLabel,
          })),
          currentInventory: activeWorld.inventory,
          characters: activeWorld.characters,
          playerAction: action,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Unable to generate next branch.');
      }

      updateActiveWorld((world) =>
        appendAiScene(
          world,
          action,
          data,
          activeScene?.imageUrl || '/src/assets/images/scene_conservatory_atrium_1797163619392.jpg'
        )
      );
      setCustomAction('');
      setTimeout(() => {
        activeSceneBottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 60);
    } catch (err) {
      setContinueError(err instanceof Error ? err.message : 'Story continuation failed.');
    } finally {
      setIsContinuing(false);
    }
  };

  const handleGenerateIllustration = async (
    sceneId: string,
    prompt: string,
    imageSize: ImageSizeOption
  ) => {
    setGeneratingImageSceneId(sceneId);
    setImageError(null);

    try {
      const response = await fetch('/api/image/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          imageSize,
          aspectRatio: '4:3',
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Scene artwork generation failed.');
      }

      updateActiveWorld((world) =>
        updateSceneIllustration(world, sceneId, data.imageUrl, data.imageSize, prompt)
      );
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Unable to generate scene illustration.');
    } finally {
      setGeneratingImageSceneId(null);
    }
  };

  const handleAddManualItem = (item: { name: string; category: string; description: string }) => {
    const id = item.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    updateActiveWorld((world) => {
      const { nextInventory } = applyInventoryEffects(
        world.inventory,
        [{ id, name: item.name, category: item.category, description: item.description }],
        [],
        world.activeSceneId
      );
      return { ...world, inventory: nextInventory };
    });
  };

  const handleRemoveManualItem = (itemId: string) => {
    updateActiveWorld((world) => ({
      ...world,
      inventory: world.inventory.filter((i) => i.id !== itemId),
    }));
  };

  const handleSendChatMessage = async (text: string) => {
    if (isChatSending) return;

    const userMsg: ChatMessage = {
      id: `msg_user_${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };

    const priorHistory = activeWorld.chatHistory;
    updateActiveWorld((world) => ({
      ...world,
      chatHistory: [...world.chatHistory, userMsg],
    }));

    setIsChatSending(true);
    setChatError(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: chatModel,
          rolePreset: chatRole,
          storyContext: {
            title: activeWorld.title,
            premise: activeWorld.premise,
            activeSceneTitle: activeScene?.title || '',
            activeSceneProse: activeScene?.prose || '',
            inventoryNames: activeWorld.inventory.map((i) => `${i.name} (x${i.quantity})`),
            characterStates: activeWorld.characters.map(
              (c) => `${c.name}: ${c.affinity}/100 (${c.stance})`
            ),
          },
          history: priorHistory.map((m) => ({ role: m.role, text: m.text })),
          message: text,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Companion chat request failed.');
      }

      const modelMsg: ChatMessage = {
        id: `msg_model_${Date.now()}`,
        role: 'model',
        text: data.reply,
        model: data.model || chatModel,
        timestamp: new Date().toISOString(),
      };

      updateActiveWorld((world) => ({
        ...world,
        chatHistory: [...world.chatHistory, modelMsg],
      }));
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to reach story companion.');
    } finally {
      setIsChatSending(false);
    }
  };

  const handleClearChat = () => {
    setChatError(null);
    updateActiveWorld((world) => ({
      ...world,
      chatHistory: [],
    }));
  };

  const handleCreateWorld = (newWorld: StoryWorld) => {
    setWorlds((prev) => [newWorld, ...prev]);
    setActiveWorldId(newWorld.id);
    setMobilePane('canvas');
  };

  return (
    <div
      id="top"
      className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#18181B] dark:bg-[#111315] dark:text-[#F4F4F5]"
    >
      <StudioHeader
        activeMobilePane={mobilePane}
        onSelectPane={handleHeaderPaneSelect}
        onExportMarkdown={handleExportMarkdown}
      />

      {/* Mobile Tab Switcher (total sticky height 56px + 44px = 100px, 11.8% of 844px <= 15% cap) */}
      <div className="sticky top-14 z-20 flex items-center justify-between gap-1 border-b border-[#E5E2DC] bg-[#F1EFEA]/95 px-3 py-1.5 backdrop-blur-sm md:hidden dark:border-[#26292E] dark:bg-[#16181B]/95">
        {(
          [
            { id: 'canvas', label: 'Story', icon: BookOpen },
            { id: 'branches', label: 'Map', icon: GitBranch },
            { id: 'ledger', label: 'Ledger', icon: Users },
            { id: 'chat', label: 'Chat', icon: MessageSquare },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = mobilePane === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleHeaderPaneSelect(tab.id)}
              className={`flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white text-[#18181B] shadow-xs dark:bg-[#26292E] dark:text-[#F4F4F5]'
                  : 'text-[#52525B] dark:text-[#A1A1AA]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main 3-Pane Studio Grid */}
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 md:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_360px]">
        {/* Left Sidebar: Story Worlds & Branch Tree */}
        <div
          className={`${
            mobilePane === 'branches' ? 'block' : 'hidden'
          } border-b border-[#E5E2DC] md:block md:border-b-0 md:border-r dark:border-[#26292E]`}
        >
          <div className="md:sticky md:top-14 md:h-[calc(100vh-3.5rem)]">
            <BranchNavigator
              worlds={worlds}
              activeWorld={activeWorld}
              darkMode={darkMode}
              onSelectWorld={(id) => {
                setActiveWorldId(id);
                setContinueError(null);
                setImageError(null);
                setChatError(null);
                setMobilePane('canvas');
              }}
              onJumpToScene={handleJumpToScene}
              onResetWorld={handleResetWorld}
              onOpenNewStory={() => setNewStoryOpen(true)}
              onToggleDarkMode={() => setDarkMode((prev) => !prev)}
            />
          </div>
        </div>

        {/* Center Main Manuscript Canvas */}
        <main
          className={`${
            mobilePane === 'canvas' ? 'block' : 'hidden'
          } md:block min-w-0 px-4 py-8 sm:px-8 lg:px-10`}
        >
          <div className="mx-auto max-w-2xl">
            <header className="mb-8 border-b border-[#E5E2DC] pb-6 dark:border-[#26292E]">
              <p className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                {activeWorld.genre} ·{' '}
                <span className="font-mono tabular-nums">{pathScenes.length}</span>{' '}
                {pathScenes.length === 1 ? 'scene' : 'scenes'} in current branch
              </p>
              <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                {activeWorld.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                {activeWorld.premise}
              </p>
            </header>

            <div className="space-y-10">
              {pathScenes.map((scene, index) => (
                <SceneCard
                  key={scene.id}
                  scene={scene}
                  sceneIndex={index}
                  isActive={scene.id === activeWorld.activeSceneId}
                  inventory={activeWorld.inventory}
                  characters={activeWorld.characters}
                  isGeneratingImage={generatingImageSceneId === scene.id}
                  imageError={imageError}
                  onSelectChoice={handleSelectChoice}
                  onJumpToScene={handleJumpToScene}
                  onOpenLightbox={setLightboxScene}
                  onGenerateIllustration={handleGenerateIllustration}
                />
              ))}
            </div>

            {/* Fast Low-Latency AI Branch Composer */}
            <section
              aria-label="Fast AI story continuation"
              className="mt-10 rounded-2xl border border-[#E5E2DC] bg-white p-5 dark:border-[#26292E] dark:bg-[#16181B]"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-[#1E40AF] dark:text-[#60A5FA]" aria-hidden="true" />
                  <h2 className="font-sans text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    Write a Custom Branch
                  </h2>
                </div>
                <span className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                  Fast continuation · Flash Lite
                </span>
              </div>

              <form onSubmit={handleContinueWithFastAi} className="space-y-3">
                <label htmlFor="custom-branch-input" className="sr-only">
                  Describe your custom action to branch the story
                </label>
                <textarea
                  id="custom-branch-input"
                  rows={2}
                  value={customAction}
                  onChange={(e) => setCustomAction(e.target.value)}
                  placeholder="Describe your next move, dialogue line, or unexpected twist to branch from this scene..."
                  className="w-full rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#111315] dark:text-[#F4F4F5] dark:focus:border-[#60A5FA]"
                />

                {continueError && (
                  <p role="alert" className="text-xs font-medium text-[#B91C1C] dark:text-[#F87171]">
                    {continueError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      'Offer Clara a truce and inspect the floor',
                      'Confront the suspect quietly',
                    ].map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setCustomAction(suggestion)}
                        className="rounded-md border border-[#E5E2DC] px-2.5 py-1 text-xs text-[#52525B] hover:bg-[#F1EFEA] hover:text-[#18181B] transition-colors cursor-pointer dark:border-[#2E3238] dark:text-[#A1A1AA] dark:hover:bg-[#26292E] dark:hover:text-[#F4F4F5]"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={isContinuing || !customAction.trim()}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0 dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
                  >
                    {isContinuing ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>Branching...</span>
                      </>
                    ) : (
                      <>
                        <span>Continue Story</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </section>

            <div ref={activeSceneBottomRef} />
          </div>
        </main>

        {/* Right Live Sidebar: Inventory, Character Relationships & Multi-Turn Companion Chat */}
        <aside
          aria-label="Live inventory, character relationships, and companion chat"
          className={`${
            mobilePane === 'ledger' || mobilePane === 'chat' ? 'block' : 'hidden'
          } xl:block md:col-span-2 xl:col-span-1 border-t xl:border-t-0 xl:border-l border-[#E5E2DC] bg-[#F1EFEA]/50 dark:border-[#26292E] dark:bg-[#16181B] ${
            (mobilePane === 'ledger' || mobilePane === 'chat') ? 'md:block' : ''
          }`}
        >
          <div className="flex h-full flex-col p-4 xl:sticky xl:top-14 xl:h-[calc(100vh-3.5rem)]">
            <div
              role="tablist"
              aria-label="Right sidebar panels"
              className="mb-4 grid grid-cols-2 gap-1 rounded-lg bg-[#E5E2DC]/60 p-1 dark:bg-[#111315]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'ledger'}
                onClick={() => setRightTab('ledger')}
                className={`rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  rightTab === 'ledger'
                    ? 'bg-white text-[#18181B] shadow-xs dark:bg-[#26292E] dark:text-[#F4F4F5]'
                    : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                }`}
              >
                Live Ledger <span className="font-mono tabular-nums">({activeWorld.inventory.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'chat'}
                onClick={() => setRightTab('chat')}
                className={`rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  rightTab === 'chat'
                    ? 'bg-white text-[#18181B] shadow-xs dark:bg-[#26292E] dark:text-[#F4F4F5]'
                    : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                }`}
              >
                Story Chat <span className="font-mono tabular-nums">({activeWorld.chatHistory.length})</span>
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
              {rightTab === 'ledger' ? (
                <LiveLedger
                  inventory={activeWorld.inventory}
                  characters={activeWorld.characters}
                  onAddManualItem={handleAddManualItem}
                  onRemoveManualItem={handleRemoveManualItem}
                />
              ) : (
                <CompanionChat
                  messages={activeWorld.chatHistory}
                  selectedModel={chatModel}
                  selectedRole={chatRole}
                  isSending={isChatSending}
                  error={chatError}
                  onChangeModel={setChatModel}
                  onChangeRole={setChatRole}
                  onSendMessage={handleSendChatMessage}
                  onClearHistory={handleClearChat}
                />
              )}
            </div>
          </div>
        </aside>
      </div>

      <LightboxModal scene={lightboxScene} onClose={() => setLightboxScene(null)} />
      <NewStoryModal
        open={newStoryOpen}
        onClose={() => setNewStoryOpen(false)}
        onCreateWorld={handleCreateWorld}
      />
    </div>
  );
}
