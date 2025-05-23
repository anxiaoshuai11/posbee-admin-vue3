<template>
    <Modal v-model="customReportDetail.visible" :title="$t('detail')" size="lg" @cancel="cancelFun">
        <div class="detail-box">
            <div class="w-full flex-row align-items-center justify-content-between mb-16">
                <div class="title">
                    {{ customReportDetail.mobile }}
                </div>
                <div>
                    {{ $t('total') }}
                    <span style="color: red">${{ Number(customReportDetail.total / 100).toFixed(2) }}</span>
                </div>
            </div>
            <div class="tableBody">
                <b-table responsive bordered borderless striped hover :items="tableData" :fields="tableColumns" show-empty>
                    <template #cell(payTime)="{ item }">
                        <div style="width: 150px">
                            {{ Date.intlDateTimeFormat({ timestamp: item.payTime, format: 'YYYY-MM-DD hh:mm:ss' }) }}
                        </div>
                    </template>
                    <template #cell(orderSn)="{ item, index }">
                        <div class="orderSn" :id="`orderSn-${index}-${item.orderSn}`">{{ item.orderSn }}</div>
                        <b-tooltip :target="`orderSn-${index}-${item.orderSn}`" triggers="hover" placement="bottom">{{ item.orderSn }}</b-tooltip>
                    </template>
                    <template #cell(payAmount)="{ item }">${{ Number(item.payAmount / 100).toFixed(2) }}</template>
                    <template v-slot:empty>
                        <div class="empty-table">{{ $t('noMoreData') }}</div>
                    </template>
                </b-table>
            </div>
        </div>
        <div class="footer" slot="footer">
            <div>
                <b-button class="ws-noWrp cancel-btn mr-20" variant="outline-primary" @click="cancelFun">
                    {{ $t('closeBtn') }}
                </b-button>
            </div>
        </div>
    </Modal>
</template>

<script>
import { mapState } from 'vuex';
import { report_customer_card_detail } from '@/api/modules/report';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';
export default {
    components: { TextPopoverTips },
    data() {
        return {
            tableData: [],
            tableColumns: [
                {
                    key: 'payTime',
                    label: this.$t('payTime')
                },
                {
                    key: 'orderSn',
                    label: this.$t('orderNumber')
                },
                {
                    key: 'cardType',
                    label: this.$t('cardType')
                },
                {
                    key: 'payAmount',
                    label: this.$t('payAmount')
                }
            ]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('report', ['customReportDetail'])
    },
    methods: {
        cancelFun() {
            this.$store.commit('report/SET_CUSTOM_DETAIL', {
                visible: false,
                mobile: 0
            });
        },
        getDetailData() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                mobile: this.customReportDetail.mobile,
                userId: this.customReportDetail.userId,
                orderType: this.customReportDetail.orderType,
                startTime: this.customReportDetail.startTime,
                endTime: this.customReportDetail.endTime
            };
            report_customer_card_detail(params).then((res) => {
                this.tableData = res;
            });
        }
    },
    watch: {
        'customReportDetail.mobile'(newVal) {
            if (newVal !== 0) {
                this.getDetailData(newVal);
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.title {
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}

.footer {
    width: 100%;
    display: flex;
    justify-content: end;
    align-items: center;
}

.orderSn {
    width: 200px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.tableBody {
    height: 400px;
    overflow-x: hidden;
    overflow-y: scroll;
    -ms-overflow-style: none;
    scrollbar-width: none;

    &::-webkit-scrollbar {
        display: none;
    }
}

.detail-box {
    padding: 1rem 2rem;
}
@media screen and (max-width: 750px) {
    .detail-box {
        padding: 0 !important;
    }
}
</style>
