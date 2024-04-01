<template>
    <PSidebar :visible.sync="actionPopup.visible" :title="$t('tax')" pSideBarType="closeSave" :isShowCloseImg="true" @cancel="cancelFun"
        @confirm="submitBtn">
        <div class="wrapper default-card">
            <div class="contentWrp">
                <validation-observer class="formWrp" ref="formWrp" tag="form">
                    <!-- 基础设置 -->
                    <div class="mt-12 menuGroup px-90 px-xs-0 px-sm-20 px-md-20">
                        <LineTitle :title="$t('baseSetting')" class="mb-2"></LineTitle>
                        <b-row>
                            <b-col lg="11" md="12" sm="12">
                                <!-- 方式二(按渠道设置) -->
                                <validation-observer ref="modalTable02" #default="{ invalid }">

                                    <b-table class="w-100 border-e6e6e6" responsive="lg" :empty-text="$t('tableNoData')"
                                        :items="taxList2" :fields="taxTableColumns2">
                                        <!-- 索引 -->
                                        <template #cell(index)="data">{{ data.index + 1 }}</template>
                                        <!-- 名称 -->
                                        <template #cell(taxName)="{ item }">
                                            <div v-if="!item.isDiy" style="min-width: 50px;">{{ item.taxName }}</div>
                                            <validation-provider v-else #default="{ errors }" :name="$t('taxName')"
                                                :vid="item.taxName" rules="required|max:50">
                                                <b-input-group>
                                                    <b-form-input id="taxName" v-model="item.taxName"
                                                        :placeholder="$t('taxName')" />
                                                </b-input-group>
                                                <small class="text-danger">{{ errors[0] }}</small>
                                            </validation-provider>
                                        </template>
                                        <!-- 显示名称 -->
                                        <template #cell(displayName)="{ item }">
                                            <validation-provider #default="{ errors }" :name="$t('taxDisplayName')"
                                                :vid="item.displayName" rules="max:30">
                                                <b-input-group>
                                                    <b-form-input id="displayName" v-model="item.displayName"
                                                        :placeholder="$t('enterPlease')" />
                                                </b-input-group>
                                                <small class="text-danger">{{ errors[0] }}</small>
                                            </validation-provider>
                                        </template>
                                        <!-- 堂食 -->
                                        <template #cell(dineInRate)="{ item }">
                                            <validation-provider #default="{ errors }" :name="$t('taxRate')"
                                                :vid="String(item.dineInRate)" rules="required|threedigits">
                                                <b-input-group append="%" class="input-group-merge">
                                                    <b-form-input id="dineInRate" type="number" step="0.0001"
                                                        :disabled="item.isTaxExempt === 1" v-model="item.dineInRate" />
                                                </b-input-group>
                                                <small class="text-danger">{{ errors[0] }}</small>
                                            </validation-provider>
                                        </template>
                                        <!-- 外卖 -->
                                        <template #cell(deliveryRate)="{ item }">
                                            <validation-provider #default="{ errors }" :name="$t('taxRate')"
                                                :vid="String(item.deliveryRate)" rules="required|threedigits">
                                                <b-input-group append="%" class="input-group-merge">
                                                    <b-form-input id="deliveryRate" v-model="item.deliveryRate"
                                                        :disabled="item.isTaxExempt === 1" step="0.0001" />
                                                </b-input-group>
                                                <small class="text-danger">{{ errors[0] }}</small>
                                            </validation-provider>
                                        </template>
                                        <!-- 自提 -->
                                        <template #cell(pickupRate)="{ item }">
                                            <validation-provider #default="{ errors }" :name="$t('taxRate')"
                                                :vid="String(item.pickupRate)" rules="required|threedigits">
                                                <b-input-group append="%" class="input-group-merge">
                                                    <b-form-input id="pickupRate" type="number" step="0.0001"
                                                        :disabled="item.isTaxExempt === 1" v-model="item.pickupRate" />
                                                </b-input-group>
                                                <small class="text-danger">{{ errors[0] }}</small>
                                            </validation-provider>
                                        </template>
                                        <!-- 操作 -->
                                        <template #cell(actions)="data">
                                            <!-- 除了消费税， 其余都可隐藏 -->
                                            <b-form-checkbox v-if="data.item.taxName !== $t('salesTax') && !data.item.isDiy" v-model="data.item.taxEnable"
                                                :value="1" :unchecked-value="0" name="check-button" switch inline
                                                @change="feeTaxSwtichBtn(data.index, data.item)">
                                            </b-form-checkbox>
                                            <img v-if="data.item.isDiy" src="../../../../assets/image/common/delete_d.svg"
                                                @click="deleteGroup(data.index, data.item.taxId)" />
                                        </template>
                                    </b-table>
                                </validation-observer>
                            </b-col>
                        </b-row>
                    </div>
                    <div class="line"></div>
                    <!-- 计算方式 -->
                    <div class="mt-12 menuGroup px-90 px-xs-0 px-sm-20 px-md-20">
                        <LineTitle :title="$t('caluWay')"></LineTitle>
                        <div class="d-flex mt-28">
                            <b-form-radio v-for="item in modeOptions" v-model="taxCalculateType" class="mr-20"
                                :value="item.value" :key="item.value">
                                {{ item.text }}
                            </b-form-radio>
                        </div>
                    </div>
                    <div class="line"></div>
                    <!-- 取整方式 -->
                    <div class="mt-12 menuGroup px-90 px-xs-0 px-sm-20 px-md-20">
                        <LineTitle :title="$t('taxChoiceRule')"></LineTitle>
                        <div class="font-small-4 my-16">{{ langReplace($t('taxChoiceRuleTips'), merchantDetail.state) }}</div>

                        <b-row class="mt-20">
                            <b-col cols="6" xl="3" lg="4" md="6" sm="6" xs="12" v-for="(item, index) in roundingModeOptions"
                                :key="index" @click="handleChange(item.value)">
                                <div class="roundingCard mt-1" header-text-variant="white"
                                        :class="roundingCardActive == item.value ? 'roundingCardActive' : ''">
                                        <div class="card--title">{{ item.text }}</div>
                                        <div class="card-text">{{ item.a }}</div>
                                        <div class="card-text">{{ item.b }}</div>
                                        <div class="card-text">{{ item.c }}</div>
                                        <div v-if="roundingCardActive == item.value" class="img-icon"><img class="cicon" src="../../../../assets/image/common/comfirm_icon.png" alt=""></div>
                                    </div>
                            </b-col>
                        </b-row>
                    </div>
                </validation-observer>
            </div>
        </div>
        <PswAuthModal ref="PswAuthModal" @onSuccess="checkPswSuccessFun" @onError=""></PswAuthModal>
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
    data() {
        this.taxTableColumns2 = [
            { key: 'index', label: '#' },
            { key: 'taxName', label: this.$t('taxName') },
            { key: 'displayName', label: this.$t('taxDisplayName') },
            { key: 'dineInRate', label: this.$t('dine') },
            { key: 'deliveryRate', label: this.$t('delivery') },
            { key: 'pickupRate', label: this.$t('pickupAndCar') },
            { key: 'actions', label: this.$t('actions') },
        ]
        return {
            taxCalculateType: 2,
            noTaxEnable: true,
            taxList2: [],
            modeOptions: [
                { text: this.$t('beforeDiscount'), value: 1 },
                { text: this.$t('afterDiscount'), value: 2 }
            ],
            // 取整方式
            roundingModeOptions: [
                { text: this.$t('haleCalu'), value: 1, a: "$0.112 -> $0.11", b: '$0.115 -> $0.12', c: '$0.125 -> $0.12' },
                { text: this.$t('halfUP'), value: 2, a: "$0.112 -> $0.11", b: '$0.115 -> $0.12', c: '$0.125 -> $0.13' },
                { text: this.$t('alwaysDown'), value: 3, a: "$0.112 -> $0.11", b: '$0.115 -> $0.11', c: '$0.125 -> $0.12' },
                { text: this.$t('alwaysUp'), value: 4, a: "$0.112 -> $0.12", b: '$0.115 -> $0.12', c: '$0.125 -> $0.13' },
            ],
            roundingCardActive: null,
            // 弹窗打开的时间
            visibleOpenTime: null,
            type: '',
            authCode: ''
        }
    },
    computed: {
        ...mapState('user', ['userInfo', 'merchantDetail']),
        ...mapState('taxList', ['actionPopup'])
    },
    created() {
        this.$store.commit('taxList/SET_ACTION_POPUP', {
            visible: false
        })
        this.getTax()
    },
    watch: {
        actionPopup(newVal) {
            if (newVal.visible) {
                this.visibleOpenTime = new Date().getTime()
                this.type = newVal.taxType
                this.authCode = newVal.verifyCode

            }
        },
    },
    methods: {
        getTax() {
            let params = {
                merchantId: this.userInfo.merchantId,
                isAll: true
            }
            payment_tax_get(params).then(res => {

                this.taxList2 = res.taxListMap[2].map(el => {
                    el.dineInRate = el.dineInRate === null ? '' : this.formatBy100(el.dineInRate)
                    el.pickupRate = el.pickupRate === null ? '' : this.formatBy100(el.pickupRate)
                    el.deliveryRate = el.deliveryRate === null ? '' : this.formatBy100(el.deliveryRate)
                    el.taxName = el.isDiy ? el.taxName : this.$t(el.nameKey)
                    return el
                })

                this.taxCalculateType = res.calculateType
                this.roundingCardActive = res.roundingType
            })
        },
        //删除税
        deleteGroup(index, taxId) {
            // 从服务端删除
            let data = {
                merchantId: this.userInfo.merchantId,
                taxId
            }
            this.deleteTax(data, index)
        },
        deleteTax(data, index) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: this.$t('confirmTitle'),
                content: this.$t('deleteTaxToolTipNew'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true)
                    payment_tax_delete(data).then(res => {
                        this.$message.success()
                        showSubmitLoading(false)
                        hideModal()
                        this.taxList2.splice(index, 1)
                    }).catch(err => {
                        showSubmitLoading(false)
                        hideModal()
                    })
                },
            })
        },
        //取整方式
        handleChange(val){
            this.roundingCardActive = val
        },
        //税开关
        feeTaxSwtichBtn(index, item) {
            if (item.taxEnable == '0') { // 关闭时需要提示
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    title: this.$t('confirmTitle'),
                    content: this.langReplace(this.$t('template.taxSwitchToolTipNew'), [this.$t(`${item.nameKey}`), this.$t(`${item.nameKey}`), this.$t(`${item.nameKey}`)] ),
                    confirmCallback: () => {
                        this.$bus.$emit('confirmModal', { visible: false })
                        // 确定关闭 改变这条数据的值
                        this.taxList2.splice(index, 1, {...item, taxEnable: item.taxEnable})
                        if(item.isTaxExempt){
                            this.noTaxEnable = item.taxEnable
                        }
                    },
                    cancelCallback: () => {
                        this.taxList2.splice(index, 1, {...item, taxEnable: 1})
                        if(item.isTaxExempt){
                            this.noTaxEnable = 1
                        }
                    }
                })
            } else {
                if(item.isTaxExempt){
                    this.noTaxEnable = item.taxEnable
                }
            }
        },
        checkPswSuccessFun(val) {
            if (val) { // 验证成功
                this.authCode = val
                this.save()
            }
        },
        //保存
        submitBtn() {
            let opentime = this.visibleOpenTime  // 弹窗打开的时间
            let savetime = new Date().getTime()  // 点击保存的时间
            let vis_timeout = 15 * 60 * 1000  // 15分钟  超过时间
            if ((savetime - opentime) > vis_timeout) { // 超过15分钟 ==> 验证密码
                this.$refs.PswAuthModal.visible = true
            } else { // 未超过 直接保存
                this.save()
            }
        },
        save() {
            this.$refs.modalTable02.validate().then(success => {
                if (!success) {
                    return
                }
                let arr2 = JSON.parse(JSON.stringify(this.taxList2))
                arr2.map(el => {
                    el.dineInRate = this.except100(el.dineInRate)
                    el.pickupRate = this.except100(el.pickupRate)
                    el.deliveryRate = this.except100(el.deliveryRate)
                    if (el.isDiy === 0) {
                        el.taxName = null
                    }
                    return el
                })
                let data = {
                    merchantId: this.userInfo.merchantId,
                    noTaxEnable: this.noTaxEnable ? 1 : 0,
                    roundingType: this.roundingCardActive,
                    taxCalculateType: this.taxCalculateType,
                    type: this.type,
                    taxDTOList: JSON.parse(JSON.stringify(arr2)),
                    verifyCode: this.authCode || ''
                }
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    title: this.$t('importantTitle'),
                    content: this.$t('template.importantToolTip'),
                    confirmCallback: ({ hideModal, showSubmitLoading }) => {
                        showSubmitLoading(true)
                        payment_tax(data).then(res => {
                            this.$message.success()
                            showSubmitLoading(false)
                            hideModal()
                            this.$store.commit('taxList/SET_ACTION_POPUP', {
                                visible: false,
                                taxType: this.type
                            })
                            this.$bus.$emit('getList')
                        })
                    },
                })
            })

        },
        cancelFun() {
            this.$bus.$emit('getList')
            this.$store.commit('taxList/SET_ACTION_POPUP', {
                visible: false,
                taxType: this.type
            })

        }
    }
}

</script>


<style lang="scss" scoped>
.menuGroup {
    padding-top: 2.85rem;
    padding-bottom: 2.85rem;
}

.roundingCard {
    width: 16rem;

    height: 150px;
    background-color: #fff !important;
    border: 1px solid #CCC;
    border-radius: 0.5rem;
    color: #666;
    font-size: 16px;
    white-space: nowrap;
    position: relative;
    .img-icon{
        position: absolute;
        top: 7px;
        right: 7px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background-color: #8157e9;
        display: flex;
        align-items: center;
        justify-content: center;
        .cicon{
            width: 10px;
            height: 8px;
        }
    }

    .card--title {
        font-weight: 700;
        padding: 1.25rem 0 0 1rem;
        margin-bottom: 1rem;
    }

    .card-text {
        // text-align: center;
        padding-left: 1rem;
    }
}

.roundingCardActive {
    border: 1px solid #695AFF;
    border-radius: .25rem;
    color: #695AFF !important;
}

.wrapper {
    width: 100%;
    height: 100vh;
    padding: 0 8vw;
    box-sizing: border-box;
    margin: 0 auto;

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
        // padding-bottom: 98px;
    }
}

.w-172 {
    min-width: 12.28rem;
}
</style>
