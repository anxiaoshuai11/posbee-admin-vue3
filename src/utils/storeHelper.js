import cloneDeep from 'lodash/cloneDeep';
import $store from '../store/index';
import Vuex from 'vuex';
const TO_RESET_STORE_STATE_KEYS = []; // 需要清理的Key
const RESET_STORE_STATE_KEY = '__resetStoreState'; // 内部清理方法名

/**
 * store重置初始化，递归处理子模块，并把需要重置的key保存下来
 *
 * @param configData store数据
 * @param excludeNames 不清理的模块名，有些数据可能需要在注销时也不清理
 * @param parentModuleKey 模块名拼接，处理子模块
 * https://www.jianshu.com/p/4b0eabe613e4
 */
export function $createStoreWithResetHandler(configData, excludeNames = [], parentModuleKey = '') {
    const resetStoreKey = parentModuleKey ? `${parentModuleKey}/${RESET_STORE_STATE_KEY}` : RESET_STORE_STATE_KEY;
    TO_RESET_STORE_STATE_KEYS.push(resetStoreKey); // reset相关key存入数组中
    if (configData.modules) {
        Object.keys(configData.modules).forEach((moduleName) => {
            if (excludeNames.indexOf(moduleName) === -1) {
                const module = configData.modules[moduleName];
                const newParentModuleKey = parentModuleKey ? `${parentModuleKey}/${moduleName}` : moduleName;
                $createStoreWithResetHandler(module, excludeNames, newParentModuleKey);
            }
        });
    }
    if (configData.state) {
        configData.mutations = configData.mutations || {};
        configData.actions = configData.actions || {};
        if (!configData.mutations[RESET_STORE_STATE_KEY]) {
            const initialState = cloneDeep(configData.state);
            configData.mutations[RESET_STORE_STATE_KEY] = (state) => Object.assign(state, cloneDeep(initialState));
        }
        if (!configData.actions[RESET_STORE_STATE_KEY]) {
            configData.actions[RESET_STORE_STATE_KEY] = ({ commit }) => commit(RESET_STORE_STATE_KEY);
        }
    }
    return configData;
}
/**
 * 重置store方法
 *
 * @returns Promise
 */
export function $resetStoreState() {
    let resetKeyList = TO_RESET_STORE_STATE_KEYS.filter((key) => !!$store._actions[key]);
    // 需要重置的key已经存下来，循环key触发重置
    const resetResults = resetKeyList.map((resetKey) => {
        return $store.dispatch(resetKey);
    });
    return Promise.allSettled(resetResults);
}
/**
 * 包装store，方便使用
 *
 * @param configData
 * @param excludeNames
 * @returns {Store<unknown>}
 */
export function $wrapStore(configData, excludeNames = []) {
    return new Vuex.Store($createStoreWithResetHandler(configData, excludeNames));
}
/**
 * 导出$resetStoreState方法，方便使用
 * Vue.use(StoreHelper)
 */
export default {
    install: (Vue, options = {}) => Object.assign(Vue.prototype, { $resetStoreState })
};
