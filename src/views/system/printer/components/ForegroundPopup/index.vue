<template>
    <PSidebar
        style="background-color: #ffffff;"
        :visible.sync="visible"
        :title="sliderTitle"
        @confirm="submitFun"
    >
        <Tab
            :tabArr.sync="tabArr"
            removePaddingX
            :activeIndex.sync="activeIndex"
            class="mt-12"
        >
        </Tab>
        <div class="d-flex mt-40 px-40 px-md-28 flex-sm-column flex-md-column flex-lg-row">
            <div v-show="activeIndex !== 2" class="flex-fill">
                <BaseSetting v-show="activeIndex === 0" ref="BaseSetting"></BaseSetting>
                <StyleConfig v-show="activeIndex === 1" ref="StyleConfig"></StyleConfig>
            </div>
            <div v-show="activeIndex === 2" class="flex-fill">
                <ChargingSelect ref="ChargingSelect"></ChargingSelect>
            </div>
            <div v-show="activeIndex !== 2" class="pl-lg-2 pl-xl-4">
                <Ticket class="mb-lg-0 mb-md-40 mb-sm-28 mt-lg-0 mt-sm-40 mt-md-40"></Ticket>
            </div>
        </div>
        <div slot="customBtn" class="mr-20">
            <SubmitButton class="cancel-btn" variant="outline-primary" :loading="testLoading" @click="orderTestPrintFun" :text="$t('testPrintOrder')" />
        </div>
    </PSidebar>
</template>

<script>
    import BaseSetting from '../BaseSetting'
    import StyleConfig from './StyleConfig'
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
                    { text: this.$t('dosingSelection')}
                ],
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
                this.$refs['BaseSetting'].validate(() => {
                    let params = JSON.parse(JSON.stringify(this.submitParams))
                    //将配置项转为json进行存储
                    params.dingStyleIds = JSON.stringify(params.dingStyleIds)
                    params.languageIds = JSON.stringify(params.languageIds)
                    params.extendJson = JSON.stringify(params.extendJson)
                    params.ticketConfig = JSON.stringify(params.ticketConfig)
                    printing_update(params).then(res => {
                        this.$bus.$emit('productPrintingList')
                        this.visible = false
                        this.$message.success()
                    })
                })
            },
        }
    }

</script>

<style lang="scss" scoped>
    .pr-10vw{
        padding-right: 10vw;
        box-sizing: border-box;
    }

</style>
