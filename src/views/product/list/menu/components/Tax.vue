<template>
    <div class="default-card mt-12 p-40" id="menuTax">
        <b-row class="mb-20">
            <b-col lg="4" md="4" sm="12" class="color333 font-weight-bolder font-medium-4">{{ $t('tax') }}</b-col>
            <b-col class="d-flex justify-content-end">
                <b-button variant="outline-primary" @click="manageTaxFun">{{ $t('taxManager') }}</b-button>
            </b-col>
        </b-row>
        <b-row class="m-0 p-0">
            <b-col lg="7" md="6" sm="12" class="p-0 m-0">
                    <b-form-checkbox class="mt-20" v-for="(item, index) in taxListMap" v-model="taxIds"
                        :value="item.taxId" :key="index" @change="taxChangeFun">
                        <span>{{ item.taxName }} </span>
                        <!--统一税-->
                        <span v-if="!item.isTaxExempt && item.type === 1">({{ parseFloat((item.taxRate * 100).toFixed(10))
                        }}%)</span>
                        <!--按就餐方式区分-->
                        <span v-if="!item.isTaxExempt && item.type === 2">
                            ({{ $t('dine') }}: {{ parseFloat((item.dineInRate * 100).toFixed(10)) }}%，{{ $t('pickupAndCar')
                            }}：{{ parseFloat((item.pickupRate * 100).toFixed(10))
}}%， {{
    $t('delivery') }} : {{ parseFloat((item.deliveryRate * 100).toFixed(10)) }}%)
                        </span>
                    </b-form-checkbox>
            </b-col>
        </b-row>
        <PswAuthModal ref="PswAuthModal" @onSuccess="checkSuccessFun" @onError="checkPswErrorFun"></PswAuthModal>
        <PswExpiredModal ref="PswExpiredModal"></PswExpiredModal>
    </div>
</template>

<script>
import { paymant_setting_tax } from '@/api/modules/product'
import { mapState } from 'vuex'

export default {
    props: {
        initData: {
            type: Object,
            default: () => {
            }
        }
    },
    data() {
        return {
            //选中
            taxIds: [],
            taxListMap: [],
            taxType: ''
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('taxList', ['actionPopup']),
        //免税的id
        isTaxExemptId() {
            let obj = this.taxListMap.find(item => item.isTaxExempt === 1)
            return obj ? obj.taxId : null
        }
    },
    watch: {
        initData(newVal) {
            let checkedArr = newVal.taxList.filter(item => item.isChange)
            this.taxIds = checkedArr.map(item => item.taxId)
        },
        'actionPopup.visible'(newVal) {
            if (!newVal) {
                this.getTaxListFun()
            }
        },
    },
    mounted() {
        this.getTaxListFun()
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data())
            this.getTaxListFun()
        },
        getTaxListFun() {
            paymant_setting_tax({
                merchantId: this.merchantDetail.merchantId
            }).then(res => {
                this.taxType = res.taxType
                this.taxListMap = res.taxListMap[res.taxType] || []
            })
        },
        taxChangeFun(val) {
            if (val[val.length - 1] === this.isTaxExemptId) {
                this.taxIds = [this.isTaxExemptId]
            } else {
                this.taxIds = val.filter(item => item !== this.isTaxExemptId)
            }
        },
        manageTaxFun() {
            this.$refs.PswAuthModal.visible = true
        },
        checkSuccessFun(val) {
            if (val) {
                this.$store.commit('taxList/SET_ACTION_POPUP', {
                    visible: true,
                    verifyCode: val,
                    taxType: this.taxType
                })
            }
        },
        checkPswErrorFun(error) {
            if (error.code == 401) {
                this.$refs.PswExpiredModal.visible = true
                this.$refs.PswAuthModal.visible = false
            }
        },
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
</style>
