/**
 * Browser-facing platform ports. The browser implementation remains the default:
 * these closures read live navigator/localStorage values just as the web game did.
 *
 * Desktop/mobile ports can be supplied later without duplicating game rules.
 * Do not use this module to change trainer control semantics or saved key names.
 */
export interface BluetoothPort {
 requestDevice(options: Record<string, unknown>): Promise<any>;
}

export interface ProgressStoragePort {
 getItem(key: string): string | null;
 setItem(key: string, value: string): void;
 removeItem(key: string): void;
}

export interface BrowserPlatformEnvironment {
 navigator?: { bluetooth?: BluetoothPort };
 localStorage?: ProgressStoragePort;
}

export interface GamePlatformPorts {
 bluetooth(): BluetoothPort | undefined;
 progressStorage(): ProgressStoragePort;
}

/**
 * Lazy by design: Web Bluetooth may become available after page setup, and the
 * module must be importable by Node tests without window or navigator globals.
 */
export function createBrowserPlatformPorts(
 environment: BrowserPlatformEnvironment = globalThis as unknown as BrowserPlatformEnvironment
): GamePlatformPorts {
 return {
  bluetooth: () => environment.navigator?.bluetooth,
  progressStorage: () => {
   const storage = environment.localStorage;
   if (!storage) throw new Error('Local progress storage unavailable');
   return storage;
  }
 };
}
