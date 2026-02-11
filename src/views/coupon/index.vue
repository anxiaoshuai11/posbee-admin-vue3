<template>
    <div class="flex-grow-1 flex-column justify-content-between">
        <div class="d-flex justify-content-between align-items-center">
            <div class="cursor-pointer" @click="goBackFun">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <h2 class="title">{{ $t('couponText') }}</h2>
            </div>

            <div class="d-flex align-items-center">
                <feather-icon icon="SettingsIcon" size="26" class="settings-icon" @click="openSettingsModal" />
                <b-button variant="primary" v-if="couponList.length > 0" @click="$refs.AddCoupon.open()">{{ $t('addCoupon') }}</b-button>
            </div>
        </div>

        <div class="default-card pb-20 mt-1 flex-grow-1 d-flex flex-column justify-content-between">
            <!-- 空状态 -->
            <div v-if="couponList.length === 0" class="d-flex align-items-center justify-content-center flex-grow-1">
                <el-empty :description="$t('couponEmptyText')" :image="require('@/assets/image/common/icon-empty.svg')" :image-size="100">
                    <b-button variant="primary" @click="openAddCouponModal">{{ $t('addCoupon') }}</b-button>
                </el-empty>
            </div>
            <!-- 有数据 -->
            <div v-if="couponList.length > 0">
                <b-table class="mt-20 ws-noWrp" v-loading="loading" :items="couponList" responsive :fields="tableColumns" show-empty primary-key="id" hover :empty-text="$t('tableNoData')">
                    <template v-slot:head(status)="data">
                        <span @click="changeTableSort">
                            {{ data.label }}
                            <i v-if="unactive" class="el-icon-d-caret ml-12 font-medium-4"></i>
                            <img v-if="!unactive" class="icon-active" src="../../assets/image/common/arrow-active.png" alt="" />
                        </span>
                    </template>
                    <template #cell(code)="{ item }">
                        <div class="mb-12" @click="$copyFun(item.code)">
                            <span class="color333 font-medium-4">{{ item.code }}</span>
                            <el-tooltip class="item" effect="dark" :content="$t('copyCouponCode')" placement="top">
                                <i class="el-icon-copy-document ml-12 font-medium-4"></i>
                            </el-tooltip>
                        </div>
                        <div>{{ discountAmoutText(item) }}</div>
                    </template>
                    <template #cell(createTime)="{ item }"></template>
                    <template #cell(userType)="{ item }">
                        <span v-if="item.userType === 1">{{ $t('allMembers') }}</span>
                        <span v-else-if="item.userType === 2">{{ $t('newMembers') }}</span>
                        <span v-else>-</span>
                    </template>
                    <template #cell(userLimitNum)="{ item }">
                        <span v-if="item.userLimitNum === 0">{{ item.userType === 2 ? '-' : $t('unLimit') }}</span>
                        <span v-else>{{ item.userLimitNum }}</span>
                    </template>
                    <template #cell(status)="{ item }">
                        <b-badge pill variant="info" v-if="isPendingActive(item)">{{ $t('toBeEffective') }}</b-badge>
                        <b-badge pill variant="success" v-if="isOngoing(item)">{{ $t('progressing') }}</b-badge>
                        <b-badge pill variant="secondary" v-if="isDisabled(item)">{{ $t('deactivated') }}</b-badge>
                        <b-badge pill variant="secondary" v-if="isEnded(item)">{{ $t('finished') }}</b-badge>
                    </template>
                    <template #cell(rule)="{ item }">
                        <div :class="{ color999: !item.pointsShareEnable }">
                            {{ item.rule }}
                        </div>
                    </template>
                    <template #cell(total)="{ item }">
                        <div>{{ item.spentStock }}/{{ item.repertoryNum }}</div>
                    </template>
                    <template #cell(operation)="{ item }">
                        <b-button v-if="showEnableButton(item)" variant="flat-primary" class="p-0 ml-24" @click="updateCoupon(item, 2)">{{ $t('enable') }}</b-button>
                        <b-button v-if="isOngoing(item)" variant="flat-primary" class="p-0 ml-24" @click="updateCoupon(item, 3)">{{ $t('deactivate') }}</b-button>
                        <b-button v-if="isPendingActive(item)" variant="flat-primary" class="p-0 ml-24" @click="couponDetail(item.couponId)">
                            {{ $t('edit') }}
                        </b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteCoupon(item)">
                            {{ $t('delete') }}
                        </b-button>
                    </template>
                </b-table>
                <Pagination :tableData="couponList" :totalRows="totalRows" @pagination="paginationFun" />
            </div>
        </div>
        <!-- 添加优惠券 -->
        <AddCoupon ref="AddCoupon" :timezoneOptions="timezoneOptions" @confirm="addCouponSubmit"></AddCoupon>
        <Modal v-model="settingsModalVisible" :title="$t('couponSetting')" width="600px" @confirm="saveSettings" @cancel="settingsModalVisible = false">
            <div class="mt-10">
                <div class="mr-10">{{ $t('showCouponOnline') }}</div>
                <b-form-radio-group class="mt-10" v-model="couponOoShowType" :options="modeOptions" />
            </div>
            <div class="couponUsageMethod">
                <div class="mr-10">{{ $t('couponUsageMethod') }}</div>
                <b-form-radio-group class="mt-10" v-model="couponUseType" :options="methodOptions" />
            </div>
        </Modal>
    </div>
</template>
<script>
import AddCoupon from '@/views/coupon/components/AddCoupon.vue';
import { coupon_list, add_coupon, update_coupon, del_coupon } from '@/api/modules/coupon.js';
import { mapState } from 'vuex';
import { get_dict } from '@/api/modules/common';
import dayjs from 'dayjs';
import i18n from '@/libs/i18n';
import { save_coupon_setting, get_pin_value } from '@/api/modules/employee';
export default {
    name: 'coupon',
    components: { AddCoupon },
    data() {
        this.modeOptions = [
            { text: i18n.t('visibleAllCustomer'), value: 1 },
            { text: i18n.t('visibleMembers'), value: 2 },
            { text: i18n.t('hiddenFromAll'), value: 3 }
        ];
        this.methodOptions = [
            { text: i18n.t('couponMemberView'), value: 1 },
            { text: i18n.t('couponCodeHidden'), value: 2 }
        ];
        return {
            // 优惠券列表
            couponList: [],
            totalRows: 0,
            loading: false,
            tableColumns: [
                { key: 'code', label: this.$t('heading') },
                { key: 'createTime', label: '' },
                { key: 'status', label: this.$t('status') },
                { key: 'lifeTime', label: this.$t('effectiveTime') },
                { key: 'userType', label: this.$t('forTheCrowd') },
                { key: 'userLimitNum', label: this.$t('userLimitNum') },
                { key: 'rule', label: this.$t('sharingRule') },
                { key: 'total', label: this.$t('usedAndTotal') },
                { key: 'operation', label: this.$t('actions') }
            ],
            pageVO: {
                pageNum: 1,
                pageSize: 10
            },
            orderBy: 'create_time desc',
            unactive: true,
            timezoneOptions: [],
            settingsModalVisible: false,
            couponOoShowType: 1,
            couponUseType: 1
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        // 是否待启用
        isPendingActive() {
            return (item) => item.status === 1;
        },
        // 是否进行中
        isOngoing() {
            return (item) => item.status === 2;
        },
        // 是否已停用
        isDisabled() {
            return (item) => item.status === 3;
        },
        // 是否已结束
        isEnded() {
            return (item) => item.status === 4;
        },
        // 显示启用按钮
        // 需要状态为待启用或已停用
        showEnableButton() {
            return (item) => this.isPendingActive(item) || this.isDisabled(item);
        }
    },
    mounted() {
        this.getCouponList();
        this.getSettings();
        get_dict({ code: 'TIME_ZONE' }).then((res) => {
            this.timezoneOptions = res.codeValue;
        });
    },
    methods: {
        paginationFun(val) {
            this.pageVO = val;
            this.getCouponList();
        },
        // 打开添加优惠券弹框
        openAddCouponModal() {
            this.$refs.AddCoupon.open();
        },
        // 检查状态
        checkoutStatus(couponList) {
            let currentTime = dayjs().valueOf();
            couponList.forEach((el) => {
                let newS = '';
                if (el.status === 3) {
                    // 已停用状态 如果到了过期时间就变为结束
                    newS = el.endTime && dayjs(currentTime).isAfter(el.endTime) ? 4 : el.status;
                } else if (el.endTime && !el.isForever) {
                    // 有结束时间且不是永久生效 且不是已停用状态
                    newS = dayjs(currentTime).isBetween(el.startTime, el.endTime) ? 2 : dayjs(currentTime).isAfter(el.endTime) ? 4 : el.status;
                } else if (el.isForever) {
                    newS = dayjs(currentTime).isAfter(el.startTime) ? 2 : el.status;
                }
                if (el.status !== newS) {
                    this.updateStatus(el.couponId, newS);
                }
            });
        },
        // 更新状态
        async updateStatus(couponId, type) {
            const res = await update_coupon({
                couponId: couponId,
                status: type
            });
        },
        // 获取优惠列表
        async getCouponList() {
            this.loading = true;
            try {
                const res = await coupon_list({
                    merchantId: this.merchantDetail.merchantId,
                    orderBy: this.orderBy,
                    ...this.pageVO
                });
                this.couponList = res.list.map((item) => {
                    item.lifeTime = this.handleLifeTime(item);
                    item.rule = item.pointsShareEnable ? this.$t('equalPoints') : this.$t('notSet');
                    return item;
                });
                this.totalRows = res.total;
                this.loading = false;
                await this.checkoutStatus(res.list);
            } catch (error) {
                this.loading = false;
            }
        },
        // 详情
        couponDetail(id) {
            this.$refs.AddCoupon.open(id);
        },
        goBackFun() {
            this.$router.go(-1);
        },
        discountAmoutText(val) {
            let str = '';
            let text = '';
            if (val.discountType === 1) {
                str =
                    val.minAmount != ''
                        ? this.langReplace(this.$t('discountAmountText'), [this.except100(val.discountAmount)]) + ' · ' + this.langReplace(this.$t('canBeUsed'), [this.except100(val.minAmount)])
                        : this.langReplace(this.$t('discountAmountText'), [this.except100(val.discountAmount)]);
            }
            if (val.discountType === 2) {
                text =
                    val.minAmount != ''
                        ? this.langReplace(this.$t('discountPercentText'), [this.formatBy100(val.discountPercent)]) + ' · ' + this.langReplace(this.$t('canBeUsed'), [this.except100(val.minAmount)])
                        : this.langReplace(this.$t('discountPercentText'), [this.formatBy100(val.discountPercent)]);
            }
            return val.discountType === 1 ? str : text;
        },
        // 添加
        addCouponSubmit(data, showSubmitLoading) {
            showSubmitLoading(true);
            add_coupon(data)
                .then((res) => {
                    this.$message.success();
                    this.$refs.AddCoupon.visible = false;
                    this.orderBy = 'create_time desc';
                    this.getCouponList();
                    this.$refs.AddCoupon.cancelFun();
                })
                .finally(() => showSubmitLoading(false));
        },
        // 处理生效时间
        handleLifeTime(item) {
            if (item.isForever === 1) {
                return Date.intlDateTimeFormat({ timestamp: item.startTime, format: 'MM/DD/YYYY hh:mm a' });
            } else {
                let startTime = Date.intlDateTimeFormat({ timestamp: item.startTime, format: 'MM/DD/YYYY hh:mm a' });
                let endTime = Date.intlDateTimeFormat({ timestamp: item.endTime, format: 'MM/DD/YYYY hh:mm a' });
                return `${startTime}  ${this.$t('to')}  ${endTime}`;
            }
        },
        // 更新
        updateCoupon(item, type) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: type === 2 ? this.langReplace(this.$t('enableTips'), [item.code]) : this.langReplace(this.$t('stopCouponTips'), [item.code]),
                content: type === 2 ? this.$t('enableTipsText') : this.$t('stopCouponTipsText'),
                confirmText: type === 2 ? this.$t('activation') : this.$t('deactivate'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    update_coupon({
                        couponId: item.couponId,
                        status: type
                    })
                        .then((res) => {
                            hideModal();
                            this.$message.success();
                            this.getCouponList();
                        })
                        .finally(() => showSubmitLoading(false));
                }
            });
        },
        deleteCoupon(item) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: this.langReplace(this.$t('delCouponTips'), [item.code]),
                content: this.langReplace(this.$t('delCouponTipsText'), [item.code]),
                confirmText: this.$t('delete'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    del_coupon(item.couponId)
                        .then((res) => {
                            hideModal();
                            this.$message.success();
                            if (this.couponList.length === 1 && this.pageVO.pageNum > 1) {
                                this.pageVO.pageNum--;
                            }
                            this.getCouponList();
                        })
                        .finally(() => showSubmitLoading(false));
                }
            });
        },
        changeTableSort() {
            this.orderBy = 'status';
            this.unactive = false;
            this.getCouponList();
        },
        openSettingsModal() {
            this.settingsModalVisible = true;
        },
        saveSettings() {
            save_coupon_setting({
                couponOoShowType: this.couponOoShowType,
                couponUseType: this.couponUseType,
                merchantId: this.merchantDetail.merchantId
            }).then((res) => {
                this.$message.success();
                this.getSettings();
                this.settingsModalVisible = false;
            });
        },
        getSettings() {
            get_pin_value({
                merchantId: this.merchantDetail.merchantId
            }).then((res) => {
                this.couponOoShowType = res.couponOoShowType;
                this.couponUseType = res.couponUseType;
            });
        }
    }
};
</script>
<style scoped lang="scss">
.cursor-pointer {
    display: flex;

    .title {
        font-weight: bold;
        margin-top: 5px;
        font-size: 24px;
    }
}

.icon-active {
    width: 32px;
    height: 24px;
    margin-left: 6px;
}

.settings-icon {
    color: #333333;
    margin-right: 30px;
    cursor: pointer;
}
.couponUsageMethod {
    margin-top: 50px;
}
</style>
