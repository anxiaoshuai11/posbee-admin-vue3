<template>
    <PSidebar :visible="this.mealDetail.visible" pSideBarType="close" :title="$t('mealOrderDetail')" @cancel="cancelFun">
        <div class="wrapper">
            <div class="line"></div>
            <div class="pt-20 px-16">
                <div class="flex-row align-items-center justify-content-between" style="flex-wrap: wrap; gap: 10px">
                    <div class="flex-column">
                        <div class="mealName">
                            {{ resultData.mealName }}
                            <b-img :id="`meal-${resultData.mealId}-detail`" src="@/assets/image/report/tips.svg" />
                            <b-popover :target="`meal-${resultData.mealId}-detail`" triggers="hover" placement="right">
                                <div>
                                    {{ langReplace($t('mealGroupTips'), [resultData.menuGroupName && resultData.menuGroupName.length]) }}
                                    <div v-for="(item2, index) in resultData.menuGroupName" :key="index">
                                        {{ item2 }}
                                        <br />
                                    </div>
                                </div>
                            </b-popover>
                        </div>
                        <div class="timeDay color999 py-12">
                            {{ mealType }}
                            {{ Date.intlDateTimeFormat({ timestamp: this.mealDetail.startTime, format: 'YYYY/MM/DD hh:mm a' }) }}-{{
                                Date.intlDateTimeFormat({ timestamp: this.mealDetail.endTime, format: 'YYYY/MM/DD hh:mm a' })
                            }}
                        </div>
                        <div class="price">
                            <TextPopoverTips :label="resultData.currentPrice" value="currentPrice" text-tips="costTips" />
                        </div>
                    </div>
                    <el-button type="success" @click="exportMealInfo">{{ $t('export') }}</el-button>
                </div>
                <div class="flex-row pt-40 pb-16">
                    <div>
                        <span>{{ this.$t('sumSales') }}</span>
                        <span class="color695AFF pl-8">${{ Number(this.resultData.totalAmount / 100).toFixed(2) }}</span>
                    </div>
                    <div class="pl-20">
                        <span>{{ this.$t('sumSaleQuantity') }}</span>
                        <span class="color695AFF pl-8">{{ this.resultData.totalSaleNum }}</span>
                    </div>
                </div>
                <b-table bordered borderless responsive striped hover :items="tableData" :fields="tableColumns" show-empty>
                    <template v-slot:cell(index)="data">
                        {{ data.index + 1 }}
                    </template>
                    <template #cell(createTime)="{ item }">
                        {{ Date.intlDateTimeFormat({ timestamp: item.createTime, format: 'YYYY/MM/DD hh:mm a' }) }}
                    </template>
                    <template v-slot:head(unitPrice)="data">
                        <TextPopoverTips :label="data.label" value="unitPrice" text-tips="unitPriceTips" />
                    </template>
                    <template #cell(menuGroupName)="{ item }">
                        {{ item.menuGroupName ? item.menuGroupName.replaceAll(',', '/') : '' }}
                    </template>
                    <template #cell(unitPrice)="{ item }">${{ Number(item.unitPrice / 100).toFixed(2) }}</template>
                    <template v-slot:head(quantity)="data">
                        <TextPopoverTips :label="data.label" value="saleQuantity" text-tips="mealOrderQuantityTips" />
                    </template>
                    <template #cell(mealAmount)="{ item }">${{ Number(item.mealAmount / 100).toFixed(2) }}</template>
                    l
                    <template #cell(modifierAmount)="{ item }">${{ Number(item.modifierAmount / 100).toFixed(2) }}</template>
                    <template v-slot:head(totalAmount)="data">
                        <TextPopoverTips :label="data.label" value="totalAmount" text-tips="mealSaleAmountTips" />
                    </template>
                    <template #cell(totalAmount)="{ item }">${{ Number(item.totalAmount / 100).toFixed(2) }}</template>
                    <template v-slot:empty>
                        <div class="empty-table">{{ $t('noMoreData') }}</div>
                    </template>
                </b-table>
                <div class="table-paganations">
                    <span class="demonstration">{{ langReplace($t('totalRowsText'), String(total)) }}</span>
                    <el-pagination
                        @size-change="paginationFun"
                        @current-change="getMealInfo"
                        :pager-count="5"
                        :page-sizes="[5, 10, 25, 50, 100]"
                        :current-page.sync="pagination.pageNum"
                        :page-size.sync="pagination.pageSize"
                        background
                        layout="prev, pager, next,sizes"
                        :total="total"
                    ></el-pagination>
                </div>
            </div>
        </div>
    </PSidebar>
</template>

<script>
import { mapState } from 'vuex';
import { export_report_meal_info, report_meal_info } from '@/api/modules/report';
import { exportFileFun } from '@/utils/export';
import { orderAllStatus } from '@/mixins/orderStatus';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';
import { langReplace } from '../../../utils/tools';

export default {
    components: { TextPopoverTips },
    data() {
        return {
            resultData: {},
            tableData: [],
            total: 0,
            pagination: {
                pageNum: 1,
                pageSize: 10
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
                    label: this.$t('orderNumber')
                },
                {
                    key: 'mealName',
                    label: this.$t('initMealName')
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
                    label: this.$t('unitPrice')
                },
                {
                    key: 'quantity',
                    label: this.$t('saleQuantity')
                },
                {
                    key: 'mealAmount',
                    label: this.$t('mealAmount')
                },
                {
                    key: 'modifierAmount',
                    label: this.$t('modifierAmount')
                },
                {
                    key: 'totalAmount',
                    label: this.$t('saleAmount')
                }
            ]
        };
    },
    mixins: [orderAllStatus],
    methods: {
        langReplace,
        cancelFun() {
            this.$store.commit('report/SET_MEAL_DETAIL', {
                visible: false
            });
        },
        getMealInfo(mealId) {
            const params = {
                mealId: this.mealDetail.mealId,
                startTime: this.mealDetail.startTime,
                endTime: this.mealDetail.endTime,
                orderType: this.mealDetail.orderType ? this.mealDetail.orderType : '',
                orderChannel: this.mealDetail.orderChannel ? this.mealDetail.orderChannel : '',
                ...this.pagination
            };
            report_meal_info(params).then((res) => {
                this.resultData = res;
                this.tableData = res.reportSingleMealVOList.list;
                this.total = res.reportSingleMealVOList.total;
            });
        },
        paginationFun(val, a) {
            this.pagination.pageNum = 1;
            this.getMealInfo();
        },
        exportMealInfo() {
            const params = {
                startTime: this.mealDetail.startTime,
                endTime: this.mealDetail.endTime,
                orderType: this.mealDetail.orderType ? this.mealDetail.orderType : '',
                orderChannel: this.mealDetail.orderChannel ? this.mealDetail.orderChannel : '',
                mealId: this.mealDetail.mealId
            };
            export_report_meal_info(params).then((response) => {
                exportFileFun(response, `${this.resultData.mealName}-${this.$t('mealOrderDetail')}.xlsx`);
            });
        }
    },
    created() {
        this.$store.commit('report/SET_MEAL_DETAIL', {
            visible: false
        });
    },
    watch: {
        'mealDetail.mealId'(newVal) {
            if (!newVal) {
                return;
            }
            this.pagination = {
                pageNum: 1,
                pageSize: 10
            };
            this.getMealInfo(newVal);
        }
    },
    computed: {
        ...mapState('report', ['mealDetail']),
        mealType() {
            let obj = this.newMealTypeOptions.find((item) => item.value === this.mealDetail.orderType);
            return obj?.label || '';
        }
    }
};
</script>

<style lang="scss" scoped>
.wrapper {
    width: 100%;
    // height: 100%;
    padding: 0 8vw;
    padding-bottom: 5vh;
    box-sizing: border-box;
    background-color: #ffffff;

    // .tableBody {
    //   height: 550px;
    //   overflow-x: hidden;
    //   overflow-y: scroll;
    //   -ms-overflow-style: none;
    //   scrollbar-width: none;

    //   &::-webkit-scrollbar {
    //     display: none;
    //   }
    // }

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
        color: #ff3a3a;
        font-size: 16px;
        font-style: normal;
        font-weight: 700;
        line-height: normal;
    }
}

.table-paganations {
    display: flex;
    justify-content: space-between;
    padding: 0 30px;
    margin-top: 10px;
    .demonstration {
        color: #999999;
    }

    ::v-deep .el-pager li {
        border-radius: 50%;
    }

    ::v-deep .el-pagination.is-background .btn-prev {
        border-radius: 40%;
    }

    ::v-deep .el-pagination.is-background .btn-next {
        border-radius: 40%;
    }
}

@media screen and (max-width: 750px) {
    .wrapper {
        padding: 0 !important;
        padding-bottom: 150px !important;
    }
    .table-paganations {
        padding: 0;
        align-items: center;
        flex-wrap: wrap;
        flex-direction: column;
        gap: 10px;
        .demonstration {
            font-size: 13px;
        }
        ::v-deep .el-pagination__sizes {
            display: flex !important;
            margin-top: 10px;
            justify-content: center;
        }
    }
}
</style>
