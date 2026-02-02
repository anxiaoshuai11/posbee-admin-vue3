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
                    @changeTime="getEmployeeList"
                />
            </el-form-item>
            <el-form-item :label="$t('orderWay')" class="formItemNone" v-if="searchParams.orderWay">
                <p-select class="mb-16 w-full" v-model="searchParams.orderWay" multiple collapse-tags @change="changeOrderWay">
                    <p-option v-for="item in orderWayList" :key="item.value" :label="item.label" :value="item.value"></p-option>
                </p-select>
            </el-form-item>
            <el-form-item :label="$t('eatWay')" class="formItemNone">
                <p-select class="mb-16 w-full" v-model="searchParams.mealType" multiple collapse-tags @change="changeMealType">
                    <p-option v-for="item in mealTypeOPtions" :key="item.value" :label="item.label" :value="item.value"></p-option>
                </p-select>
            </el-form-item>
            <el-form-item :label="$t('waiter_2')" class="formItemNone" v-if="searchParams.hasOwnProperty('operatorId')">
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
                        <el-form-item :label="$t('waiter')" class="mt-12" v-if="searchParams.hasOwnProperty('operatorId')">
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
import { account_employee_list } from '@/api/modules/report';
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
    },
    mounted() {
        this.getEmployeeList();
    },
    data() {
        return {
            //就餐方式 orderType
            mealTypeOPtions: [
                { label: this.$t('all'), value: '' },
                { label: this.$t('dine'), value: '1' }, // 堂食
                { label: this.$t('delivery'), value: '2' }, // 自营外卖
                { label: this.$t('pickup'), value: '3' }, // 门店自提
                { label: this.$t('carPickUp'), value: '4' }, // 车道自提
                { label: this.$t('walkIn'), value: '5' } //来取
            ],
            // 点餐渠道
            orderWayList: [{ id: '', label: this.$t('all') }],
            // 服务生
            waiterList: [],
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
        }
    },
    methods: {
        changeMealType(val) {
            this.searchParams.mealType = val[val.length - 1] ? this.searchParams.mealType.filter((item) => item) : [''];
            this.getEmployeeList();
        },
        changeOrderWay(val) {
            this.searchParams.orderWay = val[val.length - 1] ? this.searchParams.orderWay.filter((item) => item) : [''];
            this.getEmployeeList();
        },
        updateDatePicker(time) {
            this.searchParams.datePicker = time;
            this.getEmployeeList();
        },
        shortChange(val) {
            this.searchParams.shortValue = val;
            this.$emit('shortChange', val);
        },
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
