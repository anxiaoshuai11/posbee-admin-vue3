<template>
    <PSidebar :title="$t('groupSending')" style="background-color: #f2f2f2" :visible.sync="visible" :submitBtnDisable="info.sendNum <= 0" :confirmButtonText="$t('submit')" @confirm="openSubmits">
        <div class="sendAdd-body">
            <div class="sendAdd-body-content default-card">
                <Forms ref="forms" :memberSmsList="memberSmsList" />
            </div>
            <div class="sendAdd-body-message default-card">
                <Message />
            </div>
        </div>
        <SendLimitRemind ref="sendLimitRemind" :tag="info.selectedTags" :sendType="info.sendType" :sendNum="info.sendNum" @submit="sendLimitRemindSubmit" />
    </PSidebar>
</template>
<script>
import { add_msg, get_member_sms_list } from '@/api/modules/message.js';
import Message from './Message.vue';
import Forms from './Form.vue';
import SendLimitRemind from './SendLimitRemind.vue';
import { mapState } from 'vuex';
import { vipRangeFun } from '@/dictionary/sms';
export default {
    components: {
        Message,
        Forms,
        SendLimitRemind
    },
    data() {
        return {
            memberSmsList: [],
            visible: false
        };
    },
    computed: {
        ...mapState('message', ['info', 'monthSendNum']),
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        visible: {
            handler(newVal) {
                if (!newVal) {
                    this.$store.commit('message/SET_MESSAGE_INFO', {
                        content: '', //短信内容
                        sendTime: new Date(), //发送时间
                        sendType: 1, //会员范围
                        sendNum: 0, //本次发送条数
                        startDate: null, //定时日期
                        startTime: null, //定时时间
                        selectedTags: []
                    });
                } else {
                    this.getMemberNum();
                }
            }
        }
    },
    methods: {
        //获取会员范围人数
        async getMemberNum() {
            const res = await get_member_sms_list({
                merchantId: this.merchantDetail.merchantId
            });
            this.memberSmsList = res;
            const memberNum = this.memberSmsList.find((item) => item.type == 1)?.num || 0;
            this.$store.commit('message/SET_MESSAGE_INFO', {
                sendNum: memberNum //本次发送条数
            });
        },
        sendLimitRemindSubmit({ showSubmitLoading }) {
            showSubmitLoading && showSubmitLoading(true);
            this.submits(() => {
                showSubmitLoading && showSubmitLoading(false);
            });
        },
        openSubmits({ showSubmitLoading }) {
            this.$refs.forms.createForm((success) => {
                if (!success) {
                    return;
                }
                const monthSmsTotal = this.monthSendNum + this.info.sendNum;
                if (monthSmsTotal > 500) {
                    this.$refs.sendLimitRemind.visible = true;
                } else {
                    showSubmitLoading && showSubmitLoading(true);
                    this.submits(() => {
                        showSubmitLoading && showSubmitLoading(false);
                    });
                }
            });
        },
        async submits(callback) {
            this.$refs.sendLimitRemind.submitLoading = true;
            const content = this.info.content + " Reply 'STOP' to opt-out.";
            //查找对应的积分
            let pointFilter = vipRangeFun().find((item) => Number(item.value) === Number(this.info.sendType));
            let params = {
                content: content,
                contentHtml: this.remarkHtml(content),
                merchantId: this.merchantDetail.merchantId,
                sendTime: this.info.sendTime,
                sendType: this.info.sendType,
                // picUrl: [this.info.images],
                tag: this.info.selectedTags,
                pointFilter: pointFilter?.points || 0
            };
            add_msg(params)
                .then(() => {
                    //刷新列表
                    this.$emit('pageList');
                    this.visible = false;
                    this.$refs.sendLimitRemind.submitLoading = false;
                    this.$refs.sendLimitRemind.visible = false;
                    this.$message.success();
                })
                .finally(() => {
                    callback && callback();
                });
        },
        remarkHtml(value) {
            if (value) {
                return value.replace(/\n|\r\n/g, '<br>').replace(/ /g, ' ');
            }
            return;
        }
    }
};
</script>
<style lang="scss" scoped>
.sendAdd-body {
    min-height: 80vh;
    height: fit-content;
    width: 100%;
    padding: 30px 10%;
    display: flex;
    &-content {
        flex: 1;
        height: 100%;
        padding: 30px 30px 0 0;
        border-radius: 10px;
    }

    &-message {
        width: 300px;
        min-width: 300px;
        height: 100%;
        margin-left: 20px;
        border-radius: 10px;
    }
}
</style>
