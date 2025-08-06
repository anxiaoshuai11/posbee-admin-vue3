<template>
    <div class="register-qr-page">
        <div class="w-100 mb-12 d-flex justify-content-between">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="$t('landingPageDesign')"></SubTitle>
            </div>
        </div>
        <div class="card-list">
            <div v-for="card in cardList" :key="card.type" class="qr-card" :class="{ diy: card.diy }">
                <template v-if="!card.diy || (card.diy && welcomeMsg.welcomeSourceImage)">
                    <img v-if="!card.diy" class="bg-img" :src="card.img" />
                    <div v-else class="diy-content" @click="handleDownload(card.type)">
                        <diyResult :item="welcomeMsg" />
                    </div>
                    <div class="radio-container">
                        <b-form-radio v-model="selectedType" plain name="some-radios3" :value="card.type" @change="updateWelcomeMsg">{{ card.diy ? $t('diy') : $t(card.name) }}</b-form-radio>
                    </div>
                    <div v-if="card.diy" class="button-container">
                        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" @click="handleDownload(card.type)">{{ $t('diy') }}</b-button>
                    </div>
                </template>
                <template v-else>
                    <div class="diy-content" @click="handleDownload(card.type)">
                        <div class="noDiy">
                            <div class="plus">+</div>
                            <div class="diy-text">{{ $t('diyLandingPage') }}</div>
                        </div>
                    </div>
                    <div class="radio-container">
                        <b-form-radio v-model="selectedType" plain name="some-radios3" :value="card.type" @change="updateWelcomeMsg">{{ $t('diy') }}</b-form-radio>
                    </div>
                    <div class="button-container">
                        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" @click="handleDownload(card.type)">{{ $t('diy') }}</b-button>
                    </div>
                </template>
            </div>
        </div>
    </div>
</template>
<script>
import { get_welcome_page, update_welcome_page } from '@/api/modules/marketing';
import diyResult from './components/diyResult.vue';
import { mapState } from 'vuex';
export default {
    components: {
        diyResult
    },
    data() {
        return {
            selectedType: '',
            cardList: [
                {
                    type: 1,
                    img: require('@/assets/images/banner/guide1.jpg'),
                    diy: false,
                    name: 'freshStyle'
                },
                {
                    type: 2,
                    img: require('@/assets/images/banner/guide2.jpg'),
                    diy: false,
                    name: 'modernStyle'
                },
                {
                    type: 3,
                    img: require('@/assets/images/banner/guide3.jpg'),
                    diy: false,
                    name: 'oldStyle'
                },
                {
                    type: 0,
                    diy: true
                }
            ],
            welcomeMsg: {}
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        isDiy() {
            return this.welcomeMsg.welcomeSourceImage;
        }
    },
    created() {
        this.getWelcomeMsg();
    },
    methods: {
        handleDownload(type) {
            this.$router.push({
                path: '/marketing/diyRegisterGuide',
                query: {
                    type: type
                }
            });
        },
        getWelcomeMsg() {
            const param = {
                merchantId: this.merchantDetail.merchantId
            };
            get_welcome_page(param).then((res) => {
                this.welcomeMsg = res;
                this.selectedType = res.welcomeImageOption;
            });
        },
        updateWelcomeMsg() {
            const param = {
                merchantId: this.merchantDetail.merchantId,
                welcomeImageOption: this.selectedType,
                welcomeTopText: this.welcomeMsg.welcomeTopText,
                welcomeTopTextColor: this.welcomeMsg.welcomeTopTextColor,
                welcomeButtonText: this.welcomeMsg.welcomeButtonText,
                welcomeButtonColor: this.welcomeMsg.welcomeButtonColor,
                welcomeButtonTextColor: this.welcomeMsg.welcomeButtonTextColor,
                welcomeSourceImage: this.welcomeMsg.welcomeSourceImage
            };
            update_welcome_page(param).then((res) => {
                this.$message.success(this.$t('updateSuccess'));
                this.getWelcomeMsg();
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.register-qr-page {
    min-height: 90vh;

    display: flex;
    flex-direction: column;
    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 32px;
        padding: 0 40px;

        .title {
            font-size: 20px;
            font-weight: bold;
        }
        .download-all-btn {
            background: #726bff;
            color: #fff;
            border: none;
            border-radius: 6px;
            padding: 8px 18px;
            font-size: 14px;
            cursor: pointer;
        }
    }

    .card-list {
        display: flex;
        gap: 52px;
        justify-content: flex-start;
        padding: 40px;
        flex: 1;
        background-color: #fff;
        overflow: auto;
        .qr-card {
            border-radius: 16px;
            width: 320px;
            height: 600px;
            display: flex;
            flex-direction: column;
            align-items: center;
            position: relative;
            padding-top: 16px;

            .bg-img {
                width: 100%;
                aspect-ratio: 9/16;
                border-radius: 12px;
                object-fit: cover;
                margin-bottom: 24px;
                flex-shrink: 0;
                min-width: 240px;
                border-radius: 46px;
            }
            .qr-img {
                width: 90px;
                height: 90px;
                margin-bottom: 24px;
                border-radius: 8px;
                background: #fff;
                box-shadow: 0 1px 6px rgba(0, 0, 0, 0.06);
            }
            .download-btn,
            .diy-btn {
                background: #726bff;
                color: #fff;
                border: none;
                border-radius: 6px;
                padding: 6px 32px;
                font-size: 15px;
                cursor: pointer;
                margin-top: auto;
                margin-bottom: 24px;
            }

            .radio-container,
            .button-container {
                height: 40px;
                display: flex;
                align-items: center;
                justify-content: center;
                margin-top: 8px;
                flex-shrink: 0;
            }
            &.diy {
                .diy-content {
                    width: 100%;
                    aspect-ratio: 9/16;
                    margin-bottom: 24px;

                    background: #fff;
                    flex-shrink: 0;
                    min-width: 240px;
                    cursor: pointer;
                    .noDiy {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        height: 100%;
                        .plus {
                            font-size: 40px;
                            color: #bdbdbd;
                            margin-bottom: 8px;
                        }
                        .diy-text {
                            color: #888;
                            font-size: 16px;
                        }
                    }
                }
            }
        }
    }
}
</style>
