<template>
    <div class="review">
        <Header></Header>
        <template v-if="showReview">
            <div class="title">How was your experience?</div>
            <div class="star-wrp">
                <img v-for="(star, index) in 5" :key="index" class="star" :src="getStarImage(index)" alt="" @click="selectRating(index + 1)" />
            </div>
            <div class="tips">We value your feedback as it helps us continually improve.</div>
            <div class="button-wrp">
                <div class="button" :class="{ disable: !selectedRating }" @click="postBtn">POST</div>
            </div>
        </template>
        <template v-else>
            <div class="empty-wrp">
                <img class="icon" src="../../assets/review/empty.png" alt="" />
                <div class="text">Reviews Disabled</div>
            </div>
        </template>
        <div class="safe-area">
            <Safe />
        </div>
        <InputModal ref="inputModal" @submit="submitFun"></InputModal>
        <ShareModal ref="shareModal" :reviewConfig="reviewConfig" @submit="submitFun"></ShareModal>
    </div>
</template>

<script>
import Header from './Header.vue';
import Safe from '@/components/safe/index.vue';
import InputModal from '@/review/home/InputModal.vue';
import ShareModal from '@/review/home/ShareModal.vue';
import { merchant_review, merchant_review_config_merchant } from '@/api/modules/review';
import { useMainStore } from '@/store';
import { showLoadingToast, closeToast } from 'vant';
import starActive from '../../assets/review/star_active.png';
import starDisable from '../../assets/review/star_disable.png';

export default {
    components: {
        ShareModal,
        Header,
        Safe,
        InputModal
    },
    data() {
        return {
            starList: [],
            showReview: true,
            selectedRating: 0,
            reviewConfig: {},
            merchantId: null,
            orderId: 0,
            orderType: 0,
            submitLoading: false
        };
    },
    computed: {
        merchantInfo() {
            return useMainStore().merchantInfo;
        },
        merchantDetail() {
            return this.merchantInfo.merchantDetail;
        }
    },
    mounted() {
        const query = this.$route.query;
        if (query?.merchantId) {
            this.merchantId = query.merchantId;
        }
        if (query?.orderId) {
            this.orderId = query.orderId;
        }
        if (query?.type) {
            this.orderType = query.type;
        }
    },
    created() {
        if (!this.merchantId) {
            this.merchantId = this.merchantDetail.merchantId;
        }
        merchant_review_config_merchant(this.merchantId).then((res) => {
            if (res?.code === '200') {
                res.data.platforms = JSON.parse(res.data.platforms || '');
                this.reviewConfig = res.data;
                this.showReview = res.data.featureEnabled;
            }
        });
    },
    methods: {
        selectRating(rating) {
            this.selectedRating = rating;
        },
        getStarImage(index) {
            return index < this.selectedRating ? starActive : starDisable;
        },
        submitFun(val) {
            if (this.submitLoading) {
                return;
            }
            this.submitLoading = true;
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            let params = {
                comment: val.comment || '',
                merchantId: this.merchantId || this.merchantDetail.merchantId,
                orderId: this.orderId,
                star: this.selectedRating,
                orderType: this.orderType || 0
            };
            merchant_review(params)
                .then((res) => {
                    if (res.code === '200') {
                        this.$refs.shareModal.visible = false;
                        this.$refs.inputModal.visible = false;
                        if (val.type === 'input') {
                            this.$toast('Successful');
                            this.submitLoading = false;
                            this.$router.push({
                                path: `/pos/home/home?mid=${this.merchantDetail.mid}`
                            });
                        }
                    }
                })
                .finally(() => {
                    this.submitLoading = false;
                    closeToast();
                });
        },
        postBtn() {
            if (!this.selectedRating) {
                return;
            }
            if (this.reviewConfig?.featureEnabled) {
                let platforms = this.reviewConfig.platforms;
                if (platforms?.googleLink || platforms?.yelpLink || platforms?.facebookLink) {
                    if (this.selectedRating >= this.reviewConfig?.redirectThreshold) {
                        this.$refs.shareModal.visible = true;
                    } else {
                        this.$refs.inputModal.visible = true;
                    }
                } else {
                    this.$refs.inputModal.visible = true;
                }
            } else {
                this.$toast('This feature is not available yet.');
            }
        }
    }
};
</script>

<style scoped lang="scss">
.review {
    width: 100%;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;

    .title {
        font-size: 21px;
        font-weight: bold;
        text-align: center;
        margin-top: 30px;
    }

    .star-wrp {
        width: 215px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-left: auto;
        margin-right: auto;
        margin-top: 30px;

        .star {
            width: 35px;
            height: 35px;
            cursor: pointer;
        }
    }

    .tips {
        width: 248px;
        text-align: center;
        margin-top: 30px;
        color: #666666;
        margin-left: auto;
        margin-right: auto;
    }

    .button-wrp {
        width: 100%;
        padding-left: 20px;
        padding-right: 20px;
        box-sizing: border-box;
        margin-top: 50px;

        .button {
            width: 100%;
            height: 50px;
            background-color: #7469f4;
            border-radius: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #ffffff;
            font-size: 18px;
        }

        .disable {
            background-color: #8c8c8c;
        }
    }

    .safe-area {
        margin-top: auto;
        background-color: #f5f5f8;
        padding-top: 15px;
        padding-bottom: 23px;
    }
}

.empty-wrp {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    .icon {
        width: 109px;
        height: 83px;
        margin-top: 95px;
    }

    .text {
        text-align: center;
        font-size: 14px;
        color: #222222;
        margin-top: 27px;
    }
}
</style>
