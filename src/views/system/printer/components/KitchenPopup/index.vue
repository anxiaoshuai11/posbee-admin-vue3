<template>
    <PSidebar
        style="background-color: #ffffff"
        :visible.sync="visible"
        :title="sliderTitle"
    >
        <b-row class="d-flex justify-content-center mt-12">
            <b-col lg="10" md="10" sm="12">
                <Tab
                    :tabArr.sync="tabArr"
                    removePaddingX
                    :activeIndex.sync="activeIndex"
                >
                    <!-- <template slot="right">
                        <SubmitButton class="cancel-btn" variant="outline-primary" :loading="testLoading" @click="orderTestPrintFun" text="打印测试单" />
                        <b-button class="px-40 ml-20" variant="primary" @click="submitFun">保存</b-button>
                    </template> -->
                </Tab>
                <b-row class="mt-40">
                    <b-col lg="8" md="12" sm="12" class="pr-10vw" v-show="activeIndex !== 2">
                        <BaseSetting v-show="activeIndex === 0" ref="BaseSetting"></BaseSetting>
                        <StyleConfig v-show="activeIndex === 1" ref="StyleConfig"></StyleConfig>
                    </b-col>
                    <b-col lg="4" md="12" sm="12" v-show="activeIndex === 0 || activeIndex === 1">
                        <Ticket></Ticket>
                    </b-col>
                    <b-col lg="12" md="12" sm="12" v-show="activeIndex === 2">
                        <MealSelect ref="MealSelect"></MealSelect>
                    </b-col>
                    <b-col lg="12" md="12" sm="12" v-show="activeIndex === 3">
                        <ChargingSelect ref="ChargingSelect"></ChargingSelect>
                    </b-col>
                </b-row>
            </b-col>
        </b-row>
        <div slot="customBtn" class="mr-20">
            <SubmitButton class="cancel-btn" variant="outline-primary" :loading="testLoading" @click="orderTestPrintFun" text="打印测试单" />
        </div>
    </PSidebar>
</template>

<script>
    /*后厨打印方案*/
    import BaseSetting from '../BaseSetting'
    import StyleConfig from './StyleConfig'
    import MealSelect from '../MealSelect'
    import ChargingSelect from '../ChargingSelect'
    import Ticket from './Ticket'
    import {
        printing_detail,
        printing_update
    } from '@/api/modules/printer'
    import {mapState} from 'vuex'

    export default {
        components: {
            BaseSetting,
            StyleConfig,
            MealSelect,
            ChargingSelect,
            Ticket
        },
        data() {
            return {
                visible: false,
                activeIndex: 0,
                tabArr: [
                    { text: '基础配置'},
                    { text: '样式配置'},
                    { text: '餐品选择'},
                    { text: '加料选择'}
                ],
                testLoading: false
            }
        },
        computed: {
            ...mapState('printer', ['submitParams', 'schemeId', 'schemeDetail', 'defaultActiveIndex']),
            sliderTitle() {
                return this.schemeDetail?.name || ''
            }
        },
        watch: {
            visible(newVal) {
                if(!newVal) {
                    return
                }
                this.activeIndex = this.defaultActiveIndex
                if(this.schemeId) {
                    this.$store.dispatch('printer/printingDetail').then(() => {
                        this.$refs['BaseSetting'].resetData()
                    })
                }
            }
        },
        methods: {
            submitFun() {
                this.$refs['MealSelect'].checkPrinterExtendEnable(() => {
                    this.$refs['BaseSetting'].validate(() => {
                        let params = JSON.parse(JSON.stringify(this.submitParams))
                        //将配置项转为json进行存储
                        params.extendJson = JSON.stringify(params.extendJson)
                        params.ticketConfig = JSON.stringify(params.ticketConfig)
                        printing_update(params).then(res => {
                            this.$bus.$emit('productPrintingList')
                            this.visible = false
                            this.$message.success()
                        })
                    })
                })
            },
            orderTestPrintFun() {
                if(this.testLoading) {
                    return
                }
                this.testLoading = true
                this.$store.dispatch('printer/orderTestPrintReceipt').then(() => {
                    this.testLoading = false
                    this.$message.success()
                }).catch(() => {
                    this.testLoading = false
                    this.$bus.$emit('confirmModal', {
                        visible: true,
                        title: '请检查',
                        content: `<div>1、该打印方案是否已经在POSBEE Business端已关联打印机。</div><div class="mt-16">2、已关联的打印机是否网络连接正常，且保持该连接通畅。</div><div class="mt-16">3、POSBEE Business端是否已启动且设备屏幕不能息屏。</div>`,
                        confirmCallback: ({hideModal}) => {
                            hideModal()
                        }
                    })
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .pr-10vw{
        padding-right: 10vw;
        box-sizing: border-box;
    }
</style>
