<template>
    <Modal :title="$t('lunchHour')" v-model="setLunchHourModal.visible" :confirm-text="confirmText" :cancel-text="$t('closeBtn')" @confirm="submitFun" @cancel="close">
        <div class="p-20">
            <LineTitle :title="$t('sellingPeriod')" class="mb-20"></LineTitle>
            <div class="periods mb-20">
                <div v-for="(period, index) in periodList" :key="index">
                    <PeriodItem
                        :index="index"
                        :date="period.date"
                        :start-time="period.startTime"
                        :end-time="period.endTime"
                        :show-delete="periodList.length > 1"
                        @deleteFun="deletePeriodFun(index)"
                        @updateWeek="(week) => updateWeek(week, index)"
                        @updateTime="(timeArr) => updateTime(timeArr, index)"
                    />
                </div>
            </div>
            <b-button class="p-0" variant="link" @click="addPeriodFun">
                <feather-icon icon="PlusIcon" size="16" />
                {{ $t('addPeriod') }}
            </b-button>
            <div class="dates">
                <span>{{ $t('unSupportDate') }}</span>
                <el-date-picker
                    ref="datePicker"
                    v-model="unsupportedDate"
                    value-format="yyyy-MM-dd"
                    format="dd/MM/yyyy"
                    type="dates"
                    style="width: 100%"
                    @change="dateChange"
                    :placeholder="$t('multipleDate')"
                ></el-date-picker>
            </div>
            <LineTitle :title="$t('onlineShowSettings')" class="mb-20"></LineTitle>
            <div class="mb-20 d-flex align-items-center" style="height: 24px">
                <span>{{ $t('onlineShowSetting1') }}</span>
                <b-form-checkbox style="margin-left: 36px" :checked="onlineShowEnable" name="check-button" switch inline @change="switchChange" />
            </div>
            <div class="d-flex align-items-center">
                <span>{{ $t('onlineShowSetting2') }}</span>
                <b-input-group v-if="isZhLang" style="width: 250px; margin-left: 24px" prepend="以">
                    <b-form-input v-model="menuPre" :maxlength="maxlength" />
                    <b-input-group-append>
                        <b-dropdown :text="patch" variant="outline-primary" right>
                            <b-dropdown-item @click="changeMenuPreType(1)">{{ $t('start') }}</b-dropdown-item>
                            <b-dropdown-item @click="changeMenuPreType(2)">{{ $t('end') }}</b-dropdown-item>
                        </b-dropdown>
                    </b-input-group-append>
                </b-input-group>
                <b-input-group v-else style="width: 230px; margin-left: 24px">
                    <b-input-group-prepend>
                        <b-dropdown :text="patch" variant="outline-primary" right>
                            <b-dropdown-item @click="changeMenuPreType(1)">{{ $t('start') }}</b-dropdown-item>
                            <b-dropdown-item @click="changeMenuPreType(2)">{{ $t('end') }}</b-dropdown-item>
                        </b-dropdown>
                    </b-input-group-prepend>
                    <b-form-input v-model="menuPre" :maxlength="maxlength" />
                </b-input-group>
            </div>
        </div>
    </Modal>
</template>

<script>
import { meal_setting_update } from '@/api/modules/product';
import PeriodItem from './PeriodItem.vue';
import dayjs from '@/utils/dayjs';
import i18n from '@/libs/i18n';
import { mapState } from 'vuex';

export default {
    components: {
        PeriodItem
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['groupsList', 'menuType', 'menuSetDetail', 'setLunchHourModal']),
        confirmText() {
            if (this.groupsList.length) {
                return this.$t('save');
            } else {
                return this.$t('nextToSelectedMeal');
            }
        },
        maxlength() {
            if (this.menuPreType === 1) {
                return 5;
            } else if (this.menuPreType === 2) {
                return 10;
            }
        },
        isZhLang() {
            const curLocale = localStorage.getItem('posbee_lang');
            return curLocale === 'zh-hans';
        }
    },
    data() {
        return {
            periodList: [
                {
                    date: [
                        {
                            label: 'Su',
                            dateOfWeek: 'Sun',
                            dayNum: 7,
                            status: 0
                        },
                        {
                            label: 'Mo',
                            dateOfWeek: 'Mon',
                            dayNum: 1,
                            status: 0
                        },
                        {
                            label: 'Tu',
                            dateOfWeek: 'Tue',
                            dayNum: 2,
                            status: 0
                        },
                        {
                            label: 'We',
                            dateOfWeek: 'Wed',
                            dayNum: 3,
                            status: 0
                        },
                        {
                            label: 'Th',
                            dateOfWeek: 'Thu',
                            dayNum: 4,
                            status: 0
                        },
                        {
                            label: 'Fr',
                            dateOfWeek: 'Fri',
                            dayNum: 5,
                            status: 0
                        },
                        {
                            label: 'Sa',
                            dateOfWeek: 'Sat',
                            dayNum: 6,
                            status: 0
                        }
                    ],
                    startTime: null,
                    endTime: null
                }
            ],
            unsupportedDate: [],
            menuPre: 'L.',
            menuPreType: 1,
            onlineShowEnable: true,
            patch: i18n.t('start')
        };
    },
    watch: {
        'setLunchHourModal.visible': {
            handler(newVal) {
                this.$store.dispatch('menuList/getMenuSetDetail');
            },
            immediate: true
        },
        menuSetDetail: {
            handler(newVal) {
                if (this.setLunchHourModal.visible) {
                    this.menuPre = newVal.menuPre;
                    this.menuPreType = newVal.menuPreType;
                    this.patch = newVal.menuPreType === 1 ? this.$t('start') : this.$t('end');
                    this.unsupportedDate = newVal.unsupportedDate;
                    this.onlineShowEnable = newVal.onlineShowEnable ? true : false;
                    const hasData = Object.keys(newVal.businessTimeSettingVO?.weekAvailableTimeVO).length;
                    if (hasData) {
                        this.periodList = this.reduceTime(newVal.businessTimeSettingVO?.weekAvailableTimeVO);
                    }
                }
            },
            immediate: true
        }
    },
    methods: {
        //保持
        submitFun() {
            // const unsupportedDate = this.unsupportedDate?.map((item) => {
            //     return this.dateFormate(item)
            // })
            const updateBusinessTime = [];
            let hasError = false;
            this.periodList.forEach((item) => {
                if (!item.startTime || !item.endTime) {
                    if (!hasError) {
                        // 如果尚未提示过，触发一次提示
                        this.$message.error('售卖时段不能为空');
                        hasError = true; // 设置为已经提示过
                    }
                    return; // 终止当前迭代
                }
                item.date.map((weekItem) => {
                    updateBusinessTime.push({
                        dateOfWeek: weekItem.dateOfWeek,
                        dayNum: weekItem.dayNum,
                        startTime: this.setDateToToday(item.startTime),
                        endTime: this.setDateToToday(item.endTime),
                        status: weekItem.status
                    });
                });
            });
            if (hasError) {
                return;
            }
            const params = {
                // mealIds: '',
                menuPre: this.menuPre, //菜单前缀
                menuPreType: this.menuPreType, //菜单前缀类型 1开头 2结尾
                menuType: this.menuType,
                merchantId: this.merchantDetail.merchantId,
                onlineShowEnable: this.onlineShowEnable ? 1 : 0, //是否线上显示
                type: 1, //类别 1 LH
                unsupportedDate: this.unsupportedDate, //不支持日期
                updateBusinessInfoDTO: {
                    merchantId: this.merchantDetail.merchantId,
                    availableType: 2,
                    type: 5,
                    updateBusinessTime: {
                        businessTimeList: updateBusinessTime
                    }
                }
            };
            meal_setting_update(params).then(() => {
                this.$message.success();
                if (!this.groupsList.length) {
                    this.$emit('openSelMeal');
                } else {
                    this.$store.dispatch('menuList/getGroupsList');
                }
                this.close();
            });
        },
        //添加新的可售时段
        addPeriodFun() {
            this.periodList.push({
                date: [],
                startTime: null,
                endTime: null
            });
        },
        deletePeriodFun(index) {
            this.periodList.splice(index, 1);
        },
        updateWeek(week, index) {
            let currentIndex = this.periodList[index].date.findIndex((item) => {
                return item.dateOfWeek === week.dateOfWeek;
            });
            let activeNum = 0;
            this.periodList[index].date.map((item) => {
                if (item.status === 1) {
                    activeNum++;
                }
            });
            if (currentIndex !== -1 && this.periodList[index].date[currentIndex].status) {
                //取消选中
                // this.periodList[index].date.splice(currentIndex, 1)//从数组中删除此日期
                if (activeNum <= 1) return;
                this.periodList[index].date[currentIndex].status = 0;
                this.periodList[index].date = [...this.periodList[index].date]; //触发 Vue.js 的响应式更新
            } else {
                //添加选中
                this.periodList.forEach((period, i) => {
                    //删除所有同一天的
                    period.date.map((item, wi) => {
                        if (item.dateOfWeek === week.dateOfWeek) {
                            period.date.splice(wi, 1);
                        }
                    });
                });
                week.status = 1;
                this.periodList[index].date.push(week);
            }
        },
        //更新可售时段
        updateTime(timeArr, index) {
            this.periodList[index].startTime = timeArr[0];
            this.periodList[index].endTime = timeArr[1];
        },
        //不支持日期变化
        dateChange(dateList) {
            console.log('dateList', dateList);
            this.unsupportedDate = dateList.sort((a, b) => new Date(a) - new Date(b));
        },
        //时间格式化
        dateFormate(time) {
            const dateObject = new Date(time);
            const year = dateObject.getFullYear(); // 获取年份
            const month = ('0' + (dateObject.getMonth() + 1)).slice(-2); // 获取月份
            const day = ('0' + dateObject.getDate()).slice(-2); // 获取日期
            return `${year}-${month}-${day}`;
        },
        //线上显示设置开关
        switchChange(val) {
            this.onlineShowEnable = val;
        },
        //切换前后缀
        changeMenuPreType(type) {
            this.menuPreType = type;
            if (type === 1) {
                this.menuPre = this.menuPre.substring(0, 5);
                this.patch = this.$t('start');
            } else if (type === 2) {
                this.patch = this.$t('end');
            }
        },
        //关闭弹窗
        close() {
            this.$store.commit('menuList/SET_SET_LUNCH_HOUR_MODAL', {
                visible: false
            });
        },
        //对比时间分组
        reduceTime(originalData) {
            // 创建一个空数组，用于存储结果
            let groupedData = [];
            // 创建一个对象，用于存储已经存在的开始和结束时间
            let timeKeys = {};
            // 遍历原始数据
            for (const key in originalData) {
                if (originalData.hasOwnProperty(key)) {
                    const array = originalData[key];
                    array.forEach((obj) => {
                        let timeKey = `${obj.startTime}-${obj.endTime}`;
                        obj.label = obj.dateOfWeek.slice(0, 2);
                        const { startTime, endTime, type, ...other } = obj;
                        if (timeKeys[timeKey] === undefined) {
                            // 如果当前时间组合尚未出现，创建一个新对象，并将其添加到结果数组中
                            timeKeys[timeKey] = groupedData.length;
                            groupedData.push({
                                startTime: startTime,
                                endTime: endTime,
                                date: [other]
                            });
                        } else {
                            // 如果时间组合已经存在，将当前对象添加到对应的数组中
                            let index = timeKeys[timeKey];
                            groupedData[index].date.push(other);
                        }
                    });
                }
            }
            return groupedData;
        },
        //将传入的时间戳或dayjs对象修改为今天 或指定时间的日期
        setDateToToday(time, current) {
            const isDayjs = dayjs.isDayjs(time);

            const currentTime = dayjs(current);

            // 如果是dayjs对象就直接使用，不是则创建一个dayjs对象
            const timeDate = isDayjs ? time : dayjs(time);
            // 设置年份、月份和日期为今天的日期
            const newTime = timeDate.set('year', currentTime.year()).set('month', currentTime.month()).set('date', currentTime.date());

            // 返回更新后的时间戳
            return isDayjs ? newTime : newTime.valueOf();
        }
    }
};
</script>

<style lang="scss">
.periods {
    width: 100%;
    height: fit-content;
    display: flex;
    flex-direction: column;
    gap: 16px;
}
.dates {
    width: 100%;
    padding: 20px 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
}
</style>
