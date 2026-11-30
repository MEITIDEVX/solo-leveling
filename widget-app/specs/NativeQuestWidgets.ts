import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  getState(): Promise<string>;
  selectQuest(taskId: string): Promise<string>;
  openGame(): Promise<void>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeQuestWidgets');
