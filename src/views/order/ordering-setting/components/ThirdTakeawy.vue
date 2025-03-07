<template>
    <div class="default-card p-sm-32 p-xs-28 p-40" style="padding-top: 10px">
        <div v-if="funSwitch.thirdParty">
            <el-alert style="margin-bottom: 10px" :title="$t('closeThirdShopDesc')" type="warning" :closable="false"></el-alert>
            <!-- 菜单推送 -->
            <div class="common-box">
                <LineTitle :title="$t('menuPush')"></LineTitle>
                <b-button style="margin: 20px 0" variant="primary" @click="saveAutoAccept">{{ $t('immediateUpdateMenu') }}</b-button>
                <div class="color999">{{ $t('menuPushTips') }}</div>
            </div>
            <!-- 渠道列表 -->
            <div class="common-box" v-for="(item, index) in thirdTakeAwayList" :key="index">
                <div class="flex-bt">
                    <div class="img-box">
                        <div class="flex-column" v-if="item.channelLinkId">
                            <div>
                                <span class="mr-12 co-title">{{ item.platformName }}</span>
                                <el-tag class="mr-12" size="small" type="info" effect="plain">{{ $t('yetBind') }}</el-tag>
                                <el-tag size="small" v-show="!item.isBusy" type="success" effect="plain">
                                    <i class="el-icon-s-shop"></i>
                                    {{ $t('opening') }}
                                </el-tag>
                                <el-tag size="small" v-show="item.isBusy" type="danger" effect="plain">
                                    <i class="el-icon-s-release"></i>
                                    {{ $t('stopBusines') }}
                                </el-tag>
                            </div>
                            <span class="color999 mt-8">Channel Link ID： {{ item.channelLinkId }}</span>
                            <div class="mt-8" v-show="item.orderUrl">
                                <span class="color695AFF mr-8" @click="openCheckInUrl(item.orderUrl)">{{ item.orderUrl }}</span>
                                <span class="color695AFF" @click="$copyFun(item.orderUrl)">{{ $t('copy') }}</span>
                            </div>
                        </div>
                    </div>
                    <div v-if="item.channelLinkId">
                        <el-button
                            type="danger"
                            v-show="!item.isBusy"
                            plain
                            @click="
                                dialogShow = true;
                                currenItem = item;
                            "
                        >
                            {{ $t('closeImmediately') }}
                        </el-button>
                        <el-button type="primary" v-show="item.isBusy" @click="thirdSettings(item)">{{ $t('recoverBusiness') }}</el-button>
                    </div>
                </div>
            </div>

            <!-- 订单通知 -->
            <div>
                <LineTitle :title="$t('orderNotice')"></LineTitle>
                <div class="common-box mt-16">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center justify-content-between">
                            <span class="mr-1">{{ $t('noticeCancelOrder.title') }}</span>
                            <b-form-checkbox disabled v-model="yes" switch></b-form-checkbox>
                        </div>
                        <div class="d-flex align-items-center">
                            <b-form-checkbox disabled v-model="yes" class="mr-40">{{ $t('voicePhone') }}</b-form-checkbox>
                            <b-form-checkbox disabled v-model="yes" class="mr-40">{{ $t('SMS') }}</b-form-checkbox>
                            <b-form-checkbox disabled v-model="yes" class="mr-20">{{ $t('email') }}</b-form-checkbox>
                        </div>
                    </div>
                    <div class="mt-16 color999">
                        {{ $t('noticeCancelOrder.desc') }}
                    </div>
                </div>
                <div class="common-box mt-16">
                    <div class="color999">{{ $t('notificationMethods') }}：</div>
                    <div class="notice-method">
                        <span>{{ $t('voicePhone') }}</span>
                        <addTags @confirm="(val) => addTags('noticeCallPhone', val)" :datas="noticeMethods.noticeCallPhone" />
                    </div>
                    <div class="notice-method">
                        <span>{{ $t('SMS') }}</span>
                        <addTags @confirm="(val) => addTags('noticeMobile', val)" :datas="noticeMethods.noticeMobile" />
                    </div>
                    <div class="notice-method">
                        <span>{{ $t('email') }}</span>
                        <addTags isEmail @confirm="(val) => addTags('noticeEmail', val)" :datas="noticeMethods.noticeEmail" />
                    </div>
                </div>
            </div>
        </div>
        <el-empty v-else :image-size="200" :description="$t('thirdTakewayEmptyTips')"></el-empty>
        <!-- 关店设置 -->
        <Modal v-model="dialogShow" :title="$t('closeSet')" size="lg" :confirm-text="$t('closeCheck')" @confirm="submitFun" @cancel="dialogShow = false">
            <el-form :model="ruleForm" :rules="rules" ref="ruleForm" label-width="100px" class="demo-ruleForm" label-position="top">
                <el-form-item :label="$t('closePopReason')" prop="resource">
                    <el-radio-group v-model="ruleForm.resource">
                        <el-radio class="mt-20 mb-32" :label="$t('closeReason1')">{{ $t('closeReason1') }}</el-radio>
                        <el-radio class="mb-32" :label="$t('closeReason2')">{{ $t('closeReason2') }}</el-radio>
                        <el-radio class="mb-32" :label="$t('closeReason3')">{{ $t('closeReason3') }}</el-radio>
                        <el-radio class="mb-20" :label="$t('closeReason4')">{{ $t('closeReason4') }}</el-radio>
                    </el-radio-group>
                </el-form-item>
            </el-form>
        </Modal>

        <!-- 密码验证 -->
        <PswAuthModal ref="PswAuthModal" @onSuccess="checkPswSuccessFun"></PswAuthModal>
    </div>
</template>
<script>
import { push_meal, get_merchant_third_party_channel, third_setting, third_setting_cancel, get_third_setting_cancel } from '@/api/modules/order';
import addTags from './addTags';
import { mapState } from 'vuex';
export default {
    data() {
        return {
            dialogShow: false,
            takeOrdersMethodsOptions: [
                { text: this.$t('autoAccess'), value: 1 },
                { text: this.$t('notAutoAccess'), value: 0 }
            ],
            autoAccept: 1,
            locationId: '',
            thirdTakeAwayList: [],
            yes: true,
            ruleForm: {
                resource: ''
            },
            rules: {
                resource: [
                    {
                        required: true,
                        message: this.$t('closePopReason')
                    }
                ]
            },
            currenItem: {},
            noticeMethods: {
                noticeCallPhone: [],
                noticeMobile: [],
                noticeEmail: []
            }
        };
    },
    components: {
        addTags
    },
    props: {
        funSwitch: {
            type: Object,
            default: {}
        }
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    mounted() {
        this.getThirdList();
        this.getThirdCancel();
    },
    methods: {
        getThirdList() {
            get_merchant_third_party_channel({
                merchantId: this.userInfo.merchantId
            }).then((data) => {
                if (data) {
                    const { channelLinkList, locationId } = data;
                    this.thirdTakeAwayList = channelLinkList;
                    this.locationId = locationId;
                }
            });
        },
        getThirdCancel() {
            // 三方外卖取消
            get_third_setting_cancel({
                merchantId: this.userInfo.merchantId
            }).then((data) => {
                if (data) {
                    const { noticeCallPhone, noticeMobile, noticeEmail } = data;
                    this.noticeMethods = {
                        noticeCallPhone: noticeCallPhone ? JSON.parse(noticeCallPhone).map((item) => item.mobile) : [],
                        noticeMobile: noticeMobile ? JSON.parse(noticeMobile).map((item) => item.mobile) : [],
                        noticeEmail: noticeEmail ? JSON.parse(noticeEmail).map((item) => item.email) : []
                    };
                }
            });
        },
        openCheckInUrl(url) {
            window.open(url, '_blank');
        },
        submitFun() {
            this.$refs['ruleForm'].validate((valid) => {
                if (valid) {
                    this.$refs.PswAuthModal.visible = true;
                } else {
                    return false;
                }
            });
        },
        thirdSettings(item) {
            const third = item ? item : this.currenItem;
            third_setting({
                channelLinkIds: [third.channelLinkId],
                locationId: this.locationId,
                reason: this.ruleForm.resource,
                isBusy: third.isBusy ? 0 : 1,
                merchantId: this.userInfo.merchantId
            }).then((res) => {
                const findIndex = this.thirdTakeAwayList.findIndex((it) => it == third);
                this.$set(this.thirdTakeAwayList[findIndex], 'isBusy', third.isBusy ? 0 : 1);
            });
        },
        checkPswSuccessFun() {
            this.thirdSettings();
            this.dialogShow = false;
        },
        saveAutoAccept() {
            push_meal({ merchantId: this.userInfo.merchantId }).then((res) => {
                this.$message.success();
            });
        },
        addTags(type, val) {
            const params = {
                merchantId: this.userInfo.merchantId,
                [type]: JSON.stringify(val.map((item) => ({ [type == 'noticeEmail' ? 'email' : 'mobile']: item })))
            };
            third_setting_cancel(params)
                .then((res) => {
                    this.$message.success();
                })
                .catch(() => {
                    this.$message.error();
                    this.getThirdCancel();
                });
        }
    }
};
</script>
<style lang="scss" scoped>
::v-deep .el-radio {
    display: block;
}
.common-box {
    padding: 20px 30px;
    border: 1px solid #ededed;
    border-radius: 10px;
    margin-bottom: 15px;
    .co-title {
        font-size: 16px;
        font-weight: bold;
    }
    .flex-bt {
        align-items: center;
        .img-box {
            display: flex;
            img {
                width: 6rem;
                height: 6rem;
                margin-right: 2rem;
            }
            .color695AFF {
                cursor: pointer;
            }
        }
    }

    .notice-method {
        display: flex;
        align-items: center;
        padding: 20px 0;
        border-bottom: 1px solid #ededed;
        span {
            display: inline-block;
            width: 130px;
        }
    }
}
</style>
