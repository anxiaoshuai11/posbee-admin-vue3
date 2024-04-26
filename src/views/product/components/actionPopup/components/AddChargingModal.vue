<template>
    <Modal v-model="visible" :title="$t('setModifier')" size="lg" :confirm-text="$t('save')" :cancel-text="$t('closeBtn')" @confirm="submitFun" @cancel="visible = false">
        <validation-observer ref="chargingRules" tag="form">
            <b-row class=" mt-40 p-0 mx-40">
                <b-col lg="12" md="12" sm="12" class="p-0">
                    <b-form-group :label="$t('chargeName')" class="w-100 p-0">
                        <b-row class="p-0 m-0">
                            <b-col lg="6" md="6" sm="12" class="p-0">
                                <b-form-input v-model="keyword" @keydown.enter.native="searchFun" :placeholder="$t('placeholder.inputchargeName')" />
                            </b-col>
                            <b-col lg="6" md="6" sm="12" class="pl-16 pr-0">
                                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="px-34" @click="searchFun">{{ $t('query') }}
                                </b-button>
                                <b-button @click="keyword = ''" class="cancel-btn ml-20 px-34" variant="outline-primary">{{
                                    $t('reset') }}
                                </b-button>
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
                    <b-table :items="tableData" responsive="lg" :fields="tableColumns" show-empty primary-key="id" no-sort-reset hover sticky-header="48vh" :empty-text="$t('tableNoData')" selectable @row-selected="handleSelectRow" ref="selectableTable">
                        <template v-slot:head(check)="{ item }">
                            <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
                        </template>

                        <template #cell(name)="{ item, index }">
                            <div class="d-flex align-items-center">
                                <div>{{ item.name }}</div>
                                <div style="width:20px;height:20px;" class="ml-8" v-if="item.assList && item.assList.length">
                                    <feather-icon icon="AlertCircleIcon" size="16" :id="`select-meal-${index}-tip`" class="cursor-pointer" style="color: #57C3FF" />
                                </div>
                            </div>
                            <b-popover v-if="item.assList && item.assList.length" :target="`select-meal-${index}-tip`" triggers="hover" placement="top">
                                <div v-if="item.assList && item.assList.paths && item.assList.paths.length">
                                    <!-- 关联在 {{item.assList.paths.length}} 个餐菜单分组中 -->
                                    <div class="mb-8">{{ langReplace($t('linkedNumCategory'),
                                        String(item.assList.paths.length)) }}</div>
                                    <div>{{ item.assList.paths.join('/') }}</div>
                                </div>
                                <div class="mt-20" v-if="item.assList && item.assList.length">
                                    <!-- 关联了 {{item.assList.length}} 个餐品 -->
                                    <div class="mb-8">{{ langReplace($t('linkNumMeal'), String(item.assList.length)) }}
                                    </div>
                                    <div>
                                        <span class="mr-12 color999" v-for="(ass, i) in item.assList" :key="i">{{ ass.name
                                        }}
                                        </span>
                                    </div>
                                </div>
                            </b-popover>
                        </template>
                        <template #cell(check)="{ item, rowSelected, index }">
                            <b-form-checkbox-group v-model="tableChecked" @change="handleCheckChange(index, item)">
                                <b-form-checkbox :value="item.id"></b-form-checkbox>
                            </b-form-checkbox-group>
                        </template>
                        <template #cell(optionListText)="{ item }">
                            <div class="optionWrp">{{ item.optionListText }}</div>
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </validation-observer>
    </Modal>
</template>

<script>
import { material_all, material_batch_update } from '@/api/modules/product'
import { mapState } from 'vuex'
import { langReplace } from '@/utils/tools'
import i18n from '@/libs/i18n'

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
    data() {
        this.tableColumns = [
            { key: 'check', label: '' },
            { key: 'name', label: i18n.t('chargeName') },
            { key: 'optionListText', label: i18n.t('modifierName') },
        ]
        return {
            visible: false,
            tableData: [],
            tableChecked: [],
            keyword: '',
            selectedList: [],
            unchangedList: []
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('mealList', ['mealIds']),
        ...mapState('menuList', ['menuType']),
        isCheckAll: {
            get() {
                const { tableData, tableChecked } = this
                return tableData.length && tableChecked.length === tableData?.length
            },
            set(val) {
                if (val) {
                    this.$refs.selectableTable.selectAllRows()
                    this.tableChecked = this.tableData.map(item => {
                        return item.id
                    })
                }
            }
        }
    },
    watch: {
        async visible(newVal) {
            if (!newVal) {
                Object.assign(this.$data, this.$options.data())
                this.$store.commit('chargingList/ACTION_POPUP_IS_CLOSE', false)
                this.visible = false
                return
            }
            await this.getListAjax()
            this.tableChecked = this.sortList.map(item => {
                return item.id
            })
            this.$nextTick(() => {
                this.tableData.map((item, index) => {
                    if (this.tableChecked.some(id => id === item.id)) {
                        this.$refs.selectableTable.selectRow(index)
                    }
                })
            })
        },
        tableChecked(newVal, oldVal) {
            this.selectedList = newVal.map((id) => {
                const obj = this.tableData.find((item) => item.id === id)
                return obj
            })

        },
    },
    methods: {
        submitFun() {
            this.$emit('addMaterial', this.unchangedList.concat(this.selectedList))
            this.visible = false
        },
        getListAjax() {
            return new Promise((resolve, reject) => {
                material_all({
                    merchantId: this.merchantDetail.merchantId,
                    name: this.keyword
                }).then(res => {
                    this.tableData = res?.map(item => {
                        item.optionListText = item.optionList?.map(option => {
                            option.price = Number(option.price)
                            return `${option.name}($${option.price / 100})`
                        }).join('、')
                        item.materialId = item.id
                        return item
                    })
                    resolve()
                }).catch(err => {
                    reject(err)
                })
            })
        },
        async searchFun() {
            await this.getListAjax()
            this.unchangedList = this.sortList.filter(item => !this.tableData.some(obj => item.id === obj.id));
            setTimeout(() => {
                this.tableChecked = this.sortList.filter(item => this.tableData.some(obj => item.id === obj.id)).map(obj => obj.id);
            }, 300);

        },
        //点击行时选择
        handleSelectRow(items) {
            this.tableChecked = items.map(item => item.id)
        },
        //全选
        checkAllChange(val) {
            if (val) {
                this.$refs.selectableTable.selectAllRows()
            } else {
                //取消全选的时候清除tableChecked
                this.$refs.selectableTable.clearSelected()
                this.tableChecked = []
            }
        },
        // 点击checked 时 改变rowSelected状态
        handleCheckChange(index, val) {
            if (this.tableChecked.includes(val.id)) {
                this.$refs.selectableTable.selectRow(index)
            } else {
                this.$refs.selectableTable.unselectRow(index)
            }
        }
    }
}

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
