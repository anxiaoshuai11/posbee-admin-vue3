<template>
    <PSidebar style="background-color: #f2f2f2" :visible.sync="visible" :title="sliderTitle" :confirm-button-text="confirmButtonText" @confirm="submitFun">
        <b-row class="d-flex justify-content-center mt-12 h-100 mr-20">
            <b-col lg="5" md="10" sm="12" @click="$refs.Ticket.clickContainerElement()">
                <Ticket ref="Ticket" class="mx-auto" :channelChoose="channelChoose"></Ticket>
            </b-col>
            <b-col lg="7" md="10" sm="12" class="config-options">
                <Tab :tabArr.sync="tabArr" removePaddingX :activeIndex.sync="activeIndex" class="mt-12"></Tab>
                <b-row class="mt-12">
                    <b-col lg="12" md="12" sm="12" class="px-40">
                        <vue-perfect-scrollbar class="scrollbar-container" v-show="activeIndex === 0" :settings="{ maxScrollbarLength: 150 }">
                            <BaseSetting v-show="activeIndex === 0" ref="BaseSetting" @channelChange="channelChange"></BaseSetting>
                        </vue-perfect-scrollbar>
                        <StyleConfig v-show="activeIndex === 1" ref="StyleConfig"></StyleConfig>
                    </b-col>
                </b-row>
            </b-col>
        </b-row>
        <!-- <div slot="customBtn" class="mr-20">
            <SubmitButton class="cancel-btn" variant="outline-primary" :loading="testLoading" @click="orderTestPrintFun" :text="$t('testPrintOrder')" />
        </div>-->
    </PSidebar>
</template>

<script>
import BaseSetting from '../BaseSetting';
import StyleConfig from './StyleConfig';
import Ticket from './Ticket';
import { printing_update } from '@/api/modules/printer';
import { foregroundTest } from '@/mixins/printer/foregroundTest';
import { mapState } from 'vuex';

export default {
    components: {
        BaseSetting,
        StyleConfig,
        Ticket
    },
    mixins: [foregroundTest],
    data() {
        return {
            visible: false,
            activeIndex: 0,
            tabArr: [
                { text: this.$t('baseConfigure') },
                { text: this.$t('styleCongigure') }
                // { text: this.$t('dosingSelection')}
            ],
            channelChoose: [2, 1, 8],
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
            this.$refs['BaseSetting'].validate(() => {
                let params = JSON.parse(JSON.stringify(this.submitParams));
                //将配置项转为json进行存储
                params.dingStyleIds = JSON.stringify(params.dingStyleIds);
                params.languageIds = JSON.stringify(params.languageIds);
                params.extendJson = JSON.stringify(params.extendJson);
                params.ticketConfig = JSON.stringify(params.ticketConfig);
                // 关联id置空
                params.assPrintingDTO = null;
                printing_update(params).then(() => {
                    this.$bus.$emit('productPrintingList');
                    this.visible = false;
                    this.$message.success();
                    this.$emit('confirm', this.isCreate, this.schemeDetail);
                });
            });
        },
        channelChange(val) {
            this.channelChoose = val.map((item) => item.value);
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
.scrollbar-container {
    ::v-deep .ps__rail-x {
        display: none !important;
    }
    height: calc(100vh - 180px);
}
</style>
