export type ImageSizeOption = '1K' | '2K' | '4K';
export type ChatModelOption =
  | 'gemini-3.5-flash-lite'
  | 'gemini-4-hydrogen'
  | 'gemini-4-neon'
  | 'gemini-4-carbon';
export type ChatRolePreset = 'director' | 'lorekeeper' | 'dialogue' | 'fast-drafter';

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  description: string;
  quantity: number;
  acquiredAtSceneId?: string;
}

export interface CharacterRelation {
  id: string;
  name: string;
  role: string;
  affinity: number;
  stance: string;
  lastNote: string;
  monogram: string;
}

export interface RelationshipDelta {
  characterId: string;
  delta: number;
  note: string;
}

export interface NewInventoryItem {
  id: string;
  name: string;
  category: string;
  description: string;
}

export interface ChoiceEffects {
  addItems?: NewInventoryItem[];
  removeItemIds?: string[];
  relationshipDeltas?: RelationshipDelta[];
}

export interface StoryChoice {
  id: string;
  label: string;
  summary: string;
  targetSceneId?: string;
  requiredItemId?: string;
  minAffinity?: {
    characterId: string;
    min: number;
  };
  effects?: ChoiceEffects;
}

export interface SceneNode {
  id: string;
  parentId: string | null;
  branchLabel?: string;
  title: string;
  location: string;
  prose: string;
  imageUrl: string;
  imagePrompt: string;
  imageSize: ImageSizeOption;
  createdAt: string;
  choices: StoryChoice[];
  isAiGenerated?: boolean;
  modelUsed?: string;
  stateSummary?: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  model?: ChatModelOption;
  timestamp: string;
}

export interface StoryWorld {
  id: string;
  title: string;
  subtitle: string;
  premise: string;
  genre: string;
  rootSceneId: string;
  activeSceneId: string;
  visitedPath: string[];
  appliedChoiceKeys: string[];
  scenes: Record<string, SceneNode>;
  inventory: InventoryItem[];
  characters: CharacterRelation[];
  chatHistory: ChatMessage[];
}

export type AffinityTier = 'Hostile' | 'Wary' | 'Neutral' | 'Trusted' | 'Devoted';

export function clampAffinity(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getAffinityTier(score: number): AffinityTier {
  const clamped = clampAffinity(score);
  if (clamped < 20) return 'Hostile';
  if (clamped < 40) return 'Wary';
  if (clamped < 65) return 'Neutral';
  if (clamped < 85) return 'Trusted';
  return 'Devoted';
}

export function isChoiceAvailable(
  choice: StoryChoice,
  inventory: InventoryItem[],
  characters: CharacterRelation[]
): { available: boolean; reason?: string } {
  if (choice.requiredItemId) {
    const hasItem = inventory.some((item) => item.id === choice.requiredItemId && item.quantity > 0);
    if (!hasItem) {
      return {
        available: false,
        reason: `Requires item: ${choice.requiredItemId.replace(/_/g, ' ')}`,
      };
    }
  }

  if (choice.minAffinity) {
    const targetChar = characters.find((c) => c.id === choice.minAffinity?.characterId);
    if (!targetChar || targetChar.affinity < choice.minAffinity.min) {
      const charName = targetChar ? targetChar.name : choice.minAffinity.characterId;
      return {
        available: false,
        reason: `Requires ${charName} trust >= ${choice.minAffinity.min}`,
      };
    }
  }

  return { available: true };
}

export function applyInventoryEffects(
  inventory: InventoryItem[],
  addItems: NewInventoryItem[] = [],
  removeItemIds: string[] = [],
  sceneId?: string
): {
  nextInventory: InventoryItem[];
  addedNames: string[];
  removedNames: string[];
} {
  let next = inventory.map((item) => ({ ...item }));
  const addedNames: string[] = [];
  const removedNames: string[] = [];

  for (const newItem of addItems) {
    const normalizedId = newItem.id.trim().toLowerCase().replace(/\s+/g, '_');
    const existing = next.find((item) => item.id === normalizedId);
    if (existing) {
      existing.quantity += 1;
      addedNames.push(existing.name);
    } else {
      next.push({
        id: normalizedId,
        name: newItem.name,
        category: newItem.category || 'Relic',
        description: newItem.description,
        quantity: 1,
        acquiredAtSceneId: sceneId,
      });
      addedNames.push(newItem.name);
    }
  }

  for (const removeId of removeItemIds) {
    const normalizedRemove = removeId.trim().toLowerCase().replace(/\s+/g, '_');
    const idx = next.findIndex((item) => item.id === normalizedRemove || item.name.toLowerCase() === removeId.toLowerCase());
    if (idx !== -1) {
      removedNames.push(next[idx].name);
      if (next[idx].quantity > 1) {
        next[idx].quantity -= 1;
      } else {
        next.splice(idx, 1);
      }
    }
  }

  return { nextInventory: next, addedNames, removedNames };
}

export function applyRelationshipEffects(
  characters: CharacterRelation[],
  deltas: RelationshipDelta[] = []
): {
  nextCharacters: CharacterRelation[];
  changesSummary: string[];
} {
  const nextCharacters = characters.map((char) => ({ ...char }));
  const changesSummary: string[] = [];

  for (const entry of deltas) {
    const char = nextCharacters.find(
      (c) =>
        c.id === entry.characterId ||
        c.name.toLowerCase() === entry.characterId.toLowerCase()
    );
    if (!char || entry.delta === 0) continue;

    const prevScore = char.affinity;
    char.affinity = clampAffinity(prevScore + entry.delta);
    char.stance = getAffinityTier(char.affinity);
    if (entry.note) {
      char.lastNote = entry.note;
    }

    const sign = entry.delta > 0 ? `+${entry.delta}` : `${entry.delta}`;
    changesSummary.push(`${char.name} (${sign})`);
  }

  return { nextCharacters, changesSummary };
}

export function computePathToScene(
  scenes: Record<string, SceneNode>,
  targetSceneId: string
): string[] {
  const path: string[] = [];
  const seen = new Set<string>();
  let currentId: string | null = targetSceneId;

  while (currentId && scenes[currentId] && !seen.has(currentId)) {
    seen.add(currentId);
    path.unshift(currentId);
    currentId = scenes[currentId].parentId;
  }

  return path;
}

export function selectPrewrittenChoice(world: StoryWorld, choiceId: string): StoryWorld {
  const activeScene = world.scenes[world.activeSceneId];
  if (!activeScene) return world;

  const choice = activeScene.choices.find((c) => c.id === choiceId);
  if (!choice || !choice.targetSceneId || !world.scenes[choice.targetSceneId]) {
    return world;
  }

  const check = isChoiceAvailable(choice, world.inventory, world.characters);
  if (!check.available) {
    return world;
  }

  const choiceKey = `${activeScene.id}::${choice.id}`;
  const alreadyApplied = world.appliedChoiceKeys.includes(choiceKey);

  let nextInventory = world.inventory;
  let nextCharacters = world.characters;
  const summaryNotes: string[] = [];

  if (!alreadyApplied && choice.effects) {
    const invResult = applyInventoryEffects(
      world.inventory,
      choice.effects.addItems,
      choice.effects.removeItemIds,
      choice.targetSceneId
    );
    nextInventory = invResult.nextInventory;
    invResult.addedNames.forEach((n) => summaryNotes.push(`Gained ${n}`));
    invResult.removedNames.forEach((n) => summaryNotes.push(`Used ${n}`));

    const relResult = applyRelationshipEffects(
      world.characters,
      choice.effects.relationshipDeltas
    );
    nextCharacters = relResult.nextCharacters;
    relResult.changesSummary.forEach((s) => summaryNotes.push(s));
  }

  const targetScene = world.scenes[choice.targetSceneId];
  const updatedTargetScene: SceneNode =
    summaryNotes.length > 0
      ? { ...targetScene, stateSummary: summaryNotes }
      : targetScene;

  const nextScenes = {
    ...world.scenes,
    [targetScene.id]: updatedTargetScene,
  };

  return {
    ...world,
    activeSceneId: choice.targetSceneId,
    visitedPath: computePathToScene(nextScenes, choice.targetSceneId),
    appliedChoiceKeys: alreadyApplied
      ? world.appliedChoiceKeys
      : [...world.appliedChoiceKeys, choiceKey],
    scenes: nextScenes,
    inventory: nextInventory,
    characters: nextCharacters,
  };
}

export interface AiContinuationInput {
  title: string;
  location: string;
  prose: string;
  imagePrompt: string;
  addItems?: NewInventoryItem[];
  removeItemIds?: string[];
  relationshipDeltas?: RelationshipDelta[];
  choices: Array<{ label: string; summary: string }>;
  model?: string;
}

export function appendAiScene(
  world: StoryWorld,
  actionLabel: string,
  aiData: AiContinuationInput,
  fallbackImageUrl: string,
  sceneIdOverride?: string
): StoryWorld {
  const newSceneId = sceneIdOverride || `scene_ai_${Date.now()}`;
  const parentScene = world.scenes[world.activeSceneId];
  if (!parentScene) return world;

  const invResult = applyInventoryEffects(
    world.inventory,
    aiData.addItems ?? [],
    aiData.removeItemIds ?? [],
    newSceneId
  );

  const relResult = applyRelationshipEffects(
    world.characters,
    aiData.relationshipDeltas ?? []
  );

  const stateSummary: string[] = [
    ...invResult.addedNames.map((n) => `Gained ${n}`),
    ...invResult.removedNames.map((n) => `Used ${n}`),
    ...relResult.changesSummary,
  ];

  const newScene: SceneNode = {
    id: newSceneId,
    parentId: parentScene.id,
    branchLabel: actionLabel,
    title: aiData.title,
    location: aiData.location,
    prose: aiData.prose,
    imageUrl: fallbackImageUrl,
    imagePrompt: aiData.imagePrompt,
    imageSize: '1K',
    createdAt: new Date().toISOString(),
    isAiGenerated: true,
    modelUsed: aiData.model || 'gemini-3.5-flash-lite',
    stateSummary: stateSummary.length > 0 ? stateSummary : undefined,
    choices: aiData.choices.map((c, index) => ({
      id: `choice_${newSceneId}_${index + 1}`,
      label: c.label,
      summary: c.summary,
    })),
  };

  const nextScenes: Record<string, SceneNode> = {
    ...world.scenes,
    [newSceneId]: newScene,
  };

  return {
    ...world,
    activeSceneId: newSceneId,
    visitedPath: computePathToScene(nextScenes, newSceneId),
    scenes: nextScenes,
    inventory: invResult.nextInventory,
    characters: relResult.nextCharacters,
  };
}

export function jumpToScene(world: StoryWorld, sceneId: string): StoryWorld {
  if (!world.scenes[sceneId]) return world;
  return {
    ...world,
    activeSceneId: sceneId,
    visitedPath: computePathToScene(world.scenes, sceneId),
  };
}

export function updateSceneIllustration(
  world: StoryWorld,
  sceneId: string,
  imageUrl: string,
  imageSize: ImageSizeOption,
  imagePrompt?: string
): StoryWorld {
  const existing = world.scenes[sceneId];
  if (!existing) return world;
  return {
    ...world,
    scenes: {
      ...world.scenes,
      [sceneId]: {
        ...existing,
        imageUrl,
        imageSize,
        imagePrompt: imagePrompt ?? existing.imagePrompt,
      },
    },
  };
}

export interface BranchTreeNode {
  scene: SceneNode;
  depth: number;
  isOnActivePath: boolean;
  isActive: boolean;
  children: BranchTreeNode[];
}

export function buildBranchTree(world: StoryWorld): BranchTreeNode | null {
  const activeSet = new Set(world.visitedPath);

  function buildNode(sceneId: string, depth: number, seen: Set<string>): BranchTreeNode | null {
    const scene = world.scenes[sceneId];
    if (!scene || seen.has(sceneId)) return null;
    const nextSeen = new Set(seen);
    nextSeen.add(sceneId);

    const childIds = Object.values(world.scenes)
      .filter((s) => s.parentId === sceneId)
      .map((s) => s.id);

    const children = childIds
      .map((cid) => buildNode(cid, depth + 1, nextSeen))
      .filter((n): n is BranchTreeNode => n !== null);

    return {
      scene,
      depth,
      isOnActivePath: activeSet.has(sceneId),
      isActive: world.activeSceneId === sceneId,
      children,
    };
  }

  return buildNode(world.rootSceneId, 0, new Set());
}

export function exportStoryMarkdown(world: StoryWorld): string {
  const pathScenes = world.visitedPath
    .map((id) => world.scenes[id])
    .filter((s): s is SceneNode => Boolean(s));

  const header = `# ${world.title}\n\n*${world.subtitle}*\n\n---\n`;
  const body = pathScenes
    .map((scene, idx) => {
      const branchLine = scene.branchLabel ? `> Chosen path: ${scene.branchLabel}\n\n` : '';
      return `## ${idx + 1}. ${scene.title}\n*${scene.location}*\n\n${branchLine}${scene.prose}`;
    })
    .join('\n\n---\n\n');

  const ledger = `\n\n---\n\n### Current Inventory\n${
    world.inventory.length > 0
      ? world.inventory.map((i) => `- **${i.name}** (x${i.quantity}) — ${i.description}`).join('\n')
      : '- Empty'
  }\n\n### Character Relationships\n${world.characters
    .map((c) => `- **${c.name}** (${c.role}): ${c.affinity}/100 (${c.stance}) — ${c.lastNote}`)
    .join('\n')}\n`;

  return `${header}\n${body}${ledger}`;
}
