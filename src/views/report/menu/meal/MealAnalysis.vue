<template>
    <div>
        <div class="w-full">
            <div class="default-card export-header w-full flex-row align-content-center justify-content-between" @touchmove.prevent>
                <SubTitle :title="$t('mealSale')"></SubTitle>
                <el-button type="success" @click="exportMealAnalysis">{{ $t('export') }}</el-button>
            </div>
            <div class="line"></div>
            <FilterSearch
                class="default-card"
                ref="filterSearch"
                :key="'filterSearch' + searchRandom"
                :searchParams="searchParams"
                :search-loading="searchLoading"
                @search="searchBtnFun"
                @reset="resetSearchBtn"
            />
            <div class="default-card p-40 w-full">
                <div class="flex-bt pb-16">
                    <div class="flex-row">
                        <div>
                            <span>{{ this.$t('sumSales') }}</span>
                            <span class="color695AFF pl-8">{{ dealPrice(resultData.totalAmount) }}</span>
                        </div>
                        <div class="pl-20">
                            <span>{{ this.$t('sumSaleQuantity') }}</span>
                            <span class="color695AFF pl-8">{{ resultData.totalNum }}</span>
                        </div>
                    </div>
                    <el-select v-model="collapseStatus" @change="collapseChange">
                        <el-option :label="$t('collspaceOpen')" :value="true"></el-option>
                        <el-option :label="$t('collspaceClose')" :value="false"></el-option>
                    </el-select>
                </div>
                <div class="table">
                    <div class="table-th table-tr">
                        <div class="column-1">#</div>
                        <div class="column-2">{{ $t('mealName') }}</div>
                        <div class="column-3">
                            <TextPopper :title="$t('sumSales')" direction="bottom">
                                <div class="w-600">{{ $t('mealSaleTotalAmountTips') }}</div>
                            </TextPopper>
                            <img
                                v-show="orders.find((it) => it.column == 'totalAmount') && orders.find((it) => it.column == 'totalAmount').asc"
                                @click="ascClick('totalAmount', null)"
                                class="icon"
                                src="@/assets/image/common/sort_up.svg"
                                alt=""
                            />
                            <img
                                v-show="orders.find((it) => it.column == 'totalAmount') && !orders.find((it) => it.column == 'totalAmount').asc"
                                @click="ascClick('totalAmount', true)"
                                class="icon"
                                src="@/assets/image/common/sort_down.svg"
                                alt=""
                            />
                            <img v-show="!orders.find((it) => it.column == 'totalAmount')" @click="ascClick('totalAmount', false)" class="icon" src="@/assets/image/common/sort_default.svg" alt="" />
                        </div>
                        <div class="column-4">
                            <TextPopper :title="$t('count')" direction="bottom">
                                <div class="w-600">{{ $t('mealSaleTotalCountTips') }}</div>
                            </TextPopper>
                            <img
                                v-show="orders.find((it) => it.column == 'totalNum') && orders.find((it) => it.column == 'totalNum').asc"
                                @click="ascClick('totalNum', null)"
                                class="icon"
                                src="@/assets/image/common/sort_up.svg"
                                alt=""
                            />
                            <img
                                v-show="orders.find((it) => it.column == 'totalNum') && !orders.find((it) => it.column == 'totalNum').asc"
                                @click="ascClick('totalNum', true)"
                                class="icon"
                                src="@/assets/image/common/sort_down.svg"
                                alt=""
                            />
                            <img v-show="!orders.find((it) => it.column == 'totalNum')" @click="ascClick('totalNum', false)" class="icon" src="@/assets/image/common/sort_default.svg" alt="" />
                        </div>
                        <div class="column-5">
                            <div class="column-title">{{ $t('specOrModifier') }}</div>
                            <div class="column-item">
                                <div class="item-1">{{ $t('name') }}</div>
                                <div class="item-2">{{ $t('count') }}</div>
                                <div class="item-3">{{ $t('reportAmount') }}</div>
                            </div>
                        </div>
                    </div>
                    <div class="table-tr" v-for="(item, index) in tableData" :key="index">
                        <div class="column-1" @click="item.open = !item.open">
                            <i v-show="!item.open && item.mealSubReportPageVOList.length > 0" class="el-icon-caret-right icon"></i>
                            <i v-show="item.open && item.mealSubReportPageVOList.length > 0" class="el-icon-caret-bottom icon"></i>
                            <span>{{ index + 1 + (pagination.pageNum - 1) * pagination.pageSize }}</span>
                        </div>
                        <div class="column-2">
                            {{ item.mealName }}
                            <span v-show="item.isDelete" style="color: #ff3a3a">({{ $t('haveDelete') }})</span>
                        </div>
                        <div class="column-3">{{ dealPrice(item.totalAmount) }}</div>
                        <div class="column-4">{{ item.totalNum }}</div>
                        <div class="column-5">
                            <div v-show="item.open && item.mealSubReportPageVOList.length > 0">
                                <div class="column-item" v-for="(child, childIndex) in item.mealSubReportPageVOList" :key="`${index}${childIndex}`">
                                    <div class="item-1">
                                        {{ child.name }}
                                        <span v-show="child.isDelete" style="color: #ff3a3a">({{ $t('haveDelete') }})</span>
                                    </div>
                                    <div class="item-2">{{ child.num }}</div>
                                    <div class="item-3">{{ dealPrice(child.totalAmount) }}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="no-data" v-if="tableData.length == 0">{{ $t('noMoreData') }}</div>
                </div>
                <div class="table-paganations">
                    <span class="demonstration">{{ langReplace($t('totalRowsText'), String(total)) }}</span>
                    <el-pagination
                        @size-change="paginationFun"
                        @current-change="getSaleMeal"
                        :page-sizes="[10, 25, 50, 100]"
                        :pager-count="5"
                        :current-page.sync="pagination.pageNum"
                        :page-size.sync="pagination.pageSize"
                        background
                        layout="prev, pager, next,sizes"
                        :total="total"
                    ></el-pagination>
                </div>
            </div>
            <!-- <MealDetailPopup /> -->
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption } from '../../option';
import { timeCount } from '@/utils/time';
import { orderAllStatus } from '@/mixins/orderStatus';
import { mapState } from 'vuex';
import { exportFileFun } from '@/utils/export';
import CardType from '@/views/report/sale/sale-report/components/CardType.vue';
// import MealDetailPopup from '@/views/report/components/MealDetailPopup.vue';
import TasteDetailPopup from '@/views/report/components/TasteDetailPopup.vue';
import TasteSaleTop from '@/views/report/menu/menu-leader/components/TasteSaleTop.vue';
import MealSaleTop from '@/views/report/menu/menu-leader/components/MealSaleTop.vue';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';
import { export_report_meal_analysis, report_sale_meal_list } from '@/api/modules/report';
import { langReplace } from '@/utils/tools';
import FilterSearch from '@/views/report/components/FilterSearch.vue';
import { dealPrice } from '@/utils/calculate';
import TextPopper from '../../sale/sale-report/components/common/textPopper.vue';
export default {
    components: {
        FilterSearch,
        TextPopoverTips,
        TasteDetailPopup,
        // MealDetailPopup,
        TextPopper,
        CardType,
        TasteSaleTop,
        MealSaleTop
    },
    mixins: [orderAllStatus],
    data() {
        return {
            showMask: false,
            resultData: {},
            menuOptions: [...reportOption],
            // 就餐方式
            shortcuts: shortcuts.map((item) => ({
                label: `${this.$t(item.text)}`,
                value: item.value,
                time: item.valueOf()
            })),
            tableData: [],
            tableColumns: [
                {
                    key: 'index',
                    label: '#',
                    thStyle: {
                        width: '40px'
                    }
                },
                {
                    key: 'name',
                    label: this.$t('mealName'),
                    sortable: true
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
                    label: this.$t('actions'),
                    thStyle: {
                        width: '150px'
                    }
                }
            ],
            orders: [
                {
                    asc: false,
                    column: 'totalAmount'
                }
            ],
            pagination: {
                pageNum: 1,
                pageSize: 10
            },
            total: 0,
            searchParams: {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts.map((item) => ({
                    label: `${this.$t(item.text)}`,
                    value: item.value,
                    time: item.valueOf()
                })),
                orderWay: [''],
                mealType: [''],
                operatorId: '',
                shortValue: 0,
                normalInputList: [{ key: 'keyword', label: 'mealModifierPlaceholder', value: '', placeholder: 'mealModifierPlaceholder' }]
            },
            searchRandom: 0,
            collapseStatus: true,
            searchLoading: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            return Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[0], format: 'YYYY-MM-DD hh:mm:ss A' });
        },
        endTime() {
            return Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[1], format: 'YYYY-MM-DD hh:mm:ss A' });
        },
        mealtype() {
            let obj = this.newMealTypeOptions.find((item) => item.label === this.mealType.label);
            return obj?.value || '';
        },
        keyword() {
            return this.searchParams.normalInputList.filter((item) => item.key == 'keyword')[0]?.value;
        }
    },
    methods: {
        langReplace,
        dealPrice,
        resetSearchBtn() {
            (this.orders = [
                {
                    asc: false,
                    column: 'totalAmount'
                }
            ](
                (this.searchParams = {
                    datePicker: timeCount(0, 1),
                    shortcuts: shortcuts.map((item) => ({
                        label: `${this.$t(item.text)}`,
                        value: item.value,
                        time: item.valueOf()
                    })),
                    orderWay: [''],
                    mealType: [''],
                    operatorId: '',
                    shortValue: 0,
                    normalInputList: [{ key: 'keyword', label: 'mealName', value: '', placeholder: 'placeholder.inputMealName' }]
                })
            )),
                (this.searchRandom = Math.random());
            setTimeout(() => {
                this.getSaleMeal();
            }, 500);
        },
        searchBtnFun() {
            //当清空时间选择框后，点击搜索赋予选择框初始时间
            this.pagination.pageNum = 1;
            this.getSaleMeal();
        },
        exportMealAnalysis() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                operatorId: this.searchParams.operatorId,
                keyword: this.keyword,
                orders: this.orders,
                operatorUsername: this.$refs.filterSearch.waiterList.find((item) => item.accountId == this.searchParams.operatorId)?.nickName ?? $t('all')
            };
            export_report_meal_analysis(params).then((response) => {
                exportFileFun(response, `${this.$t('mealAnalysis')}.xlsx`);
            });
        },
        async getSaleMeal() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                keyword: this.keyword,
                orders: this.orders,
                operatorId: this.searchParams.operatorId,
                ...this.pagination
            };
            this.searchLoading = true;
            try {
                const res = await report_sale_meal_list(data);
                this.resultData = res;
                this.tableData = res.page.list.map((item) => ({ ...item, open: this.collapseStatus }));
                this.total = res.page.total;
            } finally {
                this.searchLoading = false;
            }
        },
        paginationFun(val, a) {
            this.pagination.pageNum = 1;
            this.getSaleMeal();
        },
        collapseChange() {
            this.tableData = this.tableData.map((item) => ({ ...item, open: this.collapseStatus }));
        },
        ascClick(column, asc) {
            // const index = this.orders.findIndex((it) => it.column == column);
            if (asc != null) {
                this.orders = [{ column, asc }];
                // if (index != -1) {
                //     this.orders.splice(index, 1, { column, asc });
                // } else {
                //     this.orders.push({ column, asc });
                // }
            } else {
                this.orders = [];
                // if (index != -1) {
                //     this.orders.splice(index, 1);
                // }
            }
            this.getSaleMeal();
        }
    },
    created() {
        this.$nextTick(() => {
            if (Object.keys(this.$route.params).length > 0) {
                this.searchParams = { ...this.searchParams, ...this.$route.params };
            }
            this.getSaleMeal();
        });
    }
};
</script>

<style scoped lang="scss">
.table-title {
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}

.flex-box {
    display: flex;
    flex-wrap: wrap;
}

.table {
    .table-th {
        background-color: #f3f2f7;
        color: #666;
    }
    .table-tr {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: #dededf 1px solid;
        min-height: 50px;
        .column-1 {
            width: 5%;
            text-align: center;
            position: relative;
            .icon {
                position: absolute;
                left: 0;
                top: 5px;
            }
        }
        .column-2 {
            width: 18%;
        }
        .column-3,
        .column-4 {
            display: flex;
            .icon {
                margin-left: 10px;
            }
        }
        .column-3 {
            width: 12%;
        }
        .column-4 {
            width: 11%;
        }
        .column-5 {
            width: 50%;
            .column-title {
                padding: 10px 0;
                border-bottom: #dededf 1px solid;
                display: flex;
                justify-content: center;
            }
            .column-item {
                display: flex;
                justify-content: space-between;
                border-bottom: #dededf 1px solid;
                padding: 10px 0;
                &:nth-last-of-type(1) {
                    border-bottom: none;
                }
                .item-1 {
                    width: 46%;
                }
                .item-2 {
                    width: 22%;
                }
                .item-3 {
                    width: 26%;
                }
            }
        }
    }
    .no-data {
        display: flex;
        justify-content: center;
        align-items: center;
        height: 200px;
        background-color: #fafafc;
    }
}

.table-tip {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
    color: #666;
}

.table-paganations {
    display: flex;
    justify-content: space-between;
    padding: 0 30px;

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
    .p-40 {
        padding: 20px;
    }
    .table-title {
        font-size: 16px;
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
