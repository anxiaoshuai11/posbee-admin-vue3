<template>
    <div class="diy-qr-page">
        <div class="w-100 mb-12 d-flex justify-content-between">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="$t('upsellDishRecommend')"></SubTitle>
            </div>
            <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="danger" @click="publishBtn">{{ $t('saveAndPublish') }}</b-button>
        </div>
        <div class="upsell-content p-20">
            <div>
                {{ $t('enableUpsell') }}
                <b-form-checkbox v-model="params.enable" class="ml-8 mr-0" name="is-rtl" switch inline :value="1" :unchecked-value="0" />
            </div>
            <div class="pt-16 pb-16 fs-12 color666">{{ $t('enableUpsellTip') }}</div>
            <div class="line mb-20"></div>
            <div class="font-700 fs-20 mb-20">{{ $t('upsellMode') }}</div>
            <div class="d-flex mb-20">
                <div class="mode-box mr-20" :class="{ active: params.recommendType == 1 }" @click="params.recommendType = 1">
                    <div class="fs-14 mb-12">{{ $t('useSmartDefault') }}</div>
                    <div class="fs-12 color666">{{ $t('useSmartDefaultTip') }}</div>
                </div>
                <div class="mode-box" :class="{ active: params.recommendType == 2 }" @click="params.recommendType = 2">
                    <div class="fs-14 mb-12">{{ $t('customizeMode') }}</div>
                    <div class="fs-12 color666">{{ $t('customizeModeTip') }}</div>
                </div>
            </div>
            <validation-observer ref="form" #default="{ invalid }">
                <!-- 智能模式 -->
                <div class="type-one-div" v-if="params.recommendType == 1">
                    <div class="d-flex align-items-center mb-12">
                        {{ $t('smartModePre1') }}
                        <validation-provider class="ml-8" #default="{ errors }" :name="$t('reportAmount')" rules="between:0,999999.99">
                            <b-input-group id="reportAmount" style="width: 200px">
                                <b-input-group-prepend is-text>$</b-input-group-prepend>
                                <b-form-input
                                    v-model="params.recommendPrice"
                                    @input="validatorNum(params, 'recommendPrice')"
                                    :class="errors.length > 0 ? 'is-invalid' : null"
                                    :placeholder="$t('reportAmount')"
                                />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </div>
                    <div class="d-flex align-items-center">
                        {{ $t('smartModePre2') }}
                        <validation-provider
                            :immediate="false"
                            class="ml-8 mr-8"
                            #default="{ errors }"
                            :name="$t('mealsNumber')"
                            :rules="`${!hasLimit ? 'required' : ''}|postiveinteger|between:1,100`"
                        >
                            <b-form-input :disabled="hasLimit" style="width: 200px" v-model="params.recommendNum" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('mealsNumber')" />
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        <!-- <b-form-checkbox v-model="hasLimit" class="mr-0" name="is-rtl" inline @change="params.recommendNum = ''" />
                        {{ $t('noLimit') }} -->
                    </div>
                </div>
                <!-- 自定义模式 -->
                <div class="type-two-div" v-if="params.recommendType == 2">
                    <!-- 排序table表格 -->
                    <SortTableList ref="sortList" :sortList.sync="params.customizationUpSellDTOList" />
                    <div class="d-flex align-items-center mt-12">
                        {{ $t('customizeModePre') }}
                        <validation-provider class="ml-8 mr-8" #default="{ errors }" :name="$t('mealsNumber')" rules="postiveinteger|between:1,999">
                            <b-form-input style="width: 200px" v-model="params.recommendNum2" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('mealsNumber')" />
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        {{ $t('customizeModeAfter') }}
                    </div>
                </div>
            </validation-observer>
            <div class="line mt-16 mb-20"></div>
            <div class="font-700 fs-20">{{ $t('pageShowStyle') }}</div>
            <div class="d-flex mt-20 mb-12">
                <div class="fs-14">Online Order</div>
                <b-form-checkbox class="ml-12" v-model="params.ooEnable" name="is-rtl" switch inline :value="1" :unchecked-value="0" />
                <el-popover placement="right" trigger="click">
                    <img style="width: 600px" src="../../../assets/image/marketing/upsell-OO.png" alt="" />
                    <div class="color695AFF look-example" slot="reference">{{ $t('lookExample') }}</div>
                </el-popover>
            </div>
            <div class="d-flex">
                <div class="d-flex align-items-center mr-36">
                    <b-form-checkbox v-model="params.ooCheckoutBefore" class="mr-0" name="is-rtl" inline :value="1" :unchecked-value="0" />
                    {{ $t('upsellAllPage') }}
                </div>
                <b-form-checkbox v-model="params.ooOnCheckout" class="mr-0" name="is-rtl" inline :value="1" :unchecked-value="0" />
                {{ $t('upsellEnterPage') }}
            </div>
            <div class="d-flex mt-20 mb-12">
                <div class="fs-14">Kiosk</div>
                <b-form-checkbox class="ml-12" v-model="params.kioskEnable" name="is-rtl" switch inline :value="1" :unchecked-value="0" />
                <el-popover placement="right" trigger="click">
                    <img style="width: 600px" src="../../../assets/image/marketing/upsell-kiosk.png" alt="" />
                    <div class="color695AFF look-example" slot="reference">{{ $t('lookExample') }}</div>
                </el-popover>
            </div>
            <div class="d-flex">
                <div class="d-flex align-items-center mr-36">
                    <b-form-checkbox v-model="params.kioskCheckoutBefore" class="mr-0" name="is-rtl" inline :value="1" :unchecked-value="0" />
                    {{ $t('upsellAllPage') }}
                </div>
                <b-form-checkbox v-model="params.kioskOnCheckout" class="mr-0" name="is-rtl" inline :value="1" :unchecked-value="0" />
                {{ $t('upsellEnterPage') }}
            </div>
        </div>
    </div>
</template>
<script>
import SortTableList from './components/SortTableList.vue';
import { multiply100, divide100 } from '@/utils/calculate';
import { upsell_setting, get_upsell } from '@/api/modules/marketing';
import { validatorNum } from '@/utils/validators';
import { mapState } from 'vuex';
export default {
    components: { SortTableList },
    data() {
        return {
            params: {
                enable: 0,
                kioskEnable: 0,
                ooEnable: 0,
                recommendPrice: 0,
                recommendNum: 20,
                recommendNum2: 1,
                ooCheckoutBefore: 0,
                ooOnCheckout: 0,
                kioskCheckoutBefore: 0,
                kioskOnCheckout: 0,
                recommendType: 1,
                customizationUpSellDTOList: []
            },
            hasLimit: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    mounted() {
        this.getUpsell();
    },
    methods: {
        validatorNum,
        getUpsell() {
            get_upsell({ merchantId: this.merchantDetail.merchantId }).then((data) => {
                this.params = {
                    ...data,
                    recommendPrice: divide100(data.recommendPrice),
                    //  没数据的话给它塞个默认值进去， 不给数组空掉
                    customizationUpSellDTOList:
                        data?.merchantCustomizationUpSellVOList?.length > 0
                            ? data.merchantCustomizationUpSellVOList
                            : [
                                  {
                                      recommendMealId: '',
                                      recommendMealName: '',
                                      assMealIdList: []
                                  }
                              ],
                    merchantCustomizationUpSellVOList: null,
                    recommendNum2: data.recommendType == 2 ? (data.recommendNum ? data.recommendNum : '') : 1,
                    // 智能模式的框框 如果接口类型是2 就重置为默认值20,  如果接口本来类型在1 不限制勾选的情况下清空，有值显示值
                    recommendNum: data.recommendType == 2 ? 20 : data.recommendType == 1 && data.recommendNum != -1 ? data.recommendNum : ''
                };
                // 是否为无限制
                this.hasLimit = data.recommendNum == -1;
            });
        },
        // 处理多条推荐餐品相同的情况下合并为一条
        mergeCustomizationUpSell(list) {
            const map = new Map();
            let hasMerged = false; // 是否发生合并

            list.forEach((item) => {
                const { recommendMealId, recommendMealName, assMealIdList } = item;

                if (!map.has(recommendMealId)) {
                    // 初始化
                    map.set(recommendMealId, {
                        recommendMealId,
                        recommendMealName,
                        assMealIdList: new Set()
                    });
                } else {
                    // 出现重复 recommendMealId，说明发生了合并
                    hasMerged = true;
                }

                // 合并去重
                const target = map.get(recommendMealId);
                assMealIdList.forEach((id) => target.assMealIdList.add(id));
            });

            // 转换 Set 为 Array
            const result = Array.from(map.values()).map((item) => ({
                recommendMealId: item.recommendMealId,
                recommendMealName: item.recommendMealName,
                assMealIdList: Array.from(item.assMealIdList)
            }));

            return { result, hasMerged };
        },
        publishBtn() {
            const { result, hasMerged } = this.mergeCustomizationUpSell(this.params.customizationUpSellDTOList);
            if (hasMerged) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    title: this.$t('confirmRemind'),
                    content: this.$t('haveMoreSameUpsell'),
                    confirmCallback: ({ hideModal }) => {
                        this.saveFun(result);
                        hideModal();
                    }
                });
            } else {
                this.saveFun(result);
            }
        },
        saveFun(result) {
            this.$refs.form.validate().then(async (success) => {
                if (success) {
                    if (this.params.recommendType == 2) {
                        let success = await this.$refs.sortList.validate();
                        if (!success) return;
                    }
                    // 保存
                    upsell_setting({
                        ...this.params,
                        customizationUpSellDTOList: result,
                        recommendNum: this.params.recommendType == 1 ? (this.hasLimit ? -1 : this.params.recommendNum) : this.params.recommendNum2 ? this.params.recommendNum2 : 0,
                        merchantId: this.merchantDetail.merchantId,
                        recommendPrice: this.params.recommendType == 2 ? null : this.params.recommendPrice ? multiply100(Number(this.params.recommendPrice)) : 0
                    }).then((res) => {
                        this.$message.success();
                        this.getUpsell();
                    });
                }
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.upsell-content {
    background-color: #fff;
    .mode-box {
        padding: 20px;
        border: 1px solid #ededed;
        border-radius: 10px;
        cursor: pointer;
    }
    .active {
        border: 1px solid #7367f0;
    }
    .look-example {
        cursor: pointer;
    }
}
</style>
