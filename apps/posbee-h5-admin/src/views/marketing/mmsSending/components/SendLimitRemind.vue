<template>
    <!--短信发送提醒-->
    <Modal v-model="visible" :title="$t('sendSMSReminder')" size="md">
        <div class="content">
            <div>
                <div>{{ $t('SMSChargingRules') }}</div>
            </div>
            <div class="middle">
                <div style="text-align: right">
                    <div>{{ $t('SentThisMonth') }}：</div>
                    <div>{{ $t('thisSending') }}：</div>
                </div>
                <div style="text-align: left">
                    <div>{{ monthSendNum }}</div>
                    <div>{{ sendNum }}</div>
                </div>
            </div>
        </div>
        <div style="text-align: center">
            <b-form-checkbox v-model="isAgree" inline>{{ $t('agreeCharged') }}</b-form-checkbox>
        </div>
        <template slot="footer">
            <div class="d-flex justify-content-center w-100">
                <b-button class="resetBtn ws-noWrp cancel-btn px-32 mr-20" variant="outline-primary" @click="visible = false">{{ $t('cancel') }}</b-button>
                <SubmitButton class="px-32" variant="primary" :text="$t('agreeSend')" :disabled="!isAgree" :loading.sync="submitLoading" @click="(val) => $emit('submit', val)"></SubmitButton>
            </div>
        </template>
    </Modal>
</template>

<script>
import { mapState } from 'vuex';
import { new_get_member_ship_Scope } from '@/api/modules/message';
export default {
    props: {
        sendNum: {
            type: Number,
            default: 0
        },
        sendType: {
            type: Number,
            default: 0
        },
        tag: {
            type: Array,
            default: () => []
        }
    },
    computed: {
        ...mapState('message', ['monthSendNum']),
        ...mapState('user', ['userInfo'])
    },
    watch: {
        visible: {
            handler(newVal) {
                if (newVal) {
                    this.isAgree = false;
                }
            }
        }
    },
    data() {
        return {
            visible: false,
            isAgree: false,
            submitLoading: false
        };
    }
};
</script>

<style lang="scss" scoped>
.content {
    margin: 40px 70px 20px 70px;
    text-align: center;
    .middle {
        margin: 16px 0;
        padding: 16px 0;
        display: flex;
        justify-content: center;
        background-color: #f5f5f5;
        font-size: 18px;
        font-weight: bold;
    }
}
</style>
