<template>
    <validation-observer ref="sendForm" #default="{ invalid }">
        <b-form @submit.prevent>
            <validation-provider rules="required" vid="image" :name="$t('image')" #default="{ errors }">
                <b-form-group label-align="right" label-cols="2">
                    <template #label>
                        <span class="text-danger">*</span>
                        <span>{{ $t('MMSContent') }}</span>
                    </template>
                    <ImageUpload v-model="formData.images"></ImageUpload>
                    <small class="text-danger">{{ errors[0] }}</small>
                </b-form-group>
            </validation-provider>
            <validation-provider #default="{ errors }" :name="$t('MMSContent')" vid="content" rules="required">
                <b-form-group label-align="right" label-cols="2">
                    <b-form-textarea id="mmsContent" v-model="formData.content" :placeholder="$t('enterNumbers')" rows="6" />
                    <div class="contentNum py-8">{{ count }}/160 : {{ num }}{{ $t('messageNum') }}</div>
                    <small class="text-danger">{{ errors[0] }}</small>
                </b-form-group>
            </validation-provider>
            <b-form-group label-align="right" label-cols="2">
                <b-button variant="primary" size="sm" @click="addUrl">{{ $t('onlineOrderURL') }}</b-button>
            </b-form-group>
            <b-form-group class="mt-32" :label="$t('sendTime')" label-align="right" label-cols="2">
                <el-select v-model="sendState" @change="changeSendState">
                    <el-option v-for="(item, key) in sendList" :key="key" :value="item.id" :label="item.label"></el-option>
                </el-select>
            </b-form-group>
            <b-form-group v-if="sendState == 2" label-align="right" label-cols="2">
                <template #label>
                    <span class="text-danger">*</span>
                    <span>{{ $t('specificTime') }}</span>
                </template>
                <div class="d-flex flex-wrap">
                    <validation-provider #default="{ errors }" :name="$t('dayTime')" vid="startDate" rules="required">
                        <el-date-picker
                            class="d-block mr-12"
                            popper-class="hideTime"
                            :picker-options="pickerOption"
                            v-model="formData.startDate"
                            type="date"
                            :placeholder="$t('position.prepareDate')"
                            @change="changeDate"
                        ></el-date-picker>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                    <validation-provider #default="{ errors }" :name="$t('dayTime')" vid="startTime" rules="required|startTime">
                        <el-time-picker v-model="formData.startTime" class="d-block" :picker-options="timePickerOption" :placeholder="$t('selectTime')"></el-time-picker>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </div>
            </b-form-group>
            <b-form-group label-align="right" label-cols="2">
                <template #label>
                    <span class="text-danger">*</span>
                    <span>{{ $t('mobile') }}</span>
                </template>
                <validation-provider #default="{ errors }" :name="$t('mobile')" vid="mobile" rules="required|mobileType|mobileRepeat|mobileMax">
                    <b-form-textarea id="mobile" v-model="formData.mobile" :placeholder="$t('mobilePlaceHolder')" rows="6" maxlength="1200" />
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </b-form-group>
        </b-form>
    </validation-observer>
</template>
<script>
import { mapState } from 'vuex';
import { get_short_url } from '@/api/modules/message.js';
import { domainNameList } from '@/dictionary/domain';
import { timeStamp } from '@/utils/time';
import { common_upload } from '@/api/modules/upload';
import { extend } from 'vee-validate';
import ImageUpload from './ImageUpload.vue';

export default {
    components: {
        ImageUpload
    },
    data() {
        return {
            sendList: [
                { id: 1, label: this.$t('SendImmediately'), name: this.$t('SendImmediately') },
                { id: 2, label: this.$t('TimedTransmission'), name: this.$t('TimedTransmission') }
            ],
            url: '',
            sendState: 1,
            pickerOption: {
                disabledDate: function (val) {
                    const merchantTime = Date.zoneDate().startOf('day').format('MM/DD/YYYY HH:mm:ss');
                    //将店铺时区的时间转成当前设备的时间，比如：将门店 11/14/2025 00:00:00 的时间转成设备的 11/14/2025 00:00:00
                    let nowTime = new Date(merchantTime).getTime();
                    return val.getTime() < nowTime;
                }
            },
            timePickerOption: {
                selectableRange: '00:00:00-23:59:59'
            },
            props: {
                multiple: true,
                checkStrictly: false,
                emitPath: true
            }
        };
    },
    computed: {
        ...mapState('message', ['info']),
        ...mapState('user', ['merchantDetail']),
        formData: {
            get() {
                return this.info;
            },
            set(val) {
                this.$store.commit('message/SET_MESSAGE_INFO', val);
            }
        },
        count() {
            return this.formData.content && this.formData.content.length ? this.formData.content.length + 25 : 0;
        },
        num() {
            const msgCount = this.formData?.images ? 1 : 0;
            return this.formData.content && this.formData.content.length ? Math.floor((this.formData.content.length + 24) / 160) + 1 + msgCount : msgCount;
        }
    },
    created() {
        this.setDefineRule();
    },
    mounted() {
        this.getUrl();
    },
    methods: {
        setDefineRule() {
            // 自定义规则：数组非空
            extend('imageRequired', {
                validate(value) {
                    return Array.isArray(value) && value.length > 0;
                },
                message: () => this.$t('required')
            });
            // 在当前页面定义自定义规则
            extend('mobileType', {
                validate(value) {
                    const list = value.replace(/\s/g, '').split(',');
                    const reg = /^[0-9]{10}$/;
                    // 校验格式
                    for (let i = 0; i < list.length; i++) {
                        if (!reg.test(list[i])) {
                            return false;
                        }
                    }
                    return true;
                },
                message: () => {
                    // 手机号格式错误
                    return this.$t('mobileError');
                }
            });
            extend('mobileRepeat', {
                validate(value) {
                    // 检查重复
                    const list = value.replace(/\s/g, '').split(',');
                    const repeat = list.some((x, index, arr) => arr.findIndex((y) => y === x) !== index);
                    return !repeat;
                },
                message: () => {
                    // 手机号格式错误
                    return this.$t('phoneRepeat');
                }
            });
            extend('mobileMax', {
                validate(value) {
                    // 检查重复
                    const list = value.replace(/\s/g, '').split(',');
                    return list.length <= 100;
                },
                message: () => {
                    return this.$t('mobileMax100');
                }
            });
            extend('startTime', {
                validate: () => {
                    if (!this.formData) {
                        return false;
                    }
                    let selectDate = Date.localTimeFormat(this.formData.startDate, 'MM/DD/YYYY');
                    let selectTime = Date.localTimeFormat(this.formData.startTime, 'HH:mm:ss');
                    let selectTimeStamp = Date.convertToTimeStringInTimezone({ timeString: `${selectDate} ${selectTime}`, format: 'MM/DD/YYYY HH:mm:ss' });
                    return !(this.formData.startDate && selectTimeStamp < Date.zoneDate().valueOf());
                },
                message: () => {
                    return this.$t('sendTimeError');
                }
            });
        },
        async getUrl() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let base = 'https://www.fronteats.com';
            if (process.env.VUE_APP_BASE_ENV !== 'production') {
                let obj = domainNameList.find((item) => item.env === process.env.VUE_APP_BASE_ENV);
                if (obj) {
                    base = obj.origin;
                }
            }
            const param = {
                url: encodeURIComponent(`${base}/product/pos/home/home?mid=${this.merchantDetail.mid}`)
            };
            this.url = await get_short_url(param);
        },
        addUrl() {
            const input = document.getElementById('mmsContent');
            const start = input.selectionStart;
            const end = input.selectionEnd;
            input.value = input.value.slice(0, start) + this.url + input.value.slice(end);
            this.formData.content = input.value;
        },
        changeSendState() {
            if (this.sendState != 1) {
                this.formData.sendTime = null;
                this.formData.startDate = null;
                this.formData.startTime = null;
            }
        },
        createForm(callback) {
            this.$refs.sendForm.validate().then((success) => {
                if (!success) {
                    return;
                }
                const time = timeStamp(Date.localTimeFormat(this.formData.startDate, 'YYYY-MM-DD') + ' ' + Date.localTimeFormat(this.formData.startTime, 'HH:mm:ss'));
                this.formData.sendTime = this.sendState == 1 ? new Date().getTime() : Date.localTimestampToTimezone({ timestamp: time });
                callback && callback(success);
            });
        },
        //日期改变时判断时间范围
        changeDate(val) {
            if (this.formData.startTime) {
                let selectDate = Date.localTimeFormat(val, 'MM/DD/YYYY');
                let selectTime = Date.localTimeFormat(this.formData.startTime, 'HH:mm:ss');
                let selectTimeStamp = Date.convertToTimeStringInTimezone({ timeString: `${selectDate} ${selectTime}`, format: 'MM/DD/YYYY HH:mm:ss' });
                //如果选择的时间在当前时间之前，则清空选择时间
                if (selectTimeStamp < Date.zoneDate().valueOf()) {
                    this.formData.startTime = '';
                }
            }

            let nowTime = Date.zoneDate().format('HH:mm:ss');
            //将门店的时间转成当前设备的时间，比如：将门店 11/14/2025 13:25:00 的时间转成设备的 11/14/2025 13:25:00
            let merchantNowTime = Date.zoneDate(val).format('MM/DD/YYYY HH:mm:ss');
            //判断选中的是不是禁用日期的第一天
            if (Date.localTimeFormat(merchantNowTime, 'YYYY-MM-DD') === Date.localTimeFormat(new Date(val).getTime(), 'YYYY-MM-DD')) {
                //如果是第一天，则限制开始的时间
                this.timePickerOption.selectableRange = `${nowTime}-23:59:59`;
            } else {
                //如果不是第一天，则不限制时间
                this.timePickerOption.selectableRange = `00:00:00-23:59:59`;
            }
        }
    }
};
</script>
<style lang="scss" scoped>
.contentNum {
    width: 100%;
    background-color: #efefef;
    padding-left: 20px;
}

::v-deep .custom-textarea textarea {
    height: 150px;
    max-height: 250px;
}
</style>
<style lang="scss">
.timeClass {
    display: flex;

    .timeFormItem {
        .el-form-item__content {
            margin-left: 20px !important;
        }
    }
}

// 级联选择器样式
::v-deep .el-cascader {
    width: 100%;

    .el-cascader__tags {
        .el-tag {
            background-color: #8b5cf6;
            border-color: #8b5cf6;
            color: white;

            .el-tag__close {
                color: white;

                &:hover {
                    background-color: rgba(255, 255, 255, 0.2);
                }
            }
        }
    }
}
</style>
<style lang="scss"></style>
