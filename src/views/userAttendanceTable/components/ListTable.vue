<template>
    <div class="position-relative">
        <!-- class="table_1" -->
        <b-table
            :items="tableData"
            :responsive="tableData.length >= 1"
            :fields="tableColumns"
            show-empty
            primary-key="id"
            class="ws-noWrp"
            :empty-text="$t('tableNoData')"
            no-sort-reset
            :sort-by.sync="sortBy"
            :sort-desc.sync="sortDesc"
            no-local-sorting
        >
            <template #cell(totalWorkingHours)="{ item }">
                {{ formatHoursMinutes(item.minutes) }}
            </template>
            <template #cell(clockTime)="{ item }">
                <div class="ws-noWrp" v-for="(clockTimeItem, index) in item.clockTimeListVOS" :key="index">
                    <span>{{ setClockTime(clockTimeItem.clockInTime) }}</span>
                    -
                    <span v-show="clockTimeItem.clockOutTime && clockTimeItem.clockType !== 3">{{ setClockTime(clockTimeItem.clockOutTime) }}</span>
                    <span v-show="clockTimeItem.clockType === 3" class="red">{{ $t('missed') }}</span>
                    <span v-show="!clockTimeItem.clockOutTime" class="red">{{ $t('notClock') }}</span>
                    <span v-show="clockTimeItem.clockOutTime && clockTimeItem.clockType !== 3 && item.clockTimeListVOS.length > 1">（{{ formatHoursMinutes(clockTimeItem.minutes) }}）</span>
                </div>
            </template>

            <template #cell(actions)="{ item }">
                <div class="ws-noWrp">
                    <b-button variant="flat-primary" class="p-0 mr-1" @click="openEdit(item)">{{ $t('modify') }}</b-button>
                    <b-button variant="flat-primary" class="p-0 mr-1" @click="openDel(item)">{{ $t('delete') }}</b-button>
                </div>
            </template>
        </b-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />
        <!-- 修改打卡记录 -->
        <EditModal ref="editModalRef" :item="editItem" :accountList="accountList" @confirm="editClock" />
    </div>
</template>

<script>
import { clock_edit, clock_del } from '@/api/modules/employee.js';
import EditModal from './EditModal';
import { getDateTimeZone } from '@/utils/time';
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
            tableColumns: [
                { key: 'accountName', label: this.$t('employee'), i18Label: 'employee', active: false },
                { key: 'roleName', label: this.$t('role'), i18Label: 'role', active: false },
                { key: 'totalWorkingHours', label: this.$t('totalWorkingHours'), i18Label: 'totalWorkingHours', sortable: true, active: false },
                { key: 'clockTime', label: this.$t('clockTime'), i18Label: 'clockTime', active: false },
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions' }
            ],
            //排序类型
            sortBy: '',
            //默认升序
            sortDesc: true,
            //修改对象
            editItem: {}
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    watch: {
        sortDesc: {
            handler(newVal) {
                console.log('newVal', newVal);
                // 处理异步问题 即 从A排序到B排序 传参sortBy为上一次名称
                setTimeout(() => {
                    this.$emit('update:orderBy', !newVal);
                    this.$emit('updateList');
                });
            }
        }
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

        //格式化小时分钟
        formatHoursMinutes(minNum = 0) {
            const hours = Math.floor(minNum / 60);
            const minutes = minNum % 60;
            const hourPart = hours > 0 ? `${hours} h` : '';
            const minutePart = hours === 0 || minutes > 0 ? `${minutes} min` : '';

            return hourPart && minutePart ? `${hourPart} ${minutePart}` : hourPart || minutePart;
        },
        //格式化AM/PM
        setClockTime(stamp) {
            if (stamp) return Date.intlDateTimeFormat({ timestamp: stamp, format: 'MM/dd/yyyy hh:mm a' });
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
