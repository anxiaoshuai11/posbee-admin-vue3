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
                    <b-table v-show="sortList1.length" class="border-e6e6e6 w-100" :items="sortList1" responsive="lg"
                        :fields="tableColumns1" show-empty primary-key="id" no-sort-reset hover
                        :empty-text="$t('tableNoData')">
                        <template #cell(option)="{ item }">
                            {{ item.option }}
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </div>

        <!-- 退款弹层 -->
        <RefundModal ref="refundModal"></RefundModal>


    </div>
</template>
<script>
import {
    payment_refund_post,
    payment_refund_get
} from '@/api/modules/pay'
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
            sortList1: [
                { id: 1, option: "出餐太慢" },
                { id: 2, option: "服务质量问题" },
                { id: 3, option: "客户不满意" },
            ],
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
            sortList: [
                { id: 1, groupName: '服务质量问题' },
                { id: 2, groupName: '出餐太慢' },
                { id: 3, groupName: '客户不满意' },
            ],

        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    mounted() {
        // this.getRefund()
    },
    methods: {
        //获取页面设置
        getRefund() {
            let params = {
                merchantId: this.userInfo.merchantId
            }
            payment_refund_get(params).then(res => {
                console.log(res, '退款');
            })
        },
        toggleDetails(data) {
            this.refundSwitchList.map(item => item[data.field.key] = data.value)
        },
        saveIntervalBtn() {
            console.log(this.refundSwitchList, 'refundSwitchList');
            
        },
        openDailog() {
            this.$refs.refundModal.visible = true
        },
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