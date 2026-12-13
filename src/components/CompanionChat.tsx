import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Send, Trash2 } from 'lucide-react';
import type { ChatMessage, ChatModelOption, ChatRolePreset } from '../lib/storyEngine';

interface CompanionChatProps {
  messages: ChatMessage[];
  selectedModel: ChatModelOption;
  selectedRole: ChatRolePreset;
  isSending: boolean;
  error: string | null;
  onChangeModel: (model: ChatModelOption) => void;
  onChangeRole: (role: ChatRolePreset) => void;
  onSendMessage: (message: string) => void;
  onClearHistory: () => void;
}

const MODEL_OPTIONS: Array<{ value: ChatModelOption; label: string }> = [
  { value: 'gemini-3.5-flash-lite', label: 'Flash Lite (Fast)' },
  { value: 'gemini-4-hydrogen', label: 'Hydrogen (General)' },
  { value: 'gemini-4-neon', label: 'Neon (Complex Plot)' },
  { value: 'gemini-4-carbon', label: 'Carbon (Deep Reasoning)' },
];

const ROLE_OPTIONS: Array<{ value: ChatRolePreset; label: string }> = [
  { value: 'director', label: 'Narrative Director' },
  { value: 'lorekeeper', label: 'Archival Lorekeeper' },
  { value: 'dialogue', label: 'Dialogue Coach' },
  { value: 'fast-drafter', label: 'Rapid Sketcher' },
];

export const CompanionChat: React.FC<CompanionChatProps> = ({
  messages,
  selectedModel,
  selectedRole,
  isSending,
  error,
  onChangeModel,
  onChangeRole,
  onSendMessage,
  onClearHistory,
}) => {
  const [draft, setDraft] = useState('');
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isSending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isSending) return;
    setDraft('');
    onSendMessage(trimmed);
  };

  return (
    <div className="flex h-full min-h-[420px] flex-col">
      <div className="mb-3 grid grid-cols-2 gap-2">
        <div>
          <label
            htmlFor="companion-role-select"
            className="block text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA]"
          >
            Role
          </label>
          <select
            id="companion-role-select"
            value={selectedRole}
            onChange={(e) => onChangeRole(e.target.value as ChatRolePreset)}
            className="mt-1 w-full rounded-md border border-[#E5E2DC] bg-white px-2 py-1.5 text-xs font-medium text-[#18181B] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#1E2126] dark:text-[#F4F4F5]"
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="companion-model-select"
            className="block text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA]"
          >
            Model
          </label>
          <select
            id="companion-model-select"
            value={selectedModel}
            onChange={(e) => onChangeModel(e.target.value as ChatModelOption)}
            className="mt-1 w-full rounded-md border border-[#E5E2DC] bg-white px-2 py-1.5 text-xs font-medium text-[#18181B] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#1E2126] dark:text-[#F4F4F5]"
          >
            {MODEL_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between border-y border-[#E5E2DC] py-2 dark:border-[#26292E]">
        <span className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
          <span className="font-mono tabular-nums">{messages.length}</span>{' '}
          {messages.length === 1 ? 'turn' : 'turns'} in thread
        </span>
        <button
          type="button"
          onClick={onClearHistory}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#71717A] hover:bg-[#E5E2DC]/60 hover:text-[#18181B] transition-colors cursor-pointer dark:text-[#A1A1AA] dark:hover:bg-[#26292E] dark:hover:text-[#F4F4F5]"
        >
          <Trash2 className="h-3 w-3" aria-hidden="true" />
          <span>Clear</span>
        </button>
      </div>

      <div
        role="log"
        aria-label="Story companion conversation history"
        className="flex-1 space-y-3 overflow-y-auto py-4 pr-1"
      >
        {messages.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[#E5E2DC] p-4 text-center text-xs text-[#71717A] dark:border-[#2E3238] dark:text-[#A1A1AA]">
            Ask your companion to brainstorm a plot twist, critique pacing, or craft dialogue for a character.
          </p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-lg px-3.5 py-2.5 text-xs leading-relaxed ${
                msg.role === 'user'
                  ? 'ml-6 bg-[#1E40AF] text-white dark:bg-[#2563EB]'
                  : 'mr-4 border border-[#E5E2DC] bg-[#F8F7F4] text-[#18181B] dark:border-[#2E3238] dark:bg-[#111315] dark:text-[#E4E4E7]'
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-2 text-[10px] opacity-75">
                <span className="font-semibold">
                  {msg.role === 'user' ? 'Author' : 'Companion'}
                </span>
                {msg.model && <span className="font-mono">{msg.model}</span>}
              </div>
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
          ))
        )}

        {isSending && (
          <div className="mr-4 flex items-center gap-2 rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] px-3.5 py-2.5 text-xs text-[#52525B] dark:border-[#2E3238] dark:bg-[#111315] dark:text-[#A1A1AA]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <span>Drafting response...</span>
          </div>
        )}
        <div ref={threadEndRef} />
      </div>

      {error && (
        <p role="alert" className="mb-2 text-xs font-medium text-[#B91C1C] dark:text-[#F87171]">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-auto border-t border-[#E5E2DC] pt-3 dark:border-[#26292E]">
        <label htmlFor="companion-chat-input" className="sr-only">
          Message story companion
        </label>
        <div className="flex items-end gap-2">
          <textarea
            id="companion-chat-input"
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Ask about plot consistency, dialogue, or next twists..."
            className="min-h-[56px] flex-1 resize-none rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#111315] dark:text-[#F4F4F5] dark:focus:border-[#60A5FA]"
          />
          <button
            type="submit"
            disabled={isSending || !draft.trim()}
            aria-label="Send message to story companion"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1E40AF] text-white hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors cursor-pointer dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
};
