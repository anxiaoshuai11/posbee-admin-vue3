<template>
    <div class="default-card p-40 p-xs-28 mt-12">
        <!--发送短信选项设置-->
        <LineTitle class="mr-20" :title="$t('position.MsgBtnSet')"></LineTitle>
        <!--该功能应用于门店iPad端的等位模块的发送信息功能-->
        <div class="mt-8 color999">{{ $t('msgBtnRemark') }}</div>
        <div class="msgContent p-20 mt-20">
            <!--消息发送方式选项-->
            <div class="d-sm-flex align-items-center">
                <div class="msgContent-modeTitle d-flex align-items-center justify-content-sm-end">
                    <span class="color333">{{ $t('msgSendModeOption') }}</span>
                </div>
                <div class="d-flex align-items-center flex-wrap">
                    <div
                        class="msgContent-btn ml-16 ml-xs-0 mr-xs-16 mt-xs-12 d-flex justify-content-center align-items-center"
                        :class="item.active ? 'msgActive' : ''"
                        v-for="(item, index) in msgmode"
                        :key="index"
                        @click="modeBtnChange(item.mode)"
                    >
                        {{ item.text }}
                    </div>
                </div>
            </div>
            <!--餐桌准备时长选项-->
            <div class="d-sm-flex align-items-center mt-20">
                <div class="msgContent-modeTitle d-flex align-items-center justify-content-sm-end">
                    <span class="color333 text-right w-120">{{ $t('tableTimeOption') }}</span>
                    <div id="popover-time-tip" class="popover-icon ml-8"></div>
                </div>
                <div class="d-flex flex-wrap">
                    <div
                        class="msgContent-btn ml-16 ml-xs-0 mr-xs-16 mt-xs-12 d-flex justify-content-center align-items-center"
                        :class="item.active ? 'msgActive' : ''"
                        v-for="(item, index) in timemode"
                        :key="index"
                        @click="timeBtnChange(item.text)"
                    >
                        {{ item.text }}{{ item.unit }}
                    </div>
                </div>
            </div>
            <!--其他选项-->
            <div class="d-sm-flex align-items-center mt-20">
                <div class="msgContent-modeTitle d-flex align-items-center justify-content-sm-end">
                    <span class="color333">{{ $t('otherOption') }}</span>
                </div>
                <div class="d-flex">
                    <div
                        class="msgContent-btn ml-16 ml-xs-0 mr-xs-16 mt-xs-12 d-flex justify-content-center align-items-center"
                        :class="item.active ? 'msgActive' : ''"
                        v-for="(item, index) in othermode"
                        :key="index"
                        @click="otherBtnChange(item.text)"
                    >
                        {{ item.text }}{{ item.unit }}
                    </div>
                </div>
            </div>
        </div>
        <div class="mt-2">
            <!--保存-->
            <b-button class="w-94" variant="primary" @click="SMSsave">{{ $t('save') }}</b-button>
        </div>
        <!-- popover -->
        <b-popover target="popover-time-tip" triggers="hover" placement="top">
            <!--提醒客户餐桌还需要多长时间准备-->
            <span>*{{ $t('template.remindCustomersTimeRemark') }}</span>
        </b-popover>
    </div>
</template>

<script>
import { set_notice_button, wait_option_remind } from '@/api/modules/wait';
import { mapState } from 'vuex';

export default {
    props: {
        msgBtnSet: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            //消息发送方式选项
            msgmode: [
                //高级版准备就绪
                {
                    type: '高级版准备就绪',
                    mode: 'twoWay',
                    text: this.$t('twowaySMS'),
                    active: false
                },
                //餐桌准备就绪
                {
                    type: '餐桌准备就绪',
                    mode: 'oneWay',
                    text: this.$t('SMS'),
                    active: false
                },
                //实时聊天
                {
                    type: '实时聊天',
                    mode: 'chat',
                    text: this.$t('realTimeChat'),
                    active: false
                }
            ],
            timemode: [
                { mode: '5', text: 5, unit: this.$t('minutes'), active: false },
                { mode: '10', text: 10, unit: this.$t('minutes'), active: false },
                { mode: '20', text: 20, unit: this.$t('minutes'), active: false },
                { mode: '30', text: 30, unit: this.$t('minutes'), active: false }
            ],
            othermode: [
                //重发邀请
                {
                    mode: 'ReInvite',
                    text: this.$t('resendInvitation'),
                    unit: '',
                    active: false
                },
                //需要更多时间
                {
                    mode: 'moreTime',
                    text: this.$t('needMoreTime'),
                    unit: '',
                    active: false
                }
            ]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        msgBtnSet(newVal) {
            if (newVal?.noticeOption) {
                let notice = [];
                JSON.parse(newVal.noticeOption).map((item) => {
                    item.list.map((obj) => {
                        notice.push(obj);
                    });
                });
                this.msgmode = this.msgmode.map((item) => {
                    if (notice.some((obj) => obj.mode === item.mode)) {
                        item.active = true;
                    }
                    return item;
                });
            }
            if (newVal?.remindTimeOption) {
                let remind = JSON.parse(newVal.remindTimeOption);
                this.timemode = this.timemode.map((item) => {
                    if (remind.some((obj) => obj.mode === item.mode)) {
                        item.active = true;
                    }
                    return item;
                });
                this.othermode = this.othermode.map((item) => {
                    if (remind.some((obj) => obj.mode === item.mode)) {
                        item.active = true;
                    }
                    return item;
                });
            }
        }
    },
    methods: {
        modeBtnChange(mode) {
            this.msgmode = this.msgmode.map((item) => {
                if (item.mode === mode) {
                    item.active = !item.active;
                }
                return item;
            });
        },
        timeBtnChange(text) {
            this.timemode = this.timemode.map((item) => {
                if (text === item.text) {
                    item.active = !item.active;
                }
                return item;
            });
        },
        otherBtnChange(text) {
            this.othermode = this.othermode.map((item) => {
                if (text === item.text) {
                    item.active = !item.active;
                }
                return item;
            });
        },
        SMSsave() {
            //消息发送方式选项
            if (this.$permissionIntercept(this.$route.name)) return;
            const notice = new Promise((resolve, reject) => {
                let msgActive = this.msgmode.filter((item) => item.active);
                let msg = msgActive.map((item) => {
                    return {
                        type: item.type,
                        list: [{ mode: item.mode, text: item.text }]
                    };
                });
                set_notice_button({
                    merchantId: this.merchantDetail.merchantId,
                    buttonSetting: JSON.stringify(msg)
                })
                    .then(() => resolve())
                    .catch(() => reject());
            });

            //餐桌准备时长选项
            const remind = new Promise((resolve, reject) => {
                let timeActive = this.timemode.filter((item) => item.active);
                let otherActive = this.othermode.filter((item) => item.active);
                let arr = JSON.parse(JSON.stringify([...timeActive, ...otherActive]));
                arr = arr.map((item) => {
                    delete item.active;
                    return item;
                });
                wait_option_remind({
                    merchantId: this.merchantDetail.merchantId,
                    buttonSetting: JSON.stringify(arr)
                })
                    .then(() => resolve())
                    .catch(() => reject());
            });
            Promise.all([notice, remind]).then(() => {
                this.$message.success();
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.msgContent {
    display: inline-block;
    background-color: #f5f5fa;
    border-radius: 0.28rem;

    &-btn {
        min-width: 6.71rem;
        height: 2rem;
        border-radius: 0.28rem;
        color: #999999;
        border: 1px solid #e6e6e6;
        background-color: #ffffff;
        cursor: pointer;
        font-size: 0.85rem;
        padding: 0 1rem;
    }

    &-modeTitle {
        width: 11.35rem;
    }
}

.msgActive {
    background-color: #31c989;
    color: #ffffff;
    border: none;
}
</style>
