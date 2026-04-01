<template>
    <div class="headWrp">
        <div class="headWrp--imageWrp" role="button" @click="chooseImageFun">
            <img class="image" :src="defaultUserLogo" alt="User profile picture" />
            <div class="headWrp--imageWrp--camera">
                <img class="icon" src="../../../assets/images/personal/icon_camera.png" alt="camera icon" />
            </div>
        </div>
    </div>
</template>

<script>
import loginIcon from '@/assets/images/home/login_icon.svg';
import { useMainStore } from '@/store'
export default {
    computed: {
        userInfo() { return useMainStore().userInfo },
        defaultUserLogo() {
            // 服务端有可能会下发null
            // 这里进行判断不为null赋值服务端图片地址，为null赋值为本地空状态
            let headImg = this.userInfo.headImg ? this.userInfo.headImg : loginIcon;
            return headImg;
        }
    },
    methods: {
        chooseImageFun() {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.onchange = async (e) => {
                const file = e.target.files[0];
                if (file) {
                    const url = URL.createObjectURL(file);
                    this.$router.push({
                        path: '/pos/cropper/index',
                        query: {
                            img: url
                        }
                    });
                }
            };
            input.click();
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
    background-image: url('@/assets/images/personal/bg.svg');
    height: 185px;
    width: 100%;

    background-repeat: no-repeat;
    background-position: center;
    &--imageWrp {
        width: 120px;
        height: 120px;
        position: relative;

        .image {
            width: 120px;
            height: 120px;
            margin: 0;
            border-radius: 50%;
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            background-image: url('@/assets/images/mine/default_user_logo.png');
        }

        &--camera {
            width: 24px;
            height: 24px;
            display: flex;
            justify-content: center;
            align-items: center;
            background-color: #ff3a3a;
            border-radius: 50%;
            position: absolute;
            bottom: 0;
            right: 0;

            .icon {
                width: 16px;
                height: 16px;
                margin: 0;
            }
        }
    }
}
</style>
