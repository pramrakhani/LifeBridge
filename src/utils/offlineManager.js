// Offline support utilities for LifeBridge app

import AsyncStorage from '@react-native-async-storage/async-storage';

const OFFLINE_CACHE_KEY = 'lifebridge_offline_cache';
const CACHE_EXPIRY_HOURS = 24;

export class OfflineManager {
  constructor() {
    this.cache = new Map();
    this.isOnline = true;
    this.pendingActions = [];
  }

  async initialize() {
    try {
      const cachedData = await AsyncStorage.getItem(OFFLINE_CACHE_KEY);
      if (cachedData) {
        const parsed = JSON.parse(cachedData);
        this.cache = new Map(parsed);
        this.cleanExpiredCache();
      }
    } catch (error) {
      console.error('Error initializing offline cache:', error);
    }
  }

  setOnlineStatus(isOnline) {
    this.isOnline = isOnline;
    if (isOnline && this.pendingActions.length > 0) {
      this.processPendingActions();
    }
  }

  async cacheData(key, data, expiryHours = CACHE_EXPIRY_HOURS) {
    const expiryTime = Date.now() + (expiryHours * 60 * 60 * 1000);
    const cacheItem = {
      data,
      timestamp: Date.now(),
      expiry: expiryTime,
    };
    
    this.cache.set(key, cacheItem);
    await this.saveCacheToStorage();
  }

  getCachedData(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }

  async getData(key, fetchFunction, cacheExpiryHours = CACHE_EXPIRY_HOURS) {
    // Try to get from cache first
    const cachedData = this.getCachedData(key);
    if (cachedData) {
      return cachedData;
    }

    // If online, fetch fresh data
    if (this.isOnline) {
      try {
        const freshData = await fetchFunction();
        await this.cacheData(key, freshData, cacheExpiryHours);
        return freshData;
      } catch (error) {
        console.error('Error fetching fresh data:', error);
        // Return stale cache if available
        return cachedData;
      }
    }

    // If offline and no cache, return empty/default data
    return this.getDefaultData(key);
  }

  getDefaultData(key) {
    const defaults = {
      users: [],
      jobs: [],
      stories: [],
      chats: [],
      notifications: [],
    };
    return defaults[key] || null;
  }

  async queueAction(action) {
    this.pendingActions.push({
      ...action,
      timestamp: Date.now(),
    });
    await this.savePendingActions();
  }

  async processPendingActions() {
    if (!this.isOnline || this.pendingActions.length === 0) return;

    const actions = [...this.pendingActions];
    this.pendingActions = [];

    for (const action of actions) {
      try {
        await action.execute();
      } catch (error) {
        console.error('Error processing pending action:', error);
        // Re-queue failed actions
        this.pendingActions.push(action);
      }
    }

    await this.savePendingActions();
  }

  async saveCacheToStorage() {
    try {
      const cacheArray = Array.from(this.cache.entries());
      await AsyncStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(cacheArray));
    } catch (error) {
      console.error('Error saving cache to storage:', error);
    }
  }

  async savePendingActions() {
    try {
      await AsyncStorage.setItem('pending_actions', JSON.stringify(this.pendingActions));
    } catch (error) {
      console.error('Error saving pending actions:', error);
    }
  }

  cleanExpiredCache() {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (now > item.expiry) {
        this.cache.delete(key);
      }
    }
  }

  async clearCache() {
    this.cache.clear();
    await AsyncStorage.removeItem(OFFLINE_CACHE_KEY);
  }

  getCacheStats() {
    return {
      size: this.cache.size,
      isOnline: this.isOnline,
      pendingActions: this.pendingActions.length,
    };
  }
}

export const offlineManager = new OfflineManager();
