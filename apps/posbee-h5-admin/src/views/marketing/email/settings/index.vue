<template>
    <div>
        <SubTitle :title="$t('emailSettings')"></SubTitle>
        <div class="default-card p-24">
            <LineTitle :title="$t('requiredMerchantInfo')"></LineTitle>
            <div class="color999 mt-12">{{ $t('requiredInfoEmailNotice') }}</div>
            <validation-observer ref="merchantInfoForm" #default="{ invalid }">
                <b-row class="mt-12">
                    <b-col lg="6" md="6" sm="12">
                        <validation-provider #default="{ errors }" :name="$t('senderName')" vid="senderName" rules="required">
                            <b-form-group>
                                <template #label>
                                    <span class="text-danger">*</span>
                                    <label class="font-small-4">{{ $t('senderName') }}</label>
                                </template>
                                <b-form-input v-model="merchantInfoForm.senderName" :maxlength="50" :placeholder="$t('senderName')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <b-col lg="6" md="6" sm="12">
                        <validation-provider #default="{ errors }" :name="$t('replyEmailAddress')" vid="replyEmailAddress" rules="required|email">
                            <b-form-group>
                                <template #label>
                                    <span class="text-danger">*</span>
                                    <label class="font-small-4">{{ $t('replyEmailAddress') }}</label>
                                </template>
                                <b-form-input v-model="merchantInfoForm.replyEmailAddress" :placeholder="$t('replyEmailAddress')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                </b-row>
                <b-row class="mt-12">
                    <b-col lg="6" md="6" sm="12">
                        <label class="font-small-4">{{ $t('storeAddress') }}</label>
                        <b-form-input disabled v-model="merchantDetail.address" :placeholder="$t('storeAddress')" />
                    </b-col>
                    <b-col lg="6" md="6" sm="12">
                        <label class="font-small-4">{{ $t('restaurantWebsiteUrl') }}</label>
                        <b-form-input v-model="merchantInfoForm.websiteAddress" :placeholder="$t('restaurantWebsiteUrl')" />
                    </b-col>
                </b-row>
                <b-row class="mt-12">
                    <b-col cols="12">
                        <SubmitButton :loading.sync="merchantInfoLoading" @click="submitMerchantInfoForm">{{ $t('save') }}</SubmitButton>
                    </b-col>
                </b-row>
            </validation-observer>
        </div>
        <!--社交媒体链接-->
        <div class="default-card p-24 mt-12">
            <LineTitle :title="$t('socialMediaLinks')"></LineTitle>
            <div class="color999 mt-12">{{ $t('optionalSocialMediaIconNote') }}</div>
            <b-row class="mt-12">
                <b-col lg="6" md="6" sm="12">
                    <label class="font-small-4">{{ $t('restaurantFacebookUrl') }}</label>
                    <b-form-input v-model="linksForm.facebookUrl" :placeholder="$t('restaurantFacebookUrl')" />
                </b-col>
                <b-col lg="6" md="6" sm="12">
                    <label class="font-small-4">{{ $t('restaurantInstagramUrl') }}</label>
                    <b-form-input v-model="linksForm.instagramUrl" :placeholder="$t('restaurantInstagramUrl')" />
                </b-col>
            </b-row>
            <b-row class="mt-12">
                <b-col lg="6" md="6" sm="12">
                    <label class="font-small-4">{{ $t('restaurantTwitterUrl') }}</label>
                    <b-form-input v-model="linksForm.twitter" :placeholder="$t('restaurantTwitterUrl')" />
                </b-col>
            </b-row>
            <b-row class="mt-12">
                <b-col cols="12">
                    <SubmitButton :loading.sync="linksLoading" @click="submitSocialLinksFun">{{ $t('save') }}</SubmitButton>
                </b-col>
            </b-row>
        </div>
    </div>
</template>
<script>
import { email_batch_send_setting, email_batch_setting_detail } from '@/api/modules/email';
import { domainNameList } from '@/dictionary/domain';
import { mapState } from 'vuex';
export default {
    name: 'emailSetting',
    data() {
        return {
            //配置的id
            id: null,
            merchantInfoForm: {
                //发件人名称
                senderName: '',
                //回复邮箱地址
                replyEmailAddress: '',
                //餐厅网站地址（URL）
                websiteAddress: ''
            },
            linksForm: {
                //餐厅 Facebook 页面（URL）
                facebookUrl: '',
                //餐厅 Instagram（URL）
                instagramUrl: '',
                //餐厅 Twitter（URL）
                twitter: ''
            },
            merchantInfoLoading: false,
            linksLoading: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    created() {
        this.getEmailDetails((data) => {
            this.id = data.id;
            this.merchantInfoForm.senderName = data.senderName;
            this.merchantInfoForm.replyEmailAddress = data.replyEmailAddress;
            this.merchantInfoForm.websiteAddress = data.websiteAddress;
            this.linksForm.facebookUrl = data.facebookUrl;
            this.linksForm.instagramUrl = data.instagramUrl;
            this.linksForm.twitter = data.twitter;
        });
    },
    methods: {
        getEmailDetails(callback) {
            email_batch_setting_detail({ merchantId: this.merchantDetail.merchantId }).then((res) => {
                callback && callback(res);
            });
        },
        submitMerchantInfoForm({ showSubmitLoading }) {
            this.$refs.merchantInfoForm.validate().then((success) => {
                if (!success) {
                    return;
                }
                showSubmitLoading(true);
                let params = {
                    merchantId: this.merchantDetail.merchantId,
                    locationAddress: this.merchantDetail.address,
                    ...this.merchantInfoForm
                };
                if (this.id) {
                    params.id = this.id;
                }
                email_batch_send_setting(params)
                    .then((res) => {
                        this.id = res;
                        this.$message.success();
                        this.getEmailDetails((data) => {
                            this.id = data.id;
                            this.merchantInfoForm.senderName = data.senderName;
                            this.merchantInfoForm.replyEmailAddress = data.replyEmailAddress;
                            this.merchantInfoForm.websiteAddress = data.websiteAddress;
                        });
                    })
                    .finally(() => {
                        showSubmitLoading(false);
                    });
            });
        },
        submitSocialLinksFun({ showSubmitLoading }) {
            showSubmitLoading(true);
            let params = {
                merchantId: this.merchantDetail.merchantId,
                ...this.linksForm
            };
            if (this.id) {
                params.id = this.id;
            }
            email_batch_send_setting(params)
                .then((res) => {
                    this.id = res;
                    this.$message.success();
                    this.getEmailDetails((data) => {
                        this.id = data.id;
                        this.linksForm.facebookUrl = data.facebookUrl;
                        this.linksForm.instagramUrl = data.instagramUrl;
                        this.linksForm.twitter = data.twitter;
                    });
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        }
    }
};
</script>
<style scoped lang="scss"></style>
