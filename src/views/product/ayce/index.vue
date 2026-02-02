<template>
    <div class="d-flex flex-column flex-fill fit">
        <div class="w-100 mb-12">
            <SubTitle :title="$t('ayceManage')"></SubTitle>
        </div>
        <div class="default-card">
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex"></Tab>
            <!-- 启用AYCE自助餐模式 - 全局开关 -->
            <div v-if="activeIndex === AYCE_TAB_INDEX.ORDERING_RULES" class="p-20">
                <div class="d-flex align-items-center">
                    <div class="vertical-line mr-12"></div>
                    <label class="form-label mb-0 mr-12">{{ $t('enableAyceMode') }}</label>
                    <b-form-checkbox v-model="formData.enableAyceMode" switch @change="handleAyceModeChange"></b-form-checkbox>
                </div>
            </div>
        </div>

        <!-- 点餐规则 -->
        <div v-show="activeIndex === AYCE_TAB_INDEX.ORDERING_RULES">
            <!-- 点餐规则详细设置 - 仅在启用AYCE模式时显示 -->
            <div v-if="formData.enableAyceMode">
                <!-- 菜单授权 -->
                <MenuAuthorization ref="menuAuthorization" v-model="menuAuthData" @save="handleMenuAuthSave"></MenuAuthorization>

                <!-- POS端点餐限制 - 一期暂时不做 -->
                <!-- <PosOrderingRestriction v-model="formData.posRestrictionType" @save="handlePosRestrictionSave"></PosOrderingRestriction> -->

                <!-- 时长限制 -->
                <TimeLimit ref="timeLimit" v-model="timeLimitData" @save="handleTimeLimitSave"></TimeLimit>

                <!-- 订单限购设置 -->
                <OrderPurchaseLimit ref="orderPurchaseLimit" v-model="orderPurchaseLimitData" @save="handleOrderPurchaseLimitSave"></OrderPurchaseLimit>

                <!-- 购物车提交限制 -->
                <ShoppingCartSubmitLimit ref="shoppingCartSubmitLimit" v-model="shoppingCartSubmitLimitData" @save="handleShoppingCartSubmitLimitSave"></ShoppingCartSubmitLimit>
            </div>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import { get_ayce_config, save_ayce_enable, save_menu_auth, save_time_limit, save_order_limit, save_cart_limit } from '@/api/modules/ayce';
import MenuAuthorization from './components/MenuAuthorization.vue';
// 一期暂时不做
// import PosOrderingRestriction from './components/PosOrderingRestriction.vue';
import TimeLimit from './components/TimeLimit.vue';
import OrderPurchaseLimit from './components/OrderPurchaseLimit.vue';
import ShoppingCartSubmitLimit from './components/ShoppingCartSubmitLimit.vue';
import { mapTotalLimitModeFromBackend, mapModeFromBackend, mapScopeFromBackend, mapLimitTypeToMode, mapLimitMethodToScope, mapTotalLimitToMode, AYCE_TAB_INDEX } from '@/dictionary/ayceEnums';
import { convertToSeconds, convertSecondsToMinutes } from '@/utils/time';

export default {
    name: 'AyceManage',
    components: {
        MenuAuthorization,
        // 一期暂时不做
        // PosOrderingRestriction,
        TimeLimit,
        OrderPurchaseLimit,
        ShoppingCartSubmitLimit
    },
    data() {
        return {
            // Tab索引枚举，用于模板访问
            AYCE_TAB_INDEX: AYCE_TAB_INDEX,
            tabArr: [{ text: this.$t('orderingRules') }],
            activeIndex: AYCE_TAB_INDEX.ORDERING_RULES,
            formData: {
                enableAyceMode: false,
                posRestrictionType: 'strict' // 默认第2个选项
            },
            // 菜单授权数据
            menuAuthData: {
                menuAuthorization: false,
                requirePinMenus: []
            },
            // 时长限制数据
            timeLimitData: {
                enableTimeLimit: false,
                orderingDuration: null,
                countdownReminder: null
            },
            // 订单限购数据
            orderPurchaseLimitData: {
                enableOrderPurchaseLimit: false,
                totalQuantityLimitType: 'unlimited',
                totalQuantityLimitRule: 'byPerson',
                totalQuantityLimitValue: null,
                partialMealLimitRules: []
            },
            // 购物车提交限制数据
            shoppingCartSubmitLimitData: {
                enableShoppingCartSubmitLimit: false,
                shoppingCartSubmitLimit: {
                    submitRule: 'byTable', // 'byTable' | 'byPerson' 默认按桌限制
                    singleSubmitLimitType: 'allDishes', // 'allDishes' | 'unlimited'
                    singleSubmitQuantity: null, // 1-999
                    submitIntervalLimitType: 'unlimited', // 'limited' | 'unlimited'
                    submitInterval: null // 1-99
                }
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    created() {
        this.activeIndex = Number(this.$route.query.tab || AYCE_TAB_INDEX.ORDERING_RULES);
        // 初始化时获取AYCE配置
        this.loadAyceConfig();
    },
    methods: {
        // 处理菜单授权保存
        async handleMenuAuthSave(data) {
            // 提取 showSubmitLoading 和 skipValidation 标识
            const { showSubmitLoading, _skipValidation, menuIds, ...saveData } = data;
            const skipValidation = _skipValidation;

            // 如果是从保存按钮触发的（需要校验），调用子组件的校验方法
            if (!skipValidation) {
                const result = this.$refs.menuAuthorization?.validate();
                if (!result || !result.valid) {
                    // 子组件已经显示了错误信息，这里不需要再显示
                    return;
                }
            }

            if (!this.merchantDetail || !this.merchantDetail.merchantId) {
                this.$message.show({
                    title: '商户ID不存在',
                    icon: 'none',
                    variant: 'danger'
                });
                return;
            }

            try {
                showSubmitLoading && showSubmitLoading(true);
                // 调用接口保存
                await save_menu_auth({
                    merchantId: this.merchantDetail.merchantId,
                    enabled: saveData.menuAuthorization,
                    menuIds: menuIds || []
                });

                // 更新本地数据
                this.menuAuthData = { ...saveData };
                this.$message.success();
            } catch (error) {
            } finally {
                showSubmitLoading && showSubmitLoading(false);
            }
        },

        // 一期暂时不做
        // 处理POS端点餐限制保存
        // handlePosRestrictionSave(data) {
        //     this.formData.posRestrictionType = data;
        //     // TODO: 可以在这里统一处理数据同步
        // },

        // 处理时长限制保存
        async handleTimeLimitSave(data) {
            // 提取 showSubmitLoading 和 skipValidation 标识
            const { showSubmitLoading, _skipValidation, ...saveData } = data;
            const skipValidation = _skipValidation;

            // 如果是从保存按钮触发的（需要校验），调用子组件的校验方法
            if (!skipValidation) {
                const result = this.$refs.timeLimit?.validate();
                if (!result || !result.valid) {
                    this.$message.show({
                        title: result?.error || this.$t('validationFailed'),
                        icon: 'none',
                        variant: 'secondary'
                    });
                    return;
                }
            }

            if (!this.merchantDetail || !this.merchantDetail.merchantId) {
                this.$message.show({
                    title: '商户ID不存在',
                    icon: 'none',
                    variant: 'danger'
                });
                return;
            }

            try {
                showSubmitLoading && showSubmitLoading(true);
                // 将分钟转换为秒传给后端
                // 如果 countdownReminder 为空字符串或 null，传给后端 0，否则转换为秒
                const remindMinutes =
                    saveData.countdownReminder === '' || saveData.countdownReminder === null || saveData.countdownReminder === undefined ? 0 : convertToSeconds(saveData.countdownReminder, 'minute');
                await save_time_limit({
                    merchantId: this.merchantDetail.merchantId,
                    enabled: saveData.enableTimeLimit,
                    durationMinutes: convertToSeconds(saveData.orderingDuration, 'minute'),
                    remindMinutes: remindMinutes
                });

                // 更新本地数据
                this.timeLimitData = { ...saveData };
                this.$message.success();
            } catch (error) {
            } finally {
                showSubmitLoading && showSubmitLoading(false);
            }
        },

        // 处理订单限购设置保存
        async handleOrderPurchaseLimitSave(data) {
            // 提取 showSubmitLoading 和 skipValidation 标识
            const { showSubmitLoading, _skipValidation, ...saveData } = data;
            const skipValidation = _skipValidation;

            // 如果是从保存按钮触发的（需要校验），调用子组件的校验方法
            if (!skipValidation) {
                const result = this.$refs.orderPurchaseLimit?.validate();
                if (!result || !result.valid) {
                    // 子组件已经显示了错误信息，这里不需要再显示
                    return;
                }
            }

            if (!this.merchantDetail || !this.merchantDetail.merchantId) {
                this.$message.show({
                    title: '商户ID不存在',
                    icon: 'none',
                    variant: 'danger'
                });
                return;
            }

            try {
                showSubmitLoading && showSubmitLoading(true);
                // 构建请求数据
                const requestData = {
                    enabled: saveData.enableOrderPurchaseLimit,
                    merchantId: this.merchantDetail.merchantId
                };

                // AYCE一期不做：处理总份数限制
                // 默认传0（不限制总份数）
                requestData.totalLimitMode = 0;

                // 处理部分餐品限购设置
                // 后端新字段：itemLimitEnabled（布尔），表示是否设置餐品限购规则
                requestData.itemLimitEnabled = Boolean(saveData.partialMealLimitEnabled);

                // 处理部分餐品限购规则
                // 无论当前是否选择“设置餐品限购规则”，只要存在 partialMealLimitRules 都一并传给后端
                if (saveData.partialMealLimitRules && Array.isArray(saveData.partialMealLimitRules) && saveData.partialMealLimitRules.length > 0) {
                    requestData.itemLimits = saveData.partialMealLimitRules
                        .filter((rule) => rule && rule.quantity && rule.quantity > 0) // 过滤掉无效规则
                        .map((rule) => {
                            // 根据限制方式设置scopeId
                            let scopeId = null;
                            if (rule.items && rule.items.length > 0) {
                                const item = rule.items[0]; // 每个规则只包含一个菜品/分类
                                if (rule.limitMethod === 'byGroup') {
                                    // 按分组限购，传groupId
                                    scopeId = item.groupId || '';
                                } else if (rule.limitMethod === 'byMeal') {
                                    // 按菜品限购，传mealId
                                    scopeId = item.mealId || '';
                                }
                            }

                            // 确保所有必需字段都有值
                            if (!scopeId || !rule.quantity || rule.quantity <= 0) {
                                console.warn('无效的限购规则:', { rule, scopeId });
                                return null;
                            }

                            return {
                                limit: rule.quantity,
                                mode: mapLimitTypeToMode(rule.limitType), // 1=table(按桌限制), 2=person(按人数限制)
                                scope: mapLimitMethodToScope(rule.limitMethod), // 1=item(按菜品限购), 2=group(按分组限购)
                                scopeId: String(scopeId) // 确保 scopeId 是字符串类型
                            };
                        })
                        .filter((item) => item !== null); // 过滤掉 null 值

                    // 如果过滤后没有有效规则，则不传递 itemLimits
                    if (requestData.itemLimits.length === 0) {
                        console.warn('没有有效的限购规则，不传递 itemLimits');
                        delete requestData.itemLimits;
                    } else {
                        console.log('准备传递的 itemLimits:', requestData.itemLimits);
                    }
                }

                // 调用后端API保存订单限购设置
                await save_order_limit(requestData);

                // 不立即更新本地数据，避免触发子组件的watch循环
                // 数据已经在子组件中，不需要重新同步
                // 如果需要刷新，可以重新调用 loadAyceConfig()
                this.$message.success();
            } catch (error) {
            } finally {
                showSubmitLoading && showSubmitLoading(false);
            }
        },

        // 处理购物车提交限制保存
        async handleShoppingCartSubmitLimitSave(data) {
            // 提取 showSubmitLoading 和 skipValidation 标识
            const { showSubmitLoading, _skipValidation, ...saveData } = data;
            const skipValidation = _skipValidation;

            // 如果是从保存按钮触发的（需要校验），调用子组件的校验方法
            if (!skipValidation) {
                const result = this.$refs.shoppingCartSubmitLimit?.validate();
                if (!result || !result.valid) {
                    // 子组件已经显示了错误信息，这里不需要再显示弹窗
                    return;
                }
            }

            if (!this.merchantDetail || !this.merchantDetail.merchantId) {
                this.$message.show({
                    title: '商户ID不存在',
                    icon: 'none',
                    variant: 'danger'
                });
                return;
            }

            try {
                showSubmitLoading && showSubmitLoading(true);
                // 构建请求数据
                const requestData = {
                    enabled: saveData.enableShoppingCartSubmitLimit,
                    merchantId: this.merchantDetail.merchantId
                };

                // 购物车提交规则 mode: 1=table(按桌限制), 2=person(按人数限制), 3=tier(按阶梯限制)
                if (saveData.shoppingCartSubmitLimit.submitRule === 'byTable') {
                    requestData.mode = 1; // table
                } else if (saveData.shoppingCartSubmitLimit.submitRule === 'byPerson') {
                    requestData.mode = 2; // person
                } else if (saveData.shoppingCartSubmitLimit.submitRule === 'byTier') {
                    // 如果当前为阶梯模式，使用专用映射标记为阶梯模式
                    requestData.mode = 3;
                }

                // 无论当前选中哪个 submitRule，只要前端有 tiers 配置，都一并回传给后端用于回显/保存
                if (Array.isArray(saveData.shoppingCartSubmitLimit.tiers) && saveData.shoppingCartSubmitLimit.tiers.length > 0) {
                    requestData.tieredLimits = saveData.shoppingCartSubmitLimit.tiers.map((tier, index) => ({
                        // 后端字段名：maxPeople/minPeople
                        maxPeople: tier.max,
                        minPeople: tier.min,
                        // 提交间隔：后台以秒为单位存储，这里将前端的分钟转换为秒
                        submitIntervalMinutes: tier.submitIntervalLimitType === 'limited' ? convertToSeconds(tier.submitInterval, 'minute') || 0 : 0,
                        // 阶梯序号，从1开始
                        tierIndex: index + 1,
                        // 后端返回的唯一 id（数据库主键），如果存在则回传
                        id: tier.id ?? null,
                        // 回传对应档位的 configId（如果存在）
                        configId: tier.configId ?? null,
                        // 单次提交限制类型与顶层保持一致：1=all(全部菜品限制), 2=excludeOrderLimited(不限制)
                        totalOnceLimitType: tier.singleSubmitLimitType === 'allDishes' ? 1 : 2,
                        totalOnceLimitValue: tier.singleSubmitLimitType === 'allDishes' ? tier.singleSubmitQuantity || null : 0
                    }));
                }

                // 限制单次提交份数
                // totalOnceLimitType: 1=all(全部菜品限制), 2=excludeOrderLimited(不限制)
                if (saveData.shoppingCartSubmitLimit.singleSubmitLimitType === 'allDishes') {
                    // 全部菜品限制
                    requestData.totalOnceLimitType = 1; // all
                    requestData.totalOnceLimitValue = saveData.shoppingCartSubmitLimit.singleSubmitQuantity || null;
                } else if (saveData.shoppingCartSubmitLimit.singleSubmitLimitType === 'unlimited') {
                    // 不限制
                    requestData.totalOnceLimitType = 2; // excludeOrderLimited
                    requestData.totalOnceLimitValue = 0; // 不限制时默认传0
                }

                // 限制两次提交间隔
                // submitIntervalMinutes: 0为不限制，大于0设置限制规则（单位：秒）
                if (saveData.shoppingCartSubmitLimit.submitIntervalLimitType === 'limited') {
                    // 设置限制规则，将分钟转换为秒
                    requestData.submitIntervalMinutes = convertToSeconds(saveData.shoppingCartSubmitLimit.submitInterval, 'minute') || 0;
                } else {
                    // 不限制
                    requestData.submitIntervalMinutes = 0;
                }

                console.log('requestData', requestData);

                // 调用后端API保存购物车提交限制设置
                await save_cart_limit(requestData);

                // 更新本地数据
                this.shoppingCartSubmitLimitData = { ...saveData };
                this.$message.success();
            } catch (error) {
            } finally {
                showSubmitLoading && showSubmitLoading(false);
            }
        },

        // 处理AYCE模式切换
        async handleAyceModeChange(value) {
            if (!this.merchantDetail || !this.merchantDetail.merchantId) {
                console.error('商户ID不存在');
                // 恢复原来的值
                this.formData.enableAyceMode = !value;
                return;
            }
            try {
                await save_ayce_enable({
                    merchantId: this.merchantDetail.merchantId,
                    enabled: value
                });
                this.$message.success();
            } catch (error) {
                console.error('切换AYCE模式失败:', error);
                // 如果接口调用失败，恢复原来的值
                this.formData.enableAyceMode = !value;
            }
        },

        // 加载AYCE配置
        async loadAyceConfig() {
            if (!this.merchantDetail || !this.merchantDetail.merchantId) {
                return;
            }
            try {
                const res = await get_ayce_config({
                    merchantId: this.merchantDetail.merchantId
                });

                // 填充配置数据
                // 接口返回结构：{ code: "200", msg: "success", data: { ayceEnabled, menuAuth, cartLimit, orderLimit, timeLimit } }
                const config = res?.data || res?.config || res;
                if (config) {
                    // 设置总开关
                    if (config.ayceEnabled !== undefined) {
                        this.formData.enableAyceMode = config.ayceEnabled;
                    }

                    // 设置菜单授权
                    if (config.menuAuth) {
                        // 后端返回的是 menuIds（ID数组），子组件会自己加载菜单列表并转换
                        this.menuAuthData = {
                            menuAuthorization: config.menuAuth.enabled || false,
                            requirePinMenus: [],
                            menuIds: config.menuAuth.menuIds || [] // 传递菜单ID数组，子组件会转换为名称
                        };
                        // 通知子组件根据 menuIds 设置菜单名称
                        // 只需在下次 tick 调用子组件方法即可；如果子组件内部需要额外异步加载数据，建议子组件在准备好时通过事件通知父组件
                        this.$nextTick(() => {
                            this.$refs.menuAuthorization?.setMenuIds(config.menuAuth.menuIds || []);
                        });
                    }

                    // 设置时长限制
                    if (config.timeLimit) {
                        // 处理 remindMinutes：如果后端返回 0 或空字符串，前端显示为空字符串；如果是数字且大于0，转换为分钟；否则为 null
                        let countdownReminder = null;
                        if (config.timeLimit.remindMinutes === 0 || config.timeLimit.remindMinutes === '0' || config.timeLimit.remindMinutes === '') {
                            // 后端返回 0 表示未设置，前端显示为空字符串
                            countdownReminder = '';
                        } else if (config.timeLimit.remindMinutes) {
                            const minutes = convertSecondsToMinutes(config.timeLimit.remindMinutes);
                            // 如果转换后的分钟数为 0，也显示为空字符串
                            countdownReminder = minutes && minutes > 0 ? minutes : '';
                        }
                        this.timeLimitData = {
                            enableTimeLimit: config.timeLimit.enabled || false,
                            // durationMinutes/remindMinutes 后端以秒为单位存储，前端展示为分钟（向下取整）
                            orderingDuration: config.timeLimit.durationMinutes ? convertSecondsToMinutes(config.timeLimit.durationMinutes) : null,
                            countdownReminder: countdownReminder
                        };
                    }

                    // 设置订单限购
                    if (config.orderLimit) {
                        // 从 limitRules 中获取订单限购规则（ruleType === 1）
                        // limitRules 在 data 的根级别，包含所有限购规则
                        const allLimitRules = config.limitRules || [];
                        const orderLimitRules = allLimitRules.filter((rule) => rule.ruleType === 1);
                        this.orderPurchaseLimitData = this.parseOrderLimitConfig(config.orderLimit, orderLimitRules);
                    }

                    // 设置购物车提交限制
                    if (config.cartLimit) {
                        this.shoppingCartSubmitLimitData = this.parseCartLimitConfig(config.cartLimit);
                    }
                }
            } catch (error) {
                console.error('加载AYCE配置失败:', error);
            }
        },

        /**
         * 解析订单限购配置
         * @param {Object} orderLimit - 后端返回的订单限购配置
         * @param {Array} limitRules - 从 cartLimit.limitRules 中过滤出的订单限购规则（ruleType === 1）
         * @returns {Object} 前端使用的订单限购数据格式
         */
        parseOrderLimitConfig(orderLimit, limitRules = []) {
            const result = {
                enableOrderPurchaseLimit: orderLimit.enabled || false,
                totalQuantityLimitType: 'unlimited',
                totalQuantityLimitRule: 'byPerson',
                totalQuantityLimitValue: null,
                partialMealLimitRules: [],
                partialMealLimitEnabled: false // 是否设置餐品限购规则：true=设置，false=不设置
            };

            // 解析部分餐品限购设置
            // 后端字段：itemLimitEnabled (boolean)，后端保证该字段存在
            result.partialMealLimitEnabled = Boolean(orderLimit.itemLimitEnabled);

            // 解析总份数限制
            if (orderLimit.totalLimitMode !== null && orderLimit.totalLimitMode !== undefined) {
                const { limitType, limitRule } = mapTotalLimitModeFromBackend(orderLimit.totalLimitMode);
                result.totalQuantityLimitType = limitType;
                result.totalQuantityLimitRule = limitRule || 'byPerson';
                result.totalQuantityLimitValue = orderLimit.totalLimitValue || null;
            }

            // 解析部分餐品限购规则
            // 根据 limitRules 是否有值来判断：
            // - limitRules 为空或长度为0：部分餐品限购显示为"不设置餐品限购"（partialMealLimitRules = []）
            // - limitRules 有值：部分餐品限购显示为"设置餐品限购规则"（解析并设置 partialMealLimitRules）
            // limitRules 包含 groupName、menuName、itemName 等显示字段
            let itemLimits = [];
            if (limitRules && Array.isArray(limitRules) && limitRules.length > 0) {
                // 从 limitRules 中获取（ruleType === 1），包含完整的显示信息
                itemLimits = limitRules.map((rule) => ({
                    limit: rule.limitValue,
                    mode: rule.mode,
                    scope: rule.scope,
                    scopeId: rule.scopeId,
                    // 包含显示字段
                    groupName: rule.groupName,
                    menuName: rule.menuName,
                    itemName: rule.itemName
                }));
            }
            // 注意：如果 limitRules 为空，itemLimits 保持为空数组，这样 partialMealLimitRules 也为空数组
            // PartialMealLimit 组件会根据 partialMealLimitRules 是否为空来判断显示"设置餐品限购规则"还是"不设置餐品限购"

            if (itemLimits.length > 0) {
                result.partialMealLimitRules = itemLimits.map((itemLimit) => {
                    const limitType = mapModeFromBackend(itemLimit.mode);
                    const limitMethod = mapScopeFromBackend(itemLimit.scope);

                    // 构建前端需要的规则格式
                    const rule = {
                        limitType: limitType,
                        limitMethod: limitMethod,
                        quantity: itemLimit.limit || itemLimit.limitValue || null,
                        quantityDisplay: itemLimit.limit || itemLimit.limitValue ? String(itemLimit.limit || itemLimit.limitValue) : '',
                        items: []
                    };

                    // 根据 scope 和 limitRules 中的字段构建 items
                    // 优先使用 limitRules 中的 groupName、menuName、itemName 字段
                    if (itemLimit.scopeId) {
                        if (limitMethod === 'byGroup') {
                            // 按分组限购
                            const parts = [];
                            if (itemLimit.menuName) parts.push(itemLimit.menuName);
                            if (itemLimit.groupName) parts.push(itemLimit.groupName);
                            rule.items = [
                                {
                                    type: 'group',
                                    groupId: itemLimit.scopeId,
                                    id: itemLimit.scopeId,
                                    // 使用 limitRules 中的显示字段
                                    groupName: itemLimit.groupName,
                                    menuName: itemLimit.menuName,
                                    // 构建路径字符串，用于 formatItemPath 方法显示
                                    paths: parts.length > 0 ? parts.join(' > ') : ''
                                }
                            ];
                        } else if (limitMethod === 'byMeal') {
                            // 按菜品限购
                            const parts = [];
                            if (itemLimit.menuName) parts.push(itemLimit.menuName);
                            if (itemLimit.groupName) parts.push(itemLimit.groupName);
                            if (itemLimit.itemName) parts.push(itemLimit.itemName);
                            rule.items = [
                                {
                                    type: 'meal',
                                    mealId: itemLimit.scopeId,
                                    id: itemLimit.scopeId,
                                    // 使用 limitRules 中的显示字段
                                    mealName: itemLimit.itemName,
                                    groupName: itemLimit.groupName,
                                    menuName: itemLimit.menuName,
                                    // 构建路径字符串，用于 formatItemPath 方法显示
                                    paths: parts.length > 0 ? parts.join(' > ') : ''
                                }
                            ];
                        }
                    }

                    return rule;
                });
            }

            return result;
        },

        /**
         * 解析购物车提交限制配置
         * @param {Object} cartLimit - 后端返回的购物车提交限制配置
         * @returns {Object} 前端使用的购物车提交限制数据格式
         */
        parseCartLimitConfig(cartLimit) {
            const result = {
                enableShoppingCartSubmitLimit: cartLimit.enabled || false,
                shoppingCartSubmitLimit: {
                    submitRule: 'byTable', // 默认按桌限制
                    singleSubmitLimitType: 'allDishes', // 默认全部菜品限制
                    singleSubmitQuantity: null,
                    submitIntervalLimitType: 'unlimited', // 默认不限制
                    submitInterval: null
                }
            };

            // 解析购物车提交规则 mode: 1=table(按桌限制), 2=person(按人数限制)
            if (cartLimit.mode === 1) {
                result.shoppingCartSubmitLimit.submitRule = 'byTable';
            } else if (cartLimit.mode === 2) {
                result.shoppingCartSubmitLimit.submitRule = 'byPerson';
            }

            // 解析阶梯限制（tieredLimits）
            // 后端返回的结构示例（每项单位与顶层 submitIntervalMinutes 保持一致，使用秒）：{ maxPeople, minPeople, submitIntervalMinutes, tierIndex, totalOnceLimitType, totalOnceLimitValue }
            if (Array.isArray(cartLimit.tieredLimits) && cartLimit.tieredLimits.length > 0) {
                // 始终把 tieredLimits 映射为前端的 tiers（用于回显/保留数据）
                result.shoppingCartSubmitLimit.tiers = cartLimit.tieredLimits.map((tier) => {
                    const singleType = tier.totalOnceLimitType === 1 ? 'allDishes' : 'unlimited';
                    return {
                        // 前端显示使用 min/max
                        min: tier.minPeople !== undefined && tier.minPeople !== null ? tier.minPeople : tier.min || null,
                        max: tier.maxPeople !== undefined && tier.maxPeople !== null ? tier.maxPeople : tier.max || null,
                        // 单次提交限制类型：与顶层保持一致的映射
                        singleSubmitLimitType: singleType,
                        singleSubmitQuantity: tier.totalOnceLimitType === 1 ? tier.totalOnceLimitValue || null : null,
                        // 提交间隔：后端以秒为单位存储，转换为分钟展示
                        submitIntervalLimitType: !tier.submitIntervalMinutes ? 'unlimited' : 'limited',
                        submitInterval: convertSecondsToMinutes(tier.submitIntervalMinutes),
                        // 阶梯序号（供前端显示/排序）
                        tierIndex: tier.tierIndex || null,
                        // 后端返回的唯一 id（数据库主键），用于回传给后端标识档位
                        id: tier.id ?? null,
                        // 后端返回的 configId（用于保存时回传对应档位的 configId）
                        configId: tier.configId ?? null
                    };
                });

                // 仅当后端明确返回 mode === 3 时才展示为阶梯模式
                if (cartLimit.mode === 3) {
                    result.shoppingCartSubmitLimit.submitRule = 'byTier';
                }
            }

            // 解析单次提交限制类型
            // totalOnceLimitType: 1=all(全部菜品限制), 2=excludeOrderLimited(不限制), 3=partial(部分限制)
            if (cartLimit.totalOnceLimitType === 1) {
                // 全部菜品限制
                result.shoppingCartSubmitLimit.singleSubmitLimitType = 'allDishes';
                result.shoppingCartSubmitLimit.singleSubmitQuantity = cartLimit.totalOnceLimitValue || null;
            } else if (cartLimit.totalOnceLimitType === 2) {
                // 不限制
                result.shoppingCartSubmitLimit.singleSubmitLimitType = 'unlimited';
                result.shoppingCartSubmitLimit.singleSubmitQuantity = null;
            }
            // totalOnceLimitType === 3 的情况暂时不处理（部分限制）

            // 解析提交间隔
            // submitIntervalMinutes: 0为不限制，大于0设置限制规则（单位：秒，需要转换为分钟）
            if (cartLimit.submitIntervalMinutes === 0 || cartLimit.submitIntervalMinutes === null || cartLimit.submitIntervalMinutes === undefined) {
                // 不限制
                result.shoppingCartSubmitLimit.submitIntervalLimitType = 'unlimited';
                result.shoppingCartSubmitLimit.submitInterval = null;
            } else if (cartLimit.submitIntervalMinutes > 0) {
                // 设置限制规则，将秒转换为分钟（仅在分钟数大于0时展示）
                result.shoppingCartSubmitLimit.submitIntervalLimitType = 'limited';
                const minutes = convertSecondsToMinutes(cartLimit.submitIntervalMinutes);
                result.shoppingCartSubmitLimit.submitInterval = minutes && minutes > 0 ? minutes : null;
            }

            return result;
        }
    }
};
</script>

<style lang="scss" scoped>
.form-label {
    font-weight: 500;
    font-size: 16px;
    color: #333333;
}

.vertical-line {
    width: 4px;
    height: 20px;
    background-color: #695aff;
    border-radius: 2px;
}
</style>
