<template>
    <div class="flex-row align-content-center" :class="`justify-content-${this.textAlign}`">
        <div class="flex-row align-items-center justify-content-center">{{this.label}}</div>
        <div>
            <div :id="id" class="popover-icon ml-8"></div>
            <b-popover
                :target="id"
                triggers="hover"
                placement="top"
            >
                <div v-html="`${$t(`${this.textTips}`)}`"></div>
            </b-popover>
        </div>
    </div>
</template>

<script>

export default {
    props: {
        label: String,
        value: String,
        textTips: String,
        textAlign: {
            type: 'start' | 'center' | 'end',
            default: 'start'
        }
    },
    data() {
        return {

        }
    },
    computed: {
        id (){
            return `${this.value}-tip`
        }
    }
}
</script>

<style scoped lang="scss">

</style>
