<template>
    <div>
        <div class="font-medium-3 pl-20 py-12 border-bottom">{{ $t('set') }}</div>
        <div class="p-20">
            <validation-observer ref="settingsForm" #default="{ invalid }">
                <!--活动名称-->
                <validation-provider #default="{ errors }" :name="$t('campaignName')" vid="campaignName" rules="required">
                    <b-form-group>
                        <template #label>
                            <div class="d-flex align-items-end">
                                <span class="text-danger">*</span>
                                <span class="font-small-4">{{ $t('campaignName') }}</span>
                            </div>
                        </template>
                        <b-form-input v-model="settingsData.campaignName" maxlength="50" :placeholder="$t('campaignName')" />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </b-form-group>
                </validation-provider>
                <!--邮件主题-->
                <validation-provider #default="{ errors }" :name="$t('subjectLine')" vid="subjectLine" rules="required">
                    <b-form-group class="mb-20">
                        <template #label>
                            <div class="d-flex align-items-end">
                                <span class="text-danger">*</span>
                                <span class="font-small-4">{{ $t('subjectLine') }}</span>
                                <div id="subject-line-popover" class="popover-icon ml-8 d-inline-block"></div>
                            </div>
                        </template>

                        <b-popover target="subject-line-popover" triggers="hover" placement="right">
                            <div class="popover-image">
                                <img class="w-full" src="../../../../assets/image/email/subject-line.png" alt="" />
                            </div>
                            <div class="font-small-4 font-weight-bolder mt-8">{{ $t('subjectLine') }}</div>
                            <div>{{ $t('emailPreviewTextTip') }}</div>
                        </b-popover>
                        <b-form-textarea v-model="settingsData.subjectLine" maxlength="50" :placeholder="$t('subjectLine')" @blur="subjectLineBlurFun" />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </b-form-group>
                </validation-provider>
                <!--预览文本 服务端邮件实现不了，暂时先隐藏（Toast 竞品上有这个）-->
                <!--<validation-provider #default="{ errors }" :name="$t('previewText')" vid="previewText" rules="required">
                    <b-form-group class="mb-20">
                        <template #label>
                            <div class="d-flex align-items-end">
                                <span class="text-danger">*</span>
                                <span class="font-small-4">{{ $t('previewText') }}</span>
                                <div id="preview-text-popover" class="popover-icon ml-8 d-inline-block"></div>
                            </div>
                        </template>
                        <b-popover target="preview-text-popover" triggers="hover" placement="right">
                            <div class="popover-image">
                                <img class="w-full" src="../../../../assets/image/email/preview-text.png" alt="" />
                            </div>
                            <div class="font-small-4 font-weight-bolder mt-8">{{ $t('previewText') }}</div>
                            <div>{{ $t('previewTextTip') }}</div>
                        </b-popover>
                        <b-form-textarea v-model="settingsData.previewText" maxlength="100" rows="4" :placeholder="$t('previewText')" />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </b-form-group>
                </validation-provider>-->
            </validation-observer>
            <div class="mb-20" v-if="socialLinksSectionOptions.length">
                <label class="font-small-4 mb-1">{{ $t('socialMediaBlock') }}</label>
                <b-form-checkbox-group v-model="settingsData.socialLinksChecked" stacked @input="socialChangeFun">
                    <b-form-checkbox v-for="item in socialLinksSectionOptions" :key="item.label" name="event-filter" :value="item.value" class="mb-1">
                        {{ item.label }}
                    </b-form-checkbox>
                </b-form-checkbox-group>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'Settings',
    props: {
        //邮箱设置详情
        emailSettingDetail: {
            type: Object,
            default: () => {}
        },
        //编辑邮件详情
        emailEditData: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            settingsData: {
                //活动名称
                campaignName: '',
                //邮件主题
                subjectLine: '',
                //预览文本
                previewText: '',
                //社交媒体区块
                socialLinksChecked: []
            },
            oldSocialLinksChecked: [],
            socialLinksSectionOptions: []
        };
    },
    watch: {
        emailSettingDetail: {
            handler(newVal) {
                if (!newVal?.id) {
                    return;
                }
                //如果没有配置社区图标的地址，则 不显示这个按钮
                if (!this.emailEditData?.id) {
                    if (newVal.websiteAddress) {
                        this.settingsData.socialLinksChecked.push('Online');
                    }
                    if (newVal.facebookUrl) {
                        this.settingsData.socialLinksChecked.push('Facebook');
                    }
                    if (newVal.twitter) {
                        this.settingsData.socialLinksChecked.push('Twitter');
                    }
                    if (newVal.instagramUrl) {
                        this.settingsData.socialLinksChecked.push('Instagram');
                    }
                }
                this.oldSocialLinksChecked = JSON.parse(JSON.stringify(this.settingsData.socialLinksChecked));
                //社交媒体配置
                this.socialLinksSectionOptions = newVal.socialLinksSectionOptions;

                if (!this.emailEditData?.id) {
                    let params = {
                        sectionType: ['footer-social', 'online-button'],
                        newVal: this.settingsData.socialLinksChecked,
                        oldVal: ['Online', 'Facebook', 'Twitter', 'Instagram']
                    };
                    //init社区图标的显示，更新footer-social和online-button的图标
                    this.$emit('changeSocialLinks', params);
                }
            },
            immediate: true
        },
        emailEditData(newVal) {
            //编辑数据回填
            this.settingsData.campaignName = newVal.campaignName || '';
            this.settingsData.subjectLine = newVal.title || '';
            this.settingsData.previewText = newVal.previewText || '';
            if (newVal.emailStyles.socialLinksChecked) {
                this.settingsData.socialLinksChecked = newVal.emailStyles.socialLinksChecked;
                this.oldSocialLinksChecked = JSON.parse(JSON.stringify(this.settingsData.socialLinksChecked));
            }
        },

        settingsData: {
            handler(newVal) {
                this.$emit('dataChange', newVal);
            },
            deep: true
        }
    },
    methods: {
        //表单校验
        validate() {
            return new Promise((resolve, reject) => {
                this.$refs.settingsForm.validate().then((success) => {
                    if (!success) {
                        reject();
                        return;
                    }
                    resolve(this.settingsData);
                });
            });
        },
        socialChangeFun() {
            let params = {
                sectionType: ['footer-social', 'online-button'],
                newVal: this.settingsData.socialLinksChecked,
                oldVal: this.oldSocialLinksChecked
            };
            this.$emit('changeSocialLinks', params);
            this.oldSocialLinksChecked = JSON.parse(JSON.stringify(this.settingsData.socialLinksChecked));
        },
        //主题行失去焦点时，触发事件
        subjectLineBlurFun() {
            this.$emit('subjectLineBlur', this.settingsData.subjectLine);
        }
    }
};
</script>

<style scoped lang="scss">
.popover-image {
    width: 100%;
    border-radius: 10px;
    display: flex;
    justify-content: center;
}
</style>
