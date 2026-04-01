<template>
    <Modal v-model="visible" title="Share your review with easy." :showBtn="false" :mode="false">
        <template #content>
            <div class="content">
                <div class="share" @click="shareGoogle" v-if="platforms.googleLink">
                    <img class="icon" src="../../assets/review/google.png" alt="" />
                    <span class="text">Google</span>
                </div>
                <div class="share" style="margin-top: 10px" @click="shareYelp" v-if="platforms.yelpLink">
                    <img class="icon" src="../../assets/review/yelp.png" alt="" />
                    <span class="text">Yelp</span>
                </div>
                <div class="share" style="margin-top: 10px" @click="shareFacebook" v-if="platforms.facebookLink">
                    <img class="icon" src="../../assets/review/facebook.png" alt="" />
                    <span class="text">Facebook</span>
                </div>
            </div>
        </template>
    </Modal>
</template>

<script>
export default {
    name: 'ShareModal',
    props: {
        reviewConfig: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        return {
            visible: false
        };
    },
    computed: {
        platforms() {
            return this.reviewConfig?.platforms || {};
        }
    },
    methods: {
        shareGoogle() {
            let googleLink = this.reviewConfig.platforms?.googleLink || '';
            if (googleLink) {
                this.$emit('submit', { type: 'share', comment: '' });
                window.location.href = `https://search.google.com/local/writereview?placeid=${googleLink}`;
            }
        },
        shareYelp() {
            this.$emit('submit', { type: 'share', comment: '' });
            window.location.href = this.reviewConfig.platforms?.yelpLink || '';
        },
        shareFacebook() {
            this.$emit('submit', { type: 'share', comment: '' });
            window.location.href = this.reviewConfig.platforms?.facebookLink || '';
        }
    }
};
</script>

<style scoped lang="scss">
.content {
    width: 100%;
    padding-left: 25px;
    padding-right: 25px;
    box-sizing: border-box;
    margin-top: 10px;
    padding-bottom: 27px;
    .share {
        width: 100%;
        height: 57px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #f5f5fa;
        border-radius: 10px;
        cursor: pointer;
    }
    .icon {
        width: 18px;
        height: 18px;
        margin-right: 10px;
    }
    .text {
        color: #333333;
        font-size: 16px;
        font-weight: 500;
    }
}
</style>
