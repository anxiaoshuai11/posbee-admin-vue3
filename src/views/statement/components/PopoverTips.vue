<template>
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
</template>

<script>

export default {
    props: {
        text: String,
        textTips: String
    },
    data() {
        return {

        }
    },
    computed: {
        id (){
            return `${this.text}-tip`
        }
    }
}
</script>

<style scoped lang="scss">

</style>
