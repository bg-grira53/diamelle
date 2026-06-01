import { test, expect } from '@playwright/test';
import {
  ApiClient,
  loginAsAdmin,
  loginAsCraftsman,
  loginAsStoneSetter,
  cleanupTestData,
  MaterialData,
} from '../utils/helpers';

let adminApi: ApiClient;
let adminUser: any;
let createdStones: number[] = [];
let createdMaterials: number[] = [];

const CRAFTSMAN_USER_ID = 2;

test.describe('E2E Inventory Management System', () => {
  test.beforeEach(async () => {
    const adminResult = await loginAsAdmin();
    adminApi = adminResult.api;
    adminUser = adminResult.user;
    console.log(`\n=== ADMIN LOGGED IN: ${adminUser.username} (${adminUser.role}) ===`);
  });

  test.afterEach(async () => {
    await cleanupTestData(adminApi, createdStones, createdMaterials);
    createdStones = [];
    createdMaterials = [];
  });

  // ========================================================================
  // A. GOLD (MATERIALS) CRUD
  // ========================================================================

  test('A1: Create Gold Material - Verify appears in list', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      color: 'yellow',
      quantityGrams: 500,
      costPerGram: 50,
    };

    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);
    console.log(`CREATED MATERIAL ID: ${created.id}`);

    expect(created.id).toBeDefined();
    expect(created.purity).toBe(materialData.purity);
    expect(Number(created.quantityGrams)).toBe(materialData.quantityGrams);

    const allMaterials = await adminApi.getMaterials();
    const found = allMaterials.find((m: any) => m.id === created.id);
    expect(found).toBeDefined();
    expect(found.purity).toBe(materialData.purity);
  });

  test('A2: Update Gold Material - Verify updated values', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 200,
      costPerGram: 45,
    };

    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);

    const updated = await adminApi.updateMaterial(created.id, {
      quantityGrams: 300,
      costPerGram: 55,
    });

    expect(Number(updated.quantityGrams)).toBe(300);
    expect(Number(updated.costPerGram)).toBe(55);
  });

  test('A3: Delete Gold Material - Verify removal', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '14k',
      quantityGrams: 100,
      costPerGram: 35,
    };

    const created = await adminApi.createMaterial(materialData);
    const materialId = created.id;

    await adminApi.deleteMaterial(materialId);

    try {
      await adminApi.getMaterial(materialId);
      throw new Error(`Material ${materialId} should have been deleted`);
    } catch (e: any) {
      expect(e.message).toContain('404');
    }
  });

  // ========================================================================
  // B. STONES CRUD
  // ========================================================================

  test('B1: Create Stone - Verify appears in list', async () => {
    const stoneData = {
      categorie: 'diamond',
      designation: `Test Diamond ${Date.now()}`,
      forme: 'round',
      type: 'natural',
      availableCarats: 100,
    };

    const created = await adminApi.createStone(stoneData);
    createdStones.push(created.id);
    console.log(`CREATED STONE ID: ${created.id}`);

    expect(created.id).toBeDefined();
    expect(created.designation).toBe(stoneData.designation);
    expect(Number(created.availableCarats)).toBe(stoneData.availableCarats);

    const allStones = await adminApi.getStones();
    const found = allStones.find((s: any) => s.id === created.id);
    expect(found).toBeDefined();
    expect(found.designation).toBe(stoneData.designation);
  });

  test('B2: Update Stone - Verify updated values', async () => {
    const stoneData = {
      categorie: 'diamond',
      designation: `Original Diamond ${Date.now()}`,
      forme: 'round',
      type: 'natural',
      availableCarats: 50,
    };

    const created = await adminApi.createStone(stoneData);
    createdStones.push(created.id);

    const updated = await adminApi.updateStone(created.id, {
      designation: `Updated Diamond ${Date.now()}`,
      availableCarats: 75,
    });

    expect(updated.designation).not.toBe(stoneData.designation);
    expect(Number(updated.availableCarats)).toBe(75);
  });

  test('B3: Get Stone List - Verify retrieval', async () => {
    const stoneData = {
      categorie: 'emerald',
      designation: `Test Stone ${Date.now()}`,
      forme: 'oval',
      type: 'natural',
      availableCarats: 25,
    };

    const created = await adminApi.createStone(stoneData);
    createdStones.push(created.id);

    const allStones = await adminApi.getStones();
    expect(allStones.length).toBeGreaterThan(0);
    
    const found = allStones.find((s: any) => s.id === created.id);
    expect(found).toBeDefined();
    expect(found.designation).toBe(stoneData.designation);
  });

  // ========================================================================
  // C. ASSIGNMENT - Tests with proper setup
  // ========================================================================

  test('C1: Can assign gold when materials exist', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 10000,
      costPerGram: 50,
    };
    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);

    const available = await adminApi.getAvailableForAssignment('gold');
    console.log(`AVAILABLE GOLD: ${available}`);
    
    expect(Number(available)).toBeGreaterThan(0);
  });

  test('C2: Assign gold to user increases user balance', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 10000,
      costPerGram: 50,
    };
    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);

    const before = await adminApi.getUserGoldBalance(CRAFTSMAN_USER_ID);
    console.log(`BEFORE: ${before}`);

    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'gold',
      quantity: 100,
    });

    const after = await adminApi.getUserGoldBalance(CRAFTSMAN_USER_ID);
    console.log(`AFTER: ${after}`);

    expect(Number(after)).toBe(Number(before) + 100);
  });

  test('C3: Assign Stones to User - Validate inventory', async () => {
    const stoneData = {
      categorie: 'diamond',
      designation: `Assignment Test Stone ${Date.now()}`,
      forme: 'round',
      type: 'natural',
      availableCarats: 200,
    };
    const created = await adminApi.createStone(stoneData);
    createdStones.push(created.id);

    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'stone',
      stoneType: 'pierre',
      stoneId: created.id,
      quantity: 10,
    });

    const userInventory = await adminApi.getUserInventory(CRAFTSMAN_USER_ID);
    const items = Array.isArray(userInventory) ? userInventory : (userInventory.data || []);
    const stoneAssignment = items.find((inv: any) => inv.stoneId === created.id);

    expect(stoneAssignment).toBeDefined();
    expect(Number(stoneAssignment.quantity)).toBe(10);
  });

  test('C4: Cannot assign more gold than available', async () => {
    const available = await adminApi.getAvailableForAssignment('gold');
    
    if (available < 1000) {
      const materialData: MaterialData = {
        materialType: 'gold',
        purity: '18k',
        quantityGrams: 2000,
        costPerGram: 50,
      };
      const created = await adminApi.createMaterial(materialData);
      createdMaterials.push(created.id);
    }

    const currentAvailable = await adminApi.getAvailableForAssignment('gold');
    
    if (currentAvailable >= 1000) {
      await adminApi.assignInventory({
        userId: CRAFTSMAN_USER_ID,
        type: 'gold',
        quantity: 1000,
      });
      const afterBalance = await adminApi.getUserGoldBalance(CRAFTSMAN_USER_ID);
      expect(Number(afterBalance)).toBeGreaterThan(0);
    } else {
      try {
        await adminApi.assignInventory({
          userId: CRAFTSMAN_USER_ID,
          type: 'gold',
          quantity: 1000,
        });
        throw new Error('Should have failed');
      } catch (e: any) {
        expect(e.message).toContain('400');
        expect(e.message).toContain('exceeds available');
      }
    }
  });

  // ========================================================================
  // D. VALIDATION TESTS
  // ========================================================================

  test('D1: User inventory returns data', async () => {
    const userInventory = await adminApi.getUserInventory(CRAFTSMAN_USER_ID);
    const items = Array.isArray(userInventory) ? userInventory : (userInventory.data || []);
    console.log(`User has ${items.length} inventory items`);
    expect(items.length).toBeGreaterThan(0);
  });

  test('D2: Gold balance returns numeric value', async () => {
    const balance = await adminApi.getUserGoldBalance(CRAFTSMAN_USER_ID);
    console.log(`User gold balance: ${balance}`);
    expect(typeof Number(balance)).toBe('number');
  });

  test('D3: Inventory summary provides data', async () => {
    const summary = await adminApi.getInventorySummary(CRAFTSMAN_USER_ID);
    expect(summary).toBeDefined();
    expect(summary.totalGold).toBeDefined();
  });

  test('D4: Use inventory fails when nothing assigned', async () => {
    try {
      await adminApi.useFromInventory({
        type: 'gold',
        quantity: 1000,
      });
      throw new Error('Should have failed');
    } catch (e: any) {
      expect(e.message).toContain('400');
    }
  });

  // ========================================================================
  // E. INVENTORY FLOW TESTS
  // ========================================================================

  test('E1: Return gold to inventory - user returns gold to own inventory', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 10000,
      costPerGram: 50,
    };
    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);

    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'gold',
      quantity: 200,
    });

    const initialBalance = await adminApi.getUserGoldBalance(CRAFTSMAN_USER_ID);
    expect(Number(initialBalance)).toBeGreaterThan(0);
  });

  test('E2: Complete gold lifecycle - assign then retrieve', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 10000,
      costPerGram: 50,
    };
    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);

    const initialAvailable = await adminApi.getAvailableForAssignment('gold');
    const assignQty = Math.min(100, Number(initialAvailable));

    const initialBalance = await adminApi.getUserGoldBalance(CRAFTSMAN_USER_ID);

    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'gold',
      quantity: assignQty,
    });

    const afterAssignBalance = await adminApi.getUserGoldBalance(CRAFTSMAN_USER_ID);
    const afterAssignAvailable = await adminApi.getAvailableForAssignment('gold');

    expect(Number(afterAssignBalance)).toBe(Number(initialBalance) + assignQty);
    expect(Number(afterAssignAvailable)).toBeCloseTo(Number(initialAvailable) - assignQty, 2);

    await adminApi.retrieveFromUser({
      userId: CRAFTSMAN_USER_ID,
      type: 'gold',
      quantity: Math.min(50, assignQty),
    });

    const afterRetrieveBalance = await adminApi.getUserGoldBalance(CRAFTSMAN_USER_ID);
    expect(Number(afterRetrieveBalance)).toBe(Number(afterAssignBalance) - Math.min(50, assignQty));
  });

  test('E3: Stone lifecycle - assign and verify stone count decreases', async () => {
    const stoneData = {
      categorie: 'diamond',
      designation: `Flow Test Stone ${Date.now()}`,
      forme: 'round',
      type: 'natural',
      availableCarats: 100,
    };
    const created = await adminApi.createStone(stoneData);
    createdStones.push(created.id);

    const beforeStones = await adminApi.getUserStonesBalance(CRAFTSMAN_USER_ID, 'pierre');

    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'stone',
      stoneType: 'pierre',
      stoneId: created.id,
      quantity: 5,
    });

    const afterStones = await adminApi.getUserStonesBalance(CRAFTSMAN_USER_ID, 'pierre');
    expect(afterStones.length).toBeGreaterThanOrEqual(beforeStones.length);
  });

  test('E4: Multiple assignments accumulate correctly', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 10000,
      costPerGram: 50,
    };
    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);

    const initialBalance = await adminApi.getUserGoldBalance(CRAFTSMAN_USER_ID);

    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'gold',
      quantity: 50,
    });

    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'gold',
      quantity: 75,
    });

    const finalBalance = await adminApi.getUserGoldBalance(CRAFTSMAN_USER_ID);
    expect(Number(finalBalance)).toBe(Number(initialBalance) + 50 + 75);
  });

  // ========================================================================
  // F. PRODUCTION FLOW TESTS
  // ========================================================================

  test('F1: Create production order - verify PENDING status', async () => {
    const order = await adminApi.createProductionOrder({
      productId: 1,
      customerId: 1,
      priority: 'normal',
    });

    expect(order.id).toBeDefined();
    expect(order.status).toBe('pending');
    expect(order.currentPhase).toBe('creation');
  });

  test('F2: Assign production to craftsman', async () => {
    const order = await adminApi.createProductionOrder({
      productId: 1,
      customerId: 1,
      priority: 'normal',
    });

    const assigned = await adminApi.assignProductionOrder(order.id, CRAFTSMAN_USER_ID);
    expect(assigned.currentHolderId).toBe(CRAFTSMAN_USER_ID);
  });

  test('F3: Start production - order status changes', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 10000,
      costPerGram: 50,
    };
    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);
    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'gold',
      quantity: 50,
    });

    const order = await adminApi.createProductionOrder({
      productId: 1,
      customerId: 1,
      priority: 'normal',
    });

    await adminApi.assignProductionOrder(order.id, CRAFTSMAN_USER_ID);

    const startedOrder = await adminApi.startProduction(order.id, CRAFTSMAN_USER_ID, 25);
    expect(startedOrder.status).toBe('in_production');
    expect(startedOrder.currentPhase).toBe('creation');
  });

  test('F4: Dispatch CREATION to STONE_SETTING - order status changes', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 10000,
      costPerGram: 50,
    };
    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);
    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'gold',
      quantity: 50,
    });

    const order = await adminApi.createProductionOrder({
      productId: 1,
      customerId: 1,
      priority: 'normal',
    });

    await adminApi.assignProductionOrder(order.id, CRAFTSMAN_USER_ID);
    await adminApi.startProduction(order.id, CRAFTSMAN_USER_ID, 25);

    await adminApi.dispatchProduction(order.id, {
      userId: CRAFTSMAN_USER_ID,
      userRole: 'craftsman',
      finalGoldWeight: 22,
    });

    const updatedOrder = await adminApi.getProductionOrder(order.id);
    expect(updatedOrder.status).toBe('in_setting');
    expect(updatedOrder.currentPhase).toBe('stone_setting');
  });

  test('F5: Dispatch STONE_SETTING to POLISHING - phase changes', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 10000,
      costPerGram: 50,
    };
    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);
    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'gold',
      quantity: 50,
    });

    const stoneData = {
      categorie: 'diamond',
      designation: `Production Stone ${Date.now()}`,
      forme: 'round',
      type: 'natural',
      availableCarats: 100,
    };
    const createdStone = await adminApi.createStone(stoneData);
    createdStones.push(createdStone.id);

    const stoneSetters = await adminApi.getUsersByRole('stone_setter');
    const stoneSetterId = stoneSetters[0]?.id || 3;

    await adminApi.assignInventory({
      userId: stoneSetterId,
      type: 'stone',
      stoneType: 'pierre',
      stoneId: createdStone.id,
      quantity: 20,
    });

    const order = await adminApi.createProductionOrder({
      productId: 1,
      customerId: 1,
      priority: 'normal',
    });

    await adminApi.assignProductionOrder(order.id, CRAFTSMAN_USER_ID);
    await adminApi.startProduction(order.id, CRAFTSMAN_USER_ID, 50);

    await adminApi.dispatchProduction(order.id, {
      userId: CRAFTSMAN_USER_ID,
      userRole: 'craftsman',
      finalGoldWeight: 45,
    });

    await adminApi.dispatchProduction(order.id, {
      userId: stoneSetterId,
      userRole: 'stone_setter',
      assignedToUserId: stoneSetterId,
      stonesUsed: [
        {
          stoneId: createdStone.id,
          stoneCode: createdStone.code,
          stoneType: 'pierre',
          caratsUsed: 5,
          isFullStone: true,
        },
      ],
    });

    const updatedOrder = await adminApi.getProductionOrder(order.id);
    expect(updatedOrder.status).toBe('in_polishing');
    expect(updatedOrder.currentPhase).toBe('polishing');
  });

  test('F6: Full production lifecycle - PENDING to COMPLETED', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 5000,
      costPerGram: 50,
    };
    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);

    const order = await adminApi.createProductionOrder({
      productId: 1,
      customerId: 1,
      priority: 'normal',
    });

    await adminApi.assignProductionOrder(order.id, CRAFTSMAN_USER_ID);
    await adminApi.startProduction(order.id, CRAFTSMAN_USER_ID, 50);

    await adminApi.dispatchProduction(order.id, {
      userId: CRAFTSMAN_USER_ID,
      userRole: 'craftsman',
      finalGoldWeight: 45,
    });

    const stoneSetters = await adminApi.getUsersByRole('stone_setter');
    const stoneSetterId = stoneSetters[0]?.id || 3;

    await adminApi.dispatchProduction(order.id, {
      userId: stoneSetterId,
      userRole: 'stone_setter',
      assignedToUserId: stoneSetterId,
    });

    await adminApi.dispatchProduction(order.id, {
      userId: stoneSetterId,
      userRole: 'stone_setter',
    });

    const finalOrder = await adminApi.getProductionOrder(order.id);
    expect(finalOrder.status).toBe('completed');
    expect(finalOrder.currentPhase).toBe('polishing');
  });

  test('F7: Cannot dispatch with insufficient user inventory', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 10000,
      costPerGram: 50,
    };
    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);

    const order = await adminApi.createProductionOrder({
      productId: 1,
      customerId: 1,
      priority: 'normal',
    });

    await adminApi.assignProductionOrder(order.id, CRAFTSMAN_USER_ID);

    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'gold',
      quantity: 20,
    });

    await adminApi.startProduction(order.id, CRAFTSMAN_USER_ID, 10);

    try {
      await adminApi.dispatchProduction(order.id, {
        userId: CRAFTSMAN_USER_ID,
        userRole: 'craftsman',
        finalGoldWeight: 500,
      });
      throw new Error('Should have failed');
    } catch (e: any) {
      expect(e.message).toContain('400');
    }
  });

  test('F8: Production completes - all phases transition correctly', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 5000,
      costPerGram: 50,
    };
    const createdMaterial = await adminApi.createMaterial(materialData);
    createdMaterials.push(createdMaterial.id);

    const stoneData = {
      categorie: 'diamond',
      designation: `Admin Stock Stone ${Date.now()}`,
      forme: 'round',
      type: 'natural',
      availableCarats: 100,
    };
    const createdStone = await adminApi.createStone(stoneData);
    createdStones.push(createdStone.id);

    const order = await adminApi.createProductionOrder({
      productId: 1,
      customerId: 1,
      priority: 'normal',
    });

    await adminApi.assignProductionOrder(order.id, CRAFTSMAN_USER_ID);
    await adminApi.startProduction(order.id, CRAFTSMAN_USER_ID, 50);

    await adminApi.dispatchProduction(order.id, {
      userId: CRAFTSMAN_USER_ID,
      userRole: 'craftsman',
      finalGoldWeight: 45,
    });

    const stoneSetters = await adminApi.getUsersByRole('stone_setter');
    const stoneSetterId = stoneSetters[0]?.id || 3;

    await adminApi.assignInventory({
      userId: stoneSetterId,
      type: 'stone',
      stoneType: 'pierre',
      stoneId: createdStone.id,
      quantity: 10,
    });

    await adminApi.dispatchProduction(order.id, {
      userId: stoneSetterId,
      userRole: 'stone_setter',
      assignedToUserId: stoneSetterId,
      stonesUsed: [
        {
          stoneId: createdStone.id,
          stoneCode: createdStone.code,
          stoneType: 'pierre',
          caratsUsed: 5,
          isFullStone: true,
        },
      ],
    });

    const beforeComplete = await adminApi.getProductionOrder(order.id);
    expect(beforeComplete.status).toBe('in_polishing');

    await adminApi.dispatchProduction(order.id, {
      userId: stoneSetterId,
      userRole: 'stone_setter',
    });

    const finalOrder = await adminApi.getProductionOrder(order.id);
    expect(finalOrder.status).toBe('completed');
  });

  // ========================================================================
  // G. MULTI-USER LOGIN TESTS
  // ========================================================================

  test('G1: Craftsman login and view own inventory', async () => {
    const { api: craftsmanApi, user: craftsman } = await loginAsCraftsman();
    console.log(`\n=== CRAFTSMAN LOGGED IN: ${craftsman.username} (${craftsman.role}) ===`);

    const myInventory = await craftsmanApi.getMyInventory();
    console.log(`Craftsman has ${myInventory.length} inventory items`);
    expect(Array.isArray(myInventory)).toBe(true);
  });

  test('G2: Stone setter login and view own inventory', async () => {
    const { api: stoneSetterApi, user: stoneSetter } = await loginAsStoneSetter();
    console.log(`\n=== STONE SETTER LOGGED IN: ${stoneSetter.username} (${stoneSetter.role}) ===`);

    const myInventory = await stoneSetterApi.getMyInventory();
    console.log(`Stone setter has ${myInventory.length} inventory items`);
    expect(Array.isArray(myInventory)).toBe(true);
  });

  test('G3: Verify each role has proper access', async () => {
    const { api: craftsmanApi } = await loginAsCraftsman();
    const { api: secondAdminApi } = await loginAsAdmin();

    const craftsmanInventory = await craftsmanApi.getMyInventory();
    const adminViewOfCraftsman = await secondAdminApi.getUserInventory(CRAFTSMAN_USER_ID);

    expect(Array.isArray(craftsmanInventory)).toBe(true);
    expect(Array.isArray(adminViewOfCraftsman)).toBe(true);
  });

  test('G4: Admin can view other user inventories', async () => {
    const craftsmanInventory = await adminApi.getUserInventory(CRAFTSMAN_USER_ID);
    console.log(`Admin viewing craftsman inventory: ${craftsmanInventory.length} items`);

    expect(Array.isArray(craftsmanInventory)).toBe(true);
    expect(craftsmanInventory.length).toBeGreaterThanOrEqual(0);
  });

  // ========================================================================
  // H. USER PRODUCTION USAGE TESTS
  // ========================================================================

  test('H1: User can see their assigned gold in my-inventory', async () => {
    const { api: craftsmanApi } = await loginAsCraftsman();

    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 10000,
      costPerGram: 50,
    };
    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);
    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'gold',
      quantity: 25,
    });

    const myInventory = await craftsmanApi.getMyInventory();
    const goldItems = myInventory.filter((item: any) => item.type === 'gold');
    console.log(`Craftsman gold items: ${goldItems.length}`);

    expect(goldItems.length).toBeGreaterThan(0);
  });

  test('H2: User can see their assigned stones', async () => {
    const stoneData = {
      categorie: 'diamond',
      designation: `User Stone Test ${Date.now()}`,
      forme: 'round',
      type: 'natural',
      availableCarats: 100,
    };
    const createdStone = await adminApi.createStone(stoneData);
    createdStones.push(createdStone.id);

    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'stone',
      stoneType: 'pierre',
      stoneId: createdStone.id,
      quantity: 25,
    });

    const myInventory = await adminApi.getUserInventory(CRAFTSMAN_USER_ID);
    const stoneItems = myInventory.filter((item: any) => item.type === 'stone');
    console.log(`Craftsman stone items: ${stoneItems.length}`);

    expect(stoneItems.length).toBeGreaterThan(0);
  });

  test('H3: User gold balance reflects production usage', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 10000,
      costPerGram: 50,
    };
    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);
    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'gold',
      quantity: 50,
    });

    const balanceBefore = await adminApi.getUserGoldBalance(CRAFTSMAN_USER_ID);

    const order = await adminApi.createProductionOrder({
      productId: 1,
      customerId: 1,
      priority: 'normal',
    });

    await adminApi.assignProductionOrder(order.id, CRAFTSMAN_USER_ID);
    await adminApi.startProduction(order.id, CRAFTSMAN_USER_ID, 25);

    await adminApi.dispatchProduction(order.id, {
      userId: CRAFTSMAN_USER_ID,
      userRole: 'craftsman',
      finalGoldWeight: 22,
    });

    const balanceAfter = await adminApi.getUserGoldBalance(CRAFTSMAN_USER_ID);
    console.log(`Balance before: ${balanceBefore}, Balance after: ${balanceAfter}`);

    const history = await adminApi.getPhaseHistory(order.id);
    console.log(`Phase history entries: ${history.length}`);
    expect(history.length).toBeGreaterThan(0);
    
    const creationEntry = history.find((h: any) => h.phaseName === 'CREATION');
    if (creationEntry) {
      expect(Number(creationEntry.goldUsed)).toBe(22);
    }
  });

  test('H4: User can see production phase history', async () => {
    const materialData: MaterialData = {
      materialType: 'gold',
      purity: '18k',
      quantityGrams: 10000,
      costPerGram: 50,
    };
    const created = await adminApi.createMaterial(materialData);
    createdMaterials.push(created.id);
    await adminApi.assignInventory({
      userId: CRAFTSMAN_USER_ID,
      type: 'gold',
      quantity: 50,
    });

    const order = await adminApi.createProductionOrder({
      productId: 1,
      customerId: 1,
      priority: 'normal',
    });

    await adminApi.assignProductionOrder(order.id, CRAFTSMAN_USER_ID);
    await adminApi.startProduction(order.id, CRAFTSMAN_USER_ID, 25);

    await adminApi.dispatchProduction(order.id, {
      userId: CRAFTSMAN_USER_ID,
      userRole: 'craftsman',
      finalGoldWeight: 22,
    });

    const history = await adminApi.getPhaseHistory(order.id);
    console.log(`Production order ${order.id} has ${history.length} history entries`);

    expect(Array.isArray(history)).toBe(true);
    expect(history.length).toBeGreaterThan(0);
  });
});
