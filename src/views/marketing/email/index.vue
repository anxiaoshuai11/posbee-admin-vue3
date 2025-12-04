<template>
    <div>
        <div class="w-100 mb-12 d-flex justify-content-between">
            <SubTitle :title="$t('emailMarketing')"></SubTitle>
            <div class="d-flex align-items-centers cursor-pointer" @click="toSettingPage">
                <span class="text-primary mr-8 font-medium-3">{{ $t('set') }}</span>
                <feather-icon size="24" icon="SettingsIcon" class="text-primary" />
            </div>
        </div>
        <div class="default-card">
            <Tab :tabArr.sync="tabsList" :activeIndex.sync="activeIndex"></Tab>
            <EmailCampaign ref="EmailCampaign" v-show="activeIndex === 0" @openEmailBuilderPopup="openEmailBuilderPopup"></EmailCampaign>
            <OneTimeCampaign v-show="activeIndex === 1" @openEmailBuilderPopup="openEmailBuilderPopup"></OneTimeCampaign>
        </div>
        <EmailBuilderPopup ref="EmailBuilderPopup" :action="popupAction" :emailId.sync="emailId" @updatePageList="updatePageList"></EmailBuilderPopup>
    </div>
</template>
<script>
import OneTimeCampaign from './oneTimeCampaign/index.vue';
import EmailCampaign from './emailCampaign/index.vue';
import EmailBuilderPopup from './builderPopup/index.vue';
import { email_batch_setting_detail } from '@/api/modules/email';
import { mapState } from 'vuex';
export default {
    components: {
        EmailBuilderPopup,
        OneTimeCampaign,
        EmailCampaign
    },
    data() {
        return {
            tabsList: [{ text: this.$t('emailCampaign') }, { text: this.$t('oneTimeEmail') }],
            activeIndex: 0,
            emailId: '',
            popupAction: 'create',
            //发件人
            senderName: ''
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    created() {
        email_batch_setting_detail({ merchantId: this.merchantDetail.merchantId }).then((res) => {
            this.senderName = res.senderName;
        });
    },
    methods: {
        toSettingPage() {
            this.$router.push('/marketing/email/settings');
        },
        openEmailBuilderPopup({ action, id }) {
            if (this.senderName) {
                this.popupAction = action;
                this.emailId = id || '';
                this.$refs.EmailBuilderPopup.visible = true;
            } else {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    title: this.$t('tips'),
                    content: this.$t('completeEmailSettingsFirst'),
                    confirmText: this.$t('goSetting'),
                    confirmCallback: ({ hideModal }) => {
                        hideModal();
                        this.toSettingPage();
                    }
                });
            }
        },
        updatePageList() {
            this.activeIndex = 0;
            this.$refs.EmailCampaign?.getEmailBatchRecordList();
        }
    }
};
</script>

<style scoped lang="scss"></style>
