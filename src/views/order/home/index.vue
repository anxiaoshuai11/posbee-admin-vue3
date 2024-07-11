<template>
    <section>
        <HomeMenu :title="$t('order')" :options="menuOptions" @clickItem="clickItemFun" @copyFun="copyOnlineOrderUrl" @codeFun="openCodeModal"></HomeMenu>
        <LoadCodeModal ref="loadCodeModal"></LoadCodeModal>
    </section>
</template>

<script>
import { getGenerateShortLink } from '@/api/modules/common';
import { orderOption } from './option';
import { mapState } from 'vuex';
import { domainNameList } from '@/dictionary/domain';
import LoadCodeModal from '@/components/LoadCodeModal/LoadCodeModal.vue';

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
            const shortLink = await getGenerateShortLink(params);
            this.$copyText(shortLink)
                .then((res) => {
                    //复制线上点餐网址成功！
                    this.$message.success(this.$t('copyOnlineOrderUrlSuccess'));
                })
                .catch(() => {
                    //复制线上点餐网址失败，请重试！
                    this.$message.error(this.$t('copyOnlineOrderUrlFailed'));
                });
        },
        openCodeModal() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$refs.loadCodeModal.visible = true;
        }
    }
};
</script>

<style></style>
