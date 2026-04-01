<template>
    <validation-observer ref="newPrint" tag="form">
        <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('scenarioName')">
                    <validation-provider #default="{ errors }" :name="$t('scenarioName')" rules="inputRequired">
                        <b-form-input maxlength="100" v-model="schemeName" :placeholder="$t('placeholder.deviceNameRequired')" />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
            <b-col lg="6" md="6" sm="12" v-if="schemeType !== 6">
                <b-form-group :label="$t('eatWay')">
                    <validation-provider #default="{ errors }" :name="$t('eatWay')" rules="selectRequired">
                        <v-select
                            v-model="diningStyle"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="label"
                            :options="diningStyleOption"
                            :placeholder="$t('eatWay')"
                            multiple
                            :selectable="selectableFun"
                            @input="diningStyleSelectFun"
                        />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
            <b-col lg="6" md="6" sm="12" v-if="![1, 5].includes(schemeType)">
                <b-form-group :label="printNumberCopiesText">
                    <v-select v-model="copies" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="copiesOption" :placeholder="$t('printNumberCopies')" :clearable="false" />
                </b-form-group>
            </b-col>
            <!-- 订单渠道 -->
            <b-col lg="6" md="6" sm="12" v-if="[1, 5].includes(schemeType)">
                <b-form-group :label="$t('orderChannel')">
                    <validation-provider #default="{ errors }" :name="$t('orderChannel')" rules="selectRequired">
                        <v-select
                            v-model="orderChannel"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="label"
                            :options="orderChannelOption"
                            :placeholder="$t('orderChannel')"
                            multiple
                            @input="orderChannelChange"
                        />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
            <!--付款方式/20241105需求: 隐藏不显示-->
            <b-col lg="6" md="6" sm="12" v-if="false">
                <div class="d-flex">
                    <label class="font-small-4">{{ $t('paymentMethod') }}</label>
                    <div id="pay-method-tip" class="popover-icon ml-8"></div>
                </div>
                <v-select
                    v-model="paymentMethod"
                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                    label="label"
                    :options="paymentMethodOptions"
                    :placeholder="$t('paymentMethod')"
                    :clearable="false"
                />
                <b-popover target="pay-method-tip" triggers="hover" placement="top">
                    <div>{{ $t('ticketPaymentMethodTip') }}</div>
                </b-popover>
            </b-col>
            <b-col lg="6" md="6" sm="12">
                <!--多语言-->
                <validation-provider #default="{ errors }" :name="$t('language')" rules="selectRequired">
                    <b-row>
                        <b-col lg="12" md="12" sm="12">
                            <div class="d-flex">
                                <label class="font-small-4">{{ $t('langIncludes') }}</label>
                                <div id="language-select-tip" class="popover-icon ml-8"></div>
                            </div>
                            <v-select
                                v-if="schemeType === 6"
                                v-model="language"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                label="name"
                                :options="reportLanguageOptions"
                                :placeholder="$t('selectLangPlease')"
                                multiple
                            />
                            <v-select
                                v-else
                                v-model="language"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                label="name"
                                :options="languageList"
                                :placeholder="$t('selectLangPlease')"
                                multiple
                            />
                            <b-popover target="language-select-tip" triggers="hover" placement="top">
                                <div>{{ $t('supportsToggleLang') }}</div>
                            </b-popover>
                        </b-col>
                    </b-row>
                    <b-row class="mt-8" v-if="language.length">
                        <b-col cols="12" class="d-flex align-items-center">
                            <div class="mr-20">{{ $t('hasSelected') }}</div>
                            <draggable
                                v-model="language"
                                class="d-flex flex-wrap"
                                group="categoryArr"
                                animation="300"
                                dragClass="dragClass"
                                ghostClass="ghostClass"
                                chosenClass="chosenClass"
                                filter=".disableDrag"
                            >
                                <div class="language-item mr-20 cursor-pointer" v-for="(item, index) in language" :key="index">
                                    <div class="text-primary font-small-2">
                                        <span>{{ item.name }}</span>
                                        <span v-if="index === 0">（{{ $t('default') }}）</span>
                                    </div>
                                    <feather-icon icon="XIcon" class="text-primary ml-12" size="16" @click="deleteLanguageFun(index)" />
                                </div>
                            </draggable>
                        </b-col>
                    </b-row>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </b-col>
            <b-col lg="12" md="12" sm="12" v-if="[1, 5].includes(schemeType)">
                <!-- 订单小票 打印方式/份数 配置 -->
                <div class="setting-box">
                    <b-row style="margin-top: 20px" v-for="item in printSetting" :key="item.orderChannel">
                        <b-col lg="3" md="3" sm="6">
                            <div style="margin-top: 12px">{{ getName(item.orderChannel) }} {{ $t('order') }}</div>
                        </b-col>
                        <b-col lg="5" md="5" sm="6" v-if="false">
                            <v-select
                                v-model="item.type"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                label="label"
                                :options="printMethod"
                                :placeholder="$t('printingMethod')"
                                :clearable="false"
                                @input="(val) => printTypeChange(val, item)"
                            />
                        </b-col>
                        <b-col lg="5" md="5" sm="12" v-if="item.type.value == 0" class="d-flex">
                            <!--下单时打印-->
                            <v-select
                                style="width: 50%"
                                v-if="item.orderChannel === 2 && schemeType == 1 && printMomentShow"
                                v-model="printMoment"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                label="label"
                                :options="momentOption"
                                :placeholder="$t('planType')"
                                :clearable="false"
                            />
                            <v-select
                                :style="`width:${item.orderChannel === 2 && schemeType == 1 ? 50 : 100}%`"
                                v-model="item.copies"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                label="label"
                                :options="copiesOption"
                                :placeholder="$t('printNumberCopies')"
                                :clearable="false"
                            />
                        </b-col>
                    </b-row>
                </div>
            </b-col>
            <b-col lg="6" md="12" sm="12" v-if="schemeType === 2" class="mt-12">
                <b-form-group :label="$t('printingMethod')">
                    <v-select v-model="printMethodObj" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="printMethodOption" :clearable="false" />
                </b-form-group>
            </b-col>
            <b-col lg="6" md="6" sm="12" v-if="schemeType === 2" class="align-content-end">
                <b-form-group :label="$t('returnMenu')">
                    <v-select v-model="returnMenu" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="copiesOption" :clearable="false" />
                </b-form-group>
            </b-col>
            <!--退菜单-->
            <b-col lg="12" md="12" sm="12" v-if="schemeType === 2" class="d-flex">
                <span>{{ $t('shouldReferencesPrinted') }}</span>
                <div id="references-tip" class="popover-icon ml-8"></div>
                <b-form-checkbox class="ml-12" v-model="isPrintReferences" switch></b-form-checkbox>
                <b-popover target="references-tip" triggers="hover" placement="top">
                    <div>{{ $t('shouldReferencesPrintedTip') }}</div>
                </b-popover>
            </b-col>
            <b-col lg="12" md="12" sm="12" v-if="schemeType === 3" class="mt-12">
                <b-row>
                    <b-col lg="6" md="12" sm="12">
                        <b-form-group :label="$t('offset')">
                            <b-row>
                                <b-col lg="6" md="12" sm="12">
                                    <validation-provider #default="{ errors }" :name="$t('offset')" rules="required">
                                        <b-input-group class="input-group-merge" :prepend="$t('up')" append="mm">
                                            <b-form-input
                                                type="number"
                                                v-model="upperOffset"
                                                @input="upperOffsetInput"
                                                @keydown="(event) => limitOffsetFun(event, 'upperOffset')"
                                                :placeholder="$t('offset')"
                                            />
                                        </b-input-group>
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </validation-provider>
                                </b-col>
                                <b-col lg="6" md="12" sm="12">
                                    <validation-provider #default="{ errors }" :name="$t('offset')" rules="required">
                                        <b-input-group class="input-group-merge" :prepend="$t('left')" append="mm">
                                            <b-form-input
                                                type="number"
                                                v-model="leftOffset"
                                                @input="leftOffsetInput"
                                                @keydown="(event) => limitOffsetFun(event, 'leftOffset')"
                                                :placeholder="$t('offset')"
                                            />
                                        </b-input-group>
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </validation-provider>
                                </b-col>
                            </b-row>
                        </b-form-group>
                    </b-col>
                </b-row>
            </b-col>
        </b-row>
        <b-row v-if="[1, 5].includes(schemeType)">
            <!--订单小票退单-->
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('orderCancellation')">
                    <v-select v-model="returnOrder" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="copiesOption" :clearable="false" />
                </b-form-group>
            </b-col>
        </b-row>
        <b-row class="pb-40" v-if="returnOrder && returnOrder.value && [1, 5].includes(schemeType)">
            <!--是否打印已退餐品, 退单打印有份数的时候才显示-->
            <b-col lg="12" md="12" sm="12" class="d-flex">
                <span>{{ $t('whetherPrintReturnedItems') }}</span>
                <div id="return-order-tip" class="popover-icon ml-8"></div>
                <b-form-checkbox class="ml-12" v-model="returnOrderMenuPrint" switch></b-form-checkbox>
                <b-popover target="return-order-tip" triggers="hover" placement="top">
                    <div>{{ $t('whetherPrintReturnedItemsTips') }}</div>
                </b-popover>
            </b-col>
        </b-row>
    </validation-observer>
</template>

<script>
import draggable from 'vuedraggable';
import { mapState } from 'vuex';
import { receiptList } from '@/dictionary/printer';
import i18n from '@/libs/i18n';
import {
    typeOption,
    momentOption,
    diningStyleOption,
    orderChannelOption,
    copiesOption,
    printMethod,
    defaultPrintSetting,
    printerSizeOptions,
    kitchenPageSizeOptions,
    printMethodOptionFun,
    paymentMethod
} from '@/dictionary/printer';
import { forPrintedOptions } from '@/dictionary/template/foregroundTicket';
import { kitPrintedOptions } from '@/dictionary/template/kitchenTicket';
import { language_dingstyle_map } from '@/api/modules/language';

export default {
    components: {
        draggable
    },
    data() {
        this.typeOption = typeOption;
        this.orderChannelOption = orderChannelOption;
        this.copiesOption = copiesOption;
        this.printMethod = printMethod;
        this.momentOption = momentOption;
        this.printMethodOption = printMethodOptionFun();
        this.paymentMethodOptions = paymentMethod();

        return {
            //方案名称
            schemeName: null,
            //就餐方式
            diningStyle: null,
            // 订单渠道
            orderChannel: null,
            copies: { label: i18n.t('1serving'), value: 1 },
            language: [],
            //小票
            receiptIds: [1, 2],
            receiptOptions: [],
            //线上打印订单
            // orderOnlinePrinter: true,
            //单品打印
            printSizeOptions: [],
            diningStyleDisabled: false,
            printMethodObj: this.printMethodOption[0],
            upperOffset: 3,
            leftOffset: 2,
            printSetting: JSON.parse(JSON.stringify(defaultPrintSetting)),
            // 打印时机
            printMoment: { label: i18n.t('printMoment1'), value: 1 },
            printMomentShow: true,
            //付款方式
            paymentMethod: this.paymentMethodOptions[1],
            //报表的语言配置
            reportLanguageOptions: [
                { id: 1, code: 'en', name: 'English' },
                { id: 2, code: 'zh-hans', name: '简体中文' }
            ],
            //退菜单
            returnMenu: { label: i18n.t('1serving'), value: 1 },
            //是否打印References
            isPrintReferences: false,
            //订单小票的退单
            returnOrder: { label: i18n.t('1serving'), value: 1 },
            //是否打印已退餐品(打包单默认true)
            returnOrderMenuPrint: false,
            // 就餐方式多语言配置（默认使用字典配置，后续通过接口覆盖）
            diningStyleOption: [...diningStyleOption],
            // 标记就餐方式选项是否已从接口加载完成
            diningStyleOptionLoaded: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('printer', ['languageList', 'submitParams', 'schemeDetail']),
        isEdit() {
            return !!this.schemeDetail?.id;
        },
        printNumberCopiesText() {
            return this.schemeType === 2 ? this.$t('kitchenProductionOrder') : this.$t('printNumberCopies');
        },
        schemeType() {
            return this.schemeDetail?.type;
        }
    },
    watch: {
        upperOffset() {
            //调用ticket组件方法修改UI
            this.$bus.$emit('tagCanvasStyle', {
                upperOffset: this.upperOffset,
                leftOffset: this.leftOffset
            });
        },
        leftOffset() {
            //调用ticket组件方法修改UI
            this.$bus.$emit('tagCanvasStyle', {
                upperOffset: this.upperOffset,
                leftOffset: this.leftOffset
            });
        },
        schemeType(newVal) {
            if (!newVal) {
                return;
            }
            this.receiptOptions = receiptList.filter((item) => item.schemeType === newVal);
            this.receiptIds = this.receiptOptions.map((item) => item.value);
            //修改父组件的方案类型
            this.$emit('schemeTypeFun', newVal);
        },
        schemeDetail: {
            handler(newVal) {
                if (!newVal?.type) {
                    return;
                }
                // 就餐方式选项尚未从接口加载完成时，先不做回显，待加载完成后再执行
                if (!this.diningStyleOptionLoaded) {
                    return;
                }
                this.initSchemeDetail(newVal);
            },
            immediate: true
        },
        language: {
            handler(newVal) {
                if (!newVal.length) {
                    return;
                }
                this.$nextTick(() => {
                    //语言变化，小票的样式语言也对应变化
                    this.$bus.$emit('updateTicketLanguage', newVal);
                });
            },
            immediate: true
        }
    },
    created() {
        this.getOrderTypeMap();
    },
    mounted() {
        this.$bus.$on('saveBaseSettingData', this.saveBaseSettingData);
    },
    beforeDestroy() {
        this.$bus.$off('saveBaseSettingData', this.saveBaseSettingData);
    },
    methods: {
        // 初始化方案详情的回显逻辑（参考 Packer/BaseSetting 的实现）
        initSchemeDetail(newVal) {
            if (!newVal?.type) {
                return;
            }

            this.language = [];
            this.schemeName = newVal.name;
            // 根据接口返回的就餐方式选项做回显
            this.diningStyle = this.diningStyleOption.filter((item) => {
                return newVal.dingStyleIds.includes(item.value);
            });

            // 回显订单渠道
            if (newVal.extendJson?.orderChannels) {
                this.orderChannel = orderChannelOption?.filter((item) => {
                    return newVal.extendJson?.orderChannels?.includes(item?.value);
                });
                this.printMomentShow = newVal.extendJson.orderChannels.includes(2);
                this.$emit('channelChange', this.orderChannel);
            }
            // 打印设置 回显 转换回来
            if (newVal.extendJson?.printSetting) {
                this.printSetting = newVal.extendJson?.printSetting?.map((it) => ({
                    orderChannel: it.orderChannel,
                    type: printMethod.find((p) => p.value == it.type),
                    copies: copiesOption.find((c) => c.value == it.copies)
                }));
            }
            // 打印时机 回显
            if (newVal.extendJson?.printMoment) {
                this.printMoment = momentOption.find((item) => newVal.extendJson.printMoment === item.value);
            }
            // 获取 ticket 样式的就餐方式多语言配置
            if (this.diningStyle && this.diningStyle.length > 0) {
                this.$store.dispatch('printer/languageDetailMapKey', this.diningStyle[0].value);
            }

            this.copies = copiesOption.find((item) => newVal.extendJson.copies?.value === item.value);

            this.receiptIds = newVal.extendJson.receiptIds;
            // 报表小票
            let optionList = newVal.type === 6 ? this.reportLanguageOptions : this.languageList;
            if (newVal?.languageIds) {
                newVal.languageIds.map((id) => {
                    let obj = optionList.find((item) => item.id === id);
                    if (obj) {
                        this.language.push(obj);
                    }
                });
            } else {
                this.language = [optionList[0]];
            }

            if (newVal.extendJson.hasOwnProperty('printMethod')) {
                this.printMethodObj = this.printMethodOption.find((item) => item.value === newVal.extendJson.printMethod);
            } else {
                if (newVal.extendJson?.onePortion) {
                    this.printMethodObj = this.printMethodOption.find((item) => item.value === 4);
                } else if (newVal.extendJson?.singlePrint) {
                    this.printMethodObj = this.printMethodOption.find((item) => item.value === 3);
                }
            }
            // 标签小票有偏移量
            if (newVal.extendJson.hasOwnProperty('upperOffset')) {
                this.upperOffset = newVal.extendJson.upperOffset;
            }
            if (newVal.extendJson.hasOwnProperty('leftOffset')) {
                this.leftOffset = newVal.extendJson.leftOffset;
            }
            // 交易小票才有付款方式
            if (newVal.extendJson.hasOwnProperty('paymentMethod')) {
                this.paymentMethod = paymentMethod().find((item) => item.value === newVal.extendJson.paymentMethod?.value);
            }
            // 后厨小票才有是否打印References
            if (newVal.extendJson.hasOwnProperty('isPrintReferences')) {
                this.isPrintReferences = newVal.extendJson.isPrintReferences;
            }
            // 是否打印已退餐品
            if (newVal.extendJson.hasOwnProperty('returnOrderMenuPrint')) {
                this.returnOrderMenuPrint = newVal.extendJson.returnOrderMenuPrint;
            }
            if (newVal.extendJson.hasOwnProperty('returnOrder')) {
                this.returnOrder = this.copiesOption.find((item) => Number(item.value) === Number(newVal.extendJson.returnOrder));
            }
            // 退菜单
            if (newVal.extendJson.hasOwnProperty('returnMenu')) {
                this.returnMenu = this.copiesOption.find((item) => Number(item.value) === Number(newVal.extendJson.returnMenu));
            }
        },
        // 获取就餐方式多语言映射（参考 Packer/BaseSetting 的实现）
        getOrderTypeMap() {
            language_dingstyle_map(this.merchantDetail.merchantId)
                .then((res) => {
                    const array = [
                        { label: res.dineIn || this.$t('dine'), value: 1 },
                        { label: res.pickup || this.$t('pickup'), value: 3 },
                        { label: res.delivery || this.$t('delivery'), value: 2 },
                        { label: res.curbside || this.$t('carPickUp'), value: 4 },
                        { label: res.walkIn || this.$t('walkIn'), value: 12 }
                    ];
                    this.diningStyleOption = array;
                    this.diningStyleOptionLoaded = true;
                    // 如果 schemeDetail 已存在，接口返回后再执行一次回显
                    if (this.schemeDetail?.type) {
                        this.$nextTick(() => {
                            this.initSchemeDetail(this.schemeDetail);
                        });
                    }
                })
                .catch((error) => {
                    console.error('获取就餐方式多语言配置失败:', error);
                    // 即使失败也标记为已加载，使用默认值
                    this.diningStyleOptionLoaded = true;
                });
        },
        //重置data数据
        resetData(type) {
            //重置vuex中submitParams的值
            this.$store.commit('printer/SUBMIT_PARAMS', {});
            Object.assign(this.$data, this.$options.data());
            // this.schemeType = this.typeOption[0];
            this.diningStyle = JSON.parse(JSON.stringify(this.diningStyleOption));
            this.orderChannel = JSON.parse(JSON.stringify(this.orderChannelOption));
            if (type === 'create' && this.languageList?.length) {
                this.language = this.languageList.filter((item, index) => index === 0);
            }
        },
        //保存当前的数据
        saveBaseSettingData(callback) {
            this.$refs['newPrint'].validate().then((success) => {
                if (!success) {
                    callback && callback(success);
                    return;
                }
                let extendJson = this.submitParams?.extendJson || {};

                extendJson.type = this.schemeType;
                if (extendJson.type !== 1) {
                    extendJson.copies = this.copies;
                }
                //订单小票才有退单和是否打印已退餐品
                if ([1, 5].includes(extendJson.type)) {
                    extendJson.returnOrder = this.returnOrder?.value;
                    extendJson.returnOrderMenuPrint = this.returnOrderMenuPrint;
                }

                //交易小票才有付款方式
                if (extendJson.type === 4) {
                    extendJson.paymentMethod = this.paymentMethod;
                }

                //后厨小票才有
                if (extendJson.type === 2) {
                    //打印方式
                    extendJson.printMethod = this.printMethodObj?.value || 1;
                    //退菜单子
                    extendJson.returnMenu = this.returnMenu?.value;
                    //是否打印References
                    extendJson.isPrintReferences = this.isPrintReferences;
                }
                //订单小票才有线上打印开关
                if ([1, 5].includes(extendJson.type)) {
                    //订单小票和打包单有自动打印和手动打印的设置
                    extendJson.orderChannels = this.orderChannel.map((it) => it.value);
                    // 有front station 塞个 kiosk
                    if (extendJson.orderChannels.includes(2)) {
                        extendJson.orderChannels.push(3);
                    }
                    // 打印设置
                    extendJson.printSetting = this.printSetting.map((it) => ({
                        orderChannel: it.orderChannel,
                        type: it.type.value,
                        copies: it.copies.value
                    }));
                    //只有订单小票才需要打印时机和数据兼容
                    if (extendJson.type === 1) {
                        // 打印时机
                        extendJson.printMoment = this.printMoment.value;
                        // 旧数据兼容
                        const oldOnlineSet = this.printSetting.filter((it) => it.orderChannel == 1 || it.orderChannel == 8);
                        extendJson.copies = { label: i18n.t('1serving'), value: 1 };
                        extendJson.orderOnlinePrinter = false;
                        if (oldOnlineSet.length > 0) {
                            extendJson.copies = oldOnlineSet.sort((a, b) => {
                                return b.copies.value - a.copies.value;
                            })[0].copies;
                            extendJson.orderOnlinePrinter = oldOnlineSet.length > 1 ? oldOnlineSet[0].type.value == 0 || oldOnlineSet[1].type.value == 0 : oldOnlineSet[0].type.value == 0;
                        }
                    }
                }
                let languageIds = this.language?.map((item) => {
                    return item.id;
                });
                //标签打印才有偏移量
                if (extendJson.type === 3) {
                    extendJson.upperOffset = this.upperOffset;
                    extendJson.leftOffset = this.leftOffset;
                }

                //新建方案
                if (!this.isEdit) {
                    //新建的时候提交默认值
                    if ([1, 5].includes(extendJson.type)) {
                        //前台页脚默认配置(该配置已经改成读取ticketConfig中footer模块)
                        extendJson.printed = forPrintedOptions;
                    } else if (extendJson.type === 2) {
                        //后厨页脚默认配置
                        extendJson.printed = kitPrintedOptions;
                    }
                }

                let dingStyleIds = this.diningStyle?.map((item) => {
                    return item.value;
                });
                //堂食兼容，1和14(2024/11/25暂时注释)
                // if (dingStyleIds.includes(1)) {
                //     dingStyleIds.push(14);
                // }

                let params = {
                    id: this.schemeDetail.id,
                    //本地id自己使用，不提交到服务端
                    localId: this.schemeDetail.localId,
                    //就餐方式ids
                    dingStyleIds,
                    extendJson,
                    languageIds,
                    merchantId: this.merchantDetail.merchantId,
                    name: this.schemeName,
                    type: this.schemeType,
                    printerType: null,
                    printerIp: this.schemeDetail.printerIp
                };
                //保存数据
                this.$store.commit('printer/SUBMIT_PARAMS', params);
                callback && callback(params);
            });
        },
        validate(callback) {
            // this.$refs['newPrint'].validate().then((success) => {
            //     if (!success) {
            //         return;
            //     }
            //     this.saveCurrentData(() => {
            //         callback && callback(params);
            //     });
            // });
        },
        deleteLanguageFun(index) {
            this.language.splice(index, 1);
        },
        selectableFun() {
            return !this.diningStyleDisabled;
        },
        diningStyleSelectFun(val) {
            if (this.diningStyleDisabled) {
                this.diningStyle = [...this.diningStyleOption];
            }
            if (val[0]?.value) {
                //获取ticket样式的就餐方式多语言配置
                this.$store.dispatch('printer/languageDetailMapKey', val[0].value);
            }
        },
        limitOffsetFun(event, type) {
            const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', '-'];

            // 允许负号、数字、退格、删除、左右箭头键
            if (!/^[0-9]$/.test(event.key) && !allowedKeys.includes(event.key)) {
                event.preventDefault();
                event.stopPropagation();
            }

            // 防止负号出现在数字中间，确保负号只能作为第一个字符
            if (event.key === '-' && this[type] !== null && this[type].toString().length > 0) {
                event.preventDefault();
            }
        },
        upperOffsetInput() {
            // 如果输入的值不在 -10 到 10 之间，修正为边界值
            this.$nextTick(() => {
                if (this.upperOffset !== null) {
                    if (this.upperOffset < -10) {
                        this.upperOffset = -10;
                    } else if (this.upperOffset > 10) {
                        this.upperOffset = 10;
                    }
                }
            });
        },
        leftOffsetInput() {
            // 如果输入的值不在 -10 到 10 之间，修正为边界值
            this.$nextTick(() => {
                if (this.leftOffset !== null) {
                    if (this.leftOffset < -10) {
                        this.leftOffset = -10;
                    } else if (this.leftOffset > 10) {
                        this.leftOffset = 10;
                    }
                }
            });
        },
        isShow(channel) {
            let channels = this.orderChannel.map((it) => it.value);
            if (channels.includes(2)) {
                channels.push(3);
            }
            return channels.includes(channel);
        },
        getName(type) {
            return {
                1: 'Online',
                2: 'Station',
                3: 'Kiosk',
                8: this.$t('thirdPartyDelivery')
            }[type];
        },
        orderChannelChange(val) {
            this.$emit('channelChange', val);
            // 当前setting项的值
            const values = this.printSetting.map((it) => it.orderChannel);
            // 当前订单渠道的筛选项
            const channels = val.map((c) => c.value);
            if (channels.includes(2)) {
                channels.push(3);
            }
            this.printMomentShow = channels.includes(2);
            if (this.printSetting.length < channels.length) {
                //  新增
                channels.map((channel) => {
                    if (!values.includes(channel)) {
                        // 缺少这一条 去默认setting里找到这条
                        const addItem = defaultPrintSetting.find((d) => d.orderChannel == channel);
                        this.printSetting.push(addItem);
                    }
                });
            } else {
                // 删除
                values.map((set, index) => {
                    if (!channels.includes(set) && set != 3) {
                        // 删除这一条
                        this.printSetting.splice(index, 1);
                        if (set == 2) {
                            const findIndex = this.printSetting.findIndex((p) => p.orderChannel == 3);
                            this.printSetting.splice(findIndex, 1);
                        }
                    }
                });
            }
        },
        printTypeChange(val, item) {
            item.copies = { label: this.$t('1serving'), value: 1 };
        }
    }
};
</script>

<style lang="scss" scoped>
.type-tip {
    font-size: 12px;
    color: #a6a6a6;
    margin-top: 8px;
}
.language-item {
    display: flex;
    padding: 6px 8px;
    align-items: center;
    border: 1px solid #695aff;
    border-radius: 4px;
}
.setting-box {
    border-top: 1px solid #ededed;
    margin-top: 20px;
    margin-bottom: 20px;
}
.r_wrapper {
    width: 214px;
    height: 96px;
    background-color: #fafafa;
    border-radius: 8px;
    padding: 12px 12px 12px 22px;
    box-sizing: border-box;
}
::v-deep .vs__selected-options {
    flex-wrap: wrap !important;
}
</style>
