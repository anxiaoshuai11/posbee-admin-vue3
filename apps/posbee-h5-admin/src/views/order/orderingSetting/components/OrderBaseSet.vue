<template>
    <div>
        <!-- 预计取餐时间 -->
        <div class="p-40 p-sm-32 p-xs-28">
            <validation-observer #default="{ invalid }">
                <LineTitle :title="pickupTimeText"></LineTitle>
                <validation-provider #default="{ errors }" vid="estimatesTime" :name="$t('pickupTime')" rules="required|positive|integer">
                    <div>
                        <b-input-group :append="$t('minutes')" class="input-group-merge w-128 mt-2">
                            <!--时长-->
                            <b-form-input type="text" id="estimatesTime" v-model="propertyPrarms.estimatesTime" :placeholder="$t('duration')" onkeyup="value = value.replace(/[^\d.]/g, '')" />
                        </b-input-group>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </div>
                </validation-provider>
                <!--保存-->
                <b-button class="w-94 mt-2" :disabled="invalid" variant="primary" @click="saveTakePackTime">{{ $t('save') }}</b-button>
            </validation-observer>
        </div>

        <!-- 商家接单方式 -->
        <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('merchantsTakeOrdersMethods')"></LineTitle>
            <b-form-group class="mt-16">
                <b-form-radio-group v-model="propertyPrarms.autoAccept" :options="takeOrdersMethodsOptions"></b-form-radio-group>
            </b-form-group>
            <div class="color999" v-show="propertyPrarms.autoAccept === 1">{{ $t('autoAccessTip') }}</div>
            <div class="color999" v-show="propertyPrarms.autoAccept === 0">{{ $t('notAutoAccessTip') }}</div>
            <b-button class="w-94 mt-2" variant="primary" @click="saveAutoAccept">{{ $t('save') }}</b-button>
        </div>
        <!-- 单号管理 -->
        <div class="default-card mt-1 p-40 p-sm-32 p-xs-28">
            <validation-observer #default="{ invalid }">
                <LineTitle :title="$t('numberManage')"></LineTitle>
                <div class="d-flex align-items-center mt-2">
                    <div class="color333 mr-1">{{ $t('template.numberManageTip') }}</div>
                    <validation-provider #default="{ errors }" :name="$t('number')" rules="required|positive|integer|between:1,999">
                        <b-form-input class="w-112" id="startNum" type="text" v-model="propertyPrarms.startNum" onkeyup="value = value.replace(/[^\d.]/g, '')" placeholder="1~999" />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </div>
                <!--保存-->
                <b-button class="w-94 mt-2" :disabled="invalid" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
            </validation-observer>
        </div>
    </div>
</template>
<script>
import { order_base_get, order_base_post } from '@/api/modules/order';
import { mapState } from 'vuex';
import { language_dingstyle_map } from '@/api/modules/language';
export default {
    data() {
        return {
            propertyPrarms: {
                estimatesTime: 20,
                autoAccept: 1,
                startNum: ''
            },
            takeOrdersMethodsOptions: [
                { text: this.$t('autoAccess'), value: 1 },
                { text: this.$t('notAutoAccess'), value: 0 }
            ],
            orderTypeOptions: {}
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        pickupTimeText() {
            const title = (this.orderTypeOptions.pickup || this.$t('pickup')) + '/' + (this.orderTypeOptions.curbside || this.$t('carPickUp'));
            return this.$t('pickupTime') + '(' + title + ')';
        }
    },

    mounted() {
        this.getOrderBase();
        this.getOrderTypeMap();
    },
    methods: {
        //获取基础设置
        getOrderBase() {
            let params = {
                merchantId: this.merchantDetail.merchantId
            };
            order_base_get({
                ...params
            })
                .then((res) => {
                    this.propertyPrarms = res;
                })
                .catch((err) => {});
        },
        //保存单号
        saveIntervalBtn() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let data = {
                startNum: Number(this.propertyPrarms.startNum),
                merchantId: this.merchantDetail.merchantId
            };
            this.$bus.$emit('confirmModal', {
                visible: true,
                //确认单号
                content: this.$t('setNumberTip'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    order_base_post(data)
                        .then((res) => {
                            showSubmitLoading(false);
                            this.$message.success();
                            this.getOrderBase();
                            hideModal();
                        })
                        .catch((err) => {});
                }
            });
        },

        //预计取餐时间
        saveTakePackTime() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let data = {
                estimatesTime: this.propertyPrarms.estimatesTime,
                merchantId: this.merchantDetail.merchantId
            };
            order_base_post(data).then((res) => {
                this.$message.success();
            });
        },
        //自动接单
        saveAutoAccept() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let data = {
                autoAccept: this.propertyPrarms.autoAccept,
                merchantId: this.merchantDetail.merchantId
            };
            order_base_post(data).then((res) => {
                this.$message.success();
            });
        },
        //获取订单类型映射
        getOrderTypeMap() {
            language_dingstyle_map(this.merchantDetail.merchantId).then((res) => {
                this.orderTypeOptions = res;
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.base {
    width: 100%;
}
</style>
