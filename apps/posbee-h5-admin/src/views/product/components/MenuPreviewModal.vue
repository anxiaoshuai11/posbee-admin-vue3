<template>
    <Modal v-model="visible" :title="$t('menuPreview')" size="sm" hide-footer>
        <div class="content-box">
            <canvas id="qrcode" class="code"></canvas>
            <div class="mt-12">{{ $t('scanCodePreview') }}</div>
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
            qrcode: null
        };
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
    methods: {
        async getCode() {
            if (this.qrcode) return;
            let base = 'https://www.fronteats.com';
            if (process.env.VUE_APP_BASE_ENV !== 'production') {
                let obj = domainNameList.find((item) => item.env === process.env.VUE_APP_BASE_ENV);
                if (obj) {
                    base = obj.origin;
                }
            }
            // const url = `http://localhost:8081/#/pos/order/index?mid=${this.merchantDetail.mid}&merchantId=${this.merchantDetail.merchantId}&channelOrderingId=3&menuPreview=1`
            const url = `${base}/product/#/pos/order/index?mid=${this.merchantDetail.mid}&merchantId=${this.merchantDetail.merchantId}&channelOrderingId=3&menuPreview=1`;
            const qrcodeCanvas = document.getElementById('qrcode');

            try {
                await QRCode.toCanvas(qrcodeCanvas, url, {
                    width: 200,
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
}

.footer {
    display: flex;
    justify-content: center;
}
</style>
