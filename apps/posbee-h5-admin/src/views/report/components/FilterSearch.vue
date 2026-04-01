<template>
    <div class="filter-search" :class="selectionShow || showContent ? 'fixedIt' : ''">
        <!-- pc -->
        <el-form inline label-position="top" label-width="140px" class="pc-filter">
            <el-form-item :label="$t('dayTime')" class="formItemNone">
                <ShortcutDatePicker
                    ref="shortcutDatePicker"
                    :shortValue.sync="searchParams.shortValue"
                    :date-picker.sync="searchParams.datePicker"
                    :shortcuts="searchParams.shortcuts"
                    :disabledDays="searchParams.disabledDays"
                    @shortChange="shortChange"
                    @changeTime="handleTimeChange"
                />
            </el-form-item>
            <el-form-item :label="$t('orderWay')" class="formItemNone" v-if="searchParams.orderWay">
                <p-select class="mb-16 w-full" v-model="searchParams.orderWay" multiple collapse-tags @change="changeOrderWay">
                    <p-option v-for="item in orderWayList" :key="item.value" :label="item.label" :value="item.value"></p-option>
                </p-select>
            </el-form-item>
            <el-form-item :label="$t('eatWay')" class="formItemNone">
                <p-select class="mb-16 w-full" v-model="searchParams.mealType" multiple collapse-tags adaptive-collapse just-one @change="changeMealType">
                    <p-option v-for="item in mealTypeOPtions" :key="item.value" :label="item.label" :value="item.value"></p-option>
                </p-select>
            </el-form-item>
            <!-- 异常报表的操作人筛选 -->
            <el-form-item :label="$t('operator')" class="formItemNone" v-if="typeName === 'AbnormalReport' && searchParams.hasOwnProperty('operatorId')">
                <p-select class="mb-16 w-full" v-model="searchParams.operatorId">
                    <p-option v-for="(item, index) in abnormalOperatorList" :key="index" :label="item.nickName" :value="item.accountId"></p-option>
                </p-select>
            </el-form-item>
            <!-- 异常报表的授权人筛选 -->
            <el-form-item :label="$t('authorizer')" class="formItemNone" v-if="typeName === 'AbnormalReport' && searchParams.hasOwnProperty('authorizedUserId')">
                <p-select class="mb-16 w-full" v-model="searchParams.authorizedUserId">
                    <p-option v-for="(item, index) in abnormalAuthorizerList" :key="index" :label="item.nickName" :value="item.accountId"></p-option>
                </p-select>
            </el-form-item>
            <!-- 原有的服务生筛选（保持不变，用于普通报表） -->
            <el-form-item :label="$t('waiter_2')" class="formItemNone" v-if="searchParams.hasOwnProperty('operatorId') && typeName !== 'AbnormalReport'">
                <p-select class="mb-16 w-full" v-model="searchParams.operatorId">
                    <p-option v-for="(item, index) in waiterList" :key="index" :label="item.nickName" :value="item.accountId"></p-option>
                </p-select>
            </el-form-item>
            <el-form-item v-for="(item, idx) in searchParams.normalInputList" :key="idx" :label="$t(item.label)" class="formItemNone">
                <el-input class="mb-16 w-full" v-model="item.value" :placeholder="$t(item.placeholder)" />
            </el-form-item>
            <el-form-item class="search-box">
                <!--查询-->
                <SubmitButton class="px-24" variant="primary" :loading="searchLoading" :text="$t('query')" :loadingText="$t('query')" @click="handleSearchClick" />
                <!--重置-->
                <b-button class="resetBtn cancel-btn ml-16 px-24" @click="$emit('reset')" variant="outline-primary">
                    {{ $t('reset') }}
                </b-button>
                <!-- 放导出 -->
                <slot name="export"></slot>
            </el-form-item>
        </el-form>

        <!-- mobile -->
        <div class="mobile-filter">
            <div class="filter-collapse">
                <div
                    :style="selectionShow ? 'color: #695AFF' : ''"
                    @click="
                        selectionShow = !selectionShow;
                        showContent = false;
                    "
                >
                    {{ $t('filterMobile') }}
                    <van-icon v-show="!selectionShow" name="arrow-up" color="#B9B9C3" />
                    <van-icon v-show="selectionShow" name="arrow-down" color="#B9B9C3" />
                </div>
                <div
                    v-if="$slots.selection"
                    :style="showContent ? 'color: #695AFF' : ''"
                    @click="
                        showContent = !showContent;
                        selectionShow = false;
                    "
                >
                    {{ $t('showExportMobile') }}
                    <van-icon v-show="!showContent" name="arrow-up" color="#B9B9C3" />
                    <van-icon v-show="showContent" name="arrow-down" color="#B9B9C3" />
                </div>
            </div>
            <!-- 弹窗  -->
            <div v-show="selectionShow || showContent">
                <!-- 条件筛选 -->
                <div class="filter-open" v-show="selectionShow">
                    <el-form label-position="left" label-width="140px">
                        <!-- 移动端时间组件 -->
                        <ShortcutDatePoickerMobile ref="pickerMobile" :date-picker.sync="searchParams.datePicker" :shortcuts="searchParams.shortcuts" @updateTime="updateDatePicker" />
                        <el-form-item v-for="(item, idx) in searchParams.normalInputList" :key="idx" :label="$t(item.label)" class="formItemNone">
                            <el-input class="mb-16 w-full" v-model="item.value" :placeholder="$t(item.placeholder)" />
                        </el-form-item>
                        <el-form-item :label="$t('orderWay')" class="formItemNone" v-if="searchParams.orderWay">
                            <SelectMobile v-model="searchParams.orderWay" multiple :list="orderWayList" valueKey="value" />
                        </el-form-item>
                        <el-form-item :label="$t('eatWay')" class="mt-12">
                            <SelectMobile v-model="searchParams.mealType" multiple :list="mealTypeOPtions" valueKey="value" />
                        </el-form-item>
                        <!-- 异常报表的操作人筛选（移动端） -->
                        <el-form-item :label="$t('operator')" class="mt-12" v-if="typeName === 'AbnormalReport' && searchParams.hasOwnProperty('operatorId')">
                            <SelectMobile v-model="searchParams.operatorId" :list="abnormalOperatorList" valueKey="accountId" labelKey="nickName" />
                        </el-form-item>
                        <!-- 异常报表的授权人筛选（移动端） -->
                        <el-form-item :label="$t('authorizer')" class="mt-12" v-if="typeName === 'AbnormalReport' && searchParams.hasOwnProperty('authorizedUserId')">
                            <SelectMobile v-model="searchParams.authorizedUserId" :list="abnormalAuthorizerList" valueKey="accountId" labelKey="nickName" />
                        </el-form-item>
                        <!-- 原有的服务生筛选（移动端，保持不变，用于普通报表） -->
                        <el-form-item :label="$t('waiter')" class="mt-12" v-if="searchParams.hasOwnProperty('operatorId') && typeName !== 'AbnormalReport'">
                            <SelectMobile v-model="searchParams.operatorId" :list="waiterList" valueKey="accountId" labelKey="nickName" />
                        </el-form-item>
                    </el-form>
                </div>
                <!-- 显示内容 -->
                <div class="filter-open" style="padding: 0" v-show="showContent">
                    <slot name="selection"></slot>
                </div>
                <div class="footer-btn">
                    <div @click="showContent ? (showContent = false) : $emit('reset')" class="btns">{{ showContent ? $t('cancel') : $t('reset') }}</div>
                    <div style="background-color: #695aff" :class="['btns', { disabled: searchLoading }]" @click="handleMobileSubmit">
                        {{ showContent ? $t('export') : $t('query') }}
                    </div>
                </div>
            </div>
        </div>
        <!-- mask -->
        <div class="mask" v-show="selectionShow || showContent" @click="closeDialog"></div>
    </div>
</template>
<script>
import ShortcutDatePicker from '@/views/report/components/ShortcutDatePicker.vue';
import ShortcutDatePoickerMobile from './ShortcutDatePoickerMobile.vue';
import SelectMobile from '@/components/SelectMobile/SelectMobile.vue';
import SubmitButton from '@/components/SubmitButton/SubmitButton.vue';
import { mapState } from 'vuex';
import { get_filte_methods } from '@/api/modules/order';
import { account_employee_list, get_abnormal_operation_user_list, get_dining_style_list } from '@/api/modules/report';
export default {
    /*
        searchParams : {
             shortValue : 0  //时间左侧索引，
             shortcuts: []//时间左侧select内容
             datePicker : 0  //时间右侧，
             orderWay : ['']  //点餐渠道
             mealType : ['']  //就餐方式
             operatorId: [''] // 服务生
             normalInputList： [] //输入框列表
        }
        */
    props: {
        searchParams: {
            type: Object,
            default: {}
        },
        searchLoading: {
            type: Boolean,
            default: false
        },
        typeName: {
            type: String,
            default: ''
        },
        configType: {
            type: Array,
            default: null
        }
    },
    components: {
        ShortcutDatePicker,
        ShortcutDatePoickerMobile,
        SelectMobile,
        SubmitButton
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    created() {
        get_filte_methods({
            merchantId: this.userInfo.merchantId,
            needOrderChannelConfig: true,
            orderChannelType: 3
        }).then((data) => {
            this.orderWayList = [{ label: this.$t('all'), value: '' }, ...data?.find((it) => it.selectType == 'orderChannel')?.paramList];
        });
        // 获取就餐方式列表
        this.getDiningStyleList();
    },
    mounted() {
        // 初始化时根据类型调用不同的方法
        if (this.typeName === 'AbnormalReport' && this.configType && this.configType.length > 0) {
            this.getAbnormalUserList();
        } else {
            this.getEmployeeList();
        }
    },
    data() {
        return {
            //就餐方式 orderType
            mealTypeOPtions: [{ label: this.$t('all'), value: '' }],
            // 点餐渠道
            orderWayList: [{ id: '', label: this.$t('all') }],
            // 服务生（用于普通报表）
            waiterList: [],
            // 异常报表的操作人列表
            abnormalOperatorList: [],
            // 异常报表的授权人列表
            abnormalAuthorizerList: [],
            selectionShow: false,
            showContent: false
        };
    },
    watch: {
        showContent: {
            handler(newVal) {
                if (!newVal) {
                    this.$emit('default');
                }
            }
        },
        // 监听 configType 变化（tab切换时会变化），更新操作人和授权人列表
        configType: {
            handler(newVal, oldVal) {
                // 只在异常报表类型且 configType 发生变化时调用
                if (this.typeName === 'AbnormalReport' && newVal && newVal.length > 0) {
                    // 确保时间范围已设置
                    if (this.searchParams.datePicker && this.searchParams.datePicker[0] && this.searchParams.datePicker[1]) {
                        this.getAbnormalUserList();
                    }
                }
            },
            immediate: false
        }
    },
    methods: {
        changeMealType(val) {
            this.searchParams.mealType = val[val.length - 1] ? this.searchParams.mealType.filter((item) => item) : [''];
            // 普通报表的服务生列表在就餐方式变化时更新
            if (this.typeName !== 'AbnormalReport') {
                this.getEmployeeList();
            }
        },
        changeOrderWay(val) {
            this.searchParams.orderWay = val[val.length - 1] ? this.searchParams.orderWay.filter((item) => item) : [''];
            // 普通报表的服务生列表在点餐渠道变化时更新
            if (this.typeName !== 'AbnormalReport') {
                this.getEmployeeList();
            }
        },
        updateDatePicker(time) {
            this.searchParams.datePicker = time;
            this.handleTimeChange();
        },
        handleTimeChange() {
            // 时间变化时，异常报表需要重新获取操作人和授权人列表
            if (this.typeName === 'AbnormalReport' && this.configType && this.configType.length > 0) {
                this.getAbnormalUserList();
            } else {
                // 普通报表的服务生列表在时间变化时更新
                this.getEmployeeList();
            }
        },
        shortChange(val) {
            this.searchParams.shortValue = val;
            this.$emit('shortChange', val);
        },
        // 获取异常报表的操作人和授权人列表（仅根据时间变化调用）
        getAbnormalUserList() {
            if (!this.searchParams.datePicker || !this.searchParams.datePicker[0] || !this.searchParams.datePicker[1]) {
                return;
            }
            const startTime = new Date(Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[0], format: 'YYYY-MM-DD hh:mm:ss A' })).getTime();
            const endTime = new Date(Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[1], format: 'YYYY-MM-DD hh:mm:ss A' })).getTime();

            get_abnormal_operation_user_list({
                merchantId: this.userInfo.merchantId,
                startTime: startTime,
                endTime: endTime,
                type: this.configType
            })
                .then((res) => {
                    // 处理响应数据：可能是 res.data 或直接是 res
                    const responseData = res?.data || res;
                    if (responseData) {
                        // 保存当前选择的用户ID（用于异常报表的操作人和授权人）
                        const currentOperatorId = this.searchParams.operatorId || null;
                        const currentAuthorizerId = this.searchParams.authorizedUserId || null;

                        // 处理操作人列表（用于异常报表）
                        const operatorList = responseData.operatorList || [];
                        const operatorIdList = operatorList.map((item) => String(item.userId)); // 转换为字符串以便比较
                        this.abnormalOperatorList = [
                            { nickName: this.$t('all') + this.$t('operator'), accountId: null },
                            ...operatorList.map((item) => ({
                                nickName: item.userName,
                                accountId: String(item.userId) // 确保 accountId 是字符串类型
                            }))
                        ];

                        // 检查当前选择的操作人是否在新列表中，如果不在则重置
                        if (currentOperatorId && !operatorIdList.includes(String(currentOperatorId))) {
                            this.$set(this.searchParams, 'operatorId', null);
                        }

                        // 处理授权人列表（用于异常报表）
                        const authorizedUserList = responseData.authorizedUserList || [];
                        const authorizedIdList = authorizedUserList.map((item) => String(item.userId)); // 转换为字符串以便比较
                        this.abnormalAuthorizerList = [
                            { nickName: this.$t('all') + this.$t('authorizer'), accountId: null },
                            ...authorizedUserList.map((item) => ({
                                nickName: item.userName,
                                accountId: String(item.userId) // 确保 accountId 是字符串类型
                            }))
                        ];

                        // 检查当前选择的授权人是否在新列表中，如果不在则重置
                        if (currentAuthorizerId && !authorizedIdList.includes(String(currentAuthorizerId))) {
                            this.$set(this.searchParams, 'authorizedUserId', null);
                        }
                    }
                })
                .catch(() => {
                    this.abnormalOperatorList = [{ nickName: this.$t('all') + this.$t('operator'), accountId: null }];
                    this.abnormalAuthorizerList = [{ nickName: this.$t('all') + this.$t('authorizer'), accountId: null }];
                });
        },
        // 获取普通报表的服务生列表
        getEmployeeList() {
            if (this.searchParams.hasOwnProperty('operatorId')) {
                // 保存当前的 operatorId 值
                const currentOperatorId = this.searchParams.operatorId || '';
                account_employee_list({
                    startTime: Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[0], format: 'YYYY-MM-DD hh:mm:ss A' }),
                    endTime: Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[1], format: 'YYYY-MM-DD hh:mm:ss A' }),
                    orderType: this.searchParams.mealType.join(','),
                    merchantId: this.userInfo.merchantId,
                    orderChannel: this.searchParams.orderWay.join(',')
                }).then((res) => {
                    this.waiterList = [{ nickName: this.$t('all'), accountId: '' }, ...res];
                    // 检查返回结果中是否包含当前的 operatorId
                    const hasCurrentOperator = res && res.some((item) => item.accountId === currentOperatorId);
                    // 如果结果中包含现有的 operatorId 则保留，否则重置为空字符串
                    this.searchParams.operatorId = hasCurrentOperator ? currentOperatorId : '';
                });
            }
        },
        closeDialog() {
            this.selectionShow = false;
            this.showContent = false;
        },
        handleSearchClick() {
            if (this.searchLoading) return;
            this.$emit('search');
        },
        handleMobileSubmit() {
            if (this.searchLoading) return;
            if (this.selectionShow) {
                this.$refs.pickerMobile.updateTime();
                this.$emit('search');
            } else {
                this.$emit('export');
            }
            this.selectionShow = false;
            this.showContent = false;
        },
        // 获取就餐方式列表
        getDiningStyleList() {
            get_dining_style_list({
                merchantId: this.userInfo.merchantId
            })
                .then((res) => {
                    const data = res?.data || res || [];
                    // 将接口返回的数据格式转换为组件需要的格式
                    this.mealTypeOPtions = [
                        { label: this.$t('all'), value: '' },
                        ...data.map((item) => ({
                            label: item.name,
                            value: String(item.id)
                        }))
                    ];
                })
                .catch(() => {
                    // 如果接口调用失败，使用默认值
                    this.mealTypeOPtions = [
                        { label: this.$t('all'), value: '' },
                        { label: this.$t('dine'), value: '1' },
                        { label: this.$t('delivery'), value: '2' },
                        { label: this.$t('pickup'), value: '3' },
                        { label: this.$t('carPickUp'), value: '4' },
                        { label: this.$t('walkIn'), value: '5' }
                    ];
                });
        }
    }
};
</script>
<style scoped lang="scss">
.filter-search {
    padding: 0 40px;
}
.poper-scrollbar-show {
    .el-scrollbar {
        > .el-scrollbar_bar.is-vertical {
            display: block !important;
        }
    }
}
.formItemNone {
    margin-bottom: 0 !important;
    ::v-deep .el-form-item__label {
        padding: 0 !important;
        margin-bottom: 0 !important;
    }
}
.search-box {
    margin-top: 37px;
}
.mobile-filter {
    display: none;
}
@media screen and (max-width: 750px) {
    .pc-filter {
        display: none;
    }
    .mobile-filter {
        display: block;
    }
    .filter-search {
        padding: 1.6667rem 0;
    }
    .fixedIt {
        position: fixed;
        width: 100%;
        background: #fff;
        z-index: 10;
    }
    .formItemNone {
        margin-right: 0 !important;
    }
    .selectOption {
        height: 50px !important;
        line-height: 50px !important;
    }
    .search-box {
        margin: 0;
        display: flex;
        justify-content: center;
    }
    .filter-collapse {
        display: flex;
        justify-content: space-between;
        padding: 0 1.25rem;
    }
    .filter-open {
        margin-top: 2.0833rem;
        padding: 0 1.25rem;
    }
    .footer-btn {
        display: flex;
        align-items: flex-end;
        .btns {
            width: 50%;
            height: 48px;
            background-color: #333333;
            color: #fff;
            display: flex;
            justify-content: center;
            align-items: center;
            &.disabled {
                opacity: 0.6;
                pointer-events: none;
            }
        }
    }
    .mask {
        width: 100%;
        height: 100%;
        position: fixed;
        background: rgba($color: #000000, $alpha: 0.5);
        z-index: 10;
    }
}
</style>
