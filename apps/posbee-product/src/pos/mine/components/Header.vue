<template>
    <div class="headWrp">
        <div class="headWrp--imageWrp" role="button" @click="chooseImageFun">
            <div class="headWrp--imageWrp--camera" v-if="isLogin">
                <img class="icon" src="../../../assets/images/mine/camera.png" alt="camera icon" />
            </div>
            <img class="image" :src="defaultUserLogo" alt="" />
        </div>
    </div>
</template>

<script>
import loginIcon from '@/assets/images/home/login_icon.svg';
import personalIcon from '@/assets/images/home/personal.png';
import { useMainStore } from '@/store'
export default {
    computed: {
        userInfo() { return useMainStore().userInfo },
        isLogin() { return useMainStore().isLogin },
        merchantInfo() { return useMainStore().merchantInfo },
        defaultUserLogo() {
            let headImg = this.userInfo.headImg ? this.userInfo.headImg : this.isLogin ? loginIcon : personalIcon;
            return headImg;
        }
    },
    methods: {
        chooseImageFun() {
            if (this.isLogin) {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = 'image/*';
                input.onchange = async (e) => {
                    const file = e.target.files[0];
                    if (file) {
                        const url = URL.createObjectURL(file);
                        this.$router.push({
                            path: '/pos/cropper/index',
                            query: { img: url }
                        });
                    }
                };
                input.click();
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.headWrp {
    width: inherit;
    display: flex;
    align-items: center;
    justify-content: center;

    &--imageWrp {
        width: 50px;
        height: 50px;
        position: relative;

        .image {
            width: 50px;
            height: 50px;
            margin: 0;
            border-radius: 50%;
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            background-image: url('@/assets/images/mine/default_user.png');
        }

        &--camera {
            width: 15px;
            height: 15px;
            display: flex;
            justify-content: center;
            align-items: center;
            border-radius: 50%;
            position: absolute;
            bottom: 0;
            right: 0;

            .icon {
                width: 15px;
                height: 15px;
                margin: 0;
            }
        }
    }
}
</style>
