<template>
    <div class="base">
        <div class="w-100">
            <SubTitle :title="$t('pointsRuleSetting')"></SubTitle>
        </div>
        <!--积分功能开关-->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <div class="d-flex color333 flex-start">
                <LineTitle :title="$t('pointSwitch')"></LineTitle>
                <b-form-checkbox class="ml-1" v-model="pointsEnable" name="check-button" switch inline @change="pointsSwitchChange(1, pointsEnable)"></b-form-checkbox>
            </div>
            <div class="mt-2 font-small-2 color999">{{ $t('pointRemarks') }}</div>
        </div>
        <!--下单获取积分-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('earnPoints')"></LineTitle>
            <div class="d-sm-flex align-items-center mt-12">
                <span class="mr-12">{{ $t('orderAndPlace') }}</span>
                <b-form-checkbox id="checkbox-1" v-model="orderObtainEnable" switch inline @change="pointsSwitchChange(4, orderObtainEnable)"></b-form-checkbox>
            </div>
            <!--            <b-button class="w-94 mt-4" variant="primary" @click="saveIntervalBtn('earnPoints')">{{ $t('save') }}</b-button>-->
        </div>
        <!--积分到账时机-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('pointsTime')"></LineTitle>
            <b-form-group class="mt-2">
                <b-form-radio v-model="obtainType" value="1">{{ $t('instantly') }}</b-form-radio>
                <b-form-radio class="mt-2" v-model="obtainType" value="2">{{ $t('spell') }}</b-form-radio>
            </b-form-group>
            <!-- 设定时间 -->
            <validation-observer #default="{ invalid }">
                <div v-show="obtainType === '2'">
                    <validation-provider #default="{ errors }" :name="$t('dayTime')" rules="required|positive|integer">
                        <b-input-group :append="$t('hours')" class="input-group-merge w-136 mt-2">
                            <!--时长-->
                            <b-form-input type="number" v-model="obtainTime" :placeholder="$t('duration')" onkeyup="value = value.replace(/[^\d]/g,'')" />
                        </b-input-group>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </div>
                <b-button class="w-94 mt-12" :disabled="invalid && obtainType === '2'" variant="primary" @click="saveIntervalBtn('pointsTime')">{{ $t('save') }}</b-button>
            </validation-observer>
        </div>
        <!--积分下单抵现-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <div class="d-flex color333 flex-start">
                <LineTitle :title="$t('creditForOrderCash')"></LineTitle>
                <b-form-checkbox class="ml-1" v-model="redeemEnable" name="check-button" switch inline @change="pointsSwitchChange(2, redeemEnable)"></b-form-checkbox>
            </div>
            <div class="mt-2 font-small-2 color999">{{ $t('creditSwitchTip') }}</div>
        </div>
        <!--积分规则-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <validation-observer #default="{ invalid }">
                <div class="d-flex color333 flex-start align-items-center">
                    <LineTitle :title="$t('pointRule')"></LineTitle>
                    <div id="pointRule-popover" class="popover-icon ml-8"></div>
                    <b-popover target="pointRule-popover" triggers="hover" placement="top">
                        <!--说明积分规则是组织纬度-->
                        <span>{{ $t('pointRulePopover') }}</span>
                    </b-popover>
                </div>
                <!-- 下单赠送积分 -->
                <validation-provider #default="{ errors }" name="earnNum" rules="twodigits|positiveNumber">
                    <div class="d-flex align-items-center mt-2">
                        <div class="color333 mr-1">{{ $t('orderACQ') }}</div>
                        <b-input-group prepend="$" class="input-group-merge w-220">
                            <b-form-input type="number" v-model="earnNum" :placeholder="$t('placeholder.howMoneyGet')" />
                        </b-input-group>
                        <div class="mx-2">= {{ $t('onePoints') }}</div>
                        <div class="mx-2" v-show="earnNum > 0">$1 = {{ formatNumber(earnNum) }} {{ getPtEnglishUnit(earnNum) }}</div>
                    </div>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
                <div class="color999 mt-2 font-small-2">{{ $t('pointCoinRuleTip') }}</div>
                <!-- 下单抵现 -->
                <validation-provider #default="{ errors }" name="redeemNum" rules="onedigits|positiveNumber">
                    <div class="d-flex align-items-center mt-2">
                        <div class="color333 mr-1">{{ $t('orderCredit') }}</div>
                        <b-input-group :append="getPtEnglishUnit(redeemNum)" class="input-group-merge w-220">
                            <b-form-input type="number" v-model="redeemNum" :placeholder="$t('placeholder.howMoneyCut')" />
                        </b-input-group>
                        <div class="mx-2">= $1</div>
                    </div>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
                <div class="color999 mt-2 font-small-2">{{ $t('pointCreditTip') }}</div>
                <!-- 设置积分获取、抵现的限制 -->
                <div class="mt-2 d-flex color333 flex-start align-items-center">
                    <div>{{ $t('setPointsLimit') }}</div>
                    <!--该设置仅对当前门店生效-->
                    <!-- <div id="setPointsLimit-popover" class="popover-icon ml-8"></div>
                    <b-popover target="setPointsLimit-popover" triggers="hover" placement="top">

                        <span>{{ $t('setPointsLimitPopover') }}</span>
                    </b-popover> -->
                    <b-form-checkbox class="ml-1" v-model="pointsLimitEnable" name="check-button" switch inline></b-form-checkbox>
                </div>
                <div v-if="pointsLimitEnable">
                    <!-- 消费满多少才可以使用积分抵现 -->
                    <validation-provider #default="{ errors }" name="minAmount" rules="positiveNumber">
                        <div class="d-flex align-items-center mt-2">
                            <div class="color333 mr-1">{{ $t('minSpendForPoints') }}</div>
                            <b-input-group prepend="$" class="input-group-merge w-220">
                                <b-form-input type="number" v-model="minAmount" @input="handleInput('minAmount')" />
                            </b-input-group>
                        </div>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                    <div class="color999 mt-2 font-small-2">{{ $t('spendDefinition') }}</div>
                    <!-- 最低积分使用门槛 -->
                    <validation-provider #default="{ errors }" name="minPoints" rules="postiveinteger|pointsMinMax">
                        <div class="d-flex align-items-center mt-2">
                            <div class="color333 mr-1">{{ $t('minPointsThreshold') }}</div>
                            <b-input-group :append="getPtEnglishUnit(minPoints)" class="input-group-merge w-220">
                                <b-form-input type="number" v-model.number="minPoints" />
                            </b-input-group>
                            <div class="mx-2" v-show="minPoints > 0">{{ formatRedeemPoints(minPoints, redeemNum) }}</div>
                        </div>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                    <!-- 每单最多使用 -->
                    <validation-provider #default="{ errors }" name="maxPoints" rules="postiveintegerWithoutZero|minredemptionPoints">
                        <div class="d-flex align-items-center mt-2">
                            <div class="color333 mr-1">{{ $t('maxPointsPerOrder') }}</div>
                            <b-input-group :append="getPtEnglishUnit(maxPoints)" class="input-group-merge w-220">
                                <b-form-input type="number" v-model.number="maxPoints" />
                            </b-input-group>
                            <div class="mx-2" v-show="maxPoints > 0">{{ formatRedeemPoints(maxPoints, redeemNum) }}</div>
                        </div>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                    <!-- 参与以下促销活动时，无法使用积分抵现 -->
                    <div class="d-flex align-items-center mt-2">
                        <div class="mr-1">{{ $t('excludedPromotions') }}</div>
                        <b-form-checkbox-group v-model="excludedActivities">
                            <b-form-checkbox class="mr-1" :value="1">
                                {{ $t('happyHour') }}
                            </b-form-checkbox>
                            <b-form-checkbox :value="2">
                                {{ $t('usedCoupon') }}
                            </b-form-checkbox>
                        </b-form-checkbox-group>
                    </div>
                    <!-- 哪些餐品不参与获取积分 -->
                    <!-- <div class="d-flex align-items-center mt-2">
                        <div class="mr-1">{{ $t('excludedItemsForPoints') }}</div>
                        <vue-perfect-scrollbar id="group-body" class="tag-box mr-20">
                            <el-tag class="mr-1 mb-1" style="color: #4f4f4f" v-for="item in itemList" :key="item.id" effect="plain" closable @close="removeMealItem(item)">
                                {{ item.name }}
                            </el-tag>
                        </vue-perfect-scrollbar>
                        <SubmitButton :loading="loading" @click="openSelectMealModal">{{ $t('normalSelect') }}</SubmitButton>
                    </div> -->
                </div>
                <!--保存-->
                <b-button class="w-94 mt-2" :disabled="invalid" variant="primary" @click="saveIntervalBtn('pointRule')">{{ $t('save') }}</b-button>
            </validation-observer>
        </div>
        <!--积分过期规则-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('integralExpirationRule')"></LineTitle>
            <b-form-group class="mt-2">
                <b-form-radio v-model="expireType" value="1">{{ $t('notPointAging') }}</b-form-radio>
                <b-form-radio class="mt-2" v-model="expireType" value="2">{{ $t('hasPointAging') }}</b-form-radio>
            </b-form-group>
            <!-- 设定时间 -->
            <div class="d-flex" v-if="expireType === '2'">
                <validation-provider #default="{ errors }" :name="$t('dayTime')" rules="required">
                    <b-form-group>
                        <el-date-picker
                            v-model="expireTime"
                            type="date"
                            format="MM/dd [11:59PM]"
                            value-format="yyyy-MM-dd"
                            :picker-options="{ disabledDate: selectYear }"
                            :default-value="new Date()"
                        ></el-date-picker>
                    </b-form-group>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
                <div class="ml-20 mt-8" v-show="expireTime">{{ $t('expirationTimeTips') }}</div>
            </div>
            <!--保存-->
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>
        <!--订单退款自动扣除客户积分20240822去掉该功能-->
        <div v-if="false" class="default-card mt-12 p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <div class="d-flex color333 flex-start">
                <LineTitle :title="$t('refundAutoCheck')"></LineTitle>
                <b-form-checkbox class="ml-1" v-model="orderRefundDeductEnable" switch inline @change="pointsSwitchChange(3, orderRefundDeductEnable)"></b-form-checkbox>
            </div>
            <div class="mt-2 font-small-2 color999">{{ $t('closedAutoSwitch') }}</div>
        </div>

        <!-- 选择餐品 -->
        <RelevancyMealModal ref="RelevancyMealModal" :is-count="true" @confirm="relevancyMeal"></RelevancyMealModal>
    </div>
</template>

<script>
import vSelect from 'vue-select';
import { timeStamp } from '@/utils/time';
import { mapState } from 'vuex';
import { extend } from 'vee-validate';
import { menu_others_list, meal_others_change_list } from '@/api/modules/product';
import { except100 } from '@/utils/tools';
import { validatorNum } from '@/utils/validators';
import { point_setting_post, point_setting_get, printing_ticket_points_qr_enabled } from '@/api/modules/customer';
import { businessHours } from '@/mixins/businessHours';
import RelevancyMealModal from '@/components/NormalMealModal/RelevancyMealModal.vue';

export default {
    components: {
        vSelect,
        RelevancyMealModal
    },
    mixins: [businessHours],
    data() {
        return {
            waitSwitch: false,
            pointsEnable: false,
            orderObtainEnable: false,
            obtainType: '1',
            obtainTime: '',
            earnNum: '',
            redeemNum: null,
            //积分获取、抵现限制开关
            pointsLimitEnable: false,
            //消费满多少才可以使用积分抵现
            minAmount: '',
            //最低积分使用门槛
            minPoints: '',
            //每单最多使用多少积分
            maxPoints: '',
            //互斥的活动，无法积分抵现（1.happy hour 2.优惠券）
            excludedActivities: [],
            //不参与积分活动的餐品ids
            itemList: [],
            loading: false,
            expireTime: '',
            expireType: '1',
            //默认开启  退款自动扣除积分
            orderRefundDeductEnable: true,
            redeemEnable: true,
            //小票模版是否已开启扫码获取积分二维码
            ticketConfigPointsQrCodeEnabled: true
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail', 'currentOrganization']),
        organizationId() {
            //如果是免密登录，currentOrganization中就不会有organizationId，只能取merchantDetail中的
            return this.currentOrganization?.organizationId || this.merchantDetail.organizationId;
        },
        //
        itemIds() {
            return this.itemList.map((item) => item.id);
        }
    },
    created() {
        //检查是否已配置扫码获取积分二维码
        printing_ticket_points_qr_enabled(this.merchantDetail.merchantId).then((res) => {
            this.ticketConfigPointsQrCodeEnabled = res;
        });
        this.getSetting();
    },
    mounted() {
        extend('pointsMinMax', {
            validate: (value) => {
                if (this.minPoints && this.maxPoints) return this.minPoints <= this.maxPoints;
                return true;
            },
            message: this.$t('pointsThresholdLimitHint')
        });
        extend('minredemptionPoints', {
            validate: (value) => {
                const result = this.maxPoints / this.redeemNum >= 1;
                if (this.redeemNum && this.maxPoints) return result;
                return true;
            },
            message: this.$t('pointsMinExchangeHint')
        });
    },
    methods: {
        // 保存
        saveIntervalBtn(type) {
            //开启了扫码获取积分 / 扫码获取积分并评价
            //此时去【积分规则】中，将积分获取，改为积分延迟到账，需要提示无法保存
            if (type === 'pointsTime' && this.ticketConfigPointsQrCodeEnabled && String(this.obtainType) === '2') {
                this.showTicketConfigPointsQrCodeEnabledModal(this.$t('scanToEarnPointsEnabledNoDelay'));
                return;
            }

            //下单获取积分，积分规则
            //如果ticketConfigPointsQrCodeEnabled开启，下单赠送积分不允许清空
            if (this.ticketConfigPointsQrCodeEnabled && type === 'pointRule' && !this.earnNum) {
                this.showTicketConfigPointsQrCodeEnabledModal(this.$t('ticketConfigPointsQrCodeEnabledTips'));
                return;
            }
            if (this.expireType == 2 && !this.expireTime) return;
            let expireTime = this.expireTime + ' 23:59:59';
            let data = {
                organizationId: this.organizationId,
                merchantId: this.merchantDetail.merchantId,
                orderObtainEnable: this.orderObtainEnable ? 1 : 0,
                obtainType: this.obtainType ? Number(this.obtainType) : 1,
                obtainTime: this.obtainTime ? Number(this.obtainTime) : '',
                earnNum: this.earnNum ? Number(this.earnNum) * 100 : '',
                redeemNum: this.redeemNum ? Number(this.redeemNum) : '',
                pointsLimitEnable: this.pointsLimitEnable ? 1 : 0,
                minAmount: this.minAmount ? Number(this.minAmount) * 100 : '',
                minPoints: this.minPoints,
                maxPoints: this.maxPoints,
                excludedActivities: this.excludedActivities.join(','),
                mealIds: JSON.stringify(this.itemIds),
                expireType: this.expireType ? Number(this.expireType) : 1,
                expireTime: Date.localTimestampToTimezone({ timestamp: timeStamp(expireTime), zone: 'America/Los_Angeles' })
            };
            point_setting_post(data).then(() => {
                this.$message.success();
                this.getSetting();
            });
        },
        //获取页面配置
        getSetting() {
            let params = {
                merchantId: this.merchantDetail.merchantId,
                organizationId: this.organizationId
            };
            point_setting_get(params).then((res) => {
                this.pointsEnable = res.pointsEnable === 1;
                this.orderObtainEnable = res.orderObtainEnable === 1;
                this.obtainType = JSON.stringify(res.obtainType);
                this.obtainTime = res.obtainTime;
                this.redeemEnable = res.redeemEnable === 1;
                this.earnNum = res.earnNum ? res.earnNum / 100 : res.earnNum;
                this.redeemNum = res.redeemNum;
                this.pointsLimitEnable = res.pointsLimitEnable === 1;
                this.minAmount = res.minAmount ? res.minAmount / 100 : res.minAmount;
                this.minPoints = res.minPoints;
                this.maxPoints = res.maxPoints;
                this.excludedActivities = res.excludedActivities ? res.excludedActivities.split(',') : [];
                this.itemList = res.idNames ? res.idNames : [];

                this.expireType = JSON.stringify(res.expireType);
                this.expireTime = res.expireTime == null ? '' : Date.intlDateTimeFormat({ timestamp: res.expireTime, format: 'YYYY-MM-DD hh:mm:ss', zone: 'America/Los_Angeles' });
                this.orderRefundDeductEnable = res.orderRefundDeductEnable === 1;
            });
        },
        showTicketConfigPointsQrCodeEnabledModal(content) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: this.$t('tips'),
                hideFooter: true,
                //您在打印管理-订单小票样式中勾选了扫码获取积分，暂时无法关闭积分功能。
                content: `<div class="word-break">${content}</div>`
            });
        },
        //删除
        removeMealItem(del) {
            this.itemList = this.itemList.filter((item) => item.id !== del.id);
        },
        // 餐品关联弹框确认事件
        relevancyMeal(list) {
            this.itemList = list.map((item) => {
                item.name = `${item.mealName}${item.name ? `(${item.name})` : ''}`;
                return item;
            });
        },
        // 打开选择餐品弹框
        async openSelectMealModal() {
            const [allMealList, categories, mealList] = await this.getValues();

            this.$refs.RelevancyMealModal.open(this.itemIds, allMealList, categories, mealList);
        },
        // 获取分组列表数据
        async getMenuOthersList() {
            try {
                const data = {
                    menuType: 1,
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: false,
                    showWeight: 0
                };
                return await menu_others_list(data);
            } catch (error) {
                console.log(error);
            }
        },
        // 根据菜单分类获取餐品列表
        async getMealOthersChangeList() {
            try {
                const data = {
                    mealName: '',
                    menuType: 1,
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: false,
                    showWeight: 0
                };
                const res = await meal_others_change_list(data);
                return res;
            } catch (error) {
                console.log(error);
            }
        },
        async getValues() {
            this.loading = true;
            try {
                const [res1, res2] = await Promise.allSettled([this.getMenuOthersList(), this.getMealOthersChangeList()]);
                res2.value.forEach((item) => {
                    const array = [];
                    item.mealSpecificationList.map((tar) => {
                        const target = {
                            mealName: item.name,
                            priceAndSpecification: tar.name ? `${except100(tar.price)}/${tar.name}` : except100(tar.price),
                            paths: item.paths[0]?.join('/') ?? '',
                            check: this.itemIds.includes(tar.id),
                            menuId: item.menuId,
                            // disabled: this.itemIds.includes(tar.id),
                            ...tar
                        };
                        array.push(target);
                    });
                    item.newMealSpecificationList = array;
                    return item;
                });
                res1.value.forEach((item) => {
                    let num = 0;
                    const childSpecificationList = [];
                    item.childList = res2.value.filter((val) => val.menuId === item.menuId);
                    item.childList.map((tar) => {
                        num += tar.newMealSpecificationList.length;
                        childSpecificationList.push(...tar.newMealSpecificationList);
                    });
                    item.childLength = num;
                    item.childSpecificationList = childSpecificationList;
                    return item;
                });
                const array = [];
                res2.value.map((item) => {
                    array.push(...item.newMealSpecificationList);
                });
                return [res2.value, res1.value, array];
            } catch (error) {
                console.log(error);
            } finally {
                this.loading = false;
            }
        },
        //开关设置
        pointsSwitchChange(type, val) {
            // 类型配置映射：type -> { paramKey: 参数名, dataKey: 数据属性名, needValidation: 是否需要特殊验证 }
            const typeConfig = {
                1: { paramKey: 'pointsEnable', dataKey: 'pointsEnable', needValidation: true },
                2: { paramKey: 'redeemEnable', dataKey: 'redeemEnable', needValidation: false },
                3: { paramKey: 'orderRefundDeductEnable', dataKey: 'orderRefundDeductEnable', needValidation: false },
                4: { paramKey: 'orderObtainEnable', dataKey: 'orderObtainEnable', needValidation: true }
            };

            const config = typeConfig[type];
            if (!config) return;

            // 特殊验证：积分功能开关需要检查小票配置
            if (config.needValidation && this.ticketConfigPointsQrCodeEnabled) {
                this[config.dataKey] = !val;
                this.showTicketConfigPointsQrCodeEnabledModal(this.$t('ticketConfigPointsQrCodeEnabledTips'));
                return;
            }

            // 构建请求参数
            const params = {
                organizationId: this.organizationId,
                merchantId: this.merchantDetail.merchantId,
                earnNum: this.earnNum ? Number(this.earnNum) * 100 : '',
                redeemNum: this.redeemNum ? Number(this.redeemNum) : '',
                minAmount: this.minAmount ? Number(this.minAmount) * 100 : '',
                minPoints: this.minPoints,
                maxPoints: this.maxPoints,
                [config.paramKey]: val ? 1 : 0
            };

            // 统一的API调用处理
            point_setting_post(params).then(
                () => {
                    this.$message.success();
                },
                () => {
                    // 失败时回滚状态
                    this[config.dataKey] = !val;
                }
            );
        },
        selectYear(time) {
            let month = time.getMonth() + 1;
            let day = time.getDate();
            if (month == 2) {
                if (day == 29) {
                    return true;
                }
            }
            return false;
        },
        formatNumber(val) {
            let num = Number(1 / val);
            // 保留两位小数
            let fixed = num.toFixed(2);
            // 去掉末尾多余的 0 和小数点
            return fixed.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
        },
        formatRedeemPoints(num1, num2) {
            // num1: 用户输入的积分数
            // num2: 用户输入的金额（$）
            // 目标：比如 9积分:10元，应该展示10积分可抵扣$1
            if (!num1 || !num2) {
                return '';
            }
            let points = num1;
            let money = Math.trunc((num1 / num2) * 100) / 100;

            if (money < 1) {
                money = 1;
                points = num2; // 至少够1美元积分，积分按进位算
            }
            return this.langReplace(this.$t('pointsToCashRate'), [points, this.getPtEnglishUnit(points), money]);
        },
        getPtEnglishUnit(count) {
            if (count == 0 || count == 1) {
                return this.$t('pt');
            }
            return this.$t('pts');
        },
        handleInput(key) {
            validatorNum(this, key);
        }
    }
};
</script>

<style lang="scss" scoped>
.base {
    width: 100%;
}
.tag-box {
    padding: 5px;
    width: 360px;
    height: 100px;
    border: 1px solid #e6e6e6;
    border-radius: 4px;
}
</style>
