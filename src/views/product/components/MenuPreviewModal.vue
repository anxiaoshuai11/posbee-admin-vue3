<template>
    <el-dialog :title="$t('menuPreview')" :visible.sync="visible" width="350px">
        <div class="content-box">
            <div id="qrcode" class="code"></div>

            <div class="text">{{ $t('scanCodePreview') }}</div>
        </div>
        <div class="footer">
            <el-button @click="visible = false">{{ $t('closeBtn') }}</el-button>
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
                }
            }
        }
    },
    methods: {
        getCode() {
            let base = 'https://www.fronteats.com';
            if (process.env.NODE_ENV !== 'production') {
                let obj = domainNameList.find((item) => item.env === process.env.NODE_ENV);
                if (obj) {
                    base = obj.origin;
                }
            }
            // const url = `http://localhost:8081/#/pos/order/index?mid=${this.merchantDetail.mid}&merchantId=${this.merchantDetail.merchantId}&channelOrderingId=3&menuPreview=1`
            const url = `${base}/product/#/pos/order/index?mid=${this.merchantDetail.mid}&merchantId=${this.merchantDetail.merchantId}&channelOrderingId=3&menuPreview=1`;
            console.log('url', url);
            console.log('base', base);
            if (this.qrcode) return;
            this.qrcode = new QRCode(document.getElementById('qrcode'), {
                text: url,
                width: 200,
                height: 200,
                colorDark: '#000000',
                colorLight: '#ffffff'
            });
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
    .text {
        margin-top: 30px;
    }
}

.footer {
    display: flex;
    justify-content: center;
}
</style>
