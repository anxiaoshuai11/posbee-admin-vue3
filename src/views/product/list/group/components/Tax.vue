<template>
    <div class="default-card mt-12 py-40" id="mealPriceTax">
        <b-row class="px-40  mb-20">
            <b-col lg="4" md="4" sm="12" class="color333 font-weight-bolder font-medium-4" @click="manageTaxFun">
                <span class="mr-1" style="vertical-align: middle;">{{ $t('tax') }}</span>
                <svg class="cursor-pointer user-select-none" xmlns="http://www.w3.org/2000/svg" width="24" height="24"
                    viewBox="0 0 24 24" fill="none">
                    <path fill-rule="evenodd" clip-rule="evenodd"
                        d="M20.7934 9.15493C21.2867 9.15493 21.672 9.54175 21.7908 10.1399C21.7993 10.182 22 11.1943 22 12.006C22 12.8166 21.7993 13.8285 21.7908 13.8703C21.672 14.4688 21.2861 14.856 20.8075 14.856H20.7078C19.3746 14.856 18.2903 15.8888 18.2903 17.1586C18.2903 17.557 18.485 18.0006 18.5009 18.0368L18.5016 18.0386C18.7469 18.564 18.5574 19.2091 18.0598 19.5403L18.0224 19.5632L15.4775 20.899C15.3164 20.9649 15.1404 21 14.9544 21C14.5565 21 14.1677 20.8411 13.9146 20.5771C13.6404 20.289 12.6881 19.4689 11.9487 19.4689C11.2666 19.4689 10.3377 20.2015 9.99493 20.5543C9.62379 20.9407 8.93742 21.0794 8.42986 20.8667L8.3924 20.8505L5.93809 19.5389C5.44188 19.209 5.25383 18.564 5.49911 18.0358L5.49914 18.0357C5.50749 18.017 5.70976 17.5619 5.70976 17.1586C5.70976 15.8888 4.62538 14.856 3.29221 14.856H3.20667C2.71327 14.856 2.32801 14.4688 2.20926 13.8703C2.20041 13.8285 2 12.8166 2 12.006C2 11.1943 2.20041 10.182 2.20926 10.14C2.32801 9.54175 2.71327 9.15495 3.19114 9.15495H3.29221C4.62538 9.15495 5.70976 8.12216 5.70976 6.852C5.70976 6.45086 5.5123 6.00383 5.49886 5.97338L5.49841 5.97237C5.25381 5.44721 5.44325 4.80121 5.9409 4.47097L5.97979 4.44739L8.57053 3.09544C9.07666 2.88909 9.75458 3.02911 10.1271 3.40211C10.3985 3.67243 11.3316 4.44402 12.0513 4.44402C12.7617 4.44402 13.6927 3.6876 13.9627 3.42231C14.3359 3.05202 15.0209 2.91971 15.5214 3.12643L15.5581 3.14357L18.0598 4.47025C18.5574 4.80183 18.7462 5.44785 18.5002 5.97502L18.4994 5.97679C18.4838 6.01276 18.2902 6.45931 18.2902 6.85198C18.2902 8.12214 19.3746 9.15493 20.7078 9.15493H20.7934ZM20.3897 13.4858C20.4399 13.2044 20.5495 12.5304 20.5495 12.0059C20.5495 11.4838 20.4399 10.8068 20.3897 10.5247C18.3899 10.3689 16.8397 8.7769 16.8397 6.852C16.8397 6.30664 17.0207 5.78621 17.1175 5.54854L14.9764 4.41577C14.971 4.42054 14.965 4.42601 14.9582 4.43214C14.8474 4.53201 14.5425 4.80703 14.1302 5.08297C13.3958 5.57581 12.6967 5.8256 12.0513 5.8256C11.3996 5.8256 10.6955 5.57109 9.95604 5.06849C9.52202 4.77426 9.20463 4.47837 9.10779 4.38612L6.8832 5.55055C6.97934 5.78958 7.16031 6.3117 7.16031 6.852C7.16031 8.7769 5.6101 10.3689 3.61102 10.5247C3.56012 10.8062 3.45055 11.4804 3.45055 12.0059C3.45055 12.5304 3.56012 13.2044 3.61102 13.4858C5.6101 13.642 7.16031 15.2336 7.16031 17.1585C7.16031 17.6978 6.98428 18.2115 6.88248 18.463L8.97062 19.5766C9.0795 19.4675 9.39051 19.1726 9.81747 18.8764C10.5675 18.3512 11.2842 18.0863 11.9487 18.0863C12.6189 18.0863 13.3413 18.358 14.0949 18.8899C14.5239 19.1942 14.8392 19.4972 14.946 19.6036L17.1168 18.4617C17.0207 18.2223 16.8397 17.7019 16.8397 17.1585C16.8397 15.2336 18.3899 13.642 20.3897 13.4858ZM8.39877 11.9928C8.39877 10.1245 9.99492 8.60419 11.9565 8.60419C13.9181 8.60419 15.5143 10.1245 15.5143 11.9928C15.5143 13.8615 13.9181 15.3811 11.9565 15.3811C9.99494 15.3811 8.39877 13.8615 8.39877 11.9928ZM11.9565 13.9995C13.1187 13.9995 14.0638 13.0993 14.0638 11.9928C14.0638 10.8869 13.1187 9.98645 11.9565 9.98643C10.7944 9.98643 9.84999 10.8869 9.84999 11.9928C9.84999 13.0993 10.7944 13.9995 11.9565 13.9995Z"
                        fill="#999999" />
                </svg>
            </b-col>
        </b-row>
        <div class="line mb-32"></div>
        <div class="px-40">{{ $t('inheritPraentTAX') }}</div>
        <div class="px-40 mt-20">
            <b-form-radio v-for="item in inheritOptions" class="mb-20" v-model="taxForm.taxExtengEnable"
                name="inherit-radios" :value="item.value" :key="item.value" @change="taxRadioChange">
                <span>{{ item.text }}</span>
            </b-form-radio>
        </div>
        <div class="px-40 ml-40 d-flex flex-wrap bgFAFAFF pt-24 pb-8 pl-20 tax-extend">
            <b-form-checkbox class="mr-28 mb-16" v-for="(item, index) in taxListMap" v-model="taxForm.taxIds"
                :value="item.taxId" :key="index" @change="taxChangeFun" :disabled="taxForm.taxExtengEnable === 1">
                <span>{{ item.taxName }} </span>
                <!--统一税-->
                <span v-if="!item.isTaxExempt && item.type === 1">({{ parseFloat((item.taxRate * 100).toFixed(10))
                }}%)</span>
                <!--按就餐方式区分-->
                <span v-if="!item.isTaxExempt && item.type === 2">
                    ( {{ $t('dine') }}: {{ parseFloat((item.dineInRate * 100).toFixed(10)) }}%， {{ $t('pickupAndCar') }}:
                    {{ parseFloat((item.pickupRate * 100).toFixed(10)) }}%， {{ $t('delivery') }} :
                    {{ parseFloat((item.deliveryRate * 100).toFixed(10)) }}%)
                </span>
            </b-form-checkbox>
        </div>
        <PswAuthModal ref="PswAuthModal" @onSuccess="checkSuccessFun"></PswAuthModal>

    </div>
</template>

<script>
import { paymant_setting_tax } from '@/api/modules/product'
import { mapState } from 'vuex'
import i18n from '@/libs/i18n'


export default {
    props: {
        initData: {
            type: Object,
            default: () => { }
        }
    },
    data() {
        this.inheritOptions = [
            { text: i18n.t('yes'), value: 1 },
            { text: i18n.t('configuration'), value: 0 },
        ]
        return {
            taxForm: {
                //继承父级税收设置
                taxExtengEnable: 1,
                //税收独立配置
                taxIds: []
            },
            taxListMap: [],
            taxType: '',
            curIdS: []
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
            if (!newVal.name) {
                return
            }
            this.taxForm.taxExtengEnable = newVal.taxExtengEnable
            let list = newVal.taxList?.filter(item => item.isChange)
            this.taxForm.taxIds = list.map(item => {
                return item.taxId
            })
            this.curIdS = JSON.parse(JSON.stringify(this.taxForm.taxIds))
        },
        'actionPopup.visible'(newVal) {
            if (!newVal) {
                this.taxListMapFun()
            }
        },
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
                this.taxType = res.taxType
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
        taxRadioChange(val){
            if(val === 1){
                this.$set(this.taxForm, 'taxIds', this.curIdS)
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

.tax-extend {
    width: fit-content;
}
</style>
