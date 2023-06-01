<template>
    <Modal
        v-model="visible"
        title="新建打印方案"
        size="lg"
        confirm-text="保存，前往配置样式"
        @confirm="submitFun"
        @cancel="visible = false"
    >
        <b-row class="d-flex justify-content-center mt-20 mb-40">
            <b-col lg="11" md="11" sm="12">
                <validation-observer
                    ref="newPrint"
                    tag="form">
                    <b-row>
                        <b-col lg="6" md="6" sm="12">
                            <b-form-group label="方案名称">
                                <validation-provider
                                    #default="{ errors }"
                                    name="方案名称"
                                    rules="required"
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
                                    rules="required"
                                >
                                    <v-select
                                        v-model="diningStyle"
                                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                        label="label"
                                        :options="diningStyleOption"
                                        placeholder="就餐方式"
                                        multiple
                                    />
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </b-form-group>
                        </b-col>
                        <b-col lg="6" md="6" sm="12">
                            <b-form-group label="打印尺寸">
                                <b-form-input disabled v-model="printSize" placeholder="必填，设备名称"/>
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
                        rules="required"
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
                                    :options="languageOption"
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
                                    @start="dragStartFun"
                                    :move="dragMoveFun"
                                    @end="dragEndFun"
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
                        <b-col lg="4" md="4" sm="12" class="d-flex align-items-center" v-if="schemeType && schemeType.value === 1">
                            <div>线上打印订单</div>
                            <div id="online-print-order-tip" class="popover-icon ml-8"></div>
                            <b-form-checkbox
                                class="ml-20"
                                checked="true"
                                name="online-order"
                                switch
                                inline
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
                        <b-col lg="4" md="4" sm="12" class="d-flex align-items-center">
                            <div>图片模式</div>
                            <div id="print-image-tip" class="popover-icon ml-8"></div>
                            <b-form-checkbox
                                class="ml-20"
                                checked="true"
                                name="print-image"
                                switch
                                inline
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
                                checked="true"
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
                                v-if="schemeType && schemeType.value === 1"
                                #default="{ errors }"
                                name="小票"
                                rules="required"
                            >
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
                                            v-model="item.checked"
                                            name="print-image"
                                            switch
                                            inline
                                        ></b-form-checkbox>
                                    </div>
                                </div>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                            <b-form-checkbox
                                class="mt-20"
                                v-if="schemeType && schemeType.value === 2"
                                v-for="item in receiptOptions"
                                :key="item.value"
                                v-model="receiptIds"
                                :value="item.value"
                            >{{item.label}}
                            </b-form-checkbox>
                            <b-form-checkbox
                                class="mt-20"
                                v-if="schemeType && schemeType.value === 3"
                                v-for="item in receiptOptions"
                                v-model="receiptIds"
                                :value="item.value"
                            >{{item.label}}
                            </b-form-checkbox>
                        </b-col>
                    </b-row>
                </validation-observer>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import draggable from 'vuedraggable'
    import {mapState} from 'vuex'
    import {language_list} from '@/api/modules/language'
    import {printing_create} from '@/api/modules/print'

    export default {
        components: {
            draggable
        },
        data() {
            this.receiptArr = [
                {schemeType: 1, label: '商家联', value: 1, checked: false},
                {schemeType: 1, label: '顾客联', value: 2, checked: false},
                {schemeType: 2, label: '后厨菜单小票', value: 3},
                {schemeType: 3, label: '餐品标签小票', value: 4},
            ]
            return {
                visible: false,
                languageOption: [],
                //方案名称
                schemeName: undefined,
                //方案类型
                schemeType: undefined,
                //就餐方式
                diningStyle: undefined,
                printSize: "3 1/8'' X 230'",
                cueTone:  {label: '无提示音', value: 0},
                copies:  {label: '1份', value: 1},
                language: [],
                //小票
                receiptIds: undefined,
                receiptOptions: []
            }
        },
        computed:  {
            ...mapState('user', ['merchantDetail']),
            ...mapState('print', [
                'typeOption',
                'diningStyleOption',
                'cueToneOption',
                'copiesOption'
            ])
        },
        watch: {
            visible(newVal) {
                if(newVal){
                    this.getLanguageList()
                    this.schemeType = this.typeOption[0]
                    this.diningStyle = JSON.parse(JSON.stringify(this.diningStyleOption))
                }else {
                    Object.assign(this.$data, this.$options.data())
                }
            },
            schemeType() {
                const {schemeType} = this
                this.receiptIds = []
                if(schemeType) {
                    this.receiptOptions = this.receiptArr.filter(item => item.schemeType === schemeType.value)
                }
            }
        },
        created() {
            this.$store.commit('print/SET_CUE_TONE_OPTION', [
                {label: '无提示音', value: 0},
                {label: '1声', value: 1},
                {label: '2声', value: 2},
                {label: '3声', value: 3},
            ])
            this.$store.commit('print/SET_COPIES_OPTION', [
                {label: '1份', value: 1},
                {label: '2份', value: 2},
                {label: '3份', value: 3}
            ])
        },
        methods: {
            getLanguageList() {
                const {merchantId} = this.merchantDetail

                language_list(merchantId).then(res => {
                    if(res?.length) {
                        this.languageOption = res
                        this.language = [res[0]]
                    }
                })
            },
            submitFun() {
                this.$refs['newPrint'].validate().then(success => {
                    if(!success) {
                        return
                    }
                    const {
                        cueTone,
                        copies,
                        printSize,
                        schemeType,
                        receiptIds,
                        receiptOptions
                    } = this

                    let extendJson = JSON.stringify({
                        cueTone,
                        copies,
                        printSize,
                        receiptOptions,
                        receiptIds,
                        type: schemeType?.value
                    })
                    let dingStyleIds = JSON.stringify(this.diningStyle?.map(item => {
                        return item.value
                    }))
                    let languageIds = JSON.stringify(this.language.map(item => {
                        return item.id
                    }))
                    printing_create({
                        //就餐方式ids
                        dingStyleIds,
                        //扩展json
                        extendJson,
                        languageIds,
                        merchantId: this.merchantDetail.merchantId,
                        name: this.schemeName,
                        type: schemeType?.value,
                        // printerType: 1,
                        // printerIp: ''
                    }).then(res => {
                        this.$bus.$emit('productPrintingList')
                        this.$message.success()
                        this.visible = false
                    })
                })
            },
            dragStartFun() {

            },
            dragMoveFun() {

            },
            dragEndFun() {

            },
            deleteLanguageFun(index) {
                this.language.splice(index, 1)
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
