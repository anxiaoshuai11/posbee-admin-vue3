<template>
    <div class="diy-register-guide-page">
        <div class="w-100 mb-12 d-flex justify-content-between">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="$t('diy')"></SubTitle>
            </div>
        </div>

        <div class="main-container">
            <!-- 左侧手机预览 -->
            <div class="preview-area">
                <div class="phone-mockup">
                    <img class="preview-bg" v-if="previewImgUrl" :src="previewImgUrl" alt="bg" />
                    <div class="preview-content">
                        <div class="preview-title" :style="{ color: titleColor }" v-html="formatTitle(previewTitle)"></div>
                        <button class="preview-btn" :style="{ background: btnColor, color: btnTextColor }" v-if="previewBtnText">
                            <span class="btn-text-ellipsis">{{ previewBtnText }}</span>
                        </button>
                    </div>
                </div>
                <div class="preview-label">{{ $t('previewQr') }}</div>
            </div>
            <!-- 右侧表单区 -->
            <div class="form-area">
                <div class="form-section">
                    <div class="form-title">
                        <div class="itemIcon"></div>
                        <div class="form-label">{{ $t('bgImg') }}</div>
                        <input ref="fileInput" type="file" accept="image/*" style="display: none" @change="onFileChange" />
                        <button class="upload-btn" @click="triggerFileInput">{{ $t('upload') }}</button>
                    </div>

                    <div class="form-tip">
                        {{ $t('imgResolution') }}
                        <a class="disclaimer-link" @click="openDisclaimer">《{{ $t('disclaimer') }}》</a>
                    </div>
                </div>
                <div class="form-section">
                    <div class="form-title">
                        <div class="itemIcon"></div>
                        <div class="form-label">{{ $t('topText') }}</div>
                    </div>
                    <div class="textarea-container">
                        <textarea class="input-text" rows="2" maxlength="30" v-model="previewTitle"></textarea>
                        <div class="char-count">{{ previewTitle.length }}/30</div>
                    </div>
                    <div class="color-row">
                        <span class="color-label">{{ $t('textColor') }}</span>
                        <div class="color-list">
                            <span class="color-sample" :style="{ background: titleColor }" @click="openColorPicker('title')"></span>
                            <div v-if="showMoreColor.show && showMoreColor.type === 'title'" ref="colorModal">
                                <VueColor :color="titleColor" @save="updateColor" />
                            </div>
                        </div>
                    </div>
                </div>

                <div class="form-section">
                    <div class="form-title">
                        <div class="itemIcon"></div>
                        <div class="form-label">{{ $t('buttonText') }}</div>
                    </div>
                    <div class="input-container">
                        <input class="input-text" :class="{ 'error-input': btnTextError }" maxlength="20" v-model="previewBtnText" @input="clearBtnTextError" />
                        <div class="char-count">{{ previewBtnText.length }}/20</div>
                    </div>
                    <div v-if="btnTextError" class="error-message">{{ btnTextError }}</div>
                    <div class="color-row">
                        <span class="color-label">{{ $t('textColor') }}</span>
                        <div class="color-list">
                            <span class="color-sample" :style="{ background: btnTextColor }" @click="openColorPicker('btnText')"></span>
                            <div v-if="showMoreColor.show && showMoreColor.type === 'btnText'" ref="colorModal">
                                <VueColor :color="btnTextColor" @save="updateColor" />
                            </div>
                        </div>
                    </div>
                    <div class="color-row">
                        <span class="color-label">{{ $t('buttonColor') }}</span>
                        <div class="color-list">
                            <span class="color-sample" :style="{ background: btnColor }" @click="openColorPicker('btn')"></span>
                            <div v-if="showMoreColor.show && showMoreColor.type === 'btn'" ref="colorModal">
                                <VueColor :color="btnColor" @save="updateColor" />
                            </div>
                        </div>
                    </div>
                </div>
                <div class="form-actions">
                    <b-button class="resetBtn ws-noWrp cancel-btn mr-20" variant="outline-primary" @click="back">{{ $t('cancel') }}</b-button>
                    <SubmitButton :loading="submitLoading" :text="$t('save')" @click="save" />
                </div>
            </div>
        </div>
        <PCropperModal ref="PCropperModal" :imgURL.sync="imgUrl" :options="croppOption" @submit="submitCropper"></PCropperModal>
    </div>
</template>
<script>
import VueColor from '@/components/vueColor';
import { mapState } from 'vuex';
import { update_welcome_page, get_welcome_page } from '@/api/modules/marketing';
export default {
    components: {
        VueColor
    },
    data() {
        return {
            previewImgUrl: '',
            previewTitle: '',
            previewBtnText: '',
            titleColor: '#fff',
            btnColor: '#6fd36f',
            btnTextColor: '#fff',
            imgUrl: '',
            croppOption: {
                fixed: true,
                fixedNumber: [9, 16],
                autoUpload: true
            },
            showMoreColor: { type: '', show: false },
            submitLoading: false,
            btnTextError: ''
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        getWelcomeMsg() {
            const param = {
                merchantId: this.merchantDetail.merchantId
            };
            get_welcome_page(param)
                .then((res) => {
                    if (res) {
                        const data = res;

                        this.previewImgUrl = data.welcomeSourceImage;
                        // 赋值其他字段
                        this.previewTitle = data.welcomeTopText;
                        this.titleColor = data.welcomeTopTextColor;
                        this.previewBtnText = data.welcomeButtonText;
                        this.btnColor = data.welcomeButtonColor || '#6fd36f';
                        this.btnTextColor = data.welcomeButtonTextColor;
                    }
                })
                .catch((error) => {
                    console.error('获取欢迎页面数据失败:', error);
                });
        },
        triggerFileInput() {
            this.$refs.fileInput.click();
        },
        onFileChange(e) {
            const file = e.target.files[0];
            if (file) {
                this.imgUrl = URL.createObjectURL(file);
                this.$refs.PCropperModal.cropperVisible = true;
            }
        },
        formatTitle(title) {
            return title.replace(/\n/g, '<br />');
        },
        submitCropper(result) {
            this.previewImgUrl = result.url;
        },
        openColorPicker(type) {
            this.showMoreColor = { type, show: true };
        },
        updateColor(color) {
            if (this.showMoreColor.type === 'title') {
                this.titleColor = color;
            } else if (this.showMoreColor.type === 'btn') {
                this.btnColor = color;
            } else if (this.showMoreColor.type === 'btnText') {
                this.btnTextColor = color;
            }
        },
        handleClickOutside(event) {
            const modal = this.$refs.colorModal;
            if (modal && !modal.contains(event.target)) {
                this.showMoreColor.show = false;
            }
        },
        validateBtnText() {
            if (!this.previewBtnText || this.previewBtnText.trim() === '') {
                this.btnTextError = '按钮文案不能为空';
                return false;
            }
            this.btnTextError = '';
            return true;
        },
        clearBtnTextError() {
            this.btnTextError = '';
        },
        save() {
            // 验证按钮文案
            if (!this.validateBtnText()) {
                return;
            }

            const param = {
                merchantId: this.merchantDetail.merchantId,
                welcomeButtonColor: this.btnColor,
                welcomeButtonText: this.previewBtnText,
                welcomeButtonTextColor: this.btnTextColor,
                welcomeImageOption: 0,
                welcomeTopText: this.previewTitle,
                welcomeTopTextColor: this.titleColor,
                welcomeSourceImage: this.previewImgUrl
            };
            update_welcome_page(param).then((res) => {
                this.$message.success(this.$t('saveSuccess'));
                this.$router.go(-1);
            });
        },
        back() {
            this.$router.go(-1);
        },
        openDisclaimer() {
            const url = 'https://s3.us-east-2.amazonaws.com/www.fronttab.com/h5_resources/privacy-policy.html';
            window.open(url, '_blank');
        }
    },
    mounted() {
        this.getWelcomeMsg();
    },
    watch: {
        'showMoreColor.show'(val) {
            if (val) {
                document.addEventListener('mousedown', this.handleClickOutside);
            } else {
                document.removeEventListener('mousedown', this.handleClickOutside);
            }
        }
    },
    beforeDestroy() {
        document.removeEventListener('mousedown', this.handleClickOutside);
    }
};
</script>
<style lang="scss" scoped>
.diy-register-guide-page {
    padding: 24px 0;
    .main-container {
        display: flex;
        gap: 40px;
        align-items: flex-start;
        padding: 40px;
        margin: 0 auto;
        background-color: #fff;
        width: 100%;
    }
    .preview-area {
        width: 350px;
        display: flex;
        flex-direction: column;
        align-items: center;
        .phone-mockup {
            width: 320px;
            height: 600px;
            background: #fff;
            border-radius: 36px;
            box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
            position: relative;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            align-items: center;
            .preview-bg {
                width: 100%;
                height: 100%;
                object-fit: cover;
                position: absolute;
                left: 0;
                top: 0;
                z-index: 1;
            }
            .preview-content {
                position: relative;
                z-index: 2;
                width: 100%;
                height: 100%;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: space-between;
                padding: 40px 20px 32px 20px;
            }
            .preview-title {
                color: #fff;
                font-size: 32px;
                font-weight: bold;
                text-align: center;
                text-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
                width: 280px;
                overflow: hidden;
                text-overflow: ellipsis;
                display: -webkit-box;
                -webkit-line-clamp: 5;
                -webkit-box-orient: vertical;
                overflow: hidden;
            }
            .preview-btn {
                background: #6fd36f;

                color: #fff;
                border: none;
                border-radius: 24px;
                font-size: 22px;
                font-weight: 500;
                padding: 10px 18px;
                margin-top: 16px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                max-width: 220px;
                min-width: 220px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                .btn-text-ellipsis {
                    display: block;
                    max-width: 170px;
                    overflow: hidden;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                }
            }
        }
        .preview-label {
            margin-top: 12px;
            color: #888;
            font-size: 16px;
        }
    }
    .form-area {
        flex: 1;
        background: #fff;
        border-radius: 12px;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
        padding: 32px 40px 24px 40px;
        display: flex;
        flex-direction: column;
        gap: 24px;
        .form-section {
            margin-bottom: 12px;
            .form-title {
                display: flex;
                align-items: center;
                margin-bottom: 10px;
            }
            .form-label {
                font-weight: 500;
                font-size: 16px;
                margin-left: 8px;
            }
            .form-tip {
                color: #888;
                font-size: 13px;
                margin-top: 4px;
            }
            .textarea-container,
            .input-container {
                position: relative;
                margin-bottom: 8px;
            }
            .input-text {
                width: 100%;
                border: 1px solid #e0e0e0;
                border-radius: 6px;
                padding: 8px 12px;
                font-size: 15px;
                margin-bottom: 0;
                resize: none;

                &.error-input {
                    border-color: #ff4757;
                    box-shadow: 0 0 0 2px rgba(255, 71, 87, 0.1);
                }
            }
            .char-count {
                position: absolute;
                bottom: 8px;
                right: 12px;
                font-size: 12px;
                color: #999;
                background: rgba(255, 255, 255, 0.9);
                padding: 2px 4px;
                border-radius: 3px;
                pointer-events: none;
            }
            .error-message {
                color: #ff4757;
                font-size: 13px;
                margin-top: -4px;
                margin-bottom: 8px;
            }
            .color-row {
                display: flex;
                align-items: center;
                margin-top: 8px;
                .color-label {
                    font-size: 14px;
                    margin-right: 12px;
                }
                .color-list {
                    display: flex;
                    gap: 8px;
                    position: relative;
                    .color-sample {
                        width: 24px;
                        height: 24px;
                        border: 2px solid #6fd36f;
                        box-shadow: 0 0 0 2px #e0ffe0;
                        cursor: pointer;
                        display: inline-block;
                    }
                    .color-white {
                        background: #fff;
                        border: 2px solid #bbb;
                    }
                    .color-gray {
                        background: #888;
                    }
                    .color-yellow {
                        background: #fcd64d;
                    }
                    .color-green {
                        background: #9ee068;
                    }
                    .color-red {
                        background: #f4622d;
                    }
                    .color-blue {
                        background: #0f93ff;
                    }
                    .color-purple {
                        background: #7c5bff;
                    }
                }
            }
        }
        .upload-btn {
            background: #7b61ff;
            color: #fff;
            border: none;
            border-radius: 6px;
            padding: 6px 18px;
            font-size: 15px;
            cursor: pointer;
            margin-left: 12px;
        }
        .form-actions {
            display: flex;
            justify-content: flex-end;
            gap: 16px;
            margin-top: 32px;
            .btn-cancel {
                background: #f5f5f5;
                color: #888;
                border: none;
                border-radius: 6px;
                padding: 8px 32px;
                font-size: 16px;
                cursor: pointer;
            }
            .btn-save {
                background: #7b61ff;
                color: #fff;
                border: none;
                border-radius: 6px;
                padding: 8px 32px;
                font-size: 16px;
                cursor: pointer;
            }
        }
    }
}
.itemIcon {
    background-color: #8a30ff;
    height: 14px;
    width: 4px;
}

.more-color {
    position: relative;
}
.more-color-modal {
    position: absolute;
    top: 0;
    right: -30px;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 1000;
}
.disclaimer-link {
    color: #7b61ff !important;
}
</style>
