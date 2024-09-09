<template>
    <PSidebar style="background-color: #f2f2f2" :visible.sync="visible" :title="sliderTitle" :confirm-button-text="confirmButtonText" @confirm="submitFun">
        <b-row class="d-flex justify-content-center mt-12 h-100 mr-20">
            <b-col lg="5" md="10" sm="12" @click="$refs.Ticket.clickContainerElement()" v-show="[0, 1].includes(activeIndex)">
                <Ticket ref="Ticket" class="mx-auto"></Ticket>
            </b-col>
            <b-col lg="7" md="10" sm="12" class="config-options">
                <Tab :tabArr.sync="tabArr" removePaddingX :activeIndex.sync="activeIndex" class="mt-12"></Tab>
                <b-row class="mt-12">
                    <b-col lg="12" md="12" sm="12" class="px-40" v-show="activeIndex !== 2">
                        <BaseSetting v-show="activeIndex === 0" ref="BaseSetting"></BaseSetting>
                        <StyleConfig v-show="activeIndex === 1" ref="StyleConfig"></StyleConfig>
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
import BaseSetting from '../BaseSetting';
import StyleConfig from './StyleConfig';
import ChargingSelect from '../ChargingSelect';
import Ticket from './Ticket';
import { printing_update } from '@/api/modules/printer';
import { printerPopup } from '@/mixins/printer/printerPopup';
import { mapState } from 'vuex';
import MealSelect from '../MealSelect';

export default {
    components: {
        BaseSetting,
        StyleConfig,
        ChargingSelect,
        Ticket,
        MealSelect
    },
    mixins: [printerPopup],
    data() {
        return {
            visible: false,
            activeIndex: 0,
            tabArr: [
                { text: this.$t('baseConfigure') },
                { text: this.$t('styleCongigure') }
                // { text: this.$t('dosingSelection')}
            ],
            isCreate: false
        };
    },
    computed: {
        ...mapState('printer', ['submitParams', 'schemeId', 'schemeDetail', 'defaultActiveIndex']),
        sliderTitle() {
            return this.schemeDetail?.name || '';
        },
        confirmButtonText() {
            return this.isCreate ? this.$t('saveAndSetPrintRange') : this.$t('save');
        }
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                return;
            }
            this.activeIndex = this.defaultActiveIndex;
            this.isCreate = !!this.defaultActiveIndex;
            if (this.schemeId) {
                this.$store.dispatch('printer/printingDetail').then(() => {
                    this.$refs['BaseSetting'].resetData();
                });
            }
        }
    },
    methods: {
        submitFun() {
            this.$refs['MealSelect'].checkPrinterExtendEnable(() => {
                this.$refs['BaseSetting'].validate(() => {
                    let params = JSON.parse(JSON.stringify(this.submitParams));
                    if (params.type === 2 && params.extendJson.hasOwnProperty('orderOnlinePrinter')) {
                        delete params.extendJson.orderOnlinePrinter;
                    }
                    //将配置项转为json进行存储
                    params.dingStyleIds = JSON.stringify(params.dingStyleIds);
                    params.languageIds = JSON.stringify(params.languageIds);
                    params.extendJson = JSON.stringify(params.extendJson);
                    params.ticketConfig = JSON.stringify(params.ticketConfig);
                    // 关联id置空
                    params.assPrintingDTO = null;
                    printing_update(params).then((res) => {
                        this.$bus.$emit('productPrintingList');
                        this.visible = false;
                        this.$message.success();
                        this.$emit('confirm', this.isCreate, this.schemeDetail);
                    });
                });
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.pr-10vw {
    padding-right: 10vw;
    box-sizing: border-box;
}
.config-options {
    background-color: #ffffff;
}
</style>
