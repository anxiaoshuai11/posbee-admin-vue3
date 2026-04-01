<template>
    <div>
        <!-- 退款开关设置 -->
        <div class="default-card p-40 p-xs-28">
            <LineTitle :title="$t('refundSwitchSet')"></LineTitle>
            <b-row>
                <b-col cols="12" lg="6" md="12" sm="12">
                    <b-card no-body class="border mt-1">
                        <b-table :items="refundSwitchList" :fields="refundSwitchData" responsive class="mb-0">
                            <template v-slot:cell(name)="data">{{ $t('refundFun') }}</template>
                            <template v-slot:cell()="data">
                                <b-form-checkbox v-model="data.value" @change="toggleDetails(data)"></b-form-checkbox>
                            </template>
                        </b-table>
                    </b-card>
                </b-col>
            </b-row>
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>
        <!-- 退款原因设置 -->
        <div class="default-card p-40 p-xs-28 mt-1">
            <b-row>
                <b-col cols="12" lg="6" md="12" sm="12">
                    <div class="d-flex justify-content-between">
                        <LineTitle :title="$t('refundReasonSet')"></LineTitle>
                        <b-button class="w-94 mt-2" variant="outline-primary" @click="openDailog">{{ $t('edit') }}</b-button>
                    </div>
                </b-col>
            </b-row>
            <b-row class="mt-1">
                <b-col lg="6" md="6" sm="6">
                    <b-table
                        v-show="refundReasonList.length"
                        class="border-e6e6e6 w-100"
                        :items="refundReasonList"
                        responsive="lg"
                        :fields="tableColumns1"
                        show-empty
                        primary-key="id"
                        no-sort-reset
                        hover
                        :empty-text="$t('tableNoData')"
                    >
                        <template #cell(option)="{ item }">
                            {{ item.name }}
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </div>

        <!-- 退款弹层 -->
        <RefundModal ref="refundModal" @saveBtn="saveRefundReasonBtn"></RefundModal>
    </div>
</template>
<script>
import { payment_refund_post, payment_refund_get, quick_online_post } from '@/api/modules/pay';
import { order_online_base_post } from '@/api/modules/order';
import { mapState } from 'vuex';
import { sortTable } from '@/mixins/sortTable';
import RefundModal from './components/RefundModal.vue';
export default {
    components: {
        RefundModal
    },
    mixins: [sortTable],
    props: {
        orderTypeOptions: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        this.tableColumns1 = [{ key: 'option', label: this.$t('refundReason') }];
        this.tableColumns = [
            { key: 'sort', label: '' },
            { key: 'groupName', label: this.$t('refundReason') },
            { key: 'actions', label: '' }
        ];
        return {
            refundReasonList: [],
            refundSwitchData: [
                { key: 'name', label: '' },
                { key: 'pickupEnable', label: this.orderTypeOptions.pickup || this.$t('pickup') },
                { key: 'driveThruEnable', label: this.orderTypeOptions.curbside || this.$t('carPickUp') },
                { key: 'deliveryEnable', label: this.orderTypeOptions.delivery || this.$t('delivery') }
            ],
            refundSwitchList: [{ deliveryEnable: false, driveThruEnable: false, pickupEnable: false }]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        orderTypeOptions: {
            handler(newVal) {
                this.refundSwitchData = [
                    { key: 'name', label: '' },
                    { key: 'pickupEnable', label: newVal.pickup || this.$t('pickup') },
                    { key: 'driveThruEnable', label: newVal.curbside || this.$t('carPickUp') },
                    { key: 'deliveryEnable', label: newVal.delivery || this.$t('delivery') }
                ];
            },
            deep: true
        }
    },
    mounted() {
        console.log('this.orderTypeOptions', this.orderTypeOptions);
        this.getRefund();
        this.getReason();
    },
    methods: {
        //获取开关
        getRefund() {
            let params = {
                merchantId: this.merchantDetail.merchantId
            };
            payment_refund_get(params).then((res) => {
                if (res) {
                    (this.refundSwitchList[0].deliveryEnable = res.deliveryEnable === 1),
                        (this.refundSwitchList[0].driveThruEnable = res.driveThruEnable === 1),
                        (this.refundSwitchList[0].pickupEnable = res.pickupEnable === 1);
                }
            });
        },
        //获取退款原因
        getReason() {
            let data = {
                merchantId: this.merchantDetail.merchantId,
                type: 2
            };
            quick_online_post(data).then((res) => {
                this.refundReasonList = res;
            });
        },
        // 切换开关
        toggleDetails(data) {
            this.refundSwitchList.map((item) => (item[data.field.key] = data.value));
        },
        // 退款功能开关
        saveIntervalBtn() {
            let { deliveryEnable, driveThruEnable, pickupEnable } = this.refundSwitchList[0];
            let data = {
                merchantId: this.merchantDetail.merchantId,
                deliveryEnable: deliveryEnable ? 1 : 0,
                driveThruEnable: driveThruEnable ? 1 : 0,
                pickupEnable: pickupEnable ? 1 : 0
            };
            payment_refund_post(data)
                .then((res) => {
                    this.$message.success();
                    this.getRefund();
                })
                .catch((err) => {});
        },
        openDailog() {
            this.$refs.refundModal.visible = true;
            this.$refs.refundModal.getRefund();
        },
        //退款原因 保存
        saveRefundReasonBtn(val, deleteVal, { showSubmitLoading }) {
            showSubmitLoading(true);
            let updateQuickTabsDTOList = val.map((v, i) => {
                let obj = {
                    merchantId: this.merchantDetail.merchantId,
                    name: v.name,
                    sort: v.sort,
                    tabId: v.id || null,
                    type: 2,
                    isDelete: 0
                };
                return obj;
            });
            let data = {
                merchantId: this.merchantDetail.merchantId,
                updateQuickTabsDTOList: updateQuickTabsDTOList.concat(deleteVal)
            };

            order_online_base_post(data).then((res) => {
                this.$message.success();
                this.$refs.refundModal.visible = false;
                this.getReason();
                showSubmitLoading(false);
            });
        }
    }
};
</script>

<style lang="scss" scoped></style>
