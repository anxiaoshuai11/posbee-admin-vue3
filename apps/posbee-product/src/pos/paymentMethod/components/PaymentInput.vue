<template>
    <div class="container">
        <div class="title">
            <slot>输入框</slot>
        </div>
        <input class="payinput" :type="type" :maxlength="maxlength" :placeholder="placeholder" :value="text" @input="inputChange" />
    </div>
</template>

<script>
export default {
    props: {
        value: {},
        type: {
            type: String,
            default: 'text'
        },
        maxlength: {
            type: [Number, String],
            default: -1
        },
        placeholder: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            text: ''
        };
    },
    mounted() {
        this.text = this.value;
    },
    methods: {
        inputChange({ detail }) {
            let value = detail.value;
            this.text = value;
            this.$emit('input', this.text);
        }
    }
};
</script>

<style lang="scss" scoped>
.container {
    width: 100%;
}

.title {
    font-size: 12px;
    font-weight: 400;
    color: #666666;
    text-align: left;
    margin: 0 0 7.5px 15px;
}

.payinput {
    padding: 13.5px 15px;
    font-size: 16px;
    border-radius: 10px;
    border: 1px solid #dcdcdf;
    background: #fff;
    text-align: left;
    font-weight: 500;
}
</style>
