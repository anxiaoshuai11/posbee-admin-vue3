<template>
    <PSidebar class="sidebar-wrp" :visible.sync="visible" :title="sliderTitle" :confirm-button-text="confirmButtonText" @confirm="submitFun" @containerClick="clickSidebarElementFun">
        <b-row class="d-flex justify-content-center mt-12 h-100 mr-20">
            <b-col lg="5" md="10" sm="12" class="d-flex align-items-center" @click="$refs.Ticket.clickContainerElement()">
                <Ticket ref="Ticket" class="mx-auto"></Ticket>
            </b-col>
            <b-col lg="7" md="10" sm="12" class="config-options" @click.stop>
                <Tab :tabArr.sync="tabArr" removePaddingX :activeIndex.sync="activeIndex"></Tab>
                <b-row class="mt-12">
                    <b-col lg="12" md="12" sm="12" class="px-40" v-show="activeIndex !== 2">
                        <BaseSetting v-show="activeIndex === 0" ref="BaseSetting"></BaseSetting>
                        <StyleConfig v-show="activeIndex === 1" ref="StyleConfig"></StyleConfig>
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
import Ticket from './Ticket';
import { printing_update } from '@/api/modules/printer';
import { printerPopup } from '@/mixins/printer/printerPopup';
import { mapState } from 'vuex';

export default {
    components: {
        BaseSetting,
        StyleConfig,
        Ticket
    },
    mixins: [printerPopup],
    data() {
        return {
            visible: false,
            activeIndex: 0,
            tabArr: [{ text: this.$t('baseConfigure') }, { text: this.$t('styleCongigure') }],
            isCreate: false
        };
    },
    computed: {
        ...mapState('printer', ['submitParams', 'schemeId', 'schemeDetail', 'defaultActiveIndex', 'languageList']),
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
            this.$refs['StyleConfig']?.validateFun(() => {
                this.$refs['BaseSetting'].validate(() => {
                    let params = JSON.parse(JSON.stringify(this.submitParams));
                    //将配置项转为json进行存储
                    params.dingStyleIds = JSON.stringify(params.dingStyleIds);
                    params.languageIds = JSON.stringify(params.languageIds);
                    //标签小票没有全局语言，设置默认值
                    // let obj = this.languageList?.find((item) => item.code === 'en');
                    // if (obj?.id) {
                    //     params.languageIds = JSON.stringify([obj.id]);
                    // } else {
                    //     let firstLang = this.languageList[0];
                    //     params.languageIds = firstLang?.id ? JSON.stringify([firstLang.id]) : JSON.stringify([]);
                    // }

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
            });
        },
        clickSidebarElementFun() {
            this.$refs['Ticket']?.clickContainerElement();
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
.sidebar-wrp {
    background-color: #f2f2f2;
}
</style>
