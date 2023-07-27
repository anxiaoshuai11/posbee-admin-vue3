<template>
    <div class="flex-row align-content-center">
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

import PopoverTips from '@/views/statement/components/PopoverTips.vue'

export default {
    components: { PopoverTips },
    props: {
        label: String,
        value: String,
        textTips: String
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
