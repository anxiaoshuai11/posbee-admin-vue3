// src/utils/printerStorage.js
class PrinterStorage {
    constructor() {
        this.dbName = 'PrinterDB';
        this.storeName = 'printerData';
        this.dbVersion = 4; // 每次修改结构时递增
        this.db = null;

        // 内存缓存
        this.cache = new Map(); // {type: {id: item}}

        // 批量操作队列
        this.operationQueue = [];
        this.isProcessingQueue = false;

        // 初始化
        this.initPromise = this.initDB();
    }

    async initDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = (event) => {
                console.error('IndexedDB open error:', event.target.error);
                reject(event.target.error);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(this.storeName)) {
                    const store = db.createObjectStore(this.storeName, { keyPath: 'id' });
                    store.createIndex('type', 'type', { unique: false });
                }
            };

            request.onsuccess = async (event) => {
                this.db = event.target.result;

                // 初始化内存缓存
                await this.loadAllDataToCache();

                // 设置自动关闭连接（可选）
                this.db.onversionchange = () => this.db.close();

                resolve(this.db);
            };
        });
    }

    async loadAllDataToCache() {
        if (!this.db) return;

        const transaction = this.db.transaction([this.storeName], 'readonly');
        const store = transaction.objectStore(this.storeName);
        const index = store.index('type');
        const request = index.openCursor();

        return new Promise((resolve) => {
            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    const type = cursor.value.type;
                    if (!this.cache.has(type)) {
                        this.cache.set(type, new Map());
                    }
                    this.cache.get(type).set(cursor.value.id, cursor.value);
                    cursor.continue();
                } else {
                    resolve();
                }
            };

            request.onerror = (event) => {
                console.error('Load cache error:', event.target.error);
                resolve();
            };
        });
    }

    async ready() {
        return this.initPromise;
    }

    // 获取列表 - 直接从内存缓存读取
    async getList(type) {
        await this.ready();
        if (this.cache.has(type)) {
            return Array.from(this.cache.get(type).values());
        }
        return [];
    }

    // 添加/移除项目 - 先更新内容，再异步持久化
    async pushOrRemoveItem(type, item) {
        await this.ready();

        // 验证item是否包含有效id
        if (!item || typeof item.id === 'undefined') {
            console.error('Invalid item for pushOrRemoveItem:', item);
            return Promise.reject(new Error('Item must have an id property'));
        }

        // 更新内存缓存
        if (!this.cache.has(type)) {
            this.cache.set(type, new Map());
        }
        const typeCache = this.cache.get(type);

        const operationType = typeCache.has(item.id) ? 'delete' : 'put';

        if (operationType === 'delete') {
            typeCache.delete(item.id);
        } else {
            typeCache.set(item.id, { ...item, type });
        }

        // 加入操作队列
        this.operationQueue.push({
            type: operationType,
            item: { ...item, type },
            id: item.id // 明确存储id
        });

        this.processQueue();
        return Promise.resolve();
    }

    async processQueue() {
        if (this.isProcessingQueue || this.operationQueue.length === 0) return;

        this.isProcessingQueue = true;

        try {
            await this.ready();

            // 合并操作并确保每个操作都有有效id
            const validOperations = this.operationQueue.filter((op) => op.id !== undefined && op.id !== null);

            // 按id分组，保留最后一次操作
            const operationMap = new Map();
            validOperations.forEach((op) => {
                operationMap.set(op.id, op);
            });

            this.operationQueue = [];

            // 执行批量操作
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);

            operationMap.forEach((op) => {
                try {
                    if (op.type === 'put') {
                        store.put(op.item);
                    } else if (op.type === 'delete') {
                        // 确保使用有效key进行删除
                        if (op.id !== undefined) {
                            store.delete(op.id);
                        }
                    }
                } catch (error) {
                    console.error('Operation failed:', op, error);
                }
            });

            await new Promise((resolve, reject) => {
                transaction.oncomplete = resolve;
                transaction.onerror = (event) => {
                    console.error('Transaction error:', event.target.error);
                    // 不reject，避免中断队列处理
                    resolve();
                };
            });
        } catch (error) {
            console.error('Process queue error:', error);
        } finally {
            this.isProcessingQueue = false;

            // 检查是否有新操作加入
            if (this.operationQueue.length > 0) {
                setTimeout(() => this.processQueue(), 0);
            }
        }
    }

    // 清空类型数据
    async clearType(type) {
        await this.ready();

        // 更新内存缓存
        if (this.cache.has(type)) {
            this.cache.get(type).clear();
        }

        // 加入操作队列
        this.operationQueue.push({
            type: 'clear',
            item: { type }
        });

        this.processQueue();
        return Promise.resolve();
    }
}

// 导出单例
export const printerStorage = new PrinterStorage();
