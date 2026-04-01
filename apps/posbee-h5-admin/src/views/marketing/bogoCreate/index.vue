<template>
    <div class="market">
        <div class="w-100 mb-12 d-flex justify-content-between">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="title"></SubTitle>
            </div>
        </div>
        <div class="default-card" style="padding: 2vh 5vw">
            <div class="d-flex align-items-center mb-20">
                <div class="d-flex">
                    <div class="d-flex align-items-center">{{ $t('enableBogo') }}</div>
                    <b-form-checkbox v-model="form.activityEnable" class="ml-12" switch :value="1" :unchecked-value="0"></b-form-checkbox>
                </div>
            </div>
            <div class="d-flex justify-content-between">
                <div class="left-part" style="width: 47%">
                    <validation-observer ref="bogoForm" tag="form">
                        <div class="fw-700">{{ $t('basicInfo') }}</div>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('enName') }}</span>
                                        </div>
                                    </template>
                                    <validation-provider #default="{ errors }" :name="$t('enName')" rules="required">
                                        <b-form-input v-trim v-model="form.enName" maxlength="100" :placeholder="$t('required')" :disabled="isDisabled" />
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </validation-provider>
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2" :label="$t('zhName')">
                                    <b-form-input v-trim v-model="form.zhName" maxlength="50" :disabled="isDisabled" />
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2" :label="$t('promotionNameSpanish')">
                                    <b-form-input v-trim v-model="form.esName" maxlength="50" :disabled="isDisabled" />
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <div class="line"></div>
                        <div class="mt-40 fw-700">{{ $t('promotionRules') }}</div>
                        <!-- 折扣率（本期不做） -->
                        <!-- <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('discountRate') }}</span>
                                        </div>
                                    </template>
                                    <validation-provider #default="{ errors }" :name="$t('discountRate')" rules="required|between:1,100">
                                        <div class="d-flex align-items-center flex-wrap" style="row-gap: 10px">
                                            <b-input-group>
                                                <b-form-input
                                                    v-trim
                                                    v-model="form.discountValue"
                                                    :placeholder="$t('required')"
                                                    :disabled="isDisabled"
                                                    @input="(event) => validateInput(event, 'discountValue')"
                                                />
                                                <b-input-group-append>
                                                    <span class="input-group-text border-left" :class="{ active: form.discountType === 1 }" @click="form.discountType = 1">$ off</span>
                                                </b-input-group-append>

                                                <b-input-group-append>
                                                    <span class="input-group-text border-left" :class="{ active: form.discountType === 2 }" @click="form.discountType = 2">% off</span>
                                                </b-input-group-append>
                                            </b-input-group>
                                        </div>
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </validation-provider>
                                </b-form-group>
                            </b-col>
                        </b-row> -->
                        <!-- 购买的餐品范围 -->
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('eligiblePurchaseTtems') }}</span>
                                        </div>
                                    </template>
                                    <div class="d-flex align-items-center">
                                        <vue-perfect-scrollbar id="group-body" class="tag-box mr-20">
                                            <el-tag
                                                class="mr-1 mb-1"
                                                style="color: #4f4f4f"
                                                v-for="item in buyList"
                                                :key="item.id"
                                                :closable="!isDisabled"
                                                effect="plain"
                                                @close="removeMealItem(item)"
                                            >
                                                {{ item.mealName }}
                                            </el-tag>
                                        </vue-perfect-scrollbar>
                                        <SubmitButton :loading="loading" class="w-136" @click="openSelectMealModal" :disabled="isDisabled">{{ $t('normalSelect') }}</SubmitButton>
                                    </div>
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <b-row></b-row>
                        <!-- 赠送的餐品范围（本期不做） -->
                        <!-- <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('赠送的餐品范围') }}</span>
                                        </div>
                                    </template>
                                    <div class="d-flex align-items-center">
                                        <vue-perfect-scrollbar id="group-body" class="tag-box mr-20">
                                            <el-tag
                                                class="mr-1 mb-1"
                                                style="color: #4f4f4f"
                                                v-for="(item, index) in mealList"
                                                :key="index"
                                                :closable="!isDisabled"
                                                effect="plain"
                                                @close="removeMealItem(item)"
                                            >
                                                {{ item.name }}
                                            </el-tag>
                                        </vue-perfect-scrollbar>
                                        <b-button variant="primary" class="w-136" @click="openSelectMealModal" :disabled="isDisabled">{{ $t('normalSelect') }}</b-button>
                                    </div>
                                </b-form-group>
                            </b-col>
                        </b-row> -->
                        <!-- 赠送的餐品范围 = 购买的餐品范围（本期不做） -->
                        <!-- <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-checkbox v-model="form.bogoRangeEquals" :value="1" :unchecked-value="0">{{ $t('赠送的餐品范围 = 购买的餐品范围') }}</b-form-checkbox>
                            </b-col>
                        </b-row> -->
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-checkbox v-model="form.bogoAllowManualSelect" :value="1" :unchecked-value="0" disabled>
                                    {{ $t('giftDishSelectionLimit') }}
                                </b-form-checkbox>
                            </b-col>
                        </b-row>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <validation-provider #default="{ errors }" :name="$t('bogoMax')" rules="required">
                                    <div class="mt-20 d-flex align-items-center" style="gap: 10px">
                                        <span>{{ $t('limitFree') }}</span>
                                        <b-form-input
                                            v-trim
                                            v-model="form.bogoMax"
                                            @input="(event) => validateInput(event, 'bogoMax')"
                                            :placeholder="$t('required')"
                                            :disabled="isDisabled"
                                            style="width: 100px"
                                        />
                                    </div>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </b-col>
                        </b-row>
                        <div class="mt-20 line"></div>
                        <div class="mt-40 fw-700">{{ $t('promotionPeriod') }}</div>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('weekdays') }}</span>
                                        </div>
                                    </template>
                                    <div class="d-flex">
                                        <validation-provider #default="{ errors }" :name="$t('weekdays')" rules="required">
                                            <b-form-checkbox-group v-model="activityWeeks">
                                                <b-form-checkbox v-for="(item, index) in weekArr" :key="index" :value="item.id">{{ item.label }}</b-form-checkbox>
                                            </b-form-checkbox-group>
                                            <small class="text-danger">{{ errors[0] }}</small>
                                        </validation-provider>
                                    </div>
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('startEndDate') }}</span>
                                        </div>
                                    </template>
                                    <div class="d-flex align-items-center flex-wrap" style="gap: 10px">
                                        <validation-provider #default="{ errors }" :name="$t('startDate')" rules="required">
                                            <div>
                                                <el-date-picker
                                                    v-model="startDay"
                                                    type="date"
                                                    format="MM/dd/yyyy"
                                                    :placeholder="$t('startDate')"
                                                    style="width: 160px"
                                                    :disabled="isDisabled"
                                                ></el-date-picker>
                                            </div>
                                            <small class="text-danger">{{ errors[0] }}</small>
                                        </validation-provider>
                                        <div class="mx-8">-</div>

                                        <validation-provider #default="{ errors }" :name="$t('endDate')" :rules="form.alwaysEnable ? '' : 'required'">
                                            <div class="mr-20">
                                                <el-date-picker
                                                    v-model="endDay"
                                                    :disabled="Boolean(form.alwaysEnable)"
                                                    type="date"
                                                    format="MM/dd/yyyy"
                                                    :placeholder="$t('endDate')"
                                                    style="width: 160px"
                                                ></el-date-picker>
                                            </div>
                                            <small class="text-danger">{{ errors[0] }}</small>
                                        </validation-provider>

                                        <b-form-checkbox v-model="form.alwaysEnable" :value="1" :unchecked-value="0">{{ $t('longTerm') }}</b-form-checkbox>
                                    </div>
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('timePeriod') }}</span>
                                        </div>
                                    </template>
                                    <div class="d-flex align-items-center flex-wrap" style="gap: 10px">
                                        <validation-provider #default="{ errors }" :name="$t('startTime')" rules="required">
                                            <div>
                                                <el-time-picker v-model="startTime" format="hh:mm A" :placeholder="$t('startTime')" style="width: 160px"></el-time-picker>
                                            </div>
                                            <small class="text-danger">{{ errors[0] }}</small>
                                        </validation-provider>
                                        <div class="mx-8">-</div>
                                        <validation-provider #default="{ errors }" :name="$t('endTime')" rules="required">
                                            <div>
                                                <el-time-picker v-model="endTime" format="hh:mm A" :placeholder="$t('endTime')" style="width: 160px"></el-time-picker>
                                            </div>
                                            <small class="text-danger">{{ errors[0] }}</small>
                                        </validation-provider>
                                    </div>
                                </b-form-group>
                            </b-col>
                        </b-row>
                    </validation-observer>
                </div>
                <div class="right-part w-50">
                    <div class="mb-20 fw-700">{{ $t('bogoPreview') }}</div>
                    <div class="right-content">
                        <div class="mt-20">
                            <img class="picture" src="@/assets/image/marketing/preview-bogo.png" alt="" />
                        </div>
                    </div>
                    <div class="mt-40 w-100 d-flex justify-content-end">
                        <b-button class="mr-20" variant="outline-primary" @click="$router.go(-1)">{{ $t('cancel') }}</b-button>
                        <SubmitButton :loading="submitLoading" :text="$t('save')" @click="submit" />
                    </div>
                </div>
            </div>
        </div>

        <!-- 选择餐品 -->
        <RelevancyMealModal ref="RelevancyMealModal" :is-count="true" @confirm="relevancyMeal"></RelevancyMealModal>
    </div>
</template>
<script>
import RelevancyMealModal from '@/components/NormalMealModal/RelevancyMealModal.vue';
import { menu_others_list, meal_others_change_list } from '@/api/modules/product';
import { except100 } from '@/utils/tools';

import { get_bogo_detail, bogo_create, bogo_edit } from '@/api/modules/bogo.js';
import { validatorInterger } from '@/utils/validators';
import { mapState } from 'vuex';
export default {
    components: { RelevancyMealModal },
    data() {
        return {
            submitLoading: false,
            form: {
                enName: '',
                zhName: '',
                esName: '',
                activityEnable: 1,
                alwaysEnable: 1,
                bogoRangeEquals: 1, //赠送的餐品范围=购买的餐品范围 0:否 1:是
                bogoAllowManualSelect: 1, //赠送的餐品不允许手动选择，必须与购买的餐品一致 0:否 1:是
                discountValue: 100, //折扣值
                discountType: 1, //折扣类型 1:折扣 2:金额
                bogoMax: 3 //相同商品最多赠送份数
            },
            initData: {},
            //活动日（周几）
            activityWeeks: [],
            startDay: '',
            endDay: '',
            //活动时间
            startTime: '',
            endTime: '',
            weekArr: [
                { id: 1, label: this.$t('mon') },
                { id: 2, label: this.$t('tue') },
                { id: 3, label: this.$t('wed') },
                { id: 4, label: this.$t('thu') },
                { id: 5, label: this.$t('fri') },
                { id: 6, label: this.$t('sat') },
                { id: 7, label: this.$t('sun') }
            ],
            //购买的餐品范围
            buyList: [],
            loading: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        buyIds() {
            return this.buyList.map((item) => item.id);
        },
        specMapName() {
            let result = {};
            this.buyList.map((item) => {
                result[item.id] = item.mealName;
            });
            return result;
        },
        title() {
            if (this.$route.query.id && !this.$route.query.copy) {
                return this.$t('editBogo');
            } else {
                return this.$t('createBogo');
            }
        },
        isDisabled() {
            if (!this.$route.query.id || this.$route.query.copy || !this.initData.startDay) return false;
            const date = this.initData.startDay;
            const time = JSON.parse(this.initData.activityTimes)[0].startTime;
            const now = Date.zoneDate({ timestamp: Date.now() }).startOf().valueOf();
            const flag = now >= this.combineDateAndTime(date, time);
            return Boolean(flag);
        }
    },
    created() {
        this.startDay = Date.zoneDate().startOf('day').format('MM/DD/YYYY hh:mm:ss A');
    },
    mounted() {
        if (this.$route.query.id) {
            this.bogoDetail(this.$route.query.id);
        }
    },
    methods: {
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
                            check: this.buyIds.includes(tar.id),
                            menuId: item.menuId,
                            // disabled: this.buyIds.includes(tar.id),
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

        //详情
        bogoDetail(id) {
            get_bogo_detail({ id }).then((res) => {
                this.initData = res;
                this.form.activityEnable = res.activityEnable;
                this.form.enName = res.enName;
                this.form.zhName = res.zhName;
                this.form.esName = res.esName;
                this.form.discountValue = res.discountValue;
                this.form.alwaysEnable = res.alwaysEnable;
                this.form.bogoRangeEquals = res.bogoRangeEquals;
                this.form.bogoAllowManualSelect = res.bogoAllowManualSelect;
                this.form.discountType = res.discountType;
                this.form.bogoMax = res.bogoMax;
                this.startDay = Date.intlDateTimeFormat({ timestamp: res.startDay, format: 'MM/DD/YYYY' });
                this.endDay = Date.intlDateTimeFormat({ timestamp: res.endDay, format: 'MM/DD/YYYY' });

                this.activityWeeks = JSON.parse(res.activityWeeks);
                const startTime = this.combineDateAndTime(Date.now(), JSON.parse(res.activityTimes)[0].startTime);
                const endTime = this.combineDateAndTime(Date.now(), JSON.parse(res.activityTimes)[0].endTime);
                this.startTime = Date.intlDateTimeFormat({ timestamp: startTime, format: 'MM/DD/YYYY hh:mm:ss A' });
                this.endTime = Date.intlDateTimeFormat({ timestamp: endTime, format: 'MM/DD/YYYY hh:mm:ss A' });

                this.buyList = res.buyNameVOs.map((item) => {
                    item.mealName = item.name;
                    return item;
                });
            });
        },
        //创建
        bogoCreate(params) {
            bogo_create(params)
                .then((res) => {
                    this.$message.success();
                    this.$router.go(-1);
                })
                .finally(() => {
                    this.submitLoading = false;
                });
        },
        //编辑
        bogoEdit(params) {
            bogo_edit(params)
                .then((res) => {
                    this.$message.success();
                    this.$router.go(-1);
                })
                .finally(() => {
                    this.submitLoading = false;
                });
        },
        //保存
        submit() {
            this.$refs.bogoForm.validate().then((success) => {
                if (!success) {
                    return;
                }
                if (this.buyList.length == 0) {
                    this.$message.error(this.langReplace(this.$t('requiredTips'), this.$t('eligiblePurchaseTtems')));
                    return;
                }
                const startDay = Date.localTimestampToTimezone({ timestamp: this.startDay });
                const endDay = Date.localTimestampToTimezone({ timestamp: this.endDay }) + 24 * 60 * 60 * 1000 - 1000;
                if (!this.form.alwaysEnable && startDay > endDay) {
                    this.$message.error(this.$t('startsEndDayVerif'));
                    return;
                }
                this.startTime = this.setSeconds(this.startTime, 0);
                this.endTime = this.setSeconds(this.endTime, 59);
                const startTime = this.combineDateAndTime(Date.zoneDate().startOf('day').valueOf(), Date.localTimestampToTimezone({ timestamp: this.startTime }));
                const endTime = this.combineDateAndTime(Date.zoneDate().startOf('day').valueOf(), Date.localTimestampToTimezone({ timestamp: this.endTime }));
                if (this.setSeconds(startTime, 0) >= this.setSeconds(endTime, 0)) {
                    this.$message.error(this.$t('startsEndTimeVerif'));
                    return;
                }
                this.submitLoading = true;
                const params = {
                    merchantId: this.merchantDetail.merchantId,
                    ...this.form,
                    startDay: startDay,
                    endDay: endDay,
                    activityWeeks: JSON.stringify(this.activityWeeks),
                    activityTimes: JSON.stringify([{ startTime: startTime, endTime: endTime }]),
                    buyIds: this.buyIds,
                    freeIds: this.buyIds,
                    specMapName: this.specMapName
                };
                if (this.$route.query.id) {
                    //复制
                    if (this.$route.query.copy) {
                        this.bogoCreate(params);
                    } else {
                        //编辑
                        params.id = this.$route.query.id;
                        this.bogoEdit(params);
                    }
                } else {
                    //创建
                    this.bogoCreate(params);
                }
            });
        },
        //删除
        removeMealItem(del) {
            this.buyList = this.buyList.filter((item) => item.id !== del.id);
        },
        // 餐品关联弹框确认事件
        relevancyMeal(list) {
            this.buyList = list.map((item) => {
                item.mealName = `${item.mealName}${item.name ? `(${item.name})` : ''}`;
                return item;
            });
        },
        // 打开选择餐品弹框
        async openSelectMealModal() {
            const [allMealList, categories, mealList] = await this.getValues();

            this.$refs.RelevancyMealModal.open(this.buyIds, allMealList, categories, mealList);
        },

        //正整数过滤
        validateInput(event, fieldName) {
            if (event > 999) {
                setTimeout(() => {
                    this.form[fieldName] = 999;
                }, 0);
                return;
            }
            // 使用 validatorInterger 函数进行校验和过滤
            this.$nextTick(() => {
                this.form[fieldName] = validatorInterger(event);
            });
        },
        //拼接日期和时分秒
        combineDateAndTime(dateTs, timeTs) {
            // 拆分日期部分
            const datePart = Date.intlDateTimeFormat({ timestamp: dateTs, format: 'MM/DD/YYYY hh:mm:ss A' }).split(' ')[0]; // MM/DD/YYYY
            const time = Date.intlDateTimeFormat({ timestamp: timeTs, format: 'MM/DD/YYYY hh:mm:ss A' });
            // 拆分时分秒 + AM/PM
            const timePart = time.split(' ')[1] + ' ' + time.split(' ')[2]; // hh:mm:ss A

            const result = Date.convertToTimeStringInTimezone({ timeString: `${datePart} ${timePart}` });
            // 拼接
            return result;
        },
        setSeconds(timestamp, fixedSeconds = 0) {
            const date = new Date(timestamp);
            date.setSeconds(fixedSeconds, 0); // 设置秒数和毫秒数
            return date.getTime();
        }
    }
};
</script>
<style lang="scss" scoped>
.active {
    background: #7367f0;
}
.week {
    padding: 6px 10px;
    color: #7367f0;
    background-color: #fff;
    border-radius: 4px;
    border: 1px solid #7367f0;
    cursor: pointer;
    &.active {
        color: #fff;
        background-color: #7367f0;
    }
}
.tag-box {
    padding: 5px;
    width: 100%;
    height: 100px;
    border: 1px solid #e6e6e6;
    border-radius: 4px;
}
.right-part {
    padding: 3vw;
    border-left: 1px solid #e6e6e6;
    .right-content {
        display: flex;
        flex-direction: column;
        align-items: center;
    }
    .picture {
        width: 376px;
        height: 679px;
        border: 1px solid #e6e6e6;
        border-radius: 10px;
    }
}

::v-deep .form-row {
    align-items: center;
}
</style>
