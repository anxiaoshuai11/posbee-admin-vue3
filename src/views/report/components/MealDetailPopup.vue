<template>
    <PSidebar :visible="this.mealDetail.visible" :title="$t('mealOrderDetail')" @cancel="cancelFun">
        <div class="wrapper">
            <div class="line"></div>
            <div class="pt-20 px-16">
                <div class="flex-row align-items-center justify-content-between">
                    <div class="flex-column">
                        <div class="mealName">
                            {{ resultData.mealName }}
                            <b-img :id="`meal-${resultData.mealId}-detail`" src="@/assets/image/report/tips.svg" />
                            <b-popover :target="`meal-${resultData.mealId}-detail`" triggers="click" placement="right">
                                <div>
                                    {{langReplace($t('mealGroupTips'), [resultData.menuGroupName && resultData.menuGroupName.length])}}
                                    <div
                                        v-for="(item2,index) in resultData.menuGroupName"
                                        :key="index"
                                    >
                                        {{item2}}
                                        <br />
                                    </div>
                                </div>
                            </b-popover>
                        </div>
                        <div class="timeDay color999 py-12">
                            {{ mealType }}
                            {{ formatAMPM(this.mealDetail.startTime,'yyyy/MM/dd hh:mm AM/PM') }}-{{ formatAMPM(this.mealDetail.endTime,'yyyy/MM/dd hh:mm AM/PM') }}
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
                        <span class="color695AFF pl-8">${{ Number(this.resultData.totalAmount/100).toFixed(2) }}</span>
                    </div>
                    <div class="pl-20">
                        <span>{{ this.$t('sumSaleQuantity') }}</span>
                        <span class="color695AFF pl-8">{{ this.resultData.totalSaleNum }}</span>
                    </div>
                </div>
                <div class="tableBody">
                    <b-table bordered borderless responsive striped hover :items="tableData" :fields="tableColumns" show-empty>
                        <template v-slot:cell(index)="data">
                            {{ data.index + 1 }}
                        </template>
                        <template #cell(createTime)="{ item }">
                            {{formatAMPM(item.createTime,'yyyy/MM/dd hh:mm AM/PM')}}
                        </template>
                        <template v-slot:head(unitPrice)="data">
                            <TextPopoverTips :label="data.label" value="unitPrice" text-tips="unitPriceTips"/>
                        </template>
                        <template #cell(menuGroupName)="{ item }">
                            {{item.menuGroupName.replaceAll(',','/')}}
                        </template>
                        <template #cell(unitPrice)="{ item }">
                            ${{Number(item.unitPrice/100).toFixed(2)}}
                        </template>
                        <template v-slot:head(quantity)="data">
                            <TextPopoverTips :label="data.label" value="saleQuantity" text-tips="mealOrderQuantityTips"/>
                        </template>
                        <template #cell(mealAmount)="{ item }">
                            ${{Number(item.mealAmount/100).toFixed(2)}}
                        </template>l
                        <template #cell(modifierAmount)="{ item }">
                            ${{Number(item.modifierAmount/100).toFixed(2)}}
                        </template>
                        <template v-slot:head(totalAmount)="data">
                            <TextPopoverTips :label="data.label" value="totalAmount" text-tips="mealSaleAmountTips"/>
                        </template>
                        <template #cell(totalAmount)="{ item }">
                            ${{Number(item.totalAmount/100).toFixed(2)}}
                        </template>
                        <template v-slot:empty>
                            <div class="empty-table">{{$t('noMoreData')}}</div>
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
import { export_report_meal_info, report_meal_info } from '@/api/modules/report'
import { exportFileFun } from '@/utils/export'
import { formatAMPM } from '@/utils/time'
import { orderAllStatus } from '@/mixins/orderStatus'
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'
import { langReplace } from '../../../utils/tools'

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
                    thClass: 'w-lg-112'
                    // thStyle: {
                    //     width: '300px'
                    // }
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
        langReplace,
        formatAMPM,
        cancelFun() {
            this.$store.commit('report/SET_MEAL_DETAIL', {
                visible: false
            })
        },
        getMealInfo(mealId) {
            const params = {
                mealId,
                startTime: this.mealDetail.startTime,
                endTime: this.mealDetail.endTime,
                orderType: this.mealDetail.orderType ? this.mealDetail.orderType : '',
                ...this.pagination
            }
            report_meal_info(params)
                .then((res) => {
                    this.resultData = res
                    this.tableData = res.reportSingleMealVOList.list
                    this.total = res.reportSingleMealVOList.total
                })
        },
        paginationFun(val) {
            this.pagination = val
            this.getMealInfo(this.mealDetail.mealId)
        },
        exportMealInfo(){
            const params={
                startTime: this.mealDetail.startTime,
                endTime: this.mealDetail.endTime,
                orderType: this.mealDetail.orderType ? this.mealDetail.orderType : '',
                mealId: this.mealDetail.mealId,
            }
            export_report_meal_info(params).then(response => {
                exportFileFun(response, `${this.resultData.mealName}-${this.$t('mealOrderDetail')}.xlsx`)
            })
        }
    },
    created() {
        this.$store.commit('report/SET_MEAL_DETAIL', {
            visible: false,
        })
    },
    watch: {
        'mealDetail.mealId'(newVal) {
            if (!newVal) {
                return
            }
            this.getMealInfo(newVal)
        }
    },
    computed: {
        ...mapState('report', ['mealDetail']),
        mealType() {
            let obj = this.mealTypeOPtions.find(item => item.value === this.mealDetail.orderType)
            return obj?.label || ''
        },
    },
}

</script>

<style lang="scss">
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
