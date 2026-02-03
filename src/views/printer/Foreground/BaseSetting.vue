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
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('eatWay')">
                    <validation-provider #default="{ errors }" :name="$t('eatWay')" rules="selectRequired">
                        <v-select v-model="diningStyle" label="label" :options="diningStyleOption" :placeholder="$t('eatWay')" multiple :selectable="selectableFun" @input="diningStyleSelectFun" />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
            <!-- 订单渠道 -->
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('orderChannel')">
                    <validation-provider #default="{ errors }" :name="$t('orderChannel')" rules="selectRequired">
                        <v-select v-model="orderChannel" label="label" :options="orderChannelOption" :placeholder="$t('orderChannel')" multiple @input="orderChannelChange" />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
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
                            <v-select v-model="language" label="name" :options="languageList" :placeholder="$t('selectLangPlease')" multiple />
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

            <b-col lg="12" md="12" sm="12">
                <!-- 订单小票 打印方式/份数 配置 -->
                <div style="border-bottom: 1px solid #ededed" class="py-12 font-medium-2 font-weight-bolder mt-12">{{ $t('receiptTypeQuantity') }}</div>
                <b-row class="mt-20">
                    <b-col lg="6" md="6" sm="6">
                        <div class="font-weight-bolder font-medium-1 mb-12">{{ $t('receiptCheckout') }}</div>
                        <div v-for="item in printSetting" :key="item.orderChannel" class="w-100 mb-12">
                            <div class="w-184 mb-8">
                                <div>{{ getName(item.orderChannel) }} {{ $t('order') }}</div>
                            </div>
                            <div class="d-flex w-100">
                                <!-- station订单打印时机 -->
                                <v-select
                                    style="width: 60%"
                                    v-if="item.orderChannel === 2 && printMomentShow"
                                    v-model="printMoment"
                                    label="label"
                                    :options="momentOption"
                                    :placeholder="$t('planType')"
                                    :clearable="false"
                                />
                                <!-- online订单打印时机 -->
                                <v-select
                                    style="width: 60%"
                                    v-if="item.orderChannel === 1 && printMomentShow"
                                    v-model="ooPrintMoment"
                                    label="label"
                                    :options="momentOption"
                                    :placeholder="$t('planType')"
                                    :clearable="false"
                                />
                                <v-select
                                    :style="`width:${[1, 2].includes(item.orderChannel) ? 40 : 100}%`"
                                    v-model="item.copies"
                                    label="label"
                                    :options="copiesOption"
                                    :placeholder="$t('printNumberCopies')"
                                    :clearable="false"
                                />
                            </div>
                        </div>
                    </b-col>
                    <b-col lg="6" md="6" sm="6">
                        <div class="font-weight-bolder font-medium-1">{{ $t('returnReceipt') }}</div>
                        <b-form-group label="">
                            <v-select class="mt-12" v-model="returnOrder" label="label" :options="copiesOption" :clearable="false" />
                        </b-form-group>
                        <div class="d-flex align-items-center">
                            <span>{{ $t('whetherPrintReturnedItems') }}</span>
                            <div id="return-order-tip" class="popover-icon ml-8"></div>
                            <b-form-checkbox class="ml-12" v-model="returnOrderMenuPrint" switch></b-form-checkbox>
                            <b-popover target="return-order-tip" triggers="hover" placement="top">
                                <div>{{ $t('whetherPrintReturnedItemsTips') }}</div>
                            </b-popover>
                        </div>
                    </b-col>
                </b-row>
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
    momentOption,
    diningStyleOption,
    orderChannelOption,
    copiesOption,
    printMethod,
    defaultPrintSetting,
    printerSizeOptions,
    kitchenPageSizeOptions,
    printMethodOptionFun
} from '@/dictionary/printer';
import { forPrintedOptions } from '@/dictionary/template/foregroundTicket';
import { kitPrintedOptions } from '@/dictionary/template/kitchenTicket';
import { language_dingstyle_map } from '@/api/modules/language';
export default {
    components: {
        draggable
    },
    data() {
        this.orderChannelOption = orderChannelOption;
        this.copiesOption = copiesOption;
        this.printMethod = printMethod;
        this.momentOption = momentOption;
        this.printMethodOption = printMethodOptionFun();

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
            printSetting: JSON.parse(JSON.stringify(defaultPrintSetting)),
            // 打印时机
            printMoment: { label: i18n.t('printMoment1'), value: 1 },
            printMomentShow: true,
            //订单小票的退单
            returnOrder: { label: i18n.t('1serving'), value: 1 },
            //是否打印已退餐品(打包单默认true)
            returnOrderMenuPrint: false,
            ooPrintMoment: { label: i18n.t('printMoment3'), value: 3 },
            diningStyleOption: [...diningStyleOption], // 初始化为默认值，后续可以通过 getOrderTypeMap 更新
            diningStyleOptionLoaded: false // 标记 diningStyleOption 是否已从 API 加载完成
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
                // 如果 diningStyleOption 还未从 API 加载完成，等待加载完成后再执行回显
                // getOrderTypeMap 完成后会自动调用 initSchemeDetail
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
        // 初始化方案详情的回显逻辑
        initSchemeDetail(newVal) {
            if (!newVal?.type) {
                return;
            }

            this.language = [];
            this.schemeName = newVal.name;
            this.diningStyle = this.diningStyleOption.filter((item) => {
                return newVal.dingStyleIds.includes(item.value);
            });
            console.log('this.diningStyle', this.diningStyle);
            // 回显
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
            // station打印时机 回显
            if (newVal.extendJson?.printMoment) {
                this.printMoment = momentOption.find((item) => newVal.extendJson.printMoment === item.value);
            }
            //oo 的打印时机回显
            if (newVal.extendJson?.ooPrintMoment) {
                this.ooPrintMoment = momentOption.find((item) => newVal.extendJson.ooPrintMoment === item.value);
            }
            //获取ticket样式的就餐方式多语言配置
            if (this.diningStyle && this.diningStyle.length > 0) {
                this.$store.dispatch('printer/languageDetailMapKey', this.diningStyle[0].value);
            }

            this.copies = copiesOption.find((item) => newVal.extendJson.copies?.value === item.value);

            this.receiptIds = newVal.extendJson.receiptIds;
            //报表小票
            let optionList = this.languageList;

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

            //是否打印已退餐品
            if (newVal.extendJson.hasOwnProperty('returnOrderMenuPrint')) {
                this.returnOrderMenuPrint = newVal.extendJson.returnOrderMenuPrint;
            }
            if (newVal.extendJson.hasOwnProperty('returnOrder')) {
                this.returnOrder = this.copiesOption.find((item) => Number(item.value) === Number(newVal.extendJson.returnOrder));
            }
        },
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
                    // 如果 schemeDetail 已存在，重新执行回显逻辑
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
            this.diningStyle = [...this.diningStyleOption];
            this.orderChannel = JSON.parse(JSON.stringify(this.orderChannelOption));
            if (type === 'create' && this.languageListlanguageList?.length) {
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
                        // station打印时机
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
                    // oo打印时机
                    if (this.ooPrintMoment?.value) {
                        extendJson.ooPrintMoment = this.ooPrintMoment.value;
                    }
                }
                let languageIds = this.language?.map((item) => {
                    return item.id;
                });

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
.r_wrapper {
    width: 214px;
    height: 96px;
    background-color: #fafafa;
    border-radius: 8px;
    padding: 12px 12px 12px 22px;
    box-sizing: border-box;
}
/*::v-deep .vs__selected-options {
    overflow: hidden;
    text-overflow: ellipsis;
}*/
</style>
