<template>
    <PSidebar :title="$t('sendMms')" style="background-color: #f2f2f2" :visible.sync="visible" :confirmButtonText="$t('submit')" @confirm="openSubmits">
        <div class="sendAdd-body">
            <div class="sendAdd-body-content default-card">
                <Forms ref="forms" />
            </div>
            <div class="sendAdd-body-message default-card">
                <Message />
            </div>
        </div>
        <SendLimitRemind ref="sendLimitRemind" :tag="info.selectedTags" :sendType="info.sendType" :sendNum="sendNum" @submit="sendLimitRemindSubmit" />
    </PSidebar>
</template>
<script>
import Message from './Message.vue';
import Forms from './Form.vue';
import SendLimitRemind from './SendLimitRemind.vue';
import { mapState } from 'vuex';
import { add_msg } from '@/api/modules/message';
export default {
    components: {
        Message,
        Forms,
        SendLimitRemind
    },
    computed: {
        ...mapState('message', ['info', 'monthSendNum']),
        ...mapState('user', ['merchantDetail']),
        sendNum() {
            return this.info.mobile?.split(',').length || 0;
        }
    },
    data() {
        return {
            visible: false
        };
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
                        mobile: '',
                        images: '',
                        selectedTags: []
                    });
                }
            }
        }
    },
    methods: {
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
            const content = this.info.content + " Reply 'STOP' to opt-out.";
            const params = {
                content: content,
                contentHtml: this.remarkHtml(content),
                merchantId: this.merchantDetail.merchantId,
                sendTime: this.info.sendTime,
                picUrl: [this.info.images],
                phoneNumberList: this.info.mobile ? this.info.mobile.split(',') : []
            };
            add_msg(params)
                .then(() => {
                    this.$refs.sendLimitRemind.visible = false;
                    this.visible = false;
                    //刷新列表数据
                    this.$emit('pageList');
                    this.$message.success();
                })
                .finally(() => {
                    callback && callback();
                });
        },
        remarkHtml(value) {
            return value.replace(/\n|\r\n/g, '<br>').replace(/ /g, ' ') || '';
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
