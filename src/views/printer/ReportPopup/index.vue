<template>
    <PSidebar class="sidebar-wrp" :visible.sync="visible" :title="sliderTitle" :confirm-button-text="$t('save')" @confirm="submitFun" @containerClick="clickSidebarElementFun">
        <b-row class="d-flex justify-content-center mt-12 h-100 mr-20">
            <b-col lg="12" md="10" sm="12" class="config-options">
                <b-row class="mt-12">
                    <b-col lg="6" md="12" sm="12" class="px-40" v-show="activeIndex !== 2">
                        <BaseSetting ref="BaseSetting"></BaseSetting>
                    </b-col>
                </b-row>
            </b-col>
        </b-row>
    </PSidebar>
</template>

<script>
import BaseSetting from '../BaseSetting';
import { printing_update } from '@/api/modules/printer';
import { printerPopup } from '@/mixins/printer/printerPopup';
import { mapState } from 'vuex';

export default {
    components: {
        BaseSetting
    },
    mixins: [printerPopup],
    data() {
        return {
            visible: false
        };
    },
    computed: {
        ...mapState('printer', ['submitParams', 'schemeId', 'schemeDetail', 'defaultActiveIndex', 'languageList']),
        sliderTitle() {
            return this.schemeDetail?.name || '';
        }
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                return;
            }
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
                params.ticketConfig = null;
                // 关联id置空
                params.assPrintingDTO = null;

                printing_update(params).then(() => {
                    this.$bus.$emit('productPrintingList');
                    this.visible = false;
                    this.$message.success();
                    // this.$emit('confirm', this.isCreate, this.schemeDetail);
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
    padding-left: 100px;
    box-sizing: border-box;
    padding-top: 20px;
}
.sidebar-wrp {
    background-color: #f2f2f2;
}
</style>
