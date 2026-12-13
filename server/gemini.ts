import { GoogleGenAI, Type, type Content } from '@google/genai';

export type AllowedChatModel =
  | 'gemini-3.5-flash-lite'
  | 'gemini-4-hydrogen'
  | 'gemini-4-neon'
  | 'gemini-4-carbon';

export type AllowedImageSize = '1K' | '2K' | '4K';

const ALLOWED_CHAT_MODELS = new Set<AllowedChatModel>([
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
  'gemini-4-neon',
  'gemini-4-carbon',
]);

const ALLOWED_IMAGE_SIZES = new Set<AllowedImageSize>(['1K', '2K', '4K']);

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Add a valid key in Settings > Secrets to use live AI generation.'
    ) as Error & { status?: number; code?: string };
    err.status = 400;
    err.code = 'API_KEY_MISSING';
    throw err;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function extractApiError(error: unknown): {
  status: number;
  code: string;
  message: string;
} {
  const rawMessage =
    error instanceof Error ? error.message : typeof error === 'string' ? error : 'Unknown AI service error';

  const statusFromErr =
    typeof error === 'object' && error !== null && 'status' in error && typeof (error as { status?: unknown }).status === 'number'
      ? (error as { status: number }).status
      : undefined;

  if (rawMessage.includes('API_KEY_MISSING')) {
    return { status: 400, code: 'API_KEY_MISSING', message: rawMessage };
  }
  if (rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('403')) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message: 'API key permission denied. Check your key in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('API key not valid')) {
    return {
      status: 400,
      code: 'API_KEY_INVALID',
      message: 'The configured API key is invalid. Verify it in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message:
        'Quota exceeded or this model requires a billing-enabled API key in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('NOT_FOUND') || rawMessage.includes('404')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: 'Requested Gemini model could not be found for this API key.',
    };
  }

  return {
    status: statusFromErr && statusFromErr >= 400 ? statusFromErr : 500,
    code: 'AI_REQUEST_FAILED',
    message: rawMessage,
  };
}

export interface ContinueStoryPayload {
  storyTitle: string;
  worldPremise: string;
  recentScenes: Array<{
    title: string;
    location: string;
    prose: string;
    chosenLabel?: string;
  }>;
  currentInventory: Array<{
    id: string;
    name: string;
    category: string;
    quantity: number;
  }>;
  characters: Array<{
    id: string;
    name: string;
    role: string;
    affinity: number;
    stance: string;
  }>;
  playerAction: string;
}

export async function generateFastStoryContinuation(payload: ContinueStoryPayload) {
  const ai = getGeminiClient();

  const historySummary = payload.recentScenes
    .slice(-4)
    .map(
      (s, i) =>
        `Scene ${i + 1}: "${s.title}" (${s.location})\n${s.prose}${
          s.chosenLabel ? `\nPlayer chose: ${s.chosenLabel}` : ''
        }`
    )
    .join('\n\n');

  const inventorySummary =
    payload.currentInventory.length > 0
      ? payload.currentInventory
          .map((item) => `- ${item.id}: ${item.name} (x${item.quantity}, ${item.category})`)
          .join('\n')
      : 'Empty';

  const characterSummary = payload.characters
    .map((c) => `- ${c.id}: ${c.name} (${c.role}), affinity ${c.affinity}/100 (${c.stance})`)
    .join('\n');

  const prompt = [
    `Story: ${payload.storyTitle}`,
    `Premise: ${payload.worldPremise}`,
    '',
    'Recent Story Path:',
    historySummary,
    '',
    'Current Inventory:',
    inventorySummary,
    '',
    'Characters & Relationships:',
    characterSummary,
    '',
    `Player Action / Branch Taken: "${payload.playerAction}"`,
    '',
    'Write the next interactive fiction scene. Keep prose vivid, literary, and 110-165 words across 2 paragraphs. Include realistic inventory or relationship deltas only when earned by the action, and offer 2 or 3 distinct next choices.',
  ].join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: prompt,
    config: {
      systemInstruction:
        'You are the fast narrative engine for Folio & Branch, a literary interactive fiction studio. Return crisp, evocative second-person prose ("you") consistent with the world premise, existing characters, and inventory.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Short 3-6 word evocative scene title.' },
          location: { type: Type.STRING, description: 'Specific setting name for the scene.' },
          prose: {
            type: Type.STRING,
            description: '2 vivid paragraphs of interactive fiction prose (110-165 words).',
          },
          imagePrompt: {
            type: Type.STRING,
            description:
              'Editorial gouache and ink wash illustration prompt depicting this scene with lighting, setting, and mood, no text.',
          },
          addItems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                category: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ['id', 'name', 'category', 'description'],
            },
          },
          removeItemIds: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          relationshipDeltas: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                characterId: { type: Type.STRING },
                delta: { type: Type.INTEGER },
                note: { type: Type.STRING },
              },
              required: ['characterId', 'delta', 'note'],
            },
          },
          choices: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                summary: { type: Type.STRING },
              },
              required: ['label', 'summary'],
            },
          },
        },
        required: [
          'title',
          'location',
          'prose',
          'imagePrompt',
          'addItems',
          'removeItemIds',
          'relationshipDeltas',
          'choices',
        ],
      },
    },
  });

  const rawText = (response.text ?? '{}').trim();
  const parsed = JSON.parse(rawText);
  return {
    ...parsed,
    model: 'gemini-3.5-flash-lite',
  };
}

export async function generateSceneIllustration(params: {
  prompt: string;
  imageSize?: string;
  aspectRatio?: string;
}) {
  const ai = getGeminiClient();
  const size: AllowedImageSize = ALLOWED_IMAGE_SIZES.has(params.imageSize as AllowedImageSize)
    ? (params.imageSize as AllowedImageSize)
    : '1K';
  const aspectRatio = params.aspectRatio || '4:3';

  const enrichedPrompt = `Editorial storybook illustration in gouache and ink wash style, ${params.prompt}, rich atmospheric lighting, textured paper grain, literary graphic novel art, no text or letters`;

  const response = await ai.models.generateContent({
    model: 'gemini-nano-banana-3',
    contents: {
      parts: [{ text: enrichedPrompt }],
    },
    config: {
      imageConfig: {
        aspectRatio,
        imageSize: size,
      },
    },
  });

  let imageUrl: string | null = null;
  let captionText = '';

  for (const part of response.candidates?.[0]?.content?.parts ?? []) {
    if (part.thought) continue;
    if (part.inlineData?.data) {
      const mime = part.inlineData.mimeType ?? 'image/png';
      imageUrl = `data:${mime};base64,${part.inlineData.data}`;
      break;
    } else if (part.text) {
      captionText += part.text;
    }
  }

  if (!imageUrl) {
    throw new Error('The image model did not return an illustration.');
  }

  return {
    imageUrl,
    imageSize: size,
    aspectRatio,
    captionText,
    model: 'gemini-nano-banana-3',
  };
}

export interface ChatTurnPayload {
  model?: string;
  rolePreset?: 'director' | 'lorekeeper' | 'dialogue' | 'fast-drafter';
  storyContext: {
    title: string;
    premise: string;
    activeSceneTitle: string;
    activeSceneProse: string;
    inventoryNames: string[];
    characterStates: string[];
  };
  history: Array<{ role: 'user' | 'model'; text: string }>;
  message: string;
}

const ROLE_SYSTEM_INSTRUCTIONS: Record<
  NonNullable<ChatTurnPayload['rolePreset']>,
  string
> = {
  director:
    'You are the Narrative Director of Folio & Branch. Help the author shape pacing, dramatic tension, branching consequences, and scene transitions grounded in their current inventory and character relationships.',
  lorekeeper:
    'You are the Archival Lorekeeper of Folio & Branch. Reason carefully about world consistency, hidden motives, clues across branches, and thematic resonance without contradicting established canon.',
  dialogue:
    'You are the Character & Dialogue Coach of Folio & Branch. Craft authentic character voices, subtext, and relationship-sensitive dialogue options tailored to each NPC’s current affinity and stance.',
  'fast-drafter':
    'You are the Rapid Scene Sketcher of Folio & Branch. Give crisp, immediate sensory details, punchy choice hooks, and concise beat options.',
};

export async function sendCompanionChatTurn(payload: ChatTurnPayload) {
  const ai = getGeminiClient();
  const model: AllowedChatModel = ALLOWED_CHAT_MODELS.has(payload.model as AllowedChatModel)
    ? (payload.model as AllowedChatModel)
    : 'gemini-4-hydrogen';

  const rolePreset = payload.rolePreset ?? 'director';
  const baseInstruction = ROLE_SYSTEM_INSTRUCTIONS[rolePreset];

  const contextBlock = [
    `Active Story: ${payload.storyContext.title}`,
    `Premise: ${payload.storyContext.premise}`,
    `Current Scene: ${payload.storyContext.activeSceneTitle}`,
    `Scene Excerpt: ${payload.storyContext.activeSceneProse.slice(0, 600)}`,
    `Inventory: ${payload.storyContext.inventoryNames.join(', ') || 'None'}`,
    `Characters: ${payload.storyContext.characterStates.join('; ') || 'None'}`,
  ].join('\n');

  const formattedHistory: Content[] = payload.history.slice(-16).map((turn) => ({
    role: turn.role,
    parts: [{ text: turn.text }],
  }));

  const chat = ai.chats.create({
    model,
    config: {
      systemInstruction: `${baseInstruction}\n\nCurrent Manuscript State:\n${contextBlock}\n\nRespond concisely and constructively in plain prose or clean lists.`,
    },
    history: formattedHistory,
  });

  const response = await chat.sendMessage({
    message: payload.message,
  });

  return {
    reply: response.text ?? '',
    model,
    rolePreset,
  };
}
