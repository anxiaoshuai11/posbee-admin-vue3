<template>
    <PSidebar :visible="this.tasteDetail.visible" :title="$t('tasteOrderDetail')" @cancel="cancelFun">
        <div class="wrapper">
            <div class="line"></div>
            <div class="pt-20 px-16">
                <div class="flex-row align-items-center justify-content-between">
                    <div class="flex-column">
                        <div class="mealName">{{ resultData.mealName }}</div>
                        <div class="timeDay color999 py-12">
                            {{ mealType }}
                            {{ formatAMPM(tasteDetail.startTime,'yyyy/MM/dd hh:mm AM/PM') }}-{{ formatAMPM(tasteDetail.endTime,'yyyy/MM/dd hh:mm AM/PM') }}
                        </div>
                        <div class="price">
                            <TextPopoverTips :label="resultData.currentPrice" value="currentPrice" text-tips="costTips"/>
                        </div>
                    </div>
                    <el-button type="success" @click="exportMealInfo">{{$t('export')}}</el-button>
                </div>
                <div class="flex-row pt-40 pb-16">
                    <div>
                        <span>{{ this.$t('sumSales') }}</span>
                        <span class="color695AFF pl-8">{{ this.resultData.totalAmount }}</span>
                    </div>
                    <div class="pl-20">
                        <span>{{ this.$t('sumSaleQuantity') }}</span>
                        <span class="color695AFF pl-8">{{ this.resultData.totalSaleNum }}</span>
                    </div>
                </div>
                <div class="tableBody">
                    <b-table bordered borderless striped hover :items="tableData" :fields="tableColumns">
                        <template v-slot:cell(index)="data">
                            {{ data.index + 1 }}
                        </template>
                        <template #cell(createTime)="{ item }">
                            {{formatAMPM(item.createTime,'yyyy/MM/dd hh:mm AM/PM')}}
                        </template>
                        <template v-slot:head(unitPrice)="data">
                            <TextPopoverTips :label="data.label" value="unitPrice" text-tips="unitPriceTips"/>
                        </template>
                        <template v-slot:head(quantity)="data">
                            <TextPopoverTips :label="data.label" value="saleQuantity" text-tips="mealOrderQuantityTips"/>
                        </template>
                        <template v-slot:head(totalAmount)="data">
                            <TextPopoverTips :label="data.label" value="totalAmount" text-tips="mealSaleAmountTips"/>
                        </template>
                    </b-table>
                </div>
                <Pagination :tableData="tableData" :totalRows="total" @pagination="paginationFun"/>
            </div>
        </div>
    </PSidebar>
</template>

<script>
import { mapState } from 'vuex'
import { export_report_taste_info, report_taste_info } from '@/api/modules/report'
import { exportFileFun } from '@/utils/export'
import { formatAMPM } from '@/utils/time'
import { orderAllStatus } from '@/mixins/orderStatus'
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'

export default {
    components: { TextPopoverTips },
    data() {
        return {
            resultData: {},
            tableData: [],
            total: 0,
            pagination: {
                pageNum:1,
                pageSize:10
            },
            tableColumns: [
                {
                    key: 'index',
                    label: '#',
                    thStyle: {
                        width: '40px'
                    }
                },
                {
                    key: 'createTime',
                    label: this.$t('timeofOrder')
                },
                {
                    key: 'orderSn',
                    label: this.$t('orderNumber'),
                },
                {
                    key: 'mealName',
                    label: this.$t('initMealName'),
                },
                {
                    key: 'menuGroupName',
                    label: this.$t('initMenuGroup'),
                    thStyle: {
                        width: '300px'
                    }
                },
                {
                    key: 'unitPrice',
                    label: this.$t('unitPrice'),
                },
                {
                    key: 'quantity',
                    label: this.$t('saleQuantity'),
                },
                {
                    key: 'mealAmount',
                    label: this.$t('mealAmount')
                },
                {
                    key: 'modifierAmount',
                    label: this.$t('modifierAmount'),
                },
                {
                    key: 'totalAmount',
                    label: this.$t('saleAmount'),
                }
            ],
        }
    },
    mixins: [orderAllStatus],
    methods: {
        formatAMPM,
        cancelFun() {
            this.$store.commit('report/SET_TASTE_DETAIL', {
                visible: false
            })
        },
        getTasteInfo(optionId) {
            report_taste_info({ optionId, ...this.pagination })
                .then((res) => {
                    this.resultData = res
                    this.tableData = res.reportSingleMealVOList.list
                    this.total = res.reportSingleMealVOList.total
                })
        },
        paginationFun(val) {
            this.pagination = val
            this.getMealInfo(this.tasteDetail.optionId)
        },
        exportMealInfo(){
            const params={
                startTime: this.tasteDetail.startTime,
                endTime: this.tasteDetail.endTime,
                orderType: this.tasteDetail.orderType,
                optionId: this.tasteDetail.optionId,
            }
            export_report_taste_info(params).then(response => {
                exportFileFun(response, `${this.$t('tasteOrderDetail')}.xlsx`)
            })
        }
    },
    created() {
        this.$store.commit('report/SET_TASTE_DETAIL', {
            visible: false,
        })
    },
    watch: {
        'tasteDetail.optionId'(newVal) {
            if (!newVal) {
                return
            }
            this.getTasteInfo(newVal)
        }
    },
    computed: {
        ...mapState('report', ['tasteDetail']),
        mealType() {
            let obj = this.mealTypeOPtions.find(item => item.value === this.tasteDetail.orderType)
            return obj?.label || ''
        },
    },
}

</script>

<style>
.wrapper {
    width: 100%;
    height: calc(100vh - 140px);
    padding: 0 8vw;
    box-sizing: border-box;
    background-color: #FFFFFF;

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

    .mealName {
        font-size: 16px;
        font-style: normal;
        font-weight: 600;
        line-height: normal;
    }

    .timeDay {
        font-size: 14px;
        font-style: normal;
        font-weight: 400;
        line-height: normal;
    }

    .price {
        color: #FF3A3A;
        font-size: 16px;
        font-style: normal;
        font-weight: 700;
        line-height: normal;
    }
}

</style>
