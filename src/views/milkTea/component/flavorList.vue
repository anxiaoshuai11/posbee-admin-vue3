<template>
    <Modal v-model="visible" :title="$t('selectModifiers')" size="lg" @cancel="visible = false" :confirm-text="$t('confirmBtn')" :cancel-text="$t('cancel')">
        <validation-observer ref="chargingRules" tag="form">
            <b-row class="mx-40">
                <b-col lg="12" md="12" sm="12" class="p-0">
                    <b-table
                        :items="tableData"
                        responsive="lg"
                        :fields="tableColumns"
                        show-empty
                        primary-key="id"
                        no-sort-reset
                        hover
                        sticky-header="48vh"
                        :empty-text="$t('tableNoData')"
                        selectable
                        ref="selectableTable"
                    >
                        <template v-slot:head(check)="{ item }">
                            <b-form-radio plain v-model="isCheckAll" :value="true"></b-form-radio>
                        </template>

                        <template #cell(name)="{ item, index }">
                            <div class="d-flex align-items-center">
                                <div>{{ item.name }}</div>
                                <div style="width: 20px; height: 20px" class="ml-8" v-if="item.assList && item.assList.length">
                                    <feather-icon icon="AlertCircleIcon" size="16" :id="`select-meal-${index}-tip`" class="cursor-pointer" style="color: #57c3ff" />
                                </div>
                            </div>
                            <b-popover v-if="item.assList && item.assList.length" :target="`select-meal-${index}-tip`" triggers="hover" placement="top">
                                <div v-if="item.assList && item.assList.paths && item.assList.paths.length">
                                    <!-- 关联在 {{item.assList.paths.length}} 个餐菜单分组中 -->
                                    <div class="mb-8">{{ langReplace($t('linkedNumCategory'), String(item.assList.paths.length)) }}</div>
                                    <div>{{ item.assList.paths.join('/') }}</div>
                                </div>
                                <div class="mt-20" v-if="item.assList && item.assList.length">
                                    <!-- 关联了 {{item.assList.length}} 个餐品 -->
                                    <div class="mb-8">{{ langReplace($t('linkNumMeal'), String(item.assList.length)) }}</div>
                                    <div>
                                        <span class="mr-12 color999" v-for="(ass, i) in item.assList" :key="i">{{ ass.name }}</span>
                                    </div>
                                </div>
                            </b-popover>
                        </template>
                        <template #cell(check)="{ item }">
                            <b-form-radio plain v-model="tableChecked" :value="item.id" @change="handleRadioChange"></b-form-radio>
                        </template>
                        <template #cell(optionListText)="{ item }">
                            <div class="optionWrp">{{ item.optionListText }}</div>
                        </template>
                        <template #cell(actions)="{ item }">
                            <div class="w-48">
                                <b-button variant="flat-primary" class="p-0" @click="editFun(item)">{{ $t('edit') }}</b-button>
                            </div>
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </validation-observer>
        <!--新建口味加料库-->
        <ChargingActionPopup ref="ChargingActionPopup" @confirm="getListAjax"></ChargingActionPopup>
        <template #footer>
            <div class="modalFooter">
                <div class="warning-texts" :class="{ 'shake-animate': showTip }" :key="shakeKey">{{ showTip ? $t('selectSugurTip') : '' }}</div>

                <div class="btnList">
                    <!--关闭-->
                    <b-button class="resetBtn ws-noWrp cancel-btn mr-20" variant="outline-primary" @click="visible = false">{{ $t('closeBtn') }}</b-button>
                    <SubmitButton :text="$t('confirmBtn')" @click="submitFun" />
                </div>
            </div>
        </template>
    </Modal>
</template>

<script>
import { material_all } from '@/api/modules/product';
import ChargingActionPopup from '@/views/product/list/charging/components/ChargingActionPopup.vue';
import { mapState } from 'vuex';
import { langReplace } from '@/utils/tools';
import i18n from '@/libs/i18n';

export default {
    props: {
        sortList: {
            type: Array,
            default: () => []
        },
        deleteList: {
            type: Array,
            default: () => []
        }
    },
    components: { ChargingActionPopup },
    data() {
        this.tableColumns = [
            { key: 'check', label: '' },
            { key: 'name', label: i18n.t('chargeName') },
            { key: 'optionListText', label: i18n.t('modifierName') },
            { key: 'actions', label: i18n.t('actions') }
        ];
        return {
            visible: false,
            keyword: '',
            tableData: [], //当前列表
            initData: [], //初始列表
            tableChecked: '', //当前选中
            historyChecked: '', //历史选中
            selectAllButton: false, //按下全选按钮
            showTip: false,
            shakeKey: 0
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('mealList', ['mealIds']),
        ...mapState('menuList', ['menuType']),
        isCheckAll: {
            get() {
                const { tableData, tableChecked } = this;
                return tableData.length && tableData.some((obj) => tableChecked === obj.id);
            },
            set(val) {
                if (val) {
                    this.tableChecked = this.tableData[0]?.id || '';
                }
            }
        }
    },
    watch: {
        async visible(newVal) {
            if (!newVal) {
                Object.assign(this.$data, this.$options.data());
                this.$store.commit('chargingList/ACTION_POPUP_IS_CLOSE', false);
                this.visible = false;
                return;
            }
            await this.getListAjax();
            this.historyChecked = this.tableChecked = this.sortList[0]?.id || '';
        },
        tableChecked: {
            handler(newVal) {
                if (newVal) {
                    this.historyChecked = newVal;
                }
            }
        }
    },
    methods: {
        submitFun() {
            let selectedItem = null;
            if (this.selectAllButton) {
                selectedItem = this.tableData[0];
            } else {
                selectedItem = this.initData.find((item) => item.id === this.historyChecked);
            }
            if (selectedItem && selectedItem.optionList.length === 5) {
                this.$emit('addMaterial', selectedItem);
                this.visible = false;
            } else {
                this.showTip = true;
            }
        },
        getListAjax() {
            return new Promise((resolve, reject) => {
                material_all({
                    merchantId: this.merchantDetail.merchantId,
                    name: this.keyword
                })
                    .then((res) => {
                        this.tableData = res?.map((item) => {
                            item.optionListText = item.optionList
                                ?.map((option) => {
                                    option.price = Number(option.price);
                                    return `${option.name}($${option.price / 100})`;
                                })
                                .join('、');
                            item.materialId = item.id;
                            return item;
                        });
                        // 保存一份原始的接口数据，用于确认事件中筛选出选中的口味
                        if (!this.initData.length && this.keyword === '') {
                            this.initData = this.tableData;
                        }
                        this.initData = this.initData.map((initItem) => {
                            const match = this.tableData.find((newItem) => newItem.id === initItem.id);
                            return match ? { ...initItem, ...match } : initItem;
                        });
                        this.tableChecked = this.historyChecked = this.sortList[0]?.id || '';
                        resolve();
                    })
                    .catch((err) => {
                        reject(err);
                    });
            });
        },
        async searchFun() {
            await this.getListAjax();
        },
        // 修改口味加料信息
        editFun(item) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$store.commit('chargingList/SET_ACTION_POPUP', {
                visible: true,
                id: item.id,
                copy: false
            });
        },

        triggerTip() {
            this.showTip = false;
            this.$nextTick(() => {
                this.shakeKey++;
                this.showTip = true;
                setTimeout(() => {
                    this.showTip = false;
                }, 3000);
            });
        },
        handleRadioChange(value) {
            this.tableChecked = value;
            this.historyChecked = value;
            let selectedItem = null;
            if (this.selectAllButton) {
                selectedItem = this.tableData[0];
            } else {
                selectedItem = this.initData.find((item) => item.id === this.historyChecked);
            }
            if (selectedItem && selectedItem.optionList.length === 5) {
                this.showTip = false;
            } else {
                this.showTip = true;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.optionWrp {
    word-break: break-all;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
}

.modalFooter {
    display: flex;
    width: 100%;
    justify-content: space-between;
    align-items: center;
    .warning-texts {
        color: #cd5145;
    }
    .btnList {
        min-width: 200px;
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
.shake-animate {
    animation: shake 0.5s;
}

::v-deep .b-form-radio .custom-control-input:checked ~ .custom-control-label::before {
    background-color: #000 !important;
    border-color: #000 !important;
}

::v-deep .b-form-radio .custom-control-input:checked ~ .custom-control-label::after {
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='3' fill='%23fff'/%3e%3c/svg%3e") !important;
}

::v-deep .b-form-radio .custom-control-input:focus ~ .custom-control-label::before {
    box-shadow: 0 0 0 0.2rem rgba(0, 0, 0, 0.25) !important;
}
</style>
