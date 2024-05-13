<template>
    <PSidebar
        style="background-color: #ffffff"
        :visible.sync="visible"
        :title="sliderTitle"
        :confirm-button-text="confirmButtonText"
        @confirm="submitFun"
        @containerClick="clickSidebarElementFun"
    >
        <b-row class="d-flex justify-content-center mt-12">
            <b-col lg="10" md="10" sm="12">
                <Tab
                    :tabArr.sync="tabArr"
                    removePaddingX
                    :activeIndex.sync="activeIndex"
                >
                </Tab>
                <b-row class="mt-40">
                    <b-col lg="8" md="12" sm="12" class="pr-10vw" v-show="activeIndex !== 2">
                        <BaseSetting v-show="activeIndex === 0" ref="BaseSetting"></BaseSetting>
                        <StyleConfig v-show="activeIndex === 1" ref="StyleConfig"></StyleConfig>
                    </b-col>
                    <b-col lg="4" md="12" sm="12" v-show="activeIndex === 0 || activeIndex === 1">
                        <Ticket ref="Ticket"></Ticket>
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
            <SubmitButton class="cancel-btn" variant="outline-primary" :loading="testLoading" @click="orderTestPrintFun" :text="$t('testPrintOrder')" />
        </div>
    </PSidebar>
</template>

<script>
    import BaseSetting from '../BaseSetting'
    import StyleConfig from './StyleConfig'
    import MealSelect from '../MealSelect'
    import ChargingSelect from '../ChargingSelect'
    import Ticket from './Ticket'
    import {
        printing_update
    } from '@/api/modules/printer'
    import {printerPopup} from '@/mixins/printer/printerPopup'
    import {mapState} from 'vuex'

    export default {
        components: {
            BaseSetting,
            StyleConfig,
            MealSelect,
            ChargingSelect,
            Ticket
        },
        mixins: [printerPopup],
        data() {
            return {
                visible: false,
                activeIndex: 0,
                tabArr: [
                    { text: this.$t('baseConfigure')},
                    { text: this.$t('styleCongigure')},
                    // { text: this.$t('mealSelection')},
                    // { text: this.$t('dosingSelection')}
                ],
                isCreate: false
            }
        },
        computed: {
            ...mapState('printer', ['submitParams', 'schemeId', 'schemeDetail', 'defaultActiveIndex']),
            sliderTitle() {
                return this.schemeDetail?.name || ''
            },
            confirmButtonText() {
                return this.isCreate ? this.$t('saveAndSetPrintRange') : this.$t('save')
            }
        },
        watch: {
            visible(newVal) {
                if(!newVal) {
                    return
                }
                this.activeIndex = this.defaultActiveIndex
                this.isCreate = !!this.defaultActiveIndex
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
                        params.dingStyleIds = JSON.stringify(params.dingStyleIds)
                        params.languageIds = JSON.stringify(params.languageIds)
                        params.extendJson = JSON.stringify(params.extendJson)
                        params.ticketConfig = JSON.stringify(params.ticketConfig)
                        // 关联id置空
                        params.assPrintingDTO = null
                        printing_update(params).then(res => {
                            this.$bus.$emit('productPrintingList')
                            this.visible = false
                            this.$message.success()
                            this.$emit('confirm', this.isCreate, this.schemeDetail)
                        })
                    })
                })
            },
            clickSidebarElementFun() {
                this.$refs['Ticket']?.clickContainerElement()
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
