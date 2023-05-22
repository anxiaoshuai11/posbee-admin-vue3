<template>
    <div>
        <!-- 退款开关设置 -->
        <div class="default-card p-lg-40 p-md-40">
            <LineTitle title="退款开关设置"></LineTitle>
            <b-row>
                <b-col cols="12" lg="6" md="6" sm="6">
                    <b-card no-body class="border mt-1">
                        <b-table :items="refundSwitchList" :fields="refundSwitchData" responsive class="mb-0">
                            <template v-slot:cell(name)="data">退款功能</template>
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
        <div class="default-card p-lg-40 p-md-40 mt-1">
            <b-row>
                <b-col cols="12" lg="6" md="6" sm="6">
                    <div class="d-flex justify-content-between">
                        <LineTitle title="退款原因设置"></LineTitle>
                        <b-button class="w-94 mt-2" variant="outline-primary" @click="openDailog">{{ $t('edit')
                        }}</b-button>
                    </div>
                </b-col>
            </b-row>
            <b-row class="mt-1">
                <b-col lg="6" md="6" sm="6">
                    <b-table v-show="refundReasonList.length" class="border-e6e6e6 w-100" :items="refundReasonList"
                        responsive="lg" :fields="tableColumns1" show-empty primary-key="id" no-sort-reset hover
                        :empty-text="$t('tableNoData')">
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
import {
    payment_refund_post,
    payment_refund_get,
    quick_online_post,
} from '@/api/modules/pay'
import {order_online_base_post} from '@/api/modules/order'
import { mapState } from 'vuex'
import { sortTable } from '@/mixins/sortTable'
import RefundModal from "./components/RefundModal.vue"
export default {
    components: {
        RefundModal
    },
    mixins: [sortTable],
    data() {
        this.tableColumns1 = [
            { key: 'option', label: '退款原因' },
        ]
        this.tableColumns = [
            { key: 'sort', label: '' },
            { key: 'groupName', label: '退款原因' },
            { key: 'actions', label: '' },
        ]
        return {
            refundReasonList: [],
            refundSwitchData: [
                { key: 'name', label: '' },
                { key: 'deliveryEnable', label: '自营外卖' },
                { key: 'dineinEnable', label: '堂食' },
                { key: 'driveThruEnable', label: '车道自提' },
                { key: 'pickupEnable', label: '自提' },
            ],
            refundSwitchList: [
                { deliveryEnable: false, dineinEnable: false, driveThruEnable: false, pickupEnable: false }
            ],
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    mounted() {
        this.getRefund()
        this.getReason()
    },
    methods: {
        //获取开关
        getRefund() {
            let params = {
                merchantId: this.userInfo.merchantId
            }
            payment_refund_get(params).then(res => {
                this.refundSwitchList[0].deliveryEnable = res.deliveryEnable === 1,
                this.refundSwitchList[0].dineinEnable = res.dineinEnable === 1,
                this.refundSwitchList[0].driveThruEnable = res.driveThruEnable === 1,
                this.refundSwitchList[0].pickupEnable = res.pickupEnable === 1
            })
        },
        //获取退款原因
        getReason() {
            let data = {
                merchantId: this.userInfo.merchantId,
                type: 2
            }
            quick_online_post(data).then(res => {
                this.refundReasonList = res
            })
        },
        // 切换开关
        toggleDetails(data) {
            this.refundSwitchList.map(item => item[data.field.key] = data.value)
        },
        // 退款功能开关
        saveIntervalBtn() {
            let { deliveryEnable, dineinEnable, driveThruEnable, pickupEnable } = this.refundSwitchList[0]
            let data = {
                merchantId: this.userInfo.merchantId,
                deliveryEnable: deliveryEnable ? 1 : 0,
                dineinEnable: dineinEnable ? 1 : 0,
                driveThruEnable: driveThruEnable ? 1 : 0,
                pickupEnable: pickupEnable ? 1 : 0
            }
            payment_refund_post(data).then(res => {
                this.$message.success()
                this.getRefund()
            }).catch(err => {

            })
        },
        openDailog() {
            console.log('//');
            this.$refs.refundModal.visible = true
        },
        //退款原因 保存
        saveRefundReasonBtn(val) {
            let updateQuickTabsDTOList = val.map((v, i) => {
                let obj = {
                    merchantId: this.userInfo.merchantId,
                    name: v.name,
                    sort: v.sort,
                    tabId: v.id || null,
                    type: 2
                }
                return obj
            })
            let data = {
                merchantId: this.userInfo.merchantId,
                updateQuickTabsDTOList: updateQuickTabsDTOList
            }
            console.log( 'val', updateQuickTabsDTOList);
            order_online_base_post(data).then(res => {
                this.$message.success()
                this.$refs.refundModal.visible = false
                this.getReason()
            })
        }
    }
}

</script>


<style lang="scss" scoped>
.reasonset {
    &--item {
        /*width: 100%;*/
        background-color: #F5F5FA;
        border-radius: 4px;
        padding: 17px 20px;

        &-btn {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            border: 2px solid #E6E6E6;
            background-color: #ffffff;
            cursor: pointer;
            display: flex;
            justify-content: center;
            align-items: center;

            &:hover {
                transform: scale(1.1);
            }
        }
    }
}
</style>