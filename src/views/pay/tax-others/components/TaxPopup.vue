<template>
    <PSidebar :visible.sync="actionPopup.visible" :title="$t('tax')" @cancel="cancelFun" :isShowCloseImg="true"
        @confirm="submitBtn" pSideBarType="closeSave">
        <div class="wrapper default-card">
            <div class="contentWrp">
                <validation-observer class="formWrp" ref="formWrp" tag="form">
                    <!-- 基础设置 -->
                    <div class="mt-12 menuGroup px-90 px-xs-0 px-sm-20 px-md-20">
                        <LineTitle :title="$t('baseSetting')" class="mb-2"></LineTitle>
                        <b-row>
                            <b-col lg="11" md="12" sm="12">
                                <!-- 方式一(统一税) -->
                                <validation-observer ref="modalTable01" #default="{ invalid }">
                                    <b-table-simple v-if="type == 1" striped class="w-100 border-e6e6e6" responsive="lg"
                                        :empty-text="$t('tableNoData')">
                                        <b-thead>
                                            <b-tr>
                                                <b-th v-for="(header, index) in taxTableColumns1" :key="index">
                                                    {{ header.label }}</b-th>
                                            </b-tr>
                                        </b-thead>
                                        <b-tbody>
                                            <b-tr v-for="(item, index) in taxList1.filter(item => !item.isTaxExempt)"
                                                :key="index">
                                                <b-td class="px-1 px-md-20">{{ index + 1 }}</b-td>
                                                <b-td class="px-1 px-md-2">
                                                    <validation-provider #default="{ errors }" name="taxName"
                                                        :vid="item.taxName" rules="required|max:50">
                                                        <b-form-input :id="item.taxName" v-model="item.taxName"
                                                            :placeholder="$t('taxName')" />
                                                        <small class="text-danger">{{ errors[0] }}</small>
                                                    </validation-provider>
                                                </b-td>
                                                <b-td class="px-1 px-md-2">
                                                    <validation-provider #default="{ errors }" name="taxRate"
                                                        :vid="String(item.taxRate)" rules="required|threedigits">
                                                        <b-input-group append="%" class="input-group-merge">
                                                            <b-form-input :id="String(item.taxRate)"
                                                                v-model="item.taxRate" />
                                                        </b-input-group>
                                                        <small class="text-danger">{{ errors[0] }}</small>
                                                    </validation-provider>
                                                </b-td>
                                                <b-td class="px-1 px-md-2">
                                                    <validation-provider #default="{ errors }" :vid="item.remark"
                                                        name="remark" rules="max:50">
                                                        <b-form-input :id="item.remark" v-model="item.remark"
                                                            :placeholder="$t('remark')" />
                                                        <small class="text-danger">{{ errors[0] }}</small>
                                                    </validation-provider>
                                                </b-td>
                                                <b-td class="px-1 px-md-2">
                                                    <img src="../../../../assets/image/common/delete_d.svg"
                                                        @click="deleteGroup(index, item.taxId)" />
                                                </b-td>
                                            </b-tr>
                                            <b-tr>
                                                <b-td class="px-1 px-md-2"></b-td>
                                                <b-td  @click="addNewGroup" colspan="11" class="px-1 px-md-2">
                                                    <img src="../../../../assets/image/common/add-primary.svg" />
                                                    <b-button variant="flat-primary" class="p-0"
                                                        style="margin-left: 0.5rem;">
                                                        {{ $t('addNewTax') }}</b-button>
                                                </b-td>
                                            </b-tr>
                                        </b-tbody>
                                        <b-tfoot>
                                            <b-tr>
                                                <b-td class="px-1 px-md-2">-</b-td>
                                                <b-td class="px-1 px-md-2">
                                                    <validation-provider #default="{ errors }" name="taxName" vid="taxName"
                                                        rules="required|max:50">
                                                        <b-form-input id="taxName"
                                                            v-model="taxList1[taxList1.length - 1].taxName"
                                                            :placeholder="$t('taxName')" />
                                                        <small class="text-danger">{{ errors[0] }}</small>
                                                    </validation-provider>
                                                </b-td>
                                                <b-td class="px-1 px-md-2">
                                                    <b-input-group append="%" class="input-group-merge">
                                                        <b-form-input :disabled="true"
                                                            v-model="taxList1[taxList1.length - 1].taxRate" />
                                                    </b-input-group>
                                                </b-td>
                                                <b-td class="px-1 px-md-2">
                                                    <validation-provider #default="{ errors }" vid="remark" name="remark"
                                                        rules="max:50">
                                                        <b-form-input id="remark"
                                                            v-model="taxList1[taxList1.length - 1].remark"
                                                            :placeholder="$t('remark')" />
                                                        <small class="text-danger">{{ errors[0] }}</small>
                                                    </validation-provider>
                                                </b-td>
                                                <b-td class="px-1 px-md-2">
                                                    <b-form-checkbox v-model="taxList1[taxList1.length - 1].taxEnable"
                                                        value="1" unchecked-value="0" name="check-button" switch inline
                                                        @change="feeTaxSwtichBtn(1, taxList1[taxList1.length - 1].taxEnable)">
                                                    </b-form-checkbox>
                                                </b-td>
                                            </b-tr>
                                        </b-tfoot>
                                    </b-table-simple>
                                </validation-observer>
                                <!-- 方式二(按渠道设置) -->
                                <validation-observer ref="modalTable02" #default="{ invalid }">
                                    <b-table-simple v-if="type == 2" striped class="w-100 border-e6e6e6" responsive="lg"
                                        :empty-text="$t('tableNoData')">
                                        <b-thead>
                                            <b-tr>
                                                <b-th v-for="(header, index) in taxTableColumns2" :key="index">
                                                    {{ header.label }}</b-th>
                                            </b-tr>
                                        </b-thead>
                                        <b-tbody>
                                            <b-tr v-for="(item, index) in taxList2.filter(item => !item.isTaxExempt)"
                                                :key="index">
                                                <b-td>{{ index + 1 }}</b-td>
                                                <b-td class="w-172">
                                                    <validation-provider #default="{ errors }" name="taxName"
                                                        :vid="item.taxName" rules="required|max:50">
                                                        <b-input-group>
                                                            <b-form-input id="taxName" v-model="item.taxName"
                                                                :placeholder="$t('taxName')" />
                                                        </b-input-group>
                                                        <small class="text-danger">{{ errors[0] }}</small>
                                                    </validation-provider>
                                                </b-td>
                                                <b-td class="w-172">
                                                    <validation-provider #default="{ errors }" name="dineInRate"
                                                        :vid="String(item.dineInRate)" rules="required|threedigits">
                                                        <b-input-group append="%" class="input-group-merge">
                                                            <b-form-input id="dineInRate" type="number"
                                                                v-model="item.dineInRate" />
                                                        </b-input-group>
                                                        <small class="text-danger">{{ errors[0] }}</small>
                                                    </validation-provider>
                                                </b-td>
                                                <b-td class="w-172">
                                                    <validation-provider #default="{ errors }" name="pickupRate"
                                                        :vid="String(item.pickupRate)" rules="required|threedigits">
                                                        <b-input-group append="%" class="input-group-merge">
                                                            <b-form-input id="pickupRate" type="number"
                                                                v-model="item.pickupRate" />
                                                        </b-input-group>
                                                        <small class="text-danger">{{ errors[0] }}</small>
                                                    </validation-provider>
                                                </b-td>
                                                <b-td class="w-172">
                                                    <validation-provider #default="{ errors }" name="deliveryRate"
                                                        :vid="String(item.deliveryRate)" rules="required|threedigits">
                                                        <b-input-group append="%" class="input-group-merge">
                                                            <b-form-input id="deliveryRate" v-model="item.deliveryRate" />
                                                        </b-input-group>
                                                        <small class="text-danger">{{ errors[0] }}</small>
                                                    </validation-provider>
                                                </b-td>
                                                <b-td>
                                                    <validation-provider #default="{ errors }" :vid="item.remark"
                                                        name="remark" rules="max:50">
                                                        <b-form-input id="remark" v-model="item.remark"
                                                            :placeholder="$t('remark')" />
                                                        <small class="text-danger">{{ errors[0] }}</small>
                                                    </validation-provider>
                                                </b-td>
                                                <b-td>
                                                    <img src="../../../../assets/image/common/delete_d.svg"
                                                        @click="deleteGroup(index, item.taxId)" />
                                                </b-td>
                                            </b-tr>
                                            <!-- 新建税   S -->
                                            <b-tr>
                                                <b-td></b-td>
                                                <b-td @click="addNewGroup">
                                                    <img src="../../../../assets/image/common/add-primary.svg" />
                                                    <b-button variant="flat-primary" class="p-0"
                                                        style="margin-left: 0.5rem;">
                                                        {{ $t('addNewTax') }}</b-button>
                                                </b-td>
                                                <b-td></b-td>
                                                <b-td></b-td>
                                                <b-td></b-td>
                                                <b-td></b-td>
                                                <b-td></b-td>
                                            </b-tr>
                                            <!-- 新建税   E -->
                                        </b-tbody>
                                        <b-tfoot>
                                            <b-tr>
                                                <b-td>-</b-td>
                                                <b-td class="taxname">
                                                    <validation-provider #default="{ errors }" name="taxName"
                                                        :vid="taxList2[taxList2.length - 1].taxName"
                                                        rules="required|max:50">
                                                        <b-input-group>
                                                            <b-form-input id="taxName"
                                                                v-model="taxList2[taxList2.length - 1].taxName"
                                                                :placeholder="$t('taxName')" />
                                                        </b-input-group>
                                                        <small class="text-danger">{{ errors[0] }}</small>
                                                    </validation-provider>
                                                </b-td>
                                                <b-td class="dine">
                                                    <b-input-group v-if="taxList2[taxList2.length - 1].isTaxExempt"
                                                        append="%" class="input-group-merge">
                                                        <b-form-input :disabled="true"
                                                            v-model="taxList2[taxList2.length - 1].dineInRate" />
                                                    </b-input-group>
                                                </b-td>
                                                <b-td class="pickup">
                                                    <b-input-group v-if="taxList2[taxList2.length - 1].isTaxExempt"
                                                        append="%" class="input-group-merge">
                                                        <b-form-input :disabled="true"
                                                            v-model="taxList2[taxList2.length - 1].pickupRate" />
                                                    </b-input-group>
                                                </b-td>
                                                <b-td class="delivery">
                                                    <b-input-group append="%" class="input-group-merge">
                                                        <b-form-input :disabled="true"
                                                            v-model="taxList2[taxList2.length - 1].deliveryRate" />
                                                    </b-input-group>
                                                </b-td>
                                                <b-td class="remark">
                                                    <validation-provider #default="{ errors }"
                                                        :vid="taxList2[taxList2.length - 1].remark" name="remark"
                                                        rules="max:50">
                                                        <b-form-input id="remark"
                                                            v-model="taxList2[taxList2.length - 1].remark"
                                                            :placeholder="$t('remark')" />
                                                        <small class="text-danger">{{ errors[0] }}</small>
                                                    </validation-provider>
                                                </b-td>
                                                <b-td class="actions">
                                                    <b-form-checkbox v-if="taxList2[taxList2.length - 1].isTaxExempt"
                                                        v-model="taxList2[taxList2.length - 1].taxEnable" :value="1"
                                                        :unchecked-value="0" name="check-button" switch inline
                                                        @change="feeTaxSwtichBtn(2, taxList2[taxList2.length - 1].taxEnable)">
                                                    </b-form-checkbox>
                                                </b-td>
                                            </b-tr>
                                        </b-tfoot>
                                    </b-table-simple>
                                </validation-observer>
                            </b-col>
                        </b-row>

                        <!-- 按就餐方式分开设置 -->
                        <div class="d-sm-flex align-items-center mt-2">
                            <b-form-checkbox v-model.sync="type" value="2" unchecked-value="1" @change="selectTypeChange">{{
                                $t('eatwaySet') }}</b-form-checkbox>
                        </div>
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
                        <LineTitle :title="$t('roundingMode')"></LineTitle>
                        <div class="font-medium-1 my-16">{{ $t('roundingMode') }}（{{ $t('taxAmount') }}）</div>
                        <div class="font-small-4 color999">{{ $t('roundingModeRemark') }}</div>

                        <b-row class="mt-20">
                            <b-col xl="3" lg="4" md="4" sm="6" xs="12" v-for="(item, index) in roundingModeOptions" :key="index">
                                <b-form-radio v-model="roundingType" :value="item.value" @change="roundingModeChange">
                                    {{ item.text }}
                                    <div class="roundingCard mt-1" header-text-variant="white"
                                        :class="roundingCardActive == item.value ? 'roundingCardActive' : ''">
                                        <div class="card--title">{{ item.text }}</div>
                                        <div class="card-text">{{ item.a }}</div>
                                        <div class="card-text">{{ item.b }}</div>
                                        <div class="card-text">{{ item.c }}</div>
                                    </div>
                                </b-form-radio>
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
        this.taxTableColumns1 = [
            { key: 'index', label: '#' },
            { key: 'taxName', label: this.$t('taxName') },
            { key: 'taxRate', label: this.$t('taxRate') },
            { key: 'remark', label: this.$t('remark') },
            { key: 'actions', label: this.$t('actions') },
        ],
            this.taxTableColumns2 = [
                { key: 'index', label: '#' },
                { key: 'taxName', label: this.$t('taxName') },
                { key: 'dineInRate', label: this.$t('dine') },
                { key: 'pickupRate', label: this.$t('pickupAndCar') },
                { key: 'deliveryRate', label: this.$t('delivery') },
                { key: 'remark', label: this.$t('remark') },
                { key: 'actions', label: this.$t('actions') },
            ]
        return {
            roundingType: null,
            taxCalculateType: null,
            noTaxEnable: true,
            taxList1: [],
            taxList2: [],
            defaultData: [
                { deliveryRate: null, dineInRate: null,isTaxExempt:0, pickupRate:null,remark:this.$t('salestax'),taxName:'Tax1',taxRate:null},
                { deliveryRate: null, dineInRate: null,isTaxExempt:0, pickupRate:null,remark:this.$t('localBeer'),taxName:'Tax2',taxRate:null},
                { deliveryRate: null, dineInRate: null,isTaxExempt:0, pickupRate:null,remark:this.$t('localhelth'),taxName:'Tax3',taxRate:null},
            ],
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
                const {taxList1,taxList2} = this
                this.visibleOpenTime = new Date().getTime()
                this.type = newVal.taxType
                this.authCode = newVal.verifyCode
                if (this.merchantDetail.state === 'OH') {
                    this.selectTypeChange(newVal.taxType)
                }
                if(taxList1.length === 1 && taxList1.at(-1).isTaxExempt === 1){
                    taxList1.unshift(...this.defaultData)
                }
                if(taxList2.length === 1 && taxList2.at(-1).isTaxExempt === 1){
                    taxList2.unshift(...this.defaultData)
                }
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
                this.taxList1 = res.taxListMap[1].map(el => {
                    el.taxRate = el.taxRate === null ? '' : this.formatBy100(el.taxRate)
                    return el
                })
                this.taxList2 = res.taxListMap[2].map(el => {
                    el.dineInRate = el.dineInRate === null ? '' : this.formatBy100(el.dineInRate)
                    el.pickupRate = el.pickupRate === null ? '' : this.formatBy100(el.pickupRate)
                    el.deliveryRate = el.deliveryRate === null ? '' : this.formatBy100(el.deliveryRate)
                    return el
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
                    this.deleteTax(data, index, 2)
                } else {
                    this.taxList2.splice(index, 1)
                }
            } else {
                if (taxId) {
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        taxId
                    }
                    this.deleteTax(data, index, 1)
                } else {
                    this.taxList1.splice(index, 1)
                }
            }
        },
        deleteTax(data, index, num) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: this.$t('confirmTitle'),
                content: this.$t('template.deleteTaxToolTip'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true)
                    payment_tax_delete(data).then(res => {
                        this.$message.success()
                        showSubmitLoading(false)
                        hideModal()
                        num === 1 ? this.taxList1.splice(index, 1) : this.taxList2.splice(index, 1)
                    }).catch(err => {
                        showSubmitLoading(false)
                        hideModal()
                    })
                },
            })
        },
        //按就餐方式
        selectTypeChange(value) {
            if (value == "2") {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    title: this.$t('importantTitle'),
                    //重要提示
                    content: `<span class='text-danger'>${this.$t('template.taxSetToolTip')}</span>`,
                    confirmCallback: () => {
                        this.type = 2;
                        this.$bus.$emit('confirmModal', { visible: false })
                    },
                    cancelCallback: () => {
                        this.type = 1;
                    }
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
            if (val == '0') {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    title: this.$t('confirmTitle'),
                    content: this.$t('template.taxSwitchToolTip'),
                    confirmCallback: () => {
                        this.$bus.$emit('confirmModal', { visible: false })
                        this.noTaxEnable = val
                    },
                    cancelCallback: () => {
                        this.noTaxEnable = 1
                        this.type == 2 ? this.taxList2.at(-1).taxEnable = 1 : this.taxList1.at(-1).taxEnable = 1
                    }
                })
            } else {
                this.noTaxEnable = val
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
            if (this.type == 1) {
                this.$refs.modalTable01.validate().then(success => {
                    if (!success) {
                        return
                    }
                    let arr1 = JSON.parse(JSON.stringify(this.taxList1))
                    arr1.map(el => {
                        el.taxRate = this.except100(el.taxRate)
                        return el
                    })
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        noTaxEnable: this.noTaxEnable ? 1 : 0,
                        roundingType: this.roundingType,
                        taxCalculateType: this.taxCalculateType,
                        type: this.type,
                        taxDTOList: JSON.parse(JSON.stringify(arr1)),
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
                            }).catch(error => {
                                if (error.code == '10003') {
                                    this.$refs.PswAuthModal.visible = true
                                }
                            })
                        },
                    })

                })
            } else {
                this.$refs.modalTable02.validate().then(success => {
                    if (!success) {
                        return
                    }
                    let arr2 = JSON.parse(JSON.stringify(this.taxList2))
                    arr2.map(el => {
                        el.dineInRate = this.except100(el.dineInRate)
                        el.pickupRate = this.except100(el.pickupRate)
                        el.deliveryRate = this.except100(el.deliveryRate)
                        return el
                    })
                    let data = {
                        merchantId: this.userInfo.merchantId,
                        noTaxEnable: this.noTaxEnable ? 1 : 0,
                        roundingType: this.roundingType,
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
            }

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

    .card--title {
        font-weight: 700;
        padding: 1.25rem 2.5rem 0 2.5rem;
        margin-bottom: 1rem;
    }

    .card-text {
        text-align: center;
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
</style>