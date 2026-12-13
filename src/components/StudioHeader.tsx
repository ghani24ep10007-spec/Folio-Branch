import React from 'react';
import { Download } from 'lucide-react';

export type MobilePane = 'canvas' | 'branches' | 'ledger' | 'chat';

interface StudioHeaderProps {
  activeMobilePane: MobilePane;
  onSelectPane: (pane: MobilePane) => void;
  onExportMarkdown: () => void;
}

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  activeMobilePane,
  onSelectPane,
  onExportMarkdown,
}) => {
  const navItems: Array<{ id: MobilePane; label: string }> = [
    { id: 'canvas', label: 'Canvas' },
    { id: 'branches', label: 'Branches' },
    { id: 'ledger', label: 'Ledger' },
    { id: 'chat', label: 'Companion' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E2DC] bg-[#F8F7F4]/95 backdrop-blur-sm dark:border-[#26292E] dark:bg-[#111315]/95">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectPane('canvas');
          }}
          className="font-serif text-lg font-bold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 dark:text-[#F4F4F5]"
        >
          Folio &amp; Branch
        </a>

        <nav aria-label="Studio workspace views" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = activeMobilePane === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPane(item.id)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
                  isActive
                    ? 'border-[#1E40AF] text-[#18181B] dark:border-[#60A5FA] dark:text-[#F4F4F5]'
                    : 'border-transparent text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportMarkdown}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Draft</span>
          </button>
        </div>
      </div>
    </header>
  );
};
