<template>
    <div class="market">
        <div class="w-100 mb-12 d-flex justify-content-between">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="title"></SubTitle>
            </div>
        </div>
        <div class="default-card" style="padding: 2vh 5vw">
            <div class="d-flex align-items-center mb-40">
                <div class="mr-40">{{ $t('activityScene') }}</div>
                <Tabs
                    :isDisabled="isDisabled"
                    :tabs="sceneTabs"
                    :currentIndex="tabsIndex"
                    @switchTab="
                        (item) => {
                            form.activitySceneType = item.id;
                        }
                    "
                />
                <div class="d-flex ml-40">
                    <div class="d-flex align-items-center">{{ $t('activateActivity') }}</div>
                    <b-form-checkbox v-model="activityEnable" class="ml-12" switch></b-form-checkbox>
                </div>
            </div>
            <div class="d-flex justify-content-between">
                <div class="left-part" style="width: 47%">
                    <validation-observer ref="happyHourForm" tag="form">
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
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('activityChannels') }}</span>
                                        </div>
                                    </template>
                                    <validation-provider #default="{ errors }" :name="$t('activityChannels')" rules="required">
                                        <b-form-checkbox-group v-model="activityChannels">
                                            <b-form-checkbox v-for="(item, index) in channelArr" :disabled="(index == 0 && form.activityCrowd == 2) || isDisabled" :key="index" :value="item.id">
                                                {{ item.label }}
                                            </b-form-checkbox>
                                        </b-form-checkbox-group>
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </validation-provider>
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('eligibleCustomers') }}</span>
                                        </div>
                                    </template>
                                    <b-form-group>
                                        <b-form-radio-group v-model="form.activityCrowd" :disabled="isDisabled" :options="options" class="demo-inline-spacing" name="radio-inline" />
                                    </b-form-group>
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <div class="line"></div>
                        <div class="mt-40 fw-700">{{ $t('discountManage') }}</div>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('discountRate') }}</span>
                                        </div>
                                    </template>
                                    <validation-provider #default="{ errors }" :name="$t('discountRate')" rules="required|between:1,100">
                                        <div class="d-flex align-items-center flex-wrap" style="row-gap: 10px">
                                            <b-input-group class="w-160">
                                                <b-form-input
                                                    v-trim
                                                    v-model="form.discountRate"
                                                    :placeholder="$t('required')"
                                                    :disabled="isDisabled"
                                                    @input="(event) => validateInput(event, 'discountRate')"
                                                />
                                                <b-input-group-append is-text class="mr-20">%</b-input-group-append>
                                            </b-input-group>
                                            <div class="d-flex align-items-center" style="flex-shrink: 0">
                                                <div class="mr-8">{{ $t('recommend') }}</div>
                                                <b-button :disabled="isDisabled" variant="primary" class="mr-8 px-8" v-for="(rate, index) in recommendArr" :key="index" @click="recommendRate(rate)">
                                                    {{ rate }}%
                                                </b-button>
                                            </div>
                                        </div>
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </validation-provider>
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2" v-show="form.activitySceneType == 2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('discountGroups') }}</span>
                                        </div>
                                    </template>
                                    <div class="d-flex align-items-center">
                                        <vue-perfect-scrollbar id="group-body" class="tag-box mr-20">
                                            <el-tag
                                                class="mr-1 mb-1"
                                                style="color: #4f4f4f"
                                                v-for="(item, index) in groupList"
                                                :key="index"
                                                :closable="!isDisabled"
                                                effect="plain"
                                                @close="removeGroupItem(item)"
                                            >
                                                {{ item.name }}
                                            </el-tag>
                                        </vue-perfect-scrollbar>
                                        <b-button variant="primary" class="w-90" @click="openAddMealGroupingModal" :disabled="isDisabled">{{ $t('normalSelect') }}</b-button>
                                    </div>
                                </b-form-group>
                                <b-form-group label-cols="2" v-show="form.activitySceneType == 3">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('discountDishes') }}</span>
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
                        </b-row>
                        <div class="line"></div>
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

                                        <validation-provider #default="{ errors }" :name="$t('endDate')" :rules="alwaysEnable ? '' : 'required'">
                                            <div class="mr-20">
                                                <el-date-picker
                                                    v-model="endDay"
                                                    :disabled="alwaysEnable"
                                                    type="date"
                                                    format="MM/dd/yyyy"
                                                    :placeholder="$t('endDate')"
                                                    style="width: 160px"
                                                ></el-date-picker>
                                            </div>
                                            <small class="text-danger">{{ errors[0] }}</small>
                                        </validation-provider>

                                        <b-form-checkbox v-model="alwaysEnable">{{ $t('longTerm') }}</b-form-checkbox>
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
                    <div class="mb-20 fw-700">{{ $t('happyHourPreview') }}</div>
                    <div class="right-content">
                        <Tabs
                            :tabs="channelArr"
                            @switchTab="
                                (item) => {
                                    this.previewTabIndex = item.id;
                                }
                            "
                        />
                        <div class="mt-20">
                            <img class="picture" :src="previewImg" alt="" />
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
        <SelectMealModal ref="selectMealModal" :is-count="true" :is-contain-del="true" @confirm="relevancyMeal"></SelectMealModal>
        <!-- 选择分组 -->
        <SelectGroupModal ref="SelectGroupModal" :menuList="menuList" :initData="groupList" @confirm="groupConfirm" />
    </div>
</template>
<script>
import { get_happy_hour_detail, happy_hour_create, happy_hour_edit } from '@/api/modules/happyHour.js';
import { menu_others_menu_all_list } from '@/api/modules/product';
import SelectMealModal from '@/views/product/charging/components/SelectMealModal.vue';
import SelectGroupModal from '@/views/marketing/happyHourCreate/components/SelectGroupModal.vue';
import Tabs from '@/views/marketing/happyHourCreate/components/Tabs.vue';
import { validatorInterger } from '@/utils/validators';
import { mapState } from 'vuex';
export default {
    components: { Tabs, SelectMealModal, SelectGroupModal },
    data() {
        this.options = [
            { text: this.$t('allCustomers'), value: 1 },
            { text: this.$t('membersOnly'), value: 2 }
        ];
        return {
            submitLoading: false,
            form: {
                activitySceneType: 1,
                enName: '',
                zhName: '',
                esName: '',
                discountRate: '',
                activityCrowd: 1
            },
            initData: {},
            activityEnable: true,
            alwaysEnable: true,
            //活动渠道
            activityChannels: [5],
            //活动日（周几）
            activityWeeks: [],
            startDay: '',
            endDay: '',
            //活动时间
            startTime: '',
            endTime: '',

            //场景
            tabsIndex: 0,
            sceneTabs: [
                { id: 1, label: this.$t('orderDiscount') },
                { id: 2, label: this.$t('groupDiscount') },
                { id: 3, label: this.$t('dishesDiscounts') }
            ],
            //活动渠道
            channelArr: [
                { id: 5, label: 'POS', preview: require('@/assets/image/marketing/preview-pos.png') },
                { id: 6, label: 'Kiosk', preview: require('@/assets/image/common/preview-kiosk.png') },
                { id: 1, label: this.$t('onlineOrder'), preview: require('@/assets/image/common/preview-online-order.png') }
            ],
            //推荐折扣率
            recommendArr: [20, 30, 50],
            weekArr: [
                { id: 1, label: this.$t('mon') },
                { id: 2, label: this.$t('tue') },
                { id: 3, label: this.$t('wed') },
                { id: 4, label: this.$t('thu') },
                { id: 5, label: this.$t('fri') },
                { id: 6, label: this.$t('sat') },
                { id: 7, label: this.$t('sun') }
            ],
            //选择的餐品
            mealList: [],
            //选择的分组
            groupList: [],
            menuList: [],
            previewTabIndex: 5
        };
    },
    watch: {
        'form.activityCrowd': {
            handler(newVal) {
                if (newVal == 2) {
                    this.activityChannels = this.activityChannels.filter((item) => item !== 5);
                }
            },
            deep: true
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        chosenIds() {
            switch (this.form.activitySceneType) {
                case 1:
                    return [];
                case 2:
                    return this.groupList.map((item) => item.menuId);
                case 3:
                    return this.mealList.map((item) => item.mealId);
            }
        },
        previewImg() {
            const channel = this.channelArr.find((item) => item.id === this.previewTabIndex);
            return channel ? channel.preview : this.channelArr[0].preview;
        },
        title() {
            if (this.$route.query.id && !this.$route.query.copy) {
                return this.$t('editHappyHour');
            } else {
                return this.$t('createHappyHour');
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
            this.happyHourDetail(this.$route.query.id);
        }
    },
    methods: {
        //详情
        happyHourDetail(id) {
            get_happy_hour_detail({ id }).then((res) => {
                this.initData = res;
                this.form.activitySceneType = res.activitySceneType;
                this.tabsIndex = this.sceneTabs.findIndex((item) => item.id === res.activitySceneType);
                this.form.enName = res.enName;
                this.form.zhName = res.zhName;
                this.form.esName = res.esName;
                this.form.discountRate = res.discountRate;
                this.form.activityCrowd = res.activityCrowd;
                this.startDay = Date.intlDateTimeFormat({ timestamp: res.startDay, format: 'MM/DD/YYYY' });
                this.endDay = Date.intlDateTimeFormat({ timestamp: res.endDay, format: 'MM/DD/YYYY' });
                this.activityEnable = res.activityEnable ? true : false;
                this.alwaysEnable = res.alwaysEnable ? true : false;
                this.activityChannels = JSON.parse(res.activityChannels);
                this.activityWeeks = JSON.parse(res.activityWeeks);
                const startTime = this.combineDateAndTime(Date.now(), JSON.parse(res.activityTimes)[0].startTime);
                const endTime = this.combineDateAndTime(Date.now(), JSON.parse(res.activityTimes)[0].endTime);
                this.startTime = Date.intlDateTimeFormat({ timestamp: startTime, format: 'MM/DD/YYYY hh:mm:ss A' });
                this.endTime = Date.intlDateTimeFormat({ timestamp: endTime, format: 'MM/DD/YYYY hh:mm:ss A' });
                if (res.activitySceneType == 2) {
                    this.groupList = res.chosenNameVOs.map((item) => {
                        item.menuId = item.id;
                        return item;
                    });
                } else if (res.activitySceneType == 3) {
                    this.mealList = res.chosenNameVOs.map((item) => {
                        item.mealId = item.id;
                        return item;
                    });
                }
            });
        },
        //创建
        happyHourCreate(params) {
            happy_hour_create(params)
                .then((res) => {
                    this.$message.success();
                    this.$router.go(-1);
                })
                .finally(() => {
                    this.submitLoading = false;
                });
        },
        //编辑
        happyHourEdit(params) {
            happy_hour_edit(params)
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
            this.$refs.happyHourForm.validate().then((success) => {
                if (!success) {
                    return;
                }
                if (this.form.activitySceneType == 2 && this.groupList.length == 0) {
                    this.$message.error(this.langReplace(this.$t('requiredTips'), this.$t('discountGroups')));
                    return;
                }
                if (this.form.activitySceneType == 3 && this.mealList.length == 0) {
                    this.$message.error(this.langReplace(this.$t('requiredTips'), this.$t('discountDishes')));
                    return;
                }
                const startDay = Date.localTimestampToTimezone({ timestamp: this.startDay });
                const endDay = Date.localTimestampToTimezone({ timestamp: this.endDay }) + 24 * 60 * 60 * 1000 - 1000;
                if (!this.alwaysEnable && startDay > endDay) {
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
                    activityEnable: this.activityEnable ? 1 : 0,
                    alwaysEnable: this.alwaysEnable ? 1 : 0,
                    activityChannels: JSON.stringify(this.activityChannels),
                    activityWeeks: JSON.stringify(this.activityWeeks),
                    activityTimes: JSON.stringify([{ startTime: startTime, endTime: endTime }]),
                    chosenIds: this.chosenIds,
                    activityCrowd: this.form.activityCrowd
                };
                if (this.$route.query.id) {
                    //复制
                    if (this.$route.query.copy) {
                        this.happyHourCreate(params);
                    } else {
                        //编辑
                        params.id = this.$route.query.id;
                        this.happyHourEdit(params);
                    }
                } else {
                    //创建
                    this.happyHourCreate(params);
                }
            });
        },
        //推荐折扣率
        recommendRate(rate) {
            this.form.discountRate = rate;
        },
        //删除
        removeMealItem(del) {
            this.mealList = this.mealList.filter((item) => item.mealId !== del.mealId);
        },
        //删除分组
        removeGroupItem(del) {
            this.groupList = this.groupList.filter((item) => item.menuId !== del.menuId);
        },
        // 餐品关联弹框确认事件
        relevancyMeal(list) {
            this.mealList = list;
        },
        // 打开选择餐品弹框
        openSelectMealModal() {
            this.$refs.selectMealModal.open(this.mealList, false);
        },
        // 打开添加餐品分组弹窗
        async openAddMealGroupingModal() {
            // 获取餐品分组数据
            const params = { merchantId: this.merchantDetail.merchantId, isContainDel: true, menuType: 1 };
            const res = await menu_others_menu_all_list(params);
            this.menuList = res;

            // 打开餐品分组弹框
            this.$refs.SelectGroupModal.visible = true;
        },
        // 分组弹框确认
        groupConfirm(groupList) {
            // 修改分组列表
            this.groupList = groupList;
        },

        //正整数过滤
        validateInput(event, fieldName) {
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
