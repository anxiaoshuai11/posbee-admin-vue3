/**
 *@author: Jarvan
 *@date: 2023-05-05 13:18:05
 *@description: 餐品(列表)
 *@param:
 */
import { meal_others_page, meal_notax_count } from '@/api/modules/product';
import $store from '../index.js';
export default {
    namespaced: true,
    state: {
        actionPopup: {
            visible: false,
            id: null,
            route: '',
            //关联的分组路径信息
            addMealPath: null,
            copy: false // 是否是复制按钮
        },
        //商家Id
        merchantId: null,
        //餐品列表
        mealList: [],
        //餐品总条数
        mealTotal: 0,
        //单个餐品id
        mealId: null,
        //选中餐品id数组
        mealIds: [],
        //选中餐品对象数组
        selectedMeals: [],
        //餐品详情
        mealDetail: {},
        //删除类型（1:单个 2:批量）
        deleteType: 1,
        //搜索餐品关键字
        mealKeyword: '',
        //选中的菜单名称
        selectedMenuName: '',
        //店内表头设置
        // tableColumns: [],
        //线上表头
        onlineTableColumns: [],
        //是否显示lunchHour
        showLH: false,
        //未设置税率餐品数量
        mealNotaxCount: 0,

        //查询餐品参数
        searchParams: {
            mealName: '',
            menuId: null,
            menuType: 1,
            orders: [
                { column: 'sort', asc: true },
                { column: 'id', asc: true }
            ],
            pagination: {
                pageSize: 25,
                pageNum: 1
            }
        },
        // 颜色码
        colorList: [
            '#DA704C',
            '#F8A73D',
            '#9EE068',
            '#45CB66',
            '#2CD3FB',
            '#3D92E4',
            '#F88ECF',
            '#908002',
            '#F4622D',
            '#BF755C',
            '#BA4BB4',
            '#F362BA',
            '#EE100B',
            '#2AA0C5',
            '#7C5BFF',
            '#403DE4',
            '#002A81',
            '#4A26DB',
            '#005F18',
            '#8240B2'
        ]
    },
    getters: {},
    mutations: {
        SET_ACTION_POPUP(state, actionPopup) {
            state.actionPopup = actionPopup;
        },
        SET_MERCHANT_ID(state, merchantId) {
            state.merchantId = merchantId;
        },
        SET_MEAL_LIST(state, mealList) {
            state.mealList = mealList;
        },
        SET_MEAL_TOTAL(state, mealTotal) {
            state.mealTotal = mealTotal;
        },
        SET_MEAL_ID(state, mealId) {
            state.mealId = mealId;
        },
        SET_MEAL_IDS(state, mealIds) {
            state.mealIds = mealIds;
        },
        SET_SELECTED_MEALS(state, selectedMeals) {
            state.selectedMeals = selectedMeals;
        },
        SET_MEAL_DETAIL(state, mealDetail) {
            state.mealDetail = mealDetail;
        },
        SET_DELETE_TYPE(state, deleteType) {
            state.deleteType = deleteType;
        },
        SET_MEAL_KEYWORD(state, mealKeyword) {
            state.mealKeyword = mealKeyword;
        },
        SET_SELECTED_MENU_NAME(state, selectedMenuName) {
            state.selectedMenuName = selectedMenuName;
        },
        // SET_TABLE_COLUMNS(state, tableColumns) {
        //     state.tableColumns = tableColumns;
        // },
        SET_ONLINE_TABLE_COLUMNS(state, onlineTableColumns) {
            state.onlineTableColumns = onlineTableColumns;
        },
        SET_MENU_TYPE(state, menuType) {
            state.menuType = menuType;
        },
        SET_SHOWLH(state, showLH) {
            state.showLH = showLH;
        },
        SET_MEAL_NOTAX_COUNT(state, mealNotaxCount) {
            state.mealNotaxCount = mealNotaxCount;
        },

        SET_SEARCH_PARAMS(state, searchParams) {
            for (let key in searchParams) {
                state.searchParams[key] = searchParams[key];
            }
        }
    },
    actions: {
        //餐品列表
        getMealList({ state, commit }) {
            return new Promise(async (resolve, reject) => {
                let data = {
                    condition: {
                        mealName: state.searchParams.mealName, //餐品名称
                        menuId: state.searchParams.menuId, //菜单id
                        menuType: state.searchParams.menuType, //菜单类型1、2、3、4
                        merchantId: $store.state.user.merchantDetail.merchantId
                    },
                    orders: state.searchParams.orders, //排序
                    ...state.searchParams.pagination, //翻页
                    searchCount: true
                };
                const groupType = $store.state.menuList.groupType;
                if (groupType === 2) data.condition.menuType = 5; //是否推荐分组 1是0否
                const res = await meal_others_page(data);
                if (res) {
                    commit('SET_MEAL_LIST', res.list || []);
                    commit('SET_MEAL_TOTAL', res.total);
                    $store.commit('menuList/SET_LIST_LOADING', false);
                    resolve(res);
                } else {
                    $store.commit('menuList/SET_LIST_LOADING', false);
                    reject();
                }
            });
        },
        //获取未设置税数量
        getMealNotaxCount({ state, commit }) {
            return new Promise(async (resolve, reject) => {
                const params = { merchantId: $store.state.user.merchantDetail.merchantId };
                const res = await meal_notax_count(params);
                commit('SET_MEAL_NOTAX_COUNT', res);
                resolve(res);
            });
        }
    }
};
