<template>
    <div>
        <div class="flex-row align-items-end pb-16">
            <div class="timeTitle">
                Top 50
            </div>
            <span class="table-tip ml-8">({{ this.$t('payTimeStatistics') }})</span>
        </div>
        <b-table bordered borderless fixed striped hover :items="data" :fields="tableColumns" show-empty
                 :sort-by.sync="sortBy" :sort-desc.sync="sortDesc" no-local-sorting @sort-changed="sortingChanged"
        >
            <template #cell(username)="{ item }">
                {{ item.userId ? item.username : $t('guest') }} ({{!item.userId ? $t('contactMobile')+':':''}}{{ item.mobile }})
            </template>
            <template v-slot:head(saleNum)="data">
                <TextPopoverTips :label="data.label" value="customOrderQuantityTips"
                                 text-tips="customOrderQuantityTips"
                />
            </template>
            <template v-slot:head(avgAmount)="data">
                <TextPopoverTips :label="data.label" value="singleAvgPriceTips" text-tips="singleAvgPriceTips"/>
            </template>
            <template #cell(avgAmount)="{ item }">
                ${{ Number(item.avgAmount/100).toFixed(2) }}
            </template>
            <template v-slot:head(totalAmount)="data">
                <TextPopoverTips :label="data.label" value="customTotalTips" text-tips="customTotalTips"/>
            </template>
            <template #cell(totalAmount)="{ item }">
                ${{ Number(item.totalAmount/100).toFixed(2) }}
            </template>
            <template #cell(actions)="{ item }">
                <b-button variant="flat-primary" class="p-0" @click="openDetail(item)">{{ $t('detail') }}</b-button>
            </template>
            <template v-slot:empty>
                <div class="empty-table">{{$t('noMoreData')}}</div>
            </template>
        </b-table>
        <CustomDetailModal/>
    </div>
</template>

<script>

import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'
import CustomDetailModal from '@/views/report/payment/card/components/CustomDetailModal.vue'

export default {
    components: {
        TextPopoverTips,
        CustomDetailModal
    },
    props: {
        data: Array,
        updateTable: Function,
        startTime: Number,
        endTime: Number,
        orderType: String
    },
    data() {
        return {
            sortBy: 'totalAmount',
            //默认降序
            sortDesc: true,
            tableColumns: [
                {
                    key: 'username',
                    label: this.$t('customerInfo'),
                    sortable: true
                },
                {
                    key: 'saleNum',
                    label: this.$t('orderQuantity'),
                    sortable: true
                },
                {
                    key: 'avgAmount',
                    label: this.$t('singleAvgPrice'),
                    sortable: true
                },
                {
                    key: 'totalAmount',
                    label: this.$t('total'),
                    sortable: true
                },
                {
                    key: 'actions',
                    label: this.$t('actions'),
                }
            ],
        }
    },
    methods: {
        openDetail(item) {
            this.$store.commit('report/SET_CUSTOM_DETAIL', {
                visible: true,
                name: item.username,
                mobile: item.mobile,
                total: item.totalAmount,
                userId: item.userId,
                orderType: this.orderType,
                startTime: this.startTime,
                endTime: this.endTime
            })
        },
        //当表格排序发生更改时触发
        sortingChanged(ctx) {
            this.updateTable(ctx.sortDesc, ctx.sortBy)
        },
        reset() {
            this.sortBy = 'totalAmount'
            this.sortDesc = true
        }
    },
}
</script>

<style scoped lang="scss">
.timeTitle {
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}

.table-title {
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}

.table-tip {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
    color: #666;
}
</style>
