<template>
    <el-form ref="form" :model="form" label-width="140px" :rules="rules">
        <el-form-item :label="$t('SMSContent')" prop="content">
            <el-input type="textarea" id="elInputs" v-model="form.content" class="custom-textarea"></el-input>
            <div class="contentNum">{{ count }}/160 : {{ num }}{{ $t('messageNum') }}</div>
        </el-form-item>

        <el-form-item>
            <el-button type="primary" @click="addUrl">{{ $t('onlineOrderURL') }}</el-button>
        </el-form-item>

        <el-form-item :label="$t('sendTime')">
            <el-select v-model="sendState" @change="changeSendState">
                <el-option v-for="(item, key) in sendList" :key="key" :value="item.id" :label="item.label"></el-option>
            </el-select>
        </el-form-item>
        <div class="timeClass" v-if="sendState == 2">
            <el-form-item :label="$t('specificTime')" prop="startDate">
                <el-date-picker
                    popper-class="hideTime"
                    :picker-options="pickerOption"
                    v-model="form.startDate"
                    type="date"
                    :placeholder="$t('position.prepareDate')"
                    @change="changeDate"
                ></el-date-picker>
            </el-form-item>
            <el-form-item class="timeFormItem" prop="startTime">
                <el-time-picker v-model="form.startTime" :picker-options="timePickerOption" :placeholder="$t('selectTime')"></el-time-picker>
            </el-form-item>
        </div>
        <el-form-item :label="$t('membershipScope')">
            <el-select v-model="form.sendType" @change="handlerChange">
                <el-option v-for="(item, key) in sendTypeList" :key="key" :value="item.value" :label="`${item.label}(${item.memberNum}${$t('peopleunit')})`"></el-option>
            </el-select>
        </el-form-item>
    </el-form>
</template>
<script>
import { mapState } from 'vuex';
import { get_short_url } from '@/api/modules/message.js';
import { domainNameList } from '@/dictionary/domain';
import { timeStamp } from '@/utils/time';
export default {
    props: {
        memberSmsList: {
            type: Array,
            default: () => []
        }
    },
    computed: {
        ...mapState('message', ['info']),
        ...mapState('user', ['merchantDetail']),
        form: {
            get() {
                return this.info;
            },
            set(val) {
                this.$store.commit('message/SET_MESSAGE_INFO', val);
            }
        },
        count() {
            return this.form.content && this.form.content.length ? this.form.content.length + 25 : 0;
        },
        num() {
            return this.form.content && this.form.content.length ? Math.floor((this.form.content.length + 24) / 160) + 1 : 0;
        }
    },
    watch: {
        memberSmsList: {
            handler(newVal) {
                this.sendTypeList.forEach((item1) => {
                    const match = newVal.find((item2) => item2.type === item1.value);
                    if (match) {
                        item1.memberNum = match.num;
                    }
                });
            }
        }
    },
    data() {
        var validatorTime = (rule, value, callback) => {
            let startTime = timeStamp(Date.localTimeFormat(this.form.startDate, 'YYYY-MM-DD') + ' ' + Date.localTimeFormat(this.form.startTime, 'HH:mm:ss'));
            if (!value) {
                callback(new Error(this.$t('selectTime')));
            } else if (this.form.startDate && startTime < Date.zoneDate().valueOf()) {
                callback(new Error(this.$t('sendTimeError')));
            } else {
                callback();
            }
        };
        return {
            sendList: [
                { id: 1, label: this.$t('SendImmediately'), name: this.$t('SendImmediately') },
                { id: 2, label: this.$t('TimedTransmission'), name: this.$t('TimedTransmission') }
            ],
            url: '',
            sendState: 1,
            sendTypeList: [
                { value: 1, label: this.$t('all'), name: this.$t('all'), memberNum: 0 },
                { value: 2, label: this.$t('havePoint'), name: this.$t('havePoint'), memberNum: 0 },
                { value: 3, label: this.$t('noPoint'), name: this.$t('noPoint'), memberNum: 0 },
                { value: 4, label: this.$t('lessThan7'), name: this.$t('lessThan7'), memberNum: 0 },
                { value: 5, label: this.$t('lessThan30'), name: this.$t('lessThan30'), memberNum: 0 },
                { value: 6, label: this.$t('moreThan30'), name: this.$t('moreThan30'), memberNum: 0 },
                { value: 7, label: this.$t('moreThan60'), name: this.$t('moreThan60'), memberNum: 0 },
                { value: 8, label: this.$t('moreThan90'), name: this.$t('moreThan90'), memberNum: 0 }
            ],
            rules: {
                content: [{ required: true, message: this.$t('contentWarn'), trigger: 'change' }],
                startDate: [
                    // { required: true, message: this.$t('sendTimeWarn'),trigger: 'blur' },
                    { required: true, message: this.$t('position.prepareDate'), trigger: 'change' }
                ],
                startTime: [{ validator: validatorTime, trigger: 'change' }]
            },
            pickerOption: {
                disabledDate: function (val) {
                    return val.getTime() < Date.zoneDate().valueOf() - 8.64e7;
                }
            },
            timePickerOption: {
                selectableRange: '00:00:00-23:59:59'
            }
        };
    },
    mounted() {
        this.getUrl();
    },
    methods: {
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
            const input = document.getElementById('elInputs');
            const start = input.selectionStart;
            const end = input.selectionEnd;
            input.value = input.value.slice(0, start) + this.url + input.value.slice(end);
            this.form.content = input.value;
        },

        changeSendState() {
            if (this.sendState != 1) {
                this.form.sendTime = null;
                this.form.startDate = null;
                this.form.startTime = null;
            }
        },
        createForm() {
            let result = false;
            this.$refs.form.validate((valid) => {
                const time = timeStamp(Date.localTimeFormat(this.form.startDate, 'YYYY-MM-DD') + ' ' + Date.localTimeFormat(this.form.startTime, 'HH:mm:ss'));
                this.form.sendTime = this.sendState == 1 ? new Date().getTime() : Date.localTimestampToTimezone({ timestamp: time });
                this.form.sendNum = this.sendTypeList.find((item) => item.value == this.form.sendType).memberNum;
                if (valid) {
                    result = true;
                } else {
                    console.log('error submit!!');
                    return false;
                }
            });

            return result;
        },
        //日期改变时判断时间范围
        changeDate() {
            const nowTime = Date.localTimeFormat(Date.zoneDate().valueOf(), 'HH:mm:ss');
            this.timePickerOption.selectableRange =
                Date.localTimeFormat(this.form.startDate, 'YYYY-MM-DD') === Date.localTimeFormat(Date.zoneDate().valueOf(), 'YYYY-MM-DD') ? `${nowTime}-23:59:59` : '00:00:00-23:59:59';
        },
        handlerChange(val) {
            const memberNum = this.memberSmsList.find((item) => item.type == val)?.num || 0;
            this.$store.commit('message/SET_MESSAGE_INFO', {
                sendNum: memberNum //本次发送条数
            });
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
</style>
