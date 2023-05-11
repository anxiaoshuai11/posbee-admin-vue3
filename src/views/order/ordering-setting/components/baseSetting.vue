<template>
    <div>
        <!-- 预计取餐时间 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <LineTitle :title="$t('estimatedPickupTime')"></LineTitle>
            <b-input-group :append="$t('minutes')" class="input-group-merge w-112 mt-2">
                <!--时长-->
                <b-form-input type="number" v-model="propertyPrarms.estimatesTime" :placeholder="$t('duration')" />
            </b-input-group>
            <!--保存-->
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>

        <!-- 商家接单方式 -->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('merchantsTakeOrdersMethods')"></LineTitle>
            <b-form-group class="mt-16">
                <b-form-radio-group v-model="propertyPrarms.autoAccept" :options="takeOrdersMethodsOptions"></b-form-radio-group>
            </b-form-group>
            <div class="color999">自动接单为客户下单后，商家不需要确认订单，直接把订单下发给厨房;手动接单为客户下单后，商家需要手动确认下单后，才会把订单下发给厨房</div>
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>
        <!-- 单号管理 -->
        <div class="default-card mt-1 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('numberManage')"></LineTitle>
            <div class="d-flex align-items-center mt-2">
                <div class="color333 mr-1">{{ $t('numberManageTip') }}</div>
                <b-form-input class="w-112" type="number" v-model="propertyPrarms.startNum"  />
            </div>
            <!--保存-->
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>

    </div>
</template>
<script>
import {
    order_base_get,
    order_base_post
} from '@/api/modules/order'
import { mapState } from 'vuex'

export default {
   
    data() {
        return {
            propertyPrarms:{
                estimatesTime: null,
                autoAccept: 1,
                startNum: null
            },
            takeOrdersMethodsOptions: [
                { text: '自动接单', value: 1 },
                { text: '手动接单', value: 0 }]

        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    mounted() {
        this.getOrderBase()
    },
    methods: {
        //获取基础设置
        getOrderBase() {
            let params = {
                merchantId: this.userInfo.merchantId
            }
            order_base_get({
                ...params

            }).then(res => {
                this.propertyPrarms = res

            }).catch(err => {
                this.showLoading = false
            })
        },
        //保存
        saveIntervalBtn() { 
            let data = {
                ...this.propertyPrarms,
                merchantId: this.userInfo.merchantId
            }
            this.showLoading = true
            order_base_post({
                ...data

            }).then(res => {
                this.$message.success()
                this.getOrderBase()
            }).catch(err => {
                this.showLoading = false
            })
        }
    }
}

</script>
<style lang="scss" scoped>
.base {
    width: 100%;
}
</style>