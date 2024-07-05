<template>
    <div class="d-flex">
        <div class="d-flex ws-noWrp">
            <!--编辑-->
            <b-button variant="flat-primary" class="p-0" @click="$emit('click', { type: 'editBtn' })">
                {{ $t('edit') }}
            </b-button>
            <!--删除-->
            <b-button v-if="isBind === 0" variant="flat-primary" class="p-0 ml-20" @click="$emit('click', { type: 'deleteBtn' })">{{ $t('delete') }}</b-button>
        </div>
        <b-dropdown v-if="isBind === 1" variant="link" no-caret :right="$store.state.appConfig.isRTL">
            <template #button-content>
                <b-button variant="flat-primary" class="p-0" @click="">
                    {{ $t('more') }}
                </b-button>
            </template>
            <b-dropdown-item v-for="(item, index) in allBtn" :key="index" @click="$emit('click', item)">
                <!--<feather-icon icon="FileTextIcon"/>-->
                <span class="align-middle ml-50">{{ item.text }}</span>
            </b-dropdown-item>
        </b-dropdown>
    </div>
</template>

<script>
export default {
    props: {
        isBind: {
            type: [String, Number],
            default: 0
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
