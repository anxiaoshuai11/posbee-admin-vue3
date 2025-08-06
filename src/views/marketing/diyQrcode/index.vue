<template>
    <div class="diy-qr-page">
        <div class="w-100 mb-12 d-flex justify-content-between">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="$t('diy')"></SubTitle>
            </div>
            <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" @click="downloadQrcode">{{ $t('codeDownload') }}</b-button>
        </div>
        <div class="diy-qr-content">
            <div class="upload-section">
                <span class="upload-icon"></span>
                <span style="font-weight: bold; margin-right: 12px">{{ $t('uploadPic') }}</span>
                <b-button variant="primary" style="margin-right: 24px" @click="triggerFileInput">{{ $t('upload') }}</b-button>
                <input ref="fileInput" type="file" accept="image/*" style="display: none" @change="onFileChange" />
            </div>
            <div class="desc">
                {{ desc ? $t('generateImg') : $t('uploadQrplaceholder') }}
                <a class="disclaimer-link" @click="openDisclaimer">《{{ $t('disclaimer') }}》</a>
            </div>
            <div class="qr-list" v-if="desc">
                <div class="qr-item ratio-9-16">
                    <img class="qr-img" :src="qrCodeList.qrcodeImage9x16" />
                    <div class="qr-label">9:16</div>
                    <button class="qr-download-btn" @click="handleDownload('qrcodeImage9x16')">{{ $t('downLoad') }}</button>
                </div>
                <div class="qr-item ratio-3-4">
                    <img class="qr-img" :src="qrCodeList.qrcodeImage3x4" />
                    <div class="qr-label">3:4</div>
                    <button class="qr-download-btn" @click="handleDownload('qrcodeImage3x4')">{{ $t('downLoad') }}</button>
                </div>
                <div class="qr-item ratio-1-1">
                    <img class="qr-img" :src="qrCodeList.qrcodeImage1x1" />
                    <div class="qr-label">1:1</div>
                    <button class="qr-download-btn" @click="handleDownload('qrcodeImage1x1')">{{ $t('downLoad') }}</button>
                </div>
            </div>
        </div>
        <el-dialog :title="$t('upload')" :visible.sync="uploadDialogVisible" width="1000px">
            <Diy ref="diyRef" :qrcodeUrl="qrcodeUrl" :bgImgUrl="bgImgUrl" :merchantId="merchantDetail.merchantId"></Diy>
            <div slot="footer">
                <!--关闭-->
                <b-button class="resetBtn ws-noWrp cancel-btn mr-20" variant="outline-primary" @click="closeUploadDialog">{{ $t('closeBtn') }}</b-button>
                <SubmitButton :text="$t('save')" @click="confirmModal" :loading="isUpload" />
            </div>
        </el-dialog>
        <LoadCodeModal :downloadName="downloadName" :title="$t('downWithout')" :codeUrl="qrcodeUrl" ref="loadCodeModal"></LoadCodeModal>
    </div>
</template>

<script>
import Diy from './components/diy.vue';
import { get_qr_code_diy, marketing_welcomeUrl } from '@/api/modules/marketing';
import { mapState } from 'vuex';
import LoadCodeModal from '@/components/LoadCodeModal/LoadCodeModal.vue';
export default {
    components: {
        Diy,
        LoadCodeModal
    },
    data() {
        return {
            uploadDialogVisible: false,
            bgImgUrl: '', // 新增
            qrCodeList: [],
            isUpload: false,
            qrcodeUrl: '',
            downloadName: ''
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        desc() {
            return this.qrCodeList.qrcodeSourceImage;
        }
    },
    created() {
        this.getQrCodeList();
        this.downloadFun();
    },
    methods: {
        downloadFun() {
            marketing_welcomeUrl(this.merchantDetail.merchantId).then((res) => {
                this.downloadName = this.merchantDetail.merchantName;
                this.qrcodeUrl = res;
            });
        },
        triggerFileInput() {
            this.$refs.fileInput.click();
        },
        onFileChange(e) {
            const file = e.target.files[0];
            if (file && file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    this.bgImgUrl = event.target.result;
                    this.openUploadDialog();
                };
                reader.readAsDataURL(file);
            } else {
                this.$message && this.$message.error ? this.$message.error('') : alert('');
            }
        },
        openUploadDialog() {
            this.uploadDialogVisible = true;
        },
        closeUploadDialog() {
            this.uploadDialogVisible = false;
        },
        confirmModal() {
            const activeEdit = this.$refs.diyRef.activeEdit;
            if (activeEdit) {
                this.$message.error('请完成编辑');
                return;
            }
            this.$refs.diyRef.confirmUpload();
            this.isUpload = true;
            const timer = setInterval(() => {
                if (!this.$refs.diyRef.isUpload) {
                    this.uploadDialogVisible = false;
                    this.getQrCodeList();
                    clearInterval(timer);
                    this.isUpload = false;
                }
            }, 1000);
        },
        async getQrCodeList() {
            const params = {
                merchantId: this.merchantDetail.merchantId
            };
            const res = await get_qr_code_diy(params);
            this.qrCodeList = res;
        },
        handleDownload(type) {
            window.open(this.qrCodeList[type]);
        },
        downloadQrcode() {
            this.$refs.loadCodeModal.visible = true;
        },
        openDisclaimer() {
            const url = 'https://s3.us-east-2.amazonaws.com/www.fronttab.com/h5_resources/privacy-policy.html';
            window.open(url, '_blank');
        }
    }
};
</script>

<style lang="scss" scoped>
.diy-qr-page {
    min-height: 80vh;

    display: flex;
    flex-direction: column;
    .diy-qr-content {
        background-color: #fff;
        flex: 1;
        padding: 40px;
    }
}

.upload-section {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 24px;

    .desc {
        color: #888;
        font-size: 14px;
        margin-top: 8px;
    }
}

.qr-list {
    display: flex;
    gap: 32px;
    margin-top: 32px;

    .qr-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: end;
        .qr-img {
            border-radius: 16px;
            box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
            margin-bottom: 12px;
            object-fit: contain;
            background: #f5f5f5;
        }

        &.ratio-9-16 .qr-img {
            width: 220px;
            height: 360px;
        }
        &.ratio-3-4 .qr-img {
            width: 220px;
            height: 293px;
        }
        &.ratio-1-1 .qr-img {
            width: 220px;
            height: 220px;
        }

        .qr-label {
            margin: 8px 0 12px 0;
            font-size: 16px;
            color: #666;
            text-align: center;
        }

        .qr-download-btn {
            width: 80px;
            height: 32px;
            background: #726fff;
            color: #fff;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 15px;
            margin-top: 8px;
            transition: background 0.2s;

            &:hover {
                background: #5a54e8;
            }
        }
    }
}

.upload-icon {
    height: 14px;
    width: 4px;
    background-color: #8a30ff;
}
.disclaimer-link {
    color: #7b61ff !important;
}
</style>
