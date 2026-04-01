<template>
    <div class="overlay" v-show="visible" style="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:999;">
        <div class="modalWrp" role="dialog">
            <div class="content">
                <img class="banner" :src="merchantInfo.giftPromoBannerImg" @click="toRegister" />
                <img class="close" src="@/assets/images/common/image_close.png" @click="closeModal" />
            </div>
        </div>
    </div>
</template>

<script>
import { useMainStore } from '@/store';

export default {
    data() {
        return {
            visible: false
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo; },
    },
    methods: {
        toRegister() {
            this.visible = false;
            this.$router.push('/pos/register/index');
        },
        closeModal() {
            this.visible = false;
        }
    }
};
</script>

<style lang="scss" scoped>
.modalWrp {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    .content {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        .banner {
            width: 321px;
            height: 321px;
            border-radius: 13px;
        }
        .close {
            margin-top: 10px;
            width: 32px;
            height: 32px;
            border-radius: 50%;
        }
    }
}
</style>
