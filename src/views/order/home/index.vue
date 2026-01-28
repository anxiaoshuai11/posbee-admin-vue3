<template>
    <section>
        <HomeMenu :title="$t('order')" :options="menuOptions" @clickItem="clickItemFun" @copyFun="copyOnlineOrderUrl" @codeFun="openCodeModal"></HomeMenu>
        <LoadCodeModal ref="loadCodeModal" @download="codeDownload"></LoadCodeModal>
    </section>
</template>

<script>
import { get_generate_short_link } from '@/api/modules/common';
import { orderOption } from './option';
import { mapState } from 'vuex';
import { domainNameList } from '@/dictionary/domain';
import LoadCodeModal from '@/components/LoadCodeModal/LoadCodeModal.vue';
import { merchant_marketing_qrcode_image } from '@/api/modules/marketing';
import { exportFileFun } from '@/utils/export';

export default {
    components: {
        LoadCodeModal
    },
    data() {
        return {
            // menuOptions: [...orderOption],
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        menuOptions() {
            return [...orderOption];
        }
    },
    methods: {
        clickItemFun(item) {
            if (item.name) {
                this.$router.push({
                    ...item
                });
            } else if (item.popupRef) {
                this.$refs[item.popupRef].visible = true;
            }
        },
        async copyOnlineOrderUrl() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let base = 'https://www.fronteats.com';
            if (process.env.VUE_APP_BASE_ENV !== 'production') {
                let obj = domainNameList.find((item) => item.env === process.env.VUE_APP_BASE_ENV);
                if (obj) {
                    base = obj.origin;
                }
            }
            const url = `${base}/product/pos/home/home?mid=${this.merchantDetail.mid}`;
            const params = {
                code: null,
                url
            };
            const shortLink = await get_generate_short_link(params);
            this.$copyFun(shortLink, this.$t('copyOnlineOrderUrlSuccess'), this.$t('copyOnlineOrderUrlFailed'));
        },
        openCodeModal() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$refs.loadCodeModal.visible = true;
        },
        codeDownload({ codeUrl, showSubmitLoading }) {
            let params = {
                bizType: 1,
                merchantId: this.merchantDetail.merchantId,
                url: codeUrl
            };
            showSubmitLoading(true);
            merchant_marketing_qrcode_image(params)
                .then((res) => {
                    exportFileFun(res, `${this.merchantDetail.merchantName}(Online)`, 'png');
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        }
    }
};
</script>

<style></style>
