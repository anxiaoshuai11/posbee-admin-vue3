<template>
    <Modal v-model="visible" :title="$t(title)" size="sm" hide-footer>
        <div class="content-box">
            <canvas id="qrcode" class="code"></canvas>
            <canvas id="qrcode-download" class="code-download"></canvas>
        </div>
        <slot name="url"></slot>
        <div class="footer mb-24">
            <SubmitButton :text="$t('codeDownload')" :loadingText="$t('codeDownload')" variant="primary" :loading.sync="downloadLoading" @click="downLoadQR"></SubmitButton>
        </div>
    </Modal>
</template>

<script>
import QRCode from 'qrcode';
import { mapState } from 'vuex';
import { domainNameList } from '@/dictionary/domain';
export default {
    data() {
        return {
            visible: false,
            url: '',
            qrcode: null,
            downloadLoading: false
        };
    },
    props: {
        codeUrl: {
            type: String,
            default: ''
        },
        title: {
            type: String,
            default: 'scanOrderOnline'
        },
        downloadName: {
            type: String,
            default: ''
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        visible: {
            handler(newVal) {
                if (newVal) {
                    this.$nextTick(() => {
                        this.getCode();
                    });
                } else {
                    // 弹窗关闭时重置状态，以便下次打开时重新生成二维码
                    this.qrcode = null;
                }
            }
        }
    },
    mounted() {
        let base = 'https://www.fronteats.com';
        if (process.env.VUE_APP_BASE_ENV !== 'production') {
            let obj = domainNameList.find((item) => item.env === process.env.VUE_APP_BASE_ENV);
            if (obj) {
                base = obj.origin;
            }
        }
        this.url = `${base}/product/pos/home/home?mid=${this.merchantDetail.mid}`;
    },
    methods: {
        async getCode() {
            if (this.qrcode) return;
            const text = this.codeUrl || this.url;
            const qrcodeCanvas = document.getElementById('qrcode');
            const downloadCanvas = document.getElementById('qrcode-download');

            try {
                await QRCode.toCanvas(qrcodeCanvas, text, {
                    width: 200,
                    margin: 0,
                    color: {
                        dark: '#000000',
                        light: '#ffffff'
                    }
                });

                await QRCode.toCanvas(downloadCanvas, text, {
                    width: 400,
                    margin: 0,
                    color: {
                        dark: '#000000',
                        light: '#ffffff'
                    }
                });

                this.qrcode = true;
            } catch (error) {
                console.error('生成二维码失败:', error);
            }
        },
        downLoadQR({ showSubmitLoading }) {
            // 判断是否有自定义事件监听器
            if (this.$listeners.download) {
                this.$emit('download', { codeUrl: this.codeUrl || this.url, showSubmitLoading });
            } else {
                const canvas = document.getElementById('qrcode-download');
                const imgUrl = canvas.toDataURL('image/png', 1.0);
                const a = document.createElement('a');
                a.href = imgUrl;
                a.download = this.downloadName || `${this.merchantDetail.merchantName}(Online).png`;
                a.click();
                this.visible = false;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.content-box {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    .code {
        width: 200px;
        height: 200px;
    }
    .code-download {
        position: fixed;
        top: -500px;
    }
    .text {
        margin-top: 30px;
    }
}

.footer {
    display: flex;
    justify-content: center;
}
</style>
