<template>
    <div>
        <div class="w-full">
            <div class="default-card w-full flex-row align-content-center justify-content-between export-header" @touchmove.prevent>
                <SubTitle style="flex-shrink: 0" :title="$t('abnormalAnalysis')" back-router="report"></SubTitle>

                <!-- Tab切换 -->
                <div class="default-card tab-container ml-16">
                    <b-tabs v-model="activeTab" @input="handleTabChange">
                        <b-tab :title="$t('returnDish')" name="returnDish"></b-tab>
                        <b-tab :title="$t('fullOrderRefund')" name="returnOrder"></b-tab>
                        <b-tab :title="$t('priceAdjustment')" name="priceChange"></b-tab>
                        <b-tab :title="$t('discount')" name="discount"></b-tab>
                        <b-tab :title="$t('freeOrder')" name="freeOrder"></b-tab>
                    </b-tabs>
                </div>
            </div>

            <!-- 查询条件 - 所有tab共用 -->
            <div class="default-card flex-row">
                <FilterSearch
                    ref="filterSearch"
                    :key="'filterSearch' + searchRandom"
                    typeName="AbnormalReport"
                    :configType="currentConfigType"
                    :searchParams="searchParams"
                    :search-loading="searchLoading"
                    @search="handleSearch"
                    @reset="handleReset"
                >
                    <template #export>
                        <b-button class="ml-16" variant="success" @click="handleExport" :disabled="exportLoading">
                            <b-spinner v-show="exportLoading" class="mr-12" small />
                            {{ $t('export') }}
                        </b-button>
                    </template>
                </FilterSearch>
            </div>

            <!-- Tab内容区域 - 在tab外面使用条件渲染 -->
            <div class="tab-content-wrapper">
                <ReturnDish v-if="activeTab == 0" ref="returnDish" :key="'returnDish'" :searchParams="searchParams" :searchLoading="searchLoading" />
                <ReturnOrder v-else-if="activeTab == 1" ref="returnOrder" :key="'returnOrder'" :searchParams="searchParams" :searchLoading="searchLoading" />
                <PriceChange v-else-if="activeTab == 2" ref="priceChange" :key="'priceChange'" :searchParams="searchParams" :searchLoading="searchLoading" />
                <Discount v-else-if="activeTab == 3" ref="discount" :key="'discount'" :searchParams="searchParams" :searchLoading="searchLoading" />
                <FreeOrder v-else-if="activeTab == 4" ref="freeOrder" :key="'freeOrder'" :searchParams="searchParams" :searchLoading="searchLoading" />
            </div>
        </div>
    </div>
</template>

<script>
import { shortcuts } from '../option';
import { timeCount } from '@/utils/time';
import { mapState } from 'vuex';
import SubTitle from '@/components/SubTitle/SubTitle.vue';
import FilterSearch from '@/views/report/components/FilterSearch.vue';
import ReturnDish from './ReturnDish.vue';
import ReturnOrder from './ReturnOrder.vue';
import PriceChange from './PriceChange.vue';
import Discount from './Discount.vue';
import FreeOrder from './FreeOrder.vue';
import { export_abnormal_operation_report } from '@/api/modules/report';
import { exportFileFun } from '@/utils/export';

export default {
    name: 'AbnormalAnalysis',
    components: {
        SubTitle,
        FilterSearch,
        ReturnDish,
        ReturnOrder,
        PriceChange,
        Discount,
        FreeOrder
    },
    data() {
        return {
            activeTab: 0,
            searchRandom: 0,
            searchLoading: false,
            exportLoading: false,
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
                authorizedUserId: '',
                shortValue: 0,
                disabledDays: 31
            },
            // 保存最后一次查询时的参数快照，用于导出
            lastSearchParams: null,
            // 各tab对应的type配置（使用数字索引对应activeTab）
            tabConfigTypes: {
                0: [1], // returnDish
                1: [21], // returnOrder
                2: [3], // priceChange
                3: [2, 26], // discount
                4: [24, 25] // freeOrder
            },
            // 各tab对应的exportIndexs配置（用于导出）
            tabExportIndexs: {
                0: [0], // returnDish - [1]
                1: [1], // returnOrder - [21]
                2: [2], // priceChange - [3]
                3: [3], // discount - [2,26]
                4: [4] // freeOrder - [24,25]
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        // 当前激活tab对应的type配置
        currentConfigType() {
            return this.tabConfigTypes[this.activeTab] || [1];
        },
        // 当前激活tab对应的组件
        currentComponent() {
            const componentMap = {
                returnDish: 'ReturnDish',
                returnOrder: 'ReturnOrder',
                priceChange: 'PriceChange',
                discount: 'Discount',
                freeOrder: 'FreeOrder'
            };
            return componentMap[this.activeTab] || 'ReturnDish';
        },
        // 获取当前时间范围
        startTime() {
            if (this.searchParams?.datePicker?.length) {
                return Date.convertToTimeStringInTimezone({
                    timeString: this.searchParams.datePicker[0],
                    format: 'YYYY-MM-DD hh:mm:ss A'
                });
            }
            return null;
        },
        endTime() {
            if (this.searchParams?.datePicker?.length) {
                return Date.convertToTimeStringInTimezone({
                    timeString: this.searchParams.datePicker[1],
                    format: 'YYYY-MM-DD hh:mm:ss A'
                });
            }
            return null;
        }
    },
    created() {
        // 初始化时，将 lastSearchParams 设置为初始查询条件，这样页面一进来就可以导出
        this.lastSearchParams = JSON.parse(JSON.stringify(this.searchParams));
    },
    methods: {
        /**
         * 获取当前激活tab的组件引用
         * @returns {Object|null} 当前激活tab的组件实例
         */
        getCurrentTabRef() {
            const refMap = {
                0: 'returnDish',
                1: 'returnOrder',
                2: 'priceChange',
                3: 'discount',
                4: 'freeOrder'
            };
            const refName = refMap[this.activeTab];
            return refName ? this.$refs[refName] : null;
        },
        handleTabChange(tabIndex) {
            // b-tabs 切换时的处理，tabIndex 是数字索引（0-4）
            // 注意：b-tabs 的 @input 事件可能传递的是 name 字符串，需要转换为数字索引
            if (typeof tabIndex === 'string') {
                const nameMap = {
                    returnDish: 0,
                    returnOrder: 1,
                    priceChange: 2,
                    discount: 3,
                    freeOrder: 4
                };
                this.activeTab = nameMap[tabIndex] !== undefined ? nameMap[tabIndex] : 0;
            } else {
                this.activeTab = tabIndex;
            }
            // tab切换后，确保组件激活并加载数据
            this.$nextTick(() => {
                const currentRef = this.getCurrentTabRef();
                if (currentRef && typeof currentRef.refresh === 'function') {
                    // 直接调用子组件的刷新方法
                    currentRef.refresh();
                }
            });
        },
        handleSearch() {
            // 保存当前查询参数快照，用于导出
            this.lastSearchParams = JSON.parse(JSON.stringify(this.searchParams));
            // 触发当前激活tab的子组件搜索
            this.$nextTick(() => {
                const currentRef = this.getCurrentTabRef();
                if (currentRef && typeof currentRef.handleSearch === 'function') {
                    currentRef.handleSearch();
                }
            });
        },
        handleReset() {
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
                authorizedUserId: '',
                shortValue: 0,
                disabledDays: 31
            };
            // 重置后，将 lastSearchParams 设置为重置后的初始值
            this.lastSearchParams = JSON.parse(JSON.stringify(this.searchParams));
            this.searchRandom = Math.random();
            // 触发当前激活tab的子组件重置
            this.$nextTick(() => {
                const currentRef = this.getCurrentTabRef();
                if (currentRef && typeof currentRef.handleReset === 'function') {
                    currentRef.handleReset();
                }
            });
        },
        /**
         * 导出异常操作报表
         */
        async handleExport() {
            // 使用最后一次查询的参数快照（初始化时已设置，点击查询后会更新）
            const exportParams = this.lastSearchParams || this.searchParams;

            // 计算导出时的时间范围
            let exportStartTime = null;
            let exportEndTime = null;
            if (exportParams?.datePicker?.length) {
                // 处理开始时间：支持 Date 对象、时间戳或字符串
                let startTimeValue = exportParams.datePicker[0];
                if (startTimeValue instanceof Date) {
                    // 如果是 Date 对象，转换为时间戳再转换为字符串
                    startTimeValue = startTimeValue.getTime();
                }
                if (typeof startTimeValue === 'number') {
                    // 如果是时间戳，使用 intlDateTimeFormat 转换为字符串
                    exportStartTime = Date.intlDateTimeFormat({
                        timestamp: startTimeValue,
                        format: 'YYYY-MM-DD hh:mm:ss A'
                    });
                } else if (typeof startTimeValue === 'string') {
                    // 如果是字符串，使用 convertToTimeStringInTimezone
                    try {
                        exportStartTime = Date.convertToTimeStringInTimezone({
                            timeString: startTimeValue,
                            format: 'YYYY-MM-DD hh:mm:ss A'
                        });
                    } catch (error) {
                        console.error('开始时间转换失败:', error, startTimeValue);
                        // 如果转换失败，尝试直接使用时间戳转换
                        const timestamp = new Date(startTimeValue).getTime();
                        if (!isNaN(timestamp)) {
                            exportStartTime = Date.intlDateTimeFormat({
                                timestamp: timestamp,
                                format: 'YYYY-MM-DD hh:mm:ss A'
                            });
                        }
                    }
                }

                // 处理结束时间：支持 Date 对象、时间戳或字符串
                let endTimeValue = exportParams.datePicker[1];
                if (endTimeValue instanceof Date) {
                    // 如果是 Date 对象，转换为时间戳再转换为字符串
                    endTimeValue = endTimeValue.getTime();
                }
                if (typeof endTimeValue === 'number') {
                    // 如果是时间戳，使用 intlDateTimeFormat 转换为字符串
                    exportEndTime = Date.intlDateTimeFormat({
                        timestamp: endTimeValue,
                        format: 'YYYY-MM-DD hh:mm:ss A'
                    });
                } else if (typeof endTimeValue === 'string') {
                    // 如果是字符串，使用 convertToTimeStringInTimezone
                    try {
                        exportEndTime = Date.convertToTimeStringInTimezone({
                            timeString: endTimeValue,
                            format: 'YYYY-MM-DD hh:mm:ss A'
                        });
                    } catch (error) {
                        console.error('结束时间转换失败:', error, endTimeValue);
                        // 如果转换失败，尝试直接使用时间戳转换
                        const timestamp = new Date(endTimeValue).getTime();
                        if (!isNaN(timestamp)) {
                            exportEndTime = Date.intlDateTimeFormat({
                                timestamp: timestamp,
                                format: 'YYYY-MM-DD hh:mm:ss A'
                            });
                        }
                    }
                }
            }

            if (!exportStartTime || !exportEndTime) {
                this.$message.warning(this.$t('pleaseSelectDateRange'));
                return;
            }

            const currentRef = this.getCurrentTabRef();
            if (!currentRef) {
                this.$message.warning(this.$t('noDataToExport'));
                return;
            }

            this.exportLoading = true;

            try {
                // 使用最后一次查询的参数快照
                const filteredOrderWay = exportParams.orderWay.filter((v) => v);
                const filteredMealType = exportParams.mealType.filter((v) => v);

                // 获取操作人和授权人名称（使用最后一次查询时的参数）
                let userName = '';
                let authorizedUserName = '';
                if (this.$refs.filterSearch) {
                    if (exportParams.operatorId) {
                        const operatorItem = this.$refs.filterSearch.abnormalOperatorList.find((item) => item.accountId === String(exportParams.operatorId));
                        if (operatorItem) {
                            userName = operatorItem.nickName;
                        }
                    }
                    if (exportParams.authorizedUserId) {
                        const authorizerItem = this.$refs.filterSearch.abnormalAuthorizerList.find((item) => item.accountId === String(exportParams.authorizedUserId));
                        if (authorizerItem) {
                            authorizedUserName = authorizerItem.nickName;
                        }
                    }
                }

                // 构建导出参数
                const params = {
                    merchantId: this.merchantDetail.merchantId,
                    startTime: new Date(exportStartTime).getTime(),
                    endTime: new Date(exportEndTime).getTime(),
                    type: this.currentConfigType,
                    exportIndexs: this.tabExportIndexs[this.activeTab] || [0],
                    orderChannel: filteredOrderWay.length > 0 ? filteredOrderWay.join(',') : '',
                    orderType: filteredMealType.length > 0 ? filteredMealType.join(',') : '',
                    ...(exportParams.operatorId ? { userId: String(exportParams.operatorId) } : {}),
                    ...(exportParams.authorizedUserId ? { authorizedUserId: String(exportParams.authorizedUserId) } : {}),
                    ...(userName ? { userName } : {}),
                    ...(authorizedUserName ? { authorizedUserName } : {})
                };

                // 调用导出接口
                const response = await export_abnormal_operation_report(params);

                // 生成文件名
                const tabNames = {
                    0: 'returnDish',
                    1: 'fullOrderRefund',
                    2: 'priceAdjustment',
                    3: 'discount',
                    4: 'freeOrder'
                };
                const fileName = `${this.$t('abnormalAnalysis')}_${this.$t(tabNames[this.activeTab])}.xlsx`;

                // 处理文件下载
                exportFileFun(response, fileName);
            } catch (error) {
                console.error('导出失败:', error);
                this.$message.error(this.$t('exportFailed') || '导出失败');
            } finally {
                this.exportLoading = false;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.tab-container {
    margin-top: 0;
    padding: 0;
}
.tab-content-wrapper {
    // Tab内容容器，确保组件正确显示
    width: 100%;
}
</style>
