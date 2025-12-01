<template>
    <div>
        <SubTitle isSelfBack @selfBack="isSelfBackFun">
            <template slot="content">
                <span class="font-medium-4 color999">{{ $t('editCampaign') }}</span>
                <span class="mx-20">-------</span>
                <span class="font-medium-4 font-weight-bold">{{ $t('deliverySettings_2') }}</span>
                <span class="mx-20">-------</span>
                <span class="font-medium-4 color999">{{ $t('send') }}</span>
            </template>
        </SubTitle>
        <div class="default-card py-20">
            <div class="font-medium-4 px-20 font-weight-bold">{{ $t('selectMailRecipient') }}</div>
            <hr />
            <validation-observer ref="sendEmailForm" #default="{ invalid }">
                <div class="px-20">
                    <LineTitle class="mt-24" :title="$t('dayTime')"></LineTitle>
                    <div class="mt-24 d-flex align-items-center">
                        <div class="font-small-4 w-136 d-flex justify-content-end mr-28">{{ $t('sendTime') }}</div>
                        <div class="d-flex">
                            <b-form-radio class="mr-20" v-model="sendTimeType" name="send-time" :value="1">{{ $t('SendImmediately') }}</b-form-radio>
                            <b-form-radio v-model="sendTimeType" name="send-time" :value="2">{{ $t('TimedTransmission') }}</b-form-radio>
                        </div>
                    </div>
                    <div class="mt-24 d-flex align-items-start" v-if="sendTimeType === 2">
                        <div class="font-small-4 w-136 d-flex justify-content-end pt-12 mr-28">
                            <span class="text-danger">*</span>
                            <span>{{ $t('specificTime') }}</span>
                        </div>
                        <div class="d-flex">
                            <validation-provider #default="{ errors }" :name="$t('dayTime')" vid="startDate" rules="required">
                                <el-date-picker
                                    popper-class="hideTime"
                                    class="mr-24 d-block"
                                    :picker-options="pickerOption"
                                    v-model="formData.startDate"
                                    type="date"
                                    :placeholder="$t('position.prepareDate')"
                                    @change="changeDate"
                                ></el-date-picker>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                            <validation-provider #default="{ errors }" :name="$t('dayTime')" vid="startTime" rules="required">
                                <el-time-picker class="d-block" v-model="formData.startTime" :picker-options="timePickerOption" :placeholder="$t('selectTime')"></el-time-picker>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                        </div>
                    </div>

                    <LineTitle class="mt-40" :title="$t('receivePerson')"></LineTitle>
                    <div class="mt-24 d-flex align-items-center">
                        <div class="font-small-4 w-136 d-flex justify-content-end mr-28">{{ $t('sendToWho') }}</div>
                        <b-form-radio v-model="sendWho" v-for="(item, index) in sendWhoOptions" :key="index" class="mr-20" name="send-who" :value="item.value" @change="sendWhoChangeFun">
                            {{ item.label }}
                        </b-form-radio>
                    </div>
                    <div class="d-flex mt-24" v-if="sendWho === 3">
                        <div class="font-small-4 w-136 d-flex justify-content-end align-items-center">{{ $t('membershipScope') }}</div>
                        <p-select v-model="formData.vipRange" class="ml-28">
                            <p-option v-for="(item, key) in vipRangeList" :key="key" :value="item.value" :label="`${item.label}(${item.memberNum || 0}${$t('peopleunit')})`"></p-option>
                        </p-select>
                    </div>
                    <div class="d-flex mt-24" v-if="sendWho === 3">
                        <div class="font-small-4 w-136 d-flex justify-content-end align-items-center mr-28">{{ $t('customerTags') }}</div>
                        <p-cascader :options="tagOptions" :props="props" clearable @change="handleTagSelectionChange"></p-cascader>
                    </div>
                </div>
            </validation-observer>
        </div>
    </div>
</template>

<script>
import { vipRangeFun } from '@/dictionary/sms';
import { tagDataToTree } from '@/mixins/tagDataToTree';
import { get_merchant_tag_list } from '@/api/modules/message';
import { get_member_email_list } from '@/api/modules/email';
import { mapState } from 'vuex';
import { convertToTimeStringInTimezone, intlDateTimeFormat } from '@/utils/time';

export default {
    name: 'EditCampaign',
    mixins: [tagDataToTree],
    data() {
        let vipRangeList = vipRangeFun();
        return {
            sendTimeType: 1,
            formData: {
                startDate: '',
                startTime: '',
                vipRange: vipRangeList[0].value
            },
            timePickerOption: {
                selectableRange: '00:00:00-23:59:59'
            },
            pickerOption: {
                disabledDate: this.disabledDate
            },
            sendWho: 1,
            sendWhoOptions: [
                { label: this.$t('all'), value: 1 },
                //新会员（今日）
                { label: this.$t('newMembersToday'), value: 21 },
                //新会员（7日内）
                { label: this.$t('newMembersSevenday'), value: 22 },
                //指定会员
                { label: this.$t('specificMembers'), value: 3 }
            ],
            //会员范围
            vipRangeList: vipRangeList,
            //顾客标签
            tagOptions: [],
            props: {
                multiple: true,
                checkStrictly: false,
                emitPath: true
            },
            //选中的标签
            selectedTags: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    mounted() {
        this.getMerchantTagList();
        this.getMemberNum();
    },
    methods: {
        sendWhoChangeFun(val) {
            //如果不是指定的会员，则清空选中的标签
            if (val !== 3) {
                this.selectedTags = [];
            }
        },
        validate() {
            return new Promise((resolve, reject) => {
                this.$refs.sendEmailForm.validate().then((success) => {
                    if (!success) {
                        reject();
                        return;
                    }
                    let params = {
                        pointFilter: 0,
                        tag: this.selectedTags
                    };
                    //指定会员
                    if (this.sendWho === 3) {
                        params.sendType = this.formData.vipRange;
                        //对应的积分
                        let sendObj = this.vipRangeList?.find((item) => item.value === params.sendType);
                        params.pointFilter = sendObj?.points || 0;
                        if (!sendObj.memberNum) {
                            this.$message.error(this.$t('noAvailableRecipients'));
                            reject();
                            return;
                        }
                    } else {
                        params.sendType = this.sendWho;
                    }
                    //发送时间
                    if (this.sendTimeType === 1) {
                        //立即发送，scheduleTime不用传
                        params.emailStatus = 1;
                    } else {
                        //预约发送
                        params.emailStatus = 2;
                        let date = Date.localTimeFormat(this.formData.startDate, 'MM/DD/YYYY');
                        let time = Date.localTimeFormat(this.formData.startTime, 'hh:mm:ss A');
                        params.scheduleTime = Date.convertToTimeStringInTimezone({ timeString: `${date} ${time}`, format: 'MM/DD/YYYY hh:mm:ss A' });
                    }
                    resolve(params);
                });
            });
        },
        // 限制日期：只能选择当前门店时间起 72 小时内
        disabledDate(time) {
            const merchantTime = Date.zoneDate().startOf('day').format('MM/DD/YYYY HH:mm:ss');
            //将店铺时区的时间转成当前设备的时间，比如：将门店 11/14/2025 00:00:00 的时间转成设备的 11/14/2025 00:00:00
            let nowTime = new Date(merchantTime).getTime();
            return time.getTime() < nowTime || time.getTime() > nowTime + 72 * 60 * 60 * 1000;
        },
        // 处理标签选择变化
        handleTagSelectionChange(value) {
            // 提取选中的标签名称（第二个值）到数组中
            const selectedTagNames = [];
            value.forEach((item) => {
                if (Array.isArray(item) && item.length >= 2) {
                    selectedTagNames.push(item[1]); // 获取第二个值（标签名称）
                }
            });
            this.selectedTags = selectedTagNames;
        },
        changeDate(val) {
            //判断选择的时间是否在限制的时间范围内（当前门店时间起 72 小时内）
            if (this.formData.startTime) {
                let selectDate = Date.localTimeFormat(val, 'MM/DD/YYYY');
                let selectTime = Date.localTimeFormat(this.formData.startTime, 'HH:mm:ss');
                let selectTimeStamp = Date.convertToTimeStringInTimezone({ timeString: `${selectDate} ${selectTime}`, format: 'MM/DD/YYYY HH:mm:ss' });
                //如果不在72h内，则清空选择时间
                if (selectTimeStamp < Date.zoneDate().valueOf() || selectTimeStamp > Date.zoneDate().valueOf() + 72 * 60 * 60 * 1000) {
                    this.formData.startTime = '';
                }
            }

            let nowTime = Date.zoneDate().format('HH:mm:ss');
            //将门店的时间转成当前设备的时间，比如：将门店 11/14/2025 13:25:00 的时间转成设备的 11/14/2025 13:25:00
            let merchantNowTime = Date.zoneDate(val).format('MM/DD/YYYY HH:mm:ss');
            let lastDate = new Date(merchantNowTime).getTime() + 72 * 60 * 60 * 1000;
            //判断选中的是不是禁用日期的最后一天
            if (Date.localTimeFormat(lastDate, 'YYYY-MM-DD') === Date.localTimeFormat(new Date(val).getTime(), 'YYYY-MM-DD')) {
                //如果是最后一天，则限制结束的时间
                this.timePickerOption.selectableRange = `00:00:00-${nowTime}`;
            } else {
                //如果不是最后一天，则限制开始的时间
                this.timePickerOption.selectableRange = `${nowTime}-23:59:59`;
            }
        },
        async getMerchantTagList() {
            const res = await get_merchant_tag_list({
                merchantId: this.merchantDetail.merchantId
            });
            // 将API返回的数据转换为级联选择器需要的树形结构
            this.tagOptions = this.transformTagDataToTree(res);
        },
        //获取会员范围人数
        async getMemberNum() {
            const res = await get_member_email_list({
                merchantId: this.merchantDetail.merchantId
            });
            this.vipRangeList = this.vipRangeList.map((item) => {
                let num = res?.find((obj) => obj.type === item.value)?.num;
                if (num) {
                    item.memberNum = num;
                }
                return item;
            });
        },
        isSelfBackFun() {
            this.$emit('goBack');
        }
    }
};
</script>

<style scoped lang="scss"></style>
