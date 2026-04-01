<template>
    <div>
        <Modal v-model="visible" :title="$t('selectModifiers')" size="lg" @cancel="handleCancel">
            <div class="flavor-selector">
                <!-- 搜索框 -->
                <div class="search-section">
                    <b-form-input v-model="keyword" :placeholder="$t('chargeName')" @input="handleSearch" />
                </div>

                <!-- 表格 -->
                <div class="table-section">
                    <b-table :items="filteredData" :fields="tableFields" responsive="lg" show-empty primary-key="id" no-sort-reset hover sticky-header="48vh" ref="selectableTable">
                        <template #cell(select)="{ item }">
                            <div class="text-center">
                                <b-form-checkbox :disabled="isItemDisabled(item)" :checked="isItemDisabled(item) || isItemCurrentlySelected(item)" @change="onCheckboxChange($event, item)" />
                            </div>
                        </template>

                        <template #cell(name)="{ item, index }">
                            <div class="d-flex align-items-center">
                                <div :class="{ 'text-muted': isItemDisabled(item) }">
                                    {{ item.name }}
                                </div>
                                <div style="width: 20px; height: 20px" class="ml-8" v-if="item.assList && item.assList.length">
                                    <feather-icon icon="AlertCircleIcon" size="16" :id="`select-meal-${index}-tip`" class="cursor-pointer" style="color: #57c3ff" />
                                </div>
                            </div>
                        </template>

                        <template #cell(optionListText)="{ item }">
                            <div class="option-text">{{ item.optionListText }}</div>
                        </template>

                        <template #cell(actions)="{ item }">
                            <div class="w-48">
                                <b-button variant="flat-primary" class="p-0" @click="editItem(item)">{{ $t('edit') }}</b-button>
                            </div>
                        </template>

                        <template v-slot:empty>
                            <div class="empty-table">
                                <img src="@/assets/image/report/nodata.svg" alt="" />
                                {{ $t('noMoreData') }}
                            </div>
                        </template>
                    </b-table>
                </div>
            </div>

            <template #footer>
                <div class="modal-footer">
                    <div class="warning-text" :class="{ 'shake-animate': showWarning }" :key="shakeKey">
                        {{ showWarning ? warningText : defaultTipText }}
                    </div>

                    <div class="btn-group">
                        <b-button variant="outline-primary" @click="handleCancel">{{ $t('closeBtn') }}</b-button>
                        <b-button variant="primary" @click="handleConfirm" :disabled="currentSelectedItems.length === 0 || selectedItems.length + currentSelectedItems.length > maxCount">
                            {{ $t('confirmBtn') }}
                        </b-button>
                    </div>
                </div>
            </template>
        </Modal>

        <!-- 编辑弹窗 -->
        <ChargingActionPopup ref="chargingActionPopup" @confirm="handleEditConfirm" />
    </div>
</template>

<script>
import { material_all } from '@/api/modules/product';
import i18n from '@/libs/i18n';
import ChargingActionPopup from '@/views/product/list/charging/components/ChargingActionPopup.vue';
import { mapState } from 'vuex';

export default {
    name: 'FlavorSelector',
    components: {
        ChargingActionPopup
    },
    props: {
        type: {
            type: String,
            default: 'ice' // ice, sugar, topping
        },
        maxCount: {
            type: Number,
            default: 5
        },
        selectedItems: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            visible: false,
            keyword: '',
            tableData: [],
            currentSelectedItems: [],
            showWarning: false,
            shakeKey: 0,
            warningText: ''
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),

        tableFields() {
            return [
                { key: 'select', label: '' },
                { key: 'name', label: i18n.t('chargeName') },
                { key: 'optionListText', label: i18n.t('mealSaleReport.modifier') },
                { key: 'actions', label: i18n.t('actions') }
            ];
        },

        filteredData() {
            if (!this.keyword) return this.tableData;
            return this.tableData.filter((item) => item.name.toLowerCase().includes(this.keyword.toLowerCase()));
        },

        // 计算剩余可选择的项目
        availableItems() {
            return this.filteredData.filter((item) => !this.selectedItems.includes(item.id));
        },

        // 计算当前可选择的剩余数量
        remainingCount() {
            return this.maxCount - this.selectedItems.length;
        },

        // 检查项目是否已被选择（禁用状态）
        isItemDisabled() {
            return (item) => {
                // 只禁用已经选择过的项目
                return this.selectedItems.includes(item.id);
            };
        },

        // 检查项目是否在当前选择中
        isItemCurrentlySelected() {
            return (item) => {
                return this.currentSelectedItems.includes(item.id);
            };
        },

        // 左下角默认提示文案（无警告时展示）
        defaultTipText() {
            const remaining = Math.max(0, this.remainingCount);
            return this.$t('mostOptional') + ' ' + remaining;
        }
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.loadData();
                this.currentSelectedItems = [];
                this.showWarning = false;
            }
        },

        currentSelectedItems: {
            handler(newVal) {
                this.validateSelection();
            },
            deep: true
        }
    },
    methods: {
        // 显示弹窗
        show() {
            this.visible = true;
        },

        // 隐藏弹窗
        hide() {
            this.visible = false;
        },

        // 加载数据
        async loadData() {
            try {
                const res = await material_all({
                    merchantId: this.merchantDetail.merchantId,
                    name: this.keyword
                });

                this.tableData =
                    res?.map((item) => {
                        item.optionListText = item.optionList
                            ?.map((option) => {
                                option.price = Number(option.price);
                                return `${option.name}($${option.price / 100})`;
                            })
                            .join('、');
                        return item;
                    }) || [];
            } catch (error) {
                console.error('加载数据失败:', error);
                this.$message.error('加载数据失败');
            }
        },

        // 搜索
        handleSearch() {
            this.loadData();
        },

        // 单项选择
        onCheckboxChange(checked, item) {
            if (this.isItemDisabled(item)) return;
            const id = item.id;
            const exists = this.currentSelectedItems.includes(id);
            if (checked && !exists) {
                this.currentSelectedItems = [...this.currentSelectedItems, id];
            } else if (!checked && exists) {
                this.currentSelectedItems = this.currentSelectedItems.filter((v) => v !== id);
            }
            this.validateSelection();
        },

        // 验证选择
        validateSelection() {
            this.showWarning = false;

            if (this.currentSelectedItems.length === 0) {
                return;
            }

            // 检查选中的项目是否有选项
            const selectedData = this.tableData.filter((item) => this.currentSelectedItems.includes(item.id));
            const hasEmptyOptions = selectedData.some((item) => !item.optionList || item.optionList.length === 0);

            if (hasEmptyOptions) {
                this.warningText = '请选择有选项的口味加料库';
                this.showWarning = true;
                this.triggerShake();
                return;
            }
        },

        // 触发震动效果
        triggerShake() {
            this.$nextTick(() => {
                this.shakeKey++;
                this.showWarning = true;
                setTimeout(() => {
                    this.showWarning = false;
                }, 3000);
            });
        },

        // 编辑项目
        editItem(item) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$store.commit('chargingList/SET_ACTION_POPUP', {
                visible: true,
                id: item.id,
                copy: false
            });
        },

        // 编辑确认
        handleEditConfirm() {
            this.loadData();
        },

        // 确认选择
        handleConfirm() {
            if (this.currentSelectedItems.length === 0) {
                this.$message.warning('请至少选择一项');
                return;
            }

            // 检查总选择数量是否超过限制
            const totalSelected = this.selectedItems.length + this.currentSelectedItems.length;
            if (totalSelected > this.maxCount) {
                this.$message.error(`最多只能选择${this.maxCount}组，当前总数为${totalSelected}组`);
                return;
            }

            const selectedData = this.tableData.filter((item) => this.currentSelectedItems.includes(item.id));
            this.$emit('confirm', selectedData);
        },

        // 取消选择
        handleCancel() {
            this.hide();
            this.$emit('cancel');
        }
    }
};
</script>

<style lang="scss" scoped>
.flavor-selector {
    .search-section {
        margin-bottom: 20px;
    }

    .table-section {
        .option-text {
            word-break: break-all;
            text-overflow: ellipsis;
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            overflow: hidden;
            max-width: 300px;
        }
    }
}

.modal-footer {
    display: flex;
    width: 100%;
    justify-content: space-between;
    align-items: center;

    .warning-text {
        color: #cd5145;
        font-size: 14px;

        &.shake-animate {
            animation: shake 0.5s;
        }
    }

    .btn-group {
        display: flex;
        gap: 12px;
    }
}

@keyframes shake {
    0% {
        transform: translateX(0);
    }
    20% {
        transform: translateX(-8px);
    }
    40% {
        transform: translateX(8px);
    }
    60% {
        transform: translateX(-8px);
    }
    80% {
        transform: translateX(8px);
    }
    100% {
        transform: translateX(0);
    }
}

::v-deep .b-form-checkbox .custom-control-input:checked ~ .custom-control-label::before {
    background-color: #4a7cff !important;
    border-color: #4a7cff !important;
}

::v-deep .b-form-checkbox .custom-control-input:checked ~ .custom-control-label::after {
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3e%3cpath fill='%23fff' d='m6.564.75-3.59 3.612-1.538-1.55L0 4.26l2.974 2.99L8 2.193z'/%3e%3c/svg%3e") !important;
}

::v-deep .b-form-checkbox .custom-control-input:focus ~ .custom-control-label::before {
    box-shadow: 0 0 0 0.2rem rgba(74, 124, 255, 0.25) !important;
}

/* 确保复选框列居中 */
::v-deep .b-table th:first-child,
::v-deep .b-table td:first-child {
    text-align: center !important;
    width: 60px !important;
}
</style>
