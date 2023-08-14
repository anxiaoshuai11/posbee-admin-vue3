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
            <LineTitle :title="$t('tax')"></LineTitle>
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <b-table-simple class="w-100 mb-0 border-e6e6e6 mt-16" responsive="lg" show-empty primary-key="id"
                        :empty-text="$t('tableNoData')">
                        <b-thead>
                            <b-tr>
                                <b-th>{{ $t('userName') }}</b-th>
                                <b-th>{{ $t('taxRate') }}</b-th>
                                <b-th>{{ $t('actions') }}</b-th>
                            </b-tr>
                        </b-thead>
                        <b-tbody>
                            <b-tr v-for="(item, index) in taxTable" :key="index">
                                <b-td>{{ item.taxName }}</b-td>
                                <b-td v-if="actionPopup.taxType === 1">{{ item.taxRate }}%</b-td>
                                <b-td v-else>
                                    {{ $t('dine') }} {{ item.dineInRate }} %,
                                    {{ $t('pickupAndCar') }}{{ item.pickupRate }} %,
                                    {{ $t('delivery') }}{{ item.deliveryRate }} %
                                </b-td>
                                <b-th rowspan="999" v-if="index === 0">
                                    <b-button variant="flat-primary" class="p-0 mr-20" @click="taxEditBtn">{{
                                        $t('edit')
                                    }}
                                    </b-button>
                                </b-th>
                            </b-tr>
                        </b-tbody>
                    </b-table-simple>
                </b-col>
            </b-row>
        </div>
        <!-- 小费 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28 mt-1">
            <LineTitle :title="$t('tip')"></LineTitle>
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <b-table class="border-e6e6e6 w-100 mt-2" :items="tipTable" responsive="lg" :fields="tipTableColumns"
                        show-empty primary-key="id" no-sort-reset hover :empty-text="$t('tableNoData')">
                        <template #head(tipEnable)>
                            <div class="d-flex align-items-center">
                                <div>{{ $t('status') }}</div>
                                <div id="tip-popover" class="popover-icon ml-8"></div>
                            </div>
                        </template>
                        <template #cell(tipEnable)="{ item, index }">
                            <b-form-checkbox v-model="tipEnable" name="check-button" switch inline
                                @change="(val) => waitSwitchChange('tip', val)">
                            </b-form-checkbox>
                        </template>
                        <template #cell(actions)="{ item, index }">
                            <b-button variant="flat-primary" class="p-0 mr-20" @click="toTipModal">{{ $t('edit')
                            }}
                            </b-button>
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </div>
        <!-- 打包费 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28 mt-1">
            <LineTitle :title="$t('package')"></LineTitle>
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <b-table class="border-e6e6e6 w-100 mt-2" :items="packTable" responsive="lg" :fields="packTableColumns"
                        show-empty primary-key="id" no-sort-reset hover :empty-text="$t('tableNoData')">
                        <template #head(packFeeEnable)>
                            <div class="d-flex align-items-center">
                                <div>{{ $t('status') }}</div>
                                <div id="pack-popover" class="popover-icon ml-8"></div>
                            </div>
                        </template>
                        <template #cell(type)="{ item }">
                            {{ item.type === 1 ? $t('fixedPrice') : $t('pricePercent') }}
                        </template>
                        <template #cell(packfee)="{ item }">
                            {{ item.packfee }}
                        </template>
                        <template #cell(packFeeType)="{ item }">
                            {{ packFeeStatus[item.packFeeType] }}
                        </template>

                        <template #cell(packFeeEnable)="{ item, index }">
                            <b-form-checkbox v-model="packFeeEnable" name="check-button" switch inline
                                @change="(val) => waitSwitchChange('pack', val)">
                            </b-form-checkbox>
                        </template>
                        <template #cell(actions)="{ item, index }">
                            <b-button variant="flat-primary" class="p-0 mr-20" @click="toEditPacking">{{ $t('edit')
                            }}
                            </b-button>
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </div>

        <b-popover target="displayName-popover" triggers="hover" placement="top">
            <!--信用卡手续费-->
            <span>{{ $t('displayNamePopover') }}</span>
        </b-popover>
        <b-popover target="tip-popover" triggers="hover" placement="top">
            <!--关闭后，结算时确认订单界面将不会出现小费-->
            <span>{{ $t('tipPopover') }}</span>
        </b-popover>
        <b-popover target="pack-popover" triggers="hover" placement="top">
            <!--关闭后，结算时确认订单界面将不会出现打包费-->
            <span>{{ $t('packPopover') }}</span>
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
    account_pwd_ver,
    payment_setting_get,
    payment_packfee,
    payment_tip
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
            { key: 'actions', label: this.$t('actions') },
        ]
        this.tipTableColumns = [
            { key: 'options', label: this.$t('tipOP') },
            { key: 'tipEnable', label: this.$t('status') },
            { key: 'actions', label: this.$t('actions') },
        ]
        this.packTableColumns = [
            { key: 'type', label: this.$t('packageType') },
            { key: 'packfee', label: this.$t('package') },
            { key: 'packFeeType', label: this.$t('caluWay') },
            { key: 'packFeeEnable', label: this.$t('status') },
            { key: 'actions', label: this.$t('actions') },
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
        this.$bus.$on('getList', params =>{
            this.getList({ merchantId: this.userInfo.merchantId })
        })
    },
    beforeDestroy(){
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

            if (taxVO?.taxType === 1) {
                this.taxTable = taxVO.taxListMap[1].map(item => {
                    item.taxRate = parseFloat((item.taxRate * 100).toFixed(10))
                    return item
                })
            } else {
                this.taxTable = taxVO?.taxListMap[2].map(item => {
                    item.dineInRate = parseFloat((item.dineInRate * 100).toFixed(10))
                    item.pickupRate = parseFloat((item.pickupRate * 100).toFixed(10))
                    item.deliveryRate = parseFloat((item.deliveryRate * 100).toFixed(10))
                    return item
                })
            }
            this.taxType = taxVO.taxType
            this.$store.commit('taxList/SET_ACTION_POPUP', {
                taxType: taxVO.taxType
            })
            console.log(taxVO.taxType, '===11');
            if (tipVO) {
                let objK = Object.keys(JSON.parse(tipVO.deliveryOption)).toString().split(',')

                objK = objK.map(el => {
                    el = el.split('_')[0]

                    if (el == 'noTip') {
                        el = this.$t('noTip')
                    } else if (el == 'diyTip') {
                        el = this.$t('diyTip')
                    }
                    el === '' ? el = el : isNaN(el) ? el = el : el = el + '%'
                    return el
                })
                this.tipTable[0].options = objK.filter(el => el !== '').join(',')
                this.tipEnable = tipVO.tipEnable === 1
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
        checkPswErrorFun(error){
            if(error.code == 401){
                this.$refs.PswExpiredModal.visible = true
                this.$refs.PswAuthModal.visible = false
            }
        },
        waitSwitchChange(type, val) {
            if (type === 'tip') {
                let data = {
                    tipEnable: val ? 1 : 0,
                    merchantId: this.userInfo.merchantId
                }
                payment_tip(data).then(res => {
                    this.$message.success()
                }).catch(err => {
                    this.tipEnable = !val
                })
            } else if (type === 'pack') {
                let data = {
                    merchantId: this.userInfo.merchantId,
                    packFeeEnable: val ? 1 : 0,
                }
                payment_packfee(data).then(res => {
                    this.$message.success()
                }).catch(err => {
                    this.packFeeEnable = !val
                })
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
</style>
