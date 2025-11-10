<template>
    <div class="position-relative">
        <!-- class="table_1" -->
        <el-table
            ref="table"
            :data="tableData"
            :summary-method="getSummaries"
            show-summary
            @sort-change="handleSortChange"
            @row-click="handleRowClick"
            :empty-text="$t('tableNoData')"
            :header-cell-style="{ background: '#f3f2f7' }"
            :row-key="getRowKey"
            :tree-props="{ children: 'children' }"
            :expand-row-keys="expandedRowKeys"
        >
            <el-table-column prop="accountName" min-width="150" :label="$t('employee')" fixed>
                <template slot-scope="scope">
                    <span v-if="scope.row.clockInId === null">{{ scope.row.accountName }}</span>
                    <span v-else></span>
                </template>
            </el-table-column>
            <el-table-column prop="roleName" min-width="150" :label="$t('role')">
                <template slot-scope="scope">
                    <span v-if="scope.row.clockInId === null">{{ scope.row.roleName }}</span>
                    <span v-else></span>
                </template>
            </el-table-column>
            <el-table-column prop="dateStr" min-width="120" :label="$t('date')">
                <template slot-scope="scope">
                    <span v-if="scope.row.clockInId === null"></span>
                    <span v-else>{{ scope.row.dateStr }}</span>
                </template>
            </el-table-column>
            <el-table-column prop="workHours" min-width="200" sortable="custom">
                <template slot="header">
                    {{ $t('workingHours') }}
                    <div style="display: inline-block; position: relative; top: 5px" id="working-hours" class="popover-icon"></div>
                    <b-popover target="working-hours" triggers="hover" placement="top">
                        <div v-html="`${$t('workingHoursTips')}`"></div>
                    </b-popover>
                </template>
                <template slot-scope="scope">
                    <span v-if="shouldShowEmptyHours(scope.row)"></span>
                    <span v-else>{{ valueToFixed(scope.row.workHoursHours, true) }}</span>
                </template>
            </el-table-column>
            <el-table-column prop="paidBreakHours" min-width="180" sortable="custom">
                <template slot="header">{{ $t('paidRestHours') }}</template>
                <template slot-scope="scope">
                    <span v-if="shouldShowEmptyHours(scope.row)"></span>
                    <span v-else>{{ valueToFixed(scope.row.paidBreakHoursHours) }}</span>
                </template>
            </el-table-column>
            <el-table-column prop="unpaidBreakHours" min-width="180" sortable="custom">
                <template slot="header">{{ $t('unpaidRestHours') }}</template>
                <template slot-scope="scope">
                    <span v-if="shouldShowEmptyHours(scope.row)"></span>
                    <span v-else>{{ valueToFixed(scope.row.unpaidBreakHoursHours) }}</span>
                </template>
            </el-table-column>
            <el-table-column prop="clockTime" min-width="280" sortable="custom">
                <template slot="header">
                    {{ $t('clockInHours') }}
                    <div style="display: inline-block; position: relative; top: 5px" id="clockIn-hours" class="popover-icon"></div>
                    <b-popover target="clockIn-hours" triggers="hover" placement="top">
                        <div v-html="`${$t('clockInHoursTips')}`"></div>
                    </b-popover>
                </template>
                <template slot-scope="scope">
                    <span v-if="shouldShowEmptyHours(scope.row)"></span>
                    <span v-else>{{ valueToFixed(scope.row.clockTimeHours) }}</span>
                </template>
            </el-table-column>
            <el-table-column :label="$t('clockTime')" min-width="400">
                <template slot-scope="scope">
                    <div class="ws-noWrp" v-if="scope.row.clockInId === null">
                        <span></span>
                    </div>
                    <div class="ws-noWrp" v-else>
                        <span v-if="scope.row.clockTimeListVOS">{{ setClockTime(scope.row.clockTimeListVOS.clockInTime) }}</span>
                        <span v-if="scope.row.clockTimeListVOS && scope.row.clockTimeListVOS.clockOutTime && scope.row.clockTimeListVOS.clockType !== 3">
                            - {{ setClockTime(scope.row.clockTimeListVOS.clockOutTime) }}
                        </span>
                        <span v-if="scope.row.clockTimeListVOS && scope.row.clockTimeListVOS.clockType === 3" class="red">{{ ` - ${$t('missed')}` }}</span>
                        <span v-if="scope.row.clockTimeListVOS && !scope.row.clockTimeListVOS.clockOutTime" class="red">{{ ` - ${$t('notClock')}` }}</span>
                        <span v-if="!scope.row.clockTimeListVOS">-</span>
                    </div>
                </template>
            </el-table-column>

            <el-table-column :label="$t('actions')" min-width="160" fixed="right">
                <template slot-scope="{ row }">
                    <div class="ws-noWrp" v-if="row.clockInId !== null">
                        <b-button variant="flat-primary" class="p-0 mr-1" @click="openEdit(row)">{{ $t('modify') }}</b-button>
                        <b-button variant="flat-primary" class="p-0 mr-1" @click="openDel(row)">{{ $t('delete') }}</b-button>
                    </div>
                    <span v-else></span>
                </template>
            </el-table-column>
        </el-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />
        <!-- 修改打卡记录 -->
        <EditModal ref="EditModalRef" :id="clockInId" :accountList="accountList" @confirm="editClock" />
    </div>
</template>

<script>
import { clock_edit, clock_del } from '@/api/modules/employee.js';
import EditModal from './EditModal';
import { setSecondsToZero } from '@/utils/time';
import { mapState } from 'vuex';

export default {
    components: {
        EditModal
    },
    props: {
        tableData: {
            type: Array,
            default: () => []
        },
        totalMinutes: {
            type: Object,
            default: () => {}
        },
        totalRows: {
            type: [Number, String],
            default: 0
        },
        accountList: {
            type: Array,
            default: () => {
                return [];
            }
        },
        orderBy: {
            type: Boolean,
            default: false
        },
        showDateColumn: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            //修改对象
            clockInId: null,
            // 展开的行keys
            expandedRowKeys: []
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    methods: {
        getRowKey(row) {
            // 父行使用accountId作为key，子行使用clockInId
            if (row.clockInId !== null && row.clockInId !== undefined) {
                return String(row.clockInId);
            }
            return `parent_${row.accountId}`;
        },
        // 判断是否应该显示空值（当子行没有日期时）
        shouldShowEmptyHours(row) {
            // 如果是父行，不显示空值
            if (row.clockInId === null) {
                return false;
            }
            // 如果子行没有日期，则显示空值（无论是否显示日期列）
            if (!row.dateStr) {
                return true;
            }
            return false;
        },
        valueToFixed(num, showZero = false) {
            if (!num || typeof num != 'number') {
                return showZero ? '0.00' : '-';
            }
            return Number(num).toFixed(2);
        },
        // 处理行点击事件，实现整行点击展开/折叠
        handleRowClick(row, column, event) {
            // 如果点击的是按钮或其他交互元素，不触发展开/折叠
            if (event.target.tagName === 'BUTTON' || event.target.closest('button')) {
                return;
            }
            // 如果是父行（clockInId为null），则切换展开/折叠状态
            if (row.clockInId === null) {
                const rowKey = this.getRowKey(row);
                const index = this.expandedRowKeys.indexOf(rowKey);
                if (index > -1) {
                    // 如果已展开，则折叠
                    this.expandedRowKeys.splice(index, 1);
                    this.$refs.table.toggleRowExpansion(row, false);
                } else {
                    // 如果未展开，则展开
                    this.expandedRowKeys.push(rowKey);
                    this.$refs.table.toggleRowExpansion(row, true);
                }
            }
        },
        //打开修改弹窗
        openEdit(item) {
            this.clockInId = item.clockInId;
            this.$refs.EditModalRef.visible = true;
        },
        editClock(param, showSubmitLoading) {
            showSubmitLoading(true);
            const params = {
                ...param,
                clockInTime: Date.localTimestampToTimezone({ timestamp: setSecondsToZero(param.clockInTime) }),
                clockOutTime: param.clockOutTime ? Date.localTimestampToTimezone({ timestamp: setSecondsToZero(param.clockOutTime) }) : null
            };
            let p = {
                modAttendancePerDTOS: [
                    {
                        attendanceId: params.attendanceId,
                        clockInTime: params.clockInTime,
                        clockOutTime: params.clockOutTime
                    }
                ],
                updateUserBreakDTOS:
                    params.addUserBreakDTO?.length > 0
                        ? params.addUserBreakDTO.map((item) => ({
                              ...item,
                              breakStartTime: Date.localTimestampToTimezone({ timestamp: setSecondsToZero(item.breakStartTime) }),
                              breakEndTime: item.breakEndTime ? Date.localTimestampToTimezone({ timestamp: setSecondsToZero(item.breakEndTime) }) : null,
                              merchantId: this.userInfo.merchantId,
                              accountId: params.accountId
                          }))
                        : []
            };
            clock_edit(p)
                .then((res) => {
                    this.$message.success();
                    this.$refs.EditModalRef.visible = false;
                    this.$emit('updateList');
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        //删除考勤
        openDel(item) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: this.$t('delClockTips'),
                content: this.$t('confirmDelClockTips'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    const params = [item.clockTimeListVOS.clockInId];
                    clock_del(params)
                        .then((res) => {
                            this.$message.success();
                            hideModal();
                            this.$emit('updateList');
                        })
                        .finally(() => {
                            showSubmitLoading(false);
                        });
                },
                cancelCallback: () => {}
            });
        },
        //排序
        handleSortChange(column) {
            let sortdesc = null;
            if (column.order) {
                sortdesc = column.order === 'ascending' ? true : false;
            }

            let sortBy = null;
            const getNums = {
                workHours: 1,
                paidBreakHours: 2,
                unpaidBreakHours: 3,
                clockTime: 4
            }[column.prop];
            if (getNums) {
                sortBy = getNums;
            }
            this.$emit('update:orderBy', sortdesc);
            this.$emit('update:sortBy', sortBy);
            this.$emit('updateList');
        },
        getSummaries(param) {
            const summary = [
                this.$t('total'),
                '',
                '', // 日期列始终存在
                this.valueToFixed(this.totalMinutes.totalWorkHoursHours),
                this.valueToFixed(this.totalMinutes.totalPaidBreakHoursHours),
                this.valueToFixed(this.totalMinutes.totalUnpaidBreakHoursHours),
                this.valueToFixed(this.totalMinutes.totalClockTimeHours),
                '',
                '' // 操作列
            ];
            return summary;
        },
        //格式化AM/PM
        setClockTime(stamp) {
            if (stamp) return Date.intlDateTimeFormat({ timestamp: stamp, format: 'MM/DD/YYYY hh:mm a' });
            return '';
        },
        paginationFun(val) {
            this.$emit('updatePagination', val);
        }
    }
};
</script>

<style lang="scss" scoped>
.red {
    color: red;
}
// 总计行文字加粗
::v-deep .el-table__footer .el-table__cell {
    font-weight: bold;
    font-size: 15px;
}
// 父行样式 - 浅蓝色背景，文字加粗
::v-deep .el-table__row[class*='el-table__row--level-0'] {
    background-color: #e6f7ff;
    cursor: pointer;
    .el-table__cell {
        font-weight: bold;
    }
}
// 修复固定列z-index问题，确保固定列始终在其他列之上
::v-deep .el-table__fixed,
::v-deep .el-table__fixed-right {
    z-index: 10 !important;
}
::v-deep .el-table__fixed-right-patch {
    z-index: 10 !important;
}
// 确保固定列的表头和单元格都有正确的z-index
::v-deep .el-table__header-wrapper .el-table__fixed,
::v-deep .el-table__body-wrapper .el-table__fixed,
::v-deep .el-table__footer-wrapper .el-table__fixed {
    z-index: 10 !important;
}
::v-deep .el-table__header-wrapper .el-table__fixed-right,
::v-deep .el-table__body-wrapper .el-table__fixed-right,
::v-deep .el-table__footer-wrapper .el-table__fixed-right {
    z-index: 10 !important;
}
</style>
