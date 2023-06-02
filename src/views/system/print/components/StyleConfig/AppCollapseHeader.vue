<template>
    <b-row class="cursor-pointer">
        <b-col clos="12" class="titleWrp">
            <div class="font-weight-bolder">{{title}}</div>
            <svg :class="contraction ? '' : 'contraction'" width="24" height="24" viewBox="0 0 24 24" fill="none"
                 xmlns="http://www.w3.org/2000/svg">
                <path fill-rule="evenodd" clip-rule="evenodd"
                      d="M5.68934 8.68934C5.10355 9.27513 5.10355 10.2249 5.68934 10.8107L10.9393 16.0607C11.5251 16.6464 12.4749 16.6464 13.0607 16.0607L18.3107 10.8107C18.8964 10.2249 18.8964 9.27513 18.3107 8.68934C17.7249 8.10355 16.7751 8.10355 16.1893 8.68934L12 12.8787L7.81066 8.68934C7.22487 8.10355 6.27513 8.10355 5.68934 8.68934Z"
                      fill="#CCCCCC"/>
            </svg>
        </b-col>
    </b-row>
</template>

<script>

    export default {
        props: {
            title: {
                type: String,
                default: ''
            },
            contraction: {
                type: Boolean,
                default: true
            }
        }
    }

</script>

<style lang="scss" scoped>
    .titleWrp {
        height: 64px;
        border-bottom: 1px solid #e6e6e6;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    .contraction{
        transform: rotate(-90deg);
    }
</style>
