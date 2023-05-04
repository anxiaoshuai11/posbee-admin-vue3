<template>
    <div>
        <!-- 线上点餐设置 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <LineTitle :title="$t('onlineOrderSwitchSetting')"></LineTitle>
            <b-table :items="items" :fields="fields" outlined responsive="lg" class="mt-2 w-560">
                <template v-slot:cell(name1)="row">
                    <b-form-checkbox v-model="row.self" @change="row.toggleDetails"></b-form-checkbox>
                </template>
                <template v-slot:cell(name2)="row">
                    <b-form-checkbox v-model="row.name2" @change="row.toggleDetails"></b-form-checkbox>
                </template>
                <template v-slot:cell(name3)="row">
                    <b-form-checkbox v-model="row.name3" @change="row.toggleDetails"></b-form-checkbox>
                </template>
            </b-table>
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>
        <!-- 线上点餐语言 -->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <LineTitle :title="$t('onlineOrderLanguage')"></LineTitle>
            <div class="mt-2 d-flex color333 flex-start">
                <span class="mr-1">{{ $t('multiLanguageSwitch') }}</span>
                <b-form-checkbox v-model="languageSwitch" name="check-button" switch inline @change="waitSwitchChange">
                </b-form-checkbox>
            </div>
            <div class="color999 mt-2">*如果开启多语言切换功能，则点餐页面会提供切换语言的功能</div>
            <div class="d-flex align-items-center mt-2">
                <div class="color333 mr-1">选择语言</div>
                <v-select class="w-160" v-model="item.start" label="label" :options="foods" :clearable="false" />
            </div>
            <div class="d-flex align-items-center mt-2">
                <div class="color333 mr-1">已选择</div>
                <el-tag v-for="item in languageTags" :key="item.label" :type="item.type" closable class="mx-8">
                    {{ item.label }}
                </el-tag>
            </div>
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>
        <!-- 线上营业时间 -->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('onlineBussinessHours')"></LineTitle>
            <b-row class="mt-2">
                <b-col cols="12" lg="2" md="4">
                    <v-select v-model="limitTmeType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="title"
                        :options="limitTimeTypeOption" :clearable="false" />
                </b-col>
            </b-row>
            <b-row v-show="limitTmeType.type === 'day'">
                <b-col sm="12" md="12" lg="">
                    <DaySet ref="DaySet" v-model="daySetTimeArr"></DaySet>
                </b-col>
            </b-row>
            <b-row v-show="limitTmeType.type === 'week'">
                <b-col sm="12" md="12" lg="">
                    <WeekSet ref="WeekSet" v-model="weekSetTimeArr"></WeekSet>
                </b-col>
            </b-row>

            <!--设置成功后，线上等位的排队取号页面中，客户可以在以上配置的时间段提交等位订单-->
            <div class="mt-2 font-small-2 color999">{{ $t('waitLimitRemark') }}</div>
            <!--保存-->
            <b-button class="w-95 mt-4" variant="primary" @click="saveBusinessBtn">{{ $t('save') }}</b-button>
        </div>
          <!-- 背景图 -->
          <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <LineTitle :title="$t('backgroundImage')"></LineTitle>
            <div class="d-flex mt-2 color999 ">
                <div class="mr-40">
                    <div class="mb-8">首页-顶部背景图</div>
                    <el-upload class="avatar-uploader" action="https://jsonplaceholder.typicode.com/posts/"
                        :show-file-list="false" :on-success="handleAvatarSuccess" :before-upload="beforeAvatarUpload">
                        <img v-if="imageUrl" :src="imageUrl" class="avatar">
                        <i v-else class="el-icon-plus avatar-uploader-icon"></i>
                    </el-upload>
                </div>
                <div>
                    <div class="mb-8">点餐页-顶部背景图</div>
                    <el-upload class="avatar-uploader" action="https://jsonplaceholder.typicode.com/posts/"
                        :show-file-list="false" :on-success="handleAvatarSuccess" :before-upload="beforeAvatarUpload">
                        <img v-if="imageUrl" :src="imageUrl" class="avatar">
                        <i v-else class="el-icon-plus avatar-uploader-icon"></i>
                    </el-upload>
                </div>
            </div>
            <div class="color999 mt-2">图片支持格式：JPG、BMP、PNG,文件大小：5M以下</div>
            <b-button class="w-94 mt-2" variant="primary" @click="saveBusinessBtn">{{ $t('save') }}</b-button>
        </div>
        <!-- 订单备注 -->
        <OrderNotes></OrderNotes>

    </div>
</template>
 
  
<script>
import vSelect from 'vue-select'
import DaySet from '@/components/BusinessHours/DaySet'
import WeekSet from '@/components/BusinessHours/WeekSet'
import OrderNotes from "./orderNotes.vue"
import { mapState } from 'vuex'
import { businessHours } from '@/mixins/businessHours'

export default {
    components: {
        vSelect,
        DaySet,
        WeekSet,
        OrderNotes
    },
    mixins: [businessHours],
    data() {
        this.limitTimeTypeOption = [
            //按天设置
            { type: 'day', title: this.$t('dailySetting'), availableType: 1, active: true },
            //按周设置
            { type: 'week', title: this.$t('weeklySetting'), availableType: 2, active: false },
        ]
        return {
            limitTmeType: { type: 'day', title: this.$t('dailySetting'), availableType: 1, active: true },
            // daySetTimeArr: [],
            // weekSetTimeArr: [],
            fields: [
                { key: 'name', label: '名称', width: "300px" },
                { key: 'name1', label: '自提' },
                { key: 'name2', label: '自营外卖' },
                { key: 'name3', label: '车道自提' },
            ],
            items: [
                { isActive: true, age: 40, name: '点餐功能' },
            ],
            languageSwitch: false,
            waitSwitch: true,
            item: {
                start: "请选择语言"
            },
            languageTags: [
                { type: '', label: "英文(默认)" },
                { type: '', label: "简体中文" },
                { type: '', label: "俄语" },
            ],

            imageUrl: '',
            foods: []
        }
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },

    methods: {
        saveBusinessBtn() {
            let baseParams = {
                availableType: this.limitTmeType.availableType,
                merchantId: this.userInfo.merchantId,
                // reservationInterval
                type: 2,
            }
            if (this.limitTmeType.type === 'day') {

                this.$refs['DaySet'].checkFrom().then(res => {
                    this.dayBusiness(baseParams)
                }).catch(error => {
                    console.log('按天设置校验失败', error)
                })

            } else if (this.limitTmeType.type === 'week') {

                this.$refs['WeekSet'].checkFrom().then(res => {
                    this.weekBusiness(baseParams)
                }).catch(error => {
                    console.log('按周设置校验失败', error)
                })
            }
        },
        //保存按天设置
        dayBusiness(baseParams) {
            let businessTimeList = this.getDayBusiness()
            let params = {
                ...baseParams,
                updateBusinessTime: {
                    businessTimeList
                }
            }
            merchant_business(params).then(res => {
                this.$message.success()
            })
        },
        //保存按周设置
        weekBusiness(baseParams) {
            let businessTimeList = this.getWeekBusiness()
            let params = {
                ...baseParams,
                updateBusinessTime: {
                    businessTimeList
                }
            }
            merchant_business(params).then(res => {
                this.$message.success()
            })
        },
        saveIntervalBtn() { },
        waitSwitchChange() { },
        handleAvatarSuccess() { },
        beforeAvatarUpload() { },

    }
}

</script>
  
  
<style lang="scss" scoped>
.avatar-uploader {
    width: 144px;
    height: 144px;
    border: 1px dashed #ccc;
    display: block;
}

.avatar-uploader:hover {
    border-color: #7b42f7 !important;
}

.avatar-uploader-icon {
    text-align: center;
    line-height: 144px;
    width: 144px;
    height: 144px;
    font-size: 28px;
    color: #d9d9d9;
}
</style>
  