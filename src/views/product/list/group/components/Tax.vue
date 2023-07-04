<template>
    <div class="default-card mt-12 py-40" id="mealPriceTax">
        <b-row class="px-40 mx-0 mb-28">
            <b-col lg="8" md="8" sm="12" class="p-0">
                <div class="color333 font-weight-bolder font-medium-4">{{$t('tax')}}</div>
            </b-col>
            <b-col lg="4" md="4" sm="12" class="d-flex justify-content-end">
                <b-button variant="outline-primary" @click="manageTaxFun">{{ $t('taxManager') }}</b-button>
            </b-col>
        </b-row>
        <div class="px-40">{{ $t('inheritPraentTAX') }}</div>
        <div class="px-40 mt-20">
            <b-form-radio
                v-for="item in inheritOptions"
                class="mb-20"
                v-model="taxForm.taxExtengEnable"
                name="inherit-radios"
                :value="item.value"
                :key="item.value"
            >
                <span>{{item.text}}</span>
            </b-form-radio>
        </div>
        <div class="px-40 ml-40 d-flex flex-wrap bgFAFAFF pt-24 pb-8 pl-20 tax-extend">
            <b-form-checkbox
                    class="mr-28 mb-16"
                    v-for="(item, index) in taxListMap"
                    v-model="taxForm.taxIds"
                    :value="item.taxId"
                    :key="index"
                    @change="taxChangeFun"
                    :disabled="taxForm.taxExtengEnable === 1"
            >
                <span>{{item.taxName}} </span>
                <!--统一税-->
                <span v-if="!item.isTaxExempt && item.type === 1">({{item.taxRate}}%)</span>
                <!--按就餐方式区分-->
                <span v-if="!item.isTaxExempt && item.type === 2">
                    ( {{ $t('dine') }}: {{item.dineInRate}}%， {{ $t('pickupAndCar') }}: {{item.pickupRate}}%， {{ $t('delivery') }} : {{item.deliveryRate}}%)
                </span>
            </b-form-checkbox>
        </div>
        <PswAuthModal ref="PswAuthModal" @onSuccess="checkSuccessFun"></PswAuthModal>
    </div>
</template>

<script>
    import {paymant_setting_tax} from '@/api/modules/product'
    import {mapState} from 'vuex'
    import i18n from '@/libs/i18n'

    export default {
        props: {
            initData: {
                type: Object,
                default: () => {}
            }
        },
        data() {
            this.inheritOptions = [
                {text: i18n.t('yes'), value: 1},
                {text: i18n.t('configuration'), value: 0},
            ]
            return {
                taxForm: {
                    //继承父级税收设置
                    taxExtengEnable: 1,
                    //税收独立配置
                    taxIds: []
                },
                taxListMap: []
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('groupList', ['actionPopup']),
            //免税的id
            isTaxExemptId() {
                let obj = this.taxListMap.find(item => item.isTaxExempt === 1)
                return obj ? obj.taxId : null
            }
        },
        watch: {
            initData(newVal) {
                if(!newVal.name) {
                    return
                }
                this.taxForm.taxExtengEnable = newVal.taxExtengEnable
                let list = newVal.taxList?.filter(item => item.isChange)
                this.taxForm.taxIds = list.map(item => {
                    return item.taxId
                })
            }
        },
        methods: {
            resetData() {
                Object.assign(this.$data, this.$options.data())
                this.taxListMapFun()
            },
            taxListMapFun() {
                paymant_setting_tax({
                    merchantId: this.merchantDetail.merchantId
                }).then(res => {
                    this.taxListMap = res.taxListMap[res.taxType] || []
                })
            },
            taxChangeFun(val) {
                if (val[val.length - 1] === this.isTaxExemptId) {
                    this.taxForm.taxIds = [this.isTaxExemptId]
                } else {
                    this.taxForm.taxIds = val.filter(item => item !== this.isTaxExemptId)
                }
            },
            manageTaxFun() {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    // `<div class="font-weight-bolder">确认要离开该界面？</div><div class="mt-20">如果要离开该界面，将不会保存您的以上修改。</div>
                    content: `<div class="font-weight-bolder">${this.$t('leavePage')}</div><div class="mt-20">${this.$t('leaveNOSave')}</div>`,
                    confirmCallback: ({hideModal}) => {
                        hideModal()
                        this.$refs.PswAuthModal.visible = true
                    }
                })
            },
            checkSuccessFun(val) {
                if(val) {
                    this.$router.push({
                        name: 'pay-set',
                        params: {
                            tabIndex: 1
                        }
                    })
                }
            }
        }
    }

</script>

<style lang="scss" scoped>
    .h-76 {
        height: 76px;
    }

    .h-40 {
        height: 40px;
    }

    ::v-deep .custom-radio {
        margin-top: 20px;
    }
    .tax-extend{
        width: fit-content;
    }
</style>
