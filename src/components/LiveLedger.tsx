import React, { useState } from 'react';
import { Backpack, Plus, Trash2, Users } from 'lucide-react';
import type { CharacterRelation, InventoryItem } from '../lib/storyEngine';

interface LiveLedgerProps {
  inventory: InventoryItem[];
  characters: CharacterRelation[];
  onAddManualItem: (item: { name: string; category: string; description: string }) => void;
  onRemoveManualItem: (itemId: string) => void;
}

function getTierStyles(affinity: number): { barClass: string; textClass: string } {
  if (affinity < 20) {
    return {
      barClass: 'bg-[#DC2626]',
      textClass: 'text-[#B91C1C] dark:text-[#F87171]',
    };
  }
  if (affinity < 40) {
    return {
      barClass: 'bg-[#D97706]',
      textClass: 'text-[#B45309] dark:text-[#FBBF24]',
    };
  }
  if (affinity < 65) {
    return {
      barClass: 'bg-[#52525B] dark:bg-[#71717A]',
      textClass: 'text-[#52525B] dark:text-[#A1A1AA]',
    };
  }
  return {
    barClass: 'bg-[#16A34A]',
    textClass: 'text-[#15803D] dark:text-[#4ADE80]',
  };
}

export const LiveLedger: React.FC<LiveLedgerProps> = ({
  inventory,
  characters,
  onAddManualItem,
  onRemoveManualItem,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState('Tool');
  const [itemDesc, setItemDesc] = useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    onAddManualItem({
      name: itemName.trim(),
      category: itemCategory,
      description: itemDesc.trim() || 'Added manually in studio.',
    });
    setItemName('');
    setItemDesc('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Live Inventory Section */}
      <section aria-label="Inventory tracker">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Backpack className="h-4 w-4 text-[#1E40AF] dark:text-[#60A5FA]" aria-hidden="true" />
            <h3 className="font-sans text-xs font-semibold tracking-wide text-[#52525B] dark:text-[#A1A1AA]">
              Inventory
            </h3>
            <span className="font-mono text-xs tabular-nums text-[#71717A] dark:text-[#71717A]">
              ({inventory.length})
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#1E40AF] hover:bg-[#1E40AF]/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 dark:text-[#93C5FD] dark:hover:bg-[#60A5FA]/10"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showAddForm ? 'Cancel' : 'Add Prop'}</span>
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddSubmit}
            className="mb-4 space-y-2.5 rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] p-3 dark:border-[#2E3238] dark:bg-[#111315]"
          >
            <div>
              <label htmlFor="manual-item-name" className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                Item name
              </label>
              <input
                id="manual-item-name"
                type="text"
                required
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g. Skeleton Key"
                className="mt-1 w-full rounded-md border border-[#E5E2DC] bg-white px-2.5 py-1.5 text-xs text-[#18181B] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#1A1D21] dark:text-[#F4F4F5]"
              />
            </div>

            <div>
              <label htmlFor="manual-item-category" className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                Category
              </label>
              <select
                id="manual-item-category"
                value={itemCategory}
                onChange={(e) => setItemCategory(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E5E2DC] bg-white px-2.5 py-1.5 text-xs text-[#18181B] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#1A1D21] dark:text-[#F4F4F5]"
              >
                <option value="Tool">Tool</option>
                <option value="Document">Document</option>
                <option value="Key">Key</option>
                <option value="Relic">Relic</option>
              </select>
            </div>

            <div>
              <label htmlFor="manual-item-desc" className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                Note
              </label>
              <input
                id="manual-item-desc"
                type="text"
                value={itemDesc}
                onChange={(e) => setItemDesc(e.target.value)}
                placeholder="Short utility or story note"
                className="mt-1 w-full rounded-md border border-[#E5E2DC] bg-white px-2.5 py-1.5 text-xs text-[#18181B] focus:border-[#1E40AF] focus:outline-none dark:border-[#2E3238] dark:bg-[#1A1D21] dark:text-[#F4F4F5]"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-md bg-[#1E40AF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer dark:bg-[#2563EB]"
            >
              Add to Inventory
            </button>
          </form>
        )}

        {inventory.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[#E5E2DC] p-4 text-center text-xs text-[#71717A] dark:border-[#2E3238] dark:text-[#A1A1AA]">
            No items carried yet. Choices and AI branches can award props or consume keys.
          </p>
        ) : (
          <ul className="divide-y divide-[#E5E2DC] border-y border-[#E5E2DC] dark:divide-[#26292E] dark:border-[#26292E]">
            {inventory.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-2 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {item.name}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                    {item.category} · <span className="font-mono tabular-nums">x{item.quantity}</span>
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#52525B] dark:text-[#D4D4D8]">
                    {item.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveManualItem(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="mt-0.5 rounded-md p-1.5 text-[#71717A] hover:bg-[#E5E2DC]/60 hover:text-[#B91C1C] transition-colors cursor-pointer dark:text-[#A1A1AA] dark:hover:bg-[#26292E] dark:hover:text-[#F87171]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Live Character Relationships Section */}
      <section aria-label="Character relationships tracker">
        <div className="mb-3 flex items-center gap-2">
          <Users className="h-4 w-4 text-[#1E40AF] dark:text-[#60A5FA]" aria-hidden="true" />
          <h3 className="font-sans text-xs font-semibold tracking-wide text-[#52525B] dark:text-[#A1A1AA]">
            Character Relationships
          </h3>
          <span className="font-mono text-xs tabular-nums text-[#71717A]">
            ({characters.length})
          </span>
        </div>

        <ul className="space-y-4">
          {characters.map((char) => {
            const styles = getTierStyles(char.affinity);
            return (
              <li
                key={char.id}
                className="border-b border-[#E5E2DC] pb-4 last:border-b-0 last:pb-0 dark:border-[#26292E]"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E2DC] bg-[#F1EFEA] font-serif text-xs font-bold text-[#18181B] dark:border-[#2E3238] dark:bg-[#1E2126] dark:text-[#F4F4F5]">
                    {char.monogram}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {char.name}
                      </span>
                      <span className={`text-xs font-semibold tabular-nums shrink-0 ${styles.textClass}`}>
                        {char.stance} · <span className="font-mono">{char.affinity}</span>
                      </span>
                    </div>
                    <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">{char.role}</p>

                    <div
                      aria-label={`${char.name} trust ${char.affinity} out of 100`}
                      className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E2DC] dark:bg-[#26292E]"
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${styles.barClass}`}
                        style={{ width: `${char.affinity}%` }}
                      />
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#52525B] dark:text-[#D4D4D8]">
                      {char.lastNote}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};
