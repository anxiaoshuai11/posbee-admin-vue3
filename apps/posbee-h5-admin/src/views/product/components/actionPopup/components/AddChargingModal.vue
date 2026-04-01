<template>
    <Modal v-model="visible" :title="$t('setModifier')" size="lg" :confirm-text="$t('save')" :cancel-text="$t('closeBtn')" @confirm="submitFun" @cancel="visible = false">
        <validation-observer ref="chargingRules" tag="form">
            <b-row class="mt-40 p-0 mx-40">
                <b-col lg="12" md="12" sm="12" class="p-0">
                    <b-form-group :label="$t('chargeName')" class="w-100 p-0">
                        <b-row class="p-0 m-0">
                            <b-col lg="6" md="6" sm="12" class="p-0">
                                <b-form-input v-trim v-model="keyword" @keydown.enter.native="searchFun" :placeholder="$t('placeholder.inputchargeName')" />
                            </b-col>
                            <b-col lg="6" md="6" sm="12" class="pl-16 pr-0">
                                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="px-34" @click="searchFun">{{ $t('query') }}</b-button>
                                <b-button @click="keyword = ''" class="cancel-btn ml-20 px-34" variant="outline-primary">{{ $t('reset') }}</b-button>
                            </b-col>
                        </b-row>
                    </b-form-group>
                </b-col>
            </b-row>
            <b-row class="mb-20 mt-32 mx-40">
                <b-col class="p-0">{{ $t('selectModifierGroup') }}</b-col>
            </b-row>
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
                            <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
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
                            <b-form-checkbox-group v-model="tableChecked">
                                <b-form-checkbox :value="item.id"></b-form-checkbox>
                            </b-form-checkbox-group>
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
            tableChecked: [], //当前选中
            historyChecked: [], //历史选中
            selectAllButton: false //按下全选按钮
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('mealList', ['mealIds']),
        ...mapState('menuList', ['menuType']),
        isCheckAll: {
            get() {
                const { tableData, tableChecked } = this;
                return tableData.length && tableData.every((obj) => tableChecked.includes(obj.id));
            },
            set(val) {
                if (val) {
                    this.tableChecked = this.tableData.map((item) => {
                        return item.id;
                    });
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
            this.historyChecked = this.tableChecked = this.sortList.map((item) => {
                return item.id;
            });
        },
        tableChecked: {
            handler(newVal) {
                //delList是当前没选中的
                const delList = this.tableData.filter((item) => !newVal.includes(item.id)).map((item) => item.id);
                //添加时，对比历史记录，没记录的就添加
                newVal.map((id) => {
                    if (!this.historyChecked.includes(id)) {
                        this.historyChecked.push(id);
                    }
                });
                //删除时，对比历史记录，有记录的就过滤掉
                this.historyChecked = this.historyChecked.filter((id) => !delList.includes(id));
            }
        }
    },
    methods: {
        submitFun() {
            let selectedList = [];
            if (this.selectAllButton) {
                //全选时
                //前部:在历史选中项里去除当前页数据
                const frontChecked = this.historyChecked.filter((id) => !this.tableChecked.includes(id));
                const frontList = this.initData.filter((item) => frontChecked.includes(item.id));
                //后部为this.tableData(当前页数据)
                //前+后
                selectedList = frontList.concat(this.tableData);
            } else {
                selectedList = this.historyChecked.map((id) => this.initData.find((item) => item.id === id)).filter(Boolean);
            }
            this.$emit('addMaterial', selectedList);
            this.visible = false;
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
                        this.tableChecked = this.historyChecked.filter((id) => this.tableData.some((item) => item.id === id));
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
        //全选
        checkAllChange(val) {
            this.selectAllButton = val;
            if (!val) this.tableChecked = [];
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
</style>
