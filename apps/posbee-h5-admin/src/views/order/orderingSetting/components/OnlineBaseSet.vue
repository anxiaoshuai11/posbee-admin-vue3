<template>
    <div>
        <!-- 线上点餐开关设置 -->
        <div class="default-card p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('onlineOrderSwitchSetting')"></LineTitle>
            <div class="mt-2 d-flex">
                <div class="d-flex align-items-center">{{ $t('onlineOrderSwitch') }}</div>
                <b-form-checkbox v-model="merchantOnlineOrdering" class="ml-12" switch :disabled="onlineOrderingLoading" @change="updateOnlineOrdering"></b-form-checkbox>
            </div>
            <div class="color999 mt-2">{{ $t('onlineorder.openTipText') }}</div>
        </div>
        <!-- 线上点餐支持业务 -->
        <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('onlineOrderSupportBusiness')"></LineTitle>
            <b-table :items="tableList" :fields="fields" outlined responsive="lg" class="mt-2 w-560 w-xl-560">
                <template v-slot:cell(name)="data">{{ $t('supportBusiness') }}</template>
                <template v-slot:cell()="data">
                    <b-form-checkbox v-model="data.value" @change="toggleDetails(data)"></b-form-checkbox>
                </template>
            </b-table>
            <b-button class="w-94 mt-2" variant="primary" @click="saveLangSwitchBtn">{{ $t('save') }}</b-button>
        </div>
        <!-- 线上营业状态 -->
        <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('onlineBusinessState')"></LineTitle>
            <div class="d-flex align-items-center mt-12">
                <div class="business-state">{{ businessStatusText }}</div>
                <b-img class="ml-8" :src="businessStatusIcon" alt=""></b-img>
                <b-badge class="ml-8" v-if="isBusinessTimeText" variant="warning">{{ recoverBusinessTimeText }} {{ $t('recoverBusiness') }}</b-badge>
            </div>
            <div v-if="businessStatus" class="mt-12">
                <b-button variant="outline-primary" @click="$refs.BusinessStateSwitchModal.open()">{{ $t('stopBusines') }}</b-button>
            </div>
            <b-button v-else class="mt-2" variant="primary" @click="updateBusinessState()">{{ $t('recoverBusiness') }}</b-button>
        </div>
        <!-- 多语言 -->
        <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('onlineOrderLanguage')"></LineTitle>
            <div class="mt-2 d-flex color333 flex-start">
                <span class="mr-1">{{ $t('multiLanguageSwitch') }}</span>
                <b-form-checkbox v-model="langSwitchEnable" switch inline></b-form-checkbox>
            </div>
            <div class="color999 mt-2">{{ $t('template.onlineLangTip') }}</div>

            <div class="d-flex align-items-center mt-2">
                <div class="color333 mr-1">{{ langSwitchEnable ? $t('selectedLang') : $t('defaultLang') }}</div>
                <b-form-group class="w-160 mt-1">
                    <v-select
                        style="min-width: 13rem"
                        v-model="language"
                        label="name"
                        :options="langueOptions"
                        :clearable="true"
                        v-show="!langSwitchEnable"
                        :placeholder="$t('selectLangPlease')"
                    ></v-select>

                    <b-form-tags style="min-width: 14rem" no-outer-focus v-show="langSwitchEnable">
                        <template v-slot="{ tags }">
                            <b-dropdown size="sm" variant="flat-secondary" block>
                                <template v-slot:button-content>
                                    {{ languageContent }}
                                </template>
                                <b-dropdown-item v-for="option in langueOptions" :key="option.id" tag="li" @click="onOptionClick(option)">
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
                <draggable dragClass="dragClass" ghostClass="ghostClass" chosenClass="chosenClass" @start="" @end="onEnd" v-model="langOption">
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
                    <v-select v-model="limitTmeType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="title" :options="limitTimeTypeOption" :clearable="false" />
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
                <b-form-checkbox v-model="orderAheadEnable" switch inline @change="preOrderSwitchChange"></b-form-checkbox>
            </div>
            <div class="color999 mt-2">{{ $t('preOrderTip') }}</div>

            <div class="mt-2 color333">
                <span>{{ $t('preOrderPrintNow') }}</span>
            </div>
            <div class="mt-1 d-flex color333 align-items-center">
                <div class="d-flex align-items-center mr-2">
                    <b-form-checkbox v-model="preOrderPrintNowEnable" @change="(val) => printNowSwitchChange('preOrderPrintNowEnable', val)">
                        {{ $t('preOrderNoticeTicket') }} (Receipt)
                    </b-form-checkbox>
                </div>
                <div class="d-flex align-items-center">
                    <b-form-checkbox v-model="preKitchenPrintNowEnable" @change="(val) => printNowSwitchChange('preKitchenPrintNowEnable', val)">
                        {{ $t('kitchenProductionOrder') }} (Kitchen / Packer / Label)
                    </b-form-checkbox>
                </div>
            </div>
        </div>
        <!-- 背景图 -->
        <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('backgroundImage')"></LineTitle>
            <div class="d-flex mt-2 color999">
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
            <!--            <div class="mt-2 d-flex color333 flex-start">-->
            <!--                <span class="mr-1">{{ $t('orderNotice') }}</span>-->
            <!--                <b-form-checkbox v-model="notifyFailOrderEnable" switch inline @change="notifyFailOrderChange">-->
            <!--                </b-form-checkbox>-->
            <!--            </div>-->
            <!--      新订单通知      -->
            <div class="border py-16 px-20 mt-16">
                <div class="d-flex align-items-center justify-content-between">
                    <div class="d-flex align-items-center justify-content-between">
                        <span class="mr-1">{{ $t('newOrderNotification.title') }}</span>
                        <b-form-checkbox v-model="notifyFailOrderEnable" switch @change="notifyFailOrderChange"></b-form-checkbox>
                    </div>
                    <div class="d-flex align-items-center">
                        <b-form-checkbox v-model="newOrderCallPhoneEnable" class="mr-40">{{ $t('voicePhone') }}</b-form-checkbox>
                        <b-form-checkbox v-model="newOrderSmsEnable" class="mr-40">{{ $t('SMS') }}</b-form-checkbox>
                        <b-form-checkbox v-model="newOrderEmailEnable" class="mr-20">{{ $t('email') }}</b-form-checkbox>
                    </div>
                </div>
                <div class="mt-16 color999">
                    {{ $t('newOrderCustomerPreparationReminder') }}
                </div>
            </div>
            <!--      打印失败通知      -->
            <div class="border py-16 px-20 mt-16">
                <div class="d-flex align-items-center justify-content-between">
                    <div class="d-flex align-items-center justify-content-between">
                        <span class="mr-1">{{ $t('printFailureNotification') }}</span>
                        <b-form-checkbox v-model="defaultTrue" disabled switch></b-form-checkbox>
                    </div>
                    <div class="d-flex align-items-center">
                        <b-form-checkbox v-model="defaultTrue" disabled class="mr-40">{{ $t('voicePhone') }}</b-form-checkbox>
                        <b-form-checkbox v-model="defaultTrue" disabled class="mr-40">{{ $t('SMS') }}</b-form-checkbox>
                        <b-form-checkbox v-model="defaultTrue" disabled class="mr-20">{{ $t('email') }}</b-form-checkbox>
                    </div>
                </div>
                <div class="mt-16 color999">
                    {{ $t('orderNotificationMethodsSendOnFailure') }}
                </div>
            </div>
            <!-- <b-form-group class="mt-16">
                <b-form-radio-group v-model="propertyPrarms.autoAccept" stacked
                    :options="notifyFailOptions">
                </b-form-radio-group>
            </b-form-group> -->
            <div class="border py-16 px-20 mt-16">
                <div class="color999">{{ $t('notificationMethods') }}</div>
                <b-form-tags no-outer-focus class="pt-1 order-contact-container">
                    <template v-slot="{ removeTag }">
                        <span class="d-inline-block mr-1" style="min-width: 70px">{{ $t('voicePhone') }}</span>
                        <b-button variant="outline-primary" @click="openAddNotModal(0, 1)">
                            <feather-icon icon="PlusIcon" size="16" class="mr-1" />
                            {{ $t('addMobile') }}
                        </b-button>
                        <b-button variant="outline-primary" class="ml-1" v-if="propertyPrarms.noticeVoice.length >= 1" @click="addOrderNoticeFail(0, 2)">{{ $t('edit') }}</b-button>
                        <ul class="list-inline d-block mt-1" v-if="propertyPrarms.noticeVoice">
                            <li v-for="(tag, index) in propertyPrarms.noticeVoice" :key="index" class="list-inline-item">
                                <el-tag :key="index" closable @close="removeVoiceTag(tag)" :disable-transitions="false">
                                    {{ tag.mobile }}
                                </el-tag>
                            </li>
                        </ul>
                    </template>
                </b-form-tags>
                <b-form-tags no-outer-focus class="pt-1 order-contact-container">
                    <template v-slot="{ removeTag }">
                        <span class="d-inline-block mr-1" style="min-width: 70px">{{ $t('SMS') }}</span>
                        <b-button variant="outline-primary" @click="openAddNotModal(1, 1)">
                            <feather-icon icon="PlusIcon" size="16" class="mr-1" />
                            {{ $t('addMobile') }}
                        </b-button>
                        <b-button variant="outline-primary" class="ml-1" v-if="propertyPrarms.noticeMobile.length >= 1" @click="addOrderNoticeFail(1, 2)">{{ $t('edit') }}</b-button>
                        <ul class="list-inline d-block mt-1" v-if="propertyPrarms.noticeMobile">
                            <li v-for="(tag, index) in propertyPrarms.noticeMobile" :key="index" class="list-inline-item">
                                <el-tag :key="index" closable @close="removePhoneTag(tag)" :disable-transitions="false">
                                    {{ tag.mobile }}
                                </el-tag>
                            </li>
                        </ul>
                    </template>
                </b-form-tags>
                <b-form-tags no-outer-focus class="pt-1 order-contact-container">
                    <template v-slot="{ removeTag }">
                        <span class="d-inline-block mr-1" style="min-width: 70px">{{ $t('email') }}</span>
                        <b-button variant="outline-primary" @click="openAddNotModal(2, 1)">
                            <feather-icon icon="PlusIcon" size="16" class="mr-1" />
                            {{ $t('addEmail') }}
                        </b-button>
                        <b-button variant="outline-primary" class="ml-1" v-if="propertyPrarms.noticeEmail.length >= 1" @click="addOrderNoticeFail(2, 2)">{{ $t('edit') }}</b-button>
                        <ul class="list-inline d-block mt-1">
                            <li v-for="(tag, index) in propertyPrarms.noticeEmail" :key="index" class="list-inline-item">
                                <el-tag :key="index" @close="removeEmailTag(tag)" closable :disable-transitions="false">
                                    {{ tag.email }}
                                </el-tag>
                            </li>
                        </ul>
                    </template>
                </b-form-tags>
            </div>

            <b-button class="w-94 mt-2" variant="primary" @click="saveOrderNotifyFail">{{ $t('save') }}</b-button>
        </div>
        <!--游客下单-->
        <div class="default-card mt-1 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('touristOrder')"></LineTitle>
            <div class="mt-20 d-flex align-items-center">
                <span class="mr-8">{{ $t('supportTouristOrders') }}</span>
                <b-form-checkbox v-model="touristOrderEnable" :value="1" :unchecked-value="0" switch inline @change="touristChangeFun"></b-form-checkbox>
            </div>
        </div>
        <div class="default-card mt-1 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('takeWaySetting')"></LineTitle>
            <SelfTakeaway />
        </div>
        <div class="default-card mt-1 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('qrCodeOrdering')"></LineTitle>
            <div class="d-flex mt-2">
                <span class="mr-12">{{ $t('requireSmsVerification') }}</span>
                <b-form-checkbox v-model="qrSmsVerEnable" name="check-button" switch inline @change="qrSmsVerEnableChange"></b-form-checkbox>
            </div>
            <div class="d-flex mt-2">
                <span class="mr-12">{{ $t('vaildQrdistance') }}</span>
                <b-form-checkbox v-model="qrDistance.enable" name="check-button" switch inline @change="qrDistanceChange"></b-form-checkbox>
            </div>
            <div class="d-flex mt-2 qrDistance" v-if="qrDistance.enable">
                <span class="mr-12">{{ $t('customersMoreTthanStore') }}</span>
                <cleave id="qrDistance" v-model="qrDistance.distance" class="form-control mr-12" style="width: 150px" :raw="false" :options="qrDistanceOptions" @input="onQrDistanceInput" />
                <span>{{ $t('placedAfterMiles') }}</span>
                <b-button variant="primary" class="ml-1" @click="saveQrDistance">{{ $t('save') }}</b-button>
            </div>
        </div>

        <div class="default-card p-40 p-xs-28 mt-1">
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <div class="d-flex algin-items-center justify-content-between">
                        <div class="d-flex">
                            <LineTitle :title="$t('package')"></LineTitle>
                            <b-form-checkbox class="ml-2" v-model="packFeeEnable" name="check-button" switch inline @change="(val) => waitSwitchChange(val)"></b-form-checkbox>
                        </div>
                        <div>
                            <img src="@/assets/image/common/set-primary.svg" alt="" />
                            <b-button variant="flat-primary" class="p-0" style="margin-left: 0.5rem" @click="toEditPacking">
                                {{ $t('editPackage') }}
                            </b-button>
                        </div>
                    </div>
                </b-col>
            </b-row>
            <b-row v-if="!packFeeEnable">
                <b-col lg="6" md="12" sm="12">
                    <div class="ml-1 mt-1">{{ $t('packPopover') }}</div>
                </b-col>
            </b-row>
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <b-table class="w-100 mt-2" outlined :items="packTable" responsive="lg" :fields="packTableColumns">
                        <template #cell(type)="{ item }">
                            {{ item.type === 1 ? $t('fixedPrice') : $t('pricePercent') }}
                        </template>
                        <template #cell(packfee)="{ item }">
                            {{ item.packfee }}
                        </template>
                        <template #cell(packFeeType)="{ item }">
                            {{ packFeeStatus[item.packFeeType] }}
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </div>
        <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('googleStatsCodeTitle')"></LineTitle>
            <GoogleTagCodeSetting />
        </div>
        <NoticeFailModal ref="OrderNoticeFail" :tableType="tableType" :tableColumns="tableColumns" @confirm="orderNotifyFailTagChange"></NoticeFailModal>
        <AddContactNotificationModal ref="AddContactNotificationModal" @confirm="addOrderNotice"></AddContactNotificationModal>
        <!-- 暂停营业弹框 -->
        <BusinessStateSwitchModal
            ref="BusinessStateSwitchModal"
            :title="$t('switchoverBusinessState')"
            :business-time="businessTime"
            :business-time-type="limitTmeType.type"
            @confirm="updateBusinessState"
        ></BusinessStateSwitchModal>
        <!-- 编辑打包费 -->
        <PackingModal ref="packFee" @confirm="savePackfeeBtn" :formData.sync="packageData"></PackingModal>
    </div>
</template>

<script>
import draggable from 'vuedraggable';
import vSelect from 'vue-select';
import DaySet from '@/components/NewBusinessHours/DaySet';
import WeekSet from '@/components/NewBusinessHours/WeekSet';
import OrderNotes from './OrderNotes.vue';
import { mapState } from 'vuex';
import { businessHours } from '@/mixins/businessHours';
import { order_online_base_post, online_setting_get, order_base_get, order_base_post } from '@/api/modules/order';
import { update_merchant_function } from '@/api/modules/merchant';
import { merchant_business } from '@/api/modules/wait';
import { language_online_list } from '@/api/modules/language';
import NoticeFailModal from './NoticeFailModal.vue';
import BusinessStateSwitchModal from './BusinessStateSwitchModal.vue';
import { get_function_switch } from '@/api/modules/permission';
import AddContactNotificationModal from './AddContactNotificationModal.vue';
import SelfTakeaway from './SelfTakeaway';
import PackingModal from './PackingModal.vue';
import { payment_setting_get, payment_packfee } from '@/api/modules/pay.js';
import Cleave from 'vue-cleave-component';
import { language_dingstyle_map } from '@/api/modules/language';
import GoogleTagCodeSetting from './GoogleTagCodeSetting.vue';

export default {
    components: {
        AddContactNotificationModal,
        vSelect,
        DaySet,
        WeekSet,
        OrderNotes,
        draggable,
        NoticeFailModal,
        BusinessStateSwitchModal,
        SelfTakeaway,
        GoogleTagCodeSetting,
        PackingModal,
        Cleave
    },
    mixins: [businessHours],
    data() {
        this.limitTimeTypeOption = [
            //按天设置
            { type: 'day', title: this.$t('dailySetting'), availableType: 1, active: true },
            //按周设置
            { type: 'week', title: this.$t('weeklySetting'), availableType: 2, active: false }
        ];
        this.packTableColumns = [
            { key: 'type', label: this.$t('packageType') },
            { key: 'packfee', label: this.$t('package') },
            { key: 'packFeeType', label: this.$t('caluWay') }
        ];
        return {
            limitTmeType: { type: 'day', title: this.$t('dailySetting'), availableType: 1, active: true },
            fields: [],
            packTable: [{ id: 1, type: '', packfee: '', packFeeType: '' }],
            tableList: [{ dineinEnable: true, pickupEnable: false, curbsideEnable: false, deliveryEnable: false }],
            langueOptions: [], // 语言下拉框
            langOption: [], // 选中的需要展示的标签语言
            // ---------
            languageContent: this.$t('selectLangPlease'),
            language: '',
            homeFileList: [],
            orderFileList: [],
            orderAheadEnable: false,
            preOrderPrintNowEnable: false,
            preKitchenPrintNowEnable: false,
            langSwitchEnable: false,
            // 0 语音电话 1 短信 2 邮箱
            tableType: 0,
            //订单通知设备失败
            tableColumns: [],
            packageData: null,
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
            // 订单通知语音电话是否开启
            newOrderCallPhoneEnable: true,
            // 订单通知邮箱是否开启
            newOrderEmailEnable: true,
            // 订单通知SMS是否开启
            newOrderSmsEnable: true,
            cropperOptions: {
                fixedNumber: [1, 0.53]
            },
            // 默认开启
            defaultTrue: true,
            // 线上点餐开关
            merchantOnlineOrdering: 1,
            // 控制线上点餐开关的 loading 状态
            onlineOrderingLoading: false,
            // 暂停营业类型 0:恢复营业 1:永久暂停 2:暂停半小时 3:暂停一天
            pauseBusinessType: 0,
            // 每天营业时间
            dayAvailableTimeVO: [],
            // 每周营业时间
            weekAvailableTimeVO: [],
            // 恢复营业时间
            recoverBusinessTime: 0,
            touristOrderEnable: 1,
            packFeeEnable: true,
            packFeeStatus: [' ', '-', this.$t('beforeDiscount'), this.$t('afterDiscount')],
            //qr扫码点餐下单时是否需要短信验证
            qrSmsVerEnable: true,
            qrDistance: {
                enable: false,
                distance: 0
            },
            // cleave 配置选项：最多10位整数，2位小数，只允许正数
            qrDistanceOptions: {
                numeral: true,
                numeralDecimalMark: '.',
                numeralDecimalScale: 2,
                numeralIntegerScale: 10,
                numeralPositiveOnly: true,
                numeralThousandsGroupStyle: 'none', // 不显示千位分隔符
                stripLeadingZeroes: false
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        // 营业状态文本
        businessStatusText() {
            return this.pauseBusinessType === 0 ? this.$t('normalBusiness') : this.$t('stopBusines');
        },
        // 营业状态图标
        businessStatusIcon() {
            const icon = this.pauseBusinessType === 0 ? 'icon-business-open' : 'icon-business-closed';
            return require(`@/assets/image/svg/${icon}.svg`);
        },
        // 营业状态
        businessStatus() {
            return this.pauseBusinessType === 0;
        },
        // 是否显示距离多久恢复营业时间
        isBusinessTimeText() {
            return this.pauseBusinessType === 2 || this.pauseBusinessType === 3;
        },
        // 营业时间列表
        businessTime() {
            return this.limitTmeType.type === 'day' ? this.dayAvailableTimeVO : this.weekAvailableTimeVO;
        },
        //恢复营业时间文本
        recoverBusinessTimeText() {
            return Date.intlDateTimeFormat({ timestamp: this.recoverBusinessTime, format: 'MM/DD hh:mm a' });
        }
    },
    watch: {
        langOption() {
            if (this.langOption) {
                this.languageContent = this.langOption?.length === 0 ? this.$t('selectLangPlease') : this.$t('hasSelected') + this.langOption.length + ' ' + this.$t('item');
            } else {
                this.languageContent = this.$t('selectLangPlease');
            }
        }
    },
    created() {
        this.getDefaultLangue();
        this.getOrderTypeMap();
    },
    mounted() {
        this.getFunctionSwitch();
        this.getOnlineBaseSet();
        this.getMobileEmail();
        this.getPaySetting();
    },
    methods: {
        //获取订单类型映射
        async getOrderTypeMap() {
            const res = await language_dingstyle_map(this.merchantDetail.merchantId);
            const array = [
                { key: 'name', label: this.$t('taxName') },
                { key: 'dineinEnable', label: this.$t('dine'), value: 'dineIn' },
                { key: 'pickupEnable', label: this.$t('pickup'), value: 'pickup' },
                { key: 'curbsideEnable', label: this.$t('carPickUp'), value: 'curbside' },
                { key: 'deliveryEnable', label: this.$t('delivery'), value: 'delivery' }
            ];

            Object.keys(res).forEach((key) => {
                array.forEach((item) => {
                    if (item.value == key) {
                        item.label = res[key];
                    }
                });
            });
            this.fields = array;
        },
        //获取页面配置
        getOnlineBaseSet() {
            let params = {
                merchantId: this.merchantDetail.merchantId
            };
            online_setting_get(params)
                .then((res) => {
                    const onlineOrderBaseSettingVO = res.onlineOrderBaseSettingVO || {};
                    let {
                        dineinEnable,
                        deliveryEnable,
                        driveThruPickupEnable,
                        pickupEnable,
                        orderAheadEnable,
                        preOrderPrintNowEnable,
                        preKitchenPrintNowEnable,
                        langSwitchEnable,
                        langOption,
                        homePageImg,
                        orderPageImg,
                        pauseBusinessType,
                        recoverBusinessTime,
                        qrLimitDistance,
                        qrLimitDistanceValue
                    } = onlineOrderBaseSettingVO;
                    let { dayAvailableTimeVO, weekAvailableTimeVO, availableType } = res.businessTimeSettingVO;

                    this.tableList[0].dineinEnable = dineinEnable === 1;
                    this.tableList[0].deliveryEnable = deliveryEnable === 1;
                    this.tableList[0].pickupEnable = pickupEnable === 1;
                    this.tableList[0].curbsideEnable = driveThruPickupEnable === 1;
                    this.orderAheadEnable = orderAheadEnable === 1;
                    this.preOrderPrintNowEnable = preOrderPrintNowEnable === 1;
                    this.preKitchenPrintNowEnable = preKitchenPrintNowEnable === 1;
                    this.langSwitchEnable = langSwitchEnable === 1;
                    this.homeFileList = homePageImg ? [{ url: homePageImg }] : [];
                    this.orderFileList = orderPageImg ? [{ url: orderPageImg }] : [];
                    this.pauseBusinessType = pauseBusinessType;
                    this.touristOrderEnable = res.onlineOrderBaseSettingVO?.touristOrderEnable || 0;
                    //按天或按周
                    this.limitTmeType = this.limitTimeTypeOption.find((item) => item.availableType === availableType);
                    this.dayAvailableTimeVO = dayAvailableTimeVO;
                    this.weekAvailableTimeVO = this.deepClone(weekAvailableTimeVO);
                    this.recoverBusinessTime = recoverBusinessTime;
                    if (res.onlineOrderBaseSettingVO) {
                        this.qrSmsVerEnable = res.onlineOrderBaseSettingVO.qrSmsVerEnable === 1;
                    }
                    this.qrDistance.enable = qrLimitDistance === 1;
                    this.qrDistance.distance = qrLimitDistanceValue;
                    //按天
                    if (availableType === 1) {
                        this.setDayAvailableTimeVO(dayAvailableTimeVO);
                    }
                    //按周
                    if (availableType === 2) {
                        this.setWeekAvailableTimeVO(weekAvailableTimeVO);
                    }
                    let langArray = JSON.parse(langOption) instanceof Array ? JSON.parse(langOption) : [];
                    if (langArray.length !== 0) {
                        let abc = [];
                        for (let i = 0; i < this.langueOptions.length; i++) {
                            for (let j = 0; j < langArray.length; j++) {
                                if (this.langueOptions[i].id === langArray[j].id) {
                                    if (langArray[j].isDefault) {
                                        abc.unshift({
                                            id: langArray[j].id,
                                            name: this.langueOptions[i].name,
                                            sort: langArray[j].sort
                                        });
                                    } else {
                                        abc.push({
                                            id: langArray[j].id,
                                            name: this.langueOptions[i].name,
                                            sort: langArray[j].sort
                                        });
                                    }
                                }
                            }
                        }
                        this.langOption = abc;
                    }

                    let langObjct = JSON.parse(langOption) instanceof Object ? JSON.parse(langOption) : '';
                    if (langObjct) {
                        this.language = this.langueOptions.find((item) => {
                            return item.id === langObjct.id;
                        });
                    }
                })
                .catch((err) => {});
        },
        //获取电话、邮箱设置
        getMobileEmail() {
            let that = this;
            let params = {
                merchantId: this.merchantDetail.merchantId
            };
            order_base_get({
                ...params
            })
                .then((res) => {
                    that.propertyPrarms.noticeVoice = (res.noticeCallPhone && JSON.parse(res.noticeCallPhone)) || [];
                    that.propertyPrarms.noticeMobile = (res.noticeMobile && JSON.parse(res.noticeMobile)) || [];
                    that.propertyPrarms.noticeEmail = (res.noticeEmail && JSON.parse(res.noticeEmail)) || [];

                    that.notifyFailOrderEnable = !!res.noticeEnable;

                    // 订单通知语音电话是否开启
                    that.newOrderCallPhoneEnable = Boolean(res.newOrderCallPhoneEnable);
                    // 订单通知邮箱是否开启
                    that.newOrderEmailEnable = Boolean(res.newOrderEmailEnable);
                    // 订单通知SMS是否开启
                    that.newOrderSmsEnable = Boolean(res.newOrderSmsEnable);
                })
                .catch((err) => {});
        },
        //添加订单通知失败
        addOrderNoticeFail(type, op) {
            if (this.$permissionIntercept(this.$route.name)) return;

            const {
                propertyPrarms: { noticeVoice, noticeMobile, noticeEmail }
            } = this;
            this.tableType = type;

            switch (type) {
                case 0:
                    //添加语音电话
                    this.tableColumns = [
                        { key: 'mobile', label: this.$t('voicePhone') },
                        { key: 'actions', label: '' }
                    ];
                    this.$refs.OrderNoticeFail.title = op === 1 ? this.$t('addVoicePhone') : this.$t('editVoicePhone');
                    this.$refs.OrderNoticeFail.tableList = noticeVoice;
                    break;
                case 1:
                    //添加电话
                    this.tableColumns = [
                        { key: 'mobile', label: this.$t('phoneNumber') },
                        { key: 'actions', label: '' }
                    ];
                    this.$refs.OrderNoticeFail.title = op === 1 ? this.$t('addMobile') : this.$t('editPhone');
                    this.$refs.OrderNoticeFail.tableList = noticeMobile;
                    break;
                case 2:
                    //添加邮箱
                    this.tableColumns = [
                        { key: 'email', label: this.$t('email') },
                        { key: 'actions', label: '' }
                    ];
                    this.$refs.OrderNoticeFail.title = op === 1 ? this.$t('addEmail') : this.$t('editMail');
                    this.$refs.OrderNoticeFail.tableList = noticeEmail;
                    break;
            }
            this.$refs.OrderNoticeFail.visible = true;
            this.$refs.OrderNoticeFail.getTableList();
        },
        // 打开添加订单通知联系方式弹框
        openAddNotModal(type) {
            this.$refs.AddContactNotificationModal.open(type);
        },
        // 获取功能开关
        getFunctionSwitch() {
            try {
                get_function_switch(this.merchantDetail.merchantId).then((res) => {
                    this.merchantOnlineOrdering = res.merchantOnlineOrdering === 1;
                    this.$emit('getFunSwitch', JSON.stringify(res));
                });
            } catch (e) {
                console.log(e);
            }
        },
        addOrderNotice({ type, data }) {
            switch (type) {
                case 0:
                    this.propertyPrarms.noticeVoice.push(data);
                    break;
                case 1:
                    this.propertyPrarms.noticeMobile.push(data);
                    break;
                case 2:
                    this.propertyPrarms.noticeEmail.push(data);
                    break;
            }
        },
        orderNotifyFailTagChange(tags) {
            const { tableType } = this;
            const { noticeVoice, noticeMobile, noticeEmail } = this.propertyPrarms;
            switch (tableType) {
                case 0:
                    noticeVoice.splice(0, noticeVoice.length, ...tags);
                    break;
                case 1:
                    noticeMobile.splice(0, noticeMobile.length, ...tags);
                    break;
                case 2:
                    noticeEmail.splice(0, noticeEmail.length, ...tags);
                    break;
            }
        },
        // 移除单个语音电话标签
        removeVoiceTag(tag) {
            const { noticeVoice } = this.propertyPrarms;
            this.propertyPrarms.noticeVoice = noticeVoice.filter((item) => item !== tag);
            // let data = {
            //     merchantId: this.merchantDetail.merchantId,
            //     noticeCallPhone: JSON.stringify(noticeVoice.filter(item => item !== tag))
            // }
            // order_base_post(data).then(res =>{
            //     this.$message.success()
            //     this.getMobileEmail()
            // })
        },
        // 移除单个电话标签
        removePhoneTag(tag) {
            const { noticeMobile } = this.propertyPrarms;
            this.propertyPrarms.noticeMobile = noticeMobile.filter((item) => item !== tag);
            // let data = {
            //     merchantId: this.merchantDetail.merchantId,
            //     noticeMobile: JSON.stringify(noticeMobile.filter(item => item !== tag))
            // }
            // order_base_post(data).then(res =>{
            //     this.$message.success()
            //     this.getMobileEmail()
            // })
        },
        // 移除单个邮箱
        removeEmailTag(tag) {
            const { noticeEmail } = this.propertyPrarms;
            this.propertyPrarms.noticeEmail = noticeEmail.filter((item) => item !== tag);
            // let data = {
            //     merchantId: this.merchantDetail.merchantId,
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
                merchantId: this.merchantDetail.merchantId,
                type: 4
            };
            if (this.limitTmeType.type === 'day') {
                this.$refs['DaySet']
                    .checkFrom()
                    .then((res) => {
                        this.dayBusiness(baseParams);
                    })
                    .catch((error) => {});
            } else if (this.limitTmeType.type === 'week') {
                this.$refs['WeekSet']
                    .checkFrom()
                    .then((res) => {
                        this.weekBusiness(baseParams);
                    })
                    .catch((error) => {});
            }
        },
        //保存按天设置
        dayBusiness(baseParams) {
            let businessTimeList = this.getDayBusiness();
            let params = {
                ...baseParams,
                updateBusinessTime: {
                    businessTimeList
                }
            };
            merchant_business(params).then(() => {
                this.$message.success();
                //刷新配置数据
                this.getOnlineBaseSet();
            });
        },
        //保存按周设置
        weekBusiness(baseParams) {
            let businessTimeList = this.getWeekBusiness();
            let params = {
                ...baseParams,
                updateBusinessTime: {
                    businessTimeList
                }
            };
            merchant_business(params).then(() => {
                this.$message.success();
                //刷新配置数据
                this.getOnlineBaseSet();
            });
        },
        //获取默认语言
        getDefaultLangue() {
            language_online_list(this.merchantDetail.merchantId).then((res) => {
                let data = res;
                const targetIndex = data.findIndex((obj) => obj.code === 'en');
                if (targetIndex !== -1) {
                    //如果有英文
                    const targetObj = data.find((obj) => obj.code === 'en');
                    data.splice(targetIndex, 1);
                    data.unshift(targetObj);
                }
                this.langueOptions = data;
            });
        },
        deleteTags(tag) {
            this.langOption.splice(this.langOption.indexOf(tag), 1);
        },
        onOptionClick(option) {
            if (this.langOption.findIndex((v) => v.name === option.name) === -1) {
                this.langOption.push(option);
            }
        },
        //预点餐
        preOrderSwitchChange(val) {
            if (this.$permissionIntercept(this.$route.name)) return;
            let params = {
                orderAheadEnable: val ? 1 : 0,
                merchantId: this.merchantDetail.merchantId
            };
            order_online_base_post(params)
                .then((res) => {
                    this.$message.success();
                })
                .catch((err) => {
                    this.orderAheadEnable = !val;
                });
        },
        //预约单立即打印
        printNowSwitchChange(type, val) {
            if (this.$permissionIntercept(this.$route.name)) return;
            let params = {
                [type]: val ? 1 : 0,
                merchantId: this.merchantDetail.merchantId
            };
            order_online_base_post(params)
                .then((res) => {
                    this.$message.success();
                })
                .catch((err) => {
                    this[type] = !val;
                });
        },
        //线上点餐开关
        saveLangSwitchBtn() {
            if (this.$permissionIntercept(this.$route.name)) return;
            order_online_base_post({
                curbsideEnable: this.tableList[0].curbsideEnable ? 1 : 0,
                dineinEnable: this.tableList[0].dineinEnable ? 1 : 0,
                pickupEnable: this.tableList[0].pickupEnable ? 1 : 0,
                deliveryEnable: this.tableList[0].deliveryEnable ? 1 : 0,
                merchantId: this.merchantDetail.merchantId
            }).then((res) => {
                this.$message.success();
                this.getOnlineBaseSet();
            });
        },
        //切换点餐开关
        toggleDetails(row) {
            this.tableList.filter((item) => (item[row.field.key] = row.value));
        },
        saveImgBtn() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let data = {
                merchantId: this.merchantDetail.merchantId,
                homePageImg: this.homeFileList[0]?.url || '',
                orderPageImg: this.orderFileList[0]?.url || ''
            };
            order_online_base_post(data).then((res) => {
                this.$message.success();
            });
        },
        //保存选中的语言选项
        saveIntervalBtn() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let langArr = [];
            let langObj = {};
            if (this.langSwitchEnable && this.langOption.length !== 0) {
                this.langOption.map((item, index) => {
                    let obj = {
                        id: item.id,
                        sort: index + 1
                    };
                    langArr.push(obj);
                });
                langArr[0].isDefault = 1;
                langArr = JSON.stringify(langArr);
            } else if (!this.langSwitchEnable && this.language) {
                langObj = {
                    id: this.language.id,
                    sort: this.language.sort,
                    isDefault: 1
                };
                langObj = JSON.stringify(langObj);
            } else {
                langArr = '';
                langObj = '';
            }
            let data = {
                merchantId: this.merchantDetail.merchantId,
                langSwitchEnable: this.langSwitchEnable ? 1 : 0,
                langOption: this.langSwitchEnable ? langArr : langObj
            };
            order_online_base_post(data)
                .then((res) => {
                    this.$message.success();
                })
                .catch((err) => {
                    this.langSwitchEnable = !val;
                    this.langOption = [];
                    this.language = '';
                });
        },
        saveOrderNotifyFail() {
            if (this.$permissionIntercept(this.$route.name)) return;

            const {
                notifyFailOrderEnable,
                propertyPrarms: { noticeVoice, noticeMobile, noticeEmail },
                newOrderCallPhoneEnable,
                newOrderEmailEnable,
                newOrderSmsEnable
            } = this;

            let data = {
                merchantId: this.merchantDetail.merchantId,
                noticeEnable: notifyFailOrderEnable ? 1 : 0,
                noticeCallPhone: JSON.stringify(noticeVoice.filter((item) => !!item)),
                noticeMobile: JSON.stringify(noticeMobile.filter((item) => !!item)),
                noticeEmail: JSON.stringify(noticeEmail.filter((item) => !!item)),
                newOrderCallPhoneEnable: Number(newOrderCallPhoneEnable),
                newOrderEmailEnable: Number(newOrderEmailEnable),
                newOrderSmsEnable: Number(newOrderSmsEnable)
            };
            order_base_post(data).then((res) => {
                this.$message.success();
                this.getMobileEmail();
            });
        },
        notifyFailOrderChange() {
            console.log(this.notifyFailOrderEnable);
        },
        onEnd(val) {
            if (val.newIndex === val.oldIndex) {
                return;
            }
            this.langOption = this.langOption.map((item, sort) => {
                return {
                    id: item.id,
                    code: item.code,
                    name: item.name,
                    merchantId: item.merchantId,
                    sort
                };
            });
        },
        // 修改线上点餐开关
        async updateOnlineOrdering(check) {
            try {
                const data = {
                    merchantId: this.merchantDetail.merchantId,
                    // 网络点餐是否开启 0 否 1 开启
                    merchantOnlineOrdering: this.merchantOnlineOrdering ? 1 : 0
                };
                // 开启loading
                this.onlineOrderingLoading = true;
                await update_merchant_function(data);
                this.getFunctionSwitch();
                this.$message.success();
            } catch (e) {
                this.$message.error();
            } finally {
                // 关闭loading
                this.onlineOrderingLoading = false;
            }
        },
        //  修改线上营业状态
        async updateBusinessState(evnt = {}) {
            try {
                const { pauseBusinessType = 0, recoverBusinessTime = null } = evnt;
                const data = {
                    merchantId: this.merchantDetail.merchantId,
                    // 暂停营业类型 1:永久暂停 2:暂停半小时 3:暂停一天
                    pauseBusinessType,
                    // 恢复营业时间
                    recoverBusinessTime
                };
                await order_online_base_post(data);
                this.getOnlineBaseSet();
                this.$message.success();
            } catch (e) {
                this.$message.error();
            }
        },
        async touristChangeFun() {
            try {
                const data = {
                    merchantId: this.merchantDetail.merchantId,
                    touristOrderEnable: this.touristOrderEnable
                };
                await order_online_base_post(data);
                this.$message.success();
            } catch (e) {
                this.$message.error();
            }
        },
        //获取打包费数据
        getPaySetting() {
            payment_setting_get({
                merchantId: this.merchantDetail.merchantId
            }).then((res) => {
                const { packFeeVO } = res;
                this.packageData = packFeeVO;
                this.packFeeEnable = packFeeVO.packFeeEnable === 1;
                this.packTable[0].type = packFeeVO.packFeeType;
                this.packTable[0].packFeeType = packFeeVO.packFeeType;
                this.packTable[0].packfee = packFeeVO.packFeeType === 1 ? '$' + this.except100(packFeeVO.packFeeCents) : this.formatBy100(packFeeVO.packFeePercent) + '%';
            });
        },
        //修改打包费值
        waitSwitchChange(val) {
            payment_packfee({
                merchantId: this.merchantDetail.merchantId,
                packFeeEnable: val ? 1 : 0
            })
                .then((res) => {
                    this.$message.success();
                })
                .catch((err) => {
                    this.packFeeEnable = !val;
                });
        },
        //打包费modal
        toEditPacking() {
            this.$refs.packFee.visible = true;
        },
        savePackfeeBtn({ hideModal, showSubmitLoading }, val) {
            let obj = {
                type: val.type,
                merchantId: this.merchantDetail.merchantId,
                packFeeEnable: this.packFeeEnable ? 1 : 0
            };
            let data;
            if (val.type === 1) {
                data = {
                    ...obj,
                    packFeeCents: val.packFeeCents
                };
            } else {
                data = {
                    ...obj,
                    packFeePercent: val.packFeePercent
                };
            }

            showSubmitLoading(true);
            payment_packfee(data).then((res) => {
                this.$message.success();
                hideModal();
                showSubmitLoading(false);
                this.getPaySetting();
            });
        },
        qrSmsVerEnableChange(val) {
            let data = {
                merchantId: this.merchantDetail.merchantId,
                qrSmsVerEnable: val ? 1 : 0
            };
            order_online_base_post(data)
                .then(() => {
                    this.$message.success();
                })
                .catch(() => {
                    this.qrSmsVerEnable = !val;
                });
        },
        qrDistanceChange(val) {
            // checkbox 开关改变时，只更新开关状态，不保存距离值
            if (val) {
                return;
            }
            let data = {
                merchantId: this.merchantDetail.merchantId,
                qrLimitDistance: val ? 1 : 0
            };
            order_online_base_post(data)
                .then(() => {
                    this.$message.success();
                })
                .catch(() => {
                    this.qrDistance.enable = !val;
                });
        },
        // 保存距离值
        saveQrDistance() {
            if (this.$permissionIntercept(this.$route.name)) return;

            // 获取距离值，去除格式化字符
            const distanceValue = this.qrDistance.distance ? String(this.qrDistance.distance).replace(/,/g, '') : '';
            const numValue = parseFloat(distanceValue);

            // 验证距离值必须大于0
            if (!distanceValue || isNaN(numValue) || numValue <= 0) {
                this.$message.error(this.$t('enterNumber'));
                return;
            }

            let data = {
                merchantId: this.merchantDetail.merchantId,
                qrLimitDistance: this.qrDistance.enable ? 1 : 0,
                qrLimitDistanceValue: numValue
            };

            order_online_base_post(data)
                .then(() => {
                    this.$message.success();
                })
                .catch(() => {
                    this.$message.error();
                });
        },
        // 处理距离输入，允许输入过程中的中间状态（如 0, 0., 0.1, 0.11 等）
        onQrDistanceInput(value) {
            // 将格式化后的字符串转换为数字（去除可能的千位分隔符等）
            const cleanValue = value ? value.replace(/,/g, '') : '';

            if (!cleanValue) {
                return;
            }

            const numValue = parseFloat(cleanValue);

            // 只验证最大值限制，允许所有中间输入状态（包括 0, 0., 0.1 等）
            // 最终值的验证在保存时进行（saveQrDistance 方法中）
            if (!isNaN(numValue) && numValue > 0) {
                // 确保值在有效范围内（最多10位整数，2位小数）
                const maxValue = 9999999999.99; // 10位整数，2位小数
                if (numValue > maxValue) {
                    // cleave 会自动格式化，所以直接设置数值即可
                    this.$nextTick(() => {
                        this.qrDistance.distance = maxValue.toFixed(2);
                    });
                }
            }
        }
    }
};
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

.qrDistance {
    align-items: center;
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
.business-state {
    font-size: 18px;
    font-weight: bold;
}

.order-contact-container {
    padding: 0;
    border: none;
    border-bottom: 1px solid #dcdee0;
    border-radius: 0;
    &:last-child {
        border: none;
    }
}
</style>
