<template>
    <div class="position-relative">
        <!-- class="table_1" -->
        <el-table :data="tableData" :summary-method="getSummaries" show-summary @sort-change="handleSortChange" :empty-text="$t('tableNoData')" :header-cell-style="{ background: '#f3f2f7' }">
            <el-table-column prop="accountName" min-width="150" :label="$t('employee')" fixed />
            <el-table-column prop="roleName" min-width="150" :label="$t('role')" />
            <el-table-column :label="$t('clockTime')" min-width="400">
                <template slot-scope="scope">
                    <div class="ws-noWrp">
                        <span>{{ setClockTime(scope.row.clockTimeListVOS.clockInTime) }}</span>
                        -
                        <span v-show="scope.row.clockTimeListVOS.clockOutTime && scope.row.clockTimeListVOS.clockType !== 3">{{ setClockTime(scope.row.clockTimeListVOS.clockOutTime) }}</span>
                        <span v-show="scope.row.clockTimeListVOS.clockType === 3" class="red">{{ $t('missed') }}</span>
                        <span v-show="!scope.row.clockTimeListVOS.clockOutTime" class="red">{{ $t('notClock') }}</span>
                    </div>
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
                    {{ valueToFixed(scope.row.workHoursHours) }}
                </template>
            </el-table-column>
            <el-table-column prop="paidBreakHours" min-width="150" :label="$t('paidRestHours')" sortable="custom">
                <template slot-scope="scope">
                    {{ valueToFixed(scope.row.paidBreakHoursHours) }}
                </template>
            </el-table-column>
            <el-table-column prop="unpaidBreakHours" min-width="200" :label="$t('unpaidRestHours')" sortable="custom">
                <template slot-scope="scope">
                    {{ valueToFixed(scope.row.unpaidBreakHoursHours) }}
                </template>
            </el-table-column>
            <el-table-column prop="clockTime" min-width="260" sortable="custom">
                <template slot="header">
                    {{ $t('clockInHours') }}
                    <div style="display: inline-block; position: relative; top: 5px" id="clockIn-hours" class="popover-icon"></div>
                    <b-popover target="clockIn-hours" triggers="hover" placement="top">
                        <div v-html="`${$t('clockInHoursTips')}`"></div>
                    </b-popover>
                </template>
                <template slot-scope="scope">
                    {{ valueToFixed(scope.row.clockTimeHours) }}
                </template>
            </el-table-column>

            <el-table-column :label="$t('actions')" min-width="160">
                <template slot-scope="{ row }">
                    <div class="ws-noWrp">
                        <b-button variant="flat-primary" class="p-0 mr-1" @click="openEdit(row)">{{ $t('modify') }}</b-button>
                        <b-button variant="flat-primary" class="p-0 mr-1" @click="openDel(row)">{{ $t('delete') }}</b-button>
                    </div>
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
        }
    },
    data() {
        return {
            //修改对象
            clockInId: null
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    methods: {
        valueToFixed(num) {
            if (!num || typeof num != 'number') {
                return '-';
            }
            return Number(num).toFixed(2);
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
            return [
                this.$t('total'),
                '',
                '',
                this.valueToFixed(this.totalMinutes.totalWorkHoursHours),
                this.valueToFixed(this.totalMinutes.totalPaidBreakHoursHours),
                this.valueToFixed(this.totalMinutes.totalUnpaidBreakHoursHours),
                this.valueToFixed(this.totalMinutes.totalClockTimeHours)
            ];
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
::v-deep .el-table__footer .el-table__cell {
    font-weight: bold;
    font-size: 15px;
}
</style>
