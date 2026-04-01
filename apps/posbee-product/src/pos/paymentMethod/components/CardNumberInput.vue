<template>
    <div class="card-box">
        <div class="iframe-box">
            <div class="input-title">{{ $t('cardNumber') }}</div>
            <iframe id="tokenFrame" name="tokenFrame" class="iframe" ref="iframe" :src="iframeUrl" frameborder="0" scrolling="no"></iframe>
        </div>
        <div class="error">{{ inputErrorText }}</div>
    </div>
</template>
<script>
export default {
    name: 'CardNumberInput',
    props: {
        value: {
            type: String,
            default: ''
        },
        formError: {
            type: Array,
            default: () => []
        }
    },
    data() {
        this.queryParams = {
            // 输入框占位符
            placeholder: 'Enter%20Card%20Number',
            // 输入框样式
            css: `body{margin:0!important;display: flex;} form{display: flex; width:100%} input { width:100%; padding: 13px 17px;font-size: 16px;border-radius: 8px;border: 1px solid #CCC;background: #FFF;} input:focus {outline: none;}`,
            // 是否校验卡号为空
            invalidinputevent: true,
            // 格式化输入框内容
            formatinput: true,
            // 是否仅限数字
            cardnumbernumericonly: true,
            // 卡号最长单位
            cardinputmaxlength: 19,
            // 延迟输入时间 毫秒为单位
            selectinputdelay: 100,
            // 是否返回更加详细的参数
            enhancedresponse: true,
            // 是否通过onBlur来触发验证
            tokenizewheninactive: true
        };
        return {
            iframeUrl: 'https://fts.cardconnect.com:6443/itoke/ajax-tokenizer.html',
            errorText: '',
            token: '',
            isLoad: false
        };
    },
    computed: {
        // 输入框校验错误文字
        inputErrorText() {
            const findItem = this.formError.find((item) => item.field === 'cardNum');

            // 如果外部表单卡号验证未通过显示外部校验信息
            if (findItem) {
                return '';
            } else {
                return this.errorText;
            }
        }
    },
    mounted() {
        const domainList = this.$store.state.global.domainList;
        // 参数需要进行URL编码
        if (domainList.some((item) => location.hostname == item)) {
            this.iframeUrl = 'https://fts.cardconnect.com:6443/itoke/ajax-tokenizer.html';
        } else {
            this.iframeUrl = 'https://fts.cardconnect.com/itoke/ajax-tokenizer.html';
        }
        const params = new URLSearchParams(this.queryParams).toString();
        this.iframeUrl += `?${params}`;

        // 添加iframe消息监听
        window.addEventListener('message', this.messageHandler, false);
        this.$refs.iframe.addEventListener('load', function (event) {});
    },
    beforeUnmount() {
        // 卸载监听
        window.removeEventListener('message', this.messageHandler);
    },
    methods: {
        messageHandler(event) {
            // 避免无效message 导致的token丢失
            if (event.data?.hello) return;
            let data = {};
            try {
                data = JSON.parse(event.data);
            } catch (error) {}
            // 0为校验正确
            if (data?.errorCode === '0') {
                this.token = data.token;
                this.errorText = '';
                this.$emit('input', data.token);
            } else {
                this.errorText = data.validationError ?? '';
                this.$emit('input', '');
            }
        }
    }
};
</script>
<style scoped lang="scss">
.card-box {
    width: 100%;
}

.input-title {
    font-size: 13px;
    font-weight: 600;
    color: #666666;
    text-align: left;
    margin: 0 0 7.5px 15px;
}

.iframe-box {
    display: block;

    .iframe {
        width: 100%;
        height: 50px;
        // border-radius: 20px;
        // border: 0.5px solid #dcdcdf;
    }
}

.error {
    color: red;
    font-size: 13px;
}
</style>
