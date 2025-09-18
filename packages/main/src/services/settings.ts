import ElectronStore from 'electron-store';

interface ElectronStoreInstance {
  get(_key: string): any;
  set(_key: string, _value: any): void;
}

interface Settings {
  theme: 'light' | 'dark';
  lastRepoPath?: string;
  windowBounds?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

let settings: ElectronStoreInstance | null = null;

function getStore(): ElectronStoreInstance {
  if (!settings) {
    settings = new ElectronStore({
      name: 'specagent-settings',
      projectName: 'specagent',
      defaults: {
        theme: 'light'
      }
    });
  }
  return settings;
}

export function getSettings(): Settings {
  const store = getStore();
  return {
    theme: store.get('theme'),
    lastRepoPath: store.get('lastRepoPath'),
    windowBounds: store.get('windowBounds')
  };
}

export function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  const store = getStore();
  store.set(key, value);
}

export function getSetting<K extends keyof Settings>(key: K): Settings[K] {
  const store = getStore();
  return store.get(key);
}
