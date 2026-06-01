const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3000';

export interface StoneData {
  code?: string;
  categorie: string;
  designation: string;
  forme: string;
  type: string;
  stoneType?: string;
  palier?: number;
  qualite?: string;
  availableCarats: number;
  prixVenteG?: number;
  prixVenteP?: number;
}

export interface MaterialData {
  materialType: string;
  purity: string;
  color?: string;
  quantityGrams: number;
  costPerGram: number;
}

export interface AssignmentData {
  userId: number;
  type: 'gold' | 'stone';
  stoneType?: 'pierre' | 'lot';
  stoneId?: number;
  palier?: number;
  quantity: number;
}

export interface InventoryState {
  gold: number;
  stones: Record<string, number>;
}

export class ApiClient {
  private token: string = '';
  private baseUrl: string = BACKEND_URL;

  setToken(token: string) {
    this.token = token;
  }

  private async request(
    method: string,
    path: string,
    body?: any,
    useAuth: boolean = true
  ): Promise<any> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (useAuth && this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const options: RequestInit = {
      method,
      headers,
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${this.baseUrl}${path}`, options);

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`${method} ${path} failed: ${response.status} - ${error}`);
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }

  async login(username: string, password: string): Promise<{ token: string; user: any }> {
    const response = await this.request('POST', '/auth/login', { username, password }, false);
    if (response.access_token) {
      this.token = response.access_token;
    }
    return { token: response.access_token || response.token, user: response.user };
  }

  async getStones(): Promise<any[]> {
    return this.request('GET', '/stones');
  }

  async getStone(id: number): Promise<any> {
    return this.request('GET', `/stones/${id}`);
  }

  async createStone(data: StoneData): Promise<any> {
    return this.request('POST', '/stones', data);
  }

  async updateStone(id: number, data: Partial<StoneData>): Promise<any> {
    return this.request('PUT', `/stones/${id}`, data);
  }

  async deleteStone(id: number): Promise<void> {
    return this.request('DELETE', `/stones/${id}`);
  }

  async getMaterials(): Promise<any[]> {
    return this.request('GET', '/materials');
  }

  async getMaterial(id: number): Promise<any> {
    return this.request('GET', `/materials/${id}`);
  }

  async createMaterial(data: MaterialData): Promise<any> {
    return this.request('POST', '/materials', data);
  }

  async updateMaterial(id: number, data: Partial<MaterialData>): Promise<any> {
    return this.request('PUT', `/materials/${id}`, data);
  }

  async deleteMaterial(id: number): Promise<void> {
    return this.request('DELETE', `/materials/${id}`);
  }

  async assignInventory(data: AssignmentData): Promise<any> {
    return this.request('POST', '/inventory/assign', data);
  }

  async retrieveFromUser(data: { userId: number; type: 'gold' | 'stone'; stoneId?: number; quantity: number }): Promise<any> {
    return this.request('POST', '/inventory/retrieve', data);
  }

  async returnToInventory(data: { type: 'gold' | 'stone'; stoneType?: 'pierre' | 'lot'; palier?: number; quantity: number }): Promise<any> {
    return this.request('POST', '/inventory/return', data);
  }

  async useFromInventory(data: { type: 'gold' | 'stone'; stoneType?: 'pierre' | 'lot'; palier?: number; quantity: number }): Promise<any> {
    return this.request('POST', '/inventory/use', data);
  }

  async getUserInventory(userId: number): Promise<any[]> {
    const response = await this.request('GET', `/inventory/user/${userId}`);
    return response.data || response;
  }

  async getMyInventory(): Promise<any[]> {
    const response = await this.request('GET', '/inventory/my-inventory');
    return response.data || response;
  }

  async getInventorySummary(userId: number): Promise<any> {
    return this.request('GET', `/inventory/summary/${userId}`);
  }

  async getAvailableForAssignment(type: 'gold' | 'stone', stoneId?: number): Promise<number> {
    const params = stoneId ? `?type=${type}&stoneId=${stoneId}` : `?type=${type}`;
    return this.request('GET', `/inventory/available${params}`);
  }

  async getAdminInventory(): Promise<any[]> {
    return this.request('GET', '/inventory/admin-inventory');
  }

  async getUserGoldBalance(userId: number): Promise<number> {
    return this.request('GET', `/inventory/balance/gold/${userId}`);
  }

  async getUserStonesBalance(userId: number, stoneType?: string, palier?: number): Promise<any[]> {
    let params = '';
    if (stoneType) params += `stoneType=${stoneType}`;
    if (palier) params += (params ? '&' : '') + `palier=${palier}`;
    return this.request('GET', `/inventory/balance/stones/${userId}${params ? '?' + params : ''}`);
  }

  async getUsers(): Promise<any[]> {
    return this.request('GET', '/users');
  }

  async getUsersByRole(role: string): Promise<any[]> {
    return this.request('GET', `/users/role/${role}`);
  }

  async getProductionOrders(): Promise<any[]> {
    return this.request('GET', '/production-orders');
  }

  async createProductionOrder(data: any): Promise<any> {
    return this.request('POST', '/production-orders', data);
  }

  async getProductionOrder(id: number): Promise<any> {
    return this.request('GET', `/production-orders/${id}`);
  }

  async assignProductionOrder(orderId: number, craftsmanId: number): Promise<any> {
    return this.request('POST', `/production-orders/${orderId}/assign`, { craftsmanId });
  }

  async startProduction(orderId: number, userId: number, initialGoldWeight?: number): Promise<any> {
    return this.request('POST', `/production-orders/${orderId}/start`, { userId, initialGoldWeight });
  }

  async dispatchProduction(orderId: number, data: any): Promise<any> {
    return this.request('POST', `/production-orders/${orderId}/dispatch`, data);
  }

  async getPhaseHistory(orderId: number): Promise<any[]> {
    return this.request('GET', `/production-orders/${orderId}/history`);
  }

  async getMaterials(): Promise<any[]> {
    return this.request('GET', '/materials');
  }

  async getStones(): Promise<any[]> {
    return this.request('GET', '/stones');
  }

  async clearUserInventory(userId: number): Promise<void> {
    const inventory = await this.request('GET', `/inventory/user/${userId}`);
    for (const item of inventory) {
      if (item.id) {
        try {
          await this.request('DELETE', `/inventory/user/${userId}/item/${item.id}`);
        } catch {}
      }
    }
  }
}

export const api = new ApiClient();

export async function loginAsAdmin(): Promise<{ api: ApiClient; user: any }> {
  const adminApi = new ApiClient();
  const result = await adminApi.login('admin', 'admin123');
  return { api: adminApi, user: result.user };
}

export async function loginAsCraftsman(): Promise<{ api: ApiClient; user: any }> {
  const craftsmanApi = new ApiClient();
  const result = await craftsmanApi.login('bijoutier', 'bijoutier123');
  return { api: craftsmanApi, user: result.user };
}

export async function loginAsStoneSetter(): Promise<{ api: ApiClient; user: any }> {
  const stoneSetterApi = new ApiClient();
  const result = await stoneSetterApi.login('sertisseur', 'sertisseur123');
  return { api: stoneSetterApi, user: result.user };
}

export async function loginAsPolisher(): Promise<{ api: ApiClient; user: any }> {
  const polisherApi = new ApiClient();
  const result = await polisherApi.login('polisseur', 'polisseur123');
  return { api: polisherApi, user: result.user };
}

export function computeExpectedInventory(
  initial: number,
  operations: { type: 'assign' | 'retrieve' | 'return' | 'use'; quantity: number }[]
): number {
  let expected = initial;

  for (const op of operations) {
    switch (op.type) {
      case 'assign':
        expected += op.quantity;
        break;
      case 'retrieve':
      case 'use':
        expected -= op.quantity;
        break;
      case 'return':
        expected += op.quantity;
        break;
    }
  }

  return expected;
}

export function calculateUserInventoryFromOperations(
  initialState: InventoryState,
  operations: { type: 'assign' | 'retrieve' | 'return' | 'use'; resource: 'gold' | 'stone'; stoneType?: string; quantity: number }[]
): InventoryState {
  const result = { ...initialState };

  for (const op of operations) {
    if (op.resource === 'gold') {
      switch (op.type) {
        case 'assign':
          result.gold += op.quantity;
          break;
        case 'retrieve':
        case 'use':
          result.gold -= op.quantity;
          break;
        case 'return':
          result.gold += op.quantity;
          break;
      }
    } else if (op.resource === 'stone') {
      const key = op.stoneType || 'default';
      if (!result.stones[key]) result.stones[key] = 0;

      switch (op.type) {
        case 'assign':
          result.stones[key] += op.quantity;
          break;
        case 'retrieve':
        case 'use':
          result.stones[key] -= op.quantity;
          break;
        case 'return':
          result.stones[key] += op.quantity;
          break;
      }
    }
  }

  return result;
}

export async function cleanupTestData(
  adminApi: ApiClient,
  createdStones: number[],
  createdMaterials: number[]
): Promise<void> {
  for (const materialId of createdMaterials) {
    try {
      await adminApi.deleteMaterial(materialId);
    } catch (e) {
      console.log(`Failed to delete material ${materialId}:`, e);
    }
  }

  for (const stoneId of createdStones) {
    try {
      await adminApi.deleteStone(stoneId);
    } catch (e: any) {
      if (!e.message.includes('404')) {
        console.log(`Failed to delete stone ${stoneId}:`, e);
      }
    }
  }
}

export function logOperation(
  operation: string,
  initial: number,
  change: number,
  expected: number,
  actual: number
): void {
  const status = expected === actual ? '✓ PASS' : '✗ FAIL';
  console.log(`
=== ${operation} ===
  INITIAL: ${initial}
  CHANGE:  ${change > 0 ? '+' : ''}${change}
  EXPECTED: ${expected}
  ACTUAL:   ${actual}
  STATUS:   ${status}
  =========================`);
}
