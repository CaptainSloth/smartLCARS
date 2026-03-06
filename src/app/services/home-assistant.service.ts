import { Injectable, OnDestroy } from '@angular/core';
import {
  createConnection,
  createLongLivedTokenAuth,
  subscribeEntities,
  callService,
  Connection,
  HassEntities
} from 'home-assistant-js-websocket';
import { BehaviorSubject, Subject } from 'rxjs';
import { AudioService } from './audio.service';

@Injectable({
  providedIn: 'root'
})
export class HomeAssistantService implements OnDestroy {
  private connection: Connection | null = null;
  private destroy$ = new Subject<void>();
  
  // Expose real-time entity states to the rest of the application
  public entities$ = new BehaviorSubject<HassEntities | null>(null);
  
  // Store the base URL and Registry Data
  public haBaseUrl: string = '';
  public areas$ = new BehaviorSubject<any[]>([]);
  public deviceRegistry$ = new BehaviorSubject<any[]>([]);
  public entityRegistry$ = new BehaviorSubject<any[]>([]);

  // Persistent Storage for the Command Grid
  public pinnedEntities$ = new BehaviorSubject<string[]>(this.loadPinnedEntities());
  
  // Real-time connection tracker
  public connectionStatus$ = new BehaviorSubject<'connected' | 'disconnected' | 'connecting'>('disconnected');

  constructor(private audioService: AudioService) {}

  // Read saved layout from local storage
    private loadPinnedEntities(): string[] {
      try {
        // SSR Guard
        if (typeof localStorage === 'undefined') return [];
  
        const stored = localStorage.getItem('lcars_command_grid');
        return stored ? JSON.parse(stored) : [];
      } catch (e) {
        console.warn('LCARS Mainframe: Memory core corrupted. Resetting grid.');
        return [];
      }
    }

  // Toggle pinning and save to local storage
  public togglePinEntity(entityId: string): void {
    let current = this.pinnedEntities$.getValue();
    if (current.includes(entityId)) {
      current = current.filter(id => id !== entityId);
    } else {
      current.push(entityId);
    }
    localStorage.setItem('lcars_command_grid', JSON.stringify(current));
    this.pinnedEntities$.next(current);
  }

  // Saves an entirely new reordered array from the Command Grid's Edit Mode
  updatePinnedEntities(newEntities: string[]): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('lcars_command_grid', JSON.stringify(newEntities));
      }
      this.pinnedEntities$.next(newEntities);
      this.audioService.playAction();
    } catch (e) {
      console.error('LCARS: Memory core write failure', e);
      this.audioService.playError();
    }
  }

  // Helper check
  public isPinned(entityId: string): boolean {
    return this.pinnedEntities$.getValue().includes(entityId);
  }

  /**
   * Initializes the WebSocket connection to Home Assistant.
   */
  async connect(haUrl: string, token: string): Promise<void> {
    this.connectionStatus$.next('connecting'); // Tell the UI we are trying
    
    try {
      // Extract http://IP:PORT from the ws:// URL to fix camera images
      this.haBaseUrl = haUrl.replace('ws://', 'http://').replace('wss://', 'https://').replace('/api/websocket', '');

      const auth = createLongLivedTokenAuth(haUrl, token);
      this.connection = await createConnection({ auth });
      
      // Subscribe to real-time state changes
      subscribeEntities(this.connection, (entities: HassEntities) => {
        this.entities$.next(entities);
      });

      // FIX: Use sendMessagePromise to fetch static registries, not subscriptions
      try {
        const areas = await this.connection.sendMessagePromise({ type: 'config/area_registry/list' });
        this.areas$.next(areas as any[]);

        // Fetch physical devices to map them to areas
        const devices = await this.connection.sendMessagePromise({ type: 'config/device_registry/list' });
        this.deviceRegistry$.next(devices as any[]);

        const registry = await this.connection.sendMessagePromise({ type: 'config/entity_registry/list' });
        this.entityRegistry$.next(registry as any[]);
      } catch (regError) {
        console.warn('LCARS Mainframe: Could not fetch sector registries.', regError);
      }
      
      console.log('LCARS Mainframe: Data link established.');
      this.connectionStatus$.next('connected'); // SUCCESS!
      
    } catch (error) {
      console.error('LCARS Mainframe: Connection failed.', error);
      this.connectionStatus$.next('disconnected'); // FAILURE!
    }
  }

  /**
   * Helper method to get all entities of a specific domain (e.g., 'climate', 'camera')
   * Returns an array of entities so they can be iterated over in the UI.
   */
  getEntitiesByDomain(domain: string): any[] {
    const currentEntities = this.entities$.getValue();
    if (!currentEntities) return [];

    return Object.keys(currentEntities)
      .filter(entityId => entityId.startsWith(`${domain}.`))
      .map(entityId => currentEntities[entityId]);
  }

  /**
   * Executes a Home Assistant service (e.g., turning on a light).
   */
  async executeCommand(domain: string, service: string, entityId: string, serviceData: any = {}): Promise<void> {
    if (!this.connection) {
      console.warn('Cannot execute command: No connection established.');
      return;
    }

    try {
      await callService(this.connection, domain, service, {
        entity_id: entityId,
        ...serviceData
      });
    } catch (error) {
      console.error(`Command failed: ${domain}.${service} on ${entityId}`, error);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.connection) {
      this.connection.close();
    }
  }
}
