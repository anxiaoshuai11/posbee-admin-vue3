<template>
    <div>
        <!--排队取号成功后，自动发送该信息-->
        <SmsTemplate
            id="takeNum"
            smsId="takeNum"
            class="smsPosition"
            :showSwitch="false"
            :defaultSwitch="takeNumSwitch"
            :defaultHTML="SMSsetting.inviteEnSms"
            :title="$t('template.takeNum')"
            :defaultVariable="['merchant_name', 'customer_name', 'wait_num', 'invite_url']"
            @saveBtn="(val) => saveBtn(val, 'takeNum')"
            @switchChange="(val) => switchChange(val, 'takeNum')"
        ></SmsTemplate>
        <!--当前等待剩余N桌时发送短信提示-->
        <SmsTemplate
            id="smsNotificationRemainingTables"
            smsId="smsNotificationRemainingTables"
            class="smsPosition"
            :showSwitch="false"
            :defaultHTML="SMSsetting.residueTableSms"
            :title="$t('template.smsNotificationRemainingTables')"
            :defaultVariable="['merchant_name', 'customer_name', 'wait_table_num']"
            @saveBtn="(val) => saveBtn(val, 'smsNotificationRemainingTables')"
            @switchChange="(val) => switchChange(val, 'smsNotificationRemainingTables')"
        ></SmsTemplate>
        <!--等位20分钟后还未入座发送短信提示-->
        <SmsTemplate
            id="smsReminderNotSeated"
            smsId="smsReminderNotSeated"
            class="smsPosition"
            :showSwitch="false"
            :defaultHTML="SMSsetting.notSeatSms"
            :title="$t('template.smsReminderNotSeated')"
            :defaultVariable="['merchant_name', 'customer_name', 'wait_table_num']"
            @saveBtn="(val) => saveBtn(val, 'smsReminderNotSeated')"
            @switchChange="(val) => switchChange(val, 'smsReminderNotSeated')"
        ></SmsTemplate>
        <!--到号时提醒顾客就餐-->
        <SmsTemplate
            id="tableReadyReminder"
            smsId="tableReadyReminder"
            class="smsPosition"
            :defaultSwitch="tableReadySwitch"
            :defaultHTML="SMSsetting.toNumberSms"
            :title="$t('template.tableReadyReminder')"
            :defaultVariable="['merchant_name', 'customer_name']"
            @saveBtn="(val) => saveBtn(val, 'tableReadyReminder')"
            @switchChange="(val) => switchChange(val, 'tableReadyReminder')"
        ></SmsTemplate>
        <!--等位过号短信提示-->
        <SmsTemplate
            id="waitPass"
            smsId="waitPass"
            class="mt-12 smsPosition"
            :defaultSwitch="waitPassSwitch"
            :defaultHTML="SMSsetting.noShowEnSms"
            :title="$t('template.waitlistEwxpiredMessage')"
            :defaultVariable="['merchant_name', 'customer_name']"
            @saveBtn="(val) => saveBtn(val, 'waitPass')"
            @switchChange="(val) => switchChange(val, 'waitPass')"
        ></SmsTemplate>
        <!--顾客取消等位短信提示-->
        <SmsTemplate
            id="customerCancel"
            smsId="customerCancel"
            class="mt-12 smsPosition"
            :showSwitch="false"
            :defaultSwitch="customerCancelSwitch"
            :defaultHTML="SMSsetting.leftEnSms"
            :title="$t('template.customerCancelsWaitlistMessage')"
            :defaultVariable="['merchant_name', 'customer_name']"
            @saveBtn="(val) => saveBtn(val, 'customerCancel')"
            @switchChange="(val) => switchChange(val, 'customerCancel')"
        ></SmsTemplate>

        <!--商家删除等位订单，自动发送该信息-->
        <!-- <SmsTemplate id="merchantDelete" smsId="merchantDelete" class="mt-12 smsPosition" :defaultSwitch="merchantDeleteSwitch" :defaultHTML="SMSsetting.adminCancelEnSms" :title="$t('template.merchantDelete')" :defaultVariable="['merchant_name', 'customer_name', 'wait_num']" @saveBtn="(val) => saveBtn(val, 'merchantDelete')" @switchChange="(val) => switchChange(val, 'merchantDelete')">
        </SmsTemplate> -->

        <!--已签到，自动发送该信息 'feedback_url' -->
        <!-- <SmsTemplate id="signIn" smsId="signIn" class="mt-12 smsPosition" :defaultSwitch="signInSwitch" :defaultHTML="SMSsetting.checkinEnSms" :title="$t('template.signIn')" :defaultVariable="['merchant_name', 'customer_name', 'wait_num']" @saveBtn="(val) => saveBtn(val, 'signIn')" @switchChange="(val) => switchChange(val, 'signIn')">
        </SmsTemplate> -->

        <!--已入座，自动发送该信息-->
        <!-- <SmsTemplate id="seat" smsId="seat" class="mt-12 smsPosition" :defaultSwitch="seatSwitch" :defaultHTML="SMSsetting.seatEnSms" :title="$t('template.seat')" :defaultVariable="['merchant_name', 'customer_name', 'wait_num']" @saveBtn="(val) => saveBtn(val, 'seat')" @switchChange="(val) => switchChange(val, 'seat')">
        </SmsTemplate> -->
        <!--入座后，发送邀请评分信息 => 隐藏-->
        <!--    <SmsTemplate
      id="seatTime"
      smsId="seatTime"
      class="mt-12 smsPosition pt-40"
      :defaultHTML="SMSsetting.shortEnSms"
      previewRemark="Plz txt a number from 0~5"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num']"
      :showSaveBtn="false"
      @change="seatTimeTemplateChange"
      >
      <!~~@saveBtn="(val) => saveBtn(val, 'seatTime')"~~>
      <div slot="top">
        <b-row class="mb-1">
          <b-col lg="5" md="12" class="d-flex align-items-center">
            <div class="font-small-4 font-weight-bolder color333">{{$t('template.seatTime')}}</div>
            <b-form-checkbox
              v-model="seatTimeSwitch"
              name="check-button"
              v-permiss="$route.name"
              switch
              inline
              @change="(val) => switchChange(val,'seatTime')"
            >
            </b-form-checkbox>
          </b-col>
          <b-col lg="7" md="12" class="d-flex align-items-center mt-xs-12">
            <!~~入座后等待多久发送~~>
            <span class="mr-8">{{$t('seatTemplateSendTime')}}</span>
            <AppendInput v-model="feedbackTime" :appendVal="$t('minutes')" :placeholder="$t('minutes')"></AppendInput>
          </b-col>
        </b-row>
      </div>
    </SmsTemplate>-->
        <!--有回复时，自动发送该信息 => 隐藏-->
        <!-- <SmsTemplate
      id="reply"
      smsId="reply"
      class="smsPosition"
      :showSwitch="false"
      :defaultHTML="SMSsetting.feedbackSecondEnSms"
      :title="$t('template.reply')"
      :defaultVariable="['feedback_url']"
      @saveBtn="(val) => saveBtn(val, 'replyAndSeatTime')"
      >
    </SmsTemplate> -->
        <RightNavDrawer :positionId="positionId" :positionArr="positionArr"></RightNavDrawer>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import { pagePosition } from '@/mixins/pagePosition';
import {
    all_wait_sms,
    wait_sms_invite,
    wait_sms_invite_content,
    wait_sms_noshow,
    wait_sms_content_update,
    wait_sms_noshow_content,
    wait_sms_leave_enable,
    wait_sms_leave_content,
    wait_sms_admin_cancel_enable,
    wait_sms_admin_cancel_content,
    wait_sms_checkin_enable,
    wait_sms_checkin_content,
    wait_sms_seat_enable,
    wait_sms_seat_content,
    wait_sms_feedback,
    wait_sms_feedback_enable,
    wait_sms_feedback_content,
    wait_sms_feedback_second_content
} from '@/api/modules/wait';

export default {
    mixins: [pagePosition],
    data() {
        return {
            smsSwitch: true,
            takeNumSwitch: false,
            tableReadySwitch: false,
            waitPassSwitch: false,
            customerCancelSwitch: false,
            merchantDeleteSwitch: false,
            signInSwitch: false,
            seatSwitch: false,
            seatTimeSwitch: false,
            //入座后，发送邀请评分信息（双向短信）
            seatTimeTemplate: {},
            //入座后等待多久发送
            feedbackTime: '',
            //服务的获取的页面配置
            SMSsetting: {},
            positionId: '',
            positionArr: [
                //排队取号消息
                { id: 'takeNum', label: this.$t('position.takeNum'), active: false },
                //剩余N桌发送消息
                { id: 'smsNotificationRemainingTables', label: this.$t('position.smsNotificationRemainingTables'), active: false },
                //等位20分钟后还未入座发送短信提示
                { id: 'smsReminderNotSeated', label: this.$t('position.smsReminderNotSeated'), active: false },
                //到号时提醒顾客就餐
                { id: 'tableReadyReminder', label: this.$t('position.tableReadyReminder'), active: false },
                //等位过号消息
                { id: 'waitPass', label: this.$t('position.waitPass'), active: false },
                //客户取消等位
                { id: 'customerCancel', label: this.$t('position.customerCancel'), active: false }
                // //商家删除等位
                // { id: 'merchantDelete', label: this.$t('position.merchantDelete'), active: false },
                // //已签到消息
                // { id: 'signIn', label: this.$t('signIn'), active: false },
                // //已入座消息
                // { id: 'seat', label: this.$t('seat'), active: false },
                //入座后消息 -- 隐藏
                // {id: 'seatTime', label: this.$t('position.seatTime'),active: false},
                //有回复时消息 -- 隐藏
                // {id: 'reply', label: this.$t('position.reply'), active: false},
            ],
            posClass: 'smsPosition',
            rootMargin: '-55% 0% -45% 0%'
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    created() {
        this.getWaitSMSinvite();
    },
    methods: {
        saveBtn(val, type) {
            if (!val.submitText.trim()) {
                return;
            }
            let params = {
                merchantId: this.userInfo.merchantId,
                text: val.submitText || ''
                // htmlText: val.editorHTML
            };
            if (type === 'takeNum') {
                //排队取号成功后，自动发送该信息
                wait_sms_invite_content(params).then(() => {
                    this.$message.success();
                });
            } else if (type === 'smsNotificationRemainingTables') {
                //当前等待剩余N桌时发送短信提示
                const data = {
                    id: this.SMSsetting.id,
                    merchantId: this.userInfo.merchantId,
                    residueTableSms: val.submitText || ''
                };
                //剩余N桌，自动发送该信息
                wait_sms_content_update(data).then(() => {
                    this.$message.success();
                });
            } else if (type === 'smsReminderNotSeated') {
                //等位20分钟后还未入座发送短信提示
                const data = {
                    id: this.SMSsetting.id,
                    merchantId: this.userInfo.merchantId,
                    notSeatSms: val.submitText || ''
                };
                //等位20分钟，自动发送该信息
                wait_sms_content_update(data).then(() => {
                    this.$message.success();
                });
            } else if (type === 'tableReadyReminder') {
                //到号时提醒顾客就餐
                const data = {
                    id: this.SMSsetting.id,
                    merchantId: this.userInfo.merchantId,
                    toNumberSms: val.submitText || ''
                };
                //到号时，自动发送该信息
                wait_sms_content_update(data).then(() => {
                    this.$message.success();
                });
            } else if (type === 'waitPass') {
                //等位过号，自动发送该信息
                wait_sms_noshow_content(params).then(() => {
                    this.$message.success();
                });
            } else if (type === 'customerCancel') {
                wait_sms_leave_content(params).then(() => {
                    this.$message.success();
                });
            } else if (type === 'merchantDelete') {
                wait_sms_admin_cancel_content(params).then(() => {
                    this.$message.success();
                });
            } else if (type === 'signIn') {
                wait_sms_checkin_content(params).then(() => {
                    this.$message.success();
                });
            } else if (type === 'seat') {
                wait_sms_seat_content(params).then(() => {
                    this.$message.success();
                });
            } else if (type === 'seatTime') {
                // params = {
                //   ...params,
                //   feedbackTime: this.feedbackTime
                // }
                // wait_sms_feedback_content(params).then(() => {
                //   this.$message.success()
                // })
            } else if (type === 'reply') {
                // wait_sms_feedback_second_content(params).then(() => {
                //   this.$message.success()
                // })
            } else if (type === 'replyAndSeatTime') {
                const p1 = new Promise((resolve, reject) => {
                    let params = {
                        merchantId: this.userInfo.merchantId,
                        text: this.seatTimeTemplate.submitText || '',
                        feedbackTime: this.feedbackTime
                    };
                    wait_sms_feedback_content(params)
                        .then(() => {
                            resolve();
                        })
                        .catch(() => {
                            reject();
                        });
                });
                const p2 = new Promise((resolve, reject) => {
                    wait_sms_feedback_second_content(params)
                        .then(() => {
                            resolve();
                        })
                        .catch(() => {
                            reject();
                        });
                });
                Promise.all([p1, p2]).then(() => {
                    this.$message.success();
                });
            }
        },
        //开关
        switchChange(val, type) {
            if (this.$permissionIntercept(this.$route.name)) return;
            const { merchantId } = this.userInfo;
            if (type === 'takeNum') {
                wait_sms_invite(merchantId)
                    .then(() => {
                        this.$message.success();
                    })
                    .catch((err) => {
                        this.takeNumSwitch = !val.switch;
                    });
            } else if (type === 'tableReadyReminder') {
                //到号时提醒顾客就餐
                const params = {
                    id: this.SMSsetting.id,
                    merchantId: this.userInfo.merchantId,
                    toNumberEnable: val.switch ? 1 : 0
                };
                wait_sms_content_update(params)
                    .then(() => {
                        this.$message.success();
                    })
                    .catch((err) => {
                        this.tableReadySwitch = !val.switch;
                    });
            } else if (type === 'waitPass') {
                wait_sms_noshow(merchantId)
                    .then(() => {
                        this.$message.success();
                    })
                    .catch((err) => {
                        this.waitPassSwitch = !val.switch;
                    });
            } else if (type === 'customerCancel') {
                wait_sms_leave_enable(merchantId)
                    .then(() => {
                        this.$message.success();
                    })
                    .catch((err) => {
                        this.customerCancelSwitch = !val.switch;
                    });
            } else if (type === 'merchantDelete') {
                wait_sms_admin_cancel_enable(merchantId)
                    .then(() => {
                        this.$message.success();
                    })
                    .catch((err) => {
                        this.merchantDeleteSwitch = !val.switch;
                    });
            } else if (type === 'signIn') {
                wait_sms_checkin_enable(merchantId)
                    .then(() => {
                        this.$message.success();
                    })
                    .catch((err) => {
                        this.signInSwitch = !val.switch;
                    });
            } else if (type === 'seat') {
                wait_sms_seat_enable(merchantId)
                    .then(() => {
                        this.$message.success();
                    })
                    .catch((err) => {
                        this.seatSwitch = !val.switch;
                    });
            } else if (type === 'seatTime') {
                wait_sms_feedback_enable(merchantId)
                    .then(() => {
                        this.$message.success();
                    })
                    .catch(() => {
                        this.seatTimeSwitch = !val.switch;
                    });
            }
        },
        seatTimeTemplateChange(val) {
            this.seatTimeTemplate = val;
        },
        //059123163339  3米3
        getWaitSMSinvite() {
            all_wait_sms({
                merchantId: this.userInfo.merchantId
            })
                .then((res) => {
                    this.SMSsetting = res;
                    // this.SMSsetting = res.waitlistInviteSmsHtmlVO || {}
                    this.takeNumSwitch = res.inviteEnable === 1;
                    this.tableReadySwitch = res.toNumberEnable === 1;
                    this.waitPassSwitch = res.noShowEnable === 1;
                    this.customerCancelSwitch = res.leftEnable === 1;
                    this.merchantDeleteSwitch = res.adminCancelEnable === 1;
                    this.signInSwitch = res.checkInEnable === 1;
                    this.seatSwitch = res.seatEnable === 1;
                    this.seatTimeSwitch = res.feedbackEnable === 1;
                    this.feedbackTime = String(res.feedbackTime);
                })
                .catch((err) => {});
        }
    }
};
</script>

<style lang="scss" scoped></style>
