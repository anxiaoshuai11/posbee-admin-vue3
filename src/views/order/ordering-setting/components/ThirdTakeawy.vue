<template>
    <div class="default-card p-sm-32 p-xs-28 p-40" style="padding-top: 10px">
        <div v-if="funSwitch.thirdParty">
            <el-alert style="margin-bottom: 10px" :title="$t('closeThirdShopDesc')" type="warning" :closable="false"></el-alert>
            <div class="common-box">
                <LineTitle :title="$t('menuPush')"></LineTitle>
                <b-button style="margin: 20px 0" variant="primary" @click="saveAutoAccept">{{ $t('immediateUpdateMenu') }}</b-button>
                <div class="color999">{{ $t('menuPushTips') }}</div>
            </div>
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
                                <span class="color695AFF" @click="copyMethods(item.orderUrl)">{{ $t('copy') }}</span>
                            </div>
                        </div>
                    </div>
                    <div v-if="item.channelLinkId" @click="test">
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
        </div>
        <el-empty :image-size="200" :description="$t('thirdTakewayEmptyTips')"></el-empty>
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
import { pushMeal, getMerchantThirdPartyChannel, thirdSetting } from '@/api/modules/order';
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
            currenItem: {}
        };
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
    },
    methods: {
        getThirdList() {
            getMerchantThirdPartyChannel({
                merchantId: this.userInfo.merchantId
            }).then((data) => {
                const { channelLinkList, locationId } = data;
                this.thirdTakeAwayList = channelLinkList;
                this.locationId = locationId;
            });
        },
        copyMethods(url) {
            this.$copyText(url)
                .then(() => {
                    this.$message.success(this.$t('copySuccess'));
                })
                .catch((err) => {
                    this.$message.error(this.$t('copyFailed'));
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
            thirdSetting({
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
            pushMeal({ merchantId: this.userInfo.merchantId }).then((res) => {
                this.$message.success();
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
}
</style>
