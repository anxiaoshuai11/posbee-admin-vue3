<template>
    <div class="px-36 py-36">
        <div class="font-medium-3 font-weight-bold">{{ $t('chooseEmailTemplate') }}</div>
        <div class="mt-28">
            <div class="text-primary mb-12">{{ $t('customTemplate') }}</div>
            <div class="cover-box cursor-pointer" @click="$emit('openEmailBuilderPopup', { action: 'create' })">
                <img class="w-100 h-100" src="../../../../assets/image/email/template-one.png" alt="template" />
                <div class="edit-btn d-flex justify-content-center align-items-center">Click to edit</div>
            </div>
        </div>
    </div>
</template>
<script>
export default {
    data() {
        return {};
    }
};
</script>

<style scoped lang="scss">
.cover-box {
    width: 247px;
    height: 312px;
    border-radius: 10px;
    position: relative;
    overflow: hidden;
    .edit-btn {
        width: 100%;
        height: 40px;
        position: absolute;
        bottom: 0;
        left: 0;
        background-color: #695aff;
        color: #ffffff;
        opacity: 0;
        transform: translateY(100%);
        transition: all 0.4s cubic-bezier(0.19, 1, 0.22, 1);
    }
    &:hover {
        img {
            transform: scale(1.02);
        }

        .edit-btn {
            opacity: 1;
            transform: translateY(0);
        }
    }
}
</style>
