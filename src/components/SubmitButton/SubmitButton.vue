<template>
    <b-button
            v-ripple.400="'rgba(255, 255, 255, 0.15)'"
            :variant="variant"
            @click="handleClick"
            :disabled="loading"
    >
        <b-spinner v-show="loading" class="mr-12" small/>
        <span v-if="!$slots.default">{{btnText}}</span>
        <slot></slot>
    </b-button>
</template>

<script>

    export default {
        props: {
            variant: {
                type: String,
                default: 'primary'
            },
            text: {
                type: String,
                default: function () {
                    return this.$t('save')
                }
            },
            loading: {
                type: Boolean,
                default: false
            },
            //loading的文案
            loadingText: {
                type: String,
                default: ''
            }
        },
        computed: {
            btnText() {
                if (this.loading) {
                    return this.loadingText ? this.loadingText : this.$t('submiting')
                }
                return this.text
            }
        },
        methods: {
            handleClick() {
                if (this.loading) {
                    return
                }
                const {showSubmitLoading} = this
                this.$emit('click', {showSubmitLoading})
            },
            showSubmitLoading(val) {
                this.$emit('update:loading', val)
            }
        }
    }

</script>

<style>

</style>
