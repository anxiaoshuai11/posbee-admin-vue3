<template>
    <validation-observer
        ref="newPrint"
        tag="form">
        <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group label="方案名称">
                    <validation-provider
                        #default="{ errors }"
                        name="方案名称"
                        rules="inputRequired"
                    >
                        <b-form-input maxlength="100" v-model="schemeName" placeholder="必填，设备名称"/>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
            <b-col lg="6" md="6" sm="12">
                <b-form-group label="方案类型">
                    <v-select
                        v-model="schemeType"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        label="label"
                        :options="typeOption"
                        placeholder="方案类型"
                        :clearable="false"
                        :disabled="isEdit"
                        @input="schemeTypeChangeFun"
                    />
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group label="就餐方式">
                    <validation-provider
                        #default="{ errors }"
                        name="就餐方式"
                        rules="selectRequired"
                    >
                        <v-select
                            v-model="diningStyle"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="label"
                            :options="diningStyleOption"
                            placeholder="就餐方式"
                            multiple
                            :selectable="selectableFun"
                            @input="diningStyleSelectFun"
                        />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
            <b-col lg="6" md="6" sm="12">
                <b-form-group label="打印尺寸">
                    <v-select
                        v-model="printSize"
                        label="label"
                        :options="printSizeOptions"
                        placeholder="打印尺寸"
                        :clearable="false"
                        disabled
                        @input=""
                    />
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group label="打印机提示音">
                    <v-select
                        v-model="cueTone"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        label="label"
                        :options="cueToneOption"
                        placeholder="打印机提示音"
                        :clearable="false"
                    />
                </b-form-group>
            </b-col>
            <b-col lg="6" md="6" sm="12">
                <b-form-group label="打印份数">
                    <v-select
                        v-model="copies"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        label="label"
                        :options="copiesOption"
                        placeholder="打印份数"
                        :clearable="false"
                    />
                </b-form-group>
            </b-col>
        </b-row>
        <validation-provider
            #default="{ errors }"
            name="语言"
            rules="selectRequired"
        >
            <b-row>
                <b-col lg="6" md="6" sm="12">
                    <div class="d-flex">
                        <label class="font-small-4">语言（餐品、就餐方式）</label>
                        <div id="language-select-tip" class="popover-icon ml-8"></div>
                    </div>
                    <v-select
                        v-model="language"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        label="name"
                        :options="languageList"
                        placeholder="请选择语言"
                        multiple
                    />
                    <b-popover
                        target="language-select-tip"
                        triggers="hover"
                        placement="top"
                    >
                        <div>已选择的语言，长按后支持切换语言的位置</div>
                    </b-popover>
                </b-col>
            </b-row>
            <b-row class="mt-20" v-show="language.length">
                <b-col cols="12" class="d-flex align-items-center">
                    <div class="mr-20">已选择</div>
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
                                <span v-if="index === 0">（默认）</span>
                            </div>
                            <feather-icon icon="XIcon" class="text-primary ml-12" size="16" @click="deleteLanguageFun(index)"/>
                        </div>
                    </draggable>
                </b-col>
            </b-row>
            <small class="text-danger">{{ errors[0] }}</small>
        </validation-provider>

        <b-row class="mt-40">
            <b-col lg="4" md="6" sm="12" class="d-flex align-items-center" v-if="schemeType && schemeType.value === 1">
                <div>线上打印订单</div>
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
                    <div>启动线上订单打印后，该打印方案关联的打印机将可以打印线上订单。</div>
                </b-popover>
            </b-col>
            <b-col lg="4" md="6" sm="12" class="d-flex align-items-center">
                <div>图片模式</div>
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
                    <div>如果您打印出来会出现乱码或者字体大小出现变形等，可以选择图片模式。</div>
                </b-popover>
            </b-col>
            <b-col lg="4" md="4" sm="12" class="d-flex align-items-center" v-if="schemeType && schemeType.value === 2">
                <div>单品打印</div>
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
                    <div>单品打印：为一个订单中每个菜品分单打印。如果不开启单品打印，则一个订单即整单打印。</div>
                </b-popover>
            </b-col>
        </b-row>
        <b-row class="mt-40">
            <b-col>
                <div class="font-weight-bolder">涉及小票</div>
                <validation-provider
                    #default="{ errors }"
                    name="小票"
                    rules="selectRequired"
                >
                    <template  v-if="schemeType && schemeType.value === 1">
                        <div class="d-flex align-items-center mt-20" v-for="item in receiptOptions" :key="item.value">
                            <b-form-checkbox-group  v-model="receiptIds">
                                <b-form-checkbox :value="item.value">
                                    <span>{{item.label}}</span>
                                </b-form-checkbox>
                            </b-form-checkbox-group>
                            <div class="d-flex align-items-center">
                                <span class="ml-40">签字栏下划线展示</span>
                                <b-form-checkbox
                                        class="ml-20"
                                        v-model="item.switched"
                                        name="print-image"
                                        switch
                                        inline
                                ></b-form-checkbox>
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
        </b-row>
    </validation-observer>
</template>

<script>
    import draggable from 'vuedraggable'
    import {mapState} from 'vuex'
    import {receiptList} from '@/dictionary/printer'
    import {
        typeOption,
        diningStyleOption,
        cueToneOption,
        copiesOption,
        foregroundSizeOptions,
        kitchenSizeOptions,
        tagSizeOptions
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
                cueTone:  {label: '无提示音', value: 0},
                copies:  {label: '1份', value: 1},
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
                diningStyleDisabled: false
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
                    this.printSizeOptions = foregroundSizeOptions
                    this.printSize = foregroundSizeOptions[0]
                }else if(newVal.value === 2) {
                    this.printSizeOptions = kitchenSizeOptions
                    this.printSize = kitchenSizeOptions[0]
                }else if(newVal.value === 3) {
                    this.printSizeOptions = tagSizeOptions
                    this.printSize = tagSizeOptions[0]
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
                    this.language = [this.languageList[0]]
                }
                this.orderOnlinePrinter = newVal.extendJson.orderOnlinePrinter
                this.pictureMode = newVal.extendJson.pictureMode
                this.singlePrint = newVal.extendJson.singlePrint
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
            resetData() {
                Object.assign(this.$data, this.$options.data())
                this.schemeType = this.typeOption[0]
                this.diningStyle = JSON.parse(JSON.stringify(this.diningStyleOption))
            },
            validate(callback) {
                this.$refs['newPrint'].validate().then(success => {
                    if(!success) {
                        return
                    }
                    const {
                        schemeType
                    } = this
                    let extendJson = this.submitParams?.extendJson || {}
                    extendJson.cueTone = this.cueTone
                    extendJson.copies = this.copies
                    extendJson.printSize = this.printSize
                    extendJson.receiptOptions = this.receiptOptions
                    extendJson.receiptIds = this.receiptIds
                    extendJson.type = this.schemeType?.value
                    extendJson.orderOnlinePrinter = this.orderOnlinePrinter
                    extendJson.pictureMode = this.pictureMode
                    extendJson.singlePrint = this.singlePrint
                    if(!this.isEdit) {
                        //新建的时候提交默认值
                        if(schemeType?.value === 1) {
                            //前台页脚默认配置
                            extendJson.receiptImageObj = forReceiptImageOptions
                            extendJson.bottomTextObj = forBottomTextOptions
                            extendJson.printed = forPrintedOptions
                        }else {
                            //后厨页脚默认配置
                            extendJson.receiptImageObj = kitReceiptImageOptions
                            extendJson.bottomTextObj = kitBottomTextOptions
                            extendJson.printed = kitPrintedOptions
                        }
                    }

                    let dingStyleIds = JSON.stringify(this.diningStyle?.map(item => {
                        return item.value
                    }))
                    let languageIds = JSON.stringify(this.language.map(item => {
                        return item.id
                    }))
                    //保存数据
                    this.$store.commit('printer/SUBMIT_PARAMS', {
                        id: this.schemeDetail.id,
                        //就餐方式ids
                        dingStyleIds,
                        //扩展json
                        extendJson,
                        languageIds,
                        merchantId: this.merchantDetail.merchantId,
                        name: this.schemeName,
                        type: schemeType?.value,
                        // printerType: 1,
                        printerIp: this.schemeDetail.printerIp
                    })
                    callback && callback()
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
                    this.receiptIds = [1, 2]
                }else if(val.value === 2) {
                    this.receiptIds = 3
                }else if(val.value === 3) {
                    this.receiptIds = 4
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
</style>
