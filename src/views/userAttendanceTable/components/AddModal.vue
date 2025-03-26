<template>
    <Modal v-model="visible" :title="$t('addCheckInRecord')" :cancel-text="$t('cancel')" size="lg" @confirm="confirm" @cancel="cancel">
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
                            <validation-provider #default="{ errors }" :name="$t('clockInTime')" :vid="`clockIn${index}`" rules="required">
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
                            <validation-provider #default="{ errors }" :name="$t('clockOutTime')" :vid="`clockOut${index}`">
                                <el-date-picker v-model="form.clockOutTime" type="datetime" format="MM/dd/yyyy hh:mm A" :placeholder="$t('clockOutTime')"></el-date-picker>
                                <div class="danger-box">
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </div>
                            </validation-provider>
                        </div>
                    </div>
                </div>
            </div>
        </validation-observer>
    </Modal>
</template>

<script>
export default {
    props: {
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
                    this.form.accountId = null;
                    this.form.clockInTime = Date.zoneDate().format('MM/DD/YYYY hh:mm A');
                    this.form.clockOutTime = Date.zoneDate().format('MM/DD/YYYY hh:mm A');
                }
            }
        }
    },
    data() {
        return {
            visible: false,
            form: {
                accountId: null
            }
        };
    },
    methods: {
        confirm({ showSubmitLoading }) {
            this.$refs.form.validate().then((success) => {
                if (!success) return;
                this.checkFrom()
                    .then((res) => {
                        //提交
                        showSubmitLoading(true);
                        this.$emit('confirm', this.form, showSubmitLoading);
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
</style>
