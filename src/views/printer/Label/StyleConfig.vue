<template>
    <b-row class="m-0">
        <b-col lg="12" md="10" sm="12" class="p-0">
            <b-row class="mb-20 px-16">
                <b-col lg="6" md="12" sm="12" class="p-0">
                    <v-select v-model="language" label="name" :options="ticketLanguage" @input="langSelectFun" :placeholder="$t('selectLangPlease')" :clearable="false" />
                    <div class="ticket--slider mt-20">
                        <div class="mb-12 font-weight-bolder">{{ $t('fontSizeAdjustment') }}</div>
                        <vue-slider v-model="sliderValue" :min="1" @change="sliderChangeFun" :max="100" direction="ltr" />
                    </div>
                    <div class="ticket-instructions mt-12">{{ $t('textAdjustmentTips') }}</div>
                    <div class="mt-12">
                        <span class="mr-12">{{ $t('lineSpacing') }}</span>
                        <b-form-spinbutton id="sb-inline" v-model="lineSpacing" inline min="0" max="6" @input="lineSpacingChangeFun" />
                    </div>
                </b-col>
            </b-row>
            <!--配置项目-->
            <validation-observer ref="tagPrinterFrom" tag="form">
                <vue-perfect-scrollbar ref="styleScrollbar" :settings="settings" style="height: calc(100vh - 480px)">
                    <div class="d-flex align-items-center mb-20">
                        <span class="mr-20">{{ $t('topBlank') }}</span>
                        <v-select style="background-color: #ffffff" class="w-160" v-model="topBlank" label="label" :options="blankOptions" :clearable="false" @input="topBlankFun" />
                    </div>
                    <div class="check-card d-flex align-items-center" ref="quantityCard">
                        <b-form-checkbox class="w-184" value="merchantName" v-model="merchantName">{{ $t('storeName') }}</b-form-checkbox>
                        <b-form-checkbox class="w-184" value="mealQuantity" v-model="mealQuantity">{{ $t('quantityDishes') }}</b-form-checkbox>
                        <b-form-checkbox v-if="bubbleTeaMachineSetting && bubbleTeaMachineSetting.isOpen === 1" value="qrCode" v-model="qrCode">{{ $t('milkTeaCode') }}</b-form-checkbox>
                    </div>
                    <div class="check-card d-flex align-items-center">
                        <!--顾客姓名/电话-->
                        <div>
                            <b-form-checkbox class="w-184" value="userInfo" v-model="userInfo.checked">{{ $t('customerNameAndPhone') }}</b-form-checkbox>
                        </div>
                        <div>
                            <v-select class="w-280 mr-20" style="background-color: #ffffff" v-model="userInfo.rule" label="label" :options="userInfoRuleOptions" :clearable="false" />
                        </div>
                        <div class="w-100 d-flex align-items-center">
                            <!--示例文字-->
                            <div class="ws-noWrp mr-10">{{ $t('exampleText') }}:</div>
                            <b-form-input class="w-310" maxlength="100" v-model="userInfo.sampleText" :placeholder="$t('exampleText')" />
                        </div>
                    </div>
                    <div class="check-card" ref="orderSortRef">
                        <div class="d-flex align-items-start">
                            <!--单号-->
                            <b-form-checkbox class="w-184" value="orderSort" v-model="orderSort">{{ $t('number') }}</b-form-checkbox>
                            <!--下单时间-->
                            <b-form-checkbox value="createTime" v-model="createTime">{{ $t('timeofOrder') }}</b-form-checkbox>
                        </div>
                        <div class="d-flex align-items-start mt-24">
                            <div class="d-flex align-items-center">
                                <div>
                                    <b-form-checkbox class="w-184" value="orderType" v-model="orderType.checked">{{ $t('orderType') }}</b-form-checkbox>
                                </div>
                                <validation-provider ref="orderTypeRef" #default="{ errors }" :name="$t('language')" rules="selectRequired">
                                    <v-select
                                        class="w-280 mr-20"
                                        style="background-color: #ffffff"
                                        v-model="orderType.languageIds"
                                        label="name"
                                        :options="JSON.parse(JSON.stringify(languageList))"
                                        :clearable="false"
                                        multiple
                                    />
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </div>
                            <div>
                                <div v-for="(item, index) in orderType.languageIds" :class="index > 0 ? 'mt-20' : ''" :key="item.id" class="w-100 d-flex align-items-center">
                                    <div class="ws-noWrp mr-10">{{ item.name }}:</div>
                                    <b-form-input class="w-310" maxlength="100" v-model="item.sampleText" :placeholder="$t('exampleText')" />
                                </div>
                            </div>
                        </div>
                        <div class="d-flex align-items-center mt-24">
                            <div>
                                <b-form-checkbox class="w-184" value="orderChannel" v-model="orderChannel.checked">{{ $t('orderChannel') }}</b-form-checkbox>
                            </div>
                            <div class="w-100 d-flex align-items-center">
                                <div class="ws-noWrp mr-10">{{ $t('exampleText') }}:</div>
                                <b-form-input class="w-310" maxlength="100" v-model="orderChannel.sampleText" :placeholder="$t('exampleText')" />
                            </div>
                        </div>
                        <div class="d-flex align-items-center mt-24">
                            <div>
                                <b-form-checkbox class="w-184" value="tableNo" v-model="tableNo.checked">{{ $t('tableNameOrderLocator') }}</b-form-checkbox>
                            </div>
                            <div class="w-100 d-flex align-items-center">
                                <div class="ws-noWrp mr-10">{{ $t('exampleText') }}:</div>
                                <b-form-input class="w-310" maxlength="100" v-model="tableNo.sampleText" :placeholder="$t('exampleText')" />
                            </div>
                        </div>
                    </div>
                    <div class="check-card d-flex align-items-start">
                        <div class="d-flex align-items-center">
                            <div>
                                <!--餐品名称-->
                                <b-form-checkbox class="w-184" value="mealName" v-model="mealName.checked">{{ $t('mealName') }}</b-form-checkbox>
                            </div>
                            <validation-provider ref="mealNameRef" #default="{ errors }" :name="$t('language')" rules="selectRequired">
                                <v-select
                                    class="w-280 mr-20"
                                    style="background-color: #ffffff"
                                    v-model="mealName.languageIds"
                                    label="name"
                                    :options="JSON.parse(JSON.stringify(languageList))"
                                    :clearable="false"
                                    multiple
                                />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                        </div>
                        <div>
                            <div v-for="(item, index) in mealName.languageIds" :class="index > 0 ? 'mt-20' : ''" :key="item.id" class="w-100 d-flex align-items-center">
                                <div class="ws-noWrp mr-10">{{ item.name }}:</div>
                                <b-form-input class="w-310" maxlength="100" v-model="item.sampleText" :placeholder="$t('exampleText')" />
                            </div>
                        </div>
                    </div>
                    <div class="check-card d-flex align-items-start" ref="modifierRef">
                        <div class="d-flex">
                            <b-form-checkbox class="w-184 mt-12" value="modifier" v-model="modifier.checked">{{ $t('flavorAdditions') }}</b-form-checkbox>
                            <div>
                                <validation-provider ref="modifierFromRef" #default="{ errors }" :name="$t('language')" rules="selectRequired">
                                    <v-select
                                        class="w-280 mr-20"
                                        style="background-color: #ffffff"
                                        v-model="modifier.languageIds"
                                        label="name"
                                        :options="JSON.parse(JSON.stringify(languageList))"
                                        :clearable="false"
                                        multiple
                                    />
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                                <div class="mt-12">
                                    <b-form-checkbox value="isLineShow" v-model="modifier.isLineShow">{{ $t('oneOptionPerLine') }}</b-form-checkbox>
                                </div>
                            </div>
                        </div>
                        <div>
                            <div v-for="(item, index) in modifier.languageIds" :class="index > 0 ? 'mt-20' : ''" :key="item.id" class="w-100 d-flex align-items-center">
                                <div class="ws-noWrp mr-10">{{ item.name }}:</div>
                                <b-form-input class="w-310" maxlength="100" v-model="item.sampleText" :placeholder="$t('exampleText')" />
                            </div>
                        </div>
                    </div>
                    <div class="check-card d-flex align-items-center">
                        <div>
                            <b-form-checkbox class="w-184" value="orderNote" v-model="orderNote.checked">{{ $t('orderNotes') }}</b-form-checkbox>
                        </div>
                        <div class="w-100 d-flex align-items-center">
                            <div class="ws-noWrp mr-10">{{ $t('exampleText') }}:</div>
                            <b-form-input class="w-310" maxlength="100" v-model="orderNote.sampleText" :placeholder="$t('exampleText')" />
                        </div>
                    </div>
                </vue-perfect-scrollbar>
            </validation-observer>
        </b-col>
    </b-row>
</template>

<script>
import { mapState } from 'vuex';
import { BFormSpinbutton } from 'bootstrap-vue';
import { labelTicket } from '@/dictionary/template/labelTicket';
import { blankOptions } from '@/dictionary/printer';

export default {
    components: {
        BFormSpinbutton
    },
    data() {
        this.settings = {
            maxScrollbarLength: 150
        };
        this.blankOptions = blankOptions;
        this.userInfoRuleOptions = [
            { label: this.$t('nameLastPhone'), value: 1 },
            { label: this.$t('nameFullPhone'), value: 2 }
        ];
        this.labelTicketConfig = labelTicket();
        return {
            language: null,
            sliderValue: 50,
            oldSliderVal: 50,
            lineSpacing: 1,
            //店名
            merchantName: ['merchantName'],
            //餐品数量
            mealQuantity: ['mealQuantity'],
            //奶茶机二维码
            qrCode: [],
            //顾客姓名/电话
            userInfo: {
                checked: ['userInfo'],
                rule: this.userInfoRuleOptions[0],
                sampleText: null
            },
            orderSort: ['orderSort'],
            createTime: ['createTime'],
            orderType: {
                checked: ['orderType'],
                languageIds: []
            },
            //订单渠道
            orderChannel: {
                checked: ['orderChannel'],
                sampleText: null
            },
            tableNo: {
                checked: ['tableNo'],
                sampleText: null
            },
            //餐品名称
            mealName: {
                checked: ['mealName'],
                languageIds: []
            },
            modifier: {
                checked: ['modifier'],
                languageIds: [],
                //每个选项一行
                isLineShow: []
            },
            orderNote: {
                checked: ['orderNote'],
                sampleText: null
            },
            curPart: null,
            topBlank: this.blankOptions[0]
        };
    },
    computed: {
        ...mapState('printer', ['schemeDetail', 'submitParams', 'languageList', 'bubbleTeaMachineSetting']),

        //语言去重
        ticketLanguage() {
            let list = [{ id: 0, code: 'all', name: this.$t('allLang') }];
            this.orderType.languageIds?.map((item) => {
                if (list?.some((lang) => lang.id === item.id)) {
                    return;
                }
                list.push(item);
            });
            this.mealName.languageIds?.map((item) => {
                if (list?.some((lang) => lang.id === item.id)) {
                    return;
                }
                list.push(item);
            });
            this.modifier.languageIds?.map((item) => {
                if (list?.some((lang) => lang.id === item.id)) {
                    return;
                }
                list.push(item);
            });
            return list;
        }
    },
    watch: {
        schemeDetail: {
            handler(newVal, oldVal) {
                if (JSON.stringify(newVal) === JSON.stringify(oldVal)) {
                    return;
                }
                const ticketConfig = newVal.ticketConfig;
                if (!ticketConfig) {
                    return;
                }
                this.language = this.ticketLanguage[0];

                //数据回填
                for (let key in ticketConfig) {
                    if (key === 'other') {
                        //全局的字号大小的滑块,回other的字体大小调整
                        this.sliderValue = ticketConfig[key][`slider_${this.language.id}`];
                        this.oldSliderVal = ticketConfig[key][`slider_${this.language.id}`];
                        continue;
                    }
                    if (ticketConfig[key].sampleText) {
                        //有示例文案
                        this[key].sampleText = ticketConfig[key].sampleText;
                    }
                    if (ticketConfig[key].languageIds) {
                        this[key].languageIds = ticketConfig[key].languageIds;
                    }
                    if (!ticketConfig[key]?.showPart) {
                        if (['merchantName', 'mealQuantity', 'orderSort', 'createTime'].includes(key)) {
                            this[key] = [];
                        } else {
                            if (this[key]) {
                                this[key].checked = [];
                            }
                        }
                    }
                    //用户信息的显示规则
                    let rule = ticketConfig.userInfo.rule;
                    if (rule) {
                        this.userInfo.rule = this.userInfoRuleOptions?.find((item) => item.value === rule.value);
                    }
                    if (key === 'modifier' && ticketConfig[key]?.isLineShow) {
                        this.modifier.isLineShow = ['isLineShow'];
                    }
                    if (key === 'qrCode') {
                        this.qrCode = ticketConfig[key]?.showPart ? ['qrCode'] : [];
                    }
                }
            },
            deep: true,
            immediate: true
        },
        merchantName(newVal) {
            this.$bus.$emit('labelTicketConfigUpdate', {
                type: 'merchantName',
                showPart: newVal.length === 1
            });
        },
        mealQuantity(newVal) {
            this.$bus.$emit('labelTicketConfigUpdate', {
                type: 'mealQuantity',
                showPart: newVal.length === 1
            });
        },
        qrCode(newVal) {
            this.$bus.$emit('labelTicketConfigUpdate', {
                type: 'qrCode',
                showPart: newVal.length === 1
            });
        },
        userInfo: {
            handler(newVal) {
                this.$bus.$emit('labelTicketConfigUpdate', {
                    type: 'userInfo',
                    showPart: newVal.checked.length === 1,
                    rule: newVal.rule,
                    sampleText: newVal.sampleText
                });
            },
            deep: true
        },
        orderSort(newVal) {
            this.$bus.$emit('labelTicketConfigUpdate', {
                type: 'orderSort',
                showPart: newVal.length === 1
            });
        },
        createTime(newVal) {
            this.$bus.$emit('labelTicketConfigUpdate', {
                type: 'createTime',
                showPart: newVal.length === 1
            });
        },
        orderType: {
            handler(newVal) {
                this.$bus.$emit('labelTicketConfigUpdate', {
                    type: 'orderType',
                    showPart: newVal.checked.length === 1,
                    languageIds: newVal.languageIds
                });
            },
            deep: true,
            immediate: true
        },
        orderChannel: {
            handler(newVal) {
                this.$bus.$emit('labelTicketConfigUpdate', {
                    type: 'orderChannel',
                    showPart: newVal.checked.length === 1,
                    sampleText: newVal.sampleText
                });
            },
            deep: true
        },
        tableNo: {
            handler(newVal) {
                this.$bus.$emit('labelTicketConfigUpdate', {
                    type: 'tableNo',
                    showPart: newVal.checked.length === 1,
                    sampleText: newVal.sampleText
                });
            },
            deep: true
        },
        mealName: {
            handler(newVal) {
                this.$bus.$emit('labelTicketConfigUpdate', {
                    type: 'mealName',
                    showPart: newVal.checked.length === 1,
                    languageIds: newVal.languageIds
                });
            },
            deep: true
        },
        modifier: {
            handler(newVal) {
                this.$bus.$emit('labelTicketConfigUpdate', {
                    type: 'modifier',
                    showPart: newVal.checked.length === 1,
                    languageIds: newVal.languageIds,
                    isLineShow: newVal.isLineShow.length === 1
                });
                clearTimeout(this.modifierInputBlurTimeOut);
                this.modifierInputBlurTimeOut = setTimeout(() => {
                    this.$bus.$emit('modifierInputBlur');
                }, 1200);
            },
            immediate: true,
            deep: true
        },
        orderNote: {
            handler(newVal) {
                this.$bus.$emit('labelTicketConfigUpdate', {
                    type: 'orderNote',
                    showPart: newVal.checked.length === 1,
                    sampleText: newVal.sampleText
                });
            },
            deep: true
        }
    },
    created() {
        //对应的参数进行赋值，在Ticket中进行使用
        this.$bus.$on('setCurPart', (config) => {
            if (config.type === 'other') {
                this.curPart = null;
                this.sliderValue = config[`slider_${this.language.id}`];
                this.oldSliderVal = config[`slider_${this.language.id}`];
            } else {
                this.curPart = config;
                this.lineSpacing = config.lineSpacing;
                this.sliderValue = config[`slider_${this.language.id}`];
                this.oldSliderVal = config[`slider_${this.language.id}`];
                //定位到对应的模块
                if (['merchantName', 'mealQuantity', 'userInfo'].includes(config.type)) {
                    this.$refs['styleScrollbar'].$el.scrollTo({
                        top: this.$refs.quantityCard.offsetTop
                    });
                } else if (['orderSort', 'createTime', 'orderType', 'orderChannel'].includes(config.type)) {
                    this.$refs['styleScrollbar'].$el.scrollTo({
                        top: this.$refs.orderSortRef.offsetTop
                    });
                } else {
                    this.$refs['styleScrollbar'].$el.scrollTo({
                        top: this.$refs.modifierRef.offsetTop
                    });
                }
            }
        });
    },
    mounted() {
        this.$bus.$on('labelStyleConfigValidate', this.validateFun);
        this.$bus.$on('setStyleConfigLanguageSlider', this.setStyleConfigLanguageSlider);
    },
    beforeDestroy() {
        //清空方案详情
        this.$store.commit('printer/SCHEME_DETAIL', {});
        this.$bus.$off('setCurPart');
        this.$bus.$off('labelStyleConfigValidate', this.validateFun);
        this.$bus.$off('setStyleConfigLanguageSlider', this.setStyleConfigLanguageSlider);
    },
    methods: {
        langSelectFun(val) {
            this.$bus.$emit('labelLanguageSelect', val);
        },
        setStyleConfigLanguageSlider(val) {
            this.sliderValue = val;
            this.oldSliderVal = val;
        },
        topBlankFun(val) {
            if (!val) {
                return;
            }
            this.$bus.$emit('labelTicketConfigUpdate', {
                type: 'other',
                topBlank: val.value
            });
        },
        lineSpacingChangeFun(val) {
            if (!this.curPart) {
                return;
            }
            this.$bus.$emit('labelTicketConfigUpdate', {
                type: this.curPart.type,
                lineSpacing: val
            });
        },
        sliderChangeFun(val) {
            this.$bus.$emit('tagSliderChange', {
                sliderValue: val,
                oldSliderVal: this.oldSliderVal,
                language: this.language
            });
        },
        validateFun(callback) {
            this.$refs['tagPrinterFrom'].validate().then(async (success) => {
                const orderType = await this.$refs.orderTypeRef.validate();
                const mealName = await this.$refs.mealNameRef.validate();
                const modifier = await this.$refs.modifierFromRef.validate();
                //多选校验
                if (orderType.valid && mealName.valid && modifier.valid && success) {
                    callback(success);
                } else {
                    callback(false);
                }
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.check-card {
    width: 100%;
    padding: 20px;
    background-color: #fafafa;
    margin-bottom: 14px;
}
::v-deep .ps__rail-x {
    display: none !important;
}
</style>
