<template>
    <div class="w-100">
        <div class="w-100 d-flex justify-content-between">
            <SubTitle :title="$t('userAttendanceTable')"></SubTitle>
            <div>
                <b-button class="mr-20" size="md" variant="outline-primary" @click="restSet">{{ $t('restSet') }}</b-button>
                <!--打卡设置-->
                <b-button class="mr-20" size="md" variant="outline-primary" @click="clockOutSet">
                    {{ $t('clockInSet') }}
                </b-button>
                <b-button class="mr-20" size="md" variant="primary" @click="addCheckIn">
                    <feather-icon class="mr-8 align-middle" icon="PlusIcon" size="16" />
                    <span class="align-middle">{{ $t('addCheckInRecord') }}</span>
                </b-button>
                <SubmitButton size="md" variant="success" :loading="submitLoading" @click="handleExport">{{ $t('export') }}</SubmitButton>
            </div>
        </div>
        <div class="default-card mt-1 pl-40">
            <el-form inline label-position="top" label-width="140px" class="pc-filter">
                <el-form-item :label="$t('dayTime')" class="formItemNone">
                    <ShortcutDatePicker ref="shortcutDatePicker" :shortValue.sync="shortValue" :date-picker.sync="datePicker" :shortcuts="shortcuts" />
                </el-form-item>
                <el-form-item :label="$t('role')" class="formItemNone">
                    <el-select class="mb-16 w-full" v-model="roleId" collapse-tags @change="roleChange">
                        <el-option :label="this.$t('allOptions')" value=""></el-option>
                        <el-option v-for="item in roleList" :key="item.roleId" :label="item.name" :value="item.roleId"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item :label="$t('employee')" class="formItemNone">
                    <el-select class="mb-16 w-full" v-model="accountId" collapse-tags @change="accountChange">
                        <el-option :label="this.$t('allOptions')" value=""></el-option>
                        <el-option v-for="item in accountList" :key="item.accountId" :label="item.nickName" :value="item.accountId"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item class="search-box">
                    <!--查询-->
                    <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="px-24" @click="queryList">
                        {{ $t('query') }}
                    </b-button>
                    <!--重置-->
                    <b-button class="resetBtn cancel-btn ml-16 px-24" @click="resetSearchBtn" variant="outline-primary">
                        {{ $t('reset') }}
                    </b-button>
                </el-form-item>
            </el-form>

            <div class="orderList mt-20">
                <AllistTable
                    :tableData.sync="tableData"
                    :totalMinutes="totalMinutes"
                    :totalRows="totalRows"
                    :accountList="accountList"
                    :orderBy.sync="orderBy"
                    :sortBy.sync="sortBy"
                    :showDateColumn="showDateColumn"
                    @updatePagination="updatePagination"
                    @updateList="getClockList"
                ></AllistTable>
            </div>
        </div>
        <!-- 打卡设置 -->
        <Modal v-model="visible" :title="$t('clockInSet')" :cancel-text="$t('cancel')" size="lg" @confirm="saveClockOutSet" @cancel="visible = false">
            <div class="clockInSet">
                {{ $t('noCompleteTip') }}
                <b-form-checkbox v-model="isAllow" switch />
            </div>
        </Modal>
        <!-- 新增打卡记录-->
        <AddModal ref="AddModalRef" :accountList="allAccountList" @confirm="addClock" />
        <!-- 休息设置 -->
        <RestTimeModal ref="restTimeModal" @confirm="addOrEditSet"></RestTimeModal>
    </div>
</template>

<script>
import { get_account_clock_list, get_user_list, get_role_list, clock_add, clock_export, get_clockout_setting, set_clockout_setting, save_break_setting } from '@/api/modules/employee.js';
import ShortcutDatePicker from '@/views/report/components/ShortcutDatePicker.vue';
import AllistTable from './components/ListTable.vue';
import AddModal from './components/AddModal';
import RestTimeModal from './components/RestTimeModal';
import { timeCount } from '@/utils/time';
import { shortcuts } from '@/views/userAttendanceTable/option';
import { mapState } from 'vuex';
import { exportFileFun } from '@/utils/export';
import { setSecondsToZero } from '@/utils/time';
export default {
    components: {
        ShortcutDatePicker,
        AllistTable,
        AddModal,
        RestTimeModal
    },
    data() {
        return {
            totalMinutes: {},
            tableData: [],
            totalRows: 0,
            shortcuts: shortcuts.map((item) => ({
                label: `${this.$t(item.text)}`,
                value: item.value,
                time: item.getTime()
            })),
            shortValue: 0,
            datePicker: timeCount(0, 1),
            pagination: {
                pageSize: 10,
                pageNum: 1
            },
            orderBy: false,
            sortBy: 1,
            roleId: '',
            accountId: '',
            roleList: [],
            accountList: [],
            allAccountList: [],
            submitLoading: false,
            visible: false,
            isAllow: true
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            this.pagination.pageNum = 1;
            return Date.convertToTimeStringInTimezone({ timeString: this.datePicker[0], format: 'YYYY-MM-DD hh:mm:ss A' });
        },
        endTime() {
            this.pagination.pageNum = 1;
            return Date.convertToTimeStringInTimezone({ timeString: this.datePicker[1], format: 'YYYY-MM-DD hh:mm:ss A' });
        },
        // 判断查询时间是否超过一天
        showDateColumn() {
            if (!this.datePicker || this.datePicker.length !== 2) {
                return false;
            }
            const start = new Date(this.datePicker[0]);
            const end = new Date(this.datePicker[1]);
            // 计算时间差（毫秒）
            const diffTime = end.getTime() - start.getTime();
            // 转换为天数
            const diffDays = diffTime / (1000 * 60 * 60 * 24);
            // 如果超过1天（包含1天），显示日期列
            return diffDays >= 1;
        }
    },
    mounted() {
        this.getClockList();
        this.getRoleList();
        this.getUserList();
    },
    methods: {
        // 休息设置
        restSet() {
            this.$refs.restTimeModal.visible = true;
        },
        // 打卡设置
        clockOutSet() {
            get_clockout_setting(this.merchantDetail.merchantId).then((data) => {
                this.isAllow = data;
                this.visible = true;
            });
        },
        // 保存打卡设置
        saveClockOutSet() {
            set_clockout_setting({
                clockSetting: this.isAllow ? 1 : 0,
                merchantId: this.merchantDetail.merchantId
            }).then((res) => {
                this.$message.success(this.$t('saveSuccessful'));
                this.visible = false;
            });
        },
        //获取打卡列表
        getClockList() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                accountId: this.accountId,
                roleId: this.roleId,
                startTime: this.startTime,
                endTime: this.endTime,
                orderBy: this.orderBy,
                sortBy: this.sortBy,
                ...this.pagination,
                isMerge: true
            };
            get_account_clock_list(params).then((res) => {
                const { totalClockTimeHours, totalPaidBreakHoursHours, totalUnpaidBreakHoursHours, totalWorkHoursHours } = res;
                this.totalMinutes = { totalClockTimeHours, totalPaidBreakHoursHours, totalUnpaidBreakHoursHours, totalWorkHoursHours };
                if (res.userAttendanceListVOCommonPage && res.userAttendanceListVOCommonPage.list) {
                    // 将userAttendanceList转换为children，用于树形表格
                    const list = res.userAttendanceListVOCommonPage.list.map((item, index) => {
                        const children = item.userAttendanceList && Array.isArray(item.userAttendanceList) && item.userAttendanceList.length > 0 ? item.userAttendanceList : [];
                        return {
                            ...item,
                            children: children
                        };
                    });
                    this.tableData = list;
                    this.totalRows = res.userAttendanceListVOCommonPage.total || 0;
                }
            });
        },
        //获取角色列表
        getRoleList() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                showOwner: 1
            };
            get_role_list(params).then((res) => {
                this.roleList = res;
            });
        },
        //获取成员列表
        getUserList() {
            let params = {
                merchantId: this.merchantDetail.merchantId,
                status: '0,1,3,4'
            };
            if (this.roleId) {
                params.roleId = this.roleId;
            }
            get_user_list(params).then((res) => {
                this.accountList = res;
                if (!this.roleId) {
                    this.allAccountList = res;
                }
                const flag = this.accountList.some((item) => item.accountId === this.accountId);
                if (!flag) this.accountId = '';
            });
        },
        //提交新增打卡记录
        addClock(param, showSubmitLoading) {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                ...param,
                clockInTime: Date.localTimestampToTimezone({ timestamp: setSecondsToZero(param.clockInTime) }),
                clockOutTime: param.clockOutTime ? Date.localTimestampToTimezone({ timestamp: setSecondsToZero(param.clockOutTime) }) : null,
                addUserBreakDTO: param.addUserBreakDTO.map((item) => ({
                    ...item,
                    breakStartTime: Date.localTimestampToTimezone({ timestamp: setSecondsToZero(item.breakStartTime) }),
                    breakEndTime: item.breakEndTime ? Date.localTimestampToTimezone({ timestamp: setSecondsToZero(item.breakEndTime) }) : null
                }))
            };
            clock_add(params)
                .then((res) => {
                    this.$message.success();
                    this.$refs.AddModalRef.visible = false;
                    this.getClockList();
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        // 休息打卡设置
        addOrEditSet(params, showSubmitLoading) {
            showSubmitLoading(true);
            const param = params.map((item) => ({ ...item, merchantId: this.merchantDetail.merchantId }));
            save_break_setting(param).then((res) => {
                showSubmitLoading(false);
                this.$refs.restTimeModal.visible = false;
                this.$message.success();
            });
        },
        //导出
        handleExport() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.submitLoading = true;
            let params = {
                merchantId: this.merchantDetail.merchantId,
                accountId: this.accountId,
                roleId: this.roleId,
                startTime: this.startTime,
                endTime: this.endTime,
                orderBy: this.orderBy,
                sortBy: this.sortBy
            };
            clock_export(params)
                .then((response) => {
                    exportFileFun(response, `${this.$t('clockRecord')}.xlsx`);
                })
                .catch((error) => {
                    this.$message.error(error.msg);
                })
                .finally(() => {
                    this.submitLoading = false;
                });
        },
        //打开新增弹窗
        addCheckIn() {
            this.$refs.AddModalRef.visible = true;
        },
        //切换角色
        roleChange() {
            this.pagination.pageNum = 1;
            this.getUserList();
        },
        //成员切换
        accountChange() {
            this.pagination.pageNum = 1;
        },
        //
        updatePagination(pagination) {
            this.pagination.pageNum = pagination.pageNum;
            this.pagination.pageSize = pagination.pageSize;
            this.getClockList();
        },
        //查询
        queryList() {
            this.getClockList();
        },
        //重置
        resetSearchBtn() {
            this.shortcuts = shortcuts.map((item) => ({
                label: `${this.$t(item.text)}`,
                value: item.value,
                time: item.getTime()
            }));
            this.shortValue = 0;
            this.datePicker = timeCount(0, 1);
            this.accountId = '';
            this.roleId = '';
            this.totalRows = 0;
            this.getClockList();
            this.getUserList();
        }
    }
};
</script>
<style lang="scss" scoped>
.resetBtn {
    margin-left: 20px;
}

.orderList {
    width: 100%;
    background-color: #fff;

    &--header {
        width: 100%;
        padding: 0 24px;
        box-sizing: border-box;
    }
}
.formItemNone {
    margin-bottom: 0 !important;
    ::v-deep .el-form-item__label {
        padding: 0 !important;
        margin-bottom: 0 !important;
    }
}
.search-box {
    margin-top: 37px;
}

.clockInSet {
    padding: 10px;
    margin: 10px;
    display: flex;
    background: #f5f5f5;
    border-radius: 5px;
    justify-content: space-between;
}
</style>
