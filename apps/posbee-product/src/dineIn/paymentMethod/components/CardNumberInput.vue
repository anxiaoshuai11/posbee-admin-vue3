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
import { useGlobalStore } from '@/store/global'

export default {
    name: 'CardNumberInput',
    props: {
        modelValue: {
            type: String,
            default: ''
        },
        formError: {
            type: Array,
            default: () => []
        }
    },
    emits: ['update:modelValue'],
    data() {
        this.queryParams = {
            placeholder: 'Enter%20Card%20Number',
            css: `body{margin:0!important;display: flex;} form{display: flex; width:100%} input { width:100%; padding: 13px 17px;font-size: 16px;border-radius: 8px;border: 1px solid #CCC;background: #FFF;} input:focus {outline: none;}`,
            invalidinputevent: true,
            formatinput: true,
            cardnumbernumericonly: true,
            cardinputmaxlength: 19,
            selectinputdelay: 100,
            enhancedresponse: true,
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
        inputErrorText() {
            const findItem = this.formError.find((item) => item.field === 'cardNum');
            if (findItem) {
                return '';
            } else {
                return this.errorText;
            }
        }
    },
    mounted() {
        const globalStore = useGlobalStore();
        const domainList = globalStore.domainList;
        if (domainList.some((item) => location.hostname == item)) {
            this.iframeUrl = 'https://fts.cardconnect.com:6443/itoke/ajax-tokenizer.html';
        } else {
            this.iframeUrl = 'https://fts.cardconnect.com/itoke/ajax-tokenizer.html';
        }
        const params = new URLSearchParams(this.queryParams).toString();
        this.iframeUrl += `?${params}`;

        window.addEventListener('message', this.messageHandler, false);
        this.$refs.iframe.addEventListener('load', function (event) {});
    },
    beforeUnmount() {
        window.removeEventListener('message', this.messageHandler);
    },
    methods: {
        messageHandler(event) {
            if (event.data?.hello) return;
            let data = {};
            try {
                data = JSON.parse(event.data);
            } catch (error) {}
            if (data?.errorCode === '0') {
                this.token = data.token;
                this.errorText = '';
                this.$emit('update:modelValue', data.token);
            } else {
                this.errorText = data.validationError ?? '';
                this.$emit('update:modelValue', '');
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
    margin: 0 0 8px 15px;
}

.iframe-box {
    display: block;

    .iframe {
        width: 100%;
        height: 50px;
    }
}

.error {
    color: red;
    font-size: 13px;
}
</style>
