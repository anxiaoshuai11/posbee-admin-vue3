<template>
    <div>
        <div class="color333 font-weight-bolder mt-40">{{ $t('deviceCode') }}</div>
        <div class="codeWrp d-inline-block mb-40">{{ deviceCode }}</div>
    </div>
</template>

<script>
export default {
    props: {
        deviceCode: {
            type: String,
            default: ''
        }
    }
};
</script>

<style lang="scss" scoped>
.codeWrp {
    padding: 1.28rem 3.42rem;
    background-color: #fafbff;
    font-size: 2.28rem;
    color: #8a30ff;
    letter-spacing: 1.5rem;
    font-weight: bolder;
}
</style>
