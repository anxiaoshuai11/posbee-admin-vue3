<template>
    <div class="register-qr-page">
        <div class="w-100 mb-12 d-flex justify-content-between">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="$t('registerQrCode')"></SubTitle>
            </div>
            <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" @click="downloadFun">{{ $t('codeDownload') }}</b-button>
        </div>
        <div class="card-list">
            <div class="qr-card">
                <img class="bg-img" src="@/assets/images/banner/qr1.png" />
                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" @click="handleDownload('3', 'freshStyle')">{{ $t('downLoad') }}</b-button>
            </div>
            <div class="qr-card">
                <img class="bg-img" src="@/assets/images/banner/qr2.png" />
                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" @click="handleDownload('2', 'modernStyle')">{{ $t('downLoad') }}</b-button>
            </div>
            <div class="qr-card">
                <img class="bg-img" src="@/assets/images/banner/qr3.png" />
                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" @click="handleDownload('1', 'oldStyle')">{{ $t('downLoad') }}</b-button>
            </div>
            <div class="qr-card diy" @click="handleDownload('4')">
                <div class="diy-content">
                    <div v-if="!showDiy" class="diy-container">
                        <div class="plus">+</div>
                        <div class="diy-text">{{ $t('diyQrPage') }}</div>
                    </div>
                    <img v-else class="bg-img" :src="showDiy" />
                </div>
                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" @click="handleDownload('4')">{{ $t('diy') }}</b-button>
            </div>
        </div>
        <LoadCodeModal :downloadName="downloadName" :title="$t('downWithout')" :codeUrl="qrcodeUrl" ref="loadCodeModal"></LoadCodeModal>
    </div>
</template>
<script>
import { get_qr_code_diy, marketing_welcomeUrl, download_marketing_qrcode } from '@/api/modules/marketing';
import { mapState } from 'vuex';
import LoadCodeModal from '@/components/LoadCodeModal/LoadCodeModal.vue';
import { exportFileFun } from '@/utils/export';
export default {
    components: {
        LoadCodeModal
    },
    data() {
        return {
            qrCodeList: [],
            qrcodeUrl: '',
            downloadName: ''
        };
    },
    created() {
        this.getQrCodeList();
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        showDiy() {
            return this.qrCodeList.qrcodeImage9x16;
        }
    },
    methods: {
        handleDownload(type, name) {
            if (type == 4) {
                this.$router.push({
                    path: '/marketing/diyQrcode'
                });
            } else {
                const param = {
                    merchantId: this.merchantDetail.merchantId,
                    templateId: type
                };
                download_marketing_qrcode(param).then((res) => {
                    exportFileFun(res, this.$t(name), 'zip');
                });
            }
        },
        async getQrCodeList() {
            const params = {
                merchantId: this.merchantDetail.merchantId
            };
            const res = await get_qr_code_diy(params);
            this.qrCodeList = res;
        },
        downloadFun() {
            this.downloadName = this.merchantDetail.merchantName;
            marketing_welcomeUrl(this.merchantDetail.merchantId).then((res) => {
                this.qrcodeUrl = res;
                this.$refs.loadCodeModal.visible = true;
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.register-qr-page {
    min-height: 80vh;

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
            width: 307px;
            min-width: 307px;
            display: flex;
            flex-direction: column;
            align-items: center;
            position: relative;
            padding-top: 16px;

            .bg-img {
                width: 100%;
                height: 540px;
                border-radius: 12px;
                object-fit: cover;
                margin-bottom: 24px;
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
            &.diy {
                cursor: pointer;
                .diy-content {
                    width: 100%;
                    height: 540px;

                    margin-bottom: 24px;
                    border: 1px dashed #c8c8c8;
                    background: #fff;

                    .diy-container {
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
