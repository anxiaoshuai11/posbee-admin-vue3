<template>
    <div>
        <SubTitle :title="$t('emailDetails')"></SubTitle>
        <div class="default-card p-20">
            <div class="border p-20" style="border-radius: 10px">
                <b-row>
                    <!--活动名称-->
                    <b-col lg="9" md="9" sm="12">
                        <div class="font-medium-3 font-weight-bolder">{{ details.campaignName }}</div>
                        <div class="color999 mt-8">{{ subtitle }}</div>
                    </b-col>
                    <!--取消活动-->
                    <b-col lg="3" md="3" sm="12" class="d-flex justify-content-end align-items-start" v-if="details.emailStatus === 2">
                        <b-button variant="flat-primary" class="p-0 d-flex align-items-center" @click="cancelCampaignFun">
                            <span class="mr-8">{{ $t('cancelCampaign') }}</span>
                            <feather-icon icon="XCircleIcon" class="text-primary" size="20" />
                        </b-button>
                    </b-col>
                </b-row>
                <b-row class="mt-24">
                    <!--发送人数-->
                    <b-col lg="2" md="2" sm="12">
                        <div class="color999">{{ $t('sendingTo') }}</div>
                        <div class="mt-8 font-weight-bolder font-medium-3">{{ (details.emailSent || 0).toLocaleString() }}</div>
                    </b-col>
                    <!--发送时间-->
                    <b-col lg="7" md="7" sm="12">
                        <div class="color999">{{ $t('sendDateTime') }}</div>
                        <div class="mt-8 font-weight-bolder font-medium-3">{{ sendDateTime }}</div>
                    </b-col>
                    <!--更多发送详情-->
                    <b-col lg="3" md="3" sm="12" class="d-flex justify-content-end align-items-end" v-if="details.emailStatus === 1">
                        <b-button variant="flat-primary" class="p-0" @click="moreDetailsModalFun">
                            <span class="mr-8">{{ $t('moreDetails') }} ></span>
                        </b-button>
                    </b-col>
                </b-row>
            </div>
            <b-row class="mt-24">
                <b-col lg="6" md="6" sm="12">
                    <div class="border p-20" style="border-radius: 10px">
                        <!--邮件主题-->
                        <div class="font-small-4 color999">{{ $t('emailSubject_2') }}</div>
                        <div class="mt-8 font-medium-3 word-break">{{ details.title || '' }}</div>
                        <!--回复将发送至-->
                        <div class="font-small-4 color999 mt-40">{{ $t('repliesSentTo') }}</div>
                        <div class="mt-8 font-medium-3 word-break">{{ details.replyEmailAddress || '' }}</div>
                    </div>
                </b-col>
                <!--预览-->
                <b-col lg="6" md="6" sm="12">
                    <div class="border p-20" style="border-radius: 10px">
                        <div class="font-medium-3 font-weight-bolder">{{ $t('preview') }}</div>
                        <div v-html="details.context"></div>
                    </div>
                </b-col>
            </b-row>
        </div>
        <MoreDetailsModal ref="MoreDetailsModal" :id="details.id"></MoreDetailsModal>
    </div>
</template>
<script>
import MoreDetailsModal from '@/views/marketing/email/details/MoreDetailsModal.vue';
import { email_batch_cancel_send, email_batch_setting_detail, email_record_details } from '@/api/modules/email';
import { mapState } from 'vuex';

export default {
    components: {
        MoreDetailsModal
    },
    data() {
        return {
            details: {},
            replyEmailAddress: ''
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        subtitle() {
            if (this.details.emailStatus === 1) {
                //邮件已发送给 xxx 位订阅者
                return this.langReplace(this.$t('mailIsSentSubscribers'), [this.details?.emailSent || 0]);
            }
            //邮件将发送给 xxx 位订阅者
            return this.langReplace(this.$t('mailWillSentSubscribers'), [this.details?.emailSent || 0]);
        },
        sendDateTime() {
            //如果是草稿则不显示时间
            if (this.details.emailStatus === 3) {
                return '--';
            }
            return Date.intlDateTimeFormat({ timestamp: this.details.sendDate, format: 'MM/DD/YYYY hh:mm A' });
        }
    },
    created() {
        this.getEmailDetail();
    },
    methods: {
        moreDetailsModalFun() {
            this.$refs.MoreDetailsModal.openModal();
        },
        getEmailDetail() {
            if (this.$route.query?.id) {
                email_record_details({ id: this.$route.query.id }).then((res) => {
                    this.details = res || {};
                    //如果是 3 草稿，则显示最新的回复邮箱，其他的显示当前邮件配置过的回复邮箱
                    if (res?.emailStatus === 3) {
                        email_batch_setting_detail({ merchantId: this.merchantDetail.merchantId }).then((settings) => {
                            res.replyEmailAddress = settings.replyEmailAddress;
                        });
                    }
                });
            }
        },
        cancelCampaignFun() {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('confirmCancelSend'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    if (!this.details?.batchId) {
                        this.$message.error('Email batch id error');
                    }
                    showSubmitLoading(true);
                    email_batch_cancel_send(this.details.batchId)
                        .then(() => {
                            this.$message.success();
                            this.getEmailDetail();
                        })
                        .finally(() => {
                            hideModal(false);
                            showSubmitLoading(false);
                        });
                }
            });
        }
    }
};
</script>

<style scoped lang="scss"></style>
