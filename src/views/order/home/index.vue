<template>
    <section>
        <HomeMenu
                :title="$t('order')"
                :options="menuOptions"
                @clickItem="clickItemFun"
                @copyFun="copyOnlineOrderUrl"
        >
        </HomeMenu>
    </section>
</template>

<script>
    import {orderOption} from "./option";
    import {mapState} from "vuex";
    import {domainNameList} from '@/dictionary/domain'

    export default {
        data() {
            return {
                menuOptions: [...orderOption],
            };
        },
        computed: {
            ...mapState("user", ["merchantDetail"]),
        },
        methods: {
            clickItemFun(item) {
                if (item.name) {
                    this.$router.push({
                        ...item,
                    });
                } else if (item.popupRef) {
                    this.$refs[item.popupRef].visible = true;
                }
            },
            copyOnlineOrderUrl() {
                if (this.$permissionIntercept(this.$route.name)) return;
                let base = 'https://table.fronttab.com'
                // if (process.env.NODE_ENV !== 'production') {
                //     let obj = domainNameList.find(item => item.env === process.env.NODE_ENV)
                //     if (obj) {
                //         base = obj.origin
                //     }
                // }
                if (process.env.NODE_ENV !== 'production') {
                    let env = process.env.NODE_ENV === "development" ? "pre" : process.env.NODE_ENV
                    let obj = domainNameList.find(item => item.env === env)
                    if (obj) {
                        base = obj.origin
                    }
                }
                console.log(process.env, '===env', domainNameList)
                const url = `${base}/product/pos/home/home?mid=${this.merchantDetail.mid}`;
                this.$copyText(url)
                    .then((res) => {
                        //复制线上点餐网址成功！
                        this.$message.success(this.$t("copyOnlineOrderUrlSuccess"));
                    })
                    .catch(() => {
                        //复制线上点餐网址失败，请重试！
                        this.$message.error(this.$t("copyOnlineOrderUrlFailed"));
                    });
            },
        },
    };
</script>

<style></style>
