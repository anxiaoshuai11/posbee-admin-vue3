<template>
    <div class="container">
        <div class="title">
            <slot></slot>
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
    font-weight: 600;
    color: #333;
}

.payinput {
    width: 100%;
    box-sizing: border-box;
    display: block;
    padding: 12px 16px;
    font-size: 15px;
    border-radius: 8px;
    border: 1.5px solid #ccc;
    background: #fff;
    outline: none;
}
</style>
