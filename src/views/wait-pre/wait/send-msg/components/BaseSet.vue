<template>
    <div class="default-card p-40 p-xs-28">
        <!--基础设置-->
        <LineTitle class="mr-20" :title="$t('baseSetting')"></LineTitle>
        <div class="d-flex align-items-center mb-20 mt-20 flex-wrap">
            <!--当前面等待的剩余桌数为-->
            <div class="color333">{{ $t('prepareTheTable') }}</div>
            <!--桌-->
            <b-input-group style="width: 113px" :append="$t('table')" class="input-group-merge ml-16 mr-16">
                <b-form-input type="number" v-model="waitTableFrom.num" />
            </b-input-group>
            <div class="d-flex align-items-center mt-xs-12">
                <!--开始发送餐桌准备就绪提醒短信-->
                <div class="mr-20 color333">，{{ $t('startSeatText') }}</div>
                <b-form-checkbox v-model="waitTableFrom.enable" name="check-button" switch inline></b-form-checkbox>
            </div>
            <!--保存-->
            <b-button class="w-94 mt-xs-12" variant="primary" @click="tableNumSave">{{ $t('save') }}</b-button>
        </div>
        <!--自动过号（没有回复）-->
        <div class="d-sm-flex align-items-center mb-20 mt-40 flex-wrap">
            <div class="d-flex align-items-center">
                <div class="color333">{{ $t('automaticPassNoReply') }}</div>
                <div id="popover-noReplay" class="popover-icon ml-8"></div>
            </div>
            <div class="d-flex align-items-center mt-xs-12 ml-16 ml-xs-0">
                <!--分钟-->
                <b-input-group style="width: 113px" :append="$t('minutes')" class="input-group-merge mr-16">
                    <!--时长-->
                    <b-form-input type="number" v-model="noReplyFrom.num" />
                </b-input-group>
                <b-form-checkbox v-model="noReplyFrom.enable" name="check-button" switch inline></b-form-checkbox>
                <!--保存-->
                <b-button class="w-94 mt-xs-12" variant="primary" @click="noReplySave">{{ $t('save') }}</b-button>
            </div>
        </div>
        <!--自动过号（回复后）-->
        <div class="d-sm-flex align-items-center mb-20 mt-40 flex-wrap">
            <div class="d-flex align-items-center">
                <div class="color333">{{ $t('automaticPassReply') }}</div>
                <div id="popover-replay" class="popover-icon ml-8"></div>
            </div>
            <div class="d-flex align-items-center ml-16 ml-xs-0 mt-xs-12">
                <!--分钟-->
                <b-input-group style="width: 113px" :append="$t('minutes')" class="input-group-merge mr-16">
                    <!--时长-->
                    <b-form-input type="number" v-model="replyFrom.num" />
                </b-input-group>
                <b-form-checkbox v-model="replyFrom.enable" name="check-button" switch inline></b-form-checkbox>
                <!--保存-->
                <b-button class="w-94 mt-xs-12" variant="primary" @click="replySave">{{ $t('save') }}</b-button>
            </div>
        </div>

        <!-- popover -->
        <b-popover target="popover-noReplay" triggers="hover" placement="top">
            <!--发送餐桌准备就绪双向短信后，如果客户没有回复，则在几分钟时间 后自动过号。-->
            <span>{{ $t('noReplayPopover') }}</span>
        </b-popover>
        <!-- popover -->
        <b-popover target="popover-replay" triggers="hover" placement="top">
            <!--发送餐桌准备就绪双向短信后，如果客户有回复，则将在回复后的几分钟之后自动过号。-->
            <span>{{ $t('replayPopover') }}</span>
        </b-popover>
    </div>
</template>

<script>
import { wait_remind_table, wait_remind_expire_reply, wait_remind_expire_noreply } from '@/api/modules/wait';
import { mapState } from 'vuex';
export default {
    props: {
        baseSet: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            waitTableFrom: {
                enable: false,
                num: 0
            },
            noReplyFrom: {
                enable: false,
                num: 1
            },
            replyFrom: {
                enable: false,
                num: 1
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        baseSet(newVal) {
            this.waitTableFrom = {
                enable: newVal.remindTableReadyEnable === 1,
                num: String(newVal.remindTableReadyNum)
            };
            this.noReplyFrom = {
                enable: newVal.autoNoReplyNoShowEnable === 1,
                num: String(newVal.autoNoReplyNoShowTime)
            };
            this.replyFrom = {
                enable: newVal.autoAfterReplyNoShowEnable === 1,
                num: String(newVal.autoAfterReplyNoShowTime)
            };
        }
    },
    methods: {
        tableNumSave() {
            if (this.$permissionIntercept(this.$route.name)) return;
            const { waitTableFrom, merchantDetail } = this;
            let params = {
                merchantId: merchantDetail.merchantId,
                enable: waitTableFrom.enable ? 1 : 0,
                num: waitTableFrom.num
            };
            wait_remind_table(params).then(() => {
                this.$message.success();
            });
        },
        noReplySave() {
            if (this.$permissionIntercept(this.$route.name)) return;
            const { noReplyFrom, merchantDetail } = this;
            let params = {
                merchantId: merchantDetail.merchantId,
                enable: noReplyFrom.enable ? 1 : 0,
                num: noReplyFrom.num
            };
            wait_remind_expire_noreply(params).then(() => {
                this.$message.success();
            });
        },
        //自动过号（回复后）
        replySave() {
            if (this.$permissionIntercept(this.$route.name)) return;
            const { replyFrom, merchantDetail } = this;
            let params = {
                merchantId: merchantDetail.merchantId,
                enable: replyFrom.enable ? 1 : 0,
                num: replyFrom.num
            };
            wait_remind_expire_reply(params).then(() => {
                this.$message.success();
            });
        }
    }
};
</script>

<style lang="scss" scoped></style>
