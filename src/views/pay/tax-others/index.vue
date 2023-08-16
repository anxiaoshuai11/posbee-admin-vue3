<template>
    <div>
        <!--信用卡手续费-->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <LineTitle :title="$t('displayNamePopover')"></LineTitle>
            <validation-observer #default="{ invalid }" ref="nameObserver">
                <div class="d-sm-flex align-items-center mb-20 mt-40 flex-wrap">
                    <div class="d-flex align-items-center">
                        <div class="color333">{{ $t('displayName') }}</div>
                        <div id="displayName-popover" class="popover-icon ml-8"></div>
                    </div>
                    <div class="d-flex align-items-center mt-xs-12 ml-16 ml-xs-0">
                        <validation-provider #default="{ errors }" name="name" rules="required|max:50">
                            <b-input-group class="input-group-merge mr-16 ">
                                <b-form-input type="text" v-model="name" placeholder="Other Free" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </div>
                </div>
                <b-button class="w-94 mt-xs-12" :disabled="invalid" variant="primary" @click="taxNameSave">{{ $t('save')
                }}</b-button>
            </validation-observer>
        </div>
        <!-- 税 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28 mt-1">
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <div class="d-flex algin-items-center justify-content-between">
                        <div class="d-flex">
                            <LineTitle :title="$t('tax')"></LineTitle>
                        </div>
                        <div>
                            <img src="@/assets/image/common/set-primary.svg" alt="">
                            <b-button variant="flat-primary" class="p-0" style="margin-left: 0.5rem;" @click="taxEditBtn">{{
                                $t('editTax')
                            }}</b-button>
                        </div>
                    </div>
                </b-col>
            </b-row>
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <b-table outlined striped hover class="mt-16 ws-noWrp" :items="taxTable" :fields="tableColumns">
                        <template #cell(taxRate)="data">
                            <div v-if="actionPopup.taxType === 1">{{ parseFloat((data.item.taxRate * 100).toFixed(10)) }}%
                            </div>
                            <div v-if="actionPopup.taxType === 2">
                                {{ $t('dine') }} {{ parseFloat((data.item.dineInRate * 100).toFixed(10)) }} %,
                                {{ $t('pickupAndCar') }}{{ parseFloat((data.item.pickupRate * 100).toFixed(10)) }} %,
                                {{ $t('delivery') }}{{ parseFloat((data.item.deliveryRate * 100).toFixed(10)) }} %
                            </div>
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </div>
        <!-- 小费 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28 mt-1">
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <div class="d-flex algin-items-center justify-content-between">
                        <div class="d-flex">
                            <LineTitle :title="$t('tip')"></LineTitle>
                            <b-form-checkbox class="ml-2" v-model="tipEnable" name="check-button" switch inline
                                @change="(val) => waitSwitchChange('tip', val)">
                            </b-form-checkbox>
                        </div>
                        <div>
                            <img src="@/assets/image/common/set-primary.svg" alt="">
                            <b-button variant="flat-primary" class="p-0" style="margin-left: 0.5rem;" @click="toTipModal">{{
                                $t('editTip')
                            }}</b-button>
                        </div>
                    </div>
                </b-col>
            </b-row>
            <b-row v-if="!tipEnable">
                <b-col lg="6" md="12" sm="12">
                    <div class="ml-1 mt-1">{{ $t('tipPopover') }}</div>
                </b-col>
            </b-row>
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <b-table class="w-100 mt-2" fixed bordered :items="tipTable" responsive="lg" :fields="tipTableColumns">
                        <template #head(dineInRate)>
                            <div class="text-center">{{ $t('dine') }}</div>
                        </template>
                        <template #head(pickupRate)>
                            <div class="text-center">{{ $t('pickupAndCar') }}</div>
                        </template>
                        <template #head(deliveryRate)>
                            <div class="text-center">{{ $t('delivery') }}</div>
                        </template>
                        <template #cell(options)="{ item, index }">
                            <div v-if="index === 3 || index === 4">{{ item.options }}</div>
                            <div v-else>{{ item.options }}%</div>
                        </template>
                        <template #cell(dineInRate)="{ item }">
                            <div v-if="item.dineInTip" class="text-center"><img src="../../../assets/image/svg/yes.svg">
                            </div>
                            <div v-else class="text-center">—</div>
                        </template>
                        <template #cell(pickupRate)="{ item }">
                            <div v-if="item.pickupTip" class="text-center"><img src="../../../assets/image/svg/yes.svg"
                                    alt=""></div>
                            <div v-else class="text-center">—</div>
                        </template>
                        <template #cell(deliveryRate)="{ item }">
                            <div v-if="item.deliveryTip" class="text-center"><img src="../../../assets/image/svg/yes.svg"
                                    alt=""></div>
                            <div v-else class="text-center">—</div>
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </div>
        <!-- 打包费 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28 mt-1">
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <div class="d-flex algin-items-center justify-content-between">
                        <div class="d-flex">
                            <LineTitle :title="$t('package')"></LineTitle>
                            <b-form-checkbox class="ml-2" v-model="packFeeEnable" name="check-button" switch inline
                                @change="(val) => waitSwitchChange('pack', val)">
                            </b-form-checkbox>
                        </div>
                        <div>
                            <img src="@/assets/image/common/set-primary.svg" alt="">
                            <b-button variant="flat-primary" class="p-0" style="margin-left: 0.5rem;"
                                @click="toEditPacking">{{
                                    $t('editPackage')
                                }}</b-button>
                        </div>
                    </div>
                </b-col>
            </b-row>
            <b-row v-if="!packFeeEnable">
                <b-col lg="6" md="12" sm="12">
                    <div class="ml-1 mt-1">{{ $t('packPopover') }}</div>
                </b-col>
            </b-row>
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <b-table class="border-e6e6e6 w-100 mt-2" :items="packTable" responsive="lg" :fields="packTableColumns"
                        show-empty primary-key="id" no-sort-reset hover :empty-text="$t('tableNoData')">
                        <template #cell(type)="{ item }">
                            {{ item.type === 1 ? $t('fixedPrice') : $t('pricePercent') }}
                        </template>
                        <template #cell(packfee)="{ item }">
                            {{ item.packfee }}
                        </template>
                        <template #cell(packFeeType)="{ item }">
                            {{ packFeeStatus[item.packFeeType] }}
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </div>

        <b-popover target="displayName-popover" triggers="hover" placement="top">
            <!--信用卡手续费-->
            <span>{{ $t('displayNamePopover') }}</span>
        </b-popover>

        <!-- 密码验证 -->
        <PswAuthModal ref="PswAuthModal" @onSuccess="checkPswSuccessFun" @onError="checkPswErrorFun"></PswAuthModal>
        <!-- 编辑税 -->
        <!-- <TaxPopup ref="taxPopup" :taxType.sync="taxType" :verifyCode="verifyCode" ></TaxPopup> -->
        <TaxPopup></TaxPopup>
        <!-- 编辑小费 -->
        <TipModal ref="tipModal" @confirm="tipModalConfirm"></TipModal>
        <!-- 编辑打包费 -->
        <PackingModal ref="packFee" @confirm="savePackfeeBtn" :formData.sync="packageData"></PackingModal>
        <PswExpiredModal ref="PswExpiredModal"></PswExpiredModal>
    </div>
</template>
<script>
import {
    payment_transaction_name,
    payment_packfee,
    payment_tip,
    payment_tax
} from '@/api/modules/pay'
import { mapState, mapActions } from 'vuex'
import md5 from 'js-md5'
import TaxPopup from "./components/TaxPopup.vue"
import TipModal from "./components/TipModal.vue"
import PackingModal from "./components/PackingModal.vue"
export default {
    components: {
        TaxPopup,
        TipModal,
        PackingModal
    },
    data() {
        this.tableColumns = [
            { key: 'taxName', label: this.$t('taxName') },
            { key: 'taxRate', label: this.$t('taxRate') },
            { key: 'actions', label: '' }
        ]
        this.tipTableColumns = [
            { key: 'options', label: this.$t('tipOP') },
            { key: 'dineInRate', label: this.$t('dine') },
            { key: 'pickupRate', label: this.$t('pickupAndCar') },
            { key: 'deliveryRate', label: this.$t('delivery') }
        ]
        this.packTableColumns = [
            { key: 'type', label: this.$t('packageType') },
            { key: 'packfee', label: this.$t('package') },
            { key: 'packFeeType', label: this.$t('caluWay') }
        ]
        return {
            packageData: null,
            taxType: 1,
            // // 密码验证成功后返回的code
            // verifyCode: '',
            password: '',
            //税名称
            name: 'Other Fee',
            taxTable: [],
            tipTable: [{ id: 1, options: '' }],
            packTable: [{ id: 1, type: '', packfee: "", packFeeType: "" }],
            packFeeEnable: true,
            tipEnable: true,
            packFeeStatus: [' ', '-', this.$t('beforeDiscount'), this.$t('afterDiscount')],
        };
    },
    computed: {
        ...mapState('user', ['userInfo', 'merchantDetail']),
        ...mapState('pay', ['list']),
        ...mapState('taxList', ['actionPopup']),
    },
    watch: {
        list(newVal) {
            this.getSetting(newVal)
        }
    },
    mounted() {
        this.getList({ merchantId: this.userInfo.merchantId })
        this.$bus.$on('getList', params => {
            this.getList({ merchantId: this.userInfo.merchantId })
        })
    },
    beforeDestroy() {
        this.$bus.$off('getList')
    },
    methods: {
        ...mapActions('pay', ['getList']),
        toTipModal() {
            this.$refs.tipModal.visible = true
            this.$refs.tipModal.getSetting()
        },
        //获取页面数据
        getSetting(newVal) {
            let { packFeeVO, taxVO, tipVO, transactionFeeName } = newVal ? newVal : this.list
            this.name = transactionFeeName

            this.taxTable = taxVO?.taxListMap[taxVO.taxType]
            this.taxType = taxVO.taxType
            this.$store.commit('taxList/SET_ACTION_POPUP', {
                taxType: taxVO.taxType
            })

            if (tipVO) {
                this.tipEnable = tipVO.tipEnable === 1
                let arr1 = [], arr2 = [], arr3 = []
                let a = JSON.parse(tipVO.dineInOption)
                let b = JSON.parse(tipVO.pickupOption)
                let c = JSON.parse(tipVO.deliveryOption)
                for (const key in a) {
                    let obj = {
                        options: key,
                        dineInTip: a[key]
                    }
                    arr1.push(obj)
                }
                for (const key in b) {
                    let obj = {
                        options: key,
                        pickupTip: b[key]
                    }
                    arr2.push(obj)
                }
                for (const key in c) {
                    let obj = {
                        options: key,
                        deliveryTip: c[key]
                    }
                    arr3.push(obj)
                }
                let aa = arr1.concat(arr2, arr3)
                let temp = aa.map((item, index, aa) => {
                    const i = aa.find(_item => item.options === _item.options)
                    if (i !== item) {
                        let vv = Object.assign(i, item)
                        return undefined
                    } else {
                        let cc = Object.assign(i, item)
                        return cc
                    }
                }).filter(item => item !== undefined)
                this.tipTable = temp.map(el => {
                    el.options = el.options.split('_')[0]
                    if (el.options.includes('noTip')) {
                        el.options = this.$t('noTip')
                    } else if (el.options.includes('diyTip')) {
                        el.options = this.$t('diyTip')
                    }
                    return el
                })
            }

            this.packageData = packFeeVO
            this.packFeeEnable = packFeeVO.packFeeEnable === 1
            this.packTable[0].type = packFeeVO.packFeeType
            this.packTable[0].packFeeType = packFeeVO.packFeeType

            this.packTable[0].packfee = packFeeVO.packFeeType === 1 ? '$' + parseFloat((packFeeVO.packFeeCents / 100).toFixed(10)) : parseFloat((packFeeVO.packFeePercent * 100).toFixed(10)) + '%'

        },
        // 税名称 - 保存
        taxNameSave() {
            let data = {
                merchantId: this.userInfo.merchantId,
                name: this.name
            }
            payment_transaction_name(data).then(res => {
                this.$message.success()
            })
        },
        taxEditBtn() {
            this.$refs.PswAuthModal.visible = true
        },
        //编辑税 - 密码验证
        checkPswSuccessFun(res) {
            if (this.merchantDetail.state === 'OH') {
                this.$store.commit('taxList/SET_ACTION_POPUP', {
                    taxType: '2'
                })
                this.taxType = '2'
            }
            this.$store.commit('taxList/SET_ACTION_POPUP', {
                visible: true,
                verifyCode: res,
                taxType: this.taxType
            })
        },
        checkPswErrorFun(error) {
            if (error.code == 401) {
                this.$refs.PswExpiredModal.visible = true
                this.$refs.PswAuthModal.visible = false
            }
        },
        waitSwitchChange(type, val) {
            let data = {
                merchantId: this.userInfo.merchantId,
            }
            switch (type) {
                case 'tip':
                    data.tipEnable = val ? 1 : 0
                    payment_tip(data).then(res => {
                        this.$message.success()
                    }).catch(err => {
                        this.tipEnable = !val
                    })
                    break;
                case 'pack':
                    data.packFeeEnable = val ? 1 : 0
                    payment_packfee(data).then(res => {
                        this.$message.success()
                    }).catch(err => {
                        this.packFeeEnable = !val
                    })
                    break;
                default:
                    console.log('--');
            }
        },
        //小费
        tipModalConfirm({ hideModal, showSubmitLoading }, val) {
            let data = {
                ...val,
                tipEnable: this.tipEnable ? 1 : 0,
                merchantId: this.userInfo.merchantId
            }
            showSubmitLoading(true)
            payment_tip(data).then(res => {
                this.$message.success()
                this.getList({ merchantId: this.userInfo.merchantId })
                showSubmitLoading(false)
                hideModal()
            })
        },
        //打包费modal
        toEditPacking() {
            this.$refs.packFee.visible = true
        },
        savePackfeeBtn({ hideModal, showSubmitLoading }, val) {
            let obj = {
                type: val.type,
                merchantId: this.userInfo.merchantId,
                packFeeEnable: this.packFeeEnable ? 1 : 0
            }
            let data;
            if (val.type === 1) {
                data = {
                    ...obj,
                    packFeeCents: val.packFeeCents,
                }
            } else {
                data = {
                    ...obj,
                    packFeePercent: val.packFeePercent
                }
            }

            showSubmitLoading(true)
            payment_packfee(data).then(res => {
                this.$message.success()
                hideModal()
                showSubmitLoading(false)
                this.getList({ merchantId: this.userInfo.merchantId })
            })
        },

    }

}


</script>

<style lang="scss" scoped>
::v-deep label {
    font-size: 1.2rem;
    font-weight: 700;
}

.text-center {
    text-align: center;
}
</style>
