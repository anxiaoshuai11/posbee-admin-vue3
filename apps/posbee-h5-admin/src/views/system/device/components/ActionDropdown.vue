<template>
    <div class="d-flex">
        <div class="d-flex ws-noWrp">
            <!--编辑-->
            <b-button variant="flat-primary" class="p-0" @click="$emit('click', { type: 'editBtn' })">
                {{ $t('edit') }}
            </b-button>
            <!--删除-->
            <b-button v-if="isOutTime" variant="flat-primary" class="p-0 ml-20" @click="$emit('click', { type: 'deleteBtn' })">{{ $t('delete') }}</b-button>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        isOutTime: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            allBtn: [
                // 删除
                { type: 'deleteBtn', text: this.$t('delete') },
                // 解除绑定
                { type: 'unbindBtn', text: this.$t('unbind') }
            ]
        };
    },
    methods: {}
};
</script>

<style lang="scss">
.seatBtn {
    color: #695aff;
    cursor: pointer;
}
</style>
