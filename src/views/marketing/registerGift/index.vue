<template>
    <div class="register-gift">
        <div class="w-100">
            <SubTitle :title="$t('welcomeGiftNewMembers')"></SubTitle>
        </div>
        <div class="ml-20">
            <!-- 注册送券 A -->
            <div class="mb-20 d-flex justify-content-between">
                <span class="fw-700 fs-20">{{ $t('welcomeCouponA') }}</span>
                <b-form-checkbox class="ml-1" v-model="formA.status" name="check-button" switch inline></b-form-checkbox>
            </div>
            <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
                <validation-observer class="formWrp" ref="formA" tag="form">
                    <div class="d-flex">
                        <div class="mr-40">
                            <div class="title">
                                {{ $t('discountPrice') }}
                            </div>
                            <div class="bformgroup">
                                <div
                                    class="bformradio"
                                    :class="{
                                        active: formA.discountType === item.value
                                    }"
                                    v-for="(item, index) in discountTypeOptions"
                                    :key="index"
                                    @click="changeDiscountType(item, 'formA')"
                                >
                                    {{ item.text }}
                                </div>
                            </div>
                        </div>
                        <!--折扣额-->
                        <div v-if="formA.discountType == 1">
                            <div class="title">
                                {{ $t('discountPrice') }}
                            </div>
                            <div class="d-flex">
                                <validation-provider #default="{ errors }" :name="$t('discountPrice')" rules="required">
                                    <b-input-group prepend="$">
                                        <b-form-input v-model="formA.discountAmount" @input="(val) => priceInputFun(val, 'formA', 'discountAmount')"></b-form-input>
                                    </b-input-group>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                                <div class="ml-12 d-flex align-items-center">
                                    <span class="mr-8">{{ $t('recommend') }}</span>
                                    <b-button variant="primary" class="mr-8 px-8" v-for="(item, index) in recommendArr1" :key="index" @click="formA.discountAmount = item">${{ item }}</b-button>
                                </div>
                            </div>
                        </div>
                        <!-- 折扣比例-->
                        <div v-if="formA.discountType == 2">
                            <div class="title">
                                {{ $t('discountRatio') }}
                            </div>
                            <div class="d-flex">
                                <validation-provider #default="{ errors }" :name="$t('discountRatio')" rules="required|between:0,100">
                                    <b-input-group append="%">
                                        <b-form-input v-model="formA.discountPercent" @input="(val) => priceInputFun(val, 'formA', 'discountPercent')"></b-form-input>
                                    </b-input-group>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                                <div class="ml-12 d-flex align-items-center">
                                    <span class="mr-8">{{ $t('recommend') }}</span>
                                    <b-button variant="primary" class="mr-8 px-8" v-for="(item, index) in recommendArr2" :key="index" @click="formA.discountPercent = item">{{ item }}%</b-button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- 起止日期 -->
                    <div class="d-flex align-items-center mt-16">
                        <validation-provider #default="{ errors }" :name="$t('startDate')" rules="required">
                            <div class="mr-40">
                                <div>{{ $t('startDate') }}</div>
                                <el-date-picker v-model="formA.startTime" type="date" :placeholder="$t('position.prepareDate')"></el-date-picker>
                            </div>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        <div>
                            <div>{{ $t('endDate') }}</div>
                            <div class="d-flex align-items-center">
                                <el-date-picker v-model="formA.endTime" type="date" :placeholder="$t('position.prepareDate')" :disabled="formA.isForever"></el-date-picker>
                                <b-form-checkbox v-model="formA.isForever" class="ml-20">{{ $t('alwayValid') }}</b-form-checkbox>
                            </div>
                        </div>
                    </div>
                    <!--最低购买要求-->
                    <div class="mt-20">
                        <div class="title">{{ $t('minConsumption') }}</div>
                        <b-form-group v-slot="{ ariaDescribedby }">
                            <b-form-radio-group v-model="formA.purchaseType" :aria-describedby="ariaDescribedby" name="radios-stacked" stacked @change="(val) => minAmountChange(val, 'formA')">
                                <b-form-radio value="1">{{ $t('noRequirement') }}</b-form-radio>
                                <validation-provider #default="{ errors }" :name="$t('minConsumption')" :rules="{ required: formA.purchaseType == 2 }">
                                    <div class="mt-12 d-flex align-items-center">
                                        <b-form-radio value="2"></b-form-radio>
                                        <div class="text-nowrap">
                                            {{ $t('priceReaches') }}
                                        </div>
                                        <b-input-group prepend="$" class="w-120 mx-8">
                                            <b-form-input v-model="formA.minAmount" @input="(val) => priceInputFun(val, 'formA', 'minAmount')"></b-form-input>
                                        </b-input-group>
                                        <div class="text-nowrap">{{ $t('addCouponAboutlang') }}</div>
                                    </div>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </b-form-radio-group>
                        </b-form-group>
                    </div>
                    <SubmitButton class="mt-20" :loading="formA.submitLoading" :text="$t('saveAndPublish')" @click="submit('formA')" />
                </validation-observer>
            </div>
            <div class="my-40 line"></div>
            <!-- 注册送券 B -->
            <div class="mb-20 d-flex justify-content-between">
                <span class="fw-700 fs-20">{{ $t('welcomeCouponB') }}</span>
                <b-form-checkbox class="ml-1" v-model="formB.status" name="check-button" switch inline></b-form-checkbox>
            </div>
            <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
                <validation-observer class="formWrp" ref="formB" tag="form">
                    <div class="d-flex">
                        <div class="mr-40">
                            <div class="title">
                                {{ $t('discountPrice') }}
                            </div>
                            <div class="bformgroup">
                                <div
                                    class="bformradio"
                                    :class="{
                                        active: formB.discountType === item.value
                                    }"
                                    v-for="(item, index) in discountTypeOptions"
                                    :key="index"
                                    @click="changeDiscountType(item, 'formB')"
                                >
                                    {{ item.text }}
                                </div>
                            </div>
                        </div>
                        <!--折扣额-->
                        <div v-if="formB.discountType == 1">
                            <div class="title">
                                {{ $t('discountPrice') }}
                            </div>
                            <div class="d-flex">
                                <validation-provider #default="{ errors }" :name="$t('discountPrice')" rules="required">
                                    <b-input-group prepend="$">
                                        <b-form-input v-model="formB.discountAmount" @input="(val) => priceInputFun(val, 'formB', 'discountAmount')"></b-form-input>
                                    </b-input-group>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                                <div class="ml-12 d-flex align-items-center">
                                    <span class="mr-8">{{ $t('recommend') }}</span>
                                    <b-button variant="primary" class="mr-8 px-8" v-for="(item, index) in recommendArr1" :key="index" @click="formB.discountAmount = item">${{ item }}</b-button>
                                </div>
                            </div>
                        </div>
                        <!-- 折扣比例-->
                        <div v-if="formB.discountType == 2">
                            <div class="title">
                                {{ $t('discountRatio') }}
                            </div>
                            <div class="d-flex">
                                <validation-provider #default="{ errors }" :name="$t('discountRatio')" rules="required|between:0,100">
                                    <b-input-group append="%">
                                        <b-form-input v-model="formB.discountPercent" @input="(val) => priceInputFun(val, 'formB', 'discountPercent')"></b-form-input>
                                    </b-input-group>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                                <div class="ml-12 d-flex align-items-center">
                                    <span class="mr-8">{{ $t('recommend') }}</span>
                                    <b-button variant="primary" class="mr-8 px-8" v-for="(item, index) in recommendArr2" :key="index" @click="formB.discountPercent = item">{{ item }}%</b-button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- 起止日期 -->
                    <div class="d-flex align-items-center mt-16">
                        <validation-provider #default="{ errors }" :name="$t('startDate')" rules="required">
                            <div class="mr-40">
                                <div>{{ $t('startDate') }}</div>

                                <el-date-picker v-model="formB.startTime" type="date" :placeholder="$t('position.prepareDate')"></el-date-picker>
                            </div>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        <div>
                            <div>{{ $t('endDate') }}</div>
                            <div class="d-flex align-items-center">
                                <el-date-picker v-model="formB.endTime" type="date" :placeholder="$t('position.prepareDate')" :disabled="formB.isForever"></el-date-picker>
                                <b-form-checkbox v-model="formB.isForever" class="ml-20">{{ $t('alwayValid') }}</b-form-checkbox>
                            </div>
                        </div>
                    </div>
                    <!--最低购买要求-->
                    <div class="mt-20">
                        <div class="title">{{ $t('minConsumption') }}</div>
                        <b-form-group v-slot="{ ariaDescribedby }">
                            <b-form-radio-group v-model="formB.purchaseType" :aria-describedby="ariaDescribedby" name="radios-stacked" stacked @change="(val) => minAmountChange(val, 'formB')">
                                <b-form-radio value="1">{{ $t('noRequirement') }}</b-form-radio>
                                <validation-provider #default="{ errors }" :name="$t('minConsumption')" :rules="{ required: formB.purchaseType == 2 }">
                                    <div class="mt-12 d-flex align-items-center">
                                        <b-form-radio value="2"></b-form-radio>
                                        <div class="text-nowrap">
                                            {{ $t('priceReaches') }}
                                        </div>
                                        <b-input-group prepend="$" class="w-120 mx-8">
                                            <b-form-input v-model="formB.minAmount" @input="(val) => priceInputFun(val, 'formB', 'minAmount')"></b-form-input>
                                        </b-input-group>
                                        <div class="text-nowrap">{{ $t('addCouponAboutlang') }}</div>
                                    </div>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </b-form-radio-group>
                        </b-form-group>
                    </div>
                    <SubmitButton :loading="formB.submitLoading" :text="$t('saveAndPublish')" @click="submit('formB')" />
                </validation-observer>
            </div>
            <!-- 会员礼宣传海报（登录前） -->
            <div class="my-40 line"></div>
            <div>
                <div class="mb-20 d-flex justify-content-between">
                    <span class="fw-700 fs-20">{{ $t('promoBanneraTitle') }}</span>
                    <b-form-checkbox class="ml-1" v-model="formC.giftPromoBannerEnable" name="check-button" switch inline></b-form-checkbox>
                </div>
                <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center">
                            <span class="mr-10">{{ $t('uploadPic') }}</span>

                            <PUpload class="meal-img d-flex" :limit="1" :fileList.sync="fileList" cropper showMeal :cropperOptions="cropperOptions">
                                <div slot="description" class="color999 ml-20 d-flex align-items-center w-200">
                                    {{ $t('mealImgFormat') }}
                                </div>
                            </PUpload>
                        </div>
                        <span class="preview-text" @click="showPreviewFun">{{ $t('previewQr') }}</span>
                    </div>
                    <div class="d-flex my-20">
                        <span class="mr-20">{{ $t('displayPosition') }}</span>
                        <b-form-radio-group v-model="formC.giftPromoBannerPosition" name="radios-inline">
                            <b-form-radio v-for="(item, index) in positionArr" :value="item.id" :key="index">{{ item.label }}</b-form-radio>
                        </b-form-radio-group>
                    </div>
                    <SubmitButton :loading="formC.submitLoading" :text="$t('saveAndPublish')" @click="submitBanner('formC')" />
                    <div class="preview-box" v-show="showPreview" @click="showPreview = false">
                        <div class="preview-bg" @click.stop>
                            <img class="preview-banner" :src="previewImg" alt="" />
                            <img class="preview-cancel" src="@/assets/images/marketing/cancel-icon.svg" alt="" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import { coupon_list_member, add_coupon } from '@/api/modules/coupon.js';
import { online_setting_get, order_online_base_post } from '@/api/modules/order';
import { priceLimit } from '@/utils/validators';
import dayjs from 'dayjs';
import { mapState } from 'vuex';
export default {
    data() {
        return {
            //优惠券A
            formA: {
                code: 'GiftA',
                userType: 3,
                couponId: null,
                status: false,
                discountType: 1,
                discountAmount: '',
                discountPercent: '',
                startTime: Date.zoneDate().valueOf(),
                endTime: '',
                purchaseType: 1,
                minAmount: '',
                isForever: true,
                userLimitNum: 1,
                submitLoading: false,
                repertoryNum: 999999
            },
            //优惠券B
            formB: {
                code: 'GiftB',
                userType: 3,
                couponId: null,
                status: false,
                discountType: 2,
                discountAmount: '',
                discountPercent: '',
                startTime: Date.zoneDate().valueOf(),
                endTime: '',
                purchaseType: 1,
                minAmount: '',
                isForever: true,
                userLimitNum: 1,
                submitLoading: false,
                repertoryNum: 999999
            },
            //banner
            formC: {
                giftPromoBannerEnable: 0,
                giftPromoBannerPosition: 1,
                submitLoading: false
            },
            discountTypeOptions: [
                { text: this.$t('fixedAmount'), value: 1 },
                { text: this.$t('percentage'), value: 2 }
            ],
            //推荐折扣率
            recommendArr1: [3, 5, 10],
            recommendArr2: [20, 30, 50],
            positionArr: [
                { id: 1, label: this.$t('onlineOrdeMenu') },
                { id: 2, label: this.$t('onlineOrderCheckout') },
                { id: 3, label: this.$t('bothAbove') }
            ],
            showPreview: false,
            previewImg: require('@/assets/images/marketing/preview-banner.svg'),
            uploadLoading: false,
            fileList: [],
            cropperOptions: {
                centerBox: true,
                fixed: true,
                fixedNumber: [1, 1],
                infoTrue: true,
                full: true
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        fileList(newVal) {
            this.previewImg = newVal[0]?.url || require('@/assets/images/marketing/preview-banner.svg');
        }
    },
    mounted() {
        this.getCouponListMember();
        this.getBanner();
    },
    methods: {
        //获取数据
        getCouponListMember() {
            let params = {
                merchantId: this.merchantDetail.merchantId
            };
            coupon_list_member(params).then((res) => {
                res.forEach((item) => {
                    if (item.code === 'GiftA') {
                        this.formA.couponId = item.couponId;
                        this.formA.isForever = item.isForever === 1;
                        this.formA.status = item.status === 2;
                        this.formA.startTime = Date.intlDateTimeFormat({ timestamp: item.startTime, format: 'MM/DD/YYYY hh:mm a' });
                        this.formA.endTime = Date.intlDateTimeFormat({ timestamp: item.endTime, format: 'MM/DD/YYYY hh:mm a' });
                        this.formA.discountPercent = this.formatBy100(item.discountPercent);
                        this.formA.discountAmount = this.except100(item.discountAmount);
                        this.formA.minAmount = this.except100(item.minAmount);
                        this.formA.purchaseType = item.purchaseType;
                        this.formA.discountType = item.discountType;
                        this.formA.repertoryNum = item.repertoryNum;
                    }
                    if (item.code === 'GiftB') {
                        this.formB.couponId = item.couponId;
                        this.formB.isForever = item.isForever === 1;
                        this.formB.status = item.status === 2;
                        this.formB.startTime = Date.intlDateTimeFormat({ timestamp: item.startTime, format: 'MM/DD/YYYY hh:mm a' });
                        this.formB.endTime = Date.intlDateTimeFormat({ timestamp: item.endTime, format: 'MM/DD/YYYY hh:mm a' });
                        this.formB.discountPercent = this.formatBy100(item.discountPercent);
                        this.formB.discountAmount = this.except100(item.discountAmount);
                        this.formB.minAmount = this.except100(item.minAmount);
                        this.formB.purchaseType = item.purchaseType;
                        this.formB.discountType = item.discountType;
                        this.formB.repertoryNum = item.repertoryNum;
                    }
                });
            });
        },
        submit(formName) {
            const formMap = {
                formA: this.formA,
                formB: this.formB
                // 以后要扩展 C、D 也直接在这里加就行
            };
            this.$refs[formName].validate().then((success) => {
                if (!success) {
                    return;
                }
                // 转为时间戳
                let startTime = Date.localTimeFormat(formMap[formName].startTime, 'MM/DD/YYYY');
                let STimeZone = Date.convertToTimeStringInTimezone({ timeString: `${startTime} 00:00:00`, format: 'MM/DD/YYYY hh:mm A' });
                let ETimeZone = null;
                if (formMap[formName].endTime) {
                    let endTime = Date.localTimeFormat(formMap[formName].endTime, 'MM/DD/YYYY');

                    ETimeZone = Date.convertToTimeStringInTimezone({ timeString: `${endTime} 23:59:59`, format: 'MM/DD/YYYY hh:mm A' });
                }
                if (!dayjs(ETimeZone).isAfter(STimeZone) && !formMap[formName].isForever) {
                    this.$message.error(this.$t('startTimeAfterEndTime'));
                    return;
                }
                formMap[formName].startTime = STimeZone;
                formMap[formName].endTime = formMap[formName].isForever ? null : ETimeZone;
                const { discountAmount, discountPercent, minAmount, status, submitLoading, ...form } = formMap[formName];

                const params = {
                    merchantId: this.merchantDetail.merchantId,
                    ...form,
                    isForever: formMap[formName].isForever ? 1 : 0,
                    status: formMap[formName].status ? 2 : 3,
                    minAmount: this.formatBy100(Number(minAmount)),
                    [formMap[formName].discountType == 1 ? 'discountAmount' : 'discountPercent']:
                        formMap[formName].discountType == 1 ? this.formatBy100(Number(discountAmount)) : this.except100(Number(discountPercent))
                };
                formMap[formName].submitLoading = true;
                add_coupon(params)
                    .then((res) => {
                        this.$message.success();
                        this.getCouponListMember();
                    })
                    .finally(() => (formMap[formName].submitLoading = false));
            });
        },
        //获取banner
        getBanner() {
            online_setting_get({ merchantId: this.merchantDetail.merchantId }).then((res) => {
                this.formC.giftPromoBannerEnable = res.onlineOrderBaseSettingVO.giftPromoBannerEnable ? true : false;

                this.formC.giftPromoBannerPosition = res.onlineOrderBaseSettingVO.giftPromoBannerPosition;
                if (res.onlineOrderBaseSettingVO.giftPromoBannerImg) {
                    this.previewImg = res.onlineOrderBaseSettingVO.giftPromoBannerImg;
                    this.fileList = [
                        {
                            name: '',
                            url: res.onlineOrderBaseSettingVO.giftPromoBannerImg
                        }
                    ];
                }
            });
        },
        //保存banner
        submitBanner() {
            if (!this.fileList[0]?.url) {
                this.$message.error(this.$t('pleaseUploadImg'));
                return;
            }
            let params = {
                merchantId: this.merchantDetail.merchantId,
                giftPromoBannerEnable: this.formC.giftPromoBannerEnable ? 1 : 0,
                giftPromoBannerImg: this.fileList[0]?.url,
                giftPromoBannerPosition: this.formC.giftPromoBannerPosition
            };
            this.formC.submitLoading = true;
            order_online_base_post(params)
                .then((res) => {
                    this.$message.success();
                })
                .finally(() => {
                    this.formC.submitLoading = false;
                });
        },
        showPreviewFun() {
            this.showPreview = !this.showPreview;
        },
        changeDiscountType(item, formName) {
            const formMap = {
                formA: this.formA,
                formB: this.formB
                // 以后要扩展 C、D 也直接在这里加就行
            };
            formMap[formName].discountType = item.value;
        },
        priceInputFun(value, formName, keyName) {
            this.$nextTick(() => {
                const formMap = {
                    formA: this.formA,
                    formB: this.formB
                    // 以后要扩展 C、D 也直接在这里加就行
                };
                //只能输入数字和小数
                formMap[formName][keyName] = priceLimit(value);
            });
        },
        minAmountChange(val, formName) {
            if (val == 1) {
                const formMap = {
                    formA: this.formA,
                    formB: this.formB
                    // 以后要扩展 C、D 也直接在这里加就行
                };
                formMap[formName].minAmount = '';
            }
        }
    }
};
</script>
<style lang="scss" scoped>
.title {
    margin-bottom: 0.5rem;
    color: #333333;
    font-weight: bold;
    font-size: 1.4rem;
}
.bformgroup {
    width: 300px;
    height: 40px;
    display: flex;
    border: 1px solid #7367f0;
    border-radius: 8px;
    text-align: center;
    line-height: 40px;
    color: #7367f0;
    overflow: hidden;

    .bformradio {
        width: 150px;
    }

    .active {
        color: #fff;
        background-color: #695aff;
    }
}
.flex-box {
    display: flex;
    align-items: center;
}
.file-item {
    display: flex;
    align-items: center;
    margin-bottom: 5px;

    .file-name {
        color: #333;
        margin-right: 10px;
        font-size: 14px;
    }

    .delete-link {
        color: #8b5cf6;
        cursor: pointer;
        font-size: 14px;
        text-decoration: underline;

        &:hover {
            color: #7c3aed;
        }
    }
}

.preview-text {
    cursor: pointer;
    color: #695aff;
}

.preview-box {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1100;
    .preview-bg {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        width: 280px;
        height: 498px;
        background-image: url('~@/assets/images/marketing/preview-bg.svg');
        background-repeat: no-repeat; /* 不平铺 */
        background-size: cover; /* 填满容器，保持比例，多余部分裁剪 */
        background-position: center; /* 居中显示 */

        .preview-banner {
            width: 240px;
            height: 240px;
            border-radius: 10px;
        }
        .preview-cancel {
            margin-top: 10px;
            width: 24px;
            height: 24px;
        }
    }
}
</style>
