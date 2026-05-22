import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

const useInventoryStore = create(
  persist(
    (set, get) => ({
      // Global Dynamic Settings
      categories: [
        'Meats',
        'Veg',
        'Rice',
        'Spices',
        'Consumables',
        'Other',
        'Drinks',
        'Prepared Items'
      ],
      vendors: [
        'Costco',
        'Sam\'s Club',
        'Restaurant Depot',
        'Kroger',
        'HEB',
        'None'
      ],
      baseUnits: [
        'lbs',
        'oz',
        'each',
        'gallon',
        'quart'
      ],
      orderUnits: [
        'case',
        'pack',
        'box',
        'batch',
        'bag',
        'each'
      ],

      // Inventory Data
      items: [],
      shoppingList: [], 
      productionList: [],

      // Admin Management Actions
      addCategory: (category) => set((state) => ({ 
        categories: state.categories.includes(category) ? state.categories : [...state.categories, category] 
      })),
      deleteCategory: (category) => set((state) => ({
        categories: state.categories.filter((c) => c !== category)
      })),

      addVendor: (vendor) => set((state) => ({ 
        vendors: state.vendors.includes(vendor) ? state.vendors : [...state.vendors, vendor] 
      })),
      deleteVendor: (vendor) => set((state) => ({
        vendors: state.vendors.filter((v) => v !== vendor)
      })),

      addBaseUnit: (unit) => set((state) => ({ 
        baseUnits: state.baseUnits.includes(unit) ? state.baseUnits : [...state.baseUnits, unit] 
      })),
      deleteBaseUnit: (unit) => set((state) => ({
        baseUnits: state.baseUnits.filter((u) => u !== unit)
      })),

      addOrderUnit: (unit) => set((state) => ({ 
        orderUnits: state.orderUnits.includes(unit) ? state.orderUnits : [...state.orderUnits, unit] 
      })),
      deleteOrderUnit: (unit) => set((state) => ({
        orderUnits: state.orderUnits.filter((u) => u !== unit)
      })),

      // Item Management Actions
      addItem: (item) => set((state) => ({ 
        items: [...state.items, { ...item, id: uuidv4() }] 
      })),
      updateItem: (id, updatedItem) => set((state) => ({
        items: state.items.map((item) => item.id === id ? { ...item, ...updatedItem } : item)
      })),
      deleteItem: (id) => set((state) => ({
        items: state.items.filter((item) => item.id !== id),
        shoppingList: state.shoppingList.filter((sItem) => sItem.itemId !== id),
        productionList: state.productionList.filter((pItem) => pItem.itemId !== id)
      })),
      updateQuantity: (id, amount) => set((state) => ({
        items: state.items.map((item) => 
          item.id === id ? { ...item, quantity: item.quantity + amount } : item
        )
      })),

      // Cost Calculation
      calculateCost: (itemId) => {
        const state = get();
        const item = state.items.find(i => i.id === itemId);
        if (!item) return 0;

        if (item.type === 'raw') {
          return item.costPerOrderUnit / (item.orderUnitConversion || 1);
        }

        if (item.type === 'prepared' && item.recipe && item.recipe.length > 0) {
          let totalCost = 0;
          item.recipe.forEach(req => {
            const reqItem = state.items.find(i => i.id === req.ingredientId);
            if (reqItem) {
              const reqItemCostPerBase = reqItem.costPerOrderUnit / (reqItem.orderUnitConversion || 1);
              totalCost += reqItemCostPerBase * req.quantityUsed;
            }
          });
          return totalCost;
        }
        return 0;
      },

      // Shopping List Logic
      generateShoppingList: () => set((state) => {
        const newShoppingList = [...state.shoppingList];
        state.items.filter(i => i.type === 'raw').forEach(item => {
          if (item.quantity <= item.parLevel) {
            const exists = newShoppingList.find(s => s.itemId === item.id);
            if (!exists) {
              const deficit = item.parLevel - item.quantity;
              const orderQty = Math.ceil(deficit / item.orderUnitConversion) || 1;
              newShoppingList.push({
                id: uuidv4(),
                itemId: item.id,
                orderQty: orderQty,
                vendor: item.preferredVendor || 'None',
                dateAdded: new Date().toISOString()
              });
            }
          }
        });
        return { shoppingList: newShoppingList };
      }),
      addToShoppingList: (itemId, orderQty) => set((state) => {
        const item = state.items.find(i => i.id === itemId);
        if (!item) return state;
        return {
          shoppingList: [...state.shoppingList, {
            id: uuidv4(),
            itemId: item.id,
            orderQty: orderQty,
            vendor: item.preferredVendor || 'None',
            dateAdded: new Date().toISOString()
          }]
        };
      }),
      updateShoppingListItem: (id, updates) => set((state) => ({
        shoppingList: state.shoppingList.map(s => s.id === id ? { ...s, ...updates } : s)
      }), false),
      removeFromShoppingList: (id) => set((state) => ({
        shoppingList: state.shoppingList.filter(s => s.id !== id)
      })),

      // Receiving Logic
      receiveItem: (shoppingListId, actualQtyReceived, actualVendor, newCost) => set((state) => {
        const shoppingItem = state.shoppingList.find(s => s.id === shoppingListId);
        if (!shoppingItem) return state;

        const inventoryItem = state.items.find(i => i.id === shoppingItem.itemId);
        if (!inventoryItem) return state;

        const quantityToAdd = actualQtyReceived * inventoryItem.orderUnitConversion;

        return {
          items: state.items.map(item => {
            if (item.id === shoppingItem.itemId) {
              return { 
                ...item, 
                quantity: item.quantity + quantityToAdd,
                costPerOrderUnit: newCost > 0 ? newCost : item.costPerOrderUnit,
                preferredVendor: actualVendor !== 'None' ? actualVendor : item.preferredVendor
              };
            }
            return item;
          }),
          shoppingList: state.shoppingList.map(s => 
            s.id === shoppingListId ? { ...s, received: true, actualQtyReceived, actualVendor } : s
          )
        };
      }),
      clearCompletedShoppingList: () => set((state) => ({
        shoppingList: state.shoppingList.filter(s => !s.received)
      })),

      // Production Logic
      generateProductionList: () => set((state) => {
        const newProductionList = [...state.productionList];
        state.items.filter(i => i.type === 'prepared').forEach(item => {
          if (item.quantity <= item.parLevel) {
            const exists = newProductionList.find(p => p.itemId === item.id);
            if (!exists) {
              const deficit = item.parLevel - item.quantity;
              const batchesNeeded = Math.ceil(deficit / item.orderUnitConversion) || 1;
              newProductionList.push({
                id: uuidv4(),
                itemId: item.id,
                batches: batchesNeeded,
                dateAdded: new Date().toISOString()
              });
            }
          }
        });
        return { productionList: newProductionList };
      }),
      removeFromProductionList: (id) => set((state) => ({
        productionList: state.productionList.filter(p => p.id !== id)
      })),
      completeProductionBatch: (productionListId, batchesCompleted) => set((state) => {
        const prodItem = state.productionList.find(p => p.id === productionListId);
        if (!prodItem) return state;

        const preparedItem = state.items.find(i => i.id === prodItem.itemId);
        if (!preparedItem) return state;

        const quantityToAdd = batchesCompleted * preparedItem.orderUnitConversion;
        
        const deductions = {};
        if (preparedItem.recipe) {
          preparedItem.recipe.forEach(req => {
            deductions[req.ingredientId] = req.quantityUsed * batchesCompleted;
          });
        }

        return {
          items: state.items.map(item => {
            if (item.id === preparedItem.id) {
              return { ...item, quantity: item.quantity + quantityToAdd };
            }
            if (deductions[item.id]) {
              return { ...item, quantity: item.quantity - deductions[item.id] };
            }
            return item;
          }),
          productionList: state.productionList.filter(p => p.id !== productionListId)
        };
      }),
    }),
    {
      name: 'boudin-inventory-storage-v3', // Changed version to reset schema and use dynamic arrays
    }
  )
);

export default useInventoryStore;
