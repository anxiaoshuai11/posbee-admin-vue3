<template>
    <div class="p-20 p-md-16 p-sm-8">
        <div class="d-flex align-items-center mb-12 pt-20">
            <span class="mr-16 font-weight-bold">{{ $t('inviteCustomersReview') }}</span>
            <b-form-checkbox v-model="featureEnabled" switch inline></b-form-checkbox>
        </div>
        <div class="color999">{{ $t('inviteCustomersReviewTips') }}</div>
        <div v-show="featureEnabled" class="flex-grow-1">
            <hr class="invoice-spacing" />
            <LineTitle :title="$t('reviewBasicSettings')" class="mt-24"></LineTitle>
            <div class="d-flex align-items-center mt-24">
                <div class="w-184">{{ $t('reviewQrCode') }}</div>
                <canvas id="review-qrcode" style="width: 100px; height: 100px"></canvas>
                <div class="ml-20">
                    <div class="text-primary">{{ shortLink }}</div>
                    <div class="mt-12">
                        <b-button variant="outline-primary mr-20" size="sm" @click="copyLinkBtn">{{ $t('copyLink') }}</b-button>
                        <b-button variant="outline-primary" size="sm" @click="downloadCodeBtn">{{ $t('downloadCode') }}</b-button>
                    </div>
                </div>
            </div>
            <div class="d-flex align-items-center mt-24">
                <div class="w-184">{{ $t('receiptReviewGuide') }}</div>
                <div>
                    <span class="mr-8">{{ $t('showQrOnReceipt') }}</span>
                    <a href="javascript:void(0)" class="text-primary" @click="toTicketPage">{{ $t('clickToConfigure') }} ></a>
                </div>
            </div>
            <hr class="invoice-spacing" />
            <LineTitle :title="$t('platformTrafficSettings')" class="mt-24"></LineTitle>
            <div class="d-flex mt-24 w-full">
                <div class="w-184">{{ $t('trafficToPlatform') }}</div>
                <div class="w-full">
                    <b-row class="mx-0 p-o">
                        <b-col class="color999">{{ $t('selectDesiredPlatform') }}</b-col>
                    </b-row>
                    <b-row class="mx-0 p-0 mt-8">
                        <b-col lg="4" md="4" sm="12">
                            <div class="d-flex align-items-center">
                                <label class="font-small-4">Google place ID</label>
                                <div class="popover-icon ml-8" @click="shareLinkModalFun"></div>
                            </div>
                            <b-input-group>
                                <b-form-input v-model="googleLink" :placeholder="$t('enterGooglePlaceId')" />
                                <b-input-group-append>
                                    <b-button variant="outline-primary" @click="previewLink(googleReviewLink)">{{ $t('preview') }}</b-button>
                                </b-input-group-append>
                            </b-input-group>
                        </b-col>
                        <b-col lg="4" md="4" sm="12">
                            <div class="d-flex align-items-center">
                                <label class="font-small-4">Yelp review Link</label>
                                <div class="popover-icon ml-8" @click="shareLinkModalFun"></div>
                            </div>

                            <b-input-group>
                                <b-form-input v-model="yelpLink" :placeholder="$t('enterYelpBizId')" />
                                <b-input-group-append>
                                    <b-button variant="outline-primary" @click="previewLink(yelpLink)">{{ $t('preview') }}</b-button>
                                </b-input-group-append>
                            </b-input-group>
                        </b-col>
                        <b-col lg="4" md="4" sm="12">
                            <div class="d-flex align-items-center">
                                <label class="font-small-4">Facebook review Link</label>
                                <div class="popover-icon ml-8" @click="shareLinkModalFun"></div>
                            </div>
                            <b-input-group>
                                <b-form-input v-model="facebookLink" :placeholder="$t('enterFacebookReviewLink')" />
                                <b-input-group-append>
                                    <b-button variant="outline-primary" @click="previewLink(facebookLink)">{{ $t('preview') }}</b-button>
                                </b-input-group-append>
                            </b-input-group>
                        </b-col>
                    </b-row>
                </div>
            </div>
            <!-- 引流 -->
            <div class="d-flex mt-24 align-items-center">
                <div class="w-184">{{ $t('trafficScore') }}</div>
                <div class="d-flex align-items-center">
                    <span>{{ $t('redirectCustomersWithRating_1') }}</span>
                    <v-select class="w-120 ml-8 mr-8" v-model="redirectThreshold" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="ratingOptions" :clearable="false" />
                    <span>{{ $t('redirectCustomersWithRating_2') }}</span>
                </div>
            </div>
            <hr class="invoice-spacing" />
            <LineTitle :title="$t('customerReviewNotification')" class="mt-24"></LineTitle>
            <div class="d-flex mt-24">
                <div class="w-184">{{ $t('customerReviewNotification') }}</div>
                <div>
                    <div class="color999">{{ $t('notifyManagerAfterReview') }}</div>
                    <b-form-radio-group v-model="notifyScope" stacked>
                        <div v-for="option in notifyScopeOptions" :key="option.value" class="d-flex mt-12">
                            <b-form-radio class="mt-16" :key="option.value" :value="option.value">
                                <span>{{ option.label }}</span>
                            </b-form-radio>
                            <v-select
                                v-if="option.value === 'low'"
                                class="w-160 ml-8 d-inline-block"
                                v-model="notifyLowStarLte"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                label="label"
                                :options="notifyLowOptions"
                                :clearable="false"
                            />
                        </div>
                    </b-form-radio-group>
                </div>
            </div>
            <div class="d-flex mt-24 w-full">
                <div class="w-184">{{ $t('notificationMethods') }}</div>
                <NotificationMethod ref="notificationMethod"></NotificationMethod>
            </div>
        </div>
        <ShareLinkModal ref="ShareLinkModal"></ShareLinkModal>
    </div>
</template>
<script>
import NotificationMethod from './NotificationMethod.vue';
import { ratingOptionsFun, notifyLowOptionsFun } from '@/dictionary/review.js';
import ShareLinkModal from './ShareLinkModal.vue';
import { merchant_review_config, merchant_review_config_detail } from '@/api/modules/review';
import { mapState } from 'vuex';
import QRCode from 'qrcode';
import { domainNameList } from '@/dictionary/domain';
import { get_generate_short_link } from '@/api/modules/common';
import { downLoadImage } from '@/utils/export';
import { checkPermissionWithToast } from '@/utils/permission';
export default {
    components: {
        NotificationMethod,
        ShareLinkModal
    },
    data() {
        return {
            id: null,
            featureEnabled: false,
            ratingOptions: [],
            //顾客评价通知
            notifyScope: 3,
            notifyScopeOptions: [
                { label: this.$t('notifyOnlyNegativeReviews'), value: 'low' },
                { label: this.$t('notifyAllReviews'), value: 'all' },
                { label: this.$t('doNotNotify'), value: 'none' }
            ],
            qrcode: null,
            shortLink: '',
            googleLink: '',
            yelpLink: '',
            facebookLink: '',
            redirectThreshold: null,
            notifyLowStarLte: notifyLowOptionsFun()[2],
            notifyLowOptions: notifyLowOptionsFun(),
            // 用于跟踪原始数据
            originalData: null
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail', 'userInfo']),
        // 检测数据是否发生变化
        hasDataChanged() {
            if (!this.originalData) return false;
            const currentData = this.getCurrentFormData();
            return JSON.stringify(currentData) !== JSON.stringify(this.originalData);
        },
        merchantId() {
            return this.merchantDetail.merchantId || this.userInfo.merchantId;
        },
        googleReviewLink() {
            return this.googleLink ? `https://search.google.com/local/writereview?placeid=${this.googleLink}` : '';
        }
    },
    watch: {
        hasDataChanged(newVal) {
            //检测数据是否发生变化，告诉父组件
            this.$emit('dataChange', newVal);
        }
    },
    created() {
        //初始化
        this.$emit('dataChange', false);
        this.merchantReviewConfigDetail();
        //过滤掉'全部'
        let options = ratingOptionsFun().filter((item) => item.value !== '');
        this.ratingOptions = options;
        this.redirectThreshold = options[0];
    },
    methods: {
        merchantReviewConfigDetail(callback) {
            //获取详情
            merchant_review_config_detail(this.merchantId)
                .then((res) => {
                    this.id = res.id;
                    this.featureEnabled = res.featureEnabled;
                    this.notifyScope = res.notifyScope;
                    if (res.platforms) {
                        let platforms = JSON.parse(res.platforms);
                        this.googleLink = platforms.googleLink;
                        this.facebookLink = platforms.facebookLink;
                        this.yelpLink = platforms.yelpLink;
                    }
                    this.redirectThreshold = this.ratingOptions.find((item) => String(res.redirectThreshold) === String(item.value));
                    this.notifyScope = res.notifyScope;
                    this.notifyLowStarLte = this.notifyLowOptions.find((item) => String(res.notifyLowStarLte) === String(item.value));
                    this.$nextTick(() => {
                        if (res.notifySmsTargets) {
                            this.$refs.notificationMethod?.setMobileList(JSON.parse(res.notifySmsTargets));
                        }
                        if (res.notifyEmailTargets) {
                            this.$refs.notificationMethod?.setEmailList(JSON.parse(res.notifyEmailTargets));
                        }
                        this.getCode();
                        // 保存原始数据用于比较
                        this.saveOriginalData();
                    });
                    callback && callback();
                })
                .finally(() => {
                    this.$emit('update:submitLoading', false);
                });
        },
        shareLinkModalFun() {
            this.$refs.ShareLinkModal.visible = true;
        },
        async toTicketPage() {
            // 检查打印权限，如果没有权限则显示提示并阻止跳转
            if (!(await checkPermissionWithToast('MERCHANTPOWER_PRINTER'))) {
                return;
            }

            if (this.hasDataChanged) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    title: this.$t('confirmTitle'),
                    content: this.$t('unsavedChangesConfirm'),
                    confirmText: this.$t('discardAndLeave'),
                    confirmCallback: ({ hideModal }) => {
                        hideModal(true);
                        this.$router.push({
                            path: '/printer/index'
                        });
                    }
                });
            } else {
                this.$router.push({
                    path: '/printer/index'
                });
            }
        },
        submitBtn() {
            this.$emit('update:submitLoading', true);
            let mobileList = this.$refs.notificationMethod.mobileList || [];
            let emailList = this.$refs.notificationMethod.emailList || [];
            let platforms = JSON.stringify({
                googleLink: this.googleLink,
                yelpLink: this.yelpLink,
                facebookLink: this.facebookLink
            });
            let params = {
                id: this.id,
                featureEnabled: this.featureEnabled,
                merchantId: this.merchantDetail.merchantId,
                //引流
                redirectThreshold: this.redirectThreshold && Number(this.redirectThreshold.value),
                //短信
                notifySmsTargets: JSON.stringify(mobileList),
                //邮件
                notifyEmailTargets: JSON.stringify(emailList),
                //通知范围
                notifyScope: this.notifyScope,
                platforms,
                //差评
                notifyLowStarLte: Number(this.notifyLowStarLte?.value || 3)
            };

            merchant_review_config(params)
                .then(() => {
                    this.merchantReviewConfigDetail(() => {
                        this.$message.success();
                    });
                })
                .catch(() => {
                    this.$emit('update:submitLoading', false);
                });
        },
        copyLinkBtn() {
            this.$copyFun(this.shortLink, this.$t('copySuccess'), this.$t('copyFailed'));
        },
        async getCode() {
            if (this.qrcode) {
                return;
            }
            //获取短连接生成二维码
            let base = 'https://www.fronteats.com';
            if (process.env.VUE_APP_BASE_ENV !== 'production') {
                let obj = domainNameList.find((item) => item.env === process.env.VUE_APP_BASE_ENV);
                if (obj) {
                    base = obj.origin;
                }
            }

            const url = `${base}/product/#/review/home/index?mid=${this.merchantDetail.mid}&merchantId=${this.merchantDetail.merchantId}`;
            const params = {
                code: null,
                url
            };
            this.shortLink = await get_generate_short_link(params);
            const qrcodeCanvas = document.getElementById('review-qrcode');
            try {
                await QRCode.toCanvas(qrcodeCanvas, this.shortLink, {
                    width: 100,
                    margin: 0, // 去除白色边框
                    color: {
                        dark: '#000000',
                        light: '#ffffff'
                    }
                });
                this.qrcode = true;
            } catch (error) {
                console.error('生成二维码失败:', error);
            }
        },
        async downloadCodeBtn() {
            if (!this.shortLink) {
                return;
            }
            await downLoadImage({
                fileName: 'Customer Review',
                type: 'png',
                qrText: this.shortLink
            });
        },
        previewLink(url) {
            if (url) {
                window.open(url, '_blank');
            }
        },
        // 获取当前表单数据
        getCurrentFormData() {
            const mobileList = this.$refs.notificationMethod?.mobileList || [];
            const emailList = this.$refs.notificationMethod?.emailList || [];

            return {
                featureEnabled: this.featureEnabled,
                googleLink: this.googleLink,
                yelpLink: this.yelpLink,
                facebookLink: this.facebookLink,
                redirectThreshold: this.redirectThreshold?.value,
                notifyScope: this.notifyScope,
                notifyLowStarLte: this.notifyLowStarLte?.value,
                mobileList: [...mobileList],
                emailList: [...emailList]
            };
        },
        // 保存原始数据
        saveOriginalData() {
            this.originalData = this.getCurrentFormData();
        }
    }
};
</script>

<style scoped lang="scss"></style>
