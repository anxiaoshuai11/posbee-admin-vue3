<template>
    <!--登录过期-->
    <Modal v-model="visible" :title="$t('tips')" size="sm" :confirmText="$t('signInstead')" @cancel="visible = false"
        @confirm="handleClick">
        <b-row class="mb-40 mt-40">
            <b-col cols="12" md="12" lg="12">
                <div style="text-align: center;">{{ $t('loginExpiredTips') }}</div>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>

export default {
    data() {
        return {
            visible: false,
        }
    },
    methods: {
        handleClick() {
            this.$resetStoreState().then(() => {
                this.$router.push({ name: 'auth-login' })
            })
        }
    }
}

</script>

<style></style>
