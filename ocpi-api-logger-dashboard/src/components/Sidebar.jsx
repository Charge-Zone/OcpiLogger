import { Settings } from 'lucide-react';
import CredentialSearch from './CredentialSearch';
import ModuleList from './ModuleList';

export default function Sidebar({
  credentials,
  selectedCredentialId,
  onSelectCredential,
  modules,
  selectedModuleKey,
  onSelectModule,
}) {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-bg-sidebar select-none">
      {/* Sidebar Header Title (Removed Logo) */}
      <div className="flex h-14 shrink-0 items-center px-5 border-b border-border/40">
        <span className="text-sm font-bold tracking-wider text-ink-primary uppercase">
          OCPI API Logger
        </span>
      </div>

      {/* Main Navigation Section (Direct modules & credential search without OPS/OCPI accordions) */}
      <div className="flex-1 overflow-y-auto py-2">
        <CredentialSearch
          credentials={credentials}
          selectedId={selectedCredentialId}
          onSelect={onSelectCredential}
        />

        <ModuleList
          modules={modules}
          selectedKey={selectedModuleKey}
          onSelect={onSelectModule}
          disabled={!selectedCredentialId}
        />
      </div>

      {/* Settings at Bottom of Sidebar */}
      <div className="border-t border-border/60 p-3">
        <button
          type="button"
          onClick={() => {}}
          className="group relative overflow-hidden flex w-full items-center gap-2.5 rounded-md px-3.5 py-2 text-sm font-medium text-ink-secondary hover:bg-bg-hover hover:text-white transition-all cursor-pointer"
        >
          <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#FF1E2D] origin-top scale-y-0 group-hover:scale-y-100 transition-transform duration-200" />
          <Settings className="h-4 w-4 text-ink-muted group-hover:text-white transition-colors" />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}
