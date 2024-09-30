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
                <b-form-group :label="$t('receiptTypes')">
                    <v-select
                        v-model="schemeType"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        label="label"
                        :options="typeOption"
                        :placeholder="$t('planType')"
                        :clearable="false"
                        :disabled="isEdit"
                        @input="schemeTypeChangeFun"
                    />
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="6" md="6" sm="12">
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
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('printSize')">
                    <v-select v-model="printSize" label="label" :options="printSizeOptions" :placeholder="$t('printSize')" :clearable="false" disabled />
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('printerTone')">
                    <v-select v-model="cueTone" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="cueToneOption" :placeholder="$t('printerTone')" :clearable="false" />
                </b-form-group>
            </b-col>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('printNumberCopies')">
                    <v-select v-model="copies" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="copiesOption" :placeholder="$t('printNumberCopies')" :clearable="false" />
                </b-form-group>
            </b-col>
        </b-row>
        <validation-provider #default="{ errors }" :name="$t('language')" rules="selectRequired" v-if="schemeType && schemeType.value !== 3">
            <b-row>
                <!--多语言-->
                <b-col lg="6" md="6" sm="12">
                    <div class="d-flex">
                        <label class="font-small-4">{{ $t('langIncludes') }}</label>
                        <div id="language-select-tip" class="popover-icon ml-8"></div>
                    </div>
                    <v-select v-model="language" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="name" :options="languageList" :placeholder="$t('selectLangPlease')" multiple />
                    <b-popover target="language-select-tip" triggers="hover" placement="top">
                        <div>{{ $t('supportsToggleLang') }}</div>
                    </b-popover>
                </b-col>
                <!--打印速度-->
                <b-col lg="6" md="12" sm="12" v-if="schemeType.value !== 3">
                    <b-form-group :label="$t('printingSpeed')">
                        <v-select v-model="printSpeed" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="speedOptions" :placeholder="$t('printerTone')" :clearable="false" />
                    </b-form-group>
                </b-col>
            </b-row>
            <b-row class="mt-20" v-if="language.length">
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

        <!--去掉线上打印订单和图片模式开关-->
        <b-row v-if="schemeType && schemeType.value === 1">
            <div class="d-flex align-items-center mr-28 mt-32 pl-16">
                <div>{{ $t('printOrderOnline') }}</div>
                <div id="online-print-order-tip" class="popover-icon ml-8"></div>
                <b-form-checkbox class="ml-20" checked="true" name="online-order" switch inline v-model="orderOnlinePrinter" @change="orderOnlinePrinterChange"></b-form-checkbox>
                <b-popover target="online-print-order-tip" triggers="hover" placement="top">
                    <div>{{ $t('openOnlinePrinteTips') }}</div>
                </b-popover>
            </div>
            <div class="d-flex align-items-center mr-28 mt-32" v-if="false">
                <div>{{ $t('pictureMode') }}</div>
                <div id="print-image-tip" class="popover-icon ml-8"></div>
                <b-form-checkbox class="ml-20" checked="true" name="print-image" switch inline v-model="pictureMode" @change="pictureModeChange"></b-form-checkbox>
                <b-popover target="print-image-tip" triggers="hover" placement="top">
                    <div>{{ $t('selectImgTips') }}</div>
                </b-popover>
            </div>
        </b-row>
        <b-row v-if="schemeType && schemeType.value === 2">
            <div class="d-flex align-items-center pt-20">
                <span class="mr-20">{{ $t('printingMethod') }}</span>
                <v-select
                    style="background-color: #ffffff; width: 360px"
                    v-model="printMethodObj"
                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                    label="label"
                    :options="printMethodOption"
                    :clearable="false"
                />
            </div>
        </b-row>
        <b-row>
            <b-col lg="6" md="12" sm="12">
                <b-form-group :label="$t('offset')" v-if="schemeType && schemeType.value === 3">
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
                                    <b-form-input type="number" v-model="leftOffset" @input="leftOffsetInput" @keydown="(event) => limitOffsetFun(event, 'leftOffset')" :placeholder="$t('offset')" />
                                </b-input-group>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                        </b-col>
                    </b-row>
                </b-form-group>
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
    speedOptions,
    typeOption,
    diningStyleOption,
    cueToneOption,
    copiesOption,
    foregroundPageSizeOptions,
    kitchenPageSizeOptions,
    tagPageSizeOptions,
    printMethodOptionFun
} from '@/dictionary/printer';
import { forReceiptImageOptions, forBottomTextOptions, forPrintedOptions } from '@/dictionary/template/foregroundTicket';
import { kitReceiptImageOptions, kitBottomTextOptions, kitPrintedOptions } from '@/dictionary/template/kitchenTicket';

export default {
    components: {
        draggable
    },
    data() {
        this.typeOption = typeOption;
        this.diningStyleOption = diningStyleOption;
        this.cueToneOption = cueToneOption;
        this.copiesOption = copiesOption;
        this.printMethodOption = printMethodOptionFun();
        this.speedOptions = speedOptions();
        return {
            //方案名称
            schemeName: null,
            //方案类型
            schemeType: null,
            //就餐方式
            diningStyle: null,
            printSize: null,
            cueTone: { label: i18n.t('noTone'), value: 0 },
            copies: { label: i18n.t('1serving'), value: 1 },
            language: [],
            //小票
            receiptIds: [1, 2],
            receiptOptions: [],
            //线上打印订单
            orderOnlinePrinter: true,
            //图片模式
            pictureMode: true,
            //单品打印
            printSizeOptions: [],
            diningStyleDisabled: false,
            printMethodObj: this.printMethodOption[0],
            upperOffset: 3,
            leftOffset: 2,
            //打印速度
            printSpeed: this.speedOptions[0]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('printer', ['languageList', 'submitParams', 'schemeDetail']),
        isEdit() {
            return !!this.schemeDetail?.id;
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
            if (newVal.value === 1) {
                this.printSizeOptions = foregroundPageSizeOptions;
                this.printSize = foregroundPageSizeOptions[0];
            } else if (newVal.value === 2) {
                this.printSizeOptions = kitchenPageSizeOptions;
                this.printSize = kitchenPageSizeOptions[0];
            } else if (newVal.value === 3) {
                this.printSizeOptions = tagPageSizeOptions;
                this.printSize = tagPageSizeOptions[0];
            }
            this.receiptOptions = receiptList.filter((item) => item.schemeType === newVal.value);
            this.receiptIds = this.receiptOptions.map((item) => item.value);
        },
        schemeDetail(newVal) {
            if (!newVal.id) {
                return;
            }
            this.language = [];
            this.schemeName = newVal.name;
            this.schemeType = typeOption.find((item) => item.value == newVal.type);

            this.diningStyle = diningStyleOption.filter((item) => {
                return newVal.dingStyleIds.includes(item.value);
            });
            //获取ticket样式的就餐方式多语言配置
            this.$store.dispatch('printer/languageDetailMapKey', this.diningStyle[0].value);

            this.cueTone = cueToneOption.find((item) => newVal.extendJson.cueTone?.value === item.value);

            this.copies = copiesOption.find((item) => newVal.extendJson.copies.value === item.value);

            this.receiptIds = newVal.extendJson.receiptIds;
            if (newVal?.languageIds) {
                newVal.languageIds.map((id) => {
                    let obj = this.languageList.find((item) => item.id === id);
                    if (obj) {
                        this.language.push(obj);
                    }
                });
            } else {
                this.language = this.languageList.filter((item, index) => index === 0);
            }
            this.orderOnlinePrinter = newVal.extendJson.orderOnlinePrinter;
            this.pictureMode = newVal.extendJson.pictureMode;

            if (newVal.extendJson.hasOwnProperty('printMethod')) {
                this.printMethodObj = this.printMethodOption.find((item) => item.value === newVal.extendJson.printMethod);
            } else {
                if (newVal.extendJson?.onePortion) {
                    this.printMethodObj = this.printMethodOption.find((item) => item.value === 4);
                } else if (newVal.extendJson?.singlePrint) {
                    this.printMethodObj = this.printMethodOption.find((item) => item.value === 3);
                }
            }
            //标签小票有偏移量
            if (newVal.extendJson.hasOwnProperty('upperOffset')) {
                this.upperOffset = newVal.extendJson.upperOffset;
            }
            if (newVal.extendJson.hasOwnProperty('leftOffset')) {
                this.leftOffset = newVal.extendJson.leftOffset;
            }
            //打印速度
            if (newVal.extendJson.hasOwnProperty('printSpeed')) {
                this.printSpeed = newVal.extendJson.printSpeed;
            }

            this.diningStyleDisabled = this.orderOnlinePrinter;
        },
        language(newVal) {
            if (!newVal.length) {
                return;
            }
            //语言变化，小票的样式语言也对应变化
            this.$bus.$emit('updateTicketLanguage', newVal);
        }
    },
    methods: {
        //重置data数据
        resetData(type) {
            Object.assign(this.$data, this.$options.data());
            this.schemeType = this.typeOption[0];
            this.diningStyle = JSON.parse(JSON.stringify(this.diningStyleOption));
            if (type === 'create' && this.languageList?.length) {
                this.language = this.languageList.filter((item, index) => index === 0);
            }
        },
        validate(callback) {
            this.$refs['newPrint'].validate().then((success) => {
                if (!success) {
                    return;
                }
                let extendJson = this.submitParams?.extendJson || {};
                extendJson.cueTone = this.cueTone;
                extendJson.type = this.schemeType?.value;
                extendJson.copies = this.copies;
                extendJson.printSize = this.printSize;
                extendJson.printSpeed = this.printSpeed;
                // extendJson.pictureMode = this.pictureMode;
                // extendJson.receiptOptions = [];

                //后厨小票才有打印方式
                if (extendJson.type === 2) {
                    extendJson.printMethod = this.printMethodObj?.value || 1;
                }
                //订单小票才有线上打印开关
                if (extendJson.type === 1) {
                    extendJson.orderOnlinePrinter = this.orderOnlinePrinter;
                }

                let languageIds = [];
                //标签打印才有偏移量
                if (extendJson.type === 3) {
                    extendJson.upperOffset = this.upperOffset;
                    extendJson.leftOffset = this.leftOffset;
                    //标签小票没有全局语言，设置默认值
                    let obj = this.languageList?.filter((item) => item.code === 'en');
                    if (obj?.id) {
                        languageIds = [obj.id];
                    } else {
                        let firstLang = this.languageList[0];
                        languageIds = firstLang?.id ? [firstLang.id] : [];
                    }
                } else {
                    //标签小票以外的才有多语言
                    languageIds = this.language.map((item) => {
                        return item.id;
                    });
                }

                if (!this.isEdit) {
                    //新建的时候提交默认值
                    if (extendJson.type === 1) {
                        //前台页脚默认配置
                        extendJson.receiptImageObj = forReceiptImageOptions;
                        extendJson.bottomTextObj = forBottomTextOptions;
                        extendJson.printed = forPrintedOptions;
                    } else if (extendJson.type === 2) {
                        //后厨页脚默认配置
                        extendJson.receiptImageObj = kitReceiptImageOptions;
                        extendJson.bottomTextObj = kitBottomTextOptions;
                        extendJson.printed = kitPrintedOptions;
                    }
                }

                let dingStyleIds = this.diningStyle?.map((item) => {
                    return item.value;
                });

                let params = {
                    id: this.schemeDetail.id,
                    //就餐方式ids
                    dingStyleIds,
                    extendJson,
                    languageIds,
                    merchantId: this.merchantDetail.merchantId,
                    name: this.schemeName,
                    type: this.schemeType?.value,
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
        orderOnlinePrinterChange(val) {
            //线上订单打印：开启后就餐方式选项为全选且样式变为禁用的状态。线上订单，前台小票将会通知该打印机打印出来
            let extendJson = this.submitParams?.extendJson || {};
            extendJson.orderOnlinePrinter = val;
            this.$store.commit('printer/SUBMIT_PARAMS', {
                extendJson
            });
            if (val) {
                this.diningStyle = [...diningStyleOption];
                this.diningStyleDisabled = true;
            } else {
                this.diningStyleDisabled = false;
            }
        },
        selectableFun() {
            return !this.diningStyleDisabled;
        },
        diningStyleSelectFun(val) {
            if (this.diningStyleDisabled) {
                this.diningStyle = [...diningStyleOption];
            }
            if (val[0]?.value) {
                //获取ticket样式的就餐方式多语言配置
                this.$store.dispatch('printer/languageDetailMapKey', val[0].value);
            }
        },
        pictureModeChange(val) {
            let extendJson = this.submitParams?.extendJson || {};
            extendJson.pictureMode = val;
            this.$store.commit('printer/SUBMIT_PARAMS', {
                extendJson
            });
        },
        schemeTypeChangeFun() {
            this.diningStyleDisabled = false;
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
        }
    }
};
</script>

<style lang="scss" scoped>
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
::v-deep .vs__selected-options {
    flex-wrap: wrap !important;
}
</style>
