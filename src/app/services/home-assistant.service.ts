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
  public entityRegistry$ = new BehaviorSubject<any[]>([]);

  constructor() {}

  /**
   * Initializes the WebSocket connection to Home Assistant.
   */
  async connect(haUrl: string, token: string): Promise<void> {
    try {
      // Extract http://IP:PORT from the ws:// URL to fix camera images
      this.haBaseUrl = haUrl.replace('ws://', 'http://').replace('wss://', 'https://').replace('/api/websocket', '');

      const auth = createLongLivedTokenAuth(haUrl, token);
      this.connection = await createConnection({ auth });
      
      // Subscribe to real-time state changes
      subscribeEntities(this.connection, (entities: HassEntities) => {
        this.entities$.next(entities);
      });

      // Subscribe to Area and Entity lists for the new Sectors View via raw messages
      // as older versions of home-assistant-js-websocket might not export the helpers
      this.connection.subscribeMessage(
        (areas: any) => this.areas$.next(areas),
        { type: 'config/area_registry/list' }
      );

      this.connection.subscribeMessage(
        (entities: any) => this.entityRegistry$.next(entities),
        { type: 'config/entity_registry/list' }
      );
      
      console.log('LCARS Mainframe: Data link established.');
    } catch (error) {
      console.error('LCARS Mainframe: Connection failed.', error);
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
