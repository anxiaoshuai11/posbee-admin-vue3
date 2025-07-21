<template>
    <el-dialog :title="$t(title)" center :show-close="false" :visible.sync="visible" width="350px">
        <div class="content-box">
            <div id="qrcode" class="code"></div>
            <div id="qrcode-download" class="code-download"></div>
        </div>
        <slot name="url"></slot>
        <div class="footer">
            <el-button @click="downLoadQR" type="primary">{{ $t('codeDownload') }}</el-button>
        </div>
    </el-dialog>
</template>

<script>
import QRCode from 'qrcodejs2';
import { mapState } from 'vuex';
import { domainNameList } from '@/dictionary/domain';
export default {
    data() {
        return {
            visible: false,
            url: '',
            qrcode: null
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
        getCode() {
            if (this.qrcode) return;
            this.qrcode = new QRCode(document.getElementById('qrcode'), {
                text: this.codeUrl || this.url,
                width: 200,
                height: 200,
                colorDark: '#000000',
                colorLight: '#ffffff'
            });
            new QRCode(document.getElementById('qrcode-download'), {
                text: this.codeUrl || this.url,
                width: 400,
                height: 400,
                colorDark: '#000000',
                colorLight: '#ffffff'
            });
        },
        downLoadQR() {
            const qrcode = document.getElementById('qrcode-download');
            const canvas = qrcode.querySelector('canvas');
            const imgUrl = canvas.toDataURL('image/png', 1.0);
            const a = document.createElement('a');
            a.href = imgUrl;
            a.download = this.downloadName || `${this.merchantDetail.merchantName}(Online).png`;
            a.click();
            this.visible = false;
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
