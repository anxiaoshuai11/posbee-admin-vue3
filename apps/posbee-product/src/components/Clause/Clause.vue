<template>
    <div class="clause">
        <div class="text">By joining in</div>
        <div class="text">
            you agree to Front,lnc
            <a href="javascript:void(0);" class="text-danger" role="button" @click="toPolicyFun">Privacy Policy</a>
        </div>
    </div>
</template>

<script>
export default {
    data() {
        return {};
    },
    methods: {
        toSetviceFun() {
            window.open('https://s3.us-east-2.amazonaws.com/www.posbee.com/h5_resources/terms-of-service.html');
        },
        toPolicyFun() {
            window.open('https://s3.us-east-2.amazonaws.com/www.fronttab.com/h5_resources/privacy-policy.html');
        }
    }
};
</script>

<style lang="scss" scoped>
.clause {
    width: 100%;
    // width: 230px;
    margin: 0 auto;
    text-align: center;
    box-sizing: border-box;
    .text {
        font-size: 11px;
        font-weight: 400;
        line-height: 16px;
        color: #d5d5d5;
    }
}

.text-danger {
    color: #7469f4;
    margin: 0 5px;
    border-bottom: 1px solid #7469f4;
}
</style>
