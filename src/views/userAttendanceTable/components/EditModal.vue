<template>
    <Modal v-model="visible" :title="$t('editCheckInRecord')" :cancel-text="$t('cancel')" modalClass="modalClass3" @confirm="confirm" @cancel="cancel">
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
                <div class="item-box" v-for="(item, index) in form.clockTimeListVOS" :key="index">
                    <div class="d-flex align-items-center">
                        <!--开始时间-->
                        <div class="mr-20">
                            <div class="mb-8">
                                <span class="text-danger">*</span>
                                <span>{{ $t('clockIn') }}</span>
                            </div>
                            <validation-provider #default="{ errors }" :name="$t('clockInTime')" :vid="`clockIn${index}`" rules="required">
                                <el-date-picker
                                    v-model="item.clockInTime"
                                    type="datetime"
                                    format="MM/dd/yyyy hh:mm A"
                                    :defaultValue="new Date(firstClockInTime).setHours(0, 0, 0, 0)"
                                    :placeholder="$t('clockInTime')"
                                    :picker-options="pickerOptions()"
                                ></el-date-picker>
                                <div class="danger-box">
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </div>
                            </validation-provider>
                        </div>
                        <!--结束时间-->
                        <div>
                            <div class="mb-8">
                                <span class="text-danger" v-show="index !== form.clockTimeListVOS.length - 1">*</span>
                                <span>{{ $t('clockOut') }}</span>
                            </div>
                            <validation-provider #default="{ errors }" :name="$t('clockOutTime')" :vid="`clockOut${index}`" :rules="index !== form.clockTimeListVOS.length - 1 ? 'required' : ''">
                                <el-date-picker v-model="item.clockOutTime" type="datetime" format="MM/dd/yyyy hh:mm A" :placeholder="$t('clockOutTime')"></el-date-picker>
                                <div class="danger-box">
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </div>
                            </validation-provider>
                        </div>

                        <!--按钮-->
                        <div class="mt-20 w-lg-112 w-md-90 ml-2 xs-dis-none">
                            <div class="ml-lg-2 ml-md-2 ml-sm-1">
                                <div @click="deleteBtn(index)">
                                    <feather-icon class="mr-8 align-middle" icon="MinusCircleIcon" size="18" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="mt-20">
                    <!--新增打卡记录-->
                    <b-button class="p-0" variant="flat-primary" @click="addBtn">+ {{ $t('addCheckInRecord') }}</b-button>
                </div>
            </div>
        </validation-observer>
    </Modal>
</template>

<script>
import { isToday } from '@/utils/time';
export default {
    props: {
        item: {
            type: Object,
            default: () => {
                return {};
            }
        },
        accountList: {
            type: Array,
            default: () => {
                return [];
            }
        }
    },
    watch: {
        visible: {
            handler(newVal) {
                if (newVal) {
                    const copyItem = JSON.parse(JSON.stringify(this.item));
                    copyItem.clockTimeListVOS.map((item) => {
                        item.clockInTime = Date.intlDateTimeFormat({ timestamp: item.clockInTime, format: 'MM/DD/YYYY hh:mm a' });
                        if (!item.clockOutTime || item.clockType === 3) {
                            item.clockOutTime = null;
                        } else {
                            item.clockOutTime = Date.intlDateTimeFormat({ timestamp: item.clockOutTime, format: 'MM/DD/YYYY hh:mm a' });
                        }
                    });
                    this.form = copyItem;
                    this.firstClockInTime = this.form.clockTimeListVOS[0].clockInTime;
                }
            }
        }
    },
    data() {
        return {
            visible: false,
            form: {},
            firstClockInTime: null
        };
    },
    methods: {
        confirm({ showSubmitLoading }) {
            this.$refs.form.validate().then((success) => {
                if (!success) return;
                this.checkFrom()
                    .then((res) => {
                        //格式日期转为商家时区的时间戳
                        const form = JSON.parse(JSON.stringify(this.form));
                        form.clockTimeListVOS.map((item) => {
                            item.clockInTime = item.clockInTime ? Date.localTimestampToTimezone({ timestamp: new Date(item.clockInTime).getTime() }) : item.clockInTime;
                            item.clockOutTime = item.clockOutTime ? Date.localTimestampToTimezone({ timestamp: new Date(item.clockOutTime).getTime() }) : item.clockOutTime;
                        });
                        this.$emit('confirm', form, showSubmitLoading);
                    })
                    .catch((error) => {
                        console.log('按天设置校验失败', error);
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
                //保存开始时间和结束时间的时间戳，用于判断时间段重叠
                let intervalArr = [];
                //是否都满足条件
                error.check = this.form.clockTimeListVOS.every((item) => {
                    let startStamp = new Date(item.clockInTime).getTime();
                    let endStamp = new Date(item.clockOutTime).getTime();
                    //判断开始时间不能大于结束时间
                    if (startStamp > endStamp && item.clockOutTime) {
                        //单条时间段的设置中，结束时间不得早于开始时间，请检查
                        error.msg = this.$t('clockTimeError');
                        return false;
                    }
                    //判断时间段是否重叠
                    let isOverlap = intervalArr.some((obj) => {
                        //当前的开始时间是否介于已有的时间之间
                        if (startStamp > obj.startStamp && startStamp < obj.endStamp) {
                            return true;
                        }
                        //当前的结束时间是否介于已有的时间之间
                        if (endStamp > obj.startStamp && endStamp < obj.endStamp) {
                            return true;
                        }
                        //历史的开始时间是否介于当前的时间之间
                        if (obj.startStamp > startStamp && obj.startStamp < endStamp) {
                            return true;
                        }
                        //历史的结束时间是否介于当前的时间之间
                        if (obj.endStamp > startStamp && obj.endStamp < endStamp) {
                            return true;
                        }
                        //存两个相同的对象
                        if (startStamp === obj.startStamp && endStamp === obj.endStamp) {
                            return true;
                        }
                    });
                    intervalArr.push({ startStamp, endStamp });
                    //时间重叠了
                    if (isOverlap) {
                        error.msg = this.$t('repeatedClockTimesTips');
                        return false;
                    }
                    return true;
                });
                if (error.check) {
                    resolve(error);
                } else {
                    reject(error);
                    this.$message.error(error.msg);
                }
            });
        },
        addBtn() {
            this.form.clockTimeListVOS.push({ clockInTime: null, clockOutTime: null });
        },
        deleteBtn(index) {
            this.form.clockTimeListVOS = this.form.clockTimeListVOS.filter((item, i) => index !== i);
        },
        // 禁用日期
        pickerOptions() {
            const dateTime = this.firstClockInTime;
            return {
                disabledDate(time) {
                    if (!dateTime) return false;
                    const start = new Date(dateTime).setHours(0, 0, 0, 0);
                    const end = new Date(dateTime).setHours(23, 59, 59, 999);
                    return time.getTime() < start || time.getTime() > end;
                }
            };
        }
    }
};
</script>
<style lang="scss" scoped>
.item-box {
    margin-bottom: 10px;
    position: relative;
    padding-bottom: 20px;
    // background-color: #c2beec2f;
    .danger-box {
        position: absolute;
        bottom: -5px;
    }
}
</style>
