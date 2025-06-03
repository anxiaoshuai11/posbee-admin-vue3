<template>
    <div class="position-relative">
        <!-- class="table_1" -->
        <el-table :data="tableData" :summary-method="getSummaries" show-summary @sort-change="handleSortChange" :empty-text="$t('tableNoData')" :header-cell-style="{ background: '#f3f2f7' }">
            <el-table-column prop="accountName" :label="$t('employee')" />
            <el-table-column prop="roleName" :label="$t('role')" />
            <el-table-column prop="minutes" :label="$t('totalWorkingHours')" sortable="custom">
                <template slot-scope="scope">
                    {{ formatHoursMinutes(scope.row.minutes) }}
                </template>
            </el-table-column>
            <el-table-column :label="$t('clockTime')" width="400">
                <template slot-scope="scope">
                    <div class="ws-noWrp" v-for="(clockTimeItem, index) in scope.row.clockTimeListVOS" :key="index">
                        <span>{{ setClockTime(clockTimeItem.clockInTime) }}</span>
                        -
                        <span v-show="clockTimeItem.clockOutTime && clockTimeItem.clockType !== 3">{{ setClockTime(clockTimeItem.clockOutTime) }}</span>
                        <span v-show="clockTimeItem.clockType === 3" class="red">{{ $t('missed') }}</span>
                        <span v-show="!clockTimeItem.clockOutTime" class="red">{{ $t('notClock') }}</span>
                        <span v-show="clockTimeItem.clockOutTime && clockTimeItem.clockType !== 3 && scope.row.clockTimeListVOS.length > 1">（{{ formatHoursMinutes(clockTimeItem.minutes) }}）</span>
                    </div>
                </template>
            </el-table-column>
            <el-table-column :label="$t('actions')">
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
        <EditModal ref="editModalRef" :item="editItem" :accountList="accountList" @confirm="editClock" />
    </div>
</template>

<script>
import { clock_edit, clock_del } from '@/api/modules/employee.js';
import EditModal from './EditModal';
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
            type: [Number, String],
            default: 0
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
            editItem: {}
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    methods: {
        //打开修改弹窗
        openEdit(item) {
            this.editItem = item;
            this.$refs.editModalRef.visible = true;
        },
        //修改考勤
        editClock(form, showSubmitLoading) {
            //下发的打卡clockInIds
            const itemClockIds = this.editItem.clockTimeListVOS.map((item) => item.clockInId);
            //修改后的打卡clockInIds
            const formClockIds = form.clockTimeListVOS.map((item) => item.clockInId);

            //修改/保留的
            const modAttendancePerDTOS = form.clockTimeListVOS
                .filter((item) => itemClockIds.includes(item.clockInId))
                .map((item) => {
                    return {
                        attendanceId: item.clockInId,
                        clockInTime: item.clockInTime,
                        clockOutTime: item.clockOutTime
                    };
                });
            //新增的
            const addUserAttendDTOS = form.clockTimeListVOS
                .filter((item) => !itemClockIds.includes(item.clockInId))
                .map((item) => {
                    return {
                        accountId: this.editItem.accountId,
                        clockInTime: item.clockInTime,
                        clockOutTime: item.clockOutTime,
                        merchantId: this.userInfo.merchantId
                    };
                });
            //删除的
            const attendanceIds = itemClockIds.filter((id) => !formClockIds.includes(id));

            showSubmitLoading(true);
            const params = {
                modAttendancePerDTOS,
                addUserAttendDTOS,
                attendanceIds
            };
            clock_edit(params)
                .then((res) => {
                    this.$message.success();
                    this.$refs.editModalRef.visible = false;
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
                    const params = item.clockTimeListVOS.map((item) => item.clockInId);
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

            this.$emit('update:orderBy', sortdesc);
            this.$emit('updateList');
        },
        getSummaries(param) {
            const { columns, data } = param;
            const sums = [];
            columns.forEach((column, index) => {
                if (index === 0) {
                    sums[index] = this.$t('total');
                } else if (index === 2) {
                    sums[index] = this.formatHoursMinutes(this.totalMinutes);
                } else {
                    sums[index] = '';
                }
            });

            return sums;
        },
        //格式化小时分钟
        formatHoursMinutes(minNum = 0) {
            return `${(minNum / 60).toFixed(2)} h`; // 保留两位小数
        },
        //格式化AM/PM
        setClockTime(stamp) {
            if (stamp) return Date.intlDateTimeFormat({ timestamp: stamp, format: 'MM/DD/YYYY hh:mm a' });
            return this.$t('notClock');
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
</style>
