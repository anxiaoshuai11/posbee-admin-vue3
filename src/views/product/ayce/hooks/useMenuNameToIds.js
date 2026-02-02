import { menu_list } from '@/api/modules/product';

/**
 * 菜单名称转ID映射 Hook
 * 用于根据菜单名称数组获取对应的菜单ID数组
 *
 * @param {Object} options 配置选项
 * @param {number} options.merchantId - 商户ID (必填)
 * @returns {Function} 返回一个函数，该函数接收菜单名称数组，返回对应的ID数组
 */
export default function useMenuNameToIds({ merchantId }) {
    let menuIdMap = null;
    let menuListCache = null;

    /**
     * 获取菜单ID映射
     * @param {Array<string>} menuNames - 选中的菜单名称数组
     * @returns {Promise<Object>} 返回 { menuIds: Array<string>, notFoundNames: Array<string> }
     */
    const getMenuIdsByName = async (menuNames = []) => {
        if (!merchantId) {
            throw new Error('商户ID不存在');
        }

        // 如果缓存不存在，则调用接口获取菜单列表
        if (!menuListCache || !menuIdMap) {
            try {
                const menuListRes = await menu_list({
                    merchantId: merchantId,
                    menuType: 1
                });

                menuListCache = menuListRes;
                menuIdMap = {};

                // 将菜单列表转换为 name -> id 的映射
                if (menuListRes && Array.isArray(menuListRes)) {
                    menuListRes.forEach((menu) => {
                        if (menu.name && menu.id) {
                            menuIdMap[menu.name] = menu.id;
                        }
                    });
                }
            } catch (error) {
                console.error('获取菜单列表失败:', error);
                throw new Error('获取菜单列表失败');
            }
        }

        // 根据选中的菜单名称获取对应的 id，并记录找不到的菜单名称
        const menuIds = [];
        const notFoundNames = [];

        menuNames.forEach((name) => {
            const id = menuIdMap[name];
            if (id != null) {
                menuIds.push(id);
            } else {
                notFoundNames.push(name);
            }
        });

        return {
            menuIds,
            notFoundNames
        };
    };

    /**
     * 清除缓存（用于刷新菜单列表）
     */
    const clearCache = () => {
        menuIdMap = null;
        menuListCache = null;
    };

    /**
     * 获取菜单列表（返回原始数据）
     */
    const getMenuList = async () => {
        if (!menuListCache) {
            if (!merchantId) {
                throw new Error('商户ID不存在');
            }
            menuListCache = await menu_list({
                merchantId: merchantId,
                menuType: 1
            });
            // 同时构建 name -> id 的映射，以便后续使用
            if (menuListCache && Array.isArray(menuListCache)) {
                menuIdMap = {};
                menuListCache.forEach((menu) => {
                    if (menu.name && menu.id) {
                        menuIdMap[menu.name] = menu.id;
                    }
                });
            }
        }
        return menuListCache;
    };

    /**
     * 根据菜单ID数组获取对应的菜单名称数组
     * @param {Array<number|string>} menuIds - 菜单ID数组
     * @returns {Promise<Array<string>>} 返回对应的菜单名称数组
     */
    const getMenuNamesById = async (menuIds = []) => {
        if (!merchantId) {
            throw new Error('商户ID不存在');
        }

        // 确保菜单列表已加载
        if (!menuListCache) {
            await getMenuList();
        }

        // 创建 ID -> name 的映射
        const idToNameMap = {};
        if (menuListCache && Array.isArray(menuListCache)) {
            menuListCache.forEach((menu) => {
                if (menu.id && menu.name) {
                    idToNameMap[menu.id] = menu.name;
                }
            });
        }

        // 根据ID数组获取对应的名称数组
        const menuNames = menuIds.map((id) => idToNameMap[id]).filter((name) => name != null);

        return menuNames;
    };

    return {
        getMenuIdsByName,
        clearCache,
        getMenuList,
        getMenuNamesById
    };
}
