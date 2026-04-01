<template>
    <div>
        <div class="w-100 d-flex justify-content-between">
            <SubTitle :title="$t('multilang')"></SubTitle>
            <div>
                <b-button variant="primary" class="mr-20 px-40" @click="$refs.ImportPopup.visible = true">{{ $t('import') }}</b-button>
                <SubmitButton :text="$t('export')" class="px-40" variant="success" :loading="exportLoading" @click="exportFun" :loadingText="$t('exporting')"></SubmitButton>
                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="danger" class="ml-20" @click.stop="$refs.EffectiveDate.visible = true">
                    <div>
                        {{ $t('publishUpdate') }}
                        <span>{{ publiceTime }}</span>
                    </div>
                </b-button>
            </div>
        </div>
        <div class="default-card mt-1">
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" @update:activeIndex="tabChange">
                <template slot="right">
                    <b-button class="h-32 py-0 h-32" variant="outline-secondary" @click="languageManager">{{ $t('manageLang') }}</b-button>
                </template>
            </Tab>
            <!-- 菜单 -->
            <MenuTab v-show="activeIndex === 0" ref="menutab"></MenuTab>
            <!-- 就餐方式  -->
            <Dingstyle v-show="activeIndex === 1" ref="dingStyle"></Dingstyle>
            <!--菜单标签-->
            <MenuTag v-show="activeIndex === 2" ref="menuTag"></MenuTag>
            <!-- 快速备注 退款原因 -->
            <QuickTasb v-show="activeIndex === 3" ref="quickTasb"></QuickTasb>
            <RefundTab v-show="activeIndex === 4" ref="refundTab"></RefundTab>
            <OrderCancel v-show="activeIndex === 5" ref="orderCancel"></OrderCancel>
            <!-- 管理语言 -->
            <LanguageModal ref="languageModal"></LanguageModal>
            <!-- 导入 -->
            <ImportPopup ref="ImportPopup" @import-success="refreshList"></ImportPopup>
            <!--发布更新-->
            <EffectiveDate ref="EffectiveDate"></EffectiveDate>
        </div>
    </div>
</template>
<script>
import MenuTab from './components/MenuTab.vue';
import Dingstyle from './components/Dingstyle.vue';
import MenuTag from './components/MenuTag.vue';
import QuickTasb from './components/QuickTabs.vue';
import RefundTab from './components/RefundTab.vue';
import OrderCancel from './components/OrderCancel.vue';
import LanguageModal from './components/LanguageModal.vue';
import ImportPopup from '../components/ImportPopup';
import { language_export } from '@/api/modules/language';
import { exportFileFun } from '@/utils/export';
import { mapState } from 'vuex';
import EffectiveDate from '../../product/components/EffectiveDate.vue';
import { publish_updates_detail } from '@/api/modules/product';

export default {
    components: {
        MenuTab,
        Dingstyle,
        MenuTag,
        LanguageModal,
        ImportPopup,
        QuickTasb,
        EffectiveDate,
        RefundTab,
        OrderCancel
    },
    data() {
        return {
            tabArr: [
                { text: this.$t('menu') },
                { text: this.$t('eatWay') },
                { text: this.$t('menuTag') },
                { text: this.$t('quickNotes') },
                { text: this.$t('refundReason') },
                { text: this.$t('orderCancelReason') }
            ],
            activeIndex: 0,
            exportLoading: false,
            publiceTime: ''
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    mounted() {
        this.getPubilceTime();
        this.$bus.$on('updatePublishTime', this.getPubilceTime);
    },
    beforeDestroy() {
        this.$bus.$off('updatePublishTime');
    },
    methods: {
        languageManager() {
            this.$refs.languageModal.visible = true;
        },
        exportFun() {
            this.exportLoading = true;
            const { merchantId } = this.merchantDetail;
            language_export(merchantId)
                .then((response) => {
                    exportFileFun(response, 'Language_export.xlsx');
                    this.exportLoading = false;
                })
                .catch((err) => {
                    this.exportLoading = false;
                });
        },
        tabChange(val) {
            if (val === 0) {
                this.$refs.menutab.$refs.menutab?.getList();
            } else if (val === 1) {
                this.$refs.dingStyle?.getList();
            }
            this.$store.commit('system/SET_QUERYPARAMS', {});
        },
        refreshList() {
            // 根据当前激活的标签页刷新对应的列表
            if (this.activeIndex === 0) {
                this.$refs.menutab?.$refs.menutab?.getList();
            } else if (this.activeIndex === 1) {
                this.$refs.dingStyle?.getList();
            } else if (this.activeIndex === 2) {
                this.$refs.menuTag?.getList();
            } else if (this.activeIndex === 3) {
                this.$refs.quickTasb?.getList();
            } else if (this.activeIndex === 4) {
                this.$refs.refundTab?.getList();
            } else if (this.activeIndex === 5) {
                this.$refs.orderCancel?.getList();
            }
        },
        getPubilceTime() {
            publish_updates_detail(this.merchantDetail.merchantId).then((res) => {
                if (res.publishTime) {
                    this.publiceTime = Date.intlDateTimeFormat({ timestamp: res.publishTime, format: 'MM/DD hh:mm a' });
                }
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.h-32 {
    height: 32px;
}
</style>
