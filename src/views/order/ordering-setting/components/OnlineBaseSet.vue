<template>
    <div>
        <!-- 线上点餐设置 -->
        <div class="default-card p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('onlineOrderSwitchSetting')"></LineTitle>
            <b-table :items="tableList" :fields="fields" outlined responsive="lg" class="mt-2 w-560 w-xl-560">
                <template v-slot:cell(name)="data">{{ $t('orderFun') }}</template>
                <template v-slot:cell()="data">
                    <b-form-checkbox v-model="data.value" @change="toggleDetails(data)"></b-form-checkbox>
                </template>
            </b-table>
            <b-button class="w-94 mt-2" variant="primary" @click="saveLangSwitchBtn">{{ $t('save') }}</b-button>
        </div>
        <!-- 多语言 -->
        <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('onlineOrderLanguage')"></LineTitle>
            <div class="mt-2 d-flex color333 flex-start">
                <span class="mr-1">{{ $t('multiLanguageSwitch') }}</span>
                <b-form-checkbox v-model="langSwitchEnable" switch inline>
                </b-form-checkbox>
            </div>
            <div class="color999 mt-2">{{ $t('template.onlineLangTip') }}</div>

            <div class="d-flex align-items-center mt-2">
                <div class="color333 mr-1">{{ langSwitchEnable ? $t('selectedLang') : $t('defaultLang') }}</div>
                <b-form-group class="w-160 mt-1">
                    <v-select style="min-width: 13rem" v-model="language" label="name" :options="langueOptions"
                        :clearable="true" v-show="!langSwitchEnable" :placeholder="$t('selectLangPlease')"></v-select>

                    <b-form-tags style="min-width: 14rem" no-outer-focus v-show="langSwitchEnable">
                        <template v-slot="{ tags }">
                            <b-dropdown size="sm" variant="flat-secondary" block>
                                <template v-slot:button-content>
                                    {{ languageContent }}
                                </template>
                                <b-dropdown-item v-for="option in langueOptions" :key="option.id" tag="li"
                                    @click="onOptionClick(option)">
                                    {{ option.name }}
                                </b-dropdown-item>

                            </b-dropdown>
                        </template>
                    </b-form-tags>
                </b-form-group>
            </div>
            <!-- 展示标签 -->
            <div class="d-flex align-items-center mt-2" v-if="langSwitchEnable && langOption.length">
                <div class="color333 mr-1">{{ $t('hasSelected') }}</div>
                <draggable dragClass="dragClass" ghostClass="ghostClass" chosenClass="chosenClass" @start="" @end="onEnd"
                    v-model="langOption">
                    <el-tag v-for="(tag, index) in langOption" :key="index" closable class="mx-8" @close="deleteTags(tag)">
                        <span v-if="index === 0">{{ tag.name }}({{ $t('default') }})</span>
                        <span v-else>{{ tag.name }}</span>
                    </el-tag>
                </draggable>

            </div>
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>



        </div>
        <!-- 线上营业时间 -->
        <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('onlineBussinessHours')"></LineTitle>
            <b-row class="mt-2">
                <b-col cols="12" lg="2" md="4">
                    <v-select v-model="limitTmeType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="title"
                        :options="limitTimeTypeOption" :clearable="false" />
                </b-col>
            </b-row>
            <b-row>
                <b-col sm="12" md="12" lg="">
                    <DaySet ref="DaySet" v-model="daySetTimeArr" v-if="limitTmeType.type === 'day'"></DaySet>
                    <WeekSet ref="WeekSet" v-model="weekSetTimeArr" v-if="limitTmeType.type === 'week'"></WeekSet>
                </b-col>
            </b-row>
            <div class="mt-2 font-small-2 color999">{{ $t('setSuccessTip') }}</div>
            <!--保存-->
            <b-button class="w-95 mt-4" variant="primary" @click="saveBusinessBtn">{{ $t('save') }}</b-button>
        </div>
        <!-- 预点单 -->
        <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('preOrderSet')"></LineTitle>
            <div class="mt-2 d-flex color333 flex-start">
                <span class="mr-1">{{ $t('supportPreOrder') }}</span>
                <b-form-checkbox v-model="orderAheadEnable" switch inline @change="preOrderSwitchChange">
                </b-form-checkbox>
            </div>
            <div class="color999 mt-2">{{ $t('preOrderTip') }}</div>
        </div>
        <!-- 背景图 -->
        <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('backgroundImage')"></LineTitle>
            <div class="d-flex mt-2 color999 ">
                <div class="mr-40">
                    <div class="mb-8">{{ $t('homeImg') }}</div>
                    <PUpload :limit="1" :fileList.sync="homeFileList" :cropperOptions="cropperOptions" cropper />
                </div>
                <div>
                    <div class="mb-8">{{ $t('orderImg') }}</div>
                    <PUpload :limit="1" :fileList.sync="orderFileList" :cropperOptions="cropperOptions" cropper />
                </div>
            </div>
            <div class="color999 mt-2">{{ $t('supportImgFormat') }}</div>
            <b-button class="w-94 mt-2" variant="primary" @click="saveImgBtn">{{ $t('save') }}</b-button>
        </div>
        <!-- 订单备注 -->
        <OrderNotes></OrderNotes>

        <!-- 订单通知设备失败 -->
        <div class="default-card mt-1 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('orderNoticeFail')"></LineTitle>
            <!-- <div class="mt-2 d-flex color333 flex-start">
                <span class="mr-1">语音提醒</span>
                <b-form-checkbox v-model="notifyFailVoiceEnable" switch inline>
                </b-form-checkbox>
            </div> -->
            <div class="mt-2 d-flex color333 flex-start">
                <span class="mr-1">{{ $t('orderNotice') }}</span>
                <b-form-checkbox v-model="notifyFailOrderEnable" switch inline @change="notifyFailOrderChange">
                </b-form-checkbox>
            </div>
            <!-- <b-form-group class="mt-16">
                <b-form-radio-group v-model="propertyPrarms.autoAccept" stacked 
                    :options="notifyFailOptions">
                </b-form-radio-group>
            </b-form-group> -->
            <b-form-radio class="mt-20" v-for="item in notifyFailOptions" v-model="notifyFailOrderMethod"
                name="notify-fail-options" :value="item.value" :key="item.value + ''" :disabled="!notifyFailOrderEnable">
                <div class="d-flex">
                    <span>{{ item.text }}</span>
                </div>
            </b-form-radio>
            <b-form-group class="color999 mt-1" :label="$t('noticeFailedTip')">
                <b-form-tags no-outer-focus class="pt-1">
                    <template v-slot="{ removeTag }">
                        <span class="d-inline-block mr-1" style="min-width:70px">{{ $t('voicePhone') }}</span>
                        <b-button variant="outline-primary" @click="addOrderNoticeFail(0, 1)"><feather-icon icon="PlusIcon" size="16"
                                class="mr-1" />{{ $t('addMobile') }}</b-button>
                        <b-button variant="outline-primary" class="ml-1" v-if="propertyPrarms.noticeVoice.length >= 1"
                            @click="addOrderNoticeFail(0, 2)">{{ $t('edit') }}</b-button>
                        <ul class="list-inline d-block mt-1" v-if="propertyPrarms.noticeVoice">
                            <li v-for="(tag, index) in propertyPrarms.noticeVoice" :key="index" class="list-inline-item">
                                <el-tag :key="index" closable @close="removeVoiceTag(tag)" :disable-transitions="false">
                                    {{ tag.mobile }}
                                </el-tag>
                            </li>
                        </ul>
                    </template>
                </b-form-tags>
            </b-form-group>
            <b-form-group class="color999 mt-1">
                <b-form-tags no-outer-focus class="pt-1">
                    <template v-slot="{ removeTag }">
                        <span class="d-inline-block mr-1" style="min-width:70px">{{ $t('SMS') }}</span>
                        <b-button variant="outline-primary" @click="addOrderNoticeFail(1, 1)"><feather-icon icon="PlusIcon" size="16"
                                class="mr-1" />{{ $t('addMobile') }}</b-button>
                        <b-button variant="outline-primary" class="ml-1" v-if="propertyPrarms.noticeMobile.length >= 1"
                            @click="addOrderNoticeFail(1, 2)">{{ $t('edit') }}</b-button>
                        <ul class="list-inline d-block mt-1" v-if="propertyPrarms.noticeMobile">
                            <li v-for="(tag, index) in propertyPrarms.noticeMobile" :key="index" class="list-inline-item">
                                <el-tag :key="index" closable @close="removePhoneTag(tag)" :disable-transitions="false">
                                    {{ tag.mobile }}
                                </el-tag>
                            </li>
                        </ul>
                    </template>
                </b-form-tags>
            </b-form-group>
            <b-form-group class="color999 mt-1">
                <b-form-tags no-outer-focus class="pt-1">
                    <template v-slot="{ removeTag }">
                        <span class="d-inline-block mr-1" style="min-width:70px">{{ $t('email') }}</span>
                        <b-button variant="outline-primary" @click="addOrderNoticeFail(2, 1)"><feather-icon icon="PlusIcon" size="16"
                                class="mr-1" />{{ $t('addEmail') }}</b-button>
                        <b-button variant="outline-primary" class="ml-1" v-if="propertyPrarms.noticeEmail.length >= 1"
                            @click="addOrderNoticeFail(2, 2)">{{ $t('edit') }}</b-button>
                        <ul class="list-inline d-block mt-1">
                            <li v-for="(tag, index) in propertyPrarms.noticeEmail" :key="index" class="list-inline-item">
                                <el-tag :key="index" @close="removeEmailTag(tag)" closable :disable-transitions="false">
                                    {{ tag.email }}
                                </el-tag>
                            </li>
                        </ul>
                    </template>
                </b-form-tags>
            </b-form-group>

            <b-button class="w-94 mt-2" variant="primary" @click="saveOrderNotifyFail">{{ $t('save') }}</b-button>
        </div>
        <NoticeFailModal ref="OrderNoticeFail" :tableType="tableType" :tableColumns="tableColumns" @confirm="orderNotifyFailTagChange"></NoticeFailModal>

    </div>
</template>

<script>
import draggable from 'vuedraggable'
import vSelect from 'vue-select'
import DaySet from '@/components/BusinessHours/DaySet'
import WeekSet from '@/components/BusinessHours/WeekSet'
import OrderNotes from "./OrderNotes.vue"
import { mapState } from 'vuex'
import { businessHours } from '@/mixins/businessHours'
import {
    order_online_base_post,
    online_setting_get,
    order_base_get,
    order_base_post
} from '@/api/modules/order'
import { merchant_business } from '@/api/modules/wait'
import { language_online_list } from '@/api/modules/language'
import NoticeFailModal from './NoticeFailModal.vue'
// import { Draggable } from '@fullcalendar/interaction'

export default {
    components: {
        vSelect,
        DaySet,
        WeekSet,
        OrderNotes,
        draggable,
        NoticeFailModal,
        // Draggable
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
            fields: [
                { key: 'name', label: this.$t('taxName') },
                { key: 'pickupEnable', label: this.$t('pickup') },
                { key: 'curbsideEnable', label: this.$t('carPickUp') },
                { key: 'deliveryEnable', label: this.$t('delivery') },
            ],
            tableList: [
                { pickupEnable: false, curbsideEnable: false, deliveryEnable: false },
            ],
            langueOptions: [], // 语言下拉框
            langOption: [], // 选中的需要展示的标签语言
            // ---------
            languageContent: this.$t('selectLangPlease'),
            language: '',
            homeFileList: [],
            orderFileList: [],
            orderAheadEnable: false,
            langSwitchEnable: false,
            // 0 语音电话 1 短信 2 邮箱
            tableType: 0,
            //订单通知设备失败
            tableColumns: [],
            propertyPrarms: {
                noticeVoice: [],
                noticeMobile: [],
                noticeEmail: []
            },

            notifyFailOptions: [
                { text: this.$t('notifyFailEveryOneOrder'), value: 2 },
                { text: this.$t('notifyFailTimeout5Unresponse'), value: 1 }
            ],
            // notifyFailVoiceEnable: false,
            notifyFailOrderEnable: false,
            notifyFailOrderMethod: 0,
            cropperOptions: {
                fixedNumber: [1, 0.53],
            }
        }
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    watch: {
        langOption() {
            if (this.langOption) {
                this.languageContent = this.langOption?.length === 0 ? this.$t('selectLangPlease') : this.$t('hasSelected') + this.langOption.length + ' ' + this.$t('item')
            } else {
                this.languageContent = this.$t('selectLangPlease')
            }
        }
    },
    created() {
        this.getDefaultLangue()
    },
    mounted() {
        this.getOnlineBaseSet()
        this.getMobileEmail()
    },
    methods: {
        //获取页面配置
        getOnlineBaseSet() {
            let params = {
                merchantId: this.userInfo.merchantId
            }
            online_setting_get(params).then(res => {
                let { deliveryEnable, driveThruPickupEnable, pickupEnable, orderAheadEnable, langSwitchEnable, langOption, homePageImg, orderPageImg } = res.onlineOrderBaseSettingVO
                let { dayAvailableTimeVO, weekAvailableTimeVO, availableType } = res.businessTimeSettingVO
                this.tableList[0].deliveryEnable = deliveryEnable === 1
                this.tableList[0].pickupEnable = pickupEnable === 1
                this.tableList[0].curbsideEnable = driveThruPickupEnable === 1
                this.orderAheadEnable = orderAheadEnable === 1
                this.langSwitchEnable = langSwitchEnable === 1
                this.homeFileList = homePageImg ?  [{ url: homePageImg }] : []
                this.orderFileList = orderPageImg ? [{ url: orderPageImg }] : []

                //按天或按周
                this.limitTmeType = this.limitTimeTypeOption.find(item => item.availableType === availableType)
                //按天
                if (availableType === 1) {
                    this.setDayAvailableTimeVO(dayAvailableTimeVO)
                }
                //按周
                if (availableType === 2) {
                    this.setWeekAvailableTimeVO(weekAvailableTimeVO)
                }

                let langArray = JSON.parse(langOption) instanceof Array ? JSON.parse(langOption) : []
                if (langArray.length !== 0) {
                    let abc = []
                    for (let i = 0; i < this.langueOptions.length; i++) {
                        for (let j = 0; j < langArray.length; j++) {
                            if (this.langueOptions[i].id === langArray[j].id) {
                                abc.push({
                                    id: langArray[j].id,
                                    name: this.langueOptions[i].name,
                                    sort: langArray[j].sort
                                })
                            }
                        }
                    }
                    abc.sort((a, b) => {
                        return a.sort - b.sort
                    })
                    this.langOption = abc
                }

                let langObjct = JSON.parse(langOption) instanceof Object ? JSON.parse(langOption) : ''
                if (langObjct) {
                    this.language = this.langueOptions.find(item => {
                        return item.id === langObjct.id
                    })
                }

            }).catch(err => {

            })
        },
        //获取电话、邮箱设置
        getMobileEmail() {
            let that = this
            let params = {
                merchantId: this.userInfo.merchantId
            }
            order_base_get({
                ...params
            }).then(res => {
                that.propertyPrarms.noticeVoice = res.noticeCallPhone && JSON.parse(res.noticeCallPhone) || []
                that.propertyPrarms.noticeMobile = res.noticeMobile && JSON.parse(res.noticeMobile) || []
                that.propertyPrarms.noticeEmail = res.noticeEmail && JSON.parse(res.noticeEmail) || []

                that.notifyFailOrderEnable = !!res.noticeEnable
                that.notifyFailOrderMethod = res.noticeType
            }).catch(err => { })
        },
        //添加订单通知失败
        addOrderNoticeFail(type, op) {
            if (this.$permissionIntercept(this.$route.name)) return;

            const { propertyPrarms:{ noticeVoice, noticeMobile, noticeEmail } } = this
            this.tableType = type

            switch (type) {
                case 0:
                    //添加语音电话
                    this.tableColumns = [{ key: 'mobile', label: this.$t('voicePhone') }, { key: 'actions', label: '' }]
                    this.$refs.OrderNoticeFail.title = op === 1 ? this.$t('addVoicePhone') : this.$t('editVoicePhone')
                    this.$refs.OrderNoticeFail.tableList = noticeVoice
                    break
                case 1:
                    //添加电话
                    this.tableColumns = [{ key: 'mobile', label: this.$t('phoneNumber') }, { key: 'actions', label: '' }]
                    this.$refs.OrderNoticeFail.title = op === 1 ? this.$t('addMobile') : this.$t('editPhone')
                    this.$refs.OrderNoticeFail.tableList = noticeMobile
                    break
                case 2:
                    //添加邮箱
                    this.tableColumns = [{ key: 'email', label: this.$t('email') }, { key: 'actions', label: '' }]
                    this.$refs.OrderNoticeFail.title = op === 1 ? this.$t('addEmail') : this.$t('editMail')
                    this.$refs.OrderNoticeFail.tableList = noticeEmail
                    break
            }
            this.$refs.OrderNoticeFail.visible = true
            this.$refs.OrderNoticeFail.getTableList()
        },
        orderNotifyFailTagChange(tags) {
            console.log(JSON.stringify(tags))
            const { tableType } = this
            const { noticeVoice, noticeMobile, noticeEmail } = this.propertyPrarms
            switch (tableType) {
                case 0:
                    noticeVoice.splice(0, noticeVoice.length, ...tags)
                    break
                case 1:
                    noticeMobile.splice(0, noticeMobile.length, ...tags)
                    break
                case 2:
                    noticeEmail.splice(0, noticeEmail.length, ...tags)
                    break 
            }
        },
        // 移除单个语音电话标签
        removeVoiceTag(tag){
            const { noticeVoice } = this.propertyPrarms
            this.propertyPrarms.noticeVoice = noticeVoice.filter(item => item !== tag)
            // let data = {
            //     merchantId: this.userInfo.merchantId,
            //     noticeCallPhone: JSON.stringify(noticeVoice.filter(item => item !== tag))
            // }
            // order_base_post(data).then(res =>{
            //     this.$message.success()
            //     this.getMobileEmail()
            // })
        },
        // 移除单个电话标签
        removePhoneTag(tag){
            const { noticeMobile } = this.propertyPrarms
            this.propertyPrarms.noticeMobile = noticeMobile.filter(item => item !== tag)
            // let data = {
            //     merchantId: this.userInfo.merchantId,
            //     noticeMobile: JSON.stringify(noticeMobile.filter(item => item !== tag))
            // }
            // order_base_post(data).then(res =>{
            //     this.$message.success()
            //     this.getMobileEmail()
            // })

        },
        // 移除单个邮箱
        removeEmailTag(tag){
            const { noticeEmail } = this.propertyPrarms
            this.propertyPrarms.noticeEmail = noticeEmail.filter(item => item !== tag)
            // let data = {
            //     merchantId: this.userInfo.merchantId,
            //     noticeEmail: JSON.stringify(noticeEmail.filter(item => item !== tag))
            // }
            // order_base_post(data).then(res =>{
            //     this.$message.success()
            //     this.getMobileEmail()
            // })
        },
        saveBusinessBtn() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let baseParams = {
                availableType: this.limitTmeType.availableType,
                merchantId: this.userInfo.merchantId,
                type: 4,
            }
            if (this.limitTmeType.type === 'day') {
                this.$refs['DaySet'].checkFrom().then(res => {
                    this.dayBusiness(baseParams)
                }).catch(error => {
                })
            } else if (this.limitTmeType.type === 'week') {
                this.$refs['WeekSet'].checkFrom().then(res => {
                    this.weekBusiness(baseParams)
                }).catch(error => {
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
        //获取默认语言
        getDefaultLangue() {
            language_online_list(this.userInfo.merchantId).then(res => {
                this.langueOptions = res
            })

        },
        deleteTags(tag) {
            this.langOption.splice(this.langOption.indexOf(tag), 1);
        },
        onOptionClick(option) {
            if (this.langOption.findIndex(v => v.name === option.name) === -1) {
                this.langOption.push(option)
            }
        },
        //预点餐
        preOrderSwitchChange(val) {
            if (this.$permissionIntercept(this.$route.name)) return;
            let params = {
                orderAheadEnable: val ? 1 : 0,
                merchantId: this.userInfo.merchantId,
            }
            order_online_base_post(params).then(res => {
                this.$message.success()
            }).catch(err => {
                this.orderAheadEnable = !val
            })
        },
        //线上点餐开关
        saveLangSwitchBtn() {
            if (this.$permissionIntercept(this.$route.name)) return;
            order_online_base_post({
                curbsideEnable: this.tableList[0].curbsideEnable ? 1 : 0,
                pickupEnable: this.tableList[0].pickupEnable ? 1 : 0,
                deliveryEnable: this.tableList[0].deliveryEnable ? 1 : 0,
                merchantId: this.userInfo.merchantId
            }).then(res => {
                this.$message.success()
                this.getOnlineBaseSet()
            })
        },
        //切换点餐开关
        toggleDetails(row) {
            this.tableList.filter(item => item[row.field.key] = row.value)
        },
        saveImgBtn() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let data = {
                merchantId: this.userInfo.merchantId,
                homePageImg: this.homeFileList[0].url,
                orderPageImg: this.orderFileList[0].url
            }
            order_online_base_post(data).then(res => {
                this.$message.success()
            })
        },
        //保存选中的语言选项
        saveIntervalBtn() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let langArr = []
            let langObj = {}
            if (this.langSwitchEnable && this.langOption.length !== 0) {
                this.langOption.map(item => {
                    let obj = {
                        id: item.id,
                        sort: item.sort
                    }
                    langArr.push(obj)
                })
                langArr[0].isDefault = 1
                langArr = JSON.stringify(langArr)
            } else if (!this.langSwitchEnable && this.language) {
                langObj = {
                    id: this.language.id,
                    sort: this.language.sort
                }
                langObj = JSON.stringify(langObj)
            } else {
                langArr = ''
                langObj = ''
            }
            let data = {
                merchantId: this.userInfo.merchantId,
                langSwitchEnable: this.langSwitchEnable ? 1 : 0,
                langOption: this.langSwitchEnable ? langArr : langObj
            }
            order_online_base_post(data).then(res => {
                this.$message.success()
            }).catch(err => {
                this.langSwitchEnable = !val
                this.langOption = []
                this.language = ''
            })
        },
        saveOrderNotifyFail () {
            if (this.$permissionIntercept(this.$route.name)) return;

            const { notifyFailOrderEnable, notifyFailOrderMethod, propertyPrarms:{ noticeVoice, noticeMobile, noticeEmail } } = this

            let data = {
                merchantId: this.userInfo.merchantId,
                noticeEnable: notifyFailOrderEnable ? 1 : 0,
                noticeType: notifyFailOrderMethod,
                noticeCallPhone: JSON.stringify(noticeVoice.filter(item => !!item)),
                noticeMobile: JSON.stringify(noticeMobile.filter(item => !!item)),
                noticeEmail: JSON.stringify(noticeEmail.filter(item => !!item)),
            }
            order_base_post(data).then(res =>{
                this.$message.success()
                this.getMobileEmail()
            })
        },
        notifyFailOrderChange() {
            console.log(this.notifyFailOrderEnable)
        },
        onEnd(val) {
            if (val.newIndex === val.oldIndex) {
                return
            }
            this.langOption = this.langOption.map((item, sort) => {
                return {
                    id: item.id,
                    code: item.code,
                    name: item.name,
                    merchantId: item.merchantId,
                    sort
                }
            })
        },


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

#app .dropdown li a {
    padding: 10px 20px;
    display: flex;
    width: 100%;
    align-items: center;
    font-size: 22em;
}

.tag {
    padding: 0.28rem 0.57rem;
    border-radius: 0.28rem;
    background-color: pink;

    span {
        line-height: 1.28rem;
    }
}

::v-deep .v-select {
    border: 1px solid #000;

    input::placeholder {
        font-size: 12px;

    }
}
</style>
  