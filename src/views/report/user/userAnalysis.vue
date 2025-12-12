<template>
    <div>
        <div class="w-full">
            <div class="default-card w-full flex-row align-content-center justify-content-between export-header" @touchmove.prevent>
                <SubTitle :title="$t('userAnalysis')" back-router="report"></SubTitle>
                <div class="export-box">
                    <b-button variant="success" @click="exportOverview">
                        {{ $t('export') }}
                        <feather-icon icon="MoreVerticalIcon" />
                    </b-button>
                    <div class="export-menu pc-show" v-show="menuShow">
                        <MenuTab :defaultChoose="exportFilterList" @change="getSelectArr" />
                        <div class="flex-row justify-content-around mt-20">
                            <b-button
                                style="width: 130px"
                                variant="outline-primary"
                                @click="
                                    menuShow = false;
                                    getExportFilter();
                                "
                            >
                                {{ $t('cancel') }}
                            </b-button>
                            <b-button style="width: 130px" variant="primary" :disabled="exportLoad" @click="exportData">{{ $t('sure') }}</b-button>
                        </div>
                    </div>
                </div>
            </div>
            <div class="default-card">
                <FilterSearch
                    ref="filterSearch"
                    :key="'filterSearch' + random"
                    typeName="SaleReport"
                    :searchParams="searchParams"
                    :search-loading="searchLoading"
                    @search="updateTableData"
                    @export="exportData"
                    @reset="resetSearchBtn"
                    @default="getExportFilter"
                    @shortChange="shortChange"
                >
                    <template slot="selection">
                        <MenuTab :defaultChoose="exportFilterList" @change="getSelectArr" />
                    </template>
                </FilterSearch>
            </div>
            <div class="w-full flex-row">
                <div class="w-full bg-ffffff pb-20 w-100 pl-24 pr-24">
                    <div class="d-flex flex-column">
                        <!-- 每日报表 -->
                        <DayReport v-loading="saleLoading" ref="dayReport" :resData="dayReport" />
                        <!-- 小费报表 -->
                        <TipReport ref="tipReport" :resData="tipReport" />
                        <!-- 考勤薪资 -->
                        <AttendanceSalary ref="attendanceSalary" :resData="attendanceReport" />
                        <!-- 信用卡类型 -->
                        <SaleDetail ref="saleDetail" :resData="saleReport" :pageSize="pageVO.pageSize" @paginationFun="paginationFun" @sortRequest="sortRequest" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption, tapOptions } from '../option';
import MenuTab from './components/MenuTab.vue';
import { timeCount, timeStamp } from '@/utils/time';
import { mapState, mapGetters } from 'vuex';
import { exportFileFun } from '@/utils/export';
import { report_user_sale_day, report_user_tip, report_user_attendance, report_user_sale, report_export_user } from '@/api/modules/report';
import DayReport from './components/DayReport.vue';
import AttendanceSalary from './components/AttendanceSalary.vue';
import TipReport from './components/TipReport.vue';
import SaleDetail from './components/SaleDetail.vue';
import FilterSearch from '@/views/report/components/FilterSearch';
import { get_table_header, update_table_header } from '@/api/modules/tableSet';
export default {
    name: 'user-analysis',
    components: { FilterSearch, MenuTab, AttendanceSalary, DayReport, TipReport, SaleDetail },
    data() {
        return {
            menuOptions: [...reportOption],
            tapOptions: [...tapOptions],
            showTableArr: [],
            scrollContainerId: 'overviewContainer',
            random: 0,
            // 就餐方式
            searchParams: {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts
                    .filter((it) => it.value != 'threeMouths' && it.value != 'sixMouths')
                    .map((item) => ({
                        label: `${this.$t(item.text)}`,
                        value: item.value,
                        time: item.valueOf()
                    })),
                orderWay: [''],
                mealType: [''],
                operatorId: '',
                shortValue: 0,
                disabledDays: 31
            },
            pageVO: {
                pageNum: 1,
                pageSize: 25
            },
            orderBy: '',
            menuShow: false, // 是否展示导出筛选项
            saleLoading: false,
            exportFilterList: [], // 筛选项列表回显
            saleDatas: {}, // 销售概览
            dayReport: {}, // 每日报表
            tipReport: {}, // 小费报表
            attendanceReport: {}, // 考勤薪资
            saleReport: {}, // 销售明细
            exportLoad: false,
            searchLoading: false
        };
    },
    created() {
        // 获取导出筛选
        this.getExportFilter();
        this.updateTableData();
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            if (this.searchParams?.datePicker?.length) {
                return Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[0], format: 'YYYY-MM-DD hh:mm:ss A' });
            }
            return null;
        },
        endTime() {
            if (this.searchParams?.datePicker?.length) {
                return Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[1], format: 'YYYY-MM-DD hh:mm:ss A' });
            }
            return null;
        }
    },
    methods: {
        getSelectArr(arr) {
            this.showTableArr = arr;
        },
        // 获取导出筛选项
        getExportFilter() {
            // 如果用户已经选择了筛选项，优先使用用户的选择，将其 id 数组同步到 exportFilterList
            if (this.showTableArr && this.showTableArr.length > 0) {
                this.exportFilterList = this.showTableArr.map((item) => item.id);
                return;
            }
            // 如果用户没有选择，则从服务器获取保存的筛选列表
            get_table_header({
                merchantId: this.merchantDetail.merchantId,
                type: 14
            }).then((res) => {
                if (res) {
                    this.exportFilterList = JSON.parse(res);
                }
            });
        },
        // 报表数据
        async updateTableData() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType.join(','),
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay.join(','),
                operatorId: this.searchParams.operatorId
            };
            this.saleLoading = true;
            this.searchLoading = true;
            this.pageVO.pageNum = 1;

            // 独立调用各个接口，每个接口返回后立即更新对应数据，不互相等待
            // 使用 Promise.allSettled 等待所有接口完成，searchLoading 在所有接口返回或任一接口报错时变为 false
            let hasError = false;
            const promises = [];

            const dayReportPromise = report_user_sale_day(params)
                .then((res) => {
                    this.dayReport = res ?? {};
                    this.saleLoading = false;
                })
                .catch(() => {
                    this.dayReport = {};
                    this.saleLoading = false;
                    hasError = true;
                    this.searchLoading = false;
                });
            promises.push(dayReportPromise);

            const tipReportPromise = report_user_tip(params)
                .then((res) => {
                    this.tipReport = res ?? {};
                })
                .catch(() => {
                    this.tipReport = {};
                    hasError = true;
                    this.searchLoading = false;
                });
            promises.push(tipReportPromise);

            const attendanceReportPromise = report_user_attendance(params)
                .then((res) => {
                    this.attendanceReport = res ?? {};
                })
                .catch(() => {
                    this.attendanceReport = {};
                    hasError = true;
                    this.searchLoading = false;
                });
            promises.push(attendanceReportPromise);

            const saleReportPromise = report_user_sale({ ...params, pageVO: this.pageVO })
                .then((res) => {
                    this.saleReport = res ?? {};
                })
                .catch(() => {
                    this.saleReport = {};
                    hasError = true;
                    this.searchLoading = false;
                });
            promises.push(saleReportPromise);

            // 等待所有接口完成，如果之前没有错误，则在这里设置 searchLoading 为 false
            Promise.allSettled(promises).then(() => {
                if (!hasError) {
                    this.searchLoading = false;
                }
            });
        },
        async getSaleDetails(params) {
            const saleReport = await report_user_sale({ ...params, pageVO: this.pageVO });
            this.saleReport = saleReport; // 销售明细
        },
        paginationFun(pagination) {
            this.pageVO = pagination;
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType.join(','),
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay.join(','),
                operatorId: this.searchParams.operatorId,
                orderBy: this.orderBy
            };
            this.getSaleDetails(params);
        },
        sortRequest(sortBy, sortDesc) {
            this.orderBy = `${sortBy} ${sortDesc}`;
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType.join(','),
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay.join(','),
                operatorId: this.searchParams.operatorId,
                orderBy: this.orderBy
            };
            this.getSaleDetails(params);
        },
        resetSearchBtn(from) {
            this.searchParams = {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts
                    .filter((it) => it.value != 'threeMouths' && it.value != 'sixMouths')
                    .map((item) => ({
                        label: `${this.$t(item.text)}`,
                        value: item.value,
                        time: item.valueOf()
                    })),
                orderWay: [''],
                mealType: [''],
                operatorId: '',
                shortValue: 0,
                disabledDays: 31
            };
            if (from) {
                this.random = Math.random();
            }
            this.pageVO = {
                pageNum: 1,
                pageSize: 25
            };
        },
        exportOverview() {
            if (window.innerWidth > 750) {
                this.menuShow = !this.menuShow;
            } else {
                // mobile 端
                this.$refs.filterSearch.showContent = !this.$refs.filterSearch.showContent;
                this.$refs.filterSearch.selectionShow = false;
            }
        },
        exportData() {
            this.exportLoad = true;
            const filterData = this.showTableArr.map((item) => item.id);
            // 保存上次导出筛选
            update_table_header({
                htmlJson: JSON.stringify(filterData),
                merchantId: this.merchantDetail.merchantId,
                type: 14
            }).then(() => {
                this.getExportFilter();
            });
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                exportIndexs: filterData,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                operatorId: this.searchParams.operatorId,
                operatorUsername: this.$refs.filterSearch.waiterList.find((item) => item.accountId == this.searchParams.operatorId)?.nickName ?? $t('all')
            };
            report_export_user(params)
                .then((response) => {
                    exportFileFun(response, `${this.$t('userAnalysis')}_${this.merchantDetail.merchantName}.xlsx`);
                    this.$message.success();
                    this.menuShow = false;
                })
                .finally(() => {
                    this.exportLoad = false;
                });
        },
        shortChange(val) {
            this.searchParams.shortValue = val;
        }
    }
};
</script>
<style lang="scss">
.popperClass {
    width: 300px;
}
</style>
<style scoped lang="scss">
.table-tip {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
    color: #666;
}

.table-content-scroll {
    height: 708px;
    overflow-x: hidden;
    overflow-y: scroll;
    -ms-overflow-style: none;
    scrollbar-width: none;

    &::-webkit-scrollbar {
        display: none;
    }
}

.export-box {
    position: relative;
    .export-menu {
        position: absolute;
        width: 300px;
        right: 0;
        z-index: 2001;
        background: #fff;
        border-radius: 10px;
        padding: 10px;
        box-sizing: border-box;
        box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    }
}

@media screen and (max-width: 750px) {
    .bg-ffffff {
        background: #f5f5f5;
    }
    .pr-24 {
        padding-right: 0 !important;
    }
    .pl-24 {
        padding-left: 0 !important;
    }
}
</style>
