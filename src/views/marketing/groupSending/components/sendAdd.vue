<template>
    <div class="sendAdd">
        <div class="sendAdd-header default-card">
            <h2>{{ $t('groupSending') }}</h2>
            <div>
                <el-button type="default" @click="closeDrawer">{{ $t('cancel') }}</el-button>
                <el-button type="primary" :disabled="info.sendNum <= 0" :loading="loading" @click="openSubmits">{{ $t('submit') }}</el-button>
            </div>
        </div>
        <div class="sendAdd-body">
            <div class="sendAdd-body-content default-card">
                <Forms ref="forms" :memberSmsList="memberSmsList" />
            </div>
            <div class="sendAdd-body-message default-card">
                <Message />
            </div>
        </div>
        <SendLimitRemind ref="sendLimitRemind" :sendNum="info.sendNum" @submit="submits" />
    </div>
</template>
<script>
import { get_member_sms_list } from '@/api/modules/message.js';
import Message from './message';
import Forms from './form';
import SendLimitRemind from './sendLimitRemind';
import { mapState } from 'vuex';
export default {
    components: {
        Message,
        Forms,
        SendLimitRemind
    },
    props: {
        drawer: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        ...mapState('message', ['info', 'monthSendNum']),
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        drawer: {
            handler(newVal) {
                if (!newVal) {
                    this.$store.commit('message/SET_MESSAGE_INFO', {
                        content: '', //短信内容
                        sendTime: new Date(), //发送时间
                        sendType: 1, //会员范围
                        sendNum: 0, //本次发送条数
                        startDate: null, //定时日期
                        startTime: null //定时时间
                    });
                }
            }
        }
    },
    data() {
        return {
            loading: false,
            memberSmsList: []
        };
    },
    mounted() {
        this.getMemberNum();
    },
    methods: {
        closeDrawer() {
            this.$emit('update:drawer', false);
        },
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
        openSubmits() {
            if (this.$refs.forms.createForm()) {
                const monthSmsTotal = this.monthSendNum + this.info.sendNum;
                if (monthSmsTotal > 100) {
                    this.$refs.sendLimitRemind.visible = true;
                } else {
                    this.submits();
                }
            }
        },
        async submits() {
            this.loading = true;
            this.$refs.sendLimitRemind.submitLoading = true;
            const content = this.info.content + " Reply 'STOP' to opt-out.";
            const param = {
                content: content,
                contentHtml: this.remarkHtml(content),
                merchantId: this.merchantDetail.merchantId,
                sendTime: this.info.sendTime,
                sendType: this.info.sendType,
                pointFilter: 0
            };
            await this.$store.dispatch('message/addMsg', param);
            this.loading = false;
            this.$refs.sendLimitRemind.submitLoading = false;
            this.$refs.sendLimitRemind.visible = false;
            this.$message.success();
            this.$emit('update:drawer', false);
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
.sendAdd {
    height: 100%;
    background-color: #e9e9eb;
    &-header {
        h2 {
            font-weight: bolder;
        }
        padding: 30px 10%;
        display: flex;
        justify-content: space-between;
    }

    &-body {
        height: 80%;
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
}
</style>
