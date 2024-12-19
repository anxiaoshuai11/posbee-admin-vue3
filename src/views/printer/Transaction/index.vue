<template>
    <b-row class="d-flex pt-12">
        <b-col lg="5" md="10" sm="12" class="d-flex justify-content-center" @click="$refs.Ticket.clickContainerElement()">
            <Ticket ref="Ticket"></Ticket>
        </b-col>
        <b-col lg="6" md="10" sm="12" class="bg-ffffff pt-12">
            <div class="d-flex justify-content-between">
                <div class="font-medium-4 font-weight-bolder">{{ $t('transactionPrinter') }}</div>
                <!--<SubmitButton class="cancel-btn" variant="outline-primary" :loading="testLoading" @click="orderTestPrintFun" :text="$t('testPrintOrder')" />-->
            </div>
            <Tab :tabArr.sync="tabArr" removePaddingX :activeIndex.sync="activeIndex" class="mb-12"></Tab>
            <BaseSetting v-show="activeIndex === 0" ref="BaseSetting"></BaseSetting>
            <StyleConfig v-show="activeIndex === 1" ref="StyleConfig"></StyleConfig>
        </b-col>
    </b-row>
</template>

<script>
import BaseSetting from './BaseSetting';
import StyleConfig from './StyleConfig';
import Ticket from './Ticket';
import { printing_update } from '@/api/modules/printer';
import { mapState } from 'vuex';

export default {
    components: {
        BaseSetting,
        StyleConfig,
        Ticket
    },
    data() {
        return {
            // visible: false,
            activeIndex: 0,
            tabArr: [{ text: this.$t('baseConfigure') }, { text: this.$t('styleCongigure') }]
        };
    },
    computed: {
        ...mapState('printer', ['submitParams', 'schemeId', 'schemeDetail', 'defaultActiveIndex']),
        sliderTitle() {
            return this.schemeDetail?.name || '';
        }
    },
    watch: {
        // visible(newVal) {
        //     if (!newVal) {
        //         return;
        //     }
        //     this.activeIndex = this.defaultActiveIndex;
        //     if (this.schemeId) {
        //         this.$store.dispatch('printer/printingDetail').then(() => {
        //             this.$refs['BaseSetting'].resetData();
        //         });
        //     }
        // }
    },
    methods: {
        submitFun() {
            this.$refs['BaseSetting'].validate(() => {
                let params = JSON.parse(JSON.stringify(this.submitParams));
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
