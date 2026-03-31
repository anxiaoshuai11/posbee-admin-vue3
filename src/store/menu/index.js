import i18n from '@/libs/i18n';
import { get_account_menu_permissions } from '@/api/modules/employee';

// Home 页面配置（前端写死，不包含在后端返回的数据中）
const HOME_MENU = {
    title: 'home',
    icon: require('../../assets/image/menus/home.svg'),
    activeIcon: require('../../assets/image/menus/home-active.svg'),
    route: 'home',
    resource: null,
    action: 'read',
    sort: 1
};

// Online 页面配置（前端写死，不包含在后端返回的数据中）
const ONLINE_MENU = {
    title: 'onlineMenu',
    icon: require('../../assets/image/menus/order.svg'),
    activeIcon: require('../../assets/image/menus/order-active.svg'),
    route: 'online',
    resource: null,
    action: 'read',
    sort: 2
};

export default {
    namespaced: true,
    state: {
        keepAliveList: ['sales-report', 'menu-meal-sale-report'],
        // 默认包含 home 和 online 页面，不依赖后端接口
        meuns: [HOME_MENU, ONLINE_MENU]
    },
    getters: {},
    mutations: {
        // UPDATE_CHAT_TAG(state, tag) {
        //     state.meuns[3].tag = tag
        // },
        SET_MENUS(state, menus) {
            // 将 home、online 页面放在最前面，然后拼接后端返回的菜单
            state.meuns = [HOME_MENU, ONLINE_MENU, ...menus];
        },
        PUSH_KEEP_ALIVE_LIST(state, routeName) {
            if (state.keepAliveList.includes(routeName)) {
                return;
            }
            state.keepAliveList.push(routeName);
        },
        REMOVE_KEEP_ALIVE_LIST(state, routeName) {
            state.keepAliveList = state.keepAliveList.filter((item) => item !== routeName);
        }
    },
    actions: {
        // 获取菜单列表
        async getMenuList({ commit, rootState }, { merchantId } = {}) {
            try {
                // 优先使用传入的参数，否则从 store 中获取
                const finalAccountId = rootState.user.userInfo?.userId;
                const finalMerchantId = merchantId || rootState.user.merchantDetail?.merchantId || rootState.user.userInfo?.merchantId;

                if (!finalAccountId || !finalMerchantId) {
                    console.warn('账号ID或商户ID不完整，无法获取菜单权限', { accountId: finalAccountId, merchantId: finalMerchantId });
                    return [];
                }

                const res = await get_account_menu_permissions({
                    accountId: finalAccountId,
                    merchantId: finalMerchantId
                });

                // 响应拦截器在 code === '200' 时返回 data.data（菜单数组），而不是整个响应对象
                // 所以 res 直接就是菜单数组
                if (res && Array.isArray(res) && res.length > 0) {
                    // 直接使用后端返回的菜单数据，按 sort 字段排序
                    const menus = [...res].sort((a, b) => (a.sort || 0) - (b.sort || 0));
                    commit('SET_MENUS', menus);
                    return menus;
                }
                console.warn('获取菜单权限列表失败，返回数据格式不正确', res);
                // 即使接口失败，也确保 home 页面存在
                commit('SET_MENUS', []);
                return [];
            } catch (error) {
                console.error('获取菜单权限列表失败:', error);
                return [];
            }
        }
    }
};
