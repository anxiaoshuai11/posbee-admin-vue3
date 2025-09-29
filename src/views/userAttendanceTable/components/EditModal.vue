<template>
    <Modal v-model="visible" :title="$t('editCheckInRecord')" :cancel-text="$t('cancel')" size="lg" @confirm="confirm" @cancel="cancel">
        <validation-observer ref="form" tag="form">
            <div>
                <div class="mb-8">
                    <span class="text-danger">*</span>
                    <span>{{ $t('employee') }}</span>
                </div>
                <validation-provider #default="{ errors }" :name="$t('employee')" vid="classification" rules="required">
                    <v-select
                        v-model="form.accountId"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        :clearable="false"
                        label="nickName"
                        :placeholder="$t('selectPlease')"
                        :options="accountList"
                        :reduce="(option) => option.accountId"
                        disabled
                        style="width: 460px"
                    />
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </div>
            <div class="mt-2 d-flex flex-column align-items-start">
                <div class="item-box">
                    <div class="d-flex align-items-center">
                        <!--开始时间-->
                        <div class="mr-20">
                            <div class="mb-8">
                                <span class="text-danger">*</span>
                                <span>{{ $t('clockIn') }}</span>
                            </div>
                            <validation-provider #default="{ errors }" :name="$t('clockInTime')" vid="clockIn" rules="required">
                                <el-date-picker v-model="form.clockInTime" type="datetime" format="MM/dd/yyyy hh:mm A" :placeholder="$t('clockInTime')"></el-date-picker>
                                <div class="danger-box">
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </div>
                            </validation-provider>
                        </div>
                        <!--结束时间-->
                        <div>
                            <div class="mb-8">
                                <span>{{ $t('clockOut') }}</span>
                            </div>
                            <validation-provider #default="{ errors }" :name="$t('clockOutTime')" vid="clockOut">
                                <el-date-picker v-model="form.clockOutTime" type="datetime" format="MM/dd/yyyy hh:mm A" :placeholder="$t('clockOutTime')"></el-date-picker>
                                <div class="danger-box">
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </div>
                            </validation-provider>
                        </div>
                    </div>
                </div>
            </div>
            <div class="line" v-show="restList.length > 0"></div>
            <div class="rest-box" v-show="restList.length > 0">
                <div class="liner">
                    <div style="width: 200px">{{ $t('restName') }}</div>
                    <div style="width: 410px">{{ $t('restTime') }}</div>
                    <div style="width: 100px">{{ $t('restTimeLonger') }}</div>
                    <div style="width: 50px"></div>
                </div>
                <div class="liner" v-for="(item, index) in restList" :key="index" v-show="!item.isDel">
                    <div style="width: 200px" v-if="item.disabled">{{ item.breakName }} - {{ item.isPaid ? $t('hasMoney') : $t('unMoney') }}</div>
                    <v-select v-else label="breakName" style="width: 200px" v-model="item.breakId" :options="salaryList" :reduce="(val) => val.id" :clearable="false">
                        <template #option="{ breakName, isPaid }">{{ breakName }} - {{ isPaid ? $t('hasMoney') : $t('unMoney') }}</template>
                        <template #selected-option="{ breakName, isPaid }">{{ breakName }} - {{ isPaid ? $t('hasMoney') : $t('unMoney') }}</template>
                    </v-select>
                    <div>
                        <validation-provider
                            #default="{ errors }"
                            :name="$t('restTime')"
                            :vid="$t('restTime') + index"
                            :rules="item.isDel ? '' : `required|editLimitStart|editLimitEnd|editRepeatTime:${index}`"
                        >
                            <el-date-picker
                                v-model="item.time"
                                type="datetimerange"
                                align="right"
                                ref="datePicker"
                                style="width: 410px"
                                :start-placeholder="$t('startDate')"
                                :end-placeholder="$t('endDate')"
                                format="yyyy-MM-dd hh:mm A"
                                @change="changeTimes(item)"
                            />
                            <div class="danger-box" v-show="errors[0]">
                                <small class="text-danger">{{ errors[0] }}</small>
                            </div>
                        </validation-provider>
                    </div>
                    <div style="width: 100px">{{ item.limit ? item.limit + 'h' : '-' }}</div>
                    <div style="width: 50px" @click="deleteBtn(index)">
                        <feather-icon class="mr-8 align-middle" icon="MinusCircleIcon" size="18" />
                    </div>
                </div>
            </div>
            <b-button v-show="restList.filter((it) => !it.isDel).length < 10 && salaryList.length > 0" class="p-0 mt-20 mb-20" variant="flat-primary" @click="addBtn">+ {{ $t('addRest') }}</b-button>
        </validation-observer>
    </Modal>
</template>

<script>
import { get_break_setting, get_attendance_detail } from '@/api/modules/employee.js';
import { setSecondsToZero } from '@/utils/time';
import { mapState } from 'vuex';
export default {
    props: {
        accountList: {
            type: Array,
            default: () => {
                return [];
            }
        },
        id: {
            type: Number,
            default: null
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        visible: {
            handler(newVal) {
                if (newVal) {
                    this.load = true;
                    // 获取新增休息的下拉框的数据
                    get_break_setting({ merchantId: this.merchantDetail.merchantId }).then((data) => {
                        if (data.length > 0) {
                            this.salaryList = data.filter((rest) => !rest.isDel && rest.isEnable);
                        }
                    });
                    // 编辑需要调详情回显 --- 因为要下拉回显 所以得等下拉框数据回来再调用详情
                    get_attendance_detail({
                        merchantId: this.merchantDetail.merchantId,
                        clockInId: this.id
                    })
                        .then((res) => {
                            this.form.accountId = res.accountId;
                            this.form.clockInTime = Date.intlDateTimeFormat({ timestamp: res.clockTimeListVOS.clockInTime, format: 'MM/DD/YYYY hh:mm A' });
                            this.form.clockOutTime = Date.intlDateTimeFormat({ timestamp: res.clockTimeListVOS.clockOutTime, format: 'MM/DD/YYYY hh:mm A' });
                            if (res.attendBreakInfoVOS.length > 0) {
                                this.restList = res.attendBreakInfoVOS.map((item) => ({
                                    ...item,
                                    time: [
                                        Date.intlDateTimeFormat({ timestamp: item.breakInTime, format: 'MM/DD/YYYY hh:mm A' }),
                                        item.breakOutTime ? Date.intlDateTimeFormat({ timestamp: item.breakOutTime, format: 'MM/DD/YYYY hh:mm A' }) : ''
                                    ],
                                    limit: item.breakOutTime ? this.calcHours(item.breakInTime, item.breakOutTime) : '',
                                    // 没有休息结束直接不让改 或者去查新的列表和当前的是否匹配 没匹配说明改过了
                                    disabled: !item.breakOutTime
                                        ? true
                                        : !this.salaryList.find((options) => options.id == item.breakId && options.breakName == item.breakName && options.isPaid == item.isPaid)
                                }));
                            } else {
                                this.restList = [];
                            }
                            this.form = { ...this.form };
                            this.restList = [...this.restList];
                        })
                        .finally(() => {
                            this.load = false;
                        });
                }
            }
        }
    },
    data() {
        return {
            visible: false,
            form: {
                accountId: null
            },
            salaryList: [],
            restList: [],
            load: false
        };
    },
    mounted() {
        this.$extend('editLimitStart', {
            validate: (val) => {
                const field = setSecondsToZero(val[0]) > setSecondsToZero(this.form.clockInTime) || setSecondsToZero(val[0]) == setSecondsToZero(this.form.clockInTime);
                return this.form.clockInTime ? field : true;
            },
            // 休息开始时间不能早于上班打卡时间
            message: this.$t('restFieldTimeMsg1')
        });

        this.$extend('editLimitEnd', {
            validate: (val) => {
                const field = setSecondsToZero(val[1]) < setSecondsToZero(this.form.clockOutTime) || setSecondsToZero(val[1]) == setSecondsToZero(this.form.clockOutTime);
                return this.form.clockOutTime && val[1] ? field : true;
            },
            // 休息结束时间不能晚于上班打卡时间
            message: this.$t('restFieldTimeMsg2')
        });

        this.$extend('editRepeatTime', {
            validate: (val, target) => {
                const startStamp = setSecondsToZero(val[0]);
                const endStamp = val[1] ? setSecondsToZero(val[1]) : null;
                if (startStamp && endStamp) {
                    for (let i = 0; i < this.restList.length; i++) {
                        const ItemStart = setSecondsToZero(this.restList[i].time[0]);
                        const ItemEnd = this.restList[i].time[1] ? setSecondsToZero(this.restList[i].time[1]) : null;
                        // 只判断有休息时间的 排除自己
                        if (ItemStart && ItemEnd && i != target[0]) {
                            // 判断当前的开始时间是否在其他的开始结束区间内
                            if (startStamp < ItemEnd && startStamp > ItemStart) {
                                return false;
                                // 判断当前的结束时间是否在其他的开始结束区间内
                            } else if (endStamp < ItemEnd && endStamp > ItemStart) {
                                return false;
                                // 判断当前的开始时间和结束时间是否等于其他的 当前结束 = 其他结束
                            } else if (endStamp == ItemEnd) {
                                return false;
                                //  当前开始 = 其他开始
                            } else if (startStamp == ItemStart) {
                                return false;
                                // 当前结束 = 其他开始
                            } else if (endStamp == ItemStart) {
                                return false;
                                // 当前开始 = 其他结束
                            } else if (startStamp == ItemEnd) {
                                return false;
                            } else {
                                return true;
                            }
                        }
                    }
                }
                return true;
            },
            // 休息时间重叠
            message: this.$t('restFieldTimeMsg3')
        });
    },
    methods: {
        confirm({ showSubmitLoading }) {
            if (this.load) {
                return;
            }
            this.$refs.form.validate().then((success) => {
                if (!success) return;
                this.checkFrom().then((res) => {
                    //提交
                    showSubmitLoading(true);
                    const params = {
                        ...this.form,
                        attendanceId: this.id,
                        addUserBreakDTO: this.restList.map((item) => ({
                            ...item,
                            clockInId: this.id ? this.id : null,
                            isPaid: item.disabled ? item.isPaid : this.salaryList?.find((option) => option.id == item.breakId)?.isPaid ?? 0,
                            breakStartTime: item.time[0],
                            breakEndTime: item.time[1] ? item.time[1] : ''
                        }))
                    };
                    this.$emit('confirm', params, showSubmitLoading);
                });
            });
        },
        cancel() {
            this.visible = false;
        },
        //对时间进行校验
        checkFrom() {
            return new Promise((resolve, reject) => {
                let error = {
                    check: true,
                    msg: ''
                };
                let startStamp = Date.convertToTimeStringInTimezone({ timeString: this.form.clockInTime, format: 'MM/DD/YYYY hh:mm A' });
                let endStamp = Date.convertToTimeStringInTimezone({ timeString: this.form.clockOutTime, format: 'MM/DD/YYYY hh:mm A' });
                //判断开始时间不能大于结束时间
                if (startStamp > endStamp && this.form.clockOutTime) {
                    //单条时间段的设置中，结束时间不得早于开始时间，请检查
                    error.msg = this.$t('clockTimeError');
                    error.check = false;
                }

                if (error.check) {
                    resolve(error);
                } else {
                    reject(error);
                    this.$message.error(error.msg);
                }
            });
        },
        changeTimes(item) {
            if (item.time && item.time.length > 0) {
                item.limit = this.calcHours(item.time[0], item.time[1]);
            } else {
                item.limit = 0;
            }
        },
        calcHours(start, end) {
            const timeSpace = setSecondsToZero(end) - setSecondsToZero(start);
            return Number(timeSpace / (60 * 60 * 1000)).toFixed(2);
        },
        deleteBtn(index) {
            if (this.restList[index]?.breakInId) {
                this.$set(this.restList[index], 'isDel', 1);
            } else {
                this.restList.splice(index, 1);
            }
        },
        addBtn() {
            if (this.load) return;
            this.restList = [
                ...this.restList,
                {
                    breakId: this.salaryList[0].id,
                    time: [],
                    isPaid: this.salaryList[0].isPaid,
                    limit: 0
                }
            ];
        }
    }
};
</script>
<style lang="scss" scoped>
.item-box {
    padding-bottom: 20px;
    position: relative;
    .danger-box {
        position: absolute;
        bottom: -5px;
    }
}
.rest-box {
    .liner {
        display: flex;
        gap: 10px;
        align-items: center;
        margin-top: 20px;
        position: relative;
        .danger-box {
            position: absolute;
            bottom: -18px;
        }
    }
}
</style>
