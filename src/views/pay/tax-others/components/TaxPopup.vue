<template>
    <PSidebar :visible.sync="visible" title="税" route="菜单/一级菜单分组/二级菜单分组" @cancelFun="cancelFun">
        <div class="wrapper">
            <div class="contentWrp">
                <validation-observer class="formWrp" ref="formWrp" tag="form">
                    <!-- 基础设置 -->
                    <div class="default-card mt-12 menuGroup">
                        <LineTitle title="基础设置" class="mb-2"></LineTitle>
                        <b-row>
                            <b-col lg="10" md="12" sm="12">
                                <!-- 方式一(统一税) -->
                                <b-table v-show="type === 1" class="border-e6e6e6 w-100" :items="taxList1" responsive="lg"
                                    :fields="taxTableColumns1" show-empty primary-key="id" no-sort-reset hover
                                    :empty-text="$t('tableNoData')">
                                    <template #cell(index)="{ item, index }">
                                        <div v-if="index === taxList1.length - 1">免税</div>
                                        <div v-else>{{ index + 1 }}</div>
                                    </template>
                                    <!-- 税名称 -->
                                    <template #cell(taxName)="{ item }">
                                        <validation-provider #default="{ errors }" name="taxName" rules="required">
                                            <b-input-group>
                                                <b-form-input v-model="item.taxName" placeholder="税名称" />
                                            </b-input-group>
                                            <small class="text-danger">{{ errors[0] }}</small>
                                        </validation-provider>
                                    </template>
                                    <!-- 税率 -->
                                    <template #cell(taxRate)="{ item, index }">
                                        <validation-provider #default="{ errors }" name="taxRate" rules="positive">
                                            <b-input-group append="%" class="input-group-merge">
                                                <b-form-input v-if="index === taxList1.length - 1" :readonly="true"
                                                    v-model="item.taxRate" />
                                                <b-form-input v-else v-model="item.taxRate" />
                                            </b-input-group>
                                            <small class="text-danger">{{ errors[0] }}</small>
                                        </validation-provider>
                                    </template>
                                    <!-- 备注 -->
                                    <template #cell(remark)="{ item }">
                                        <b-form-input v-model="item.remark" placeholder="备注" />
                                    </template>
                                    <!-- 操作 -->
                                    <template #cell(actions)="{ item, index }">
                                        <b-form-checkbox v-if="index === taxList1.length - 1" v-model="item.isTaxExempt"
                                            name="check-button" switch inline
                                            @change="feeTaxSwtichBtn(1, item.isTaxExempt)">
                                        </b-form-checkbox>
                                        <b-button v-else variant="flat-danger" class="p-0"
                                            @click="deleteGroup(index, item.taxId)">删除</b-button>
                                    </template>
                                </b-table>
                                <!-- 方式二(按渠道设置) -->
                                <b-table v-show="type === 2" class="border-e6e6e6 w-100" :items="taxList2" responsive="lg"
                                    :fields="taxTableColumns2" show-empty primary-key="id" no-sort-reset hover
                                    :empty-text="$t('tableNoData')">
                                    <template #cell(index)="{ item, index }">
                                        <div v-if="index === taxList2.length - 1">免税</div>
                                        <div v-else>{{ index + 1 }}</div>
                                    </template>
                                    <!-- 税名称 -->
                                    <template #cell(taxName)="{ item }">
                                        <validation-provider #default="{ errors }" name="taxName" rules="required">
                                            <b-input-group>
                                                <b-form-input v-model="item.taxName" placeholder="税名称" />
                                            </b-input-group>
                                            <small class="text-danger">{{ errors[0] }}</small>
                                        </validation-provider>
                                    </template>

                                    <!-- 堂食 -->
                                    <template #cell(dineInRate)="{ item, index }">
                                        <b-input-group append="%" class="input-group-merge">
                                            <b-form-input v-if="index === taxList2.length - 1" :readonly="true"
                                                v-model="item.dineInRate" />
                                            <b-form-input v-else type="number" v-model="item.dineInRate" />
                                        </b-input-group>
                                    </template>
                                    <!-- 自提/车道自提 -->
                                    <template #cell(pickupRate)="{ item, index }">
                                        <b-input-group append="%" class="input-group-merge">
                                            <b-form-input v-if="index === taxList2.length - 1" :readonly="true"
                                                v-model="item.pickupRate" />
                                            <b-form-input v-else type="number" v-model="item.pickupRate" />
                                        </b-input-group>
                                    </template>
                                    <!-- 外卖 -->
                                    <template #cell(deliveryRate)="{ item, index }">
                                        <b-input-group append="%" class="input-group-merge">
                                            <b-form-input v-if="index === taxList2.length - 1" :readonly="true"
                                                v-model="item.deliveryRate" />
                                            <b-form-input v-else v-model="item.deliveryRate" />
                                        </b-input-group>
                                    </template>
                                    <!-- 备注 -->
                                    <template #cell(remark)="{ item }">
                                        <b-form-input v-model="item.remark" placeholder="备注" />
                                    </template>
                                    <!-- 操作 -->
                                    <template #cell(actions)="{ item, index }">
                                        <b-form-checkbox v-if="index === taxList2.length - 1" v-model="item.isTaxExempt"
                                            name="check-button" switch inline
                                            @change="feeTaxSwtichBtn(2, item.isTaxExempt)">
                                        </b-form-checkbox>
                                        <b-button v-else variant="flat-danger" class="p-0"
                                            @click="deleteGroup(index, item.taxId)">删除</b-button>

                                    </template>
                                </b-table>
                            </b-col>
                        </b-row>
                        <!-- 新建税 -->
                        <b-button variant="outline-primary" class="w-280" @click="addNewGroup">新建税</b-button>
                        <!-- 按就餐方式分开设置 -->
                        <div class="d-sm-flex align-items-center mt-2">
                            <b-form-checkbox v-model.sync="type" value="2" unchecked-value="1"
                                @change="selectTypeChange">按就餐方式分开设置</b-form-checkbox>
                        </div>
                    </div>
                    <!-- 计算方式 -->
                    <div class="default-card mt-12 menuGroup">
                        <LineTitle title="计算方式"></LineTitle>
                        <div class="d-flex mt-28">
                            <b-form-radio v-for="item in modeOptions" v-model="taxCalculateType" class="mr-20"
                                :value="item.value" :key="item.value">
                                {{ item.text }}
                            </b-form-radio>
                        </div>
                    </div>
                    <!-- 取整方式 -->
                    <div class="default-card mt-12 menuGroup">
                        <LineTitle title="取整方式"></LineTitle>
                        <div class="font-medium-1 my-16">{{ $t('roundingMode') }}</div>
                        <div class="font-small-4 color999">{{ $t('roundingModeRemark') }}</div>
                        <b-form-radio class="mt-20" v-for="item in roundingModeOptions" v-model="roundingType"
                            name="menu-print-indep" :value="item.value" :key="item.value" @change="roundingModeChange">
                            {{ item.text }}
                        </b-form-radio>
                        <div class="mt-2 d-flex">
                            <b-card v-for="(item, index) in roundingCardOptions" :key="index" class="roundingCard"
                                :class="roundingCardActive == index + 1 ? 'roundingCardActive' : ''" :title="item.title">
                                <div class="card-text">{{ item.a }}</div>
                                <div class="card-text">{{ item.b }}</div>
                                <div class="card-text">{{ item.c }}</div>
                            </b-card>
                        </div>
                    </div>
                </validation-observer>
            </div>
            <div class="footerWrp">
                <div class="btnWrp pt-20 d-flex justify-content-end align-items-center">
                    <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" @click="submitBtn">保存
                    </b-button>
                </div>
            </div>
        </div>
    </PSidebar>
</template>
<script>
import { mapState } from 'vuex'
import {
    payment_tax,
    payment_tax_get,
    payment_tax_delete
} from '@/api/modules/pay'
export default {
    props: {
        taxType: {
            type: [Number, String],
            default: 1
        },
        verifyCode: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            visible: false,
            roundingType: null,
            taxCalculateType: null,
            noTaxEnable: true,
            taxTableColumns1: [
                { key: 'index', label: '#' },
                { key: 'taxName', label: '税名称' },
                { key: 'taxRate', label: '税率' },
                { key: 'remark', label: '备注' },
                { key: 'actions', label: '操作' },
            ],
            taxTableColumns2: [
                { key: 'index', label: '#' },
                { key: 'taxName', label: '税名称' },
                { key: 'dineInRate', label: '堂食' },
                { key: 'pickupRate', label: '自提/车道自提' },
                { key: 'deliveryRate', label: '外卖' },
                { key: 'remark', label: '备注' },
                { key: 'actions', label: '操作' },
            ],
            taxList1: [],
            taxList2: [],
            modeOptions: [
                { text: "按优惠前金额计算", value: 1 },
                { text: "按优惠后金额计算", value: 2 }
            ],
            // 取整方式
            roundingModeOptions: [
                { text: "半偶数舍入", value: 1 },
                { text: "四舍五入", value: 2 },
                { text: "向下取整", value: 3 },
                { text: "向上取整", value: 4 },
            ],
            roundingCardOptions: [
                { title: "半偶数舍入", a: "$0.112 -> $0.11",b: '$0.115 -> $0.12', c: '$0.125 -> $0.12' },
                { title: "四舍五入", a: "$0.112 -> $0.11",b: '$0.115 -> $0.12', c: '$0.125 -> $0.13' },
                { title: "向下取整", a: "$0.112 -> $0.11",b: '$0.115 -> $0.11', c: '$0.125 -> $0.12' },
                { title: "向上取整", a: "$0.112 -> $0.12",b: '$0.115 -> $0.12', c: '$0.125 -> $0.13' },
            ],
            roundingCardActive: null,
        }
    },
    computed: {
        ...mapState('user', ['userInfo']),
        type: {
            get() {
                return this.taxType
            },
            set(val) {
                this.$emit('update:taxType', val);
            }
        }
    },
    created() {
        this.getTax()
    },
    methods: {
        getTax() {
            let params = {
                merchantId: this.userInfo.merchantId
            }
            payment_tax_get(params).then(res => {
                this.type = res.taxType


                // console.log(, '11');
                if (res.taxListMap[2].at(-1).isTaxExempt === 0 && ('免税', 'tax exempt') in res.taxListMap[2].at(-1)) {
                    res.taxListMap[2].push({
                        deliveryRate: 0,
                        dineInRate: 0,
                        isTaxExempt: 1,
                        pickupRate: 0,
                        remark: '',
                        taxName: '免税'
                    })
                }
                if (res.taxListMap[1].at(-1).isTaxExempt === 0 && ('免税', 'tax exempt') in res.taxListMap[1].at(-1)) {
                    res.taxListMap[1].push({
                        taxName: '免税',
                        taxRate: 0,
                        remark: '',
                        isTaxExempt: 1,
                    })
                }
                this.taxList1 = res.taxListMap[1].map(e => {
                    e.isTaxExempt = e.isTaxExempt === 1
                    return e
                })
                this.taxList2 = res.taxListMap[2].map(e => {
                    e.isTaxExempt = e.isTaxExempt === 1
                    return e
                })

                this.taxCalculateType = res.calculateType
                this.roundingType = res.roundingType
                this.roundingCardActive = res.roundingType
            })
        },
        //新建一行税
        addNewGroup() {
            if (this.type === 2) {
                // 按渠道
                this.taxList2.splice(this.taxList2.length - 1, 0, {
                    taxName: '',
                    taxRate: null,
                    dineInRate: null,
                    pickupRate: null,
                    deliveryRate: null,
                    remark: ''
                })
            } else {
                // 统一税
                this.taxList1.splice(this.taxList1.length - 1, 0, {
                    taxName: '',
                    taxRate: null,
                    remark: ''
                })
            }
        },
        //删除税
        deleteGroup(index, taxId) {
            // 按渠道
            if (this.type === 2) {
                // 从服务端删除
                if (taxId) {
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        taxId
                    }
                    this.deleteTax(data)
                } else {
                    this.taxList2.splice(index, 1)
                }
            } else {
                if (taxId) {
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        taxId
                    }
                    this.deleteTax(data)
                } else {
                    this.taxList1.splice(index, 1)
                }
            }
        },
        deleteTax(data) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: "确认提示",
                content: "删除该税后，菜单、分组或者餐品中如果有使用到该选项，则税选项的配置将会移除，请谨慎操作",
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true)
                    payment_tax_delete(data).then(res => {
                        this.$message.success()
                        showSubmitLoading(false)
                        hideModal()
                        this.getTax()
                    }).catch(err => {
                        showSubmitLoading(false)
                        hideModal()
                    })
                },
            })
        },
        //按就餐方式
        selectTypeChange(value) {
            if (value === "2") {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    title: "重要提示",
                    //重要提示
                    content: `<span class='text-danger'>请谨慎配置税配置项中每一个输入框及按钮，它将会影响您的税收入</span>`,
                    confirmCallback: () => {
                        this.type = 2;
                        this.$bus.$emit('confirmModal', { visible: false })

                    },
                })
            } else {
                this.type = 1;
            }
        },
        //取整方式
        roundingModeChange(e) {
            this.roundingCardActive = e
        },
        //免税开关
        feeTaxSwtichBtn(index, val) {
            console.log('开启', val);
            if (!val) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    title: "确认提示",
                    content: "免税开关关闭后，菜单、分组或者餐品中如果有使用到免税选项，则税选项中的免税配置将会被移除。请谨慎操作",
                    confirmCallback: () => {
                        this.$bus.$emit('confirmModal', { visible: false })
                        this.noTaxEnable = val
                    },
                    cancelCallback: () => {
                        this.noTaxEnable = !val
                    }
                })
            } else {
                this.noTaxEnable = val
            }
        },
        //保存
        submitBtn() {
            let tax1 = JSON.parse(JSON.stringify(this.taxList1))
            let tax2 = JSON.parse(JSON.stringify(this.taxList2))
            tax1.at(-1).isTaxExempt === true ? tax1.at(-1).isTaxExempt = 1 : tax1.at(-1).isTaxExempt = 0
            tax2.at(-1).isTaxExempt === true ? tax2.at(-1).isTaxExempt = 1 : tax2.at(-1).isTaxExempt = 0
            let data = {
                merchantId: this.userInfo.merchantId,
                noTaxEnable: this.noTaxEnable ? 1 : 0,
                roundingType: this.roundingType,
                taxCalculateType: this.taxCalculateType,
                type: this.type,
                taxDTOList: this.type == 1 ? tax1 : tax2,
                verifyCode: this.verifyCode || ''
            }
            console.log(data, '保存');
            return
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: "重要提示",
                //重要提示
                content: "是否已经认真检查过？确认要保存吗？",
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true)
                    payment_tax(data).then(res => {
                        this.$message.success()
                        showSubmitLoading(false)
                        hideModal()
                    }).catch(err => {
                        showSubmitLoading(false)
                        hideModal()
                    })
                },
            })
        },
        cancelFun() {
            this.$emit('cancelFun')
        }

    }
}

</script>


<style lang="scss" scoped>
.menuGroup {
    padding: 2.85rem 8.5rem;
}

::v-deep .modal-body {
    color: #FF3A3A !important;
}

.roundingCard {
    width: 180px;
    height: 150px;
    margin-right: 1.5rem;
    background-color: #fafafa !important;

    .card-text {
        text-align: center;
        margin: 4px 0;
    }
}

.roundingCardActive {
    border: 1px solid #ccc;
    background-color: #fff !important;
}

.wrapper {
    width: 100%;
    height: 100vh;
    // padding: 0 120px;
    box-sizing: border-box;

    .contentWrp {
        height: calc(100vh - 140px);
        // margin-left: 60px;
        overflow-x: hidden;
        overflow-y: scroll;
        -ms-overflow-style: none;
        scrollbar-width: none;

        &::-webkit-scrollbar {
            display: none;
        }
    }

    .formWrp {
        width: 100%;
        padding-bottom: 98px;
    }

    .footerWrp {
        width: 100%;
        height: 98px;
        position: absolute;
        bottom: 0;
        left: 0;
        box-sizing: border-box;
        z-index: 20;
        // padding-left: 60px;
        filter: drop-shadow(0px -1px 20px rgba(0, 0, 0, 0.05));

        .btnWrp {
            height: inherit;
            background-color: #ffffff;
            padding-right: 60px;
        }
    }
}
</style>