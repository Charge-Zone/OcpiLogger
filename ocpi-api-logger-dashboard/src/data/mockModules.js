export const baseModuleCatalogue = [
  { key: 'locations', label: 'Locations', icon: 'MapPin' },
  { key: 'sessions', label: 'Sessions', icon: 'Zap' },
  { key: 'commands', label: 'Commands', icon: 'Terminal' },
  { key: 'cdrs', label: 'CDRs', icon: 'Receipt' },
  { key: 'tariffs', label: 'Tariffs', icon: 'Tag' },
  { key: 'tokens', label: 'Tokens', icon: 'KeyRound' },
  { key: 'credentials', label: 'Credentials', icon: 'ShieldCheck' },
  { key: 'versions', label: 'Versions', icon: 'GitBranch' },
];

export const moduleCatalogue = [
  ...baseModuleCatalogue,
  { key: 'commands-emsp', label: 'Commands (eMSP)', icon: 'Terminal' },
  { key: 'sessions-emsp', label: 'Sessions (eMSP)', icon: 'Zap' },
  { key: 'emsp-cdrs', label: 'CDRs', icon: 'Receipt' },
  { key: 'cdrs-emsp', label: 'CDRs (eMSP)', icon: 'Receipt' },
];

// eMSP-role credentials log a differently-named CDR module in the source
// collection ("emsp-cdrs" vs "cdrs"). Keeping the mapping here means new
// per-role module names can be added without touching any component.
export function moduleKeyForCredential(baseKey, credential) {
  if (baseKey === 'cdrs' && credential?.role === 'eMSP') {
    return 'emsp-cdrs';
  }
  return baseKey;
}

export function moduleLabelForKey(key) {
  if (key === 'emsp-cdrs') return 'CDRs';
  if (key === 'cdrs-emsp') return 'CDRs (eMSP)';
  if (key === 'commands-emsp' || key === 'command-emsp') return 'Commands (eMSP)';
  if (key === 'sessions-emsp' || key === 'session-emsp') return 'Sessions (eMSP)';
  const found = moduleCatalogue.find((m) => m.key === key);
  return found ? found.label : key;
}

export function modulesForCredential(credential) {
  if (!credential) return [];
  return baseModuleCatalogue.map((m) => ({
    ...m,
    key: moduleKeyForCredential(m.key, credential),
  }));
}
