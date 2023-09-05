<template>
    <AppCollapse>
        <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
            <template slot="header">
                <CollapseHeader :title="$t('pagefooter')" :contraction="contraction"></CollapseHeader>
            </template>
            <b-row class="p-20 bg-FAFAFA mt-20">
                <b-col cols="12">
                    <b-form-checkbox v-model="receiptImageObj.checked">
                        <div>{{$t('receiptImg')}}</div>
                        <div class="color999">{{ $t('pagefooterImgSize') }}</div>
                    </b-form-checkbox>
                    <b-form-textarea
                            class="mt-20"
                            v-model="receiptImageObj.instructions"
                            :placeholder="$t('placeholder.receiptdes')"
                            rows="4"
                            maxlength="300"
                    />
                    <PUpload
                        class="mt-20"
                        :limit="1"
                        :fileList.sync="fileList"
                        cropper
                        folder="product"
                        :cropperOptions="cropperOptions"
                    />
                    <b-form-checkbox class="mt-40" v-model="bottomTextObj.checked">{{$t('bottomCopyWriting')}}</b-form-checkbox>
                    <b-form-textarea
                        class="mt-20"
                        v-model="bottomTextObj.instructions"
                        :placeholder="$t('placeholder.copyWritingContent')"
                        rows="4"
                        maxlength="300"
                    />
                    <div class="d-flex mt-40">
                        <b-form-checkbox class="mr-20" v-if="mode === 'kitchen'" v-model="printed.orderType">{{$t('eatWay')}}</b-form-checkbox>
                        <b-form-checkbox v-model="printed.printerTime">{{$t('printTime')}}</b-form-checkbox>
                        <b-form-checkbox class="ml-20" v-model="printed.printerName">{{$t('printerName')}}</b-form-checkbox>
                    </div>
                    <div class="d-flex align-items-center pt-20">
                        <span class="mr-20">{{$t('bottomBlank')}}</span>
                        <v-select
                            style="background-color: #ffffff"
                            class="w-160"
                            v-model="bottomBlank"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="label"
                            :options="blankOptions"
                            :clearable="false"
                        />
                    </div>
                </b-col>
            </b-row>
        </AppCollapseItem>
    </AppCollapse>
</template>

<script>
    import CollapseHeader from './CollapseHeader'
    import {blankOptions} from '@/dictionary/printer'
    import {mapState} from 'vuex'
    export default {
        props: {
            mode: {
                type: String,
                default: 'foreground'
            }
        },
        components: {
            CollapseHeader
        },
        data() {
            this.blankOptions = blankOptions
            return {
                contraction: true,
                defaultVisible: true,
                //小票图片
                receiptImageObj: {
                    checked: true,
                    instructions: null,
                    imageUrl: null
                },
                fileList: [],
                //底部文案
                bottomTextObj: {
                    checked: true,
                    instructions: null
                },
                printed: {
                    //打印时间
                    printerTime: true,
                    //打印机名称
                    printerName: true,
                    //就餐方式
                    orderType: true
                },
                //底部留白
                bottomBlank: this.blankOptions[0],
                cropperOptions: {
                    fixed: false,
                    fixedNumber: [1, 1]
                }
            }
        },
        computed: {
            ...mapState('printer', ['submitParams', 'schemeDetail']),
        },
        watch: {
            schemeDetail(newVal) {
                //编辑回填
                const {extendJson} = newVal
                if(extendJson?.receiptImageObj) {
                    this.receiptImageObj = extendJson.receiptImageObj
                    if(this.receiptImageObj.imageUrl) {
                        this.fileList = [{name: '', url: this.receiptImageObj.imageUrl}]
                    }
                }
                if(extendJson?.printed) {
                    this.printed = extendJson.printed
                }
                if(extendJson?.bottomTextObj) {
                    this.bottomTextObj = extendJson.bottomTextObj
                }
                if(extendJson?.bottomBlank) {
                    this.bottomBlank = extendJson.bottomBlank
                }
                //判断是否需要折叠
                const {receiptImageObj, bottomTextObj, printed} = this
                let visible = true
                if(newVal.type === 1) {
                    if(printed.printerName || printed.printerTime) {
                        visible = false
                    }
                }else {
                    for(let key in printed) {
                        if(printed[key]) {
                            visible = false
                        }
                    }
                }

                if(!receiptImageObj.checked && !bottomTextObj.checked && visible) {
                    this.contraction = false
                    this.defaultVisible = false
                }
            },
            fileList(newVal) {
                this.receiptImageObj.imageUrl = newVal.length ? newVal[0].url : ''
            },
            receiptImageObj: {
                handler(newVal) {
                    this.$bus.$emit('updateTicketConfig', 'footer', {
                        ticketImage: newVal.checked,
                        imageUrl: newVal.imageUrl,
                        imageInstructions: newVal.instructions
                    })
                    let extendJson = this.submitParams?.extendJson || {}
                    extendJson.receiptImageObj = newVal
                    this.$store.commit('printer/SUBMIT_PARAMS', {
                        extendJson
                    })
                },
                deep: true
            },
            bottomTextObj: {
                handler(newVal) {
                    this.$bus.$emit('updateTicketConfig', 'footer', {
                        bottomText: newVal.checked,
                        bottomTextInstructions:  newVal.instructions
                    })
                    let extendJson = this.submitParams?.extendJson || {}
                    extendJson.bottomTextObj = newVal
                    this.$store.commit('printer/SUBMIT_PARAMS', {
                        extendJson
                    })
                },
                deep: true
            },
            printed: {
                handler(newVal) {
                    let footer = {
                        printerTime: newVal.printerTime,
                        printerName: newVal.printerName,
                        orderType: newVal.orderType
                    }
                    if(this.mode === 'foreground') {
                        footer.orderType = false
                    }
                    this.$bus.$emit('updateTicketConfig', 'footer', footer)

                    let extendJson = this.submitParams?.extendJson || {}
                    extendJson.printed = newVal
                    this.$store.commit('printer/SUBMIT_PARAMS', {
                        extendJson
                    })
                },
                deep: true
            },
            bottomBlank(newVal) {
                let extendJson = this.submitParams?.bottomBlank || {}
                extendJson.bottomBlank = newVal
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    extendJson
                })
                this.$bus.$emit('updateTicketConfig', 'footer', {
                    bottomBlank: newVal.value
                })
            }
        },
        created() {
            const {mode} = this
            if(mode === 'foreground') {
                //默认店铺信息全部选中
            }else if(mode === 'kitchen') {
                //后厨
                this.receiptImageObj = {
                    checked: false,
                    instructions: null,
                    imageUrl: null
                }
                this.bottomTextObj = {
                    checked: false,
                    instructions: null
                }
                this.printed = {
                    printerTime: true,
                    printerName: false,
                    orderType: true
                }
            }
        },
        methods: {
            visibleChange(val) {
                this.contraction = val
            }
        }
    }

</script>

<style>

</style>
