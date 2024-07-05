<template>
    <div>
        <div class="py-16 flex-row align-items-center justify-content-between">
            <div class="table-title">
                <span>{{ this.$t('tasteSaleTop') }}</span>
            </div>
            <el-button @click="goRouter">{{ this.$t('seeMore') }}</el-button>
        </div>
        <b-table bordered borderless responsive striped hover :items="tableData" :fields="tableColumns" show-empty>
            <template v-slot:cell(index)="data">
                {{ data.index + 1 }}
            </template>
            <template v-slot:cell(modifierGroupName)="{ item }">
                <div>
                    {{ item.modifierGroupName }}
                    <span v-if="item.groupIsDelete !== 0" class="color999">({{ deleteText }})</span>
                </div>
            </template>
            <template v-slot:cell(modifierOptionName)="{ item }">
                <div>
                    {{ item.modifierOptionName }}
                    <span v-if="item.optionIsDelete !== 0" class="color999">({{ deleteText }})</span>
                </div>
            </template>
            <template v-slot:head(unitPrice)="data">
                <TextPopoverTips :label="data.label" value="tasteCost" text-tips="costTips" />
            </template>
            <template #cell(unitPrice)="{ item }">${{ Number(item.unitPrice / 100).toFixed(2) }}</template>
            <template v-slot:head(saleNum)="data">
                <TextPopoverTips :label="data.label" value="tasteOrderQuantity" text-tips="tasteOrderQuantityTips" />
            </template>
            <template v-slot:head(totalAmount)="data">
                <TextPopoverTips :label="data.label" value="tasteSaleAmount" text-tips="tasteSaleAmountTips" />
            </template>
            <template #cell(totalAmount)="{ item }">${{ Number(item.totalAmount / 100).toFixed(2) }}</template>
            <template #cell(actions)="{ item }">
                <b-button variant="flat-primary" class="p-0" @click="openDetail(item)">{{ $t('detail') }}</b-button>
            </template>
            <template v-slot:empty>
                <div class="empty-table">{{ $t('noMoreData') }}</div>
            </template>
        </b-table>
    </div>
</template>

<script>
import { report_sale_modifier, report_sale_modifier_analysis } from '@/api/modules/report';
import { mapState } from 'vuex';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';

export default {
    components: { TextPopoverTips },
    props: {
        startTime: Number,
        endTime: Number,
        orderType: Array,
        orderChannel: Array
    },
    data() {
        return {
            tableData: [],
            deleteText: this.$t('deleted'),
            tableColumns: [
                {
                    key: 'index',
                    label: '#',
                    thStyle: {
                        width: '40px'
                    }
                },
                {
                    key: 'modifierOptionName',
                    label: this.$t('tasteOptionsName')
                    // thStyle: {
                    //     width: '300px'
                    // }
                },
                {
                    key: 'modifierGroupName',
                    label: this.$t('chargeName')
                },
                {
                    key: 'unitPrice',
                    label: this.$t('cost')
                },
                {
                    key: 'saleNum',
                    label: this.$t('saleQuantity'),
                    sortable: true
                },
                {
                    key: 'totalAmount',
                    label: this.$t('saleAmount'),
                    sortable: true
                },
                {
                    key: 'actions',
                    label: this.$t('actions')
                }
            ]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        getSaleTasteLibrary() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType && this.orderType.length ? this.orderType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.orderChannel && this.orderChannel.length ? this.orderChannel.join(',') : ''
            };
            report_sale_modifier_analysis(data).then((res) => {
                // const arr=[]
                // res.map((item)=>{
                //     item.modifierOptionReportVOList.map((item2)=>{
                //         arr.push({
                //             ...item2,
                //             isDel: item.isDel,
                //             modifierGroupName: item.modifierGroupName,
                //             optionId: item.optionId,
                //             unitPrice: (item2.unitPrice/100).toFixed(2),
                //             totalAmount: (item2.totalAmount/100).toFixed(2)
                //         })
                //     })
                // })
                this.tableData = res;
            });
        },
        openDetail(item) {
            this.$store.commit('report/SET_TASTE_DETAIL', {
                visible: true,
                optionId: item.modifierOptionId,
                orderType: this.orderType && this.orderType.length ? this.orderType.join(',') : '',
                orderChannel: this.orderChannel && this.orderChannel.length ? this.orderChannel.join(',') : '',
                startTime: this.startTime,
                endTime: this.endTime
            });
        },
        goRouter() {
            this.$router.push({
                name: 'taste-analysis'
            });
        }
    },
    created() {
        this.getSaleTasteLibrary();
    }
};
</script>

<style scoped lang="scss">
.table-title {
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}
@media screen and (max-width: 576px) {
    .table-title {
        font-size: 16px;
    }
}
</style>
