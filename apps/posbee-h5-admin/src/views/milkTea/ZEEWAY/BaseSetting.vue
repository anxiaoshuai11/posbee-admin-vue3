<template>
    <div class="base-setting">
        <!-- 奶茶机对接开关 -->
        <div class="switch-row">
            <span class="label">{{ $t('enAbleBubble') }}</span>
            <b-form-checkbox v-model="isEnable" v-permiss="$route.name" name="check-button" switch inline @change="switchChange" :value="1" :unchecked-value="0"></b-form-checkbox>
        </div>
        <!-- 对接说明 -->
        <div class="desc" v-show="isEnable == 1">
            <div class="desc-title">{{ $t('setupInstructions') }}</div>
            <ol>
                <li>1、{{ $t('setupInstructionsZEEWAYTip1') }}</li>
                <li>2、{{ $t('setupInstructionsZEEWAYTip2') }}</li>
                <li>3、{{ $t('setupInstructionsZEEWAYTip3') }}</li>
                <li>
                    4、{{ $t('setupInstructionsZEEWAYTip4') }}
                    <a href="javascript:;" class="to-setting" @click="goSetting">{{ $t('goSetting') }}</a>
                </li>
            </ol>
        </div>

        <!-- 奶茶机口味设置 -->
        <div class="flavor-settings" v-show="isEnable == 1">
            <div class="settings-title">{{ $t('modifierSetting') }}</div>

            <!-- 标签页 -->
            <b-tabs v-model="activeTab" class="flavor-tabs">
                <b-tab>
                    <template #title>
                        <span class="required">*</span>
                        {{ $t('iceLevel') }}
                    </template>
                </b-tab>
                <b-tab>
                    <template #title>
                        <span class="required">*</span>
                        {{ $t('sugarLevel') }}
                    </template>
                </b-tab>
                <b-tab :title="$t('sideDishLevel')"></b-tab>
            </b-tabs>

            <!-- 根据tab显示对应表格 -->
            <div class="table-section">
                <!-- 冰度对应表 -->
                <div v-if="activeTab === 0">
                    <FlavorGroupTable
                        :list="iceList"
                        :thirdHeaderText="$t('iceId')"
                        :tipText="langReplace($t('mustChooseGroups'), [5])"
                        @select="selectIce"
                        @remove-group="(id) => removeGroup('ice', id)"
                    />
                </div>

                <!-- 甜度对应表 -->
                <div v-if="activeTab === 1">
                    <FlavorGroupTable
                        :list="sugarList"
                        :thirdHeaderText="$t('sugarId')"
                        :tipText="langReplace($t('mustChooseGroups'), [5])"
                        @select="selectSugar"
                        @remove-group="(id) => removeGroup('sugar', id)"
                    />
                </div>

                <!-- 小料对应表 -->
                <div v-if="activeTab === 2">
                    <FlavorGroupTable
                        :list="toppingList"
                        :thirdHeaderText="$t('sidedishId')"
                        :tipText="langReplace($t('mustChooseGroups'), [10])"
                        @select="selectTopping"
                        @remove-group="(id) => removeGroup('topping', id)"
                    />
                </div>
            </div>
            <!-- 保存按钮 -->
            <div class="save-section">
                <b-button variant="primary" @click="saveSettings">{{ $t('save') }}</b-button>
            </div>
        </div>

        <!-- 多选选择器 -->
        <FlavorSelector
            ref="flavorSelector"
            :type="currentSelectorType"
            :maxCount="maxSelectCount"
            :selectedItems="getCurrentSelectedItems()"
            @confirm="handleSelectorConfirm"
            @cancel="handleSelectorCancel"
        />

        <!-- 确认关闭弹窗 -->
        <Modal v-model="closeSwitchVisible" ref="closeSwitch" :title="$t('confirmRemind')" :confirm-text="$t('confirmBtn')" :cancel-text="$t('cancel')" @confirm="switchConfirm" @cancel="switchCancel">
            <div class="confirm-text">
                {{ $t('closeSwitchTip') }}
            </div>
        </Modal>
    </div>
</template>
<script>
import draggable from 'vuedraggable';
import FlavorSelector from './FlavorSelector.vue';
import FlavorGroupTable from './FlavorGroupTable.vue';
import { mapState } from 'vuex';
import { update_milk_tea_setting_status, update_milk_tea_ice_setting, update_milk_tea_sugar_setting, update_milk_tea_topping_setting } from '@/api/modules/bubble';

export default {
    name: 'BaseSetting',
    components: {
        FlavorSelector,
        draggable,
        FlavorGroupTable
    },
    props: {
        defaultValue: {
            type: Object,
            default: () => {}
        },
        statusInfo: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        return {
            isEnable: 1, // 使用布尔值
            activeTab: 0, // 当前激活的标签页 (0: 冰度, 1: 甜度, 2: 小料)
            iceList: [], // 冰度列表
            sugarList: [], // 甜度列表
            toppingList: [], // 小料列表
            currentSelectorType: 'ice', // 当前选择器类型
            maxSelectCount: 5, // 最大选择数量
            closeSwitchVisible: false, // 关闭开关确认弹窗
            codeErrors: {}, // 编码错误状态
            dragContext: null,
            isDragging: false,
            isInitializingList: false,
            hasUnsavedChanges: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        iceGroupedList() {
            const groups = new Map();
            this.iceList.forEach((item) => {
                if (!groups.has(item.groupId)) {
                    groups.set(item.groupId, { groupId: item.groupId, groupName: item.groupName, items: [] });
                }
                groups.get(item.groupId).items.push(item);
            });
            return Array.from(groups.values());
        },
        sugarGroupedList() {
            const groups = new Map();
            this.sugarList.forEach((item) => {
                if (!groups.has(item.groupId)) {
                    groups.set(item.groupId, { groupId: item.groupId, groupName: item.groupName, items: [] });
                }
                groups.get(item.groupId).items.push(item);
            });
            return Array.from(groups.values());
        },
        toppingGroupedList() {
            const groups = new Map();
            this.toppingList.forEach((item) => {
                if (!groups.has(item.groupId)) {
                    groups.set(item.groupId, { groupId: item.groupId, groupName: item.groupName, items: [] });
                }
                groups.get(item.groupId).items.push(item);
            });
            return Array.from(groups.values());
        }
    },
    watch: {
        defaultValue: {
            handler(newVal) {
                if (newVal) {
                    this.loadData();
                }
            },
            immediate: true
        },
        iceList: {
            deep: true,
            handler() {
                this.handleListChange();
            }
        },
        sugarList: {
            deep: true,
            handler() {
                this.handleListChange();
            }
        },
        toppingList: {
            deep: true,
            handler() {
                this.handleListChange();
            }
        }
    },
    methods: {
        // 开关变化处理
        switchChange() {
            if (this.isEnable) {
                const canEnable = this.ensureExclusiveMachine();
                if (!canEnable) {
                    this.isEnable = 0;
                    return;
                }
                this.switchConfirm();
            } else {
                this.closeSwitchVisible = true;
            }
        },

        // 确认开关
        switchConfirm() {
            this.closeSwitchVisible = false;
            const data = {
                merchantId: this.merchantDetail.merchantId,
                machineType: 2, // ZEEWAY
                isOpen: this.isEnable ? 1 : 0,
                qrDelimiter: this.defaultValue?.qrDelimiter || ''
            };
            update_milk_tea_setting_status(data)
                .then(() => {
                    this.$message.success('设置已保存');
                    this.$emit('freahData');
                })
                .catch(() => {
                    // 失败时恢复开关状态
                    this.isEnable = this.isEnable ? 0 : 1;
                });
        },
        ensureExclusiveMachine() {
            const status = this.statusInfo || {};
            if (status?.isOpen == 1 && status?.machineType && status.machineType !== 2) {
                this.$message.error(this.$t('milkTea.onlyOneMachineTip'));
                return false;
            }
            return true;
        },

        // 取消开关
        switchCancel() {
            this.closeSwitchVisible = false;
            this.isEnable = this.defaultValue?.isOpen || 0;
        },

        // 跳转到设置页面
        goSetting() {
            this.$router.push('/printer/index');
        },
        selectMultiple() {
            // 根据当前激活的tab设置选择器类型
            switch (this.activeTab) {
                case 0:
                    this.currentSelectorType = 'ice';
                    this.maxSelectCount = 5;
                    break;
                case 1:
                    this.currentSelectorType = 'sugar';
                    this.maxSelectCount = 5;
                    break;
                case 2:
                    this.currentSelectorType = 'topping';
                    this.maxSelectCount = 10;
                    break;
            }
            // 显示选择器
            this.$refs.flavorSelector.show();
        },

        // 处理选择器确认
        handleSelectorConfirm(selectedItems) {
            const newItems = selectedItems.flatMap((item) =>
                item.optionList.map((option) => ({
                    id: option.id,
                    groupId: item.id,
                    groupName: item.name,
                    optionName: option.name,
                    code: '',
                    codeError: false,
                    codeErrorMsg: '',
                    showDragHandle: false
                }))
            );
            // 根据当前选择器类型添加到对应列表
            switch (this.currentSelectorType) {
                case 'ice':
                    this.iceList.push(...newItems);
                    break;
                case 'sugar':
                    this.sugarList.push(...newItems);
                    break;
                case 'topping':
                    this.toppingList.push(...newItems);
                    break;
            }
            // 关闭选择器
            this.$refs.flavorSelector.hide();
        },

        // 处理选择器取消
        handleSelectorCancel() {
            // 选择器会自动关闭，这里不需要额外处理
        },

        // 拖拽相关（基于 vuedraggable，限制同组内拖动）
        onMoveWithinGroup(evt) {
            const dragged = evt.draggedContext && evt.draggedContext.element;
            const related = evt.relatedContext && evt.relatedContext.element;
            if (!dragged || !related) return false;
            return dragged.groupId === related.groupId;
        },
        onDragStart() {
            this.isDragging = true;
        },
        onListDragEnd(type) {
            this.isDragging = false;
        },

        // 获取当前已选择的项目ID列表
        getCurrentSelectedItems() {
            const pickGroupIds = (arr) => Array.from(new Set(arr.map((item) => item.groupId)));
            switch (this.currentSelectorType) {
                case 'ice':
                    return pickGroupIds(this.iceList);
                case 'sugar':
                    return pickGroupIds(this.sugarList);
                case 'topping':
                    return pickGroupIds(this.toppingList);
                default:
                    return [];
            }
        },

        // 按组移除
        removeGroup(type, groupId) {
            this.$confirm(this.$t('milkTea.confirmRemoveItem'), this.$t('confirmRemind'), {
                confirmButtonText: this.$t('confirmBtn'),
                cancelButtonText: this.$t('cancel')
            })
                .then(() => {
                    switch (type) {
                        case 'ice':
                            this.iceList = this.iceList.filter((item) => item.groupId !== groupId);
                            break;
                        case 'sugar':
                            this.sugarList = this.sugarList.filter((item) => item.groupId !== groupId);
                            break;
                        case 'topping':
                            this.toppingList = this.toppingList.filter((item) => item.groupId !== groupId);
                            break;
                    }
                })
                .catch(() => {});
        },

        // 行合并辅助
        isFirstOfGroup(index, list) {
            if (index === 0) return true;
            return list[index].groupId !== list[index - 1].groupId;
        },
        groupCount(groupId, list) {
            return list.filter((item) => item.groupId === groupId).length;
        },

        // 加载数据
        loadData() {
            if (!this.defaultValue) return;
            this.isInitializingList = true;
            // 设置开关状态
            this.isEnable = this.defaultValue.isOpen == 1 && this.defaultValue.machineType == 2 ? 1 : 0;

            // 加载冰度数据
            this.iceList = (this.defaultValue.iceSettings || []).map((item, index) => ({
                id: item.optionId,
                groupId: item.materialId || item.optionId, // 如果没有groupId，使用optionId
                groupName: item.materialName || item.optionName || '',
                optionName: item.optionName || '',
                code: item.code || '',
                codeError: false,
                codeErrorMsg: '',
                quantity: item.quantity !== undefined ? item.quantity : index + 1
            }));

            // 加载甜度数据
            this.sugarList = (this.defaultValue.sugarSettings || []).map((item, index) => ({
                id: item.optionId,
                groupId: item.materialId || item.optionId, // 如果没有groupId，使用optionId
                groupName: item.materialName || item.optionName || '',
                optionName: item.optionName || '',
                code: item.code || '',
                codeError: false,
                codeErrorMsg: '',
                quantity: item.quantity !== undefined ? item.quantity : index + 1
            }));

            // 加载小料数据
            this.toppingList = (this.defaultValue.toppingSettings || []).map((item, index) => ({
                id: item.optionId,
                groupId: item.materialId || item.optionId, // 如果没有groupId，使用optionId
                groupName: item.materialName || item.optionName || '',
                optionName: item.optionName || '',
                code: item.code || '',
                codeError: false,
                codeErrorMsg: '',
                quantity: item.quantity !== undefined ? item.quantity : index + 1,
                sort: item.sort !== undefined ? item.sort : index + 1
            }));
            this.$nextTick(() => {
                this.isInitializingList = false;
                this.hasUnsavedChanges = false;
            });
        },

        // 保存设置
        saveSettings() {
            // 验证必填项
            if (this.iceList.length === 0) {
                this.$message.error(this.$t('selectPlease') + ' ' + this.$t('iceLevel'));
                return;
            }
            if (this.sugarList.length === 0) {
                this.$message.error(this.$t('selectPlease') + ' ' + this.$t('sugarLevel'));
                return;
            }

            this.clearCodeErrors();

            // 验证口味做法组不重复
            const groupIds = {
                ice: this.iceList.map((item) => item.id),
                sugar: this.sugarList.map((item) => item.id),
                topping: this.toppingList.map((item) => item.id)
            };

            const sharedGroup = this.findDuplicateGroup(groupIds);
            if (sharedGroup) {
                this.$message.error(this.$t('milkTea.modifierGroupDuplicate'));
                return;
            }

            // 验证编码
            const hasMissingCodes = this.markEmptyCodes([this.iceList, this.sugarList, this.toppingList]);
            if (hasMissingCodes) {
                this.$message.error(this.$t('milkTea.codeRequired'));
                return;
            }

            const codeGroups = {
                ice: this.extractCodes(this.iceList, true),
                sugar: this.extractCodes(this.sugarList, true),
                topping: this.extractCodes(this.toppingList, true)
            };
            if (this.hasCodeIntersection(codeGroups.ice, codeGroups.sugar)) {
                const duplicates = this.getCodeIntersections(codeGroups.ice, codeGroups.sugar);
                this.markCodeErrors([this.iceList, this.sugarList], duplicates, 'milkTea.iceSugarDuplicate');
                this.$message.error(this.$t('milkTea.iceSugarDuplicate'));
                return;
            }
            if (this.hasCodeIntersection(codeGroups.ice, codeGroups.topping)) {
                const duplicates = this.getCodeIntersections(codeGroups.ice, codeGroups.topping);
                this.markCodeErrors([this.iceList, this.toppingList], duplicates, 'milkTea.iceToppingDuplicate');
                this.$message.error(this.$t('milkTea.iceToppingDuplicate'));
                return;
            }
            if (this.hasCodeIntersection(codeGroups.sugar, codeGroups.topping)) {
                const duplicates = this.getCodeIntersections(codeGroups.sugar, codeGroups.topping);
                this.markCodeErrors([this.sugarList, this.toppingList], duplicates, 'milkTea.sugarToppingDuplicate');
                this.$message.error(this.$t('milkTea.sugarToppingDuplicate'));
                return;
            }

            // 保存三个维度的设置
            this.saveAllSettings();
        },

        saveAllSettings() {
            const merchantId = this.merchantDetail.merchantId;
            const basePayload = {
                merchantId,
                machineType: 2
            };

            const iceSettings = this.buildGroupedSettings(this.iceList);
            const sugarSettings = this.buildGroupedSettings(this.sugarList);
            const toppingSettings = this.buildToppingSettings();

            const requests = [];

            if (iceSettings.length) {
                requests.push(update_milk_tea_ice_setting({ ...basePayload, iceSettings }));
            }
            if (sugarSettings.length) {
                requests.push(update_milk_tea_sugar_setting({ ...basePayload, sugarSettings }));
            }
            // 小料：即使为空也需要调用接口以便清空
            requests.push(update_milk_tea_topping_setting({ ...basePayload, toppings: toppingSettings }));

            if (!requests.length) {
                this.$message.error($t('tableNoData') + ' ' + this.$t('save'));
                return;
            }

            Promise.all(requests).then(() => {
                this.$message.success(this.$t('saveSuccessful'));
                this.$emit('freahData');
                this.hasUnsavedChanges = false;
            });
        },

        buildGroupedSettings(list) {
            const groups = {};
            list.forEach((item) => {
                if (!groups[item.groupId]) {
                    groups[item.groupId] = [];
                }
                groups[item.groupId].push(item);
            });

            const result = [];
            Object.values(groups).forEach((groupItems) => {
                groupItems.forEach((item, index) => {
                    result.push({
                        optionId: item.id,
                        code: item.code,
                        quantity: index + 1
                    });
                });
            });
            return result;
        },

        buildToppingSettings() {
            return this.toppingList.map((item, index) => ({
                optionId: item.id,
                code: item.code,
                quantity: item.quantity !== undefined ? item.quantity : index + 1,
                sort: item.sort !== undefined ? item.sort : index + 1
            }));
        },
        handleListChange() {
            if (this.isInitializingList) return;
            this.hasUnsavedChanges = true;
        },
        hasPendingCodes() {
            return this.hasUnsavedChanges;
        },
        extractCodes(list, markRequired = false) {
            return list
                .map((item) => {
                    const code = (item.code || '').trim();
                    if (markRequired && !code) {
                        this.$set(item, 'codeError', true);
                        this.$set(item, 'codeErrorMsg', this.$t('milkTea.codeRequired'));
                    }
                    return code;
                })
                .filter(Boolean);
        },
        hasCodeIntersection(arr1, arr2) {
            const set = new Set(arr1);
            return arr2.some((code) => set.has(code));
        },
        getCodeIntersections(arr1, arr2) {
            const set = new Set(arr1);
            const duplicates = arr2.filter((code) => set.has(code));
            return Array.from(new Set(duplicates));
        },
        findGlobalDuplicateCodes(codes) {
            const seen = new Set();
            const duplicates = new Set();
            codes.forEach((code) => {
                if (seen.has(code)) {
                    duplicates.add(code);
                } else {
                    seen.add(code);
                }
            });
            return Array.from(duplicates);
        },
        findDuplicateGroup(groupIds) {
            if (this.hasArrayIntersection(groupIds.ice, groupIds.sugar)) return true;
            if (this.hasArrayIntersection(groupIds.ice, groupIds.topping)) return true;
            if (this.hasArrayIntersection(groupIds.sugar, groupIds.topping)) return true;
            return false;
        },
        clearCodeErrors() {
            const reset = (list) =>
                list.forEach((item) => {
                    this.$set(item, 'codeError', false);
                    this.$set(item, 'codeErrorMsg', '');
                });
            reset(this.iceList);
            reset(this.sugarList);
            reset(this.toppingList);
        },
        markEmptyCodes(lists) {
            let hasMissing = false;
            lists.forEach((list) => {
                list.forEach((item) => {
                    const code = (item.code || '').trim();
                    if (!code) {
                        this.$set(item, 'codeError', true);
                        this.$set(item, 'codeErrorMsg', this.$t('milkTea.codeRequired'));
                        hasMissing = true;
                    }
                });
            });
            return hasMissing;
        },
        markCodeErrors(lists, codes, messageKey) {
            const message = this.$t(messageKey);
            lists.forEach((list) => {
                list.forEach((item) => {
                    const code = (item.code || '').trim();
                    if (codes.includes(code)) {
                        this.$set(item, 'codeError', true);
                        this.$set(item, 'codeErrorMsg', message);
                    }
                });
            });
        },

        // 检查数组交集
        hasArrayIntersection(arr1, arr2) {
            return arr1.some((item) => arr2.includes(item));
        },
        selectIce() {
            this.currentSelectorType = 'ice';
            this.maxSelectCount = 5;
            this.$refs.flavorSelector.show();
        },
        selectSugar() {
            this.currentSelectorType = 'sugar';
            this.maxSelectCount = 5;
            this.$refs.flavorSelector.show();
        },
        selectTopping() {
            this.currentSelectorType = 'topping';
            this.maxSelectCount = 10;
            this.$refs.flavorSelector.show();
        }
    }
};
</script>
<style lang="scss" scoped>
.base-setting {
    background: #fff;
    padding: 32px 24px;
    border-radius: 8px;

    .switch-row {
        display: flex;
        .label {
            font-size: 18px;
            font-weight: 600;
            margin-right: 12px;
        }
    }

    .desc {
        margin-top: 18px;
        color: #666;
        font-size: 14px;
        .desc-title {
            font-weight: 500;
            margin-bottom: 6px;
        }
        ol {
            margin: 0;
            padding-left: 18px;
            li {
                margin-bottom: 4px;
                line-height: 1.8;
            }
        }
        .to-setting {
            color: #4a7cff;
            margin-left: 6px;
            text-decoration: underline;
            cursor: pointer;
            font-size: 14px;
        }
    }

    .flavor-settings {
        margin-top: 40px;

        .settings-title {
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 20px;
        }

        .flavor-tabs {
            ::v-deep .nav-tabs {
                .nav-item {
                    .nav-link {
                        .required {
                            color: #ff4d4f;
                            margin-right: 4px;
                        }
                    }
                }
            }
        }

        .table-section {
            .table-header {
                display: flex;
                align-items: center;
                margin-bottom: 16px;

                .tip-text {
                    margin-left: 12px;
                    color: #666;
                    font-size: 14px;
                }
            }

            .table-container {
                .flavor-table {
                    width: 100%;
                    border-collapse: collapse;
                    border: 1px solid #e5e5e5;
                    text-align: center;

                    th,
                    td {
                        padding: 12px;
                        text-align: center;
                        border-bottom: 1px solid #e5e5e5;
                    }

                    th {
                        background-color: #f5f5f5;
                        font-weight: 600;
                        color: #333;
                    }
                    td.action-cell {
                        border-left: 1px solid #e5e5e5;
                    }
                    &.dragging td.action-cell {
                        pointer-events: none;
                    }

                    .draggable-row {
                        cursor: default;

                        &:hover {
                            background-color: #f9f9f9;
                        }
                    }
                    .option-name {
                        margin-right: 8px;
                    }
                    .drag-handle {
                        cursor: grab;
                        user-select: none;
                        padding: 0 6px;
                    }

                    .empty-text {
                        text-align: center;
                        color: #999;
                        font-style: italic;
                    }
                }
            }
        }

        .save-section {
            margin-top: 30px;
            text-align: left;
        }
    }
}

.confirm-text {
    padding: 20px;
}
</style>
