<template>
    <validation-observer
        ref="newPrint"
        tag="form">
        <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('scenarioName')">
                    <validation-provider
                        #default="{ errors }"
                        :name="$t('scenarioName')"
                        rules="inputRequired"
                    >
                        <b-form-input maxlength="100" v-model="schemeName" :placeholder="$t('placeholder.deviceNameRequired')"/>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('planType')">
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
                    <validation-provider
                        #default="{ errors }"
                        :name="$t('eatWay')"
                        rules="selectRequired"
                    >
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
                    <v-select
                        v-model="printSize"
                        label="label"
                        :options="printSizeOptions"
                        :placeholder="$t('printSize')"
                        :clearable="false"
                        disabled
                    />
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('printerTone')">
                    <v-select
                        v-model="cueTone"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        label="label"
                        :options="cueToneOption"
                        :placeholder="$t('printerTone')"
                        :clearable="false"
                    />
                </b-form-group>
            </b-col>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('printNumberCopies')">
                    <v-select
                        v-model="copies"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        label="label"
                        :options="copiesOption"
                        :placeholder="$t('printNumberCopies')"
                        :clearable="false"
                    />
                </b-form-group>
            </b-col>
        </b-row>
        <validation-provider
            #default="{ errors }"
            :name="$t('language')"
            rules="selectRequired"
        >
            <b-row>
                <b-col lg="6" md="6" sm="12">
                    <div class="d-flex">
                        <label class="font-small-4">{{ $t('langIncludes') }}</label>
                        <div id="language-select-tip" class="popover-icon ml-8"></div>
                    </div>
                    <v-select
                        v-model="language"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        label="name"
                        :options="languageList"
                        :placeholder="$t('selectLangPlease')"
                        multiple
                    />
                    <b-popover
                        target="language-select-tip"
                        triggers="hover"
                        placement="top"
                    >
                        <div>{{$t('supportsToggleLang')}}</div>
                    </b-popover>
                </b-col>
            </b-row>
            <b-row class="mt-20" v-show="language.length">
                <b-col cols="12" class="d-flex align-items-center">
                    <div class="mr-20">{{$t('hasSelected')}}</div>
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
                        <div
                            class="language-item mr-20 cursor-pointer"
                            v-for="(item, index) in language"
                            :key="index">
                            <div class="text-primary font-small-2">
                                <span>{{item.name}}</span>
                                <span v-if="index === 0">（{{$t('default')}}）</span>
                            </div>
                            <feather-icon icon="XIcon" class="text-primary ml-12" size="16" @click="deleteLanguageFun(index)"/>
                        </div>
                    </draggable>
                </b-col>
            </b-row>
            <small class="text-danger">{{ errors[0] }}</small>
        </validation-provider>

        <b-row>
            <div class="d-flex align-items-center mr-28 mt-32" v-if="schemeType && schemeType.value === 1">
                <div>{{$t('printOrderOnline')}}</div>
                <div id="online-print-order-tip" class="popover-icon ml-8"></div>
                <b-form-checkbox
                        class="ml-20"
                        checked="true"
                        name="online-order"
                        switch
                        inline
                        v-model="orderOnlinePrinter"
                        @change="orderOnlinePrinterChange"
                >
                </b-form-checkbox>
                <b-popover
                        target="online-print-order-tip"
                        triggers="hover"
                        placement="top"
                >
                    <div>{{ $t('openOnlinePrinteTips') }}</div>
                </b-popover>
            </div>
            <div class="d-flex align-items-center mr-28 mt-32">
                <div>{{$t('pictureMode')}}</div>
                <div id="print-image-tip" class="popover-icon ml-8"></div>
                <b-form-checkbox
                        class="ml-20"
                        checked="true"
                        name="print-image"
                        switch
                        inline
                        v-model="pictureMode"
                        @change="pictureModeChange"
                >
                </b-form-checkbox>
                <b-popover
                        target="print-image-tip"
                        triggers="hover"
                        placement="top"
                >
                    <div>{{ $t('selectImgTips') }}</div>
                </b-popover>
            </div>
            <div class="d-flex align-items-center mr-28 mt-32" v-if="schemeType && schemeType.value === 2">
                <div>{{$t('singlePrinter')}}</div>
                <div id="single-print-tip" class="popover-icon ml-8"></div>
                <b-form-checkbox
                        class="ml-20"
                        v-model="singlePrint"
                        switch
                        inline
                >
                </b-form-checkbox>
                <b-popover
                        target="single-print-tip"
                        triggers="hover"
                        placement="top"
                >
                    <div>{{ $t('singlePrintTips') }}</div>
                </b-popover>
            </div>
            <div class="d-flex align-items-center mr-28 mt-32" v-if="singlePrint && schemeType.value === 2">
                <div>{{$t('onePortion')}}</div>
                <b-form-checkbox
                    class="ml-20"
                    v-model="onePortion"
                    switch
                    inline
                >
                </b-form-checkbox>
            </div>
        </b-row>
        <!--<b-row class="mt-40">
            <b-col>
                <div class="font-weight-bolder">{{$t('involvedReceipts')}}</div>
                <validation-provider
                    #default="{ errors }"
                    :name="$t('smallTicket')"
                    rules="selectRequired"
                >
                    <template  v-if="schemeType && schemeType.value === 1">
                        <div class="d-flex align-items-center mt-20">
                        <div class="r_wrapper mr-40" v-for="item in receiptOptions" :key="item.value">
                            <b-form-checkbox-group  v-model="receiptIds">
                                <b-form-checkbox :value="item.value">
                                    <span>{{item.label}}</span>
                                </b-form-checkbox>
                            </b-form-checkbox-group>
                            <div class="d-flex align-items-center mt-20">
                                <span class="mr-20 ws-noWrp">{{$t('signatureUnderlined')}}</span>
                                <b-form-checkbox
                                        v-model="item.switched"
                                        name="print-image"
                                        switch
                                        inline
                                ></b-form-checkbox>
                            </div>
                        </div>
                    </div>
                    </template>
                    <template v-if="schemeType && schemeType.value === 2">
                        <b-form-checkbox
                                class="mt-20"
                                v-for="item in receiptOptions"
                                :key="item.value"
                                v-model="receiptIds"
                                :value="item.value"
                        >{{item.label}}
                        </b-form-checkbox>
                    </template>
                    <template  v-if="schemeType && schemeType.value === 3">
                        <b-form-checkbox
                                class="mt-20"
                                v-for="item in receiptOptions"
                                v-model="receiptIds"
                                :value="item.value"
                        >{{item.label}}
                        </b-form-checkbox>
                    </template>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </b-col>
        </b-row>-->
    </validation-observer>
</template>

<script>
    import draggable from 'vuedraggable'
    import {mapState} from 'vuex'
    import {receiptList} from '@/dictionary/printer'
    import i18n from '@/libs/i18n'
    import {
        typeOption,
        diningStyleOption,
        cueToneOption,
        copiesOption,
        foregroundPageSizeOptions,
        kitchenPageSizeOptions,
        tagPageSizeOptions
    } from '@/dictionary/printer'
    import {
        forReceiptImageOptions,
        forBottomTextOptions,
        forPrintedOptions
    } from '@/dictionary/template/foregroundTicket'
    import {
        kitReceiptImageOptions,
        kitBottomTextOptions,
        kitPrintedOptions
    } from '@/dictionary/template/kitchenTicket'

    export default {
        components: {
            draggable
        },
        data() {
            this.typeOption = typeOption
            this.diningStyleOption = diningStyleOption
            this.cueToneOption = cueToneOption
            this.copiesOption = copiesOption
            return {
                //方案名称
                schemeName: null,
                //方案类型
                schemeType: null,
                //就餐方式
                diningStyle: null,
                printSize: null,
                cueTone:  {label: i18n.t('noTone'), value: 0},
                copies:  {label: i18n.t('1serving'), value: 1},
                language: [],
                //小票
                receiptIds: [1,2],
                receiptOptions: [],
                //线上打印订单
                orderOnlinePrinter: false,
                //图片模式
                pictureMode: true,
                //单品打印
                singlePrint: false,
                printSizeOptions: [],
                diningStyleDisabled: false,
                onePortion: false
            }
        },
        computed:  {
            ...mapState('user', ['merchantDetail']),
            ...mapState('printer', ['languageList', 'submitParams', 'schemeDetail']),
            isEdit() {
                return !(!this.schemeDetail?.id)
            }
        },
        watch: {
            schemeType(newVal) {
                if(!newVal) {
                    return
                }
                if(newVal.value === 1) {
                    this.printSizeOptions = foregroundPageSizeOptions
                    this.printSize = foregroundPageSizeOptions[0]
                }else if(newVal.value === 2) {
                    this.printSizeOptions = kitchenPageSizeOptions
                    this.printSize = kitchenPageSizeOptions[0]
                }else if(newVal.value === 3) {
                    this.printSizeOptions = tagPageSizeOptions
                    this.printSize = tagPageSizeOptions[0]
                }
                this.receiptOptions = receiptList.filter(item => item.schemeType === newVal.value)
                this.receiptIds = this.receiptOptions.map(item => item.value)
            },
            schemeDetail(newVal) {
                if(!newVal.id) {
                    return
                }
                this.language = []
                this.schemeName = newVal.name
                this.schemeType = typeOption.find(item => item.value == newVal.type)

                this.diningStyle = diningStyleOption.filter(item => {
                    return newVal.dingStyleIds.includes(item.value)
                })
                //获取ticket样式的就餐方式多语言配置
                this.$store.dispatch('printer/languageDetailMapKey',  this.diningStyle[0].value)
                this.cueTone = newVal.extendJson.cueTone
                this.copies = newVal.extendJson.copies
                this.receiptIds = newVal.extendJson.receiptIds
                if(newVal?.languageIds) {
                    newVal.languageIds.map(id => {
                        let obj = this.languageList.find(item => item.id === id)
                        if(obj) {
                            this.language.push(obj)
                        }
                    })
                }else {
                    this.language = this.languageList.filter((item, index) => index === 0)
                }
                this.orderOnlinePrinter = newVal.extendJson.orderOnlinePrinter
                this.pictureMode = newVal.extendJson.pictureMode
                this.singlePrint = newVal.extendJson.singlePrint
                if(newVal.extendJson.hasOwnProperty('onePortion')) {
                    this.onePortion = newVal.extendJson.onePortion
                }
                this.diningStyleDisabled =  this.orderOnlinePrinter
            },
            language(newVal) {
                if(!newVal.length) {
                    return
                }
                //语言变化，小票的样式语言也对应变化
                this.$bus.$emit('updateTicketLanguage', newVal)
            }
        },
        methods: {
            //重置data数据
            resetData(type) {
                Object.assign(this.$data, this.$options.data())
                this.schemeType = this.typeOption[0]
                this.diningStyle = JSON.parse(JSON.stringify(this.diningStyleOption))
                if(type === 'create' && this.languageList?.length) {
                    this.language = this.languageList.filter((item, index) => index === 0)
                }
            },
            validate(callback) {
                this.$refs['newPrint'].validate().then(success => {
                    if(!success) {
                        return
                    }
                    let extendJson = this.submitParams?.extendJson || {}
                    extendJson.cueTone = this.cueTone
                    extendJson.copies = this.copies
                    extendJson.printSize = this.printSize
                    extendJson.receiptOptions = this.receiptOptions
                    // extendJson.receiptIds = this.receiptIds
                    extendJson.type = this.schemeType?.value
                    extendJson.orderOnlinePrinter = this.orderOnlinePrinter
                    extendJson.pictureMode = this.pictureMode
                    extendJson.singlePrint = this.singlePrint
                    extendJson.onePortion = this.onePortion

                    if(!this.isEdit) {
                        //新建的时候提交默认值
                        if(extendJson.type === 1) {
                            //前台页脚默认配置
                            extendJson.receiptImageObj = forReceiptImageOptions
                            extendJson.bottomTextObj = forBottomTextOptions
                            extendJson.printed = forPrintedOptions
                        }else if(extendJson.type === 2) {
                            //后厨页脚默认配置
                            extendJson.receiptImageObj = kitReceiptImageOptions
                            extendJson.bottomTextObj = kitBottomTextOptions
                            extendJson.printed = kitPrintedOptions
                        }
                    }

                    let dingStyleIds = this.diningStyle?.map(item => {
                        return item.value
                    })
                    let languageIds = this.language.map(item => {
                        return item.id
                    })
                    let params = {
                        id: this.schemeDetail.id,
                        //就餐方式ids
                        dingStyleIds,
                        //扩展json
                        extendJson,
                        languageIds,
                        merchantId: this.merchantDetail.merchantId,
                        name: this.schemeName,
                        type: this.schemeType?.value,
                        //网口，usb，蓝牙
                        printerType: null,
                        printerIp: this.schemeDetail.printerIp
                    }
                    //保存数据
                    this.$store.commit('printer/SUBMIT_PARAMS', params)
                    callback && callback(params)
                })
            },
            deleteLanguageFun(index) {
                this.language.splice(index, 1)
            },
            orderOnlinePrinterChange(val) {
                //线上订单打印：开启后就餐方式选项为全选且样式变为禁用的状态。线上订单，前台小票将会通知该打印机打印出来
                let extendJson = this.submitParams?.extendJson || {}
                extendJson.orderOnlinePrinter = val
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    extendJson
                })
                if(val) {
                    this.diningStyle = [...diningStyleOption]
                    this.diningStyleDisabled = true
                }else {
                    this.diningStyleDisabled = false
                }
            },
            selectableFun() {
                return !this.diningStyleDisabled
            },
            diningStyleSelectFun(val) {
                if(this.diningStyleDisabled) {
                    this.diningStyle = [...diningStyleOption]
                }
                if(val[0].value) {
                    //获取ticket样式的就餐方式多语言配置
                    this.$store.dispatch('printer/languageDetailMapKey', val[0].value)
                }
            },
            pictureModeChange(val) {
                let extendJson = this.submitParams?.extendJson || {}
                extendJson.pictureMode = val
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    extendJson
                })
            },
            schemeTypeChangeFun(val) {
                if(val.value === 1) {
                    // this.receiptIds = [1, 2]
                    this.orderOnlinePrinter = false
                    this.diningStyleDisabled = false
                }else if(val.value === 2) {
                    // this.receiptIds = 3
                    this.diningStyleDisabled = false
                }else if(val.value === 3) {
                    // this.receiptIds = 4
                    this.diningStyleDisabled = false
                }
            }
        }
    }

</script>

<style lang="scss" scoped>
    .language-item{
        display: flex;
        padding: 6px 8px;
        align-items: center;
        border: 1px solid #695AFF;
        border-radius: 4px;
    }
    .r_wrapper{
        width: 214px;
        height: 96px;
        background-color: #fafafa;
        border-radius: 8px;
        padding: 12px 12px 12px 22px;
        box-sizing: border-box;
    }
</style>
