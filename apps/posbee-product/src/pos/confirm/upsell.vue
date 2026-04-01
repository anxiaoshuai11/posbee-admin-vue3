<template>
    <div class="upsell">
        <NavBar :title="$t('wannaSomeMore')"></NavBar>
        <Upsell type="column" />
        <!-- 底部 -->
        <div class="footer">
            <div class="btn" @click="gotoresult">{{ $t('continue') }}</div>
        </div>
    </div>
</template>
<script>
import NavBar from '@/components/NavBar/NavBar.vue';
import Upsell from './components/Upsell.vue';
import { useMainStore } from '@/store'
import { useGlobalStore } from '@/store/global'

export default {
    components: {
        NavBar,
        Upsell
    },
    data() {
        return {
            // 是否跳过
            skip: false
        };
    },
    mounted() {
        // Recommendation logic is handled by the Upsell component
    },
    computed: {
        cart() { return useMainStore().cart },
        merchantInfo() { return useMainStore().merchantInfo },
        usableCart() { return useMainStore().usableCart },
        merchantDetail() { return useMainStore().merchantDetail },
        orderMode() { return useMainStore().orderMode },
        upsellSwitch() { return useGlobalStore().upsellSwitch },
        upsellTime() { return useGlobalStore().upsellTime }
    },
    methods: {
        gotoresult() {
            this.$router.replace('/pos/confirm/index');
        }
    }
};
</script>
<style lang="scss" scoped>
.upsell {
    background-color: #f5f5f8;
    padding-bottom: 160px;
    min-height: 100vh;
    box-sizing: border-box;
    .footer {
        position: fixed;
        background-color: rgba($color: #fff, $alpha: 0.9);
        height: 91px;
        width: 100%;
        padding: 10px 20px 31px 20px;
        bottom: 0;
        box-shadow: 0px -1px 0px 0px #0000001a;
        backdrop-filter: blur(10px);
        max-width: 750px !important;
        box-sizing: border-box;
        display: flex;
        justify-content: center;
        .btn {
            width: 100%;
            border: 1.5px solid #7469f4;
            color: #7469f4;
            font-size: 18px;
            height: 50px;
            border-radius: 30px;
            line-height: 47.5px;
            text-align: center;
        }
    }
}
</style>
