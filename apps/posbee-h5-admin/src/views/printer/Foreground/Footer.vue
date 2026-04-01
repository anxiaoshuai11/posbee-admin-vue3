<template>
    <AppCollapse>
        <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
            <template slot="header">
                <CollapseHeader :title="$t('pagefooter')" :contraction="contraction"></CollapseHeader>
            </template>
            <b-row class="p-0 bg-FAFAFA mx-0 mt-20">
                <b-col cols="12" class="p-20 mx-0">
                    <!--显示营销二维码-->
                    <div class="d-flex justify-content-between">
                        <b-form-checkbox v-model="review.checked" value="review" :disabled="!featureEnabled && !pointsEnable" @input="reviewCheckedFun">
                            <div>{{ $t('showMarketingQRcode') }}</div>
                        </b-form-checkbox>
                        <a href="javascript:void(0)" class="text-primary" @click="toReviewSettingPage">{{ $t('goToReviewSettings') }} ></a>
                    </div>
                    <div class="d-flex justify-content-between mt-20" v-if="review.checked.length">
                        <b-form-radio-group v-model="review.qrcodeType" @change="qrcodeTypeChangeFun">
                            <b-form-radio :value="1" :disabled="!featureEnabled">{{ $t('scanToReview') }}</b-form-radio>
                            <b-form-radio :value="2" :disabled="!pointsEnable || obtainType">{{ $t('scanEarnPoints') }}</b-form-radio>
                            <b-form-radio :value="3" :disabled="!featureEnabled || !pointsEnable || obtainType">{{ $t('scanEarnPointsReview') }}</b-form-radio>
                        </b-form-radio-group>
                        <a href="javascript:void(0)" class="text-primary" @click="toPointsSettingPage">{{ $t('goToPointsSettings') }} ></a>
                    </div>
                    <div class="color999 mt-12">{{ $t('remark') }}:</div>
                    <div class="color999">{{ $t('pointsCannotThirdPartyOrdersTips') }}</div>
                    <div class="color999">{{ $t('pointsCannotThirdPartyOrdersTips_1') }}</div>
                    <b-row class="mb-20 mt-20">
                        <b-col lg="3" md="3" sm="12">
                            <label class="font-small-4">{{ $t('starStyle') }}</label>
                            <v-select
                                :disabled="!featureEnabled && !pointsEnable"
                                style="background-color: #ffffff"
                                v-model="review.starStyle"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                label="label"
                                :options="starOptions"
                                :clearable="false"
                            />
                        </b-col>
                        <b-col lg="9" md="9" sm="12">
                            <label class="font-small-4">{{ $t('reviewText') }}</label>
                            <b-form-input :disabled="!featureEnabled && !pointsEnable" maxlength="200" v-model="review.text" :placeholder="$t('reviewText')"></b-form-input>
                        </b-col>
                    </b-row>
                    <b-form-checkbox v-model="receiptImageObj.checked">
                        <div>{{ $t('receiptImg') }}</div>
                        <div class="color999">{{ $t('pagefooterImgSize') }}</div>
                    </b-form-checkbox>
                    <b-form-textarea class="mt-20" v-model="receiptImageObj.instructions" :placeholder="$t('placeholder.receiptdes')" rows="4" maxlength="300" />
                    <!--图片大小-->
                    <div class="d-flex align-items-center">
                        <PUpload class="mt-20" :limit="1" :fileList.sync="fileList" cropper folder="product" :cropperOptions="cropperOptions" />
                        <div class="ml-28">
                            <div>{{ $t('imageSize') }}</div>
                            <div class="d-flex align-items-center">
                                <vue-slider :disabled="imageSizeDisable" style="width: 400px" :value="imagePercent" :min="1" @change="imagePercentChangeFun" :max="100" direction="ltr" />
                                <b-input-group append="%" class="w-136 ml-20">
                                    <cleave :disabled="imageSizeDisable" v-model="imagePercent" class="form-control" :raw="true" :options="options.percent" @blur="imagePercentChangeFun" />
                                </b-input-group>
                            </div>
                        </div>
                    </div>
                    <b-form-checkbox class="mt-40" v-model="bottomTextObj.checked">{{ $t('bottomCopyWriting') }}</b-form-checkbox>
                    <b-form-textarea class="mt-20" v-model="bottomTextObj.instructions" :placeholder="$t('placeholder.copyWritingContent')" rows="4" maxlength="300" />
                    <div class="d-flex flex-wrap">
                        <b-form-checkbox class="mr-40 mt-40" value="barCode" v-model="footerChecked">{{ $t('orderBarcode') }}</b-form-checkbox>
                        <b-form-checkbox class="mr-40 mt-40" value="orderSn" v-model="footerChecked">{{ $t('orderNumber') }}</b-form-checkbox>
                        <b-form-checkbox class="mr-40 mt-40" value="payStatus" v-model="footerChecked">{{ $t('payStatus') }}</b-form-checkbox>
                    </div>
                    <div class="d-flex flex-wrap">
                        <!--<b-form-checkbox class="mr-40 mt-40" value="customerCopy" v-model="footerChecked">{{ $t('customerCopy') }}</b-form-checkbox>-->
                        <!--<b-form-checkbox class="mr-40 mt-40" value="merchantCopy" v-model="footerChecked">{{ $t('merchantCopy') }}</b-form-checkbox>-->
                        <b-form-checkbox class="mr-40 mt-40" value="checkOut" v-model="footerChecked">{{ $t('checkOut') }}</b-form-checkbox>
                    </div>
                    <div class="d-flex mt-40">
                        <b-form-checkbox class="mr-20" v-if="schemeDetail.type === 2" v-model="printed.orderType">{{ $t('eatWay') }}</b-form-checkbox>
                        <b-form-checkbox v-model="printed.printerTime">{{ $t('printTime') }}</b-form-checkbox>
                        <b-form-checkbox class="ml-20" v-model="printed.printerName">{{ $t('printerName') }}</b-form-checkbox>
                    </div>
                    <div class="d-flex align-items-center pt-20">
                        <span class="mr-20">{{ $t('bottomBlank') }}</span>
                        <v-select
                            style="background-color: #ffffff"
                            class="w-160"
                            v-model="bottomBlank"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="label"
                            :options="blankOptions"
                            :clearable="false"
                        />
                    </div>
                </b-col>
            </b-row>
        </AppCollapseItem>
    </AppCollapse>
</template>

<script>
import CollapseHeader from '../components/CollapseHeader';
import { orderOptions, barCodeOptions, blankOptions, starStyleOptions } from '@/dictionary/printer';
import { mapState } from 'vuex';
import Cleave from 'vue-cleave-component';
import { checkPermissionWithToast } from '@/utils/permission';

export default {
    components: {
        CollapseHeader,
        Cleave
    },
    data() {
        this.orderOptions = orderOptions;
        this.blankOptions = blankOptions;
        this.barCodeOptions = barCodeOptions;
        //默认选中的值
        this.defaultOrder = orderOptions.map((item) => item.value);
        this.defaultBarCode = barCodeOptions.map((item) => item.value);
        this.defaultFooterCheckList = ['barCode', 'orderSn', 'payStatus', 'checkOut'];
        return {
            contraction: true,
            defaultVisible: true,
            //小票图片
            receiptImageObj: {
                checked: true,
                instructions: null,
                imageUrl: null
            },
            fileList: [],
            //底部文案
            bottomTextObj: {
                checked: true,
                instructions: null
            },
            printed: {
                //打印时间
                printerTime: true,
                //打印机名称
                printerName: true,
                //就餐方式
                orderType: true
            },
            // 底部相关控制
            footerChecked: [],
            //底部留白
            bottomBlank: this.blankOptions[0],
            cropperOptions: {
                fixed: false,
                fixedNumber: [1, 1]
            },
            //扫码评价
            review: {
                checked: [],
                starStyle: starStyleOptions()[0],
                text: 'Scan and Review us Online',
                qrcodeType: null
            },
            starOptions: starStyleOptions(),
            //图片大小控制
            imagePercent: 100,
            // cleave 配置选项
            options: {
                percent: {
                    numeral: true,
                    numeralIntegerScale: 3,
                    numeralDecimalScale: 0,
                    numeralPositiveOnly: true,
                    stripLeadingZeroes: false
                }
            }
        };
    },
    computed: {
        ...mapState('printer', ['submitParams', 'schemeDetail']),
        ...mapState('review', ['reviewSettings', 'featureEnabled']),
        ...mapState('customer', ['pointsSetting']),
        //是否开启评价管理
        featureEnabled() {
            return this.reviewSettings?.featureEnabled;
        },
        //是否开启积分配置
        pointsEnable() {
            const { pointsEnable, orderObtainEnable, earnNum } = this.pointsSetting;
            //积分大开关开启，点餐下单获取打开，积分规则配置
            return pointsEnable === 1 && orderObtainEnable === 1 && !!earnNum;
        },
        //开启了积分延迟到账
        obtainType() {
            return String(this.pointsSetting.obtainType) === '2';
        },
        //图片大小禁用
        imageSizeDisable() {
            return !this.receiptImageObj.imageUrl;
        }
    },
    watch: {
        schemeDetail: {
            handler(newVal) {
                if (!newVal.ticketConfig) {
                    return;
                }
                Object.assign(this.$data, this.$options.data());
                const { ticketConfig } = newVal;
                if (ticketConfig.footer) {
                    const { footer } = ticketConfig;
                    this.receiptImageObj = {
                        checked: footer.ticketImage,
                        instructions: footer.imageInstructions,
                        imageUrl: footer.imageUrl
                    };
                    if (footer.imageUrl) {
                        this.fileList = [{ name: '', url: footer.imageUrl }];
                    } else {
                        this.fileList = [];
                    }
                    this.bottomTextObj = {
                        checked: footer.bottomText,
                        instructions: footer.bottomTextInstructions
                    };
                    let orderType = false;
                    if (newVal.type === 2 && footer.orderType) {
                        orderType = footer.orderType;
                    }
                    this.printed = {
                        //打印时间
                        printerTime: footer.printerTime,
                        //打印机名称
                        printerName: footer.printerName,
                        //就餐方式
                        orderType
                    };
                    this.bottomBlank = this.blankOptions.find((item) => item.value === footer.bottomBlank);
                }
                //判断是否需要折叠
                const { receiptImageObj, bottomTextObj, printed } = this;
                let visible = true;
                if (newVal.type === 1) {
                    this.footerChecked = JSON.parse(JSON.stringify(this.defaultFooterCheckList));
                    if (printed.printerName || printed.printerTime) {
                        visible = false;
                    }
                } else {
                    for (let key in printed) {
                        if (printed[key]) {
                            visible = false;
                        }
                    }
                }

                if (!receiptImageObj.checked && !bottomTextObj.checked && visible) {
                    this.contraction = false;
                    this.defaultVisible = false;
                }

                if (ticketConfig.footer?.checkOut) {
                    if (!this.footerChecked.includes('checkOut')) {
                        this.footerChecked.push('checkOut');
                    }
                } else {
                    this.footerChecked = this.footerChecked.filter((val) => val !== 'checkOut');
                }
                //条形码数据
                if (ticketConfig.footer?.barCode) {
                    if (!this.footerChecked.includes('barCode')) {
                        this.footerChecked.push('barCode');
                    }
                } else {
                    this.footerChecked = this.footerChecked.filter((val) => val !== 'barCode');
                }
                //订单号
                if (ticketConfig.footer?.orderSn) {
                    if (!this.footerChecked.includes('orderSn')) {
                        this.footerChecked.push('orderSn');
                    }
                } else {
                    this.footerChecked = this.footerChecked.filter((val) => val !== 'orderSn');
                }
                //图片的大小
                if (ticketConfig.footer.hasOwnProperty('imagePercent')) {
                    this.imagePercent = ticketConfig.footer.imagePercent;
                }

                if (ticketConfig.pay?.payStatus) {
                    if (!this.footerChecked.includes('payStatus')) {
                        this.footerChecked.push('payStatus');
                    }
                } else {
                    this.footerChecked = this.footerChecked.filter((val) => val !== 'payStatus');
                }
                //扫码评价
                if (ticketConfig.review) {
                    if (ticketConfig.review.showPart) {
                        this.review.checked.push('review');
                    }
                    this.review.starStyle = starStyleOptions().find((item) => Number(item.value) === Number(ticketConfig.review.starStyle));
                    this.review.text = ticketConfig.review.text;

                    if (ticketConfig.review?.hasOwnProperty('qrcodeType')) {
                        this.review.qrcodeType = ticketConfig.review.qrcodeType;
                    } else {
                        //（如果服务的没刷数据兜底）如果review模块中没有qrcodeType字段(历史数据)，则根据showPart判断
                        this.review.qrcodeType = ticketConfig.review.showPart ? 1 : null;
                    }
                }
            },
            immediate: true
        },
        footerChecked(newVal) {
            //将页脚选项配置分发到各个模块
            this.defaultFooterCheckList.map((key) => {
                if (['payStatus'].includes(key)) {
                    this.$bus.$emit('updateTicketConfig', 'pay', {
                        [key]: newVal.includes(key)
                    });
                } else if (['barCode', 'orderSn', 'checkOut'].includes(key)) {
                    this.$bus.$emit('updateTicketConfig', 'footer', {
                        [key]: newVal.includes(key)
                    });
                }
            });
        },
        fileList(newVal) {
            this.receiptImageObj.imageUrl = newVal.length ? newVal[0].url : '';
        },
        receiptImageObj: {
            handler(newVal) {
                this.$bus.$emit('updateTicketConfig', 'footer', {
                    ticketImage: newVal.checked,
                    imageUrl: newVal.imageUrl,
                    imageInstructions: newVal.instructions
                });
            },
            deep: true
        },
        bottomTextObj: {
            handler(newVal) {
                this.$bus.$emit('updateTicketConfig', 'footer', {
                    bottomText: newVal.checked,
                    bottomTextInstructions: newVal.instructions
                });
            },
            deep: true
        },
        printed: {
            handler(newVal) {
                let footer = {
                    printerTime: newVal.printerTime,
                    printerName: newVal.printerName,
                    orderType: newVal.orderType
                };
                //前台
                if (this.schemeDetail.type === 1) {
                    footer.orderType = false;
                }
                this.$bus.$emit('updateTicketConfig', 'footer', footer);

                let extendJson = this.submitParams?.extendJson || {};
                extendJson.printed = newVal;
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    extendJson
                });
            },
            deep: true,
            immediate: true
        },
        bottomBlank(newVal) {
            this.$bus.$emit('updateTicketConfig', 'footer', {
                bottomBlank: newVal.value
            });
        },
        review: {
            handler(newVal) {
                this.$bus.$emit('updateTicketConfig', 'review', {
                    showPart: !!newVal.checked.length,
                    starStyle: newVal.starStyle.value,
                    text: newVal.text,
                    qrcodeType: newVal.qrcodeType
                });
            },
            deep: true
        },
        imagePercent(newVal) {
            if (newVal) {
                this.$bus.$emit('updateTicketConfig', 'footer', {
                    imagePercent: Number(newVal)
                });
            }
        }
    },
    methods: {
        reviewCheckedFun(val) {
            //取消勾选营销二维码
            if (!val.length) {
                this.review.qrcodeType = null;
            }
        },
        visibleChange(val) {
            this.contraction = val;
        },
        async toReviewSettingPage() {
            // 检查评价权限，如果没有权限则显示提示并阻止跳转
            if (!(await checkPermissionWithToast('MERCHANTPOWER_CUSTOMER_REVIEW'))) {
                return;
            }
            this.$router.push({
                path: '/review',
                query: {
                    tab: 1
                }
            });
        },
        async toPointsSettingPage() {
            // 检查营销=>积分权限，如果没有权限则显示提示并阻止跳转
            if (!(await checkPermissionWithToast('MERCHANTPOWER_MARKETING'))) {
                return;
            }
            this.$router.push({
                path: '/integral/setting'
            });
        },
        //营销二维码变动
        qrcodeTypeChangeFun(val) {
            if ([2, 3].includes(val) && this.review.text === 'Scan and Review us Online') {
                //获取积分的文案
                this.review.text = 'Scan and Get Your Rewards!';
            } else if (val === 1 && this.review.text === 'Scan and Get Your Rewards!') {
                //扫码评价的文案
                this.review.text = 'Scan and Review us Online';
            }
        },
        //图片大小的变化
        imagePercentChangeFun(val) {
            //最小不小于1
            if (val < 1 || !val) {
                this.imagePercent = 1;
            } else if (val > 100) {
                //最大不超过100
                this.imagePercent = 100;
            } else {
                this.imagePercent = val;
            }
        }
    }
};
</script>

<style></style>
